/**
 * JSX types for the React Three Fiber elements this scene uses.
 *
 * Why not @react-three/fiber's own typings: they add every export of
 * three.js to React's JSX namespace, project-wide. With three r186, about
 * 235 of those exports are functions or constants and come out as
 * `never`-typed elements, which breaks `React.ElementType` (components/ui's
 * polymorphic `as` props) in the whole site's typecheck. So fiber.ts
 * imports R3F's ESM build by path (typed in fiber-module.d.ts), and only
 * these elements are declared, permissively.
 */
import type { ReactNode, Ref } from "react";

type ThreeProps = {
  children?: ReactNode;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- refs to three objects of any kind
  ref?: Ref<any>;
  [prop: string]: unknown;
};

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      group: ThreeProps;
      mesh: ThreeProps;
      instancedMesh: ThreeProps;
      points: ThreeProps;
      planeGeometry: ThreeProps;
      boxGeometry: ThreeProps;
      sphereGeometry: ThreeProps;
      cylinderGeometry: ThreeProps;
      coneGeometry: ThreeProps;
      torusGeometry: ThreeProps;
      icosahedronGeometry: ThreeProps;
      dodecahedronGeometry: ThreeProps;
      capsuleGeometry: ThreeProps;
      meshBasicMaterial: ThreeProps;
      pointLight: ThreeProps;
      directionalLight: ThreeProps;
      hemisphereLight: ThreeProps;
      rectAreaLight: ThreeProps;
    }
  }
}

export {};
