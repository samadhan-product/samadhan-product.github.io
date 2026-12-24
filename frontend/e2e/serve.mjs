// Serves the site the way GitHub Pages does after deploy.yml assembles it:
// Vite output first, then the static sections from the repo root, 404.html for misses.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const roots = [path.resolve(here, "../build"), path.resolve(here, "../..")];
const port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon",
  ".xml": "application/xml", ".txt": "text/plain", ".woff2": "font/woff2",
};

function find(urlPath) {
  for (const root of roots) {
    let file = path.join(root, urlPath);
    if (!file.startsWith(root)) return null;
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (fs.existsSync(file) && fs.statSync(file).isFile()) return file;
  }
  return null;
}

http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (!urlPath.endsWith("/") && !path.extname(urlPath) && find(urlPath + "/")) {
    res.writeHead(301, { Location: urlPath + "/" });
    return res.end();
  }
  const file = find(urlPath);
  const status = file ? 200 : 404;
  const target = file || find("/404.html");
  res.writeHead(status, { "Content-Type": types[path.extname(target)] || "application/octet-stream" });
  fs.createReadStream(target).pipe(res);
}).listen(port, () => console.log(`serving on http://localhost:${port}`));
