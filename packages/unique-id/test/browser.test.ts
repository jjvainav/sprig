/** @jest-environment jsdom */
import { builtinModules } from "module";

// jest's browser environment has these, but a browser doesn't
const nodeGlobals = ["Buffer", "global", "process"];

function withoutNode<T>(callback: () => T): T {
    for (const name of builtinModules.flatMap(name => [name, `node:${name}`])) {
        jest.doMock(name, () => { throw new Error(`A browser doesn't have the module '${name}'`); });
    }

    const descriptors = nodeGlobals.map(name => Object.getOwnPropertyDescriptor(globalThis, name)!);
    nodeGlobals.forEach(name => Reflect.deleteProperty(globalThis, name));

    try {
        return callback();
    }
    finally {
        // jest needs them to finish the test
        nodeGlobals.forEach((name, i) => Object.defineProperty(globalThis, name, descriptors[i]));
    }
}

test("createId needs nothing that only Node has", () => {
    const ids = withoutNode(() => {
        const createId: typeof import("..") = require("..");
        return [createId(), createId(16)];
    });

    expect(ids).toEqual([
        expect.stringMatching(/^[0-9a-zA-Z]{22}$/),
        expect.stringMatching(/^[0-9a-zA-Z]{16}$/)
    ]);
});
