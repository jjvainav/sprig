# @sprig/request-client-circuit-breaker

A circuit breaker for [@sprig/request-client](https://github.com/jjvainav/sprig/tree/master/packages/request-client). When a service keeps failing, requests to it are rejected right away until it has had time to recover.

## Install

```sh
npm install @sprig/request-client @sprig/request-client-circuit-breaker
```

## Usage

Share one circuit breaker between the requests to a service:

```ts
import client from "@sprig/request-client";
import { createCircuitBreaker, useCircuitBreaker } from "@sprig/request-client-circuit-breaker";

const breaker = createCircuitBreaker({
    name: "users",
    bufferSizeClosed: 20, // look at the last 20 responses
    threshold: 50,        // open when 50% of them failed
    openDuration: 10000   // try the service again after 10 seconds
});

function getUser(id: number) {
    const request = client.request({ url: `https://example.com/users/${id}` });
    return useCircuitBreaker(request, breaker).invoke();
}
```

While the circuit is open, requests reject with a `RequestError`:

```ts
import { RequestError, RequestErrorCode } from "@sprig/request-client";

try {
    await getUser(1);
}
catch (err) {
    if (err instanceof RequestError && err.code === RequestErrorCode.serviceUnavailable) {
        console.log(breaker.state); // "open"
    }
}
```

## Choose what counts as a failure

By default, a failure is a timeout, or a network or service that is unavailable. Use `recordError` to change that:

```ts
import { createCircuitBreaker } from "@sprig/request-client-circuit-breaker";

const breaker = createCircuitBreaker({
    name: "users",
    bufferSizeClosed: 20,
    recordError: error => !error.response || error.response.status >= 500
});
```

## Share a circuit breaker by name

```ts
import client from "@sprig/request-client";
import { circuitBreaker, registerCircuitBreaker, useCircuitBreaker } from "@sprig/request-client-circuit-breaker";

// once, when the app starts
registerCircuitBreaker({ name: "users", bufferSizeClosed: 20 });

// anywhere else
await useCircuitBreaker(client.request({ url: "https://example.com/users" }), circuitBreaker("users")).invoke();
```
