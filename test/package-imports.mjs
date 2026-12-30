import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { test } from "node:test";
import { bearerAuthentication, client } from "@sprig/request-client";
import { client as polyfillClient } from "@sprig/request-client/dist/polyfill.js";
import { findAndRemove, insert, remove, replace } from "@sprig/immutable-array";

const require = createRequire(import.meta.url);

test("native ES modules can make requests with either client", async t => {
    const server = createServer((request, response) => {
        response.setHeader("Content-Type", "application/json");
        response.end(JSON.stringify({ authorization: request.headers.authorization }));
    });
    t.after(() => { server.close(); });

    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    assert(address && typeof address !== "string");
    const url = `http://127.0.0.1:${address.port}`;

    for (const requestClient of [client, polyfillClient]) {
        const response = await requestClient
            .request({ url })
            .use(bearerAuthentication("local-test"))
            .invoke();
        assert.equal(response.status, 200);
        assert.deepEqual(response.data, { authorization: "Bearer local-test" });
    }
});

test("the immutable array functions are available as named imports", () => {
    const values = [1, 3];
    assert.deepEqual(insert(values, 1, 2), [1, 2, 3]);
    assert.deepEqual(remove(values, 0), [3]);
    assert.deepEqual(replace(values, 1, 2), [1, 2]);
    assert.deepEqual(findAndRemove(values, 3), [1]);
    assert.deepEqual(values, [1, 3]);
});

test("the named and default CommonJS exports refer to the same implementations", () => {
    assert.equal(require("@sprig/request-client").default, client);
    assert.equal(require("@sprig/request-client/dist/polyfill").default, polyfillClient);

    const arrays = require("@sprig/immutable-array").default;
    assert.equal(arrays.findAndRemove, findAndRemove);
    assert.equal(arrays.insert, insert);
    assert.equal(arrays.remove, remove);
    assert.equal(arrays.replace, replace);
});
