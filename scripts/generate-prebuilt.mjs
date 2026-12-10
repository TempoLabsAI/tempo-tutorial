import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const host = path.join(root, "tempo");
const destination = path.join(host, "prebuilt");
const require = createRequire(path.join(host, "package.json"));
const { build } = require("esbuild");
const ts = require("typescript");
const readJson = async (file) => JSON.parse(await fs.readFile(file, "utf8"));
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const slash = (value) => value.split(path.sep).join("/");
const manifest = await readJson(path.join(host, "package.json"));
const appManifest = await readJson(path.join(root, "package.json"));
const libraries = { ...appManifest.dependencies, ...manifest.dependencies };
const observed = new Set();
async function discover(directory) {
  let files;
  try { files = await fs.readdir(directory, { withFileTypes: true }); } catch { return; }
  for (const file of files) {
    if (file.name.startsWith(".") || ["node_modules", "prebuilt"].includes(file.name)) continue;
    const full = path.join(directory, file.name);
    if (file.isDirectory()) await discover(full);
    else if (/\.[cm]?[jt]sx?$/.test(file.name)) {
      for (const imported of ts.preProcessFile(await fs.readFile(full, "utf8"), true).importedFiles) {
        const spec = imported.fileName;
        const packageName = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/")
          : spec.split("/")[0];
        if (Object.hasOwn(libraries, packageName)) observed.add(spec);
        else if (!/^(?:[./]|@\/|~\/|node:|tempo-sdk(?:\/|$))/.test(spec)) {
          throw new Error(`Unbundled library import ${spec} in ${slash(path.relative(root, full))}`);
        }
      }
    }
  }
}
await discover(path.join(root, "src"));
await discover(path.join(host, "designs"));
await discover(path.join(host, "components"));
const specs = [...new Set([
  ...Object.keys(libraries),
  ...observed,
  "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime",
])].sort();
if (specs.some((name) => name.startsWith("tempo-sdk"))) {
  throw new Error("The SDK belongs to the Tempo app and must not be prebuilt here");
}

// Explicit exports also cover CommonJS libraries. Esbuild's shared graph keeps
// React, ReactDOM and every transitive library at exactly one identity.
const entries = {};
const exportProbe = await build({
  absWorkingDir: host,
  entryPoints: Object.fromEntries(specs.map((spec) => [spec.replaceAll("/", "_"), spec])),
  bundle: true, format: "esm", platform: "browser", write: false,
  outdir: destination, metafile: true, logLevel: "silent",
});
for (const spec of specs) {
  const imported = await import(pathToFileURL(require.resolve(spec)).href);
  const probe = Object.entries(exportProbe.metafile.outputs).find(([file]) =>
    path.basename(file) === spec.replaceAll("/", "_") + ".js")?.[1];
  if (!probe) throw new Error(`Could not inspect browser exports of ${spec}`);
  const commonjs = exportProbe.metafile.inputs[probe.entryPoint]?.format === "cjs";
  const exports = commonjs ? Object.keys(imported) : probe.exports;
  const names = exports.filter((name) =>
    name !== "default" && name !== "__esModule" && /^[$A-Z_a-z][$\w]*$/.test(name)).sort();
  entries[spec] = `import * as __prebuilt from ${JSON.stringify(spec)};\n` +
    names.map((name) => `export const ${name}=__prebuilt.${name};`).join("\n") +
    (exports.includes("default") ? "\nexport default __prebuilt.default;" : "");
}

async function bundle(directory) {
  return build({
    absWorkingDir: directory,
    entryPoints: Object.fromEntries(specs.map((spec) => [
      spec.replaceAll("/", "_"), `prebuilt:${spec}`,
    ])),
    bundle: true, splitting: true, format: "esm", platform: "browser",
    target: "es2022", minify: true, legalComments: "eof",
    define: { "process.env.NODE_ENV": '"development"' },
    outdir: destination, write: false, metafile: true,
    plugins: [{
      name: "library-entrypoints",
      setup(builder) {
        builder.onResolve({ filter: /^prebuilt:/ }, ({ path: id }) => ({
          path: id.slice("prebuilt:".length), namespace: "prebuilt",
        }));
        builder.onLoad({ filter: /.*/, namespace: "prebuilt" }, ({ path: spec }) => ({
          contents: entries[spec], resolveDir: directory, loader: "js",
        }));
      },
    }],
  });
}

const licenses = new Map();
async function lockInputs(directory, inputs) {
  const lock = await readJson(path.join(directory, "package-lock.json"));
  const packages = {};
  for (const input of Object.keys(inputs)) {
    if (input.startsWith("prebuilt:")) continue;
    let owner = path.dirname(path.resolve(directory, input));
    while (owner !== directory && owner !== path.dirname(owner)) {
      let pkg;
      try { pkg = await readJson(path.join(owner, "package.json")); } catch {}
      if (pkg?.name && pkg.version) {
        const relative = slash(path.relative(directory, owner));
        const pinned = lock.packages[relative];
        if (!pinned || pinned.version !== pkg.version) {
          throw new Error(`Run npm ci: ${relative} does not match its lockfile`);
        }
        packages[relative] = {
          name: pkg.name, version: pinned.version,
          ...(pinned.integrity ? { integrity: pinned.integrity } : {}),
        };
        if (!licenses.has(`${pkg.name}@${pkg.version}`)) {
          const names = (await fs.readdir(owner)).filter((name) =>
            /^(?:licen[cs]e|copying)(?:\..*)?$/i.test(name)).sort();
          const texts = [];
          for (const name of names) {
            if ((await fs.stat(path.join(owner, name))).isFile()) {
              texts.push(await fs.readFile(path.join(owner, name), "utf8"));
            }
          }
          licenses.set(`${pkg.name}@${pkg.version}`, texts.join("\n"));
        }
        break;
      }
      owner = path.dirname(owner);
    }
  }
  // Record every locked copy of a bundled package name, including existing
  // optional tool copies. Adding another nested version must change validity.
  const names = new Set(Object.values(packages).map((entry) => entry.name));
  for (const [key, pinned] of Object.entries(lock.packages)) {
    const name = key.split("node_modules/").at(-1);
    if (names.has(name)) packages[key] = {
      name, version: pinned.version,
      ...(pinned.integrity ? { integrity: pinned.integrity } : {}),
    };
  }
  return Object.fromEntries(Object.entries(packages).sort(([a], [b]) => a.localeCompare(b)));
}

const bundled = await bundle(host);
const hostPackages = await lockInputs(host, bundled.metafile.inputs);
const appPackages = await lockInputs(root, (await bundle(root)).metafile.inputs);
const versions = (packages) => [...new Set(Object.values(packages)
  .map(({ name, version }) => `${name}@${version}`))].sort().join("\n");
if (versions(hostPackages) !== versions(appPackages)) {
  throw new Error("App and canvas browser library versions differ; align their lockfiles first");
}
const outputs = new Map(bundled.outputFiles.map((file) => [
  path.basename(file.path), file.contents,
]));
outputs.set("LICENSES.txt", Buffer.from([...licenses].sort(([a], [b]) => a.localeCompare(b))
  .map(([name, text]) => `${name}\n${"=".repeat(name.length)}\n${text}`).join("\n\n")));
const descriptor = {
  formatVersion: 1,
  configHash: digest(await fs.readFile(path.join(host, "vite.config.ts"))),
  host: {
    version: 1, framework: "react",
    reactMajor: Number(manifest.dependencies.react.match(/\d+/)?.[0]),
    tailwindMajor: Number(manifest.devDependencies.tailwindcss.match(/\d+/)?.[0]),
  },
  imports: Object.fromEntries(specs.map((spec) => [spec, spec.replaceAll("/", "_") + ".js"])),
  lockfiles: {
    "package-lock.json": appPackages,
    "tempo/package-lock.json": hostPackages,
  },
  files: Object.fromEntries([...outputs].sort(([a], [b]) => a.localeCompare(b))
    .map(([name, bytes]) => [name, digest(bytes)])),
};
outputs.set("manifest.json", Buffer.from(JSON.stringify(descriptor, null, 2) + "\n"));

if (process.argv.includes("--check")) {
  let actual = [];
  try { actual = await fs.readdir(destination); } catch {}
  const changed = [];
  for (const [name, bytes] of outputs) {
    let current;
    try { current = await fs.readFile(path.join(destination, name)); } catch {}
    if (!current || !current.equals(Buffer.from(bytes))) changed.push(name);
  }
  changed.push(...actual.filter((name) => !outputs.has(name)));
  if (changed.length) {
    throw new Error(`Prebuilt files are stale (${changed.join(", ")}). Run npm run prebuilt:generate`);
  }
  console.log("Prebuilt files match both lockfiles and the generator");
} else {
  await fs.mkdir(destination, { recursive: true });
  for (const name of await fs.readdir(destination)) {
    if (!outputs.has(name)) await fs.unlink(path.join(destination, name));
  }
  for (const [name, bytes] of outputs) await fs.writeFile(path.join(destination, name), bytes);
  console.log(`Generated ${outputs.size} files, ${[...outputs.values()]
    .reduce((total, bytes) => total + bytes.length, 0)} bytes`);
}
