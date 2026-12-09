import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
const cache = process.env.SPIKE_CACHE;
const started = performance.now();
const result = [];
for (const folder of ["tutorial", "tutorial/tempo"]) {
  const at = performance.now();
  const installed = spawnSync("npm", ["ci", "--no-audit", "--no-fund"], {
    cwd: path.join(cache, folder),
    shell: process.platform === "win32",
    windowsHide: true,
    encoding: "utf8",
  });
  await fs.writeFile(path.join(cache, folder.replaceAll("/", "-") + ".log"),
    (installed.stdout ?? "") + (installed.stderr ?? ""));
  if (installed.status !== 0) throw new Error(`Install ${folder}: ${installed.status}`);
  result.push({ folder, ms: Math.round(performance.now() - at) });
}
async function count(directory) {
  let files = 0;
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    if (entry.name === ".git") continue;
    const file = path.join(directory, entry.name);
    files += entry.isDirectory() ? await count(file) : 1;
  }
  return files;
}
await fs.writeFile(path.join(cache, "install.json"), JSON.stringify({
  platform: process.platform, installs: result,
  totalMs: Math.round(performance.now() - started),
  filesAfterInstall: await count(path.join(cache, "tutorial")),
}, null, 2));
