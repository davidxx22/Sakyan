import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out/", import.meta.url));
const host = process.env.HOST ?? "127.0.0.1";
const port = Number(process.env.PORT ?? 4173);

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

try {
  await stat(resolve(root, "sw.js"));
} catch {
  console.error("Run npm run build before starting the production preview.");
  process.exit(1);
}

createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (pathname.includes("\\") || pathname.includes(":") || pathname.includes("\0")) throw Error("Invalid path");
  } catch {
    response.writeHead(400).end();
    return;
  }

  let filename = resolve(root, "." + pathname);
  const rel = relative(root, filename);
  if (rel === ".." || rel.startsWith(".." + sep)) {
    response.writeHead(404).end();
    return;
  }

  let code = 200;
  let info;
  try {
    info = await stat(filename);
    if (info.isDirectory()) {
      filename = resolve(filename, "index.html");
      info = await stat(filename);
    }
    if (!info.isFile()) throw Error("File unavailable");
  } catch {
    code = 404;
    filename = resolve(root, "404.html");
    info = await stat(filename).catch(() => null);
    if (!info) {
      response.writeHead(code).end();
      return;
    }
  }

  response.writeHead(code, {
    "Content-Type": mimeTypes[extname(filename)] ?? "application/octet-stream",
    "Content-Length": info.size,
    "Cache-Control": pathname.startsWith("/_next/static/") ? "public, max-age=31536000, immutable" : "no-cache",
    "X-Content-Type-Options": "nosniff",
  });
  if (request.method === "HEAD") {
    response.end();
    return;
  }
  const stream = createReadStream(filename);
  stream.on("error", () => response.destroy());
  stream.pipe(response);
}).listen(port, host, () => console.log(`Sakyan production preview at http://${host}:${port}`));
