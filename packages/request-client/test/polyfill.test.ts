import { readFileSync } from "fs";
import { createServer, globalAgent, Server } from "https";
import { AddressInfo } from "net";
import { join } from "path";
import { RequestErrorCode } from "../src";
import client from "../src/polyfill";

// a self-signed certificate made for this test, so it isn't trusted unless a test says so
const cert = readFileSync(join(__dirname, "certificates/localhost.crt"));
const key = readFileSync(join(__dirname, "certificates/localhost.key"));

describe("event stream over https", () => {
    const authorizations: (string | undefined)[] = [];
    let server: Server;
    let url: string;

    beforeEach(async () => {
        authorizations.length = 0;
        server = createServer({ cert, key }, (req, res) => {
            authorizations.push(req.headers.authorization);
            res.writeHead(200, { "Content-Type": "text/event-stream" });
            res.flushHeaders();
        });

        await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
        url = `https://localhost:${(server.address() as AddressInfo).port}`;
    });

    afterEach(async () => {
        globalAgent.options.ca = undefined;
        server.closeAllConnections();
        await new Promise(resolve => server.close(resolve));
    });

    async function openStream() {
        const response = await client.stream({ url })
            .withHeader("Authorization", "Bearer token")
            .invoke();

        response.data.close();
        return response;
    }

    test("with a trusted certificate", async () => {
        globalAgent.options.ca = cert;

        const response = await openStream();

        expect(response.status).toBe(200);
        expect(authorizations).toEqual(["Bearer token"]);
    });

    test("with a certificate that is not trusted", async () => {
        await expect(openStream()).rejects.toMatchObject({ code: RequestErrorCode.clientError });

        expect(authorizations).toEqual([]);
    });

    test("with a trusted certificate for another host", async () => {
        globalAgent.options.ca = cert;
        url = url.replace("localhost", "127.0.0.1");

        await expect(openStream()).rejects.toMatchObject({ code: RequestErrorCode.clientError });

        expect(authorizations).toEqual([]);
    });
});
