/**
 * GLSL for the sky dome, the water and the lighthouse beam. The sky
 * function is shared, so the water reflects exactly the sky above it.
 * Output is linear HDR; the post-processing chain does bloom and tone
 * mapping.
 */
import * as THREE from "three";

export type SkyUniforms = {
  uSunDir: { value: THREE.Vector3 };
  uZenith: { value: THREE.Color };
  uHorizon: { value: THREE.Color };
  uGlow: { value: THREE.Color };
  uGlowStrength: { value: number };
  uAnti: { value: THREE.Color };
  uSunDisk: { value: THREE.Color };
  uStars: { value: number };
  uTime: { value: number };
  uCloudLit: { value: THREE.Color };
  uCloudShade: { value: THREE.Color };
  uSkyGain: { value: number };
};

export function createSkyUniforms(): SkyUniforms {
  return {
    uSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uZenith: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() },
    uGlowStrength: { value: 0 },
    uAnti: { value: new THREE.Color() },
    uSunDisk: { value: new THREE.Color() },
    uStars: { value: 0 },
    uTime: { value: 0 },
    uCloudLit: { value: new THREE.Color() },
    uCloudShade: { value: new THREE.Color() },
    uSkyGain: { value: 1 },
  };
}

export const NOISE_GLSL = /* glsl */ `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
vec3 hash33(vec3 p3) {
  p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yxx) * p3.zyx);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 5; i++) {
    s += a * vnoise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return s;
}
`;

export const SKY_GLSL = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uGlow;
uniform float uGlowStrength;
uniform vec3 uAnti;
uniform vec3 uSunDisk;
uniform float uStars;
uniform float uTime;
uniform vec3 uCloudLit;
uniform vec3 uCloudShade;
uniform float uSkyGain;

vec3 skyColor(vec3 dir, float detail) {
  float y = dir.y;
  float yc = max(y, 0.0);
  float hz = pow(max(1.0 - yc, 0.0), 5.0);
  vec3 col = mix(uZenith, uHorizon, hz);
  float mu = dot(dir, uSunDir);
  float mup = max(mu, 0.0);
  float band = pow(mup, 2.5) * pow(max(1.0 - yc, 0.0), 7.0);
  float halo = pow(mup, 10.0);
  float core = pow(mup, 700.0);
  col += uGlow * uGlowStrength * (band * 0.85 + halo * 0.16 + core * 0.55);
  float anti = pow(max(-mu, 0.0), 1.4) * exp(-abs(y - 0.07) * 16.0);
  col += uAnti * anti * 0.55;
  col *= uSkyGain;

  if (detail > 0.5 && y > 0.0) {
    vec2 cp = dir.xz / (y + 0.14) * 1.3 + vec2(uTime * 0.0035, uTime * 0.0012);
    float n = fbm(cp * 0.8);
    float streak = fbm(vec2(cp.x * 0.3 + 3.1, cp.y * 2.4));
    float c = smoothstep(0.56, 0.86, n * 0.55 + streak * 0.6) * smoothstep(0.0, 0.16, y) * (1.0 - smoothstep(0.55, 0.95, y));
    float lit = clamp(0.3 + 0.7 * pow(mup, 1.6) + 0.25 * max(1.0 - yc, 0.0), 0.0, 1.0);
    vec3 cloud = mix(uCloudShade, uCloudLit, lit) * uSkyGain;
    col = mix(col, cloud, c * 0.8);
  }

  float disk = smoothstep(0.99962, 0.99982, mu);
  col += uSunDisk * disk;

  if (detail > 0.5 && uStars > 0.001 && y > 0.02) {
    vec3 p = dir * 260.0;
    vec3 cell = floor(p);
    float h = hash13(cell);
    if (h > 0.972) {
      vec3 jitter = hash33(cell) - 0.5;
      float d = length(fract(p) - 0.5 - jitter * 0.6);
      float tw = 0.7 + 0.3 * sin(uTime * (1.5 + h * 3.0) + h * 80.0);
      float star = (1.0 - smoothstep(0.0, 0.16, d)) * (h - 0.972) * 36.0 * tw;
      col += vec3(0.9, 0.93, 1.0) * star * uStars * smoothstep(0.02, 0.2, y) * 3.5;
    }
  }

  if (y < 0.0) col = mix(uHorizon * uSkyGain, uHorizon * 0.3, clamp(-y * 5.0, 0.0, 1.0));
  return col;
}
`;

export const skyVertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww; // at the far plane
}
`;

export const skyFragment = /* glsl */ `
${NOISE_GLSL}
${SKY_GLSL}
uniform float uDetail;
varying vec3 vDir;
void main() {
  gl_FragColor = vec4(skyColor(normalize(vDir), uDetail), 1.0);
  #include <colorspace_fragment>
}
`;

export type WaterUniforms = {
  uWater: { value: THREE.Color };
  uSunColor: { value: THREE.Color };
  uSunVisible: { value: number };
  uLighthouse: { value: THREE.Vector3 };
  uBeamAngle: { value: number };
  uBeam: { value: number };
  uFog: { value: THREE.Color };
  uLampGlow: { value: number };
  uWaveTime: { value: number };
};

export const waterVertex = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const waterFragment = /* glsl */ `
${NOISE_GLSL}
${SKY_GLSL}
uniform vec3 uWater;
uniform vec3 uSunColor;
uniform float uSunVisible;
uniform vec3 uLighthouse;
uniform float uBeamAngle;
uniform float uBeam;
uniform vec3 uFog;
uniform float uWaveTime;
varying vec3 vWorld;

vec2 waveGrad(vec2 p, float t, float atten) {
  vec2 g = vec2(0.0);
  // directional swell + chop: sum of sines with analytic gradients
  vec2 dirs[6];
  dirs[0] = normalize(vec2(0.3, 1.0));
  dirs[1] = normalize(vec2(-0.6, 1.0));
  dirs[2] = normalize(vec2(1.0, 0.45));
  dirs[3] = normalize(vec2(-1.0, 0.2));
  dirs[4] = normalize(vec2(0.7, -0.5));
  dirs[5] = normalize(vec2(0.15, 0.9));
  float freqs[6];
  freqs[0] = 0.35; freqs[1] = 0.52; freqs[2] = 0.9; freqs[3] = 1.4; freqs[4] = 2.3; freqs[5] = 3.6;
  for (int i = 0; i < 6; i++) {
    float f = freqs[i];
    float amp = 0.11 / f;
    float k = dot(dirs[i], p) * f + t * sqrt(9.8 * f) * 0.55 + float(i) * 1.7;
    g += dirs[i] * cos(k) * amp * f;
  }
  // fine ripples from noise
  vec2 q = p * 0.9 + vec2(t * 0.12, -t * 0.08);
  float e = 0.35;
  float n0 = vnoise(q);
  g += vec2(vnoise(q + vec2(e, 0.0)) - n0, vnoise(q + vec2(0.0, e)) - n0) * 0.55;
  return g * atten;
}

void main() {
  vec3 toCam = cameraPosition - vWorld;
  float dist = length(toCam);
  vec3 V = toCam / dist;
  float atten = 1.0 / (1.0 + dist * 0.012);
  vec2 g = waveGrad(vWorld.xz, uWaveTime, atten);
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + 0.002;
  vec3 refl = skyColor(normalize(R), 1.0);
  float cosT = max(dot(V, N), 0.0);
  float fres = 0.02 + 0.98 * pow(clamp(1.0 - cosT, 0.0, 1.0), 5.0);
  vec3 col = mix(uWater, refl, clamp(fres, 0.0, 1.0));

  // the sun's path of glitter across the water
  float sd = max(dot(R, uSunDir), 0.0);
  col += uSunColor * uSunVisible * (pow(sd, 900.0) * 60.0 + pow(sd, 90.0) * 1.4 + pow(sd, 12.0) * 0.12);

  // the breakwater light sweeping the water after dark
  vec2 rel = vWorld.xz - uLighthouse.xz;
  float rl = length(rel);
  vec2 bdir = vec2(cos(uBeamAngle), sin(uBeamAngle));
  float along = dot(rel / max(rl, 0.001), bdir);
  float sweep = smoothstep(0.93, 0.995, along) * exp(-rl * 0.006) * smoothstep(4.0, 22.0, rl);
  float sweep2 = smoothstep(0.93, 0.995, -along) * exp(-rl * 0.006) * smoothstep(4.0, 22.0, rl);
  float sparkle = 0.5 + 0.5 * vnoise(vWorld.xz * 0.6 + uWaveTime);
  col += vec3(1.0, 0.86, 0.62) * (sweep + sweep2) * uBeam * (0.35 + sparkle * 0.9);

  // haze toward the horizon
  float haze = 1.0 - exp(-dist * 0.0011);
  col = mix(col, uFog, haze * 0.75);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

export const beamVertex = /* glsl */ `
varying float vAlong;
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vAlong = uv.y;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const beamFragment = /* glsl */ `
uniform float uBeam;
uniform vec3 uColor;
varying float vAlong;
varying vec3 vNormalW;
varying vec3 vWorld;
void main() {
  vec3 V = normalize(cameraPosition - vWorld);
  float facing = abs(dot(normalize(vNormalW), V));
  float soft = pow(clamp(facing, 0.0, 1.0), 2.2);
  // uv.y runs 1 at the lantern → 0 at the far end
  float fall = pow(clamp(vAlong, 0.0, 1.0), 2.4);
  float a = soft * fall * uBeam * 0.55;
  a = clamp(a, 0.0, 4.0);
  gl_FragColor = vec4(uColor * a, a);
  #include <colorspace_fragment>
}
`;

export const shaftVertex = /* glsl */ `
attribute float aAlong;
varying float vAlong;
varying vec3 vWorld;
void main() {
  vAlong = aAlong;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const shaftFragment = /* glsl */ `
${NOISE_GLSL}
uniform float uStrength;
uniform vec3 uColor;
uniform float uTime;
varying float vAlong;
varying vec3 vWorld;
void main() {
  float dust = 0.65 + 0.35 * vnoise(vWorld.xz * 3.0 + vWorld.y * 2.0 + uTime * 0.05);
  float a = uStrength * (1.0 - smoothstep(0.0, 1.0, vAlong)) * dust * 0.16;
  gl_FragColor = vec4(uColor * a, a);
  #include <colorspace_fragment>
}
`;
