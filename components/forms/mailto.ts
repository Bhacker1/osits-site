import { brand } from "../../content/brand";

/**
 * The “didn’t send” fallback: a mailto: link to Beni that already holds what
 * the visitor typed, so the error becomes a one-tap send from their own mail
 * app instead of retyping everything.
 *
 * RFC 6068: subject and body are percent-encoded and line breaks are CRLF.
 * Some mail apps (Outlook on Windows among them) drop or cut links over about
 * 2,000 characters, so the whole href is kept under MAX_HREF by shortening
 * the message (never the details, which are short and capped by the form).
 */

const MAX_HREF = 1800;
const enc = (text: string) => encodeURIComponent(text.replace(/\r\n?|\n/g, "\r\n"));

/** [label, value] pairs; empty values are left out. */
type DraftDetail = readonly [label: string, value: string | null | undefined];

function compose(message: string, details: readonly DraftDetail[]): string {
  const lines = details.flatMap(([label, value]) => (value ? [`${label}: ${value}`] : []));
  return [message, lines.join("\n")].filter(Boolean).join("\n\n");
}

export function draftMailto({
  subject,
  message,
  details,
}: {
  subject: string;
  message?: string | null;
  details: readonly DraftDetail[];
}): string {
  const base = `mailto:${brand.email}?subject=${enc(subject)}`;
  const href = (text: string) => (text ? `${base}&body=${enc(text)}` : base);

  // Whole code points, so an emoji is never split in half.
  const chars = Array.from(message?.trim() ?? "");
  const text = (n: number) =>
    n >= chars.length ? chars.join("") : n > 0 ? `${chars.slice(0, n).join("").trimEnd()}…` : "";
  const link = (n: number) => href(compose(text(n), details));

  const whole = link(chars.length);
  if (whole.length <= MAX_HREF) return whole;
  // The longest start of the message that still fits (characters encode to 1–12 each, so search).
  let lo = 0;
  let hi = chars.length - 1;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (link(mid).length <= MAX_HREF) lo = mid;
    else hi = mid - 1;
  }
  const best = link(lo);
  return best.length <= MAX_HREF ? best : base;
}
