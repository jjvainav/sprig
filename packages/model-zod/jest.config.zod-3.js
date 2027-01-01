const base = require("../../jest.config.zod-3.base.js");
const pack = require("./package");

module.exports = {
    ...base,
    displayName: `${pack.name} (zod 3)`
};
