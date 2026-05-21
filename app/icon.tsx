import { ImageResponse } from "next/og";

// Favicon — generated at build, served from /icon.
// The OSITS horizon mark: O ──● (circle + horizon line + beacon).

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: 12,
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
    ),
    { ...size },
  );
}
