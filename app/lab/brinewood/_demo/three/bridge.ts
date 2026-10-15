import type { PartId } from "./board-model";
import type { CameraRig } from "./rig";

/**
 * The link between the DOM side (scroll, drags, labels, the cart's
 * thumbnails) and the 3D scene. A plain object with methods, shared by both.
 */
export class SceneBridge {
  /** 0..1: how far the stage has turned into "How they're made". */
  how = 0;
  /** 0..1: explode target from the scroll position. */
  explode = 0;
  /** performance.now() of the visitor's last drag, key turn or camera pick. */
  lastInteract = 0;
  rig: CameraRig | null = null;
  private inv: () => void = () => {};
  private snap: (() => Promise<string | null>) | null = null;
  private readonly labels: Partial<Record<PartId, HTMLElement | null>> = {};
  private readonly lines: Partial<Record<PartId, SVGLineElement | null>> = {};
  private readonly dots: Partial<Record<PartId, SVGCircleElement | null>> = {};
  private active = -1;

  connect(rig: CameraRig, invalidate: () => void, snap: () => Promise<string | null>) {
    this.rig = rig;
    this.inv = invalidate;
    this.snap = snap;
  }
  disconnect() {
    this.rig = null;
    this.inv = () => {};
    this.snap = null;
  }
  invalidate() {
    this.inv();
  }
  /** A thumbnail of the current build, or null without a live 3D view. */
  snapshot(timeoutMs: number): Promise<string | null> {
    if (!this.snap) return Promise.resolve(null);
    return Promise.race([this.snap(), new Promise<null>((r) => window.setTimeout(() => r(null), timeoutMs))]);
  }
  setScroll(how: number, explode: number) {
    this.how = how;
    this.explode = explode;
    this.inv();
  }
  touch() {
    this.lastInteract = performance.now();
  }
  setLabel(id: PartId, el: HTMLElement | null) {
    this.labels[id] = el;
  }
  setLine(id: PartId, el: SVGLineElement | null) {
    this.lines[id] = el;
  }
  setDot(id: PartId, el: SVGCircleElement | null) {
    this.dots[id] = el;
  }
  /** The step being read (narrow stages label only that part). */
  setActive(i: number) {
    this.active = i;
    this.inv();
  }

  /**
   * Annotations: labels in a column on the stage's right, each at its part's
   * height (pushed apart so they never overlap), with a leader line to a dot
   * on the part.
   */
  layoutLabels(items: { id: PartId; index: number; x: number; y: number; reveal: number }[], width: number, height: number) {
    const narrow = width < 560;
    const pad = narrow ? 12 : 24;
    const gap = narrow ? 44 : 54;
    const top = 64;
    const bottom = height - 40;
    const shown = items
      .filter((it) => it.reveal > 0.02 && (!narrow || it.index === this.active))
      .sort((a, b) => a.y - b.y);
    const ys = new Map<PartId, number>();
    let prev = -Infinity;
    for (const it of shown) {
      const y = narrow ? height - 30 : Math.max(it.y, prev + gap, top);
      ys.set(it.id, y);
      prev = y;
    }
    const over = prev - bottom;
    if (over > 0 && !narrow) for (const it of shown) ys.set(it.id, ys.get(it.id)! - over);

    for (const it of items) {
      const el = this.labels[it.id];
      const line = this.lines[it.id];
      const dot = this.dots[it.id];
      const ly = ys.get(it.id);
      const op = ly === undefined ? 0 : it.reveal;
      if (el) el.style.opacity = op.toFixed(3);
      if (line) line.style.opacity = op.toFixed(3);
      if (dot) dot.style.opacity = op.toFixed(3);
      if (ly === undefined || !el) continue;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const lx = Math.max(pad, width - pad - w);
      el.style.transform = `translate3d(${lx.toFixed(1)}px, ${(ly - h / 2).toFixed(1)}px, 0)`;
      if (line) {
        line.setAttribute("x1", it.x.toFixed(1));
        line.setAttribute("y1", it.y.toFixed(1));
        line.setAttribute("x2", (lx - 10).toFixed(1));
        line.setAttribute("y2", ly.toFixed(1));
      }
      if (dot) {
        dot.setAttribute("cx", it.x.toFixed(1));
        dot.setAttribute("cy", it.y.toFixed(1));
      }
    }
  }

  hideLabels() {
    const all = [...Object.values(this.labels), ...Object.values(this.lines), ...Object.values(this.dots)];
    for (const el of all) {
      if (el && el.style.opacity !== "0") el.style.opacity = "0";
    }
  }
}
