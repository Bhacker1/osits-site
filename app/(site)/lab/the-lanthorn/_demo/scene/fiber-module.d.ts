/**
 * Ambient types for React Three Fiber's ESM build, imported by path from
 * fiber.ts. A script file (no top-level imports), so this declares the
 * module rather than augmenting it. Why by path: see fiber-types.d.ts.
 */
declare module "@react-three/fiber/dist/react-three-fiber.esm.js" {
  import type * as THREE from "three";
  import type { CSSProperties, ComponentType, ReactNode } from "react";

  export type Size = { width: number; height: number; top: number; left: number };
  export type RootState = {
    gl: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    size: Size;
    clock: THREE.Clock;
    invalidate: (frames?: number) => void;
    setDpr: (dpr: number) => void;
  };
  export type CanvasProps = {
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
    shadows?: boolean | "basic" | "percentage" | "soft" | "variance";
    dpr?: number | [number, number];
    frameloop?: "always" | "demand" | "never";
    gl?: THREE.WebGLRendererParameters;
    camera?: { fov?: number; near?: number; far?: number; position?: [number, number, number] };
    flat?: boolean;
    linear?: boolean;
    onCreated?: (state: RootState) => void;
  };
  export const Canvas: ComponentType<CanvasProps>;
  export function useFrame(callback: (state: RootState, delta: number) => void, renderPriority?: number): null;
  export function useThree(): RootState;
}
