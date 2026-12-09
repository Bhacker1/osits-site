import { MODELS, WOODS, railById, type Build, type ModelId } from "../catalog";
import { outlinePath } from "../shape";

/** The longest board, so outlines drawn side by side share one scale. */
const LONGEST = Math.max(...Object.values(MODELS).map((m) => m.shape.L));

/**
 * A board's plan shape (nose to the right), from the same curves as the 3D
 * model. With `shared`, every model is drawn at one scale, so lengths compare.
 */
export function BoardOutline({ model, className, shared = false }: { model: ModelId; className?: string; shared?: boolean }) {
  const p = MODELS[model].shape;
  const width = 240 * (shared ? p.L / LONGEST : 1);
  const { d, height } = outlinePath(p, width);
  const box = shared ? (240 * MODELS.cruiser.shape.W) / LONGEST : height;
  const y = (box - height) / 2;
  return (
    <svg
      viewBox={`0 ${(-y).toFixed(2)} ${shared ? 240 : width} ${box.toFixed(2)}`}
      preserveAspectRatio="xMinYMid meet"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} />
    </svg>
  );
}

/** A flat drawing of a build, used as its thumbnail when there is no 3D view. */
export function BuildDrawing({ build, className }: { build: Build; className?: string }) {
  const p = MODELS[build.model].shape;
  const W = 480;
  const H = 300;
  const width = 400 * (p.L / LONGEST);
  const { d, height } = outlinePath(p, width);
  const x = (W - width) / 2;
  const y = (H - height) / 2;
  const wood = WOODS[build.wood];
  const inlay = WOODS[wood.inlay].look.dark;
  const rail = railById(build.rail).color ?? wood.look.dark;
  const clip = `bw-clip-${build.model}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}>
          <path d={d} transform={`translate(${x} ${y})`} />
        </clipPath>
      </defs>
      <path d={d} transform={`translate(${x} ${y})`} fill={wood.look.light} stroke={rail} strokeWidth="5" />
      <g clipPath={`url(#${clip})`}>
        {build.inlay === 1 ? <rect x="0" y={H / 2 - 2} width={W} height="4" fill={inlay} /> : null}
        {build.inlay === 2 ? (
          <>
            <rect x="0" y={H / 2 - 13} width={W} height="3" fill={inlay} />
            <rect x="0" y={H / 2 + 10} width={W} height="3" fill={inlay} />
          </>
        ) : null}
      </g>
    </svg>
  );
}
