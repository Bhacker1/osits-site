#!/usr/bin/env node
/**
 * Honesty check — runs before every build (package.json "prebuild").
 *
 * Fails the build when the source contains:
 *   - invented or stale proof (ratings, review counts, slot counts, seasons,
 *     fabricated names from the old site, fake status lines)
 *   - puffery the owner has banned (concept-A §2.9)
 *   - agency voice ("we'd", "our team") on a one-person studio
 *   - outbound links to *.vercel.app projects that are not ours to link
 *   - an owner age that has not been re-confirmed for more than 330 days
 * and prints every owner-stated claim as a reminder.
 *
 * Scans app/, components/, content/, lib/ (.ts .tsx .js .jsx .mjs .css .md).
 * Comment-only lines are skipped: honesty is about what visitors can read.
 * No dependencies; reads files as text.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCAN_DIRS = ["app", "components", "content", "lib"];
const EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", ".md"]);
const SKIP_DIRS = new Set(["node_modules", ".next", "_media", "_fonts"]);
const AGE_MAX_DAYS = 330;

/** Sample press for the fictional Tidemark restaurant is allowed there only. */
const TIDEMARK_DEMO = ["app", "lab", "the-tidemark", "_demo"].join(sep) + sep;

/**
 * Rules: { id, re, why, allowIn? } — allowIn: path prefixes where the rule is off.
 * Patterns are case-insensitive unless noted.
 */
const RULES = [
  // Invented proof
  { id: "rating", re: /(?<![\w.\-/#])4\.9(?![\d.])(?!\s*(?:px|rem|em|%|deg|s|ms|vw|vh|lh)\b)/, why: "a star rating the business does not have" },
  { id: "rating", re: /\b5\.0\s*(?:avg|average|stars?|★)/i, why: "a star rating the business does not have" },
  { id: "rating", re: /★{3,}|⭐{2,}/, why: "star-rating glyphs" },
  { id: "rating", re: /\b[1-5](?:\.\d)?\s*(?:out of 5\b|stars?\b|★|⭐)|\brated\s+[1-5](?:\.\d)?\b|\b[1-5]-star\b/i, why: "a star rating the business does not have" },
  { id: "review-count", re: /\b\d[\d,.]*\s*\+?\s*(?:google\s+)?(?:reviews?|ratings?)\b/i, why: "a review/rating count" },
  { id: "review-count", re: /\b(?:reviews?|ratings?)\s*[:(·]\s*\d/i, why: "a review/rating count" },
  // A count rendered by a component (e.g. <Counter to={482} />) with "reviews" on the next line.
  { id: "review-count", re: /\{\s*\d{2,}\s*\}[^\n]{0,80}?\breviews?\b/i, why: "a review count (split across lines)", joined: true },
  { id: "fake-stats", re: /\b47\s+sites\b|98%\s*on[- ]time/i, why: "invented project statistics from the old site" },
  { id: "slots", re: /\b(?:slots?|spots?)\b[^.\n]{0,40}\b(?:open|left|remaining|available)\b/i, why: "a slot/spot count (fake scarcity)" },
  { id: "slots", re: /\bonly\s+\d+\s+(?:left|remaining|spots?|slots?)\b/i, why: "fake scarcity" },
  { id: "season", re: /\b(?:spring|summer|fall|autumn|winter)\s*(?:(?:'|’|&apos;|&#39;)\s*\d{2}|20\d{2})\b/i, why: "a hard-coded season that goes stale" },
  { id: "stale-date", re: /\bJune\s+12,?\s+2026\b/i, why: "the old hard-coded next-start date" },
  { id: "history", re: /\bmost\s+projects\b/i, why: "implies a project history the studio does not have" },
  { id: "fake-names", re: /Mira Harrow|Jack Whitcomb|Eleanor Lane|Lullaby Marine|Harrow\s*(?:&|&amp;|and)\s*Lane/i, why: "a fabricated client/testimonial name from the old site" },
  { id: "fake-status", re: /\ball\s+systems\b|\bdemo\s*·\s*live\b|real owners\.\s*real results/i, why: "a fake status/proof line" },
  { id: "fake-domain", re: /\bthetidemark\.com\b/i, why: "an invented domain (use the-tidemark.example)" },
  { id: "compliance", re: /\bSOC\s*2\b|\bWCAG\s*2(?:\.\d)?\b/i, why: "a compliance/standard claim shown as a badge" },
  { id: "press", re: /\bas\s+(?:seen|featured)\s+(?:in|on)\b|\bfeatured\s+in\b/i, why: "press claims", allowIn: [TIDEMARK_DEMO] },
  // Puffery (concept-A §2.9)
  { id: "puffery", re: /\benterprise-(?![a-z])/i, why: "banned puffery (split across lines)" },
  { id: "puffery", re: /\benterprise[- ]grade\b|\bworld[- ]class\b|\bcutting[- ]edge\b|\bbest[- ]in[- ]class\b|\baward[- ]winning\b|\bpixel[- ]perfect\b|\bhand[- ]coded\b/i, why: "banned puffery" },
  { id: "puffery", re: /\bsilicon valley\b|\bsame caliber\b|\bvercel or stripe\b/i, why: "banned name-dropping" },
  { id: "puffery", re: /\btrusted by\b/i, why: "implies a client list the studio does not have" },
  // Voice: one person
  { id: "voice", re: /\bwe(?:'|’|&apos;|&#39;)d\b|\bour team\b/i, why: "agency voice; it's one person (use I / me)" },
  // Outbound links that aren't ours
  { id: "foreign-link", re: /\b(?:aether|perihelion|solstice(?:-coffee)?|recoup|osits)[a-z0-9-]*\.vercel\.app\b/i, why: "links a *.vercel.app project that belongs to someone else" },
];

function* walk(dir) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) yield* walk(full);
    else if (EXTENSIONS.has(extname(name))) yield full;
  }
}

/** Lines that are only a comment (//, /*, *, {/*, <!--). */
function isCommentLine(line) {
  const t = line.trim();
  return t.startsWith("//") || t.startsWith("/*") || t.startsWith("*") || t.startsWith("{/*") || t.startsWith("<!--");
}

/** SVG path data is full of numbers like 4.9 — skip those lines for the rating rule. */
function isGeometryLine(line) {
  return /\b(?:d|points|viewBox)=["{]/.test(line);
}

const failures = [];
let scanned = 0;

for (const top of SCAN_DIRS) {
  for (const file of walk(join(ROOT, top))) {
    scanned += 1;
    const rel = relative(ROOT, file);
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    let inBlockComment = false;
    lines.forEach((line, i) => {
      const t = line.trim();
      if (inBlockComment) {
        if (t.includes("*/")) inBlockComment = false;
        return;
      }
      if (t.startsWith("/*") && !t.includes("*/")) {
        inBlockComment = true;
        return;
      }
      if (isCommentLine(line)) return;
      for (const rule of RULES) {
        if (rule.allowIn?.some((prefix) => rel.startsWith(prefix))) continue;
        if (rule.id === "rating" && isGeometryLine(line)) continue;
        const text = rule.joined ? `${line} ${lines[i + 1] ?? ""}` : line;
        const m = rule.re.exec(text);
        if (m) {
          failures.push({ where: `${rel}:${i + 1}`, rule: rule.id, why: rule.why, match: m[0], line: t.slice(0, 160) });
        }
      }
    });
  }
}

/* ------------------------------------------------ owner age staleness */
const siteSource = readFileSync(join(ROOT, "content", "site.ts"), "utf8");
const ageMatch = siteSource.match(/ageConfirmedOn:\s*["'](\d{4}-\d{2}-\d{2})["']/);
let ageNote;
if (!ageMatch) {
  failures.push({ where: "content/site.ts", rule: "age", why: "owner.ageConfirmedOn is missing", match: "", line: "" });
} else {
  const confirmed = new Date(`${ageMatch[1]}T00:00:00Z`);
  const days = Math.floor((Date.now() - confirmed.getTime()) / 86_400_000);
  ageNote = `owner age last confirmed ${ageMatch[1]} (${days} day${days === 1 ? "" : "s"} ago; limit ${AGE_MAX_DAYS})`;
  if (Number.isNaN(days) || days > AGE_MAX_DAYS) {
    failures.push({
      where: "content/site.ts",
      rule: "age",
      why: `owner.age was confirmed ${days} days ago (> ${AGE_MAX_DAYS}). Re-confirm the age and update ageConfirmedOn.`,
      match: ageMatch[1],
      line: "",
    });
  }
}

/* ---------------------------------------------- owner-stated reminders */
const ownerStated = [];
const claimRe = /(\w+):\s*\{\s*text:\s*"([^"]+)",\s*status:\s*"owner-stated"/g;
for (const m of siteSource.matchAll(claimRe)) ownerStated.push({ id: m[1], text: m[2] });

const workSource = readFileSync(join(ROOT, "content", "work.ts"), "utf8");
const consent = [];
const consentRe = /slug:\s*"([^"]+)",\s*kind:\s*"client"[\s\S]*?consent:\s*\{[\s\S]*?granted:\s*(true|false)/g;
for (const m of workSource.matchAll(consentRe)) consent.push({ slug: m[1], granted: m[2] === "true" });

/* --------------------------------------------------------------- report */
const bold = (s) => (process.stdout.isTTY ? `\x1b[1m${s}\x1b[0m` : s);
const red = (s) => (process.stdout.isTTY ? `\x1b[31m${s}\x1b[0m` : s);
const yellow = (s) => (process.stdout.isTTY ? `\x1b[33m${s}\x1b[0m` : s);

console.log(bold(`honesty-check: scanned ${scanned} files in ${SCAN_DIRS.join(", ")}`));
if (ageNote) console.log(`  ${ageNote}`);
if (ownerStated.length) {
  console.log(yellow("  Owner-stated claims still to re-confirm (see OWNER-CHECKLIST):"));
  for (const c of ownerStated) console.log(yellow(`    - ${c.id}: ${c.text}`));
}
for (const c of consent) {
  console.log(
    yellow(`  Client work "${c.slug}": consent.granted = ${c.granted}${c.granted ? " (OWNER: confirm written consent before deploying)" : " (hidden)"}`),
  );
}

if (failures.length) {
  console.error(red(bold(`\nhonesty-check FAILED — ${failures.length} problem${failures.length === 1 ? "" : "s"}:`)));
  for (const f of failures) {
    console.error(red(`  ${f.where}  [${f.rule}] ${f.why}`));
    if (f.line) console.error(`      ${f.line}`);
  }
  console.error("\nFix the copy (or the fact) and run `npm run honesty` again.");
  process.exit(1);
}
console.log(bold("honesty-check passed."));
