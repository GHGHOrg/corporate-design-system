// A local web server for the browser proof (iteration 11, step 8; plan/iterations/11-generators.md, the owner's A):
// it serves proof/ so a browser loads the font sheets' fonts (Chrome refuses fonts on a file:// page). Security-
// relevant (CLAUDE.md section 5), so it does as little as it can, each rule with its test (scripts/serve-proof.test.mjs):
// - it binds 127.0.0.1 only, never another interface, and answers only a Host of 127.0.0.1 or localhost with its
//   port (421 otherwise), so a page on another site cannot reach it through DNS rebinding;
// - it answers GET and HEAD only (405 otherwise) and lists no directory (404);
// - a request's path is decoded once: a malformed % escape, a NUL byte or a backslash is refused (400);
// - the path is resolved against the folder and refused unless path.relative keeps it inside (403), and the file's
//   real path (realpathSync) must be inside the folder's real path too, so a link cannot lead out (403);
// - only these kinds of file are served, each with its content type: html, css, json, ttf, otf (404 otherwise).
// Built-in modules only.
//
// As a command: node scripts/serve-proof.mjs [--port <port>]   (default 8080; 0 picks a free one)
//   serves proof/, prints the page's address and that Ctrl+C stops it.

import http from "node:http";
import { statSync, realpathSync, createReadStream } from "node:fs";
import { join, resolve as resolvePath, relative, isAbsolute, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HOST = "127.0.0.1";
export const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
};

const inside = (root, path) => {
  const rel = relative(root, path);
  return rel !== "" && !rel.startsWith("..") && !isAbsolute(rel);
};

// What a request's path leads to: { status, file?, type? }. Never a file outside root.
export function resolveRequest(root, url) {
  const raw = String(url).split(/[?#]/)[0];
  if (!raw.startsWith("/")) return { status: 400 };
  let path;
  try {
    path = decodeURIComponent(raw);
  } catch {
    return { status: 400 };
  }
  if (path.includes("\0") || path.includes("\\")) return { status: 400 };
  const rel = path.replace(/^\/+/, "");
  if (rel === "" || isAbsolute(rel) || /^[A-Za-z]:/.test(rel)) return { status: rel === "" ? 404 : 403 };
  const full = resolvePath(root, rel);
  if (!inside(root, full)) return { status: 403 };
  let stat;
  try {
    stat = statSync(full);
  } catch {
    return { status: 404 };
  }
  if (!stat.isFile()) return { status: 404 };
  const real = realpathSync(full);
  if (!inside(realpathSync(root), real)) return { status: 403 };
  const type = TYPES[extname(real).toLowerCase()];
  if (!type) return { status: 404 };
  return { status: 200, file: real, type, size: stat.size };
}

const REASONS = { 400: "bad request", 403: "forbidden", 404: "not found", 405: "method not allowed", 421: "misdirected request" };

export function startServer({ root, port = 8080 }) {
  const folder = resolvePath(root);
  const server = http.createServer((req, res) => {
    const plain = (status, extra = {}) => {
      res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8", "X-Content-Type-Options": "nosniff", ...extra });
      res.end(`${status} ${REASONS[status]}\n`);
    };
    const port = server.address().port;
    if (req.headers.host !== `${HOST}:${port}` && req.headers.host !== `localhost:${port}`) return plain(421);
    if (req.method !== "GET" && req.method !== "HEAD") return plain(405, { Allow: "GET, HEAD" });
    const found = resolveRequest(folder, req.url);
    if (found.status !== 200) return plain(found.status);
    res.writeHead(200, { "Content-Type": found.type, "Content-Length": found.size, "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" });
    if (req.method === "HEAD") return res.end();
    createReadStream(found.file).on("error", () => res.destroy()).pipe(res);
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, HOST, () => resolve(server));
  });
}

if (process.argv[1] && resolvePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--port");
  const port = at >= 0 ? Number(args[at + 1]) : 8080;
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.log("serve-proof: --port takes a number from 0 to 65535");
    process.exit(1);
  }
  const server = await startServer({ root: join(dirname(fileURLToPath(import.meta.url)), "..", "proof"), port });
  console.log(`serve-proof: http://${HOST}:${server.address().port}/web-outputs.html (proof/ only, this machine only). Ctrl+C stops it.`);
}
