const base = require("./jest.config.base.js");
const { version } = require("./node_modules/zod-3/package.json");

// without this, the tests would pass with the types of another zod version and say nothing
if (!version.startsWith("3.")) {
    throw new Error(`zod-3 has to be a release of zod 3, but it is ${version}.`);
}

module.exports = {
    ...base,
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
