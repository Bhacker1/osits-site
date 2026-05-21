import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Body = {
  name?: string;
  email?: string;
  business?: string;
  currentSite?: string;
  industry?: string;
  budget?: string;
  timeline?: string;
  message?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(b: Body): string | null {
  if (!b.name || b.name.trim().length < 2) return "Please provide your name.";
  if (!b.email || !EMAIL_RE.test(b.email)) return "Please provide a valid email.";
  if (!b.industry) return "Please pick an industry.";
  if (!b.budget) return "Please pick a budget range.";
  if (!b.timeline) return "Please pick a timeline.";
  return null;
}

const BRAND_COLOR = 4886754; // hex 0x4A8DE2 — coastal blue

export async function POST(request: NextRequest) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 },
    );
  }

  const validationError = validate(body);
  if (validationError) {
    return NextResponse.json(
      { ok: false, error: validationError },
      { status: 400 },
    );
  }

  const webhookUrl = process.env.DISCORD_BOOKING_WEBHOOK_URL;
  if (!webhookUrl) {
    // Soft-fail: in development without the webhook set, still acknowledge
    // so the UI flow works. In prod the env var is required.
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { ok: false, error: "Contact endpoint is not configured." },
        { status: 500 },
      );
    }
    console.warn("[/api/contact] DISCORD_BOOKING_WEBHOOK_URL missing — skipping send.");
    return NextResponse.json({ ok: true, dryRun: true }, { status: 200 });
  }

  const name = body.name!.trim();
  const email = body.email!.trim().toLowerCase();
  const business = body.business?.trim() || "—";
  const currentSite = body.currentSite?.trim() || "—";
  const industry = body.industry!;
  const budget = body.budget!;
  const timeline = body.timeline!;
  const message = body.message?.trim() || "";

  // Discord embed payload — rich card with all the fields.
  const payload = {
    // Plain content for mobile-push notification preview
    content: `**New project inquiry** — ${name}${business !== "—" ? ` · ${business}` : ""}`,
    embeds: [
      {
        title: `${name}${business !== "—" ? ` · ${business}` : ""}`,
        url: "https://oldsaybrookitsolutions.com",
        description: message ? `> ${message.replace(/\n/g, "\n> ")}` : "_(no message provided)_",
        color: BRAND_COLOR,
        fields: [
          { name: "Email", value: email, inline: false },
          { name: "Current site", value: currentSite, inline: false },
          { name: "Industry", value: industry, inline: true },
          { name: "Budget", value: budget, inline: true },
          { name: "Timeline", value: timeline, inline: true },
        ],
        footer: {
          text: "oldsaybrookitsolutions.com · contact form",
        },
        timestamp: new Date().toISOString(),
      },
    ],
    allowed_mentions: { parse: [] }, // never @everyone / @here from this endpoint
  };

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error("[/api/contact] Discord webhook failed:", res.status, text);
      return NextResponse.json(
        { ok: false, error: "Failed to deliver message. Please email beni@oldsaybrookitsolutions.com." },
        { status: 502 },
      );
    }
  } catch (err) {
    console.error("[/api/contact] Discord webhook threw:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to deliver message. Please email beni@oldsaybrookitsolutions.com." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
