import { ImageResponse } from "next/og";

// Apple touch icon — same logo, 180×180 with safe-area padding.

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #1a1a22 0%, #0c0c10 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          viewBox="0 0 24 14"
          width="124"
          height="72"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
        >
          <circle cx="8.4" cy="7" r="5.4" />
          <circle cx="15.6" cy="7" r="5.4" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
