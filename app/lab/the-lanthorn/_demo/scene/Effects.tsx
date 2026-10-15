"use client";
/* eslint-disable react-hooks/immutability -- three.js objects (materials,
   uniforms, lights, the shared per-frame state) are mutable by design and
   are changed in frame callbacks and effects, never during render. */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import { useFrame, useThree } from "./fiber";

/**
 * Bloom only on what is brighter than white (lamp shades, the lighthouse,
 * the sun and its glitter), filmic tone mapping, a soft vignette, in one
 * merged effect pass. MSAA in the composer does the anti-aliasing. Takes
 * over rendering (priority 1).
 */
export function Effects({ samples }: { samples: number }) {
  const { gl, scene, camera } = useThree();
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: samples });
    c.addPass(new RenderPass(scene, camera));
    const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, intensity: 0.75, radius: 0.72 });
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
    const vignette = new VignetteEffect({ offset: 0.32, darkness: 0.5 });
    c.addPass(new EffectPass(camera, bloom, tone, vignette));
    return c;
  }, [gl, scene, camera, samples]);

  useEffect(() => {
    const before = gl.toneMapping;
    gl.toneMapping = THREE.NoToneMapping;
    return () => {
      gl.toneMapping = before;
      composer.dispose();
    };
  }, [gl, composer]);

  const applied = useRef({ w: 0, h: 0 });
  const buffer = useMemo(() => new THREE.Vector2(), []);
  useFrame((_, delta) => {
    gl.getDrawingBufferSize(buffer);
    if (buffer.x !== applied.current.w || buffer.y !== applied.current.h) {
      applied.current = { w: buffer.x, h: buffer.y };
      const css = gl.getSize(new THREE.Vector2());
      composer.setSize(css.x, css.y, false);
    }
    composer.render(delta);
  }, 1);

  return null;
}
