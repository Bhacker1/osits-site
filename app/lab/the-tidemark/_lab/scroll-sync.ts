/**
 * Keeps the inline demo frame and the Full screen dialog at the same place
 * in the demo (F7). The two frames are different sizes, so the demo lays out
 * differently in each (container queries) and a raw scrollTop wouldn't match:
 * a position is "which section is at the top, and how far into it".
 */

export type DemoPosition = { section: string; progress: number };

function chromeHeight(viewport: HTMLElement): number {
  return viewport.querySelector<HTMLElement>("[data-tm-sticky]")?.offsetHeight ?? 0;
}

/** An element's top in the viewport's scroll coordinates (layout offsets, so
    the dialog's entry scale doesn't skew it). The frames are positioned, so
    the offsetParent chain ends at the viewport. */
function offsetWithin(el: HTMLElement, viewport: HTMLElement): number | null {
  let top = 0;
  let node: HTMLElement | null = el;
  while (node && node !== viewport) {
    top += node.offsetTop;
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null;
  }
  return node === viewport ? top : null;
}

/** Each section's top and height, in the viewport's scroll coordinates. */
function sections(viewport: HTMLElement): { id: string; top: number; height: number }[] {
  const list: { id: string; top: number; height: number }[] = [];
  for (const el of viewport.querySelectorAll<HTMLElement>("[data-tm-section]")) {
    const top = offsetWithin(el, viewport);
    if (top !== null) list.push({ id: el.dataset.tmSection ?? "", top, height: el.offsetHeight });
  }
  return list;
}

/** Where a demo frame is scrolled to, or null if no demo is mounted (or it isn't laid out). */
export function readPosition(viewport: HTMLElement | null): DemoPosition | null {
  if (!viewport || viewport.clientHeight === 0) return null;
  const list = sections(viewport);
  if (list.length === 0) return null;
  const line = viewport.scrollTop + chromeHeight(viewport);
  let current = list[0]!;
  for (const s of list) if (s.top <= line + 1) current = s;
  const progress = current.height > 0 ? Math.min(1, Math.max(0, (line - current.top) / current.height)) : 0;
  return { section: current.id, progress };
}

/** Scrolls a demo frame (instantly) to a position read from the other frame. */
export function applyPosition(viewport: HTMLElement | null, position: DemoPosition | null): void {
  if (!viewport || !position || viewport.clientHeight === 0) return;
  const target = sections(viewport).find((s) => s.id === position.section);
  if (!target) return;
  const top = target.top + position.progress * target.height - chromeHeight(viewport);
  viewport.scrollTo({ top: Math.max(0, top), behavior: "instant" });
}
