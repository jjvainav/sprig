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

### Add or update a package

Where a package goes, and how its version is written, depends on who needs it:

| A package from outside sprig | Where it goes | Its version |
| --- | --- | --- |
| An app gets it with sprig, such as axios | `dependencies` | A range, such as `^1.23.0`, so the app can take a fix without a release of sprig |
| An app and sprig use it together, such as zod | `peerDependencies`, and `devDependencies` too | A range with the major versions the tests cover, and an exact version to build and test with |
| Only the build and the tests use it, such as Jest | `devDependencies` | An exact version |

sprig's own packages name each other's exact version, because they are released together.

`yarn constraints` names each `package.json` that doesn't follow this.

`yarn install` gives everyone the versions in `yarn.lock`, and stops with an error instead of changing that file. To update a package everywhere sprig uses it, name the version as the table asks for:

```sh
yarn up 'eventsource@^2.0.3'
yarn up typescript@5.9.3
```

That writes the same version everywhere. For a package in two rows of the table, such as `http-status-codes`, put the exact version back by hand where `yarn constraints` asks for it.

To add a package to `@sprig/request-client`:

```sh
yarn workspace @sprig/request-client add 'url-join@^4.0.1'
```

Add `--dev` for a package that only the build and the tests use. For one that an app and sprig use together, run it once with `--peer` and once with `--dev`.

Name the version, because without it you get the newest one, which can be a new major version. Yarn refuses a version that has been on npm for less than a day. A harmful one is often found by then.

For an urgent fix, skip that wait for the one command:

```sh
yarn up --no-time-gate 'eventsource@^2.0.3'
```

After you add a package folder, or change a version in a `package.json` by hand, bring `yarn.lock` up to date:

```sh
yarn install --no-immutable
```

## License

[MIT](LICENSE)
