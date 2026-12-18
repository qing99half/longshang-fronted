import http from "node:http";
import { stat, mkdir, appendFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const project = fileURLToPath(new URL(".", import.meta.url));
const root = path.join(project, "out");
const store = path.resolve(
  process.env.DATA_DIR || path.join(project, "private-data"),
);
if (store === root || store.startsWith(root + path.sep))
  throw Error("Please keep DATA_DIR outside out/");
const types = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".json": "application/json",
};
const requests = new Map();
setInterval(() => requests.clear(), 60000).unref();
async function contact(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  function reply(code, saved = false) {
    res.writeHead(code);
    res.end(JSON.stringify({ saved }));
  }
  if (req.method !== "POST") return reply(405);
  if (
    req.headers.origin &&
    new URL(req.headers.origin).host !== req.headers.host
  )
    return reply(403);
  if (
    !req.headers["content-type"]?.startsWith(
      "application/x-www-form-urlencoded",
    )
  )
    return reply(415);
  const addr = req.socket.remoteAddress;
  const count = requests.get(addr) || 0;
  if (count >= 8) return reply(429);
  requests.set(addr, count + 1);
  let body = "";
  for await (const data of req) {
    body += data;
    if (body.length > 20000) return reply(413);
  }
  const form = new URLSearchParams(body);
  const [topic, contact, message] = ["topic", "contact", "message"].map(
    (key) => form.get(key)?.trim() ?? "",
  );
  if (
    !["活动研学", "农业科技", "基地共建"].includes(topic) ||
    !/^([^\s@]+@[^\s@]+\.[^\s@]+|\+?[\d -]{6,24})$/.test(contact) ||
    contact.length > 120 ||
    message.length < 3 ||
    message.length > 1200
  )
    return reply(400);
  await mkdir(store, { recursive: true, mode: 0o700 });
  await appendFile(
    path.join(store, "inquiries.ndjson"),
    JSON.stringify({
      created: new Date().toISOString(),
      topic,
      contact,
      message,
    }) + "\n",
    { mode: 0o600 },
  );
  if (req.headers.accept?.includes("text/html")) {
    res.writeHead(201, { "Content-Type": "text/html; charset=utf-8" });
    return res.end('<p>已收到你的合作需求。</p><a href="/">回到首页</a>');
  }
  reply(201, true);
}
async function serve(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  let url;
  try {
    url = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (url === "/api/contact") return contact(req, res);
  if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
  if (
    /[\\:\x00-\x1F]/.test(url) ||
    url.split("/").includes("..") ||
    url.startsWith("//")
  )
    return res.writeHead(400).end();
  let file = path.resolve(root, "." + url);
  if (file !== root && !file.startsWith(root + path.sep))
    return res.writeHead(404).end();
  if (url.endsWith("/")) file = path.join(file, "index.html");
  let info = await stat(file).catch(() => null);
  if (info?.isDirectory()) {
    res.writeHead(308, { location: encodeURI(url + "/") });
    res.end();
    return;
  }
  let code = 200;
  if (!info) {
    file = path.join(root, "404.html");
    info = await stat(file);
    code = 404;
  }
  res.setHeader(
    "Content-Type",
    types[path.extname(file)] || "application/octet-stream",
  );
  res.setHeader(
    "Cache-Control",
    url.startsWith("/_next/static/") && code === 200
      ? "public, max-age=31536000, immutable"
      : "no-cache",
  );
  let start = 0,
    end = info.size - 1;
  if (file.endsWith(".mp4")) {
    res.setHeader("Accept-Ranges", "bytes");
    if (req.headers.range) {
      const m = req.headers.range.match(/^bytes=(\d+)-(\d*)$/);
      if (!m || +m[1] >= info.size || (m[2] && +m[2] < +m[1]))
        return res
          .writeHead(416, { "Content-Range": "bytes */" + info.size })
          .end();
      start = +m[1];
      if (m[2]) end = Math.min(end, +m[2]);
      code = 206;
      res.setHeader(
        "Content-Range",
        "bytes " + start + "-" + end + "/" + info.size,
      );
    }
  }
  res.writeHead(code, { "Content-Length": end - start + 1 });
  if (req.method === "HEAD" || info.size === 0) return res.end();
  createReadStream(file, { start, end })
    .on("error", () => res.destroy())
    .pipe(res);
}
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";
http
  .createServer((req, res) =>
    serve(req, res).catch(() => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    }),
  )
  .listen(port, host, () => console.log("http://" + host + ":" + port));
