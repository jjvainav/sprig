import { createServer, RequestListener, Server } from "http";
import { AddressInfo } from "net";
import { IRequestOptions, RequestErrorCode } from "../src";
import client from "../src/polyfill";

// client.test.ts mocks axios, so these tests show how axios itself reports a response that never arrives in full
describe("request with an incomplete response", () => {
    let server: Server;

    afterEach(async () => {
        server.closeAllConnections();
        await new Promise(resolve => server.close(resolve));
    });

    async function request(listener: RequestListener, options?: Partial<IRequestOptions>) {
        server = createServer(listener);
        await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));

        return client.request({ url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, ...options }).invoke();
    }

    function cutOff(status: number): RequestListener {
        return (_, res) => {
            res.writeHead(status, { "Content-Length": 100 });
            res.write("partial", () => res.destroy());
        };
    }

    test("that has an expected status and is cut off", async () => {
        await expect(request(cutOff(200))).rejects.toMatchObject({
            code: RequestErrorCode.networkUnavailable,
            response: undefined
        });
    });

    test("that has a custom expected status and is cut off", async () => {
        await expect(request(cutOff(404), { expectedStatus: [404] })).rejects.toMatchObject({
            code: RequestErrorCode.networkUnavailable,
            response: undefined
        });
    });

    test("that has an unexpected status and is cut off", async () => {
        await expect(request(cutOff(500))).rejects.toMatchObject({
            code: RequestErrorCode.httpError,
            response: { status: 500 }
        });
    });

    test("that stalls", async () => {
        const stall: RequestListener = (_, res) => {
            res.writeHead(200, { "Content-Length": 100 });
            res.write("partial");
        };

        await expect(request(stall, { timeout: 100 })).rejects.toMatchObject({
            code: RequestErrorCode.timeout,
            response: undefined
        });
    });
});
