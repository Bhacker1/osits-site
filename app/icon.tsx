import { ImageResponse } from "next/og";

// Favicon — generated at build time, served from /icon.
// Matches the OSITS interlocking-rings logo.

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
          viewBox="0 0 24 14"
          width="44"
          height="26"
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
