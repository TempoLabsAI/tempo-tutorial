import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const folder = path.join(root, "tempo/prebuilt");
const read = async (file) => JSON.parse(await fs.readFile(file, "utf8"));
const manifest = await read(path.join(folder, "manifest.json"));
const load = (name) => import(pathToFileURL(path.join(folder, manifest.imports[name])).href);

test("every shipped file is covered by its manifest and the library set stays small", async () => {
  assert.equal(manifest.formatVersion, 1);
  assert.deepEqual((await fs.readdir(folder)).sort(),
    [...Object.keys(manifest.files), "manifest.json"].sort());
  assert.ok(Object.keys(manifest.files).length <= 40);
  for (const [file, expected] of Object.entries(manifest.files)) {
    const bytes = await fs.readFile(path.join(folder, file));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), expected, file);
  }
});

test("both lockfiles pin every bundled package; SDK and build tools stay outside", async () => {
  for (const [file, entries] of Object.entries(manifest.lockfiles)) {
    const lock = await read(path.join(root, file));
    for (const [key, expected] of Object.entries(entries)) {
      assert.equal(lock.packages[key].version, expected.version, `${file}: ${key}`);
      assert.equal(lock.packages[key].integrity, expected.integrity, `${file}: ${key}`);
      assert.notEqual(expected.name, "tempo-sdk");
      assert.notEqual(expected.name, "vite");
      assert.notEqual(expected.name, "esbuild");
    }
  }
});

test("Framer Motion and JSX use the same React instance as the host", async () => {
  const react = (await load("react")).default;
  const jsx = await load("react/jsx-runtime");
  const motion = await load("framer-motion");
  let calls = 0;
  const dispatcher = react.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
  dispatcher.current = {
    useRef(value) { calls++; return { current: value }; },
    useContext: () => ({ isStatic: false }),
    useEffect() {}, useLayoutEffect() {},
  };
  try {
    motion.useMotionValue(3);
    assert.equal(calls, 1);
    assert.equal(jsx.jsx("div", {}).$$typeof, Symbol.for("react.element"));
  } finally {
    dispatcher.current = null;
  }
});

test("every declared library entry loads without installed project modules", async () => {
  // Node loads the emitted ESM graph by file path. No bare imports remain in it.
  for (const name of Object.keys(manifest.imports)) await load(name);
  assert.equal(typeof (await load("react-dom/client")).createRoot, "function");
  assert.equal(typeof (await load("react")).useState, "function");
});
