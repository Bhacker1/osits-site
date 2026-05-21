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
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 88px",
          background:
            "linear-gradient(135deg, #06070d 0%, #0a1825 45%, #122334 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        {/* Soft halos for depth */}
        <div
          style={{
            position: "absolute",
            top: -240,
            left: -180,
            width: 760,
            height: 760,
            background:
              "radial-gradient(closest-side, rgba(99,102,241,0.40), transparent 70%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -280,
            right: -200,
            width: 800,
            height: 800,
            background:
              "radial-gradient(closest-side, rgba(56,189,248,0.30), transparent 70%)",
            display: "flex",
          }}
        />

        {/* Giant watermark logo mark — bleeds off the right edge */}
        <div
          style={{
            position: "absolute",
            right: -120,
            bottom: -60,
            display: "flex",
            opacity: 0.085,
          }}
        >
          <svg
            viewBox="0 0 36 24"
            width="900"
            height="600"
            fill="none"
            stroke="#a5b4fc"
            strokeWidth="0.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="12" r="8.5" />
            <line x1="11" y1="12" x2="32" y2="12" />
            <circle cx="32" cy="12" r="2.4" fill="#a5b4fc" stroke="none" />
          </svg>
        </div>

        {/* Top hairline — premium magazine touch */}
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

        {/* TOP ROW — logo + brand vs status pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 2,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 60,
                height: 44,
                borderRadius: 11,
                background: "linear-gradient(135deg, #1a1a22, #0c0c10)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.14), 0 8px 24px -8px rgba(0,0,0,0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                viewBox="0 0 36 24"
                width="40"
                height="26"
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
                  fontSize: 12,
                  color: "rgba(255,255,255,0.55)",
                  letterSpacing: 3.5,
                  textTransform: "uppercase",
                  marginTop: 5,
                  display: "flex",
                }}
              >
                Solutions LLC · Est. 2024
              </span>
            </div>
          </div>

          {/* Status pill — pulsing emerald dot */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 16px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.12)",
              fontFamily: "sans-serif",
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
                fontSize: 13,
                letterSpacing: 2.8,
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.85)",
                display: "flex",
              }}
            >
              Booking Spring &apos;26
            </span>
          </div>
        </div>

        {/* CENTER — the headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            zIndex: 2,
            maxWidth: 940,
          }}
        >
          {/* Mono eyebrow */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontSize: 13,
              color: "rgba(165,180,252,0.85)",
              letterSpacing: 4,
              textTransform: "uppercase",
              marginBottom: 30,
            }}
          >
            <div
              style={{
                width: 36,
                height: 1,
                background: "rgba(165,180,252,0.4)",
                display: "flex",
              }}
            />
            <span style={{ display: "flex" }}>
              An AI-native web studio · Connecticut
            </span>
          </div>

          {/* Headline — two-line editorial split */}
          <div
            style={{
              fontSize: 92,
              fontWeight: 600,
              lineHeight: 0.96,
              letterSpacing: -2.8,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span style={{ display: "flex" }}>Enterprise-grade websites,</span>
            <span
              style={{
                fontStyle: "italic",
                fontWeight: 400,
                letterSpacing: -2.2,
                color: "#a5b4fc",
                marginTop: 8,
                display: "flex",
              }}
            >
              engineered locally.
            </span>
          </div>
        </div>

        {/* BOTTOM ROW — three trust chips + URL */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 2,
          }}
        >
          <div style={{ display: "flex", gap: 12 }}>
            {[
              "Registered LLC · Insured",
              "Fixed-fee",
              "You own the code",
            ].map((t) => (
              <span
                key={t}
                style={{
                  fontSize: 17,
                  padding: "11px 20px",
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
          <span
            style={{
              fontSize: 16,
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
    ),
    { ...size },
  );
}
