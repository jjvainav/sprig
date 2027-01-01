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
| [unique-id](packages/unique-id) | Short unique ids from base62 encoded UUIDs |

## Development

You need a current release of [Node.js](https://nodejs.org) 22, 24 or 26. You also need Yarn, from `npm install --global yarn`. In this repository, it runs the Yarn 4 that sprig comes with. Build before you test, because the packages load each other's build output.

```sh
yarn install
yarn build
yarn test
```

### Add or update a package from outside sprig

`yarn install` gives everyone the versions in `yarn.lock`, and stops with an error instead of changing that file. To update a package everywhere sprig uses it, name the version:

```sh
yarn up http-status-codes@2.3.0
```

To add a package to `@sprig/request-client`:

```sh
yarn workspace @sprig/request-client add url-join@4.0.1
```

Name the version, because without it you get the newest one, which can be a new major version. Yarn refuses a version that has been on npm for less than a day. A harmful one is often found by then.

For an urgent fix, skip that wait for the one command:

```sh
yarn up --no-time-gate http-status-codes@2.3.0
```

After you add a package folder, or change a version in a `package.json` by hand, bring `yarn.lock` up to date:

```sh
yarn install --no-immutable
```

## License

[MIT](LICENSE)
