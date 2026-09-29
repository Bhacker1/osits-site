/**
 * Small formatting helpers. Plain functions with no component imports, so a
 * page can use them without pulling next/image or any client module along
 * (they used to live in Screenshot.tsx, next to the next/image import).
 */

/** "https://whole-health-wellness.com/" → "whole-health-wellness.com" */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

const CAPTURED = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/** "2026-09-22" → "Sep 22, 2026" (UTC, so it never shifts a day). */
export function formatCaptured(iso: string): string {
  return CAPTURED.format(new Date(`${iso}T00:00:00Z`));
}

/**
 * The site's one numbered-list style: 0 → "01", 1 → "02"… Render it in a
 * `list-num` element (label type, tabular) with aria-hidden, inside an <ol>
 * that already numbers the items for assistive tech.
 */
export function listNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}
