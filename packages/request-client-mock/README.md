# @sprig/request-client-mock

Mocks responses for [@sprig/request-client](https://github.com/jjvainav/sprig/tree/master/packages/request-client) in [Jest](https://jestjs.io) tests.

## Install

```sh
npm install @sprig/request-client
npm install --save-dev @sprig/request-client-mock
```

## Usage

Import the mock first, and use the client from `@sprig/request-client/dist/polyfill.js`:

```ts
import { mockClear, mockResponse } from "@sprig/request-client-mock";
import { client } from "@sprig/request-client/dist/polyfill.js";

beforeEach(mockClear);

test("get a user", async () => {
    mockResponse({ data: { name: "Ada" } });

    const response = await client.request({ url: "https://example.com/users/1" }).invoke();

    expect(response.data.name).toBe("Ada");
});
```

## Mock several paths

A response without a `path` is used for every other request.

```ts
import { mockClear, mockResponse } from "@sprig/request-client-mock";
import { client } from "@sprig/request-client/dist/polyfill.js";

beforeEach(mockClear);

test("get a user that doesn't exist", async () => {
    const context = mockResponse(
        { path: "/users/1", data: { name: "Ada" } },
        { status: 404 }
    );

    await client.request({ url: "https://example.com/users/1" }).invoke();
    await expect(client.request({ url: "https://example.com/users/2" }).invoke()).rejects.toMatchObject({
        code: "http-error",
        response: { status: 404 }
    });

    expect(context.requests.map(request => request.url)).toEqual([
        "https://example.com/users/1",
        "https://example.com/users/2"
    ]);
});
```

## Mock an event stream

```ts
import { mockClear, mockResponse } from "@sprig/request-client-mock";
import { client } from "@sprig/request-client/dist/polyfill.js";

beforeEach(mockClear);

test("receive a message", async () => {
    const context = mockResponse({ status: 200 });
    const response = await client.stream({ url: "https://example.com/events" }).invoke();
    const message = new Promise(resolve => response.data.onmessage = (event: MessageEvent) => resolve(event.data));

    context.sendEventSourceMessage("hello");

    expect(await message).toBe("hello");
});
```
