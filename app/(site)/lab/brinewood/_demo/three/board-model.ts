/**
 * The whole board as one imperative object: meshes, materials, the model
 * morph, the idle sway and the exploded view. React drives it through
 * method calls (setBuild, setEngraving, tick) from the scene component.
 */
import * as THREE from "three";
import { MODELS, WOODS, padById, railById, type Build, type WoodLook } from "../catalog";
import { copyShape, halfWidth, lerpShape, thickness, rocker, type ShapeParams } from "../shape";
import {
  BoardGeometry,
  PAD_THICK,
  PadGeometry,
  bottomPoint,
  buildFinGeometry,
  buildFrameGeometry,
  buildStadium,
  deckPoint,
} from "./board-geometry";
import { WoodLookUniforms, createPaintMaterial, createWoodMaterial } from "./materials";
import { EngravingTexture, makeCarbon, makeCork, makeGrooveNormal } from "./textures";

/** Laminated fin: thin plies of ash and walnut. */
const FIN_LOOK: WoodLook = {
  light: "#DCC59C",
  dark: "#5E3F27",
  strip: 0.0065,
  stripVar: 0.5,
  contrast: 0.25,
  cathedral: 0,
  rings: 300,
  book: false,
  seed: 19,
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export type PartId = "deck" | "rails" | "frame" | "bottom" | "finbox";
export const PART_IDS: PartId[] = ["deck", "rails", "frame", "bottom", "finbox"];

/** Exploded offsets: how far each part travels, and when (as a slice of 0..1). */
const EXPLODE: Record<PartId, { dy: number; from: number; to: number }> = {
  deck: { dy: 0.62, from: 0, to: 0.3 },
  rails: { dy: 0.34, from: 0.15, to: 0.48 },
  frame: { dy: 0, from: 0.3, to: 0.6 },
  bottom: { dy: -0.3, from: 0.45, to: 0.78 },
  finbox: { dy: -0.6, from: 0.62, to: 0.98 },
};

export type TickInput = { dt: number; time: number; explode: number; sway: number; reduced: boolean };

export class BoardModel {
  /** Yaw (sway) lives here; everything else hangs off it. */
  readonly root = new THREE.Group();
  readonly shape: ShapeParams;
  private from: ShapeParams;
  private to: ShapeParams;
  private morph = 1;
  private modelId: Build["model"] | null = null;

  private readonly geo = new BoardGeometry();
  private readonly pad = new PadGeometry();
  private readonly look = new WoodLookUniforms();
  private readonly finLook = new WoodLookUniforms();
  private readonly engraving = new EngravingTexture();
  private readonly groove = makeGrooveNormal();
  private readonly cork = makeCork();
  private readonly carbon = makeCarbon();

  private readonly mat = {
    deck: createWoodMaterial(this.look, "deck"),
    railWood: createWoodMaterial(this.look, "rail"),
    bottom: createWoodMaterial(this.look, "bottom"),
    finWood: createWoodMaterial(this.finLook, "fin"),
    paint: createPaintMaterial(),
    eva: new THREE.MeshStandardMaterial({ color: "#CDBA98", roughness: 0.9, normalMap: null }),
    cork: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95 }),
    carbon: new THREE.MeshPhysicalMaterial({ roughness: 0.42, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }),
    ply: new THREE.MeshStandardMaterial({ color: "#D9C39C", roughness: 0.78 }),
    steel: new THREE.MeshStandardMaterial({ color: "#C9CCCE", metalness: 1, roughness: 0.22 }),
    rubber: new THREE.MeshStandardMaterial({ color: "#1C1D1E", roughness: 0.62 }),
    brass: new THREE.MeshStandardMaterial({ color: "#B6904F", metalness: 1, roughness: 0.3 }),
    finBox: new THREE.MeshStandardMaterial({ color: "#2A2725", roughness: 0.55 }),
  };

  private readonly g = {
    deck: new THREE.Group(),
    rails: new THREE.Group(),
    frame: new THREE.Group(),
    bottom: new THREE.Group(),
    finbox: new THREE.Group(),
  };
  private readonly railMesh: THREE.Mesh;
  private readonly padMesh: THREE.Mesh;
  private readonly frameMesh: THREE.Mesh;
  private frameKey = "";
  private readonly fin = {
    big: buildFinGeometry(0.229),
    mid: buildFinGeometry(0.2),
    small: buildFinGeometry(0.115),
  };
  private readonly centreFin: THREE.Mesh;
  private readonly sideFins: [THREE.Mesh, THREE.Mesh];
  private readonly finBoxes: THREE.Mesh[];
  private readonly hardware: {
    bezel: THREE.Mesh;
    recess: THREE.Mesh;
    vent: THREE.Mesh;
    ventCore: THREE.Mesh;
    leash: THREE.Mesh;
    leashCore: THREE.Mesh;
    leashBar: THREE.Mesh;
  };
  private readonly smallGeos: THREE.BufferGeometry[] = [];

  private explode = 0;
  private swayAmp = 0;
  private padTarget = new THREE.Color("#CDBA98");
  private readonly v = new THREE.Vector3();
  private readonly w = new THREE.Vector3();

  constructor() {
    this.shape = copyShape(MODELS.cruiser.shape);
    this.from = copyShape(this.shape);
    this.to = copyShape(this.shape);

    this.groove.repeat.set(1, 1);
    this.mat.eva.normalMap = this.groove;
    this.mat.eva.normalScale.set(1.6, 1.6);
    this.cork.map.repeat.set(0.6, 0.6);
    this.cork.normal.repeat.set(0.6, 0.6);
    this.mat.cork.map = this.cork.map;
    this.mat.cork.normalMap = this.cork.normal;
    this.mat.cork.normalScale.set(0.9, 0.9);
    this.carbon.repeat.set(14, 14);
    this.mat.carbon.map = this.carbon;
    this.look.uniforms.uEngrave.value = this.engraving.texture;
    this.finLook.set(FIN_LOOK, FIN_LOOK, true);

    const mesh = (geo: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D) => {
      const x = new THREE.Mesh(geo, m);
      x.frustumCulled = false;
      parent.add(x);
      return x;
    };

    mesh(this.geo.deck, this.mat.deck, this.g.deck);
    this.railMesh = mesh(this.geo.rails, this.mat.railWood, this.g.rails);
    mesh(this.geo.bottom, this.mat.bottom, this.g.bottom);
    this.padMesh = mesh(this.pad.geometry, this.mat.eva, this.g.deck);
    this.frameMesh = mesh(new THREE.BufferGeometry(), this.mat.ply, this.g.frame);
    this.g.frame.visible = false;

    const keep = (geo: THREE.BufferGeometry) => {
      this.smallGeos.push(geo);
      return geo;
    };
    this.hardware = {
      bezel: mesh(keep(buildStadium(0.205, 0.066, 0.0032, 0.0095)), this.mat.steel, this.g.deck),
      recess: mesh(keep(buildStadium(0.19, 0.05, 0.0012)), this.mat.rubber, this.g.deck),
      vent: mesh(keep(new THREE.CylinderGeometry(0.0115, 0.0115, 0.003, 28)), this.mat.brass, this.g.deck),
      ventCore: mesh(keep(new THREE.CylinderGeometry(0.0045, 0.0045, 0.0034, 20)), this.mat.rubber, this.g.deck),
      leash: mesh(keep(new THREE.CylinderGeometry(0.017, 0.017, 0.0026, 32)), this.mat.steel, this.g.deck),
      leashCore: mesh(keep(new THREE.CylinderGeometry(0.0115, 0.0115, 0.003, 28)), this.mat.rubber, this.g.deck),
      leashBar: mesh(keep(new THREE.BoxGeometry(0.004, 0.0042, 0.024)), this.mat.steel, this.g.deck),
    };

    this.centreFin = mesh(this.fin.big, this.mat.finWood, this.g.finbox);
    this.sideFins = [mesh(this.fin.small, this.mat.finWood, this.g.finbox), mesh(this.fin.small, this.mat.finWood, this.g.finbox)];
    const boxGeo = keep(new THREE.BoxGeometry(0.26, 0.026, 0.034));
    const plugGeo = keep(new THREE.BoxGeometry(0.11, 0.02, 0.022));
    this.finBoxes = [mesh(boxGeo, this.mat.finBox, this.g.finbox), mesh(plugGeo, this.mat.finBox, this.g.finbox), mesh(plugGeo, this.mat.finBox, this.g.finbox)];

    for (const part of PART_IDS) this.root.add(this.g[part]);
    this.applyShape();
  }

  /* ----------------------------------------------------------- inputs */

  setBuild(b: Build, instant: boolean) {
    if (b.model !== this.modelId) {
      const target = MODELS[b.model].shape;
      if (this.modelId === null || instant) {
        Object.assign(this.shape, target);
        this.morph = 1;
        this.applyShape();
      } else {
        this.from = copyShape(this.shape);
        this.to = copyShape(target);
        this.morph = 0;
      }
      this.modelId = b.model;
    }
    const wood = WOODS[b.wood];
    this.look.set(wood.look, WOODS[wood.inlay].look, instant);
    this.look.uniforms.uInlay.value = b.inlay;

    const rail = railById(b.rail);
    if (rail.color) {
      this.mat.paint.color.set(rail.color);
      this.railMesh.material = this.mat.paint;
    } else {
      this.railMesh.material = this.mat.railWood;
    }

    const pad = padById(b.pad);
    if (pad.material === "cork") {
      this.padMesh.material = this.mat.cork;
    } else {
      this.padTarget.set(pad.color);
      if (this.padMesh.material !== this.mat.eva || instant) this.mat.eva.color.copy(this.padTarget);
      this.padMesh.material = this.mat.eva;
    }

    const finMat = b.finMat === "carbon" ? this.mat.carbon : this.mat.finWood;
    const thruster = b.fins === "thruster";
    this.centreFin.geometry = thruster ? this.fin.mid : this.fin.big;
    this.centreFin.material = finMat;
    for (const f of this.sideFins) {
      f.visible = thruster;
      f.material = finMat;
    }
    this.finBoxes[1]!.visible = thruster;
    this.finBoxes[2]!.visible = thruster;
  }

  setEngraving(text: string, fontFamily: string) {
    this.engraving.draw(text, fontFamily);
    this.look.uniforms.uEngraveOn.value = text ? 1 : 0;
  }

  /* ------------------------------------------------------------ frame */

  /** Advance animations; returns true while anything is still moving. */
  tick({ dt, time, explode, sway, reduced }: TickInput): boolean {
    let moving = false;

    if (this.morph < 1) {
      this.morph = reduced ? 1 : Math.min(1, this.morph + dt / 0.55);
      lerpShape(this.from, this.to, easeInOut(this.morph), this.shape);
      this.applyShape();
      moving = true;
    }

    if (this.look.tick(reduced ? 10 : dt)) moving = true;

    if (this.padMesh.material === this.mat.eva && !this.mat.eva.color.equals(this.padTarget)) {
      this.mat.eva.color.lerp(this.padTarget, reduced ? 1 : 1 - Math.exp(-dt * 12));
      if (Math.abs(this.mat.eva.color.r - this.padTarget.r) + Math.abs(this.mat.eva.color.g - this.padTarget.g) < 0.002) {
        this.mat.eva.color.copy(this.padTarget);
      }
      moving = true;
    }

    const e0 = this.explode;
    this.explode = reduced ? explode : e0 + (explode - e0) * (1 - Math.exp(-dt * 7));
    if (Math.abs(this.explode - explode) < 0.0005) this.explode = explode;
    if (this.explode !== e0) {
      this.applyExplode();
      moving = true;
    }

    const targetAmp = reduced ? 0 : sway;
    const a0 = this.swayAmp;
    this.swayAmp = a0 + (targetAmp - a0) * (1 - Math.exp(-dt * 1.6));
    if (Math.abs(this.swayAmp - targetAmp) < 0.0005) this.swayAmp = targetAmp;
    const yaw = this.swayAmp * Math.sin((time * Math.PI * 2) / 15);
    if (this.swayAmp !== 0 || this.root.rotation.y !== 0) {
      this.root.rotation.y = yaw;
      moving = moving || this.swayAmp !== 0;
    }
    return moving;
  }

  /** Temporarily face the board square to the camera (thumbnails). */
  setYaw(yaw: number) {
    this.root.rotation.y = yaw;
    this.root.updateMatrixWorld();
  }

  get yaw() {
    return this.root.rotation.y;
  }

  get explodeAmount() {
    return this.explode;
  }

  /** Where each part's annotation points, in world space. */
  anchors(out: Record<PartId, THREE.Vector3>) {
    const p = this.shape;
    const at = (u: number) => (u - 0.5) * p.L;
    deckPoint(p, 0.7, 0.5, 0.002, out.deck).add(this.g.deck.position);
    const ur = 0.72;
    out.rails.set(at(ur), rocker(p, ur) + thickness(p, ur) * 0.5, halfWidth(p, ur)).add(this.g.rails.position);
    const uf = 0.66;
    out.frame.set(at(uf), rocker(p, uf) + thickness(p, uf) * 0.85, halfWidth(p, uf) * 0.3).add(this.g.frame.position);
    const ub = 0.74;
    out.bottom.set(at(ub), rocker(p, ub) + 0.004, halfWidth(p, ub) * 0.5).add(this.g.bottom.position);
    out.finbox.set(at(p.finU) - 0.02, rocker(p, p.finU) - 0.14, 0.004).add(this.g.finbox.position);
    this.root.updateMatrixWorld();
    for (const id of PART_IDS) out[id].applyMatrix4(this.root.matrixWorld);
  }

  /** How visible each part's label should be (0..1) for the current explode amount. */
  partReveal(id: PartId): number {
    const s = EXPLODE[id];
    return smooth(s.from + (s.to - s.from) * 0.35, s.to, this.explode);
  }

  /* --------------------------------------------------------- internals */

  private applyShape() {
    const p = this.shape;
    this.geo.update(p);
    this.pad.update(p);
    const u = this.look.uniforms;
    u.uHalfLen.value = p.L / 2;
    u.uEngraveRect.value.set((p.engraveU - 0.5) * p.L, 0, 0.36, 0.085);

    const hw = this.hardware;
    const place = (m: THREE.Mesh, uu: number, lift: number) => {
      deckPoint(p, uu, 0, lift, this.v);
      m.position.copy(this.v);
      const ya = deckPoint(p, uu - 0.01, 0, 0, this.w).y;
      const yb = deckPoint(p, uu + 0.01, 0, 0, this.w).y;
      m.rotation.set(0, 0, Math.atan2(yb - ya, 0.02 * p.L));
    };
    place(hw.bezel, p.handleU, PAD_THICK - 0.0008);
    place(hw.recess, p.handleU, PAD_THICK - 0.0012);
    place(hw.vent, p.padU1 + 0.03, 0.0008);
    place(hw.ventCore, p.padU1 + 0.03, 0.001);
    place(hw.leash, p.leashU, 0.0006);
    place(hw.leashCore, p.leashU, 0.001);
    place(hw.leashBar, p.leashU, 0.0034);

    const phi = bottomPoint(p, p.finU, this.v);
    this.centreFin.position.copy(this.v);
    this.centreFin.rotation.set(0, 0, phi);
    this.finBoxes[0]!.position.set(this.v.x, this.v.y + 0.008, 0);
    this.finBoxes[0]!.rotation.set(0, 0, phi);
    const sphi = bottomPoint(p, p.sideFinU, this.v);
    const sz = Math.max(0.05, halfWidth(p, p.sideFinU) - 0.065);
    this.sideFins.forEach((f, i) => {
      const side = i === 0 ? 1 : -1;
      f.position.set(this.v.x, this.v.y + 0.002, side * sz);
      f.rotation.set(-side * 0.12, side * 0.05, sphi, "ZYX");
      const box = this.finBoxes[i + 1]!;
      box.position.set(this.v.x - 0.005, this.v.y + 0.007, side * sz);
      box.rotation.set(0, side * 0.05, sphi, "ZYX");
    });

    if (this.g.frame.visible) this.ensureFrame();
  }

  private ensureFrame() {
    const key = `${this.modelId}:${this.morph >= 1}`;
    if (key === this.frameKey) return;
    this.frameKey = key;
    this.frameMesh.geometry.dispose();
    this.frameMesh.geometry = buildFrameGeometry(this.shape);
  }

  private applyExplode() {
    const e = this.explode;
    for (const id of PART_IDS) {
      const s = EXPLODE[id];
      this.g[id].position.y = s.dy * smooth(s.from, s.to, e);
    }
    const showFrame = e > 0.12;
    if (showFrame && !this.g.frame.visible) {
      this.g.frame.visible = true;
      this.ensureFrame();
    } else if (!showFrame) {
      this.g.frame.visible = false;
    }
  }

  dispose() {
    this.geo.dispose();
    this.pad.dispose();
    this.engraving.dispose();
    this.groove.dispose();
    this.cork.map.dispose();
    this.cork.normal.dispose();
    this.carbon.dispose();
    this.frameMesh.geometry.dispose();
    for (const g of Object.values(this.fin)) g.dispose();
    for (const g of this.smallGeos) g.dispose();
    for (const m of Object.values(this.mat)) m.dispose();
  }
}
