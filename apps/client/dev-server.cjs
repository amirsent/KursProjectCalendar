const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { existsSync } = require("node:fs");
const path = require("node:path");
const esbuild = require("esbuild");

const rootDir = __dirname;
const outdir = path.join(rootDir, "dist-dev");
const port = Number(process.env.PORT || 5173);

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

async function build() {
  console.log("Building frontend...");
  await esbuild.build({
    entryPoints: [path.join(rootDir, "src/main.tsx")],
    bundle: true,
    outdir,
    format: "esm",
    splitting: true,
    sourcemap: true,
    loader: {
      ".css": "css"
    },
    define: {
      "import.meta.env.VITE_API_URL": JSON.stringify(process.env.VITE_API_URL || "http://localhost:4000/api")
    }
  });
  console.log("Frontend build complete.");
}

async function sendFile(res, filePath) {
  const ext = path.extname(filePath);
  const body = await readFile(filePath);
  res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
  res.end(body);
}

async function start() {
  await build();

  const server = createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url || "/", `http://localhost:${port}`).pathname);

      if (urlPath === "/src/main.css") {
        await sendFile(res, path.join(outdir, "main.css"));
        return;
      }

      if (urlPath === "/src/main.js") {
        await sendFile(res, path.join(outdir, "main.js"));
        return;
      }

      if (urlPath.startsWith("/src/") && existsSync(path.join(outdir, path.basename(urlPath)))) {
        await sendFile(res, path.join(outdir, path.basename(urlPath)));
        return;
      }

      const html = `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Booking Calendar</title>
    <link rel="stylesheet" href="/src/main.css" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>`;

      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(html);
    } catch (error) {
      console.error(error);
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Frontend dev server error");
    }
  });

  server.listen(port, "127.0.0.1", () => {
    console.log(`Frontend dev server is running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
