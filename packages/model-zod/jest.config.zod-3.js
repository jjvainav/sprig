const base = require("./jest.config.js");
const { version } = require("../../node_modules/zod-3/package.json");

// an update can move zod-3 to zod 4, and these tests would then pass without trying zod 3
if (!version.startsWith("3.")) {
    throw new Error(`zod-3 has to be a release of zod 3, but it is ${version}.`);
}

module.exports = {
    ...base,
    displayName: `${base.displayName} (zod 3)`,
    moduleNameMapper: {
        "^zod$": "zod-3"
    },
    transform: {
        "^.+\\.ts$": ["ts-jest", {
            tsconfig: "<rootDir>/test/tsconfig.zod-3.json",
            verbose: true
        }]
    }
};
