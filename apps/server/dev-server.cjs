const esbuild = require("esbuild");

async function buildAndRun() {
  console.log("Building backend...");
  await esbuild.build({
    entryPoints: ["src/index.ts"],
    bundle: true,
    platform: "node",
    format: "cjs",
    packages: "external",
    outfile: "dist/index.cjs",
    sourcemap: true
  });

  console.log("Backend build complete.");
  console.log("Starting backend process...");
  require("./dist/index.cjs");
}

buildAndRun().catch((error) => {
  console.error(error);
  process.exit(1);
});
