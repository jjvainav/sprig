# sprig

A library of small TypeScript packages for Node.js and the browser. Install only the ones you need:

```sh
npm install @sprig/request-client
```

## Packages

### Requests

| Package | What it does |
| --- | --- |
| [request-client](packages/request-client) | Makes HTTP requests, with interceptors |
| [request-client-circuit-breaker](packages/request-client-circuit-breaker) | Stops calling a service that keeps failing |
| [request-client-class](packages/request-client-class) | A base class that exposes an API as functions |
| [request-client-events](packages/request-client-events) | Typed events for server-sent event streams |
| [request-client-mock](packages/request-client-mock) | Mocks responses in Jest tests |
| [request-client-retry](packages/request-client-retry) | Retries failed requests |
| [request-client-yup](packages/request-client-yup) | Validates responses with yup |
| [request-client-zod](packages/request-client-zod) | Validates responses with zod |

### Models and state

| Package | What it does |
| --- | --- |
| [model](packages/model) | A base class for models, with validation |
| [model-zod](packages/model-zod) | Validates models with zod |
| [serialization](packages/serialization) | Converts classes to and from JSON |
| [store](packages/store) | Keeps an application's state in one place |

### Editing

| Package | What it does |
| --- | --- |
| [edit-controller](packages/edit-controller) | Applies edits to a model and keeps it in sync with a server |
| [edit-history](packages/edit-history) | Undo and redo |
| [edit-operation](packages/edit-operation) | The interface for an edit |
| [edit-queue](packages/edit-queue) | Queues edits and dispatches them through channels |
| [edit-store](packages/edit-store) | Changes a store's state with edits that can be reversed |

### Events

| Package | What it does |
| --- | --- |
| [event-emitter](packages/event-emitter) | Typed events |
| [event-emitter-dom](packages/event-emitter-dom) | Typed events for DOM elements |

### Utilities

| Package | What it does |
| --- | --- |
| [async-queue](packages/async-queue) | Runs async tasks in order or concurrently |
| [immutable-array](packages/immutable-array) | Inserts, replaces and removes array items without changing the array |
| [immutable-collection](packages/immutable-collection) | Collections that are filtered and updated without changing the original |
| [random-string](packages/random-string) | Cryptographically random strings, on Node.js |
| [unique-id](packages/unique-id) | Short unique ids from base62 encoded UUIDs, on Node.js |

## Development

You need Node.js 22.22.2, 24.15.0 or 26.0.0, or later in the same major version, and [Yarn 1](https://classic.yarnpkg.com). Build before you test, because the packages load each other's build output.

```sh
yarn install
yarn build
yarn test
```

## License

[MIT](LICENSE)
