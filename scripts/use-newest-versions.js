const { execFileSync } = require("child_process");
const { readdirSync, readFileSync, writeFileSync } = require("fs");
const { join } = require("path");

// "yarn up -R" keeps to the version in devDependencies, so this puts the range from peerDependencies there
function allowPeerRanges(file) {
    const manifest = JSON.parse(readFileSync(file, "utf8"));
    manifest.devDependencies = { ...manifest.devDependencies, ...manifest.peerDependencies };
    writeFileSync(file, `${JSON.stringify(manifest, undefined, 4)}\n`);
}

readdirSync("packages", { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .forEach(({ name }) => allowPeerRanges(join("packages", name, "package.json")));

execFileSync("yarn", ["up", "-R", "*"], { stdio: "inherit" });
