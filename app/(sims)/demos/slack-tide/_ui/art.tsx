/**
 * The gym's drawings: its mark (one hold with its bolt hole) and the wall
 * panel in the hero. Holds are soft irregular polygons in ink, with the
 * business colour used once, for the taped start hold.
 */

const MARK =
  "M40.5 26.7C39.9 30.5 36.2 35.7 31.6 37C27 38.4 19 36.7 15 34.1C10.9 31.5 8.4 26.2 9.2 22.4C10 18.7 14.9 14.7 19.5 13.4C24.1 12.2 31 13 34.8 15.4C38.6 17.8 41 22.8 40.5 26.7Z" +
  "M28.4 25.2a3.6 3.6 0 1 0-7.2 0a3.6 3.6 0 1 0 7.2 0Z";

export function Mark({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" focusable="false">
      <path d={MARK} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

/** Hold outlines for the hero panel (generated once, then pasted). */
const HOLDS: Array<{ d: string; bolt: [number, number]; tone: "ink" | "start" | "chalk" }> = [
  {
    d: "M120.3 405.7C118.9 412.6 109.4 420.8 101.6 424.7C93.9 428.5 84.9 431.6 77.4 427.2C69.8 422.7 60.8 407.5 59.6 400C58.5 392.4 61.9 387.7 70.9 385.3C79.9 382.9 100.6 382.9 109.5 386.6C118.4 390.3 121.7 398.9 120.3 405.7Z",
    bolt: [91, 404],
    tone: "start",
  },
  {
    d: "M164.5 332.3C163.7 338.7 158.7 346.2 153.6 348.8C148.5 351.3 139.9 352.1 136.1 346.5C132.2 341 128.4 324 132.4 318C136.4 312 152.4 310.7 158.2 313.3C164 315.9 165.3 325.9 164.5 332.3Z",
    bolt: [149, 331],
    tone: "ink",
  },
  {
    d: "M256.8 350.1C255.5 355 251.4 363 246.1 366C240.7 369 233.4 367.4 226.9 366.8C220.4 366.2 212.3 366.3 209.9 362.5C207.5 358.8 211.1 350.3 213.4 346.1C215.8 341.9 215.8 340.5 222.9 339.3C230 338.1 246.9 337.3 253 339.3C259.1 341.2 258 345.3 256.8 350.1Z",
    bolt: [233, 353],
    tone: "chalk",
  },
  {
    d: "M222.5 251.7C221.5 259.4 218.5 270.7 209.3 272.1C200.2 273.6 178.7 265.5 171.6 259.8C164.5 254 166.4 246.8 169.9 240.2C173.5 233.5 183 224.9 191.1 222.9C199.2 221 209.1 224.4 214.8 229.6C220.4 234.7 223.5 244.1 222.5 251.7Z",
    bolt: [196, 247],
    tone: "ink",
  },
  {
    d: "M314.7 214.8C314.6 220.2 307.7 229.9 301.9 231.3C296.2 232.6 285.1 226.7 283 222.2C280.8 217.8 286.3 210.3 289.9 206.5C293.4 202.7 298.2 199.7 302.7 201.2C307.2 202.7 314.8 209.4 314.7 214.8Z",
    bolt: [299, 215],
    tone: "ink",
  },
  {
    d: "M267.2 147.3C267.9 152.6 265.6 159.4 260 162.2C254.4 164.9 242.2 164.7 236.2 162.5C230.2 160.3 226 154.2 226.8 149.9C227.5 145.7 234.9 141.8 240.2 138.7C245.5 135.7 251.4 131.6 256.3 133.1C261.2 134.6 266.5 142.1 267.2 147.3Z",
    bolt: [248, 149],
    tone: "ink",
  },
  {
    d: "M353.8 88C354.9 92.9 356.2 103.2 349.8 107.4C343.4 111.5 329.3 112.1 318.3 111.1C307.4 110 294.2 106.5 289 101.5C283.8 96.6 283.5 89.5 289.5 83.6C295.6 77.7 312.9 69.4 322.6 68.8C332.3 68.2 337.8 76.7 343.4 80.2C349 83.6 352.6 83.1 353.8 88Z",
    bolt: [321, 91],
    tone: "ink",
  },
  {
    d: "M121.8 150.9C121.2 156.1 115.1 163.7 111 164.7C106.8 165.6 101.3 160.8 98.9 156.3C96.6 151.8 95.3 143.5 98.1 139.8C100.9 136.1 110.2 133.8 114.4 135.8C118.7 137.8 122.4 145.7 121.8 150.9Z",
    bolt: [109, 150],
    tone: "chalk",
  },
  {
    d: "M82.4 262.9C81.9 267.2 77.3 275.9 73.9 276.5C70.5 277.1 65.6 269.9 63.6 266.2C61.6 262.4 60.2 258.2 62.6 255.7C65.1 253.3 73.5 251.2 77 252.5C80.6 253.8 83 258.6 82.4 262.9Z",
    bolt: [72, 263],
    tone: "chalk",
  },
  {
    d: "M363.4 299.9C363.4 304.3 359 310.6 354.2 312C349.5 313.4 340.1 310.9 337 307.7C333.9 304.5 334 297.9 337.1 294.2C340.3 290.6 349.8 286.5 354.5 287.5C359.3 288.5 363.5 295.5 363.4 299.9Z",
    bolt: [350, 300],
    tone: "chalk",
  },
];

/** Bolt holes on a 32-unit grid, as one path. */
const TNUTS = (() => {
  let d = "";
  for (let y = 24; y < 480; y += 32) for (let x = 24; x < 400; x += 32) d += `M${x - 1.6} ${y}a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0`;
  return d;
})();

export function HeroWall() {
  return (
    <svg className="st-hero-art" viewBox="0 0 400 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="400" height="480" className="st-art-panel" />
      <path d="M200 0V480M0 240H400" className="st-art-seam" />
      <path d={TNUTS} className="st-art-tnut" />
      <path d="M262 480L400 330V480Z" className="st-art-volume" />
      <path d="M0 0H118L0 92Z" className="st-art-volume" />
      {HOLDS.map((h, i) => (
        <g key={i} className={`st-art-hold st-art-${h.tone}`}>
          <path d={h.d} />
          <circle cx={h.bolt[0]} cy={h.bolt[1]} r="3.2" className="st-art-bolt" />
        </g>
      ))}
      {/* Start tape under the first hold, finish tape on the last. */}
      <rect x="70" y="438" width="44" height="7" rx="1" className="st-art-tape" />
      <rect x="300" y="122" width="44" height="7" rx="1" className="st-art-tape" />
      <rect x="300" y="133" width="44" height="7" rx="1" className="st-art-tape" />
    </svg>
  );
}
