import { ImageResponse } from "next/og";

// 1200×630 — the social-network standard for OG / Twitter cards.

export const alt =
  "Old Saybrook IT Solutions — AI-Native Web Development for Local Business";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background:
            "linear-gradient(135deg, #06070d 0%, #0a1825 50%, #122334 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        {/* Soft halo */}
        <div
          style={{
            position: "absolute",
            top: -200,
            left: -150,
            width: 700,
            height: 700,
            background:
              "radial-gradient(closest-side, rgba(99,102,241,0.35), transparent 70%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -240,
            right: -180,
            width: 720,
            height: 720,
            background:
              "radial-gradient(closest-side, rgba(56,189,248,0.28), transparent 70%)",
            display: "flex",
          }}
        />

        {/* Top row — logo + brand */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            zIndex: 1,
          }}
        >
          <div
            style={{
              width: 64,
              height: 48,
              borderRadius: 12,
              background: "linear-gradient(135deg, #1a1a22, #0c0c10)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              viewBox="0 0 36 24"
              width="48"
              height="32"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="12" r="8.5" />
              <line x1="11" y1="12" x2="32" y2="12" />
              <circle cx="32" cy="12" r="2.4" fill="#ffffff" stroke="none" />
            </svg>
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
              }}
            >
              Solutions LLC
            </span>
          </div>
        </div>

        {/* Center — headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            zIndex: 1,
            maxWidth: 920,
          }}
        >
          <span
            style={{
              fontSize: 84,
              fontWeight: 600,
              lineHeight: 1.02,
              letterSpacing: -2.6,
            }}
          >
            Enterprise-grade websites,
          </span>
          <span
            style={{
              fontSize: 84,
              fontWeight: 400,
              fontStyle: "italic",
              lineHeight: 1.02,
              letterSpacing: -2,
              color: "#a5b4fc",
              marginTop: 6,
            }}
          >
            engineered locally.
          </span>
        </div>

        {/* Bottom row — chips + URL */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 1,
          }}
        >
          <div style={{ display: "flex", gap: 12 }}>
            {[
              "Registered LLC",
              "Fixed-fee",
              "You own the code",
              "1:1 with Beni",
            ].map((t) => (
              <span
                key={t}
                style={{
                  fontSize: 18,
                  padding: "10px 18px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.06)",
                  color: "rgba(255,255,255,0.85)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {t}
              </span>
            ))}
          </div>
          <span
            style={{
              fontSize: 18,
              color: "rgba(255,255,255,0.55)",
              letterSpacing: 2,
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            oldsaybrookitsolutions.com
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
