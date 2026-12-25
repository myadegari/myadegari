// Checks that the main routes serve their canonical link, robots meta and
// JSON-LD in the rendered HTML. Run `npm run build` before `npm test`.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
const SITE_URL = "https://www.mehyad.ir";

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitForServer(baseUrl, child, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`next start exited with code ${child.exitCode}`);
    try {
      const res = await fetch(baseUrl, { redirect: "manual" });
      if (res.status < 500) return;
    } catch {
      // Server is not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("next start did not become ready in time");
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`${name}="([^"]*)"`));
  return match ? match[1].replace(/&amp;/g, "&") : null;
}

function canonical(html) {
  const tags = html.match(/<link\b[^>]*>/g) ?? [];
  const tag = tags.find((t) => attr(t, "rel") === "canonical");
  return tag ? attr(tag, "href") : null;
}

function robotsMeta(html, name = "robots") {
  const tags = html.match(/<meta\b[^>]*>/g) ?? [];
  const tag = tags.find((t) => attr(t, "name") === name);
  return tag ? attr(tag, "content") : null;
}

function jsonLdNodes(html) {
  const scripts = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length > 0, "page has no JSON-LD script");
  const nodes = [];
  for (const [, body] of scripts) {
    const data = JSON.parse(body);
    if (Array.isArray(data["@graph"])) nodes.push(...data["@graph"]);
    else nodes.push(data);
  }
  return nodes;
}

function types(nodes) {
  return nodes.map((node) => node["@type"]);
}

function assertIndexableRobots(html, label) {
  const robots = robotsMeta(html);
  assert.ok(robots, `${label}: missing robots meta`);
  assert.match(robots, /\bindex\b/, `${label}: robots meta must allow indexing`);
  assert.match(robots, /\bfollow\b/, `${label}: robots meta must allow following`);
  assert.doesNotMatch(robots, /\bnoindex\b/, `${label}: robots meta must not block indexing`);
}

// Read the project slugs from the content source so a new project is covered
// automatically and a removed one cannot leave a stale test behind.
const contentSource = readFileSync(path.join(root, "lib", "content.ts"), "utf8");
const projectSlugs = [
  ...new Set([...contentSource.matchAll(/slug:\s*"([^"]+)"/g)].map((match) => match[1])),
];
assert.ok(projectSlugs.length > 0, "No project slugs found in lib/content.ts");

const pages = [
  {
    path: "/",
    canonical: SITE_URL,
    jsonLd: ["WebSite", "Person", "ProfilePage"],
  },
  {
    path: "/projects",
    canonical: `${SITE_URL}/projects`,
    jsonLd: ["WebSite", "Person", "BreadcrumbList", "CollectionPage"],
  },
  {
    path: "/certificates",
    canonical: `${SITE_URL}/certificates`,
    jsonLd: ["WebSite", "Person", "BreadcrumbList", "CollectionPage"],
  },
  ...projectSlugs.map((slug) => ({
    path: `/projects/${slug}`,
    canonical: `${SITE_URL}/projects/${slug}`,
    jsonLd: ["WebSite", "Person", "BreadcrumbList", "SoftwareSourceCode"],
  })),
];

describe("SEO metadata in rendered pages", () => {
  let child;
  let baseUrl;

  before(async () => {
    assert.ok(
      existsSync(path.join(root, ".next", "BUILD_ID")),
      "No production build found. Run `npm run build` before `npm test`."
    );
    const port = await freePort();
    baseUrl = `http://127.0.0.1:${port}`;
    child = spawn(
      process.execPath,
      [nextBin, "start", "-H", "127.0.0.1", "-p", String(port)],
      { cwd: root, stdio: ["ignore", "pipe", "pipe"] }
    );
    await waitForServer(baseUrl, child);
  });

  after(() => {
    if (child && child.exitCode === null) child.kill();
  });

  for (const page of pages) {
    it(`${page.path} serves canonical, indexable robots meta and JSON-LD`, async () => {
      const res = await fetch(`${baseUrl}${page.path}`, { redirect: "manual" });
      assert.equal(res.status, 200, `${page.path}: expected status 200`);
      const html = await res.text();

      assert.equal(canonical(html), page.canonical, `${page.path}: wrong canonical link`);
      assertIndexableRobots(html, page.path);

      const nodes = jsonLdNodes(html);
      for (const type of page.jsonLd) {
        assert.ok(types(nodes).includes(type), `${page.path}: missing ${type} JSON-LD`);
      }
    });
  }

  it("/robots.txt returns 200 and points to the sitemap", async () => {
    const res = await fetch(`${baseUrl}/robots.txt`, { redirect: "manual" });
    assert.equal(res.status, 200, "/robots.txt: expected status 200");
    const body = await res.text();
    assert.ok(body.includes(`Sitemap: ${SITE_URL}/sitemap.xml`), "/robots.txt: missing sitemap line");
    assert.match(body, /^Allow: \/$/m, "/robots.txt: missing Allow: / rule");
  });

  it("/sitemap.xml returns 200 and lists the site URL and every project URL", async () => {
    const res = await fetch(`${baseUrl}/sitemap.xml`, { redirect: "manual" });
    assert.equal(res.status, 200, "/sitemap.xml: expected status 200");
    const body = await res.text();
    const locs = new Set([...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim()));
    assert.ok(locs.has(SITE_URL), "/sitemap.xml: missing home URL");
    assert.ok(locs.has(`${SITE_URL}/projects`), "/sitemap.xml: missing /projects");
    assert.ok(locs.has(`${SITE_URL}/certificates`), "/sitemap.xml: missing /certificates");
    for (const slug of projectSlugs) {
      assert.ok(locs.has(`${SITE_URL}/projects/${slug}`), `/sitemap.xml: missing project URL for ${slug}`);
    }
  });

  it("/llms.txt returns 200 and lists the site and every project URL", async () => {
    const res = await fetch(`${baseUrl}/llms.txt`, { redirect: "manual" });
    assert.equal(res.status, 200, "/llms.txt: expected status 200");
    const body = await res.text();
    assert.ok(body.includes(SITE_URL), "/llms.txt: missing site URL");
    for (const slug of projectSlugs) {
      assert.ok(body.includes(`${SITE_URL}/projects/${slug}`), `/llms.txt: missing project URL for ${slug}`);
    }
  });
});
