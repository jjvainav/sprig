# @sprig/request-client

A client for making HTTP requests from Node.js and the browser, built on [axios](https://axios-http.com). Interceptors add behavior such as authentication, retries and logging to a request.

## Install

```sh
npm install @sprig/request-client
```

## Make a request

```ts
import client from "@sprig/request-client";

async function run() {
    const response = await client.request({ url: "https://api.github.com/repos/jjvainav/sprig" }).invoke();

    console.log(response.status, response.data.description);
}

run();
```

Requests time out after 5 seconds by default. Set `timeout` in milliseconds, or pass `timeout: 0` to wait without a time limit.

In a CommonJS script, load the client with `require`:

```js
const { default: client } = require("@sprig/request-client");
```

Send data and headers:

```ts
const response = await client.request({
    method: "POST",
    url: "https://example.com/users",
    headers: { "Accept-Language": "en" },
    data: { name: "Ada" }
})
.invoke();
```

## Handle errors

A request rejects with a `RequestError` when it fails or its status isn't 2xx.

```ts
import client, { RequestError } from "@sprig/request-client";

try {
    await client.request({ url: "https://example.com/users/1" }).invoke();
}
catch (err) {
    if (err instanceof RequestError) {
        // response is defined when the server replied
        console.log(err.code, err.response?.status, err.response?.data);
    }
}
```

Use `expectedStatus` to accept other statuses:

```ts
const response = await client.request({
    url: "https://example.com/users/1",
    expectedStatus: [200, 404]
})
.invoke();

const user = response.status === 404 ? undefined : response.data;
```

## Authenticate

```ts
import client, { basicAuthentication, bearerAuthentication } from "@sprig/request-client";

await client.request({ url: "https://example.com/users" })
    .use(bearerAuthentication("token"))
    .invoke();

await client.request({ url: "https://example.com/users" })
    .use(basicAuthentication("username", "password"))
    .invoke();
```

## Write an interceptor

Call `next` to continue. A request interceptor can change the request before it is sent:

```ts
import client, { IRequestInterceptor } from "@sprig/request-client";

const acceptLanguage = (language: string): IRequestInterceptor => context => context.next({
    ...context,
    request: context.request.withHeader("Accept-Language", language)
});

await client.request({ url: "https://example.com/users" })
    .use(acceptLanguage("en"))
    .invoke();
```

A response interceptor sees the response or the error:

```ts
import client, { IResponseInterceptor } from "@sprig/request-client";

const log: IResponseInterceptor = context => {
    console.log(context.request.options.url, context.response?.status ?? context.error?.code);
    context.next();
};

await client.request({ url: "https://example.com/users" })
    .withResponseInterceptor(log)
    .invoke();
```

## Listen to an event stream

The response data is an [`EventSource`](https://developer.mozilla.org/en-US/docs/Web/API/EventSource).

```ts
import client from "@sprig/request-client";

const response = await client.stream({ url: "https://example.com/events" }).invoke();
const source: EventSource = response.data;

source.onmessage = event => console.log(event.data);
```

On Node.js, import the client that includes an `EventSource` polyfill. It can also send headers with the stream. To bundle it for a browser, add polyfills for the Node.js modules it uses, such as `http`.

```ts
import client from "@sprig/request-client/dist/polyfill";

const response = await client.stream({ url: "https://example.com/events" })
    .withHeader("Authorization", "Bearer token")
    .invoke();
```

This client only connects to a server whose certificate is trusted. When the certificate comes from a private authority, set [`NODE_EXTRA_CA_CERTS`](https://nodejs.org/api/cli.html#node_extra_ca_certsfile) to the authority's certificate. `NODE_TLS_REJECT_UNAUTHORIZED=0` doesn't turn the check off for event streams.

## Related packages

| Package | What it adds |
| --- | --- |
| [request-client-circuit-breaker](https://github.com/jjvainav/sprig/tree/master/packages/request-client-circuit-breaker) | Stops calling a service that keeps failing |
| [request-client-class](https://github.com/jjvainav/sprig/tree/master/packages/request-client-class) | A base class that exposes an API as functions |
| [request-client-events](https://github.com/jjvainav/sprig/tree/master/packages/request-client-events) | Typed events for an event stream |
| [request-client-mock](https://github.com/jjvainav/sprig/tree/master/packages/request-client-mock) | Mock responses for Jest tests |
| [request-client-retry](https://github.com/jjvainav/sprig/tree/master/packages/request-client-retry) | Retries for failed requests |
| [request-client-yup](https://github.com/jjvainav/sprig/tree/master/packages/request-client-yup) | Response validation with yup |
| [request-client-zod](https://github.com/jjvainav/sprig/tree/master/packages/request-client-zod) | Response validation with zod |
