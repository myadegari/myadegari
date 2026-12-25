// Submits URLs to IndexNow (Bing, Yandex, Seznam, Naver) so they are crawled
// sooner. The key is public by design: it is published at
// https://www.mehyad.ir/<key>.txt and read here from public/<key>.txt.
//
// Usage:
//   npm run indexnow                                  (submits every URL in the live sitemap)
//   npm run indexnow -- https://www.mehyad.ir/projects/nakhl-e-danesh
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "https://www.mehyad.ir";
const HOST = "www.mehyad.ir";
const publicDir = fileURLToPath(new URL("../public", import.meta.url));

const files = await readdir(publicDir);
const keyFile = files.find((name) => /^[a-f0-9]{32}\.txt$/.test(name));
if (!keyFile) {
  console.error("No IndexNow key file (32 hex chars + .txt) found in public/.");
  process.exit(1);
}
const key = (await readFile(path.join(publicDir, keyFile), "utf8")).trim();
if (key !== keyFile.replace(/\.txt$/, "")) {
  console.error(`Key file ${keyFile} must contain its own name without .txt.`);
  process.exit(1);
}

async function sitemapUrls() {
  const response = await fetch(`${SITE}/sitemap.xml`);
  if (!response.ok) throw new Error(`sitemap.xml returned ${response.status}`);
  const xml = await response.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
}

const args = process.argv.slice(2);
const urlList = args.length ? args : await sitemapUrls();
const foreign = urlList.filter((url) => url !== SITE && !url.startsWith(`${SITE}/`));
if (foreign.length) {
  console.error(`Only ${SITE} URLs can be submitted. Remove:\n${foreign.join("\n")}`);
  process.exit(1);
}
if (!urlList.length) {
  console.error("No URLs to submit.");
  process.exit(1);
}

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: HOST,
    key,
    keyLocation: `${SITE}/${keyFile}`,
    urlList,
  }),
});

// 200 and 202 both mean the URLs were accepted.
console.log(`IndexNow: ${response.status} ${response.statusText} (${urlList.length} URLs)`);
if (!response.ok) process.exit(1);
