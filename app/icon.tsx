import { ImageResponse } from "next/og";

// Favicon (concept-A §2.6): a harbor tile (radius 14/64), the O and horizon in
// moonlight, the beacon in lamp. Heavier stroke than the on-page mark because
// it is shown at 16–32px.
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: 14,
        }}
      >
        <svg viewBox="0 0 38 24" width="52" height="33" fill="none">
          <circle cx="11" cy="12" r="8.4" stroke="#EDF2F7" strokeWidth="2.8" />
          <line x1="11" y1="12" x2="31" y2="12" stroke="#EDF2F7" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="32" cy="12" r="4.4" fill="#FFE6A8" fillOpacity="0.22" />
          <circle cx="32" cy="12" r="2.9" fill="#FFE6A8" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
