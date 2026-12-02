#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import YAML from "yaml";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const CONTENT_DIR = path.join(ROOT, "content");
const CONFIG_PATH = path.join(ROOT, "quartz.config.yaml");

// Explicit, named allowlist of synthetic/generated HTML pages that have no
// corresponding markdown source in content/. Any new generated page type
// must be explicitly reviewed and added here or it will fail closed.
const ALLOWLISTED_GENERATED_HTML = new Set([
  "404.html",
  "tags/index.html",
]);

function walkFiles(dir, ext, baseDir = dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, ext, baseDir));
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      const rel = path.relative(baseDir, fullPath).split(path.sep).join("/");
      results.push({ fullPath, rel });
    }
  }
  return results.sort((a, b) => a.rel.localeCompare(b.rel));
}

function getConfiguredHost() {
  if (!fs.existsSync(CONFIG_PATH)) return null;
  const parsed = YAML.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  const baseUrl = parsed?.configuration?.baseUrl;
  if (!baseUrl || typeof baseUrl !== "string") return null;
  const normalized = baseUrl.replace(/^https?:\/\//, "");
  return new URL(`https://${normalized}`).host;
}

function buildSourceIndex() {
  const byHtml = new Map();
  const byFilePath = new Map();
  const mdFiles = walkFiles(CONTENT_DIR, ".md");
  for (const { fullPath, rel } of mdFiles) {
    const raw = fs.readFileSync(fullPath, "utf8");
    const parsed = matter(raw);
    const publish = parsed.data?.publish;
    const entry = { source: `content/${rel}`, publish };
    byFilePath.set(rel, entry);

    const noExt = rel.slice(0, -3);
    if (noExt === "index" || noExt.endsWith("/index")) {
      byHtml.set(`${noExt}.html`, entry);
    } else {
      byHtml.set(`${noExt}.html`, entry);
      byHtml.set(`${noExt}/index.html`, entry);
    }
  }
  return { byHtml, byFilePath };
}

function slugToHtmlCandidates(slug) {
  const clean = String(slug).replace(/^\/+/, "");
  if (clean === "" || clean.endsWith("/")) {
    return [`${clean}index.html`];
  }
  if (clean.endsWith(".html")) {
    return [clean];
  }
  if (clean === "index" || clean.endsWith("/index")) {
    return [`${clean}.html`];
  }
  return [`${clean}.html`, `${clean}/index.html`];
}

function urlToHtmlCandidates(rawUrl, expectedHost) {
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }
  if (expectedHost && parsed.host !== expectedHost) {
    return null;
  }
  const pathname = decodeURIComponent(parsed.pathname).replace(/^\/+/, "");
  return slugToHtmlCandidates(pathname);
}

function verifyCandidates(label, candidates, sourceIndex) {
  if (!candidates || candidates.length === 0) {
    return { ok: false, message: `${label}: could not resolve to a site path` };
  }
  for (const rel of candidates) {
    if (ALLOWLISTED_GENERATED_HTML.has(rel)) {
      return { ok: true, allowlisted: true, message: `${label} (allowlisted generated page)` };
    }
  }
  for (const rel of candidates) {
    const match = sourceIndex.byHtml.get(rel);
    if (match) {
      if (match.publish !== true) {
        return {
          ok: false,
          message: `${label}: source ${match.source} has publish=${JSON.stringify(match.publish)} (must be true)`,
        };
      }
      return { ok: true, allowlisted: false, message: `${label} <- ${match.source} (publish: true)` };
    }
  }
  return {
    ok: false,
    message: `${label}: no matching content/*.md source and not in explicit allowlist`,
  };
}

function extractTagBlocks(xml, tagName) {
  const blocks = [];
  const re = new RegExp("<" + tagName + "(?:\\s[^>]*)?>([\\s\\S]*?)<\/" + tagName + ">", "g");
  let match;
  while ((match = re.exec(xml)) !== null) {
    blocks.push(match[1]);
  }
  return blocks;
}

function extractFirstTagText(xml, tagName) {
  const re = new RegExp("<" + tagName + "(?:\\s[^>]*)?>([\\s\\S]*?)<\/" + tagName + ">");
  const match = re.exec(xml);
  return match ? match[1].trim() : null;
}

function checkHtml(sourceIndex, failures, verified) {
  const htmlFiles = walkFiles(PUBLIC_DIR, ".html");
  if (htmlFiles.length === 0) {
    failures.push("public/: contains no emitted .html files");
    return;
  }
  for (const { rel } of htmlFiles) {
    const res = verifyCandidates(rel, [rel], sourceIndex);
    if (res.ok) {
      verified.html.push(res.message);
    } else {
      failures.push(res.message);
    }
  }
}

function checkRss(sourceIndex, expectedHost, failures, verified) {
  const rssPath = path.join(PUBLIC_DIR, "index.xml");
  if (!fs.existsSync(rssPath)) {
    failures.push("index.xml: missing from public/");
    return;
  }
  const xml = fs.readFileSync(rssPath, "utf8");
  if (!xml.includes("<rss") || !xml.includes("<channel>")) {
    failures.push("index.xml: malformed RSS (missing <rss> or <channel>)");
    return;
  }
  const items = extractTagBlocks(xml, "item");
  for (let i = 0; i < items.length; i++) {
    const link = extractFirstTagText(items[i], "link");
    if (!link) {
      failures.push(`index.xml item[${i}]: missing <link>`);
      continue;
    }
    const candidates = urlToHtmlCandidates(link, expectedHost);
    const res = verifyCandidates(`index.xml: ${link}`, candidates, sourceIndex);
    if (res.ok) {
      verified.rss.push(res.message);
    } else {
      failures.push(res.message);
    }
  }
}

function checkSitemap(sourceIndex, expectedHost, failures, verified) {
  const sitemapPath = path.join(PUBLIC_DIR, "sitemap.xml");
  if (!fs.existsSync(sitemapPath)) {
    failures.push("sitemap.xml: missing from public/");
    return;
  }
  const xml = fs.readFileSync(sitemapPath, "utf8");
  if (!xml.includes("<urlset")) {
    failures.push("sitemap.xml: malformed sitemap (missing <urlset>)");
    return;
  }
  const urls = extractTagBlocks(xml, "url");
  for (let i = 0; i < urls.length; i++) {
    const loc = extractFirstTagText(urls[i], "loc");
    if (!loc) {
      failures.push(`sitemap.xml url[${i}]: missing <loc>`);
      continue;
    }
    const candidates = urlToHtmlCandidates(loc, expectedHost);
    const res = verifyCandidates(`sitemap.xml: ${loc}`, candidates, sourceIndex);
    if (res.ok) {
      verified.sitemap.push(res.message);
    } else {
      failures.push(res.message);
    }
  }
}

function checkContentIndex(sourceIndex, failures, verified) {
  const indexPath = path.join(PUBLIC_DIR, "static", "contentIndex.json");
  if (!fs.existsSync(indexPath)) {
    failures.push("static/contentIndex.json: missing from public/");
    return;
  }
  let data;
  try {
    data = JSON.parse(fs.readFileSync(indexPath, "utf8"));
  } catch (err) {
    failures.push(`static/contentIndex.json: invalid JSON (${err.message})`);
    return;
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    failures.push("static/contentIndex.json: expected a JSON object");
    return;
  }

  for (const [key, entry] of Object.entries(data)) {
    const label = `static/contentIndex.json[${key}]`;
    if (!entry || typeof entry !== "object") {
      failures.push(`${label}: invalid entry object`);
      continue;
    }
    const slug = entry.slug ?? key;
    const candidates = slugToHtmlCandidates(slug);
    const res = verifyCandidates(label, candidates, sourceIndex);
    if (!res.ok) {
      failures.push(res.message);
      continue;
    }
    if (!res.allowlisted && entry.filePath) {
      const fp = String(entry.filePath).replace(/^content\//, "");
      const fpMatch = sourceIndex.byFilePath.get(fp);
      if (!fpMatch) {
        failures.push(`${label}: filePath ${entry.filePath} has no matching content/*.md source`);
        continue;
      }
      if (fpMatch.publish !== true) {
        failures.push(
          `${label}: filePath ${fpMatch.source} has publish=${JSON.stringify(fpMatch.publish)} (must be true)`,
        );
        continue;
      }
    }
    verified.contentIndex.push(res.message);
  }
}

function main() {
  if (!fs.existsSync(PUBLIC_DIR)) {
    console.error("FAIL: public/ directory does not exist.");
    process.exit(1);
  }

  const expectedHost = getConfiguredHost();
  const sourceIndex = buildSourceIndex();
  const failures = [];
  const verified = {
    html: [],
    rss: [],
    sitemap: [],
    contentIndex: [],
  };

  checkHtml(sourceIndex, failures, verified);
  checkRss(sourceIndex, expectedHost, failures, verified);
  checkSitemap(sourceIndex, expectedHost, failures, verified);
  checkContentIndex(sourceIndex, failures, verified);

  if (failures.length > 0) {
    console.error("FAIL: explicit-publish gate check failed:");
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exit(1);
  }

  console.log(
    `PASS: verified ${verified.html.length} HTML page(s), ${verified.rss.length} RSS item(s), ${verified.sitemap.length} sitemap URL(s), ${verified.contentIndex.length} search index entry(ies):`,
  );
  for (const group of [verified.html, verified.rss, verified.sitemap, verified.contentIndex]) {
    for (const v of group) {
      console.log(`  - ${v}`);
    }
  }
}

main();
