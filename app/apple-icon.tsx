import { ImageResponse } from "next/og";

// Apple touch icon (concept-A §2.6): full-bleed harbor tile (iOS applies its
// own mask), moonlight O and horizon, lamp beacon with a soft halo.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0A1726",
        }}
      >
        <svg viewBox="0 0 38 24" width="124" height="78" fill="none">
          <circle cx="11" cy="12" r="8.5" stroke="#EDF2F7" strokeWidth="2" />
          <line x1="11" y1="12" x2="32" y2="12" stroke="#EDF2F7" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="12" r="4.6" fill="#FFE6A8" fillOpacity="0.18" />
          <circle cx="32" cy="12" r="2.4" fill="#FFE6A8" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
