# @sprig/request-client-class

A base class that wraps [@sprig/request-client](https://github.com/jjvainav/sprig/tree/master/packages/request-client) and exposes an API as functions.

## Install

```sh
npm install @sprig/request-client @sprig/request-client-class
```

## Usage

```ts
import { client } from "@sprig/request-client";
import { RequestClient } from "@sprig/request-client-class";

interface IUser {
    readonly id: number;
    readonly login: string;
}

class GitHubClient extends RequestClient {
    getUser(login: string): Promise<IUser> {
        return this.invokeRequest({ url: `${this.url}/users/${login}` }, response => response.data);
    }
}

const github = new GitHubClient({ client, url: "https://api.github.com" });
const user = await github.getUser("octocat");

console.log(user.id);
```

Use `invokeStream` the same way to connect to an event stream.
