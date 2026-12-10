/**
 * The farm's drawings, all inline SVG and all decorative. Shapes come from
 * a seeded integer generator, so every render draws the same shell.
 * Render these from Server Components.
 */

type Pt = [number, number];

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const f = (n: number) => (Math.round(n * 10) / 10).toString();

/** A closed, smooth path through the points (Catmull-Rom as cubic Béziers). */
function closedPath(pts: Pt[]): string {
  const n = pts.length;
  let d = `M${f(pts[0]![0])} ${f(pts[0]![1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]!;
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % n]!;
    const p3 = pts[(i + 2) % n]!;
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(
      p2[1] - (p3[1] - p1[1]) / 6,
    )} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

/**
 * Growth rings of an oyster shell: irregular outlines that all close in on
 * the hinge, the way the shell lays down a new edge each season.
 */
function shellRings(seed: number, width: number, rings: number, lean: number): string[] {
  const rand = seeded(seed);
  const N = 30;
  const hinge: Pt = [-lean, -1];
  const out: string[] = [];
  for (let k = 0; k < rings; k++) {
    const s = 1 - (k * 0.84) / rings;
    const wobble = 0.025 + 0.07 * s;
    const pts: Pt[] = [];
    for (let i = 0; i < N; i++) {
      const t = (i / N) * Math.PI * 2;
      let y = -Math.cos(t);
      let x = Math.sin(t) * width;
      const u = (y + 1) / 2;
      // Narrow at the hinge, broad and frilled at the bill, bent a little to one side.
      x *= 0.34 + 0.66 * Math.pow(u, 0.55);
      x -= lean * Math.pow(1 - u, 2);
      x *= 1 + (rand() - 0.5) * wobble * (u > 0.4 ? 2.4 : 0.9);
      y = y * (1 + (rand() - 0.5) * wobble * 0.5) + (u > 0.6 ? (rand() - 0.5) * wobble * 0.6 : 0);
      pts.push([hinge[0] + (x - hinge[0]) * s, hinge[1] + (y - hinge[1]) * s]);
    }
    out.push(
      closedPath(
        pts.map(([x, y]) => {
          const a = -0.28;
          return [102 + (x * Math.cos(a) - y * Math.sin(a)) * 72, 130 + (x * Math.sin(a) + y * Math.cos(a)) * 98];
        }),
      ),
    );
  }
  return out;
}

const RING_FILLS = ["#e6dfd0", "#d7cdb9", "#ebe5d8", "#cdc3ad", "#e1d8c5", "#c7c3b0", "#dcd3bf", "#bfc3b3", "#d8cdb6", "#b8bcab"];

const SHELLS = {
  petites: { seed: 11, width: 0.72, rings: 8, lean: 0.18 },
  selects: { seed: 23, width: 0.86, rings: 10, lean: 0.22 },
  deep: { seed: 41, width: 1, rings: 12, lean: 0.26 },
  hero: { seed: 5, width: 0.92, rings: 15, lean: 0.24 },
} as const;

export function Shell({ kind, className }: { kind: keyof typeof SHELLS; className?: string }) {
  const { seed, width, rings, lean } = SHELLS[kind];
  const paths = shellRings(seed, width, rings, lean);
  return (
    <svg className={className} viewBox="0 0 200 260" aria-hidden="true" focusable="false">
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={i === paths.length - 1 ? "#b98a2e" : RING_FILLS[i % RING_FILLS.length]}
          fillOpacity={i === paths.length - 1 ? 0.55 : 1}
          stroke="#16211f"
          strokeOpacity={0.55}
          strokeWidth={0.9}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

/** The small mark beside the name: one shell, three rings. */
export function Glyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false">
      <path d="M8.2 2.8c-2.6 1.4-4.6 5.2-4.4 9.3.2 4.6 3.4 9.1 8.1 9.3 4.4.2 8.4-3.2 8.3-7.1-.1-3.6-3.6-5.2-5.6-7.9-1.6-2.1-3.9-4.8-6.4-3.6Z" />
      <path d="M8.4 5.3c-1.7 1.4-2.8 4.1-2.5 7 .3 3.2 2.6 6.1 5.8 6.1 3 0 5.6-2.2 5.4-4.8-.2-2.3-2.5-3.4-3.9-5.2-1.2-1.6-2.9-4.3-4.8-3.1Z" />
      <path d="M8.6 7.9c-.9 1.2-1.3 2.9-1 4.6.4 1.9 1.8 3.4 3.6 3.3 1.7 0 3-1.2 2.9-2.7-.1-1.3-1.4-2-2.3-3.1-.8-1-1.9-3-3.2-2.1Z" />
    </svg>
  );
}

export function Jar({ smoked = false, className }: { smoked?: boolean; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 260" aria-hidden="true" focusable="false">
      <rect x="62" y="44" width="76" height="22" rx="4" fill="#16211f" />
      <path d="M58 70h84c8 0 14 6 14 14v128c0 10-8 18-18 18H62c-10 0-18-8-18-18V84c0-8 6-14 14-14Z" fill="#ebe5d8" stroke="#16211f" strokeOpacity={0.55} />
      {smoked ? (
        <g fill="#b98a2e" fillOpacity={0.7} stroke="#16211f" strokeOpacity={0.45}>
          <path d="M66 150c4-14 22-18 32-10s4 24-10 24-25-2-22-14Z" />
          <path d="M100 128c6-12 26-12 32-2s-2 22-16 22-20-8-16-20Z" />
          <path d="M70 192c2-14 20-20 32-12s6 26-10 26-24-2-22-14Z" />
          <path d="M108 172c6-10 24-10 28 0s-4 20-16 20-16-10-12-20Z" />
        </g>
      ) : (
        <path d="M46 120h108v90c0 10-8 18-18 18H62c-10 0-16-8-16-18Z" fill="#c9b98f" fillOpacity={0.55} />
      )}
      <rect x="52" y="98" width="96" height="34" fill="#f3efe6" stroke="#16211f" strokeOpacity={0.4} />
      <path d="M64 115h72" stroke="#2f5d50" strokeWidth={3} />
    </svg>
  );
}

export function Knife({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 260" aria-hidden="true" focusable="false">
      <g transform="rotate(-38 100 130)">
        <path d="M92 26c0-8 16-8 16 0l4 76H88Z" fill="#c7ccc8" stroke="#16211f" strokeOpacity={0.55} />
        <rect x="80" y="100" width="40" height="12" rx="3" fill="#16211f" />
        <path d="M84 112h32l4 104c0 10-8 16-20 16s-20-6-20-16Z" fill="#c9a46a" stroke="#16211f" strokeOpacity={0.5} />
        <path d="M92 140v70M100 136v80M108 140v70" stroke="#16211f" strokeOpacity={0.18} />
      </g>
    </svg>
  );
}

/** Salt-hay grass along a low horizon and a strip of water. */
export function MarshHorizon({ className }: { className?: string }) {
  const rand = seeded(97);
  const blades: { d: string; c: string }[] = [];
  for (let i = 0; i < 170; i++) {
    const x = i * 8.6 + rand() * 6;
    const clump = 0.55 + 0.45 * Math.abs(Math.sin(i / 11));
    const h = (18 + rand() * 46) * clump;
    const bend = (rand() - 0.35) * 16;
    const c = rand() < 0.62 ? "#b98a2e" : rand() < 0.7 ? "#2f5d50" : "#7d7247";
    blades.push({ d: `M${f(x)} 118Q${f(x + bend * 0.25)} ${f(118 - h * 0.6)} ${f(x + bend)} ${f(118 - h)}`, c });
  }
  return (
    <svg className={className} viewBox="0 0 1440 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <rect x="0" y="118" width="1440" height="32" fill="#dde3dc" />
      <path d="M0 118H1440" stroke="#16211f" strokeOpacity={0.35} />
      <path d="M90 132h140M410 138h90M760 131h180M1120 137h120M1300 130h80" stroke="#16211f" strokeOpacity={0.18} />
      <g fill="none" strokeWidth={1.3} strokeLinecap="round">
        {blades.map((b, i) => (
          <path key={i} d={b.d} stroke={b.c} />
        ))}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------- the tide */

/** Hours from 6 pm (0) to 6 pm the next day (24). */
const TX = (h: number) => (h / 24) * 960;
const LOW_AT = 13; // 7 am
const level = (h: number) => -Math.cos(((h - LOW_AT) / 12.42) * Math.PI * 2);
const TY = (h: number) => 95 - level(h) * 62;

export function TideCurve({ className }: { className?: string }) {
  const pts: string[] = [];
  for (let h = 0; h <= 24.001; h += 0.25) pts.push(`${f(TX(h))} ${f(TY(h))}`);
  const line = `M${pts.join("L")}`;
  const flats = TY(LOW_AT) - 30;
  return (
    <svg className={className} viewBox="0 0 960 190" aria-hidden="true" focusable="false">
      <path d={`${line}L960 190L0 190Z`} fill="#dbe4de" />
      <rect className="sh-tide-window" x={TX(17)} y="20" width={TX(2)} height="170" />
      <rect className="sh-tide-window" x={TX(22)} y="20" width={TX(2)} height="170" />
      <path d={`M0 ${f(flats)}H960`} stroke="#16211f" strokeOpacity={0.4} strokeDasharray="2 5" />
      <path d={line} fill="none" stroke="#16211f" strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
      <path d={`M${TX(2)} 14V190`} stroke="#7a5a17" strokeWidth={1.5} strokeDasharray="5 4" />
      <circle cx={TX(2)} cy={TY(2)} r="7" fill="#b98a2e" stroke="#16211f" strokeOpacity={0.6} />
      <circle className="sh-tide-pull" cx={TX(LOW_AT)} cy={TY(LOW_AT)} r="9" />
    </svg>
  );
}

/* ------------------------------------------------------- the step icons */

export function StepIcon({ step }: { step: 1 | 2 | 3 }) {
  return (
    <svg className="sh-step-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden="true" focusable="false">
      {step === 1 ? (
        <>
          <circle cx="24" cy="26" r="15" />
          <path d="M24 17v9l6 4" />
          <path d="M33 5a6 6 0 1 0 7 7 7 7 0 0 1-7-7Z" />
        </>
      ) : step === 2 ? (
        <>
          <path d="M4 20c5 0 5-5 10-5s5 5 10 5 5-5 10-5 5 5 10 5" />
          <path d="M14 38c1-6 5-10 10-10 6 0 10 4 10 8 0 3-3 5-8 5-5 0-12 1-12-3Z" />
          <path d="M19 37c1-3 3-5 6-5" />
        </>
      ) : (
        <>
          <path d="M4 34h40M8 34v8M20 34v8M32 34v8M42 34v8" />
          <path d="M14 34V22h20v12" />
          <path d="M14 22l10-8 10 8" />
          <path d="M21 34v-6h6v6" />
        </>
      )}
    </svg>
  );
}

/* --------------------------------------------------- the creek sketch */

export function CreekSketch({ className }: { className?: string }) {
  const rand = seeded(311);
  const tufts: string[] = [];
  const zones: [number, number, number, number][] = [
    [30, 40, 200, 120],
    [420, 250, 190, 130],
    [40, 300, 150, 90],
    [470, 40, 150, 90],
  ];
  for (const [x0, y0, w, h] of zones) {
    for (let i = 0; i < 26; i++) {
      const x = x0 + rand() * w;
      const y = y0 + rand() * h;
      tufts.push(`M${f(x - 4)} ${f(y)}l2-7M${f(x)} ${f(y)}V${f(y - 9)}M${f(x + 4)} ${f(y)}l-2-7`);
    }
  }
  return (
    <svg className={className} viewBox="0 0 640 420" aria-hidden="true" focusable="false">
      <rect width="640" height="420" fill="#efe9dc" />
      <g stroke="#7d7247" strokeOpacity={0.55} strokeWidth={1.2} fill="none" strokeLinecap="round">
        {tufts.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      {/* the creek, widening to the harbor */}
      <path
        d="M-10 205c70-10 120 18 180 8s96-46 150-40 80 50 132 52 90-22 120-30 60 4 78 6v120c-40-8-70-26-110-20s-74 34-122 30-84-50-132-52-90 34-150 36-110-14-146-12Z"
        fill="#cfdcd6"
        stroke="#16211f"
        strokeOpacity={0.45}
      />
      {/* the flats, dotted at the mouth */}
      <g fill="#16211f" fillOpacity={0.3}>
        {Array.from({ length: 60 }, (_, i) => (
          <circle key={i} cx={470 + (i % 12) * 12 + (Math.floor(i / 12) % 2) * 6} cy={262 + Math.floor(i / 12) * 11} r="1.6" />
        ))}
      </g>
      {/* Ferry Slip Road */}
      <path d="M-10 120c90 6 170-6 250 4s110 26 130 62" fill="none" stroke="#16211f" strokeOpacity={0.55} strokeWidth={14} strokeLinecap="round" />
      <path d="M-10 120c90 6 170-6 250 4s110 26 130 62" fill="none" stroke="#efe9dc" strokeWidth={11} strokeLinecap="round" />
      {/* gravel lot */}
      <rect x="250" y="58" width="96" height="50" rx="4" fill="none" stroke="#16211f" strokeOpacity={0.5} strokeDasharray="4 4" />
      {/* shed and dock */}
      <rect x="352" y="150" width="44" height="34" fill="#f3efe6" stroke="#16211f" strokeOpacity={0.7} />
      <path d="M352 150l22-14 22 14" fill="none" stroke="#16211f" strokeOpacity={0.7} />
      <rect x="368" y="184" width="14" height="62" fill="#c9a46a" stroke="#16211f" strokeOpacity={0.7} />
      <rect x="352" y="246" width="46" height="16" fill="#c9a46a" stroke="#16211f" strokeOpacity={0.7} />
      {/* north arrow */}
      <g stroke="#16211f" strokeOpacity={0.7} fill="none">
        <path d="M600 72V30M592 42l8-12 8 12" />
        <path d="M594 92V80l12 12V80" />
      </g>
    </svg>
  );
}
