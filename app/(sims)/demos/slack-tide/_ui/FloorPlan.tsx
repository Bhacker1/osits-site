import type { Sector } from "../state";
import { CIRCUITS, total } from "./data";

/**
 * Top-down plan of the shed, drawn once in landscape coordinates (800 × 480)
 * and turned a quarter for phones so the numbers stay readable. Labels are
 * never rotated: only their positions are mapped.
 */

type Pt = [number, number];
type Orientation = "wide" | "tall";

const W = 800;
const H = 480;

const SHAPES: Record<string, Pt[]> = {
  cave: [[29, 29], [200, 29], [200, 74], [82, 74], [82, 250], [29, 250]],
  slab: [[212, 29], [452, 29], [452, 58], [212, 58]],
  tidewall: [[464, 29], [758, 29], [758, 58], [464, 58]],
  prow: [[300, 205], [420, 172], [506, 236], [420, 300], [300, 268]],
  long: [[29, 402], [540, 402], [540, 431], [29, 431]],
  reef: [[742, 92], [771, 92], [771, 300], [742, 300]],
};

const LABELS: Record<string, { at: Pt; side: "right" | "left" | "below" }> = {
  cave: { at: [130, 108], side: "right" },
  slab: { at: [300, 88], side: "right" },
  tidewall: { at: [584, 88], side: "right" },
  prow: { at: [392, 236], side: "below" },
  long: { at: [250, 370], side: "right" },
  reef: { at: [706, 196], side: "left" },
};

function map([x, y]: Pt, o: Orientation): Pt {
  return o === "wide" ? [x, y] : [H - y, x];
}
function pts(points: Pt[], o: Orientation): string {
  return points.map((p) => map(p, o).join(",")).join(" ");
}

function Strip({ counts, x, y, width }: { counts: Sector["counts"]; x: number; y: number; width: number }) {
  const sum = Math.max(1, total(counts));
  const widths = CIRCUITS.map((c) => (counts[c.id] / sum) * width);
  const starts = widths.map((_, i) => x + widths.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <g className="st-plan-strip">
      <rect x={x - 1} y={y - 1} width={width + 2} height={10} className="st-plan-strip-frame" />
      {CIRCUITS.map((c, i) => (
        <rect key={c.id} x={starts[i]} y={y} width={Math.max(0, widths[i] ?? 0)} height={8} data-circuit={c.id} />
      ))}
    </g>
  );
}

export function FloorPlan({ sectors, orientation }: { sectors: Sector[]; orientation: Orientation }) {
  const o = orientation;
  const vb = o === "wide" ? `0 0 ${W} ${H}` : `0 0 ${H} ${W}`;
  const label = `Floor plan of the gym. ${sectors
    .map((s) => `${s.no}, ${s.name}: ${total(s.counts)} problems${s.resetAgo < 7 ? ", reset this week" : ""}`)
    .join(". ")}.`;
  const t = (p: Pt) => map(p, o);

  return (
    <svg className={`st-plan st-plan-${o}`} viewBox={vb} role="img" aria-label={label}>
      {/* Floor: mats everywhere but the lobby. */}
      <polygon points={pts([[20, 20], [780, 20], [780, 440], [20, 440]], o)} className="st-plan-mats" />
      <polygon points={pts([[560, 330], [780, 330], [780, 440], [560, 440]], o)} className="st-plan-lobby" />
      <polyline points={pts([[560, 440], [560, 330], [780, 330]], o)} className="st-plan-edge" />
      {/* Desk and shoe rack */}
      <polygon points={pts([[600, 352], [700, 352], [700, 380], [600, 380]], o)} className="st-plan-fixture" />
      <polygon points={pts([[724, 344], [766, 344], [766, 420], [724, 420]], o)} className="st-plan-fixture" />
      {/* Training boards on the left wall */}
      <polygon points={pts([[29, 270], [50, 270], [50, 386], [29, 386]], o)} className="st-plan-fixture" />
      {/* Shed walls, with the entrance gap */}
      <polyline points={pts([[664, 440], [780, 440], [780, 20], [20, 20], [20, 440], [600, 440]], o)} className="st-plan-wall" />
      {o === "wide" ? (
        <g className="st-plan-note">
          <text x={650} y={371} textAnchor="middle">Desk</text>
          <text x={632} y={468} textAnchor="middle">Entrance</text>
          <text x={62} y={334}>Boards</text>
        </g>
      ) : null}

      {sectors.map((s) => {
        const shape = SHAPES[s.id];
        const lab = LABELS[s.id];
        if (!shape || !lab) return null;
        const [x, y] = t(lab.at);
        const fresh = s.resetAgo < 7;
        const side = o === "wide" ? lab.side : "below";
        const nameX = side === "right" ? x + 30 : side === "left" ? x - 30 : x;
        const anchor = side === "right" ? "start" : side === "left" ? "end" : "middle";
        const stripW = o === "wide" ? 96 : 64;
        const stripX = side === "right" ? x + 30 : side === "left" ? x - 30 - stripW : x - stripW / 2;
        const stripY = side === "below" ? y + (o === "wide" ? 102 : 28) : y + 14;
        return (
          <g key={s.id} className="st-plan-sector" data-fresh={fresh || undefined}>
            <polygon points={pts(shape, o)} className="st-plan-shape" />
            <circle cx={x} cy={y} r={20} className="st-plan-badge" />
            <text x={x} y={y + 8} textAnchor="middle" className="st-plan-no">
              {s.no}
            </text>
            {o === "wide" ? (
              <text x={nameX} y={side === "below" ? y + 92 : y + 2} textAnchor={anchor} className="st-plan-name">
                {s.name}
              </text>
            ) : null}
            <Strip counts={s.counts} x={stripX} y={stripY} width={stripW} />
          </g>
        );
      })}
    </svg>
  );
}
