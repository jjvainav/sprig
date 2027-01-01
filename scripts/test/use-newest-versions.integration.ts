import { mkdtempSync, readFileSync, rmSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { addYarnOfSprig, root, run, writeManifest, writeRootManifest } from "./setup";

jest.setTimeout(30000);

describe("use of the newest versions", () => {
    let directory: string;

    beforeEach(() => {
        directory = mkdtempSync(join(tmpdir(), "sprig-newest-versions-"));
        addYarnOfSprig(directory);
        writeRootManifest(directory);
    });

    afterEach(() => rmSync(directory, { recursive: true, force: true }));

    function useNewestVersions() {
        return run("node", [join(root, "scripts/use-newest-versions.js")], { cwd: directory });
    }

    function getLockedVersions(name: string) {
        const lockfile = readFileSync(join(directory, "yarn.lock"), "utf8");

        return [...lockfile.matchAll(new RegExp(`resolution: "${name}@npm:(.+)"`, "g"))].map(([, version]) => version);
    }

    test("when a dependency has a newer version in its range", async () => {
        writeManifest(join(directory, "packages/unique-id"), { name: "@sprig/unique-id", dependencies: { uuid: "^11.0.0" } });
        await run("yarn", ["set", "resolution", "uuid@npm:^11.0.0", "npm:11.0.0"], { cwd: directory });
        expect(getLockedVersions("uuid")).toEqual(["11.0.0"]);

        await useNewestVersions();

        expect(getLockedVersions("uuid")).toEqual([expect.stringMatching(/^11\.[1-9]/)]);
    });

    test("when a peer dependency has a newer version in its range", async () => {
        writeManifest(join(directory, "packages/model-zod"), {
            name: "@sprig/model-zod",
            peerDependencies: { zod: "^3.21.4 || ^4.0.0" },
            devDependencies: { zod: "3.21.4" }
        });
        await run("yarn", ["install", "--no-immutable"], { cwd: directory });
        expect(getLockedVersions("zod")).toEqual(["3.21.4"]);

        await useNewestVersions();

        expect(getLockedVersions("zod")).toEqual([expect.stringMatching(/^4\./)]);
    });

    test("when an exact version has a newer one", async () => {
        writeManifest(join(directory, "packages/store"), { name: "@sprig/store", devDependencies: { uuid: "11.0.0" } });

        await useNewestVersions();

        expect(getLockedVersions("uuid")).toEqual(["11.0.0"]);
    });
});
