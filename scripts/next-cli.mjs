import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import path from "node:path";

const require = createRequire(import.meta.url);
const args = process.argv.slice(2);
const command = args[0] ?? "dev";

function isNativeSwcAvailable() {
  if (process.platform !== "win32") return true;
  try {
    require("@next/swc-win32-x64-msvc");
    return true;
  } catch {
    return false;
  }
}

const env = { ...process.env };
const nextArgs = [...args];

if (!isNativeSwcAvailable()) {
  try {
    const wasmPkgJson = require.resolve("@next/swc-wasm-nodejs/package.json");
    env.NEXT_TEST_WASM = "1";
    env.NEXT_TEST_WASM_DIR = path.dirname(wasmPkgJson);
    if ((command === "dev" || command === "build") && !nextArgs.includes("--webpack")) {
      nextArgs.push("--webpack");
    }
  } catch {
    // Let Next.js report its standard error if WASM fallback is unavailable.
  }
} else if (
  process.platform === "win32" &&
  command === "build" &&
  process.env.ANVESA_USE_TURBOPACK !== "1" &&
  !nextArgs.includes("--webpack") &&
  !nextArgs.includes("--turbopack")
) {
  nextArgs.push("--webpack");
}

const nextBin = require.resolve("next/dist/bin/next");
const child = spawn(process.execPath, [nextBin, ...nextArgs], {
  stdio: "inherit",
  env,
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
