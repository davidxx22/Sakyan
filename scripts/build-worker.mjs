import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { posix } from "node:path";

const output = new URL("../out/", import.meta.url);
const routes = {
  "/": "index.html",
  "/cars/": "cars/index.html",
  "/bookings/": "bookings/index.html",
  "/profile/": "profile/index.html",
  "/notifications/": "notifications/index.html",
  "/messages/": "messages/index.html",
};
const files = new Map(Object.entries(routes));
files.set("/offline.html", "offline.html");
files.set("/manifest.webmanifest", "manifest.webmanifest");

for (const directory of ["_next/static", "assets", "icons"]) {
  for (const path of await listFiles(directory)) files.set(`/${path}`, path);
}

async function listFiles(directory) {
  const entries = await readdir(new URL(`${directory}/`, output), { withFileTypes: true });
  const paths = [];
  for (const entry of entries) {
    const path = posix.join(directory, entry.name);
    if (entry.isDirectory()) paths.push(...await listFiles(path));
    else if (entry.isFile() && !path.endsWith(".map")) paths.push(path);
  }
  return paths.sort();
}

const worker = await readFile(new URL("./worker.js", import.meta.url), "utf8");
const hash = createHash("sha256").update(worker);
for (const [url, filename] of files) {
  hash.update(url);
  hash.update(await readFile(new URL(filename, output)));
}

const version = hash.digest("hex").slice(0, 16);
await writeFile(new URL("sw.js", output), [
  `const RELEASE = ${JSON.stringify(version)};`,
  `const ROUTES = ${JSON.stringify(Object.keys(routes))};`,
  `const PRECACHE = ${JSON.stringify([...files.keys()])};`,
  worker,
].join("\n"));
console.log(`Prepared the Sakyan offline cache for ${files.size} files (${version}).`);
