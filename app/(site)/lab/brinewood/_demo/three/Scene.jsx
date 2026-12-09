"use client";

/**
 * The one WebGL context in the demo. A transparent canvas over the stage's
 * CSS studio sweep: the board, a contact shadow, and a studio environment
 * built from Lightformers (no HDRI files, nothing fetched). Postprocessing:
 * multisampled AA, a light bloom on the clear coat's highlights, ACES
 * filmic tone mapping (done here, see PremultipliedACES), a soft vignette.
 *
 * Frames render on demand: continuously only while something moves (the
 * idle sway, a morph, a camera move, the exploded view settling), and not
 * at all while the stage is off screen (`active`).
 *
 * Plain JSX on purpose; its types are in Scene.d.ts (see the note there).
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { BlendFunction, Effect } from "postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { C } from "../tokens";
import { BoardModel, PART_IDS } from "./board-model";
import { CameraRig } from "./rig";

/**
 * ACES filmic tone mapping and sRGB encoding for a transparent canvas.
 *
 * The canvas composites over the stage's CSS sweep, so its pixels are
 * premultiplied. Tone-mapping premultiplied colour darkens every partly
 * covered edge pixel (ACES's toe) and drew a dark fringe around the board.
 * This un-premultiplies, maps and encodes, then premultiplies again; the
 * canvas runs `linear` so nothing encodes twice. Same curve as three.js's
 * ACESFilmicToneMapping.
 */
const ACES_FRAGMENT = /* glsl */ `
uniform float exposure;
vec3 bwRRTAndODTFit(vec3 v) {
  vec3 a = v * (v + 0.0245786) - 0.000090537;
  vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
  return a / b;
}
vec3 bwACES(vec3 color) {
  const mat3 inMat = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
  const mat3 outMat = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
  color *= exposure / 0.6;
  color = outMat * bwRRTAndODTFit(inMat * color);
  return clamp(color, 0.0, 1.0);
}
vec3 bwSRGB(vec3 c) {
  return mix(pow(c, vec3(0.41666)) * 1.055 - vec3(0.055), c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308))));
}
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  float a = clamp(inputColor.a, 0.0, 1.0);
  vec3 c = a > 0.0005 ? inputColor.rgb / a : vec3(0.0);
  outputColor = vec4(bwSRGB(bwACES(c)) * a, a);
}
`;

class PremultipliedACES extends Effect {
  constructor(exposure = 1) {
    super("PremultipliedACES", ACES_FRAGMENT, {
      blendFunction: BlendFunction.SET,
      uniforms: new Map([["exposure", new THREE.Uniform(exposure)]]),
    });
  }
}

/** @param {import("./Scene").BoardSceneProps} props */
export default function BoardScene({ active, onLost, ...props }) {
  const [dpr] = useState(() => Math.min(1.75, Math.max(1, window.devicePixelRatio || 1)));
  return (
    <Canvas
      aria-hidden="true"
      linear
      frameloop={active ? "demand" : "never"}
      dpr={dpr}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance", stencil: false }}
      camera={{ fov: 30, near: 0.05, far: 40, position: [2.4, 1.6, 3.4] }}
      style={{ position: "absolute", inset: 0 }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onLost();
          },
          { once: true },
        );
      }}
    >
      <SceneContent {...props} />
    </Canvas>
  );
}

const ANCHOR = {
  deck: new THREE.Vector3(),
  rails: new THREE.Vector3(),
  frame: new THREE.Vector3(),
  bottom: new THREE.Vector3(),
  finbox: new THREE.Vector3(),
};

/** The board, cropped from the canvas onto the studio sweep, as a JPEG data URL. */
function capture(src, aspect) {
  const W = 480;
  const H = Math.round(W / aspect);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(W * 0.5, H * 0.42, 10, W * 0.5, H * 0.5, W * 0.72);
  g.addColorStop(0, C.stageCenter);
  g.addColorStop(1, C.stageEdge);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  let cw = src.width;
  let ch = src.height;
  if (cw / ch > aspect) cw = ch * aspect;
  else ch = cw / aspect;
  ctx.drawImage(src, (src.width - cw) / 2, (src.height - ch) / 2, cw, ch, 0, 0, W, H);
  return c.toDataURL("image/jpeg", 0.86);
}

function SceneContent({ build, preset, bridge, reduced, fontFamily, onReady }) {
  const [model] = useState(() => new BoardModel());
  const [rig] = useState(() => new CameraRig());
  const invalidate = useThree((s) => s.invalidate);
  const scene = useThree((s) => s.scene);
  const composer = useRef(null);
  const toneMap = useMemo(() => new PremultipliedACES(1.05), []);
  const shadow = useRef(null);
  const pendingSnap = useRef(null);
  const frames = useRef(0);
  const readyRef = useRef(onReady);
  const firstBuild = useRef(true);

  useEffect(() => {
    readyRef.current = onReady;
  }, [onReady]);

  // The board joins the scene imperatively (it is one three.js object graph).
  useEffect(() => {
    scene.add(model.root);
    return () => {
      scene.remove(model.root);
    };
  }, [scene, model]);

  // Hand the DOM side what it needs: the rig (drags), invalidate, snapshots.
  useEffect(() => {
    bridge.connect(rig, invalidate, () =>
      new Promise((resolve) => {
        pendingSnap.current = resolve;
        invalidate();
      }),
    );
    return () => bridge.disconnect();
  }, [bridge, rig, invalidate]);

  useEffect(() => {
    model.setBuild(build, reduced || firstBuild.current);
    firstBuild.current = false;
    invalidate();
  }, [model, build, reduced, invalidate]);

  useEffect(() => {
    if (!fontFamily) return;
    model.setEngraving(build.engraving, fontFamily);
    invalidate();
  }, [model, build.engraving, fontFamily, invalidate]);

  useEffect(() => {
    rig.setPreset(preset, model.shape, reduced);
    invalidate();
  }, [rig, model, preset, reduced, invalidate]);

  useEffect(() => () => model.dispose(), [model]);
  useEffect(() => () => toneMap.dispose(), [toneMap]);

  // Animate everything, then decide whether another frame is needed.
  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const swayOK = rig.presetId === "hero" && bridge.how < 0.01 && !reduced;
    const idle = performance.now() - bridge.lastInteract > 2500;
    const movingModel = model.tick({
      dt,
      time: state.clock.elapsedTime,
      explode: bridge.explode,
      sway: swayOK && idle ? 0.22 : 0,
      reduced,
    });
    const movingCam = rig.tick(state.camera, model.shape, dt, bridge.how, reduced, state.size.width < 560);

    // The contact shadow fades out as the board comes apart.
    const sh = shadow.current?.children[0];
    if (sh) sh.material.opacity = 0.62 * (1 - Math.min(1, bridge.how * 1.6));

    // Annotations follow their parts.
    if (bridge.how > 0.001) {
      model.anchors(ANCHOR);
      const { width, height } = state.size;
      const items = PART_IDS.map((id, index) => {
        const v = ANCHOR[id].project(state.camera);
        return {
          id,
          index,
          x: (v.x * 0.5 + 0.5) * width,
          y: (-v.y * 0.5 + 0.5) * height,
          reveal: model.partReveal(id) * Math.min(1, bridge.how * 1.4),
        };
      });
      bridge.layoutLabels(items, width, height);
    } else {
      bridge.hideLabels();
    }

    // The composer turns autoClear off for the whole renderer; the contact
    // shadow's own render target needs clearing before it draws (priority 0).
    state.gl.autoClear = true;

    if (swayOK || movingModel || movingCam || pendingSnap.current) state.invalidate();
  }, -1);

  // Thumbnails and the ready signal, after the composer has drawn the frame.
  useFrame((state) => {
    const resolve = pendingSnap.current;
    const comp = composer.current;
    if (resolve && comp) {
      pendingSnap.current = null;
      const yaw = model.yaw;
      model.setYaw(0);
      rig.snapshotPose(state.camera, model.shape, 1.6);
      comp.render(0);
      const url = capture(state.gl.domElement, 1.6);
      model.setYaw(yaw);
      rig.reapply(state.camera);
      comp.render(0);
      resolve(url);
    }
    if (frames.current < 3) {
      frames.current += 1;
      if (frames.current === 3) readyRef.current();
      else state.invalidate();
    }
  }, 2);

  return (
    <>
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#25221f"]} />
        {/* Overhead key: the deck's diffuse light. */}
        <Lightformer form="rect" intensity={1.8} color="#fff6ea" position={[0, 6, 0.5]} scale={[8, 4, 1]} />
        {/* The hero softbox, up and behind: what the clear coat mirrors from the hero camera. */}
        <Lightformer form="rect" intensity={2.1} color="#fffaf2" position={[-3.2, 4.4, -7]} scale={[13, 1.5, 1]} />
        <Lightformer form="rect" intensity={0.9} color="#fff3e2" position={[-3.2, 2.6, -7]} scale={[13, 0.5, 1]} />
        {/* Tall strips either side, for the rails. */}
        <Lightformer form="rect" intensity={3.4} position={[-7, 1.8, 2.6]} scale={[1.3, 7, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[6.5, 2.2, -2]} scale={[1.2, 7, 1]} />
        {/* A low front line that runs along the near rail. */}
        <Lightformer form="rect" intensity={1.3} position={[0, 0.7, 7]} scale={[14, 0.6, 1]} />
        <Lightformer form="circle" intensity={2.2} color="#ffcf99" position={[4.5, 5, -5]} scale={3} />
        <Lightformer form="rect" intensity={0.5} color="#cbbfae" position={[0, -4, 0]} scale={[12, 12, 1]} />
      </Environment>
      <ContactShadows
        ref={shadow}
        position={[0, -0.27, 0]}
        scale={[5.2, 2.6]}
        far={0.75}
        blur={2.4}
        opacity={0.62}
        resolution={512}
        color="#3a2c1f"
      />
      <EffectComposer ref={composer} multisampling={4}>
        <Bloom mipmapBlur intensity={0.3} luminanceThreshold={0.92} luminanceSmoothing={0.25} radius={0.62} />
        <primitive object={toneMap} dispose={null} />
        <Vignette offset={0.32} darkness={0.26} />
      </EffectComposer>
    </>
  );
}
