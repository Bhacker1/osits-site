#!/usr/bin/env node
/**
 * IndexNow: tells Bing (and Yandex, Seznam, Naver) that pages changed, so
 * they recrawl within hours instead of weeks. ChatGPT search leans on Bing's
 * index, so this is the quickest way to get new copy in front of it.
 *
 *   node scripts/indexnow.mjs https://oldsaybrookitsolutions.com
 *
 * Run it after a production deploy. It reads the live sitemap.xml and submits
 * every URL. The key is the file public/<key>.txt, which proves the site is
 * ours; the key file must be live on the same host before this works.
 * No dependencies.
 */
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const keyFile = readdirSync(join(ROOT, "public")).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) {
  console.error("indexnow: no public/<32 hex>.txt key file found.");
  process.exit(1);
}
const key = keyFile.replace(/\.txt$/, "");

const site = (process.argv[2] ?? process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");
if (!/^https:\/\//.test(site)) {
  console.error("indexnow: pass the live site, e.g. node scripts/indexnow.mjs https://oldsaybrookitsolutions.com");
  process.exit(1);
}
const host = new URL(site).host;

const keyRes = await fetch(`${site}/${keyFile}`);
const served = keyRes.ok ? (await keyRes.text()).trim() : "";
if (served !== key) {
  console.error(`indexnow: ${site}/${keyFile} does not serve the key (HTTP ${keyRes.status}). Deploy first.`);
  process.exit(1);
}

const xml = await (await fetch(`${site}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()).filter((u) => new URL(u).host === host);
if (!urlList.length) {
  console.error(`indexnow: no URLs on ${host} in ${site}/sitemap.xml.`);
  process.exit(1);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `${site}/${keyFile}`, urlList }),
});
// 200 = accepted, 202 = accepted, key validation pending.
console.log(`indexnow: HTTP ${res.status} for ${urlList.length} URLs on ${host}`);
for (const u of urlList) console.log(`  ${u}`);
if (!res.ok) {
  console.error(await res.text());
  process.exit(1);
}
