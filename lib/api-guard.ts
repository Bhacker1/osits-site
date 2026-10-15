import "server-only";

/**
 * Shared hardening for the form Server Actions (app/contact/actions.ts,
 * app/emergency/actions.ts, app/_checkout/actions.ts). Everything here is best-effort and
 * dependency-free:
 *
 *  - rate limiting is per serverless instance (an in-memory Map that is
 *    never written anywhere), which still blunts naive floods and
 *    double-submits without adding a datastore;
 *  - discordSafe keeps a visitor's text from pinging anyone or turning into
 *    a link in the Discord message;
 *  - postToDiscord has a hard timeout, so a slow webhook never hangs a form.
 *
 * The honeypot and the time trap live in lib/leads.ts (botCheck), and every
 * cap in lib/lead-fields.ts. Next rejects a Server Action whose Origin
 * header names another host (a script that sends no Origin still gets
 * through, which is what the rate limit is for). There are no JSON
 * endpoints: the Server Actions are the only way in.
 */

/** A token bucket: `capacity` sends at once, refilled at `refillPerMinute`. */
type RateLimit = { bucket: string; capacity: number; refillPerMinute: number };

/** Lead forms (contact page + home quick form): 5 per 10 minutes per IP. */
export const CONTACT_LIMIT: RateLimit = { bucket: "contact", capacity: 5, refillPerMinute: 0.5 };
/** Emergency form: 3 per hour per IP. */
export const EMERGENCY_LIMIT: RateLimit = { bucket: "emergency", capacity: 3, refillPerMinute: 0.05 };
/** Express "Buy" button: 5 Stripe Checkout sessions per 10 minutes per IP. */
export const CHECKOUT_LIMIT: RateLimit = { bucket: "checkout", capacity: 5, refillPerMinute: 0.5 };

type Bucket = { tokens: number; updated: number; capacity: number; refillPerMinute: number };
const buckets = new Map<string, Bucket>();

function takeToken(key: string, capacity: number, refillPerMinute: number): boolean {
  const now = Date.now();
  const b = buckets.get(key) ?? { tokens: capacity, updated: now, capacity, refillPerMinute };
  const refill = ((now - b.updated) / 60_000) * refillPerMinute;
  b.tokens = Math.min(capacity, b.tokens + refill);
  b.updated = now;
  if (b.tokens < 1) {
    buckets.set(key, b);
    return false;
  }
  b.tokens -= 1;
  buckets.set(key, b);
  // Keep the map from growing without bound on a long-lived instance. Only
  // buckets that would have refilled completely by now are dropped, so a
  // slow bucket (3 an hour) is never reset early.
  if (buckets.size > 5_000) {
    for (const [k, v] of buckets) {
      const full = v.tokens + ((now - v.updated) / 60_000) * v.refillPerMinute >= v.capacity;
      if (full) buckets.delete(k);
    }
  }
  return true;
}

/**
 * Spend one token for this IP. Returns false when the limit is reached.
 * From a Server Action: `rateLimit(CONTACT_LIMIT, ipFromHeaders(await headers()))`.
 */
export function rateLimit(limit: RateLimit, ip: string): boolean {
  return takeToken(`${limit.bucket}:${ip}`, limit.capacity, limit.refillPerMinute);
}

/** Client IP from request headers (Vercel sets x-forwarded-for / x-real-ip). */
export function ipFromHeaders(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  const first = fwd?.split(",")[0]?.trim();
  if (first) return first;
  return headers.get("x-real-ip")?.trim() || "unknown";
}

/** Keep user text from rendering as Discord links or mentions. */
export function discordSafe(value: string): string {
  return value
    .replace(/@(everyone|here)/gi, "@​$1")
    .replace(/<@[!&]?\d+>/g, "[mention]")
    .replace(/https?:\/\//gi, (m) => m.replace("://", ":​//"));
}

/** POST a payload to a Discord webhook with a hard timeout. */
export async function postToDiscord(url: string, payload: unknown): Promise<boolean> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8_000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    if (!res.ok) {
      console.error("[discord] webhook failed:", res.status, (await res.text()).slice(0, 300));
      return false;
    }
    return true;
  } catch (err) {
    console.error("[discord] webhook threw:", err);
    return false;
  } finally {
    clearTimeout(timer);
  }
}
