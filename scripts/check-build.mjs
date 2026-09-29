#!/usr/bin/env node
/**
 * Post-build text check: reads every prerendered page in .next/server/app
 * and fails the build if visible words were glued together.
 *
 * Why: the JSX compiler can drop the space between an {expression} and the
 * text that follows it (it happened three times during the rebuild, e.g.
 * "Old Saybrook<!-- -->sits"). React marks those joins with <!-- -->, so a
 * letter on both sides of that marker is a glued word. Adjacent list items
 * with no whitespace between them ("</dd><dd") read as one word to screen
 * readers and copy/paste, so those fail too.
 *
 * Runs automatically after `npm run build` (the "postbuild" script).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = join(process.cwd(), ".next", "server", "app");

function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...htmlFiles(p));
    else if (name.endsWith(".html")) out.push(p);
  }
  return out;
}

let files;
try {
  files = htmlFiles(ROOT);
} catch {
  console.error("check-build: no build output at .next/server/app — run `next build` first.");
  process.exit(1);
}

const RULES = [
  { name: "glued words (text joined across a JSX expression)", re: /[A-Za-z][.,;:!?’”)]?<!-- -->[A-Za-z(“]/g },
  { name: "list items with no word boundary", re: /<\/dd><dd[\s>]/g },
];

const problems = [];
for (const file of files) {
  const html = readFileSync(file, "utf8");
  for (const rule of RULES) {
    for (const m of html.matchAll(rule.re)) {
      const i = m.index ?? 0;
      const context = html
        .slice(Math.max(0, i - 50), i + 50)
        .replace(/<[^>]+>/g, "")
        .replace(/\s+/g, " ");
      problems.push(`${relative(process.cwd(), file)}: ${rule.name}: …${context}…`);
    }
  }
}

if (problems.length) {
  console.error(`check-build: ${problems.length} problem(s) in the built HTML:`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log(`check-build: ${files.length} prerendered pages, no glued words.`);
