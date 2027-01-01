# @sprig/request-client-yup

Validates the responses of [@sprig/request-client](https://github.com/jjvainav/sprig/tree/master/packages/request-client) with [yup](https://github.com/jquense/yup), and gives the data its type.

## Install

```sh
npm install @sprig/request-client @sprig/request-client-yup yup
```

## Usage

```ts
import client from "@sprig/request-client";
import { validate } from "@sprig/request-client-yup";
import * as yup from "yup";

const userSchema = yup.object({
    id: yup.number().required(),
    login: yup.string().required()
});

const response = await client.request({ url: "https://api.github.com/users/octocat" }).invoke();
const user = await validate(response, userSchema);

console.log(user.login.toUpperCase());
```

`validate` rejects with a `RequestError` when the data doesn't match:

```ts
import { RequestError, RequestErrorCode } from "@sprig/request-client";

try {
    await validate(response, userSchema);
}
catch (err) {
    if (err instanceof RequestError && err.code === RequestErrorCode.invalidResponse) {
        console.log(err.message);
    }
}
```
