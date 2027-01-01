import { copyFileSync, mkdtempSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { addYarnOfSprig, execute, root, writeManifest } from "./setup";

jest.setTimeout(30000);

describe("check of the versions in each package.json", () => {
    let directory: string;

    beforeEach(() => {
        directory = mkdtempSync(join(tmpdir(), "sprig-constraints-"));
        addYarnOfSprig(directory);
        copyFileSync(join(root, "yarn.config.cjs"), join(directory, "yarn.config.cjs"));
        writeManifest(directory, { name: "root", private: true, workspaces: ["packages/*"], engines: { node: process.version } });
        writeManifest(join(directory, "packages/store"), { name: "@sprig/store", version: "0.2.23" });
    });

    afterEach(() => rmSync(directory, { recursive: true, force: true }));

    async function check(fields: object) {
        writeManifest(join(directory, "packages/model"), { name: "@sprig/model", version: "0.2.23", ...fields });
        await execute("yarn", ["install", "--no-immutable", "--mode=update-lockfile"], { cwd: directory });

        return execute("yarn", ["constraints"], { cwd: directory });
    }

    test("when each package follows the rules", async () => {
        const { succeeded, output } = await check({
            dependencies: { "@sprig/store": "0.2.23", uuid: "^11.1.1" },
            peerDependencies: { zod: "^3.21.4 || ^4.0.0" },
            devDependencies: { typescript: "5.9.3", zod: "4.6.7", "zod-3": "npm:zod@3.21.4" }
        });

        expect(output).toBe("");
        expect(succeeded).toBe(true);
    });

    test.each([
        ["an exact version in dependencies", { dependencies: { uuid: "11.1.1" } }, "uuid"],
        ["a range in dependencies that allows every major version", { dependencies: { uuid: ">=11.1.1" } }, "uuid"],
        ["an exact version in peerDependencies", { peerDependencies: { zod: "4.6.7" }, devDependencies: { zod: "4.6.7" } }, "zod"],
        ["a peer dependency that is missing from devDependencies", { peerDependencies: { zod: "^4.0.0" } }, "zod"],
        ["a range in devDependencies", { devDependencies: { typescript: "^5.9.3" } }, "typescript"],
        ["a range under another name in devDependencies", { devDependencies: { "zod-3": "npm:zod@^3.21.4" } }, "zod-3"],
        ["a range for a package of sprig", { dependencies: { "@sprig/store": "^0.2.23" } }, "@sprig/store"]
    ])("when a package has %s", async (_, fields, name) => {
        const { succeeded, output } = await check(fields);

        expect(output).toContain(`packages/model/package.json: ${name} `);
        expect(succeeded).toBe(false);
    });
});
