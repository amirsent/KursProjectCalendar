import { spawn } from "node:child_process";
import * as esbuild from "esbuild";

let child;

async function buildAndRun() {
  console.log("Building backend...");
  await esbuild.build({
    entryPoints: ["src/index.ts"],
    bundle: true,
    platform: "node",
    format: "esm",
    packages: "external",
    outfile: "dist/index.js",
    sourcemap: true
  });

  console.log("Backend build complete.");
  if (child) {
    child.kill();
  }

  console.log("Starting backend process...");
  child = spawn(process.execPath, ["dist/index.js"], {
    stdio: "inherit"
  });
}

await buildAndRun();

const ctx = await esbuild.context({
  entryPoints: ["src/index.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  packages: "external",
  outfile: "dist/index.js",
  sourcemap: true
});

await ctx.watch();
console.log("Backend watcher is running.");

process.on("SIGINT", async () => {
  if (child) {
    child.kill();
  }
  await ctx.dispose();
  process.exit(0);
});
