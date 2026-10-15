/**
 * The camera: an orbit around a framing box, with damping.
 *
 * A pose is an angle (theta: around the board, from the +z side toward the
 * nose; phi: down from straight overhead) plus a box to keep in frame. The
 * distance is solved every frame so the box fits the view at any aspect
 * ratio, so presets, drags, model morphs and resizes all frame themselves.
 * No wheel zoom: the frame scrolls.
 */
import * as THREE from "three";
import { deckY, type ShapeParams } from "../shape";

export type PresetId = "hero" | "deck" | "profile" | "tail";

type Pose = {
  theta: number;
  phi: number;
  c: THREE.Vector3;
  h: THREE.Vector3;
  margin: number;
  /** The board sways in hero; leave room for it. */
  yawAllow: number;
};

const newPose = (): Pose => ({ theta: 0, phi: 1, c: new THREE.Vector3(), h: new THREE.Vector3(1, 1, 1), margin: 0.9, yawAllow: 0 });

export const PHI_MIN = 0.06;
export const PHI_MAX = 1.5;

export function poseFor(id: PresetId | "how" | "snapshot", p: ShapeParams, out: Pose, compact = false): Pose {
  const lift = p.T * 0.5 + p.rockN * 0.4;
  switch (id) {
    case "hero":
    case "snapshot":
      out.theta = 0.6;
      out.phi = 1.08;
      out.c.set(0, lift * 0.85, 0);
      out.h.set(p.L / 2, lift + 0.02, p.W / 2);
      out.margin = id === "snapshot" ? 1.02 : 0.98;
      out.yawAllow = id === "snapshot" ? 0 : 0.22;
      break;
    case "deck":
      out.theta = 0;
      out.phi = PHI_MIN;
      out.c.set(0, p.T * 0.8, 0);
      out.h.set(p.L / 2, 0.02, p.W / 2);
      out.margin = 0.9;
      out.yawAllow = 0;
      break;
    case "profile":
      out.theta = 0;
      out.phi = Math.PI / 2 - 0.03;
      out.c.set(0, (p.T + p.rockN - 0.24) / 2, 0);
      out.h.set(p.L / 2, (p.T + p.rockN + 0.24) / 2, 0.05);
      out.margin = 0.9;
      out.yawAllow = 0;
      break;
    case "tail": {
      // The tail end through the engraving, with the leash plug.
      out.theta = 0.3;
      out.phi = 0.66;
      out.c.set((p.engraveU - 0.5) * p.L - 0.02, deckY(p, p.engraveU), 0);
      out.h.set(0.36, 0.03, 0.2);
      out.margin = 0.9;
      out.yawAllow = 0;
      break;
    }
    case "how":
      out.theta = 0.82;
      out.phi = 1.12;
      // Off-centre: the board sits left, the labels get the right-hand side.
      // A small stage labels one part at a time along its bottom instead.
      out.c.set(compact ? 0.05 : 0.62, compact ? -0.16 : -0.06, 0);
      out.h.set(p.L / 2, compact ? 0.92 : 0.82, p.W / 2);
      out.margin = compact ? 0.98 : 0.9;
      out.yawAllow = 0;
      break;
  }
  return out;
}

const RIGHT = new THREE.Vector3();
const UP = new THREE.Vector3();
const DIR = new THREE.Vector3();
const CORNER = new THREE.Vector3();

function basis(theta: number, phi: number) {
  const sp = Math.sin(phi);
  DIR.set(sp * Math.sin(theta), Math.cos(phi), sp * Math.cos(theta));
  RIGHT.set(Math.cos(theta), 0, -Math.sin(theta));
  UP.crossVectors(DIR, RIGHT);
}

/** Distance from the box centre at which the box fits the view. */
function fitDistance(pose: Pose, tanV: number, tanH: number): number {
  basis(pose.theta, pose.phi);
  let d = 0;
  const yaws = pose.yawAllow > 0 ? [-pose.yawAllow, 0, pose.yawAllow] : [0];
  for (const yaw of yaws) {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    for (let i = 0; i < 8; i++) {
      const x = i & 1 ? pose.h.x : -pose.h.x;
      const y = i & 2 ? pose.h.y : -pose.h.y;
      const z = i & 4 ? pose.h.z : -pose.h.z;
      CORNER.set(x * cy + z * sy, y, -x * sy + z * cy);
      const xc = CORNER.dot(RIGHT);
      const yc = CORNER.dot(UP);
      const zc = CORNER.dot(DIR);
      d = Math.max(d, zc + Math.abs(xc) / (tanH * pose.margin), zc + Math.abs(yc) / (tanV * pose.margin));
    }
  }
  return d;
}

const TAU = Math.PI * 2;
const nearestAngle = (target: number, from: number) => target + TAU * Math.round((from - target) / TAU);
const lerpAngle = (a: number, b: number, t: number) => a + (nearestAngle(b, a) - a) * t;

export class CameraRig {
  private readonly cur = newPose();
  private readonly goal = newPose();
  private readonly how = newPose();
  private readonly out = newPose();
  private preset: PresetId | null = "hero";
  private started = false;
  /** 0..1: the opening move, from a lower, wider angle into the hero view. */
  private intro = 1;
  private readonly from = newPose();
  private dragging = false;
  private velT = 0;
  private velP = 0;

  /** Pick a preset (or null when the visitor has orbited away from one). */
  setPreset(id: PresetId | null, shape: ShapeParams, instant: boolean) {
    this.preset = id;
    if (!id) return;
    const pose = poseFor(id, shape, newPose());
    this.goal.theta = nearestAngle(pose.theta, this.cur.theta);
    this.goal.phi = pose.phi;
    this.velT = this.velP = 0;
    if (instant) this.snap();
  }

  get presetId() {
    return this.preset;
  }

  dragStart() {
    this.dragging = true;
    this.velT = this.velP = 0;
  }

  /** Pointer movement in CSS pixels, and the milliseconds it took. */
  drag(dx: number, dy: number, ms: number) {
    const dt = -dx * 0.0065;
    const dp = -dy * 0.005;
    this.goal.theta += dt;
    this.goal.phi = Math.min(PHI_MAX, Math.max(PHI_MIN, this.goal.phi + dp));
    const s = Math.max(8, ms) / 1000;
    this.velT = this.velT * 0.4 + (dt / s) * 0.6;
    this.velP = this.velP * 0.4 + (dp / s) * 0.6;
  }

  dragEnd(fling: boolean) {
    this.dragging = false;
    if (!fling) this.velT = this.velP = 0;
    this.velT = Math.max(-4, Math.min(4, this.velT));
    this.velP = Math.max(-2, Math.min(2, this.velP));
  }

  /** Keyboard: turn by a step. */
  nudge(dTheta: number, dPhi: number, instant: boolean) {
    this.goal.theta += dTheta;
    this.goal.phi = Math.min(PHI_MAX, Math.max(PHI_MIN, this.goal.phi + dPhi));
    if (instant) this.snap();
  }

  private snap() {
    this.cur.theta = this.goal.theta;
    this.cur.phi = this.goal.phi;
    this.cur.c.copy(this.goal.c);
    this.cur.h.copy(this.goal.h);
    this.cur.margin = this.goal.margin;
    this.cur.yawAllow = this.goal.yawAllow;
  }

  /**
   * Move the camera one frame. `how` (0..1) blends toward the exploded-view
   * pose. Returns true while the camera is still settling.
   */
  tick(camera: THREE.PerspectiveCamera, shape: ShapeParams, dt: number, how: number, reduced: boolean, compact = false): boolean {
    // The framing box always follows the shape (it may be morphing).
    const box = poseFor(this.preset ?? "hero", shape, newPose());
    this.goal.c.copy(box.c);
    this.goal.h.copy(box.h);
    this.goal.margin = box.margin;
    this.goal.yawAllow = box.yawAllow;

    let moving = false;
    if (!this.dragging && (Math.abs(this.velT) > 0.01 || Math.abs(this.velP) > 0.01)) {
      const decay = Math.exp(-dt * 4.5);
      this.goal.theta += this.velT * dt;
      this.goal.phi = Math.min(PHI_MAX, Math.max(PHI_MIN, this.goal.phi + this.velP * dt));
      this.velT *= decay;
      this.velP *= decay;
      moving = true;
    }

    if (!this.started || reduced) {
      this.snap();
      if (!this.started && !reduced) {
        this.intro = 0;
        this.from.theta = this.cur.theta - 1.15;
        this.from.phi = Math.min(PHI_MAX, this.cur.phi + 0.32);
        this.from.c.copy(this.cur.c);
        this.from.h.copy(this.cur.h).multiplyScalar(1.5);
        this.from.margin = this.cur.margin;
        this.from.yawAllow = 0;
      }
      if (reduced) this.intro = 1;
      this.started = true;
    } else {
      const k = 1 - Math.exp(-dt * 5.5);
      const c = this.cur;
      const g = this.goal;
      const before = Math.abs(g.theta - c.theta) + Math.abs(g.phi - c.phi) + c.c.distanceTo(g.c) + c.h.distanceTo(g.h);
      c.theta += (g.theta - c.theta) * k;
      c.phi += (g.phi - c.phi) * k;
      c.c.lerp(g.c, k);
      c.h.lerp(g.h, k);
      c.margin += (g.margin - c.margin) * k;
      c.yawAllow += (g.yawAllow - c.yawAllow) * k;
      if (before > 0.0004) moving = true;
      else this.snap();
    }

    const o = this.out;
    if (this.intro < 1) {
      this.intro = Math.min(1, this.intro + dt / 2.2);
      const w = 1 - Math.pow(1 - this.intro, 3);
      this.cur.theta = this.from.theta + (this.goal.theta - this.from.theta) * w;
      this.cur.phi = this.from.phi + (this.goal.phi - this.from.phi) * w;
      this.cur.h.copy(this.from.h).lerp(this.goal.h, w);
      moving = true;
    }
    if (how > 0) {
      poseFor("how", shape, this.how, compact);
      const w = how * how * (3 - 2 * how);
      o.theta = lerpAngle(this.cur.theta, this.how.theta, w);
      o.phi = this.cur.phi + (this.how.phi - this.cur.phi) * w;
      o.c.copy(this.cur.c).lerp(this.how.c, w);
      o.h.copy(this.cur.h).lerp(this.how.h, w);
      o.margin = this.cur.margin + (this.how.margin - this.cur.margin) * w;
      o.yawAllow = this.cur.yawAllow * (1 - w);
    } else {
      o.theta = this.cur.theta;
      o.phi = this.cur.phi;
      o.c.copy(this.cur.c);
      o.h.copy(this.cur.h);
      o.margin = this.cur.margin;
      o.yawAllow = this.cur.yawAllow;
    }
    // Small stages get a little more air around the board.
    if (compact) o.margin *= 0.94;
    place(camera, o, camera.aspect);
    return moving;
  }

  /** Frame the board for a thumbnail cropped to `cropAspect` out of the canvas. */
  snapshotPose(camera: THREE.PerspectiveCamera, shape: ShapeParams, cropAspect: number) {
    const pose = poseFor("snapshot", shape, newPose());
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // The crop is the centre of the canvas: narrower than the canvas, or shorter.
    const canvasAspect = camera.aspect;
    const cropTanV = canvasAspect > cropAspect ? tanV : (tanV * canvasAspect) / cropAspect;
    const d = fitDistance(pose, cropTanV, cropTanV * cropAspect);
    basis(pose.theta, pose.phi);
    camera.position.copy(pose.c).addScaledVector(DIR, d);
    camera.lookAt(pose.c);
    camera.updateMatrixWorld();
  }

  /** Restore the live pose after a snapshot. */
  reapply(camera: THREE.PerspectiveCamera) {
    place(camera, this.out, camera.aspect);
  }
}

function place(camera: THREE.PerspectiveCamera, pose: Pose, aspect: number) {
  const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const d = fitDistance(pose, tanV, tanV * aspect);
  basis(pose.theta, pose.phi);
  camera.position.copy(pose.c).addScaledVector(DIR, d);
  camera.lookAt(pose.c);
  camera.updateMatrixWorld();
}
