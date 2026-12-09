"use client";
/* eslint-disable react-hooks/immutability -- three.js objects (materials,
   uniforms, lights, the shared per-frame state) are mutable by design and
   are changed in frame callbacks and effects, never during render. */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "./fiber";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { useDemo } from "../state";
import { clockSettled, clockValue } from "../time";
import { sunPosition } from "../solar";
import { computeLight } from "./atmosphere";
import { useScene } from "./context";
import { skyFragment, skyVertex, shaftFragment, shaftVertex } from "./shaders";
import { LIGHTHOUSE } from "./Landscape";
import type { Opening } from "./geo";

RectAreaLightUniformsLib.init();

const WARM_WHITE = new THREE.Color("#ffeedb");

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/**
 * Every frame: where is the sun (from the scene clock, see time.ts), and
 * what does that do to the sky, the sea, the lamps and the shadows. The
 * expensive parts (the environment map, the shadow map) only re-render
 * when the sun has actually moved.
 */
export function Lighting() {
  const shared = useScene();
  const { light, sky, water, mats, lamps, anim, shadowsDirty, reduced, tour } = shared;
  const { refs } = useDemo();
  const { gl, scene, invalidate } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const area = useRef<THREE.RectAreaLight>(null);
  const bounce = useRef<THREE.PointLight>(null);
  const state = useRef({ ms: Number.NaN, envAt: -1e9, envAlt: 999, outside: false, settledEnv: false });

  const env = useMemo(() => {
    const s = new THREE.Scene();
    const mat = new THREE.ShaderMaterial({
      vertexShader: skyVertex,
      fragmentShader: skyFragment,
      uniforms: { ...sky, uDetail: { value: 0 } },
      side: THREE.BackSide,
      depthWrite: false,
    });
    const geo = new THREE.SphereGeometry(10, 32, 16);
    s.add(new THREE.Mesh(geo, mat));
    return { scene: s, mat, geo };
  }, [sky]);
  const pmrem = useMemo(() => new THREE.PMREMGenerator(gl), [gl]);
  const envTarget = useRef<THREE.WebGLRenderTarget | null>(null);
  const fog = useMemo(() => new THREE.FogExp2("#9fb3c8", 0.00055), []);

  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    shadowsDirty.value = true;
    scene.fog = fog;
    water.uLighthouse.value.copy(LIGHTHOUSE);
    return () => {
      scene.fog = null;
      scene.environment = null;
      envTarget.current?.dispose();
      envTarget.current = null;
      pmrem.dispose();
      env.mat.dispose();
      env.geo.dispose();
    };
  }, [gl, scene, fog, pmrem, env, shadowsDirty, water]);

  useFrame((_, delta) => {
    const s = state.current;
    if (!reduced) anim.t += Math.min(delta, 0.1);
    sky.uTime.value = anim.t;
    water.uWaveTime.value = anim.t;

    const perf = performance.now();
    const clock = refs.clock.current;
    const ms = clockValue(clock, perf);
    const settled = clockSettled(clock, perf);
    if (!settled) invalidate();

    // The shadow frustum: tight around the room inside, wide for the façade.
    const outside = tour.p > 0.84;
    if (outside !== s.outside) {
      s.outside = outside;
      shadowsDirty.value = true;
    }
    const sl = sun.current;

    if (ms !== s.ms) {
      s.ms = ms;
      const pos = sunPosition(new Date(ms));
      computeLight(pos.altitude, pos.azimuth, light);

      sky.uSunDir.value.copy(light.sunDir);
      sky.uZenith.value.copy(light.zenith);
      sky.uHorizon.value.copy(light.horizon);
      sky.uGlow.value.copy(light.glow);
      sky.uGlowStrength.value = light.glowStrength;
      sky.uAnti.value.copy(light.anti);
      sky.uSunDisk.value.copy(light.sunColor).multiplyScalar(12 * smooth(-1.4, 0.4, light.altitude));
      sky.uStars.value = light.stars;
      sky.uCloudLit.value.copy(light.cloudLit);
      sky.uCloudShade.value.copy(light.cloudShade);
      sky.uSkyGain.value = light.skyGain;

      water.uWater.value.copy(light.water);
      water.uSunColor.value.copy(light.sunColor).multiplyScalar(Math.max(0.2, light.sunIntensity) * 0.5);
      water.uSunVisible.value = smooth(-1, 1.5, light.altitude);
      water.uFog.value.copy(light.horizon).multiplyScalar(light.skyGain * 0.92);

      fog.color.copy(light.horizon).multiplyScalar(light.skyGain * 0.9);

      if (hemi.current) {
        hemi.current.color.copy(light.hemiSky);
        hemi.current.groundColor.copy(light.hemiGround);
        hemi.current.intensity = light.hemiIntensity * 0.5;
      }
      if (area.current) {
        area.current.color.copy(light.horizon).lerp(light.zenith, 0.12).lerp(WARM_WHITE, 0.35);
        area.current.intensity = 1.0 + light.day * 4.2 + light.glowStrength * 0.8 * (1 - light.night);
        area.current.visible = light.night < 0.97;
      }
      if (bounce.current) {
        // sunlight bounced off the floor and walls: warm, soft, as strong as the sun outside
        bounce.current.color.copy(light.sunColor).lerp(WARM_WHITE, 0.5);
        bounce.current.intensity = light.sunIntensity * 0.95 + light.day * 0.6;
        bounce.current.visible = bounce.current.intensity > 0.02;
      }

      for (const l of lamps) {
        if (l.userData.kind === "hall") l.intensity = 0.7 + light.lamps * 1.3;
        else l.intensity = light.lamps * 3.4;
      }
      mats.shadeOn.emissiveIntensity = 0.04 + light.lamps * 2.4;
      mats.sconce.emissiveIntensity = 0.25 + light.lamps * 0.9;
      mats.windowGlow.color.setScalar(0.035 + light.lamps * 3.4);
      shadowsDirty.value = true;

      // The environment (reflections and sky fill) follows the sky, at most a few times a second.
      const altMoved = Math.abs(light.altitude - s.envAlt);
      if ((altMoved > 0.35 && perf - s.envAt > 140) || (settled && altMoved > 0.01)) {
        s.envAt = perf;
        s.envAlt = light.altitude;
        const next = pmrem.fromScene(env.scene, 0.02, 0.1, 50, { size: 128 });
        scene.environment = next.texture;
        scene.environmentIntensity = 0.55 + light.day * 0.6;
        envTarget.current?.dispose();
        envTarget.current = next;
      }
    }

    if (sl) {
      const d = light.sunDir;
      const target = outside ? new THREE.Vector3(0, -1, -2) : new THREE.Vector3(0, 1, -1.5);
      sl.target.position.copy(target);
      sl.position.copy(target).addScaledVector(d, 70);
      sl.target.updateMatrixWorld();
      const visible = light.altitude > -0.8;
      sl.visible = visible;
      sl.color.copy(light.sunColor);
      sl.intensity = light.sunIntensity * 1.15;
      const cam = sl.shadow.camera;
      const half = outside ? 34 : 9.5;
      if (cam.right !== half) {
        cam.left = -half;
        cam.right = half;
        cam.top = half;
        cam.bottom = -half;
        cam.updateProjectionMatrix();
      }
    }

    if (shadowsDirty.value) {
      gl.shadowMap.needsUpdate = true;
      shadowsDirty.value = false;
    }
  }, -1);

  return (
    <>
      <directionalLight
        ref={sun}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
        shadow-camera-near={1}
        shadow-camera-far={160}
        shadow-radius={3}
      />
      <hemisphereLight ref={hemi} />
      <pointLight ref={bounce} position={[0.4, 1.9, -0.4]} distance={9} decay={1.4} />
      <rectAreaLight
        ref={(l) => {
          area.current = l;
          if (l) l.lookAt(0.9, 1.0, 3);
        }}
        position={[0.9, 1.5, -2.6]}
        width={3.4}
        height={2.3}
      />
      <Shafts />
    </>
  );
}

/* ------------------------------------------------- the light shafts */

const MAX_VERTS = 6 * 8 * 5;

function corners(o: Opening, z: number): THREE.Vector3[] {
  if (o.kind === "round") {
    return Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return new THREE.Vector3(o.cx + Math.cos(a) * o.r, o.cy + Math.sin(a) * o.r, z);
    });
  }
  return [
    new THREE.Vector3(o.x0 + 0.05, o.y0 + 0.05, z),
    new THREE.Vector3(o.x1 - 0.05, o.y0 + 0.05, z),
    new THREE.Vector3(o.x1 - 0.05, o.y1 - 0.05, z),
    new THREE.Vector3(o.x0 + 0.05, o.y1 - 0.05, z),
  ];
}

/**
 * Sunlight made visible: each window's opening, extruded along the sun's
 * direction into the room until it meets the floor. Additive and soft;
 * strongest when the sun is low and in front of the house.
 */
function Shafts() {
  const { light, shaftSource, look, anim } = useScene();
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAX_VERTS * 3), 3));
    g.setAttribute("aAlong", new THREE.BufferAttribute(new Float32Array(MAX_VERTS), 1));
    g.setDrawRange(0, 0);
    return g;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: shaftVertex,
        fragmentShader: shaftFragment,
        uniforms: { uStrength: { value: 0 }, uColor: { value: new THREE.Color() }, uTime: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  const last = useRef({ x: 0, y: 0, z: 0, openings: null as Opening[] | null, ceiling: 0 });
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const d = light.sunDir;
    const front = smooth(0.02, 0.25, -d.z);
    const strength = smooth(0.3, 3.5, light.altitude) * (1 - 0.65 * smooth(18, 45, light.altitude)) * front;
    mat.uniforms.uStrength!.value = strength * 1.0;
    mat.uniforms.uColor!.value.copy(light.sunColor);
    mat.uniforms.uTime!.value = anim.t;
    if (meshRef.current) meshRef.current.visible = strength > 0.01;
    if (strength <= 0.01) return;
    const L = last.current;
    if (L.x === d.x && L.y === d.y && L.z === d.z && L.openings === shaftSource.openings && L.ceiling === look.ceiling) return;
    L.x = d.x;
    L.y = d.y;
    L.z = d.z;
    L.openings = shaftSource.openings;
    L.ceiling = look.ceiling;

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const along = geo.attributes.aAlong as THREE.BufferAttribute;
    let v = 0;
    const push = (p: THREE.Vector3, a: number) => {
      if (v >= MAX_VERTS) return;
      pos.setXYZ(v, p.x, p.y, p.z);
      along.setX(v, a);
      v++;
    };
    const dir = d.clone().negate();
    for (const o of shaftSource.openings) {
      // the round window is above the flat ceilings; only the Loft sees it
      if (o.kind === "round" && look.ceiling < 4) continue;
      const cs = corners(o, -2.6);
      const es = cs.map((c) => {
        const t = Math.min(dir.y < -0.01 ? c.y / -dir.y : 8, 8);
        return c.clone().addScaledVector(dir, t);
      });
      for (let i = 0; i < cs.length; i++) {
        const j = (i + 1) % cs.length;
        push(cs[i]!, 0);
        push(cs[j]!, 0);
        push(es[j]!, 1);
        push(cs[i]!, 0);
        push(es[j]!, 1);
        push(es[i]!, 1);
      }
    }
    geo.setDrawRange(0, v);
    pos.needsUpdate = true;
    along.needsUpdate = true;
    geo.computeBoundingSphere();
  });

  return <mesh ref={meshRef} geometry={geo} material={mat} renderOrder={6} frustumCulled={false} />;
}
