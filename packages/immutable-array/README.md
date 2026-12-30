# @sprig/immutable-array

Insert, remove, or replace array items without mutating the input.

```sh
npm install @sprig/immutable-array
```

```js
import { findAndRemove, insert, remove, replace } from "@sprig/immutable-array";

const values = [1, 3];
insert(values, 1, 2);       // [1, 2, 3]
remove(values, 0);          // [3]
replace(values, 1, 2);     // [1, 2]
findAndRemove(values, 3);   // [1]
```

In a CommonJS script, use `const { insert } = require("@sprig/immutable-array")`.
