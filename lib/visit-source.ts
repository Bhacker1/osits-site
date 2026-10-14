/**
 * Which link brought a visitor here, so a lead says which free listing is
 * working. Shared by the browser (components/site/EntryNote.tsx records it,
 * components/forms/EntryField.tsx sends it) and the server (lib/leads.ts
 * reads it back). No server-only code or content in here.
 *
 * What is recorded, once per visit, in sessionStorage (this tab only, gone
 * when it closes): the utm_source / utm_medium / utm_campaign of the landing
 * URL, the referring site's host name (never its full address), the landing
 * path and the date. Nothing leaves the browser unless the visitor sends a
 * form; app/privacy/page.tsx says so, and must change if this does.
 */

/** Hidden form field carrying the note (empty without JS or storage). */
export const ENTRY_FIELD = "entry";
/** sessionStorage key. */
export const ENTRY_KEY = "osits-entry";

export type Entry = {
  /** utm_source, or a known site named from the referrer ("instagram"), or "direct". */
  source: string;
  medium: string | null;
  campaign: string | null;
  /** Referring host (www. stripped), when there was one. */
  ref: string | null;
  /** Landing path, without its query string. */
  landing: string;
  /** YYYY-MM-DD, browser clock. */
  date: string;
};

/** Referring hosts that get a name instead of a bare host. Longest match wins. */
const KNOWN_REFERRERS: [suffix: string, name: string][] = [
  ["chatgpt.com", "chatgpt"],
  ["chat.openai.com", "chatgpt"],
  ["perplexity.ai", "perplexity"],
  ["copilot.microsoft.com", "copilot"],
  ["gemini.google.com", "gemini"],
  ["claude.ai", "claude"],
  ["google.com", "google"],
  ["bing.com", "bing"],
  ["duckduckgo.com", "duckduckgo"],
  ["search.yahoo.com", "yahoo"],
  ["instagram.com", "instagram"],
  ["facebook.com", "facebook"],
  ["fb.me", "facebook"],
  ["threads.net", "threads"],
  ["threads.com", "threads"],
  ["tiktok.com", "tiktok"],
  ["youtube.com", "youtube"],
  ["youtu.be", "youtube"],
  ["linkedin.com", "linkedin"],
  ["lnkd.in", "linkedin"],
  ["pinterest.com", "pinterest"],
  ["pin.it", "pinterest"],
  ["nextdoor.com", "nextdoor"],
  ["x.com", "x"],
  ["t.co", "x"],
  ["twitter.com", "x"],
  ["bsky.app", "bluesky"],
  ["yelp.com", "yelp"],
  ["reddit.com", "reddit"],
  ["clutch.co", "clutch"],
  ["bbb.org", "bbb"],
];

/**
 * Hosts that are this site, so an internal click is never a "referrer". Any
 * *.vercel.app host counts too (the production alias and previews), checked
 * in isOwnHost.
 */
const OWN_HOSTS = ["oldsaybrookitsolutions.com"];

const TOKEN_MAX = 60;
const LANDING_MAX = 100;

/** Lowercase, keep [a-z0-9._-], cap. UTM values are free text in the wild. */
function token(value: string | null | undefined): string | null {
  if (!value) return null;
  const t = value
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, TOKEN_MAX);
  return t || null;
}

function bareHost(host: string): string {
  return host.toLowerCase().replace(/^www\./, "");
}

function isOwnHost(host: string): boolean {
  const h = bareHost(host);
  return OWN_HOSTS.some((own) => h === own || h.endsWith(`.${own}`)) || h.endsWith(".vercel.app") || h === "localhost";
}

function knownName(host: string): string | null {
  const h = bareHost(host);
  let best: [string, string] | null = null;
  for (const [suffix, name] of KNOWN_REFERRERS) {
    if ((h === suffix || h.endsWith(`.${suffix}`)) && (!best || suffix.length > best[0].length)) best = [suffix, name];
  }
  return best ? best[1] : null;
}

/** Build the note from the landing URL and document.referrer (browser). */
export function entryFrom(landingUrl: string, referrer: string, now: Date): Entry {
  const url = new URL(landingUrl);
  let ref: string | null = null;
  try {
    const r = referrer ? new URL(referrer) : null;
    if (r && /^https?:$/.test(r.protocol) && !isOwnHost(r.hostname)) ref = token(bareHost(r.hostname));
  } catch {
    ref = null;
  }
  const utmSource = token(url.searchParams.get("utm_source"));
  const source = utmSource ?? (ref ? (knownName(ref) ?? ref) : "direct");
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    source,
    medium: token(url.searchParams.get("utm_medium")),
    campaign: token(url.searchParams.get("utm_campaign")),
    ref,
    landing: url.pathname.slice(0, LANDING_MAX) || "/",
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
  };
}

/**
 * Read a note back from the hidden field (server). It came from the browser,
 * so every part is re-cleaned and anything malformed is dropped.
 */
export function parseEntry(raw: unknown): Entry | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 600) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  const str = (k: string) => (typeof d[k] === "string" ? (d[k] as string) : null);
  const source = token(str("source"));
  const date = str("date");
  const landing = str("landing");
  if (!source) return null;
  return {
    source,
    medium: token(str("medium")),
    campaign: token(str("campaign")),
    ref: token(str("ref")),
    landing: landing && /^\/[\w\-./~%]*$/.test(landing) ? landing.slice(0, LANDING_MAX) : "/",
    date: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
  };
}

/** One line for the lead message: "instagram (social, profile) via l.instagram.com · landed on /pricing · 2026-10-14". */
export function describeEntry(e: Entry): string {
  const tags = [e.medium, e.campaign].filter(Boolean).join(", ");
  const via = e.ref && e.ref !== e.source ? ` via ${e.ref}` : "";
  return [`${e.source}${tags ? ` (${tags})` : ""}${via}`, `landed on ${e.landing}`, e.date].filter(Boolean).join(" · ");
}

/**
 * Browser only. The note for this visit as stored JSON, recording it first if
 * this is the visit's first page. Called by both EntryNote (layout) and
 * EntryField (forms): on a landing page with a form, the form's effect can
 * run before the layout's, so whichever runs first records it. Storage can
 * be blocked or throw (private windows, strict settings): then null.
 */
export function rememberEntry(): string | null {
  try {
    const stored = window.sessionStorage.getItem(ENTRY_KEY);
    if (stored) return stored;
    const note = JSON.stringify(entryFrom(window.location.href, document.referrer, new Date()));
    window.sessionStorage.setItem(ENTRY_KEY, note);
    return note;
  } catch {
    return null;
  }
}
