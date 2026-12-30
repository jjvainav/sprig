# @sprig/request-client-retry

Retries failed requests made with [@sprig/request-client](https://github.com/jjvainav/sprig/tree/master/packages/request-client).

## Install

```sh
npm install @sprig/request-client @sprig/request-client-retry
```

## Usage

By default, a `GET`, `PUT` or `DELETE` is retried up to 3 times when the server can't be reached or the request times out. A `POST` or `PATCH` isn't, because the server may already have acted on it. To retry one, pass `retryError` or `retryResponse`, which decide for every method.

A request that sends a Node.js stream is never retried, whatever the options, because a stream can only be read once.

```ts
import client from "@sprig/request-client";
import { retry } from "@sprig/request-client-retry";

const response = await client.request({ url: "https://example.com/users" })
    .withResponseInterceptor(retry())
    .invoke();
```

Choose how often, how long to wait and which statuses to retry:

```ts
const response = await client.request({ url: "https://example.com/users" })
    .withResponseInterceptor(retry({
        attempts: 5,
        delay: 1000,
        retryResponse: [429, 503]
    }))
    .invoke();
```

Decide from the error, and do something before each retry:

```ts
const response = await client.request({ url: "https://example.com/users" })
    .withResponseInterceptor(retry({
        retryError: error => error.response === undefined,
        on: async ({ error }) => console.log("retrying:", error?.message)
    }))
    .invoke();
```
