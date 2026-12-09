/**
 * Materials. The wood is procedural: MeshPhysicalMaterial (clear coat on
 * top, so the studio's softboxes streak along the board) with its base
 * colour replaced by a grain shader that works from object-space position,
 * so it needs no UVs and survives every morph.
 *
 * The grain: strips (cedar) or book-matched veneer panels (the others),
 * each with its own tone, growth rings from a wandering pith (straight
 * grain to flat-sawn "cathedral" arches), long pores, glue seams. The deck
 * adds inlay stripes and the laser-burned engraving.
 *
 * Changing wood doesn't cut: two looks are live and a soft edge wipes the
 * new one along the board, tail to nose, like a coat going on.
 */
import * as THREE from "three";
import type { WoodLook } from "../catalog";

const GLSL_NOISE = /* glsl */ `
varying vec3 vBw;
uniform vec3 uLightA; uniform vec3 uDarkA; uniform vec4 uParamA; uniform vec4 uParamA2;
uniform vec3 uLightB; uniform vec3 uDarkB; uniform vec4 uParamB; uniform vec4 uParamB2;
uniform float uWipe; uniform float uHalfLen;
#ifdef BW_DECK
uniform float uInlay; uniform vec3 uInlayA; uniform vec3 uInlayB;
uniform sampler2D uEngrave; uniform vec4 uEngraveRect; uniform float uEngraveOn;
#endif
float bwHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float bwNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(bwHash(i), bwHash(i + vec2(1.0, 0.0)), u.x), mix(bwHash(i + vec2(0.0, 1.0)), bwHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float bwFbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * bwNoise(p); p = p * 2.07 + vec2(13.1, 7.7); a *= 0.5; }
  return s;
}
float bwLate = 0.0;
float bwBurn = 0.0;

// light, dark: colours. p = (rings/m, contrast, cathedral, strip width). q = (strip variance, book-matched, seed, -).
vec3 bwWood(vec3 P, vec3 light, vec3 dark, vec4 p, vec4 q) {
  #ifdef BW_ACROSS_Y
    float across = P.y * 1.6 + abs(P.z) * 0.15;
  #else
    float across = mix(P.z, abs(P.z), q.y);
  #endif
  float along = P.x;
  float sc = across / p.w;
  float sid = floor(sc);
  float sf = fract(sc);
  float r1 = bwHash(vec2(sid, q.z));
  float r2 = bwHash(vec2(sid + 17.0, q.z * 3.1));
  // Rings around a pith below the surface: far and level gives straight grain,
  // close and wandering gives cathedral arches.
  float dz = (sf - 0.5 + (r1 - 0.5) * 1.4) * p.w;
  float depth = mix(0.3, 0.012 + 0.03 * r2, p.z)
    + p.z * (0.1 * (bwFbm(vec2(along * 0.85 + r1 * 40.0, sid * 0.37)) - 0.5) + along * 0.014 * (r2 - 0.5));
  float radius = sqrt(dz * dz + depth * depth);
  float warp = (bwFbm(vec2(along * 0.6 + r2 * 31.0, across * 5.0)) - 0.5) * 0.012;
  float rings = (radius + warp) * p.x + r1 * 7.0;
  float g = fract(rings);
  float late = smoothstep(0.52, 0.92, g) * (1.0 - smoothstep(0.92, 1.0, g));
  late = mix(late, 0.3, clamp(fwidth(rings) * 1.5, 0.0, 1.0));
  bwLate = late;
  vec3 col = mix(light, dark, late * p.y);
  col *= 1.0 + (r1 - 0.5) * 2.0 * q.x;
  col *= 0.93 + 0.11 * bwNoise(vec2(along * 4.0, across * 520.0 + r2 * 9.0));
  col *= 0.95 + 0.1 * bwFbm(vec2(along * 0.4 + r1 * 5.0, across * 2.0));
  float seamW = fwidth(sc) * 1.2 + 0.0001;
  float seam = 1.0 - smoothstep(0.0, seamW, min(sf, 1.0 - sf));
  col *= 1.0 - seam * (0.1 + 0.45 * q.x);
  return col;
}
`;

const GLSL_APPLY = /* glsl */ `
#include <map_fragment>
{
  float wipeX = mix(-uHalfLen - 0.3, uHalfLen + 0.3, uWipe);
  float wipe = smoothstep(wipeX + 0.12, wipeX - 0.12, vBw.x);
  vec3 woodCol = bwWood(vBw, uLightA, uDarkA, uParamA, uParamA2);
  // A uniform branch (derivatives stay defined): only while a wipe runs.
  if (uWipe < 1.0) {
    float lateA = bwLate;
    vec3 old = bwWood(vBw, uLightB, uDarkB, uParamB, uParamB2);
    woodCol = mix(old, woodCol, wipe);
    bwLate = mix(bwLate, lateA, wipe);
  }
  #ifdef BW_DECK
    float az = abs(vBw.z);
    float px = fwidth(vBw.z) * 0.75 + 0.00005;
    float d = uInlay < 1.5 ? az : abs(az - 0.072);
    float hw = uInlay < 1.5 ? 0.0055 : 0.0042;
    float on = step(0.5, uInlay);
    float inl = on * (1.0 - smoothstep(hw - px, hw + px, d));
    float edge = on * (1.0 - smoothstep(0.0, px * 1.4 + 0.00035, abs(d - hw)));
    vec3 inCol = mix(uInlayB, uInlayA, wipe);
    inCol *= 0.86 + 0.24 * bwNoise(vec2(vBw.x * 3.0, vBw.z * 900.0));
    woodCol = mix(woodCol, inCol, inl);
    woodCol *= 1.0 - 0.4 * edge;
    vec2 euv = vec2((vBw.x - uEngraveRect.x) / uEngraveRect.z + 0.5, 0.5 - (vBw.z - uEngraveRect.y) / uEngraveRect.w);
    vec4 burn = texture2D(uEngrave, clamp(euv, 0.0, 1.0));
    float inside = uEngraveOn * step(0.0, euv.x) * step(euv.x, 1.0) * step(0.0, euv.y) * step(euv.y, 1.0);
    woodCol = mix(woodCol, woodCol * vec3(0.56, 0.43, 0.33), burn.g * 0.6 * inside);
    woodCol = mix(woodCol, vec3(0.045, 0.026, 0.015), burn.r * 0.94 * inside);
    bwBurn = burn.r * inside;
  #endif
  diffuseColor.rgb = woodCol;
}
`;

const LINEAR = new THREE.Color();

function look(l: WoodLook): { light: THREE.Color; dark: THREE.Color; p: THREE.Vector4; q: THREE.Vector4 } {
  return {
    light: new THREE.Color(l.light),
    dark: new THREE.Color(l.dark),
    p: new THREE.Vector4(l.rings, l.contrast, l.cathedral, l.strip),
    q: new THREE.Vector4(l.stripVar, l.book ? 1 : 0, l.seed, 0),
  };
}

/**
 * The live wood look shared by every wood material on the board, with the
 * wipe between the previous look (B) and the new one (A).
 */
export class WoodLookUniforms {
  readonly uniforms = {
    uLightA: { value: new THREE.Color() },
    uDarkA: { value: new THREE.Color() },
    uParamA: { value: new THREE.Vector4() },
    uParamA2: { value: new THREE.Vector4() },
    uLightB: { value: new THREE.Color() },
    uDarkB: { value: new THREE.Color() },
    uParamB: { value: new THREE.Vector4() },
    uParamB2: { value: new THREE.Vector4() },
    uWipe: { value: 1 },
    uHalfLen: { value: 1.6 },
    uInlay: { value: 0 },
    uInlayA: { value: new THREE.Color() },
    uInlayB: { value: new THREE.Color() },
    uEngrave: { value: null as THREE.Texture | null },
    uEngraveRect: { value: new THREE.Vector4(0, 0, 0.36, 0.085) },
    uEngraveOn: { value: 0 },
  };
  private key = "";

  /** Set the look; returns true when a wipe started. */
  set(next: WoodLook, inlay: WoodLook, instant: boolean): boolean {
    const key = `${next.light}${next.dark}${next.seed}`;
    if (key === this.key) return false;
    const u = this.uniforms;
    const first = this.key === "";
    this.key = key;
    // The current look becomes the old one, the new one wipes in.
    u.uLightB.value.copy(u.uLightA.value);
    u.uDarkB.value.copy(u.uDarkA.value);
    u.uParamB.value.copy(u.uParamA.value);
    u.uParamB2.value.copy(u.uParamA2.value);
    u.uInlayB.value.copy(u.uInlayA.value);
    const n = look(next);
    u.uLightA.value.copy(n.light);
    u.uDarkA.value.copy(n.dark);
    u.uParamA.value.copy(n.p);
    u.uParamA2.value.copy(n.q);
    // The inlay is the contrasting wood, slightly lifted so a thin stripe reads.
    u.uInlayA.value.copy(LINEAR.set(inlay.light).lerp(new THREE.Color(inlay.dark), 0.35));
    u.uWipe.value = first || instant ? 1 : 0;
    return !first && !instant;
  }

  /** Advances the wipe; true while it is still moving. */
  tick(dt: number): boolean {
    const u = this.uniforms.uWipe;
    if (u.value >= 1) return false;
    u.value = Math.min(1, u.value + dt / 0.9);
    return true;
  }
}

export type WoodKind = "deck" | "rail" | "bottom" | "fin";

export function createWoodMaterial(shared: WoodLookUniforms, kind: WoodKind): THREE.MeshPhysicalMaterial {
  const m = new THREE.MeshPhysicalMaterial({
    roughness: kind === "fin" ? 0.4 : 0.5,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: kind === "bottom" ? 0.08 : 0.035,
    specularIntensity: 0.35,
    side: THREE.DoubleSide,
  });
  m.defines = {
    ...(kind === "deck" ? { BW_DECK: "" } : {}),
    ...(kind === "rail" || kind === "fin" ? { BW_ACROSS_Y: "" } : {}),
  };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared.uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBw;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvBw = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${GLSL_NOISE}`)
      .replace("#include <map_fragment>", GLSL_APPLY)
      .replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + bwLate * 0.08 + bwBurn * 0.25, 0.0, 1.0);",
      )
      // Inside faces (seen in the exploded view) are raw wood: no clear coat.
      .replace(
        "#include <lights_physical_fragment>",
        "#include <lights_physical_fragment>\nif (!gl_FrontFacing) {\n  material.roughness = 0.82;\n  #ifdef USE_CLEARCOAT\n  material.clearcoat = 0.0;\n  #endif\n}",
      );
  };
  m.customProgramCacheKey = () => `bw-wood-${kind}`;
  return m;
}

export function createPaintMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: "#1F2E44",
    roughness: 0.36,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.035,
    side: THREE.DoubleSide,
  });
}
