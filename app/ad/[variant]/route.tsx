import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-static";

/**
 * Designer-level static ads, rendered at native ad-platform sizes.
 *
 * Open in a browser and right-click → "Save Image As" to download a PNG.
 *
 *   /ad/identity   — 1080×1080  (Instagram square, profile post)
 *   /ad/editorial  — 1080×1350  (Instagram 4:5 feed, premium print look)
 *   /ad/landscape  — 1200×628   (LinkedIn / Facebook / Twitter feed)
 *   /ad/story      — 1080×1920  (Instagram / TikTok / Snapchat story)
 *   /ad/light      — 1080×1350  (cream-background variant for contrast)
 *
 * All five share the brand palette (#0a1825 navy, #a5b4fc indigo, #f3ecdc
 * cream) and the OSITS horizon mark.
 */

const NAVY_BG =
  "linear-gradient(135deg, #06070d 0%, #0a1825 45%, #122334 100%)";
const CREAM_BG =
  "linear-gradient(165deg, #f7efde 0%, #f3ecdc 50%, #ebe3d0 100%)";

/* ─────────────────────────────────────────────
   Reusable building blocks
   ───────────────────────────────────────────── */

function HorizonMark({
  size = 48,
  stroke = "#ffffff",
}: {
  size?: number;
  stroke?: string;
}) {
  // viewBox 36×24 ⇒ width:height = 1.5:1
  return (
    <svg
      viewBox="0 0 36 24"
      width={size}
      height={(size * 24) / 36}
      fill="none"
      stroke={stroke}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="12" r="8.5" />
      <line x1="11" y1="12" x2="32" y2="12" />
      <circle cx="32" cy="12" r="2.4" fill={stroke} stroke="none" />
    </svg>
  );
}

function StatusPill() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "9px 16px",
        borderRadius: 999,
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.14)",
      }}
    >
      <div
        style={{
          width: 7,
          height: 7,
          borderRadius: 999,
          background: "#34d399",
          boxShadow: "0 0 12px rgba(52,211,153,0.7)",
          display: "flex",
        }}
      />
      <span
        style={{
          fontSize: 12,
          letterSpacing: 3,
          textTransform: "uppercase",
          color: "rgba(255,255,255,0.88)",
          display: "flex",
        }}
      >
        Booking Spring &apos;26
      </span>
    </div>
  );
}

function Halos() {
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: -260,
          left: -200,
          width: 780,
          height: 780,
          background:
            "radial-gradient(closest-side, rgba(99,102,241,0.42), transparent 70%)",
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -300,
          right: -220,
          width: 820,
          height: 820,
          background:
            "radial-gradient(closest-side, rgba(56,189,248,0.30), transparent 70%)",
          display: "flex",
        }}
      />
    </>
  );
}

function TopHairline() {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 1,
        background:
          "linear-gradient(90deg, transparent, rgba(165,180,252,0.55), transparent)",
        display: "flex",
      }}
    />
  );
}

/* ─────────────────────────────────────────────
   1. IDENTITY — 1080×1080 — logo-forward
   ───────────────────────────────────────────── */

function renderIdentity() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "70px 80px",
        background: NAVY_BG,
        color: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      <Halos />
      <TopHairline />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 2,
        }}
      >
        <span
          style={{
            fontSize: 13,
            letterSpacing: 3.5,
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.6)",
            display: "flex",
          }}
        >
          Est. 2024 · Connecticut
        </span>
        <span
          style={{
            fontSize: 13,
            letterSpacing: 3.5,
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.6)",
            display: "flex",
          }}
        >
          41.27°N · 72.34°W
        </span>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 40,
          zIndex: 2,
        }}
      >
        <HorizonMark size={480} stroke="#ffffff" />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            lineHeight: 1,
          }}
        >
          <span style={{ fontSize: 56, fontWeight: 600, letterSpacing: -1.4 }}>
            Old Saybrook IT
          </span>
          <span
            style={{
              fontSize: 18,
              letterSpacing: 5,
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.55)",
              marginTop: 14,
              display: "flex",
            }}
          >
            Solutions · LLC
          </span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 2,
        }}
      >
        <span
          style={{
            fontSize: 15,
            color: "rgba(255,255,255,0.55)",
            letterSpacing: 2.5,
            textTransform: "uppercase",
            display: "flex",
          }}
        >
          AI-native web development
        </span>
        <span
          style={{
            fontSize: 15,
            color: "rgba(255,255,255,0.85)",
            letterSpacing: 2.5,
            textTransform: "uppercase",
            display: "flex",
          }}
        >
          oldsaybrookitsolutions.com
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   2. EDITORIAL — 1080×1350 — print-magazine cover
   ───────────────────────────────────────────── */

function renderEditorial() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "80px 76px",
        background: NAVY_BG,
        color: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      <Halos />
      <TopHairline />

      {/* Giant watermark logo, bleeds off bottom-right */}
      <div
        style={{
          position: "absolute",
          right: -160,
          bottom: -120,
          display: "flex",
          opacity: 0.07,
        }}
      >
        <HorizonMark size={1100} stroke="#a5b4fc" />
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 56,
              height: 40,
              borderRadius: 10,
              background: "linear-gradient(135deg, #1a1a22, #0c0c10)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <HorizonMark size={36} />
          </div>
          <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: -0.4 }}>
            Old Saybrook IT
          </span>
        </div>
        <StatusPill />
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          zIndex: 2,
          maxWidth: 920,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 13,
            color: "rgba(165,180,252,0.85)",
            letterSpacing: 4,
            textTransform: "uppercase",
            marginBottom: 36,
          }}
        >
          <div
            style={{
              width: 40,
              height: 1,
              background: "rgba(165,180,252,0.45)",
              display: "flex",
            }}
          />
          <span style={{ display: "flex" }}>An AI-native web studio</span>
        </div>

        <div
          style={{
            fontSize: 124,
            fontWeight: 600,
            lineHeight: 0.94,
            letterSpacing: -4,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <span style={{ display: "flex" }}>Enterprise-grade</span>
          <span style={{ display: "flex" }}>websites,</span>
          <span
            style={{
              fontStyle: "italic",
              fontWeight: 400,
              letterSpacing: -3,
              color: "#a5b4fc",
              marginTop: 8,
              display: "flex",
            }}
          >
            engineered locally.
          </span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", gap: 10 }}>
          {["Registered LLC", "Fixed-fee", "You own the code"].map((t) => (
            <span
              key={t}
              style={{
                fontSize: 16,
                padding: "10px 18px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.05)",
                color: "rgba(255,255,255,0.88)",
                border: "1px solid rgba(255,255,255,0.12)",
                display: "flex",
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   3. LANDSCAPE — 1200×628 — feed banner
   ───────────────────────────────────────────── */

function renderLandscape() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        padding: "60px 76px",
        background: NAVY_BG,
        color: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      <Halos />
      <TopHairline />

      {/* Asymmetric — text left, big logo right */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          zIndex: 2,
          paddingRight: 40,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 52,
              height: 38,
              borderRadius: 10,
              background: "linear-gradient(135deg, #1a1a22, #0c0c10)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <HorizonMark size={34} />
          </div>
          <span style={{ fontSize: 19, fontWeight: 600, letterSpacing: -0.3 }}>
            Old Saybrook IT
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontSize: 12,
              color: "rgba(165,180,252,0.85)",
              letterSpacing: 3.8,
              textTransform: "uppercase",
              marginBottom: 22,
            }}
          >
            <div
              style={{
                width: 32,
                height: 1,
                background: "rgba(165,180,252,0.45)",
                display: "flex",
              }}
            />
            <span style={{ display: "flex" }}>AI-native web studio</span>
          </div>
          <div
            style={{
              fontSize: 72,
              fontWeight: 600,
              lineHeight: 0.96,
              letterSpacing: -2.2,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span style={{ display: "flex" }}>Enterprise-grade websites,</span>
            <span
              style={{
                fontStyle: "italic",
                fontWeight: 400,
                letterSpacing: -1.8,
                color: "#a5b4fc",
                marginTop: 4,
                display: "flex",
              }}
            >
              engineered locally.
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "12px 24px",
              borderRadius: 999,
              background: "#ffffff",
              color: "#0a1825",
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: -0.1,
              boxShadow: "0 12px 24px -8px rgba(255,255,255,0.35)",
            }}
          >
            Book a project →
          </div>
          <span
            style={{
              fontSize: 13,
              color: "rgba(255,255,255,0.55)",
              letterSpacing: 2.5,
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            oldsaybrookitsolutions.com
          </span>
        </div>
      </div>

      {/* Right side — big logo mark */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 280,
          zIndex: 2,
          opacity: 0.85,
        }}
      >
        <HorizonMark size={260} stroke="#a5b4fc" />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   4. STORY — 1080×1920 — vertical, mobile-first
   ───────────────────────────────────────────── */

function renderStory() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "100px 80px 120px",
        background: NAVY_BG,
        color: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      <Halos />
      <TopHairline />

      {/* Vertical hairline accent on the left */}
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 100,
          bottom: 100,
          width: 1,
          background:
            "linear-gradient(180deg, transparent, rgba(165,180,252,0.45) 30%, rgba(165,180,252,0.45) 70%, transparent)",
          display: "flex",
        }}
      />

      {/* Watermark mark center-right */}
      <div
        style={{
          position: "absolute",
          right: -120,
          top: "42%",
          display: "flex",
          opacity: 0.07,
        }}
      >
        <HorizonMark size={780} stroke="#a5b4fc" />
      </div>

      {/* TOP */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 28,
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 64,
              height: 46,
              borderRadius: 11,
              background: "linear-gradient(135deg, #1a1a22, #0c0c10)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <HorizonMark size={42} />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              lineHeight: 1.1,
            }}
          >
            <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.4 }}>
              Old Saybrook IT
            </span>
            <span
              style={{
                fontSize: 13,
                color: "rgba(255,255,255,0.55)",
                letterSpacing: 3,
                textTransform: "uppercase",
                marginTop: 4,
                display: "flex",
              }}
            >
              Solutions LLC
            </span>
          </div>
        </div>
        <StatusPill />
      </div>

      {/* MIDDLE — huge headline */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          zIndex: 2,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 14,
            color: "rgba(165,180,252,0.85)",
            letterSpacing: 4,
            textTransform: "uppercase",
            marginBottom: 32,
          }}
        >
          <div
            style={{
              width: 40,
              height: 1,
              background: "rgba(165,180,252,0.45)",
              display: "flex",
            }}
          />
          <span style={{ display: "flex" }}>For local business</span>
        </div>
        <div
          style={{
            fontSize: 130,
            fontWeight: 600,
            lineHeight: 0.93,
            letterSpacing: -4.5,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <span style={{ display: "flex" }}>Enterprise-</span>
          <span style={{ display: "flex" }}>grade sites,</span>
          <span
            style={{
              fontStyle: "italic",
              fontWeight: 400,
              letterSpacing: -3.4,
              color: "#a5b4fc",
              marginTop: 10,
              display: "flex",
            }}
          >
            engineered
          </span>
          <span
            style={{
              fontStyle: "italic",
              fontWeight: 400,
              letterSpacing: -3.4,
              color: "#a5b4fc",
              display: "flex",
            }}
          >
            locally.
          </span>
        </div>
      </div>

      {/* BOTTOM */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 28,
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            "Registered LLC · Insured",
            "Fixed-fee · You own the code",
            "1:1 with Beni",
          ].map((t) => (
            <span
              key={t}
              style={{
                fontSize: 19,
                color: "rgba(255,255,255,0.88)",
                letterSpacing: -0.1,
                display: "flex",
              }}
            >
              · {t}
            </span>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "16px 28px",
              borderRadius: 999,
              background: "#ffffff",
              color: "#0a1825",
              fontSize: 19,
              fontWeight: 600,
              letterSpacing: -0.1,
              boxShadow: "0 16px 32px -10px rgba(255,255,255,0.35)",
            }}
          >
            Book a project →
          </div>
          <span
            style={{
              fontSize: 14,
              color: "rgba(255,255,255,0.55)",
              letterSpacing: 2.5,
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            oldsaybrookitsolutions.com
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   5. LIGHT — 1080×1350 — cream background variant
   ───────────────────────────────────────────── */

function renderLight() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "84px 76px",
        background: CREAM_BG,
        color: "#0a1825",
        fontFamily: "sans-serif",
      }}
    >
      {/* Subtle navy halo */}
      <div
        style={{
          position: "absolute",
          bottom: -300,
          right: -200,
          width: 760,
          height: 760,
          background:
            "radial-gradient(closest-side, rgba(20,52,86,0.16), transparent 70%)",
          display: "flex",
        }}
      />
      {/* Top hairline */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          background:
            "linear-gradient(90deg, transparent, rgba(20,52,86,0.4), transparent)",
          display: "flex",
        }}
      />

      {/* Giant watermark logo in navy */}
      <div
        style={{
          position: "absolute",
          right: -180,
          top: 280,
          display: "flex",
          opacity: 0.08,
        }}
      >
        <HorizonMark size={1000} stroke="#143456" />
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 2,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 56,
              height: 40,
              borderRadius: 10,
              background: "linear-gradient(135deg, #1a1a22, #0c0c10)",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.14), 0 6px 16px -6px rgba(20,52,86,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <HorizonMark size={36} />
          </div>
          <span
            style={{
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: -0.4,
              color: "#0a1825",
            }}
          >
            Old Saybrook IT
          </span>
        </div>
        <span
          style={{
            fontSize: 12,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: "rgba(20,52,86,0.6)",
            display: "flex",
          }}
        >
          Est. 2024 · Connecticut
        </span>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          zIndex: 2,
          maxWidth: 880,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 13,
            color: "rgba(20,52,86,0.7)",
            letterSpacing: 4,
            textTransform: "uppercase",
            marginBottom: 34,
          }}
        >
          <div
            style={{
              width: 40,
              height: 1,
              background: "rgba(20,52,86,0.4)",
              display: "flex",
            }}
          />
          <span style={{ display: "flex" }}>A note · On how we work</span>
        </div>

        <div
          style={{
            fontSize: 116,
            fontWeight: 600,
            lineHeight: 0.96,
            letterSpacing: -3.6,
            display: "flex",
            flexDirection: "column",
            color: "#0a1825",
          }}
        >
          <span style={{ display: "flex" }}>No retainers.</span>
          <span
            style={{
              fontStyle: "italic",
              fontWeight: 400,
              letterSpacing: -3,
              color: "#143456",
              display: "flex",
            }}
          >
            No surprises.
          </span>
        </div>

        <div
          style={{
            marginTop: 36,
            fontSize: 22,
            color: "rgba(20,52,86,0.78)",
            lineHeight: 1.4,
            letterSpacing: -0.2,
            maxWidth: 720,
            display: "flex",
          }}
        >
          Fixed-fee proposals signed before the work starts. The code lives
          in your Git repo from day one. Direct line to the engineer.
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 2,
        }}
      >
        <div
          style={{
            display: "flex",
            padding: "12px 24px",
            borderRadius: 999,
            background: "#0a1825",
            color: "#f3ecdc",
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: -0.1,
            boxShadow: "0 12px 28px -10px rgba(10,24,37,0.4)",
          }}
        >
          Book a project →
        </div>
        <span
          style={{
            fontSize: 14,
            color: "rgba(20,52,86,0.65)",
            letterSpacing: 2.5,
            textTransform: "uppercase",
            display: "flex",
          }}
        >
          oldsaybrookitsolutions.com
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Route handler
   ───────────────────────────────────────────── */

const VARIANTS = {
  identity: { size: { width: 1080, height: 1080 }, render: renderIdentity },
  editorial: { size: { width: 1080, height: 1350 }, render: renderEditorial },
  landscape: { size: { width: 1200, height: 628 }, render: renderLandscape },
  story: { size: { width: 1080, height: 1920 }, render: renderStory },
  light: { size: { width: 1080, height: 1350 }, render: renderLight },
} as const;

type VariantName = keyof typeof VARIANTS;

export async function generateStaticParams() {
  return Object.keys(VARIANTS).map((variant) => ({ variant }));
}

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ variant: string }> },
) {
  const { variant } = await ctx.params;
  const config = VARIANTS[variant as VariantName];
  if (!config) {
    return new Response(
      `Unknown ad variant "${variant}". Available: ${Object.keys(VARIANTS).join(", ")}`,
      { status: 404 },
    );
  }
  return new ImageResponse(config.render(), { ...config.size });
}
