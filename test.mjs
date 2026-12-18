import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { once } from "node:events";
import path from "node:path";
import { tmpdir } from "node:os";
import { setTimeout as wait } from "node:timers/promises";
const dir = await mkdtemp(path.join(tmpdir(), "longshang-test-"));
const port = process.env.TEST_PORT || "43181";
const root = "http://127.0.0.1:" + port;
const server = spawn(process.execPath, ["server.mjs"], {
  env: { ...process.env, PORT: port, HOST: "127.0.0.1", DATA_DIR: dir },
});
try {
  await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(() => {
      throw Error("preview failed to start");
    }),
  ]);
  const get = (url) => fetch(root + url);
  const sitemap = await (await get("/sitemap.xml")).text();
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => new URL(m[1]),
  );
  assert.equal(pages.length, 16);
  const urls = new Set(pages.map((p) => p.pathname)),
    titles = new Set(),
    assets = new Set();
  for (const url of pages) {
    const r = await get(url.pathname);
    assert.equal(r.status, 200, url.pathname);
    const html = await r.text();
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title);
    titles.add(title);
    assert.ok(
      html.includes('rel="canonical" href="' + url.href + '"'),
      url.href,
    );
    assert.ok(html.includes("application/ld+json"));
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    for (const [, heading] of html.matchAll(/<h[1-3]\b[^>]*>(.*?)<\/h[1-3]>/gs))
      assert.doesNotMatch(
        heading.replace(/<[^>]+>/g, ""),
        /[？?]/,
        url.pathname,
      );
    if (url.pathname === "/") {
      const hero = html.match(
        /<section class="hero home">(.*?)<\/section>/s,
      )?.[1];
      assert.ok(hero);
      assert.match(hero, /href="\/technology\/">农业科技<\/a>/);
      assert.match(hero, /href="\/learning\/">活动研学<\/a>/);
    }
    assert.match(html, /<meta name="description"/);
    assert.ok(html.includes("湘潭市文野科技有限责任公司"));
    for (const href of [
      "mailto:sake99love@gmail.com",
      "tel:13165566223",
      "tel:19044322817",
    ]) {
      const links = html.split('href="' + href + '"').length - 1;
      assert.equal(links, url.pathname === "/contact/" ? 2 : 1);
    }
    assert.doesNotMatch(html, /<img\b|\.(webp|jpe?g|png)\b/i);
    for (const link of html.matchAll(/<a [^>]*href="(\/[^"]*)"/g))
      assert.ok(urls.has(new URL(link[1], root).pathname), link[1]);
    for (const asset of html.matchAll(
      /(?:src|href)="(\/_next\/static\/[^"]+)"/g,
    ))
      assets.add(asset[1]);
  }
  assert.equal(titles.size, 16);
  for (const [src, type] of [
    ["/icon.svg", "image/svg+xml"],
    ["/wenye.png", "image/png"],
    ["/longshang-serif.woff2", "font/woff2"],
  ]) {
    const asset = await get(src);
    assert.equal(asset.status, 200);
    assert.equal(asset.headers.get("content-type"), type);
  }
  for (const src of assets) {
    const r = await fetch(root + src, { method: "HEAD" });
    assert.equal(r.status, 200, src);
  }
  console.log(
    "16 pre-rendered pages, titles, canonicals, JSON-LD, internal links and " +
      assets.size +
      " assets passed",
  );
  assert.equal((await get("/missing/")).status, 404);
  assert.equal(
    (await fetch(root + "/film.mp4", { headers: { Range: "bytes=0-100" } }))
      .status,
    206,
  );
  const request = (topic, message, contact, origin = root) =>
    fetch(root + "/api/contact", {
      method: "POST",
      headers: { origin },
      body: new URLSearchParams({ topic, message, contact }),
    });
  assert.equal(
    (
      await request(
        "活动研学",
        "test",
        "test@example.org",
        "https://other.invalid",
      )
    ).status,
    403,
  );
  assert.equal((await request("农业科技", "test", "bad")).status, 400);
  for (const topic of ["活动研学", "农业科技"]) {
    const r = await request(topic, "测试需求", "example@example.org");
    assert.equal(r.status, 201);
    assert.equal((await r.json()).saved, true);
  }
  const records = (await readFile(path.join(dir, "inquiries.ndjson"), "utf8"))
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s));
  assert.deepEqual(
    records.map((r) => r.topic),
    ["活动研学", "农业科技"],
  );
  assert.equal((await get("/private-data/inquiries.ndjson")).status, 404);
  console.log(
    "404, video seek, invalid requests, inquiry persistence and privacy passed",
  );
} finally {
  server.kill();
  if (server.exitCode === null)
    await Promise.race([once(server, "exit"), wait(2000)]);
  await rm(dir, { recursive: true, force: true });
}
