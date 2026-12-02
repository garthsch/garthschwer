#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const CONTENT_DIR = path.join(ROOT, "content");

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

function buildSourceIndex() {
  const index = new Map();
  const mdFiles = walkFiles(CONTENT_DIR, ".md");
  for (const { fullPath, rel } of mdFiles) {
    const raw = fs.readFileSync(fullPath, "utf8");
    const parsed = matter(raw);
    const publish = parsed.data?.publish;
    const entry = { source: `content/${rel}`, publish };

    const noExt = rel.slice(0, -3);
    if (noExt === "index" || noExt.endsWith("/index")) {
      index.set(`${noExt}.html`, entry);
    } else {
      index.set(`${noExt}.html`, entry);
      index.set(`${noExt}/index.html`, entry);
    }
  }
  return index;
}

function main() {
  if (!fs.existsSync(PUBLIC_DIR)) {
    console.error("FAIL: public/ directory does not exist.");
    process.exit(1);
  }

  const htmlFiles = walkFiles(PUBLIC_DIR, ".html");
  if (htmlFiles.length === 0) {
    console.error("FAIL: public/ contains no emitted .html files.");
    process.exit(1);
  }

  const sourceIndex = buildSourceIndex();
  const failures = [];
  const verified = [];

  for (const { rel } of htmlFiles) {
    if (ALLOWLISTED_GENERATED_HTML.has(rel)) {
      verified.push(`${rel} (allowlisted generated page)`);
      continue;
    }

    const match = sourceIndex.get(rel);
    if (!match) {
      failures.push(
        `${rel}: no matching content/*.md source and not in explicit allowlist`,
      );
      continue;
    }

    if (match.publish !== true) {
      failures.push(
        `${rel}: source ${match.source} has publish=${JSON.stringify(match.publish)} (must be true)`,
      );
      continue;
    }

    verified.push(`${rel} <- ${match.source} (publish: true)`);
  }

  if (failures.length > 0) {
    console.error("FAIL: explicit-publish gate check failed:");
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exit(1);
  }

  console.log(`PASS: ${verified.length} emitted HTML page(s) verified:`);
  for (const v of verified) {
    console.log(`  - ${v}`);
  }
}

main();
