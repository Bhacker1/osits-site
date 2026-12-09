/**
 * Every texture in the scene is drawn on a canvas at runtime: no image
 * files, no network. Height fields become normal maps with a Sobel pass.
 */
import * as THREE from "three";

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  return [c, ctx];
}

/** Deterministic noise so the textures look the same on every visit. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A tileable height field (0..1, size×size) → tangent-space normal map. */
function normalMapFromHeight(height: Float32Array, size: number, strength: number): THREE.CanvasTexture {
  const [c, ctx] = canvas(size, size);
  const img = ctx.createImageData(size, size);
  const at = (x: number, y: number) => height[((y + size) % size) * size + ((x + size) % size)]!;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx =
        at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1);
      const dy =
        at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1);
      let nx = -dx * strength;
      let ny = dy * strength;
      let nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l;
      ny /= l;
      nz /= l;
      const o = (y * size + x) * 4;
      img.data[o] = (nx * 0.5 + 0.5) * 255;
      img.data[o + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[o + 2] = (nz * 0.5 + 0.5) * 255;
      img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** EVA deck pad: a diamond groove pattern (tileable). */
export function makeGrooveNormal(): THREE.CanvasTexture {
  const size = 256;
  const h = new Float32Array(size * size);
  const n = 4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const c1 = (u + v) * n;
      const c2 = (u - v) * n;
      const d1 = Math.abs(c1 - Math.round(c1));
      const d2 = Math.abs(c2 - Math.round(c2));
      const d = Math.min(d1, d2);
      // Flat top, rounded groove ~12% of the cell wide.
      const g = Math.min(1, Math.max(0, (d - 0.035) / 0.07));
      h[y * size + x] = g * g * (3 - 2 * g);
    }
  }
  return normalMapFromHeight(h, size, 2.2);
}

/** Cork: granules in two tones for colour, and their relief for the normal map. */
export function makeCork(): { map: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const size = 256;
  const [c, ctx] = canvas(size, size);
  const rand = rng(41);
  ctx.fillStyle = "#a9794a";
  ctx.fillRect(0, 0, size, size);
  const h = new Float32Array(size * size).fill(0.5);
  const tones = ["#c3925c", "#94653a", "#d2a670", "#7f5530", "#b5844f", "#e0b987"];
  for (let i = 0; i < 2200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 3;
    const tone = tones[Math.floor(rand() * tones.length)]!;
    for (const [ox, oy] of [[0, 0], [size, 0], [-size, 0], [0, size], [0, -size]] as const) {
      ctx.beginPath();
      ctx.fillStyle = tone;
      ctx.globalAlpha = 0.55 + rand() * 0.4;
      ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const lift = rand() * 0.6 - 0.25;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        const px = (Math.floor(x) + dx + size) % size;
        const py = (Math.floor(y) + dy + size) % size;
        h[py * size + px] = 0.5 + lift;
      }
    }
  }
  ctx.globalAlpha = 1;
  // Fine grooves along the board, every 16 px (about 1 cm on the deck).
  ctx.fillStyle = "rgba(60, 38, 20, 0.35)";
  for (let y = 0; y < size; y += 16) {
    ctx.fillRect(0, y, size, 2);
    for (let x = 0; x < size; x++) {
      h[y * size + x] = 0.05;
      h[((y + 1) % size) * size + x] = 0.12;
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return { map, normal: normalMapFromHeight(h, size, 1.4) };
}

/** Carbon fibre: a 2×2 twill weave. */
export function makeCarbon(): THREE.CanvasTexture {
  const size = 256;
  const cell = 16;
  const [c, ctx] = canvas(size, size);
  ctx.fillStyle = "#0b0c0d";
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size / cell; y++) {
    for (let x = 0; x < size / cell; x++) {
      const warp = ((x + y) >> 1) % 2 === 0;
      const gx = x * cell;
      const gy = y * cell;
      const grad = warp
        ? ctx.createLinearGradient(gx, gy, gx + cell, gy)
        : ctx.createLinearGradient(gx, gy, gx, gy + cell);
      grad.addColorStop(0, "#15171a");
      grad.addColorStop(0.5, warp ? "#4a4f56" : "#3a3e44");
      grad.addColorStop(1, "#15171a");
      ctx.fillStyle = grad;
      ctx.fillRect(gx + 0.5, gy + 0.5, cell - 1, cell - 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * The engraving: text laser-burned into the deck. Red channel = the burn,
 * green = the scorch halo around it. Drawn with the demo's own serif.
 */
export class EngravingTexture {
  readonly texture: THREE.CanvasTexture;
  private readonly ctx: CanvasRenderingContext2D;
  static readonly W = 1024;
  static readonly H = 232;

  constructor() {
    const [c, ctx] = canvas(EngravingTexture.W, EngravingTexture.H);
    this.ctx = ctx;
    this.texture = new THREE.CanvasTexture(c);
    this.texture.colorSpace = THREE.NoColorSpace;
    this.texture.anisotropy = 8;
    this.texture.generateMipmaps = true;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;
  }

  draw(text: string, fontFamily: string) {
    const { ctx } = this;
    const { W, H } = EngravingTexture;
    ctx.globalCompositeOperation = "source-over";
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    if (text) {
      let size = 168;
      ctx.font = `400 ${size}px ${fontFamily}`;
      const measured = ctx.measureText(text).width;
      if (measured > W * 0.9) size = Math.floor((size * W * 0.9) / measured);
      ctx.font = `400 ${size}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.globalCompositeOperation = "lighter";
      // Halo: a soft scorch in green.
      ctx.shadowColor = "rgb(0,255,0)";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "rgb(0,150,0)";
      ctx.fillText(text, W / 2, H / 2 + size * 0.04);
      // The burn itself in red.
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgb(255,0,0)";
      ctx.fillText(text, W / 2, H / 2 + size * 0.04);
    }
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
  }
}
