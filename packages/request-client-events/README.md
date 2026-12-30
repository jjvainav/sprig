# @sprig/request-client-events

Listens to server-sent events with [@sprig/request-client](https://github.com/jjvainav/sprig/tree/master/packages/request-client), and raises them as typed events.

## Install

```sh
npm install @sprig/request-client @sprig/request-client-events
```

## Usage

The stream connects when the first `onMessage` listener is added, and closes when the last one is removed.

```ts
import { client } from "@sprig/request-client";
import { RequestEventStream } from "@sprig/request-client-events";

interface IChatMessage {
    readonly id: number;
    readonly text: string;
}

const stream = new RequestEventStream<IChatMessage>({ client, url: "https://example.com/events" });

stream.onError(error => console.log(error.type, error.message));

const listener = stream.onMessage(event => console.log(event.data.text));

// later
listener.remove();
```

On Node.js, import the client from `@sprig/request-client/dist/polyfill.js`.

## Connect and close manually

```ts
import { client } from "@sprig/request-client";
import { RequestEventStream } from "@sprig/request-client-events";

const stream = new RequestEventStream({
    client,
    url: "https://example.com/events",
    autoConnect: false,
    autoClose: false
});

const { success } = await stream.connect();

stream.close();
```

## Add interceptors

```ts
import { bearerAuthentication } from "@sprig/request-client";
import { client } from "@sprig/request-client/dist/polyfill.js";
import { RequestEventStream } from "@sprig/request-client-events";

const stream = new RequestEventStream({
    client,
    url: "https://example.com/events",
    beforeRequest: request => request.use(bearerAuthentication("token"))
});
```

## Validate messages

Messages are parsed as JSON by default. Use `validate` to check them yourself, and `onInvalidData` to hear about the ones you reject:

```ts
import { client } from "@sprig/request-client";
import { RequestEventStream } from "@sprig/request-client-events";

const stream = new RequestEventStream<number>({
    client,
    url: "https://example.com/temperature",
    validate: (data, resolve, reject) => {
        const value = Number(data);
        return isNaN(value) ? reject("Not a number.") : resolve(value);
    }
});

stream.onInvalidData(event => console.log(event.message, event.data));
stream.onMessage(event => console.log(event.data.toFixed(1)));
```
