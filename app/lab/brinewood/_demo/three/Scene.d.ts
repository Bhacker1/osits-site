/**
 * Types for Scene.jsx.
 *
 * Why the scene is a .jsx file with this hand-written declaration: React
 * Three Fiber's types add every three.js class to the global
 * JSX.IntrinsicElements, which turns `as?: ElementType` props elsewhere on
 * the site (Container, Section, Frames, Typography) into `children: never`
 * errors. TypeScript resolves `./Scene` to this file and never loads R3F's
 * declarations; the bundler resolves it to Scene.jsx.
 */
import type { ComponentType } from "react";
import type { Build } from "../catalog";
import type { SceneBridge } from "./bridge";
import type { PresetId } from "./rig";

export type BoardSceneProps = {
  build: Build;
  preset: PresetId | null;
  bridge: SceneBridge;
  reduced: boolean;
  /** The demo serif's CSS family, for the engraving. Empty until it has loaded. */
  fontFamily: string;
  /** False while the stage is off screen or hidden: nothing is drawn. */
  active: boolean;
  /** After the first frames have been drawn. */
  onReady: () => void;
  /** The WebGL context was lost. */
  onLost: () => void;
};

declare const BoardScene: ComponentType<BoardSceneProps>;
export default BoardScene;
