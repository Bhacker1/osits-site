/**
 * Every surface texture in the scene is painted here, on a 2D canvas, on
 * the visitor's device: no image files, no network. Each function returns
 * three.js CanvasTextures in world-scale terms (how many metres one repeat
 * covers), so walls cut by any window keep their pattern continuous.
 */
import * as THREE from "three";
import type { PanelStyle, RoomLook, RugKind } from "../tokens";

export function rng(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return { c, ctx };
}

function toTexture(c: HTMLCanvasElement, color: boolean, repeat = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

const hex = (c: THREE.Color) => `#${c.getHexString()}`;
function shade(color: string, k: number): string {
  const c = new THREE.Color(color);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l * k)));
  return hex(c);
}

/** Soft mottling, for limewash and plaster. */
function mottle(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number, alpha: number) {
  const r = rng(seed);
  for (let i = 0; i < (w * h) / 900; i++) {
    const x = r() * w;
    const y = r() * h;
    const rad = 8 + r() * 46;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const light = r() > 0.5;
    g.addColorStop(0, light ? `rgba(255,252,245,${alpha})` : `rgba(60,48,30,${alpha * 0.8})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}

/* --------------------------------------------------------------- floors */

/** Wide oak planks running toward the window. One repeat = 2.4 m square. */
export function oakFloor(tone: string, seed = 7) {
  const S = 1024;
  const { c, ctx } = canvas(S, S);
  const { c: rc, ctx: rctx } = canvas(S, S);
  const r = rng(seed);
  const plankW = S / 13; // ≈ 18.5 cm
  rctx.fillStyle = "#8a8a8a";
  rctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 13; i++) {
    let y = -r() * S;
    while (y < S) {
      const len = S * (0.35 + r() * 0.5);
      const base = shade(tone, 0.82 + r() * 0.36);
      const x0 = i * plankW;
      ctx.fillStyle = base;
      ctx.fillRect(x0, y, plankW, len);
      // grain
      for (let g = 0; g < 26; g++) {
        const gx = x0 + r() * plankW;
        ctx.strokeStyle = `rgba(${r() > 0.5 ? "40,24,10" : "255,236,200"},${0.04 + r() * 0.07})`;
        ctx.lineWidth = 0.6 + r() * 1.6;
        ctx.beginPath();
        ctx.moveTo(gx, y);
        const wob = (r() - 0.5) * 6;
        ctx.bezierCurveTo(gx + wob, y + len * 0.3, gx - wob, y + len * 0.7, gx + wob * 0.5, y + len);
        ctx.stroke();
      }
      // knots, sometimes
      if (r() > 0.72) {
        const kx = x0 + plankW * (0.25 + r() * 0.5);
        const ky = y + len * r();
        const kg = ctx.createRadialGradient(kx, ky, 0, kx, ky, 7 + r() * 6);
        kg.addColorStop(0, "rgba(40,22,10,0.55)");
        kg.addColorStop(1, "rgba(40,22,10,0)");
        ctx.fillStyle = kg;
        ctx.fillRect(kx - 14, ky - 14, 28, 28);
      }
      // roughness: each plank a little different, seams rougher
      const rv = 120 + Math.floor(r() * 60);
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.fillRect(x0 + 1, y + 1, plankW - 2, len - 2);
      // butt joint
      ctx.fillStyle = "rgba(20,12,6,0.55)";
      ctx.fillRect(x0, y + len - 1.5, plankW, 1.5);
      y += len;
    }
    // long seam
    ctx.fillStyle = "rgba(18,10,4,0.6)";
    ctx.fillRect(i * plankW, 0, 1.6, S);
  }
  return { map: toTexture(c, true), roughnessMap: toTexture(rc, false), size: 2.4 };
}

/* ---------------------------------------------------------------- walls */

const PANEL_TOP: Record<PanelStyle, number> = { raised: 0.98, board: 1.42, shiplap: 1.22, tall: 2.42 };
export const panelTop = (style: PanelStyle) => PANEL_TOP[style];

/**
 * Paint above, paneling below, a baseboard and a rail: one texture per room
 * look. Covers 2.1 m across (repeats) and 5 m up (the vault's apex), so
 * any wall shape samples it with UV = (x / 2.1, y / 5).
 */
export function wallTexture(look: RoomLook) {
  const W = 512;
  const H = 1220; // 244 px per metre
  const PX = H / 5;
  const { c, ctx } = canvas(W, H);
  const { c: bc, ctx: b } = canvas(W, H);
  const yPx = (m: number) => H - m * PX;
  const top = PANEL_TOP[look.panelStyle];

  // Paint, limewashed.
  ctx.fillStyle = look.wall;
  ctx.fillRect(0, 0, W, H);
  mottle(ctx, W, yPx(top), 11, 0.05);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, W, H);

  const panel = look.panel;
  const light = shade(panel, 1.22);
  const dark = shade(panel, 0.62);
  const y0 = yPx(top);
  const baseTop = yPx(0.16);
  ctx.fillStyle = panel;
  ctx.fillRect(0, y0, W, H - y0);
  b.fillStyle = "#909090";
  b.fillRect(0, y0, W, H - y0);

  const bevel = (x: number, y: number, w: number, h: number, inset: number) => {
    // A raised field: light top-left, dark bottom-right, in colour and in height.
    ctx.fillStyle = light;
    ctx.fillRect(x, y, w, inset);
    ctx.fillRect(x, y, inset, h);
    ctx.fillStyle = dark;
    ctx.fillRect(x, y + h - inset, w, inset);
    ctx.fillRect(x + w - inset, y, inset, h);
    const g = b.createLinearGradient(x, y, x + inset, y + inset);
    g.addColorStop(0, "#606060");
    g.addColorStop(1, "#c8c8c8");
    b.fillStyle = "#c4c4c4";
    b.fillRect(x + inset, y + inset, w - inset * 2, h - inset * 2);
    b.strokeStyle = "#5a5a5a";
    b.lineWidth = 3;
    b.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  };

  if (look.panelStyle === "raised" || look.panelStyle === "tall") {
    const cols = 3; // 70 cm panels
    const pw = W / cols;
    const rows = look.panelStyle === "tall" ? [[0.22, 1.2], [1.32, 2.3]] : [[0.24, 0.9]];
    for (let i = 0; i < cols; i++) {
      for (const [a, bTop] of rows) {
        const x = i * pw + 18;
        const y = yPx(bTop!);
        bevel(x, y, pw - 36, yPx(a!) - y, 9);
      }
    }
  } else if (look.panelStyle === "board") {
    const step = W / 5; // battens every 42 cm
    for (let i = 0; i < 5; i++) {
      const x = i * step;
      ctx.fillStyle = light;
      ctx.fillRect(x, y0, 6, H - y0);
      ctx.fillStyle = shade(panel, 0.8);
      ctx.fillRect(x + 22, y0, 5, H - y0);
      b.fillStyle = "#d0d0d0";
      b.fillRect(x, y0, 26, H - y0);
    }
  } else if (look.panelStyle === "shiplap") {
    const rowH = PX * 0.15;
    for (let y = y0; y < H; y += rowH) {
      ctx.fillStyle = shade(panel, 0.7);
      ctx.fillRect(0, y, W, 2.5);
      ctx.fillStyle = shade(panel, 1.06);
      ctx.fillRect(0, y + 2.5, W, 2);
      b.fillStyle = "#404040";
      b.fillRect(0, y, W, 3);
    }
  }

  // Cap rail.
  ctx.fillStyle = light;
  ctx.fillRect(0, y0 - 14, W, 8);
  ctx.fillStyle = dark;
  ctx.fillRect(0, y0 - 6, W, 6);
  b.fillStyle = "#e0e0e0";
  b.fillRect(0, y0 - 14, W, 14);
  // Baseboard.
  ctx.fillStyle = look.panelStyle === "raised" || look.panelStyle === "tall" ? shade(panel, 0.85) : look.trim;
  ctx.fillRect(0, baseTop, W, H - baseTop);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(0, baseTop, W, 3);
  b.fillStyle = "#b0b0b0";
  b.fillRect(0, baseTop, W, H - baseTop);
  // A picture rail high on the Loft's walnut.
  if (look.panelStyle === "tall") {
    ctx.fillStyle = look.trim;
    ctx.fillRect(0, yPx(2.86), W, 10);
  }

  return { map: toTexture(c, true), bumpMap: toTexture(bc, false), width: 2.1, height: 5 };
}

/* ------------------------------------------------------------- outside */

/** Weathered cedar shingles (walls) or slate-grey shingles (roof). One repeat = 2 m square. */
export function shingleTexture(kind: "wall" | "roof", seed = 3) {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  const { c: bc, ctx: b } = canvas(S, S);
  const r = rng(seed);
  const courseH = kind === "wall" ? S / 14 : S / 11;
  const palette =
    kind === "wall"
      ? ["#8f877b", "#857d71", "#9a9285", "#7a7268", "#a39b8e", "#8a8174", "#6f685f"]
      : ["#4b4e52", "#43464a", "#55585b", "#3d4044", "#5b5d60"];
  ctx.fillStyle = kind === "wall" ? "#6d665c" : "#34373a";
  ctx.fillRect(0, 0, S, S);
  b.fillStyle = "#404040";
  b.fillRect(0, 0, S, S);
  for (let row = 0; row < S / courseH + 1; row++) {
    const y = row * courseH;
    let x = -r() * 30;
    while (x < S) {
      const w = (kind === "wall" ? 20 : 26) + r() * 34;
      ctx.fillStyle = palette[Math.floor(r() * palette.length)]!;
      ctx.fillRect(x + 0.5, y, w - 1, courseH);
      // vertical grain
      for (let g = 0; g < 4; g++) {
        ctx.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${0.04 + r() * 0.05})`;
        ctx.fillRect(x + 2 + r() * (w - 4), y, 1, courseH);
      }
      // the butt of each shingle casts a shadow on the course below
      ctx.fillStyle = "rgba(20,16,12,0.42)";
      ctx.fillRect(x, y + courseH - 4, w, 4);
      ctx.fillStyle = "rgba(255,250,240,0.06)";
      ctx.fillRect(x, y, w, 3);
      const grad = b.createLinearGradient(0, y, 0, y + courseH);
      grad.addColorStop(0, "#5c5c5c");
      grad.addColorStop(1, "#d6d6d6");
      b.fillStyle = grad;
      b.fillRect(x + 1, y, w - 2, courseH);
      x += w;
    }
  }
  return { map: toTexture(c, true), bumpMap: toTexture(bc, false), size: 2 };
}

/* ---------------------------------------------------------------- rugs */

export function rugTexture(kind: RugKind, field: string, ink: string, accent: string, seed = 5) {
  const W = 768;
  const H = 1024;
  const { c, ctx } = canvas(W, H);
  const r = rng(seed);
  ctx.fillStyle = field;
  ctx.fillRect(0, 0, W, H);
  const fade = () => {
    // Worn, sun-faded: soft lighter patches and a fine weave.
    mottle(ctx, W, H, seed + 1, 0.07);
    for (let y = 0; y < H; y += 3) {
      ctx.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.03})`;
      ctx.fillRect(0, y, W, 1);
    }
  };
  if (kind === "kilim") {
    const band = (y: number, h: number, col: string) => {
      ctx.fillStyle = col;
      ctx.fillRect(40, y, W - 80, h);
    };
    ctx.fillStyle = ink;
    ctx.fillRect(28, 28, W - 56, H - 56);
    ctx.fillStyle = field;
    ctx.fillRect(56, 56, W - 112, H - 112);
    for (let i = 0; i < 6; i++) {
      const cy = 150 + i * 145;
      ctx.save();
      ctx.translate(W / 2, cy);
      for (let k = -2; k <= 2; k++) {
        ctx.fillStyle = k % 2 === 0 ? ink : accent;
        ctx.beginPath();
        const x = k * 120;
        ctx.moveTo(x, -46);
        ctx.lineTo(x + 52, 0);
        ctx.lineTo(x, 46);
        ctx.lineTo(x - 52, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = field;
        ctx.beginPath();
        ctx.moveTo(x, -18);
        ctx.lineTo(x + 20, 0);
        ctx.lineTo(x, 18);
        ctx.lineTo(x - 20, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      if (i < 5) band(cy + 66, 8, accent);
    }
  } else if (kind === "stripe") {
    let y = 0;
    while (y < H) {
      const h = 18 + r() * 60;
      ctx.fillStyle = r() > 0.72 ? ink : r() > 0.5 ? accent : field;
      ctx.globalAlpha = 0.55 + r() * 0.35;
      ctx.fillRect(0, y, W, h);
      ctx.globalAlpha = 1;
      y += h + 6;
    }
  } else if (kind === "border") {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 34;
    ctx.strokeRect(60, 60, W - 120, H - 120);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(100, 100, W - 200, H - 200);
  } else {
    // medallion: a deep field, a central lozenge, corner spandrels, a border
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = field;
    ctx.fillRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.strokeRect(70, 70, W - 140, H - 140);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = k === 1 ? accent : ink;
      const s = 1 - k * 0.3;
      ctx.beginPath();
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        const rad = (a % 2 ? 150 : 230) * s;
        ctx.lineTo(Math.cos(ang) * rad * 0.9, Math.sin(ang) * rad * 1.25);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    for (const [x, y] of [
      [70, 70],
      [W - 70, 70],
      [70, H - 70],
      [W - 70, H - 70],
    ]) {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(x!, y!, 120, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = field;
    ctx.fillRect(48, 48, W - 96, 14);
  }
  fade();
  // fringe ends
  ctx.fillStyle = "#e9e0cc";
  for (let x = 4; x < W; x += 7) {
    ctx.fillRect(x, 0, 3, 18);
    ctx.fillRect(x, H - 18, 3, 18);
  }
  return toTexture(c, true, false);
}

/** The hallway runner: a long, narrow border pattern. */
export function runnerTexture() {
  const { c, ctx } = canvas(256, 1024);
  ctx.fillStyle = "#5a2a22";
  ctx.fillRect(0, 0, 256, 1024);
  ctx.strokeStyle = "#c9b089";
  ctx.lineWidth = 10;
  ctx.strokeRect(22, 0, 212, 1024);
  ctx.strokeStyle = "#232535";
  ctx.lineWidth = 6;
  ctx.strokeRect(40, -10, 176, 1044);
  for (let y = 40; y < 1024; y += 90) {
    ctx.fillStyle = "#232535";
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.lineTo(170, y + 40);
    ctx.lineTo(128, y + 80);
    ctx.lineTo(86, y + 40);
    ctx.closePath();
    ctx.fill();
  }
  mottle(ctx, 256, 1024, 31, 0.06);
  const t = toTexture(c, true);
  return t;
}

/* ----------------------------------------------------------------- art */

/** An abstract seascape in oils: big sky, a low horizon, a band of light. */
export function seascape(seed: number, warm: boolean) {
  const W = 768;
  const H = 512;
  const { c, ctx } = canvas(W, H);
  const r = rng(seed);
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  sky.addColorStop(0, warm ? "#8c9bb0" : "#7f93a6");
  sky.addColorStop(0.6, warm ? "#d9b48e" : "#c8cfd2");
  sky.addColorStop(1, warm ? "#e8c79a" : "#e1ddd2");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  const sea = ctx.createLinearGradient(0, H * 0.62, 0, H);
  sea.addColorStop(0, warm ? "#5f6f7a" : "#4f6573");
  sea.addColorStop(1, "#283846");
  ctx.fillStyle = sea;
  ctx.fillRect(0, H * 0.62, W, H * 0.38);
  // brush strokes
  for (let i = 0; i < 420; i++) {
    const y = r() * H;
    const inSky = y < H * 0.62;
    ctx.fillStyle = inSky
      ? `rgba(${warm ? "250,224,190" : "236,236,230"},${0.05 + r() * 0.12})`
      : `rgba(${r() > 0.6 ? "220,226,226" : "20,32,44"},${0.05 + r() * 0.12})`;
    const w = 30 + r() * 160;
    ctx.fillRect(r() * W - w / 2, y, w, 2 + r() * 6);
  }
  ctx.fillStyle = "rgba(255,240,215,0.6)";
  ctx.fillRect(0, H * 0.62 - 2, W, 3);
  // a distant light on a breakwater
  ctx.fillStyle = "#f3eee4";
  ctx.fillRect(W * 0.72, H * 0.52, 7, H * 0.1);
  return toTexture(c, true, false);
}

/** An engraved chart of a river mouth (made up), for the desk wall. */
export function chartPrint() {
  const W = 512;
  const H = 640;
  const { c, ctx } = canvas(W, H);
  ctx.fillStyle = "#efe6d2";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#3b4048";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.lineWidth = 1;
  ctx.strokeRect(34, 34, W - 68, H - 68);
  // land masses
  ctx.fillStyle = "#d9cbae";
  ctx.beginPath();
  ctx.moveTo(34, 34);
  ctx.lineTo(220, 34);
  ctx.bezierCurveTo(230, 200, 180, 300, 210, 420);
  ctx.bezierCurveTo(160, 470, 90, 460, 34, 480);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(W - 34, 34);
  ctx.lineTo(300, 34);
  ctx.bezierCurveTo(290, 180, 330, 320, 300, 400);
  ctx.bezierCurveTo(360, 430, 420, 420, W - 34, 440);
  ctx.closePath();
  ctx.fill();
  // soundings: hatch lines for water
  ctx.strokeStyle = "rgba(59,64,72,0.35)";
  for (let y = 60; y < H - 40; y += 9) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(W - 40, y + 4);
    ctx.stroke();
  }
  ctx.fillStyle = "#3b4048";
  ctx.beginPath();
  ctx.arc(330, 520, 6, 0, Math.PI * 2);
  ctx.fill();
  return toTexture(c, true, false);
}

/* ---------------------------------------------------------------- text */

/** Text painted on a board (the façade sign, the door plate). */
export function lettering(
  text: string,
  opts: { font: string; w: number; h: number; bg: string; fg: string; size: number; tracking?: number; border?: string },
) {
  const { c, ctx } = canvas(opts.w, opts.h);
  ctx.fillStyle = opts.bg;
  ctx.fillRect(0, 0, opts.w, opts.h);
  if (opts.border) {
    ctx.strokeStyle = opts.border;
    ctx.lineWidth = Math.max(2, opts.h * 0.04);
    ctx.strokeRect(opts.h * 0.08, opts.h * 0.08, opts.w - opts.h * 0.16, opts.h - opts.h * 0.16);
  }
  ctx.fillStyle = opts.fg;
  ctx.font = `${opts.size}px ${opts.font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const tracking = opts.tracking ?? 0;
  if (tracking) {
    // manual letter-spacing (canvas letterSpacing is not everywhere yet)
    const chars = [...text];
    const widths = chars.map((ch) => ctx.measureText(ch).width + tracking * opts.size);
    const total = widths.reduce((s, w) => s + w, 0) - tracking * opts.size;
    let x = opts.w / 2 - total / 2;
    ctx.textAlign = "left";
    chars.forEach((ch, i) => {
      ctx.fillText(ch, x, opts.h / 2 + opts.size * 0.04);
      x += widths[i]!;
    });
  } else {
    ctx.fillText(text, opts.w / 2, opts.h / 2 + opts.size * 0.04);
  }
  return toTexture(c, true, false);
}

/**
 * A six-panel door, in greys (the material's colour tints it), with a
 * matching height map. Covers the whole leaf (box-face UVs are 0..1).
 */
export function doorTexture() {
  const W = 512;
  const H = 1024;
  const { c, ctx } = canvas(W, H);
  const { c: bc, ctx: b } = canvas(W, H);
  ctx.fillStyle = "#d9d9d9";
  ctx.fillRect(0, 0, W, H);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, W, H);
  const rows: [number, number][] = [
    [0.06, 0.2],
    [0.3, 0.6],
    [0.68, 0.94],
  ];
  for (const [t0, t1] of rows) {
    for (const col of [0, 1]) {
      const x = 46 + col * 222;
      const w = 196;
      const y = H * (1 - t1);
      const h = H * (t1 - t0);
      // the moulding: a dark groove, a light bevel, then the raised field
      ctx.fillStyle = "#9a9a9a";
      ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
      ctx.fillStyle = "#f2f2f2";
      ctx.fillRect(x, y, w, 10);
      ctx.fillRect(x, y, 10, h);
      ctx.fillStyle = "#a8a8a8";
      ctx.fillRect(x, y + h - 10, w, 10);
      ctx.fillRect(x + w - 10, y, 10, h);
      ctx.fillStyle = "#e0e0e0";
      ctx.fillRect(x + 16, y + 16, w - 32, h - 32);
      b.fillStyle = "#3c3c3c";
      b.fillRect(x - 6, y - 6, w + 12, h + 12);
      const g = b.createLinearGradient(x, y, x + 16, y + 16);
      g.addColorStop(0, "#606060");
      g.addColorStop(1, "#d0d0d0");
      b.fillStyle = g;
      b.fillRect(x, y, w, h);
      b.fillStyle = "#d4d4d4";
      b.fillRect(x + 16, y + 16, w - 32, h - 32);
    }
  }
  mottle(ctx, W, H, 91, 0.035);
  return { map: toTexture(c, true, false), bumpMap: toTexture(bc, false, false) };
}

/** A faint linen weave, as a bump map for bedding and curtains. */
export function weaveBump() {
  const S = 128;
  const { c, ctx } = canvas(S, S);
  const r = rng(77);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < S; i += 2) {
    ctx.fillStyle = `rgba(255,255,255,${0.12 + r() * 0.12})`;
    ctx.fillRect(0, i, S, 1);
    ctx.fillStyle = `rgba(0,0,0,${0.1 + r() * 0.1})`;
    ctx.fillRect(i, 0, 1, S);
  }
  return toTexture(c, false);
}
