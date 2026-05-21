import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Body = {
  name?: string;
  phone?: string;
  email?: string;
  issue?: string;
  url?: string;
};

function validate(b: Body): string | null {
  if (!b.name || b.name.trim().length < 2) return "Please provide your name.";
  if (!b.phone || b.phone.trim().length < 7)
    return "Please provide a phone number we can call you back on.";
  if (!b.issue || b.issue.trim().length < 5)
    return "Please describe what's happening.";
  return null;
}

// Discord color: bright red for urgency.
const ALERT_COLOR = 15548997;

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

  // Prefer a dedicated emergency webhook if set, otherwise fall back to
  // the standard contact webhook. Both work — having two lets you route
  // emergencies to a separate phone-loud channel.
  const webhookUrl =
    process.env.DISCORD_EMERGENCY_WEBHOOK_URL ||
    process.env.DISCORD_BOOKING_WEBHOOK_URL;

  if (!webhookUrl) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { ok: false, error: "Emergency endpoint is not configured." },
        { status: 500 },
      );
    }
    console.warn("[/api/emergency] No webhook URL configured — skipping send.");
    return NextResponse.json({ ok: true, dryRun: true }, { status: 200 });
  }

  const name = body.name!.trim();
  const phone = body.phone!.trim();
  const email = body.email?.trim().toLowerCase() || "—";
  const issue = body.issue!.trim();
  const url = body.url?.trim() || "—";

  const payload = {
    // @here pings everyone currently online in the channel — wakes Beni's
    // phone via Discord push without needing the app open.
    content: `@here 🚨 **WEBSITE EMERGENCY** — ${name}`,
    embeds: [
      {
        title: `🚨 ${name} needs help NOW`,
        description: `> ${issue.replace(/\n/g, "\n> ")}`,
        color: ALERT_COLOR,
        fields: [
          { name: "📞 Call back at", value: phone, inline: true },
          { name: "✉️ Email", value: email, inline: true },
          { name: "🌐 Site", value: url, inline: false },
        ],
        footer: {
          text: "oldsaybrookitsolutions.com · emergency form",
        },
        timestamp: new Date().toISOString(),
      },
    ],
    // Allow @here mention so it actually pings.
    allowed_mentions: { parse: ["everyone"] },
  };

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error("[/api/emergency] Discord webhook failed:", res.status, text);
      return NextResponse.json(
        {
          ok: false,
          error:
            "Failed to send. Please call (860) 510-8692 directly or email beni@oldsaybrookitsolutions.com.",
        },
        { status: 502 },
      );
    }
  } catch (err) {
    console.error("[/api/emergency] Discord webhook threw:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Failed to send. Please call (860) 510-8692 directly or email beni@oldsaybrookitsolutions.com.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
