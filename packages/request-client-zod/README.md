# @sprig/request-client-zod

Validates the responses of [@sprig/request-client](https://github.com/jjvainav/sprig/tree/master/packages/request-client) with [zod](https://zod.dev), and gives the data its type.

## Install

```sh
npm install @sprig/request-client @sprig/request-client-zod zod
```

## Usage

```ts
import client from "@sprig/request-client";
import { validate } from "@sprig/request-client-zod";
import * as zod from "zod";

const userSchema = zod.object({
    id: zod.number(),
    login: zod.string()
});

const response = await client.request({ url: "https://api.github.com/users/octocat" }).invoke();
const user = validate(response, userSchema);

console.log(user.login.toUpperCase());
```

`validate` throws a `RequestError` when the data doesn't match:

```ts
import { RequestError, RequestErrorCode } from "@sprig/request-client";

try {
    validate(response, userSchema);
}
catch (err) {
    if (err instanceof RequestError && err.code === RequestErrorCode.invalidResponse) {
        console.log(err.message);
    }
}
```
