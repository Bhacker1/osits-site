/**
 * The scene's materials, created once and restyled when the room changes
 * (colours set, textures swapped), so a room switch never recompiles a
 * shader. Disposed with the scene.
 */
import * as THREE from "three";
import { ROOMS, type RoomId, type RoomLook } from "../tokens";
import { doorTexture, oakFloor, rugTexture, seascape, chartPrint, shingleTexture, wallTexture, weaveBump, runnerTexture } from "./textures";

/** Indoors gets less of the sky's light than outdoors: a stand-in for walls and a ceiling. */
export const INDOOR_ENV = 0.42;

function std(params: THREE.MeshStandardMaterialParameters, env = INDOOR_ENV) {
  const m = new THREE.MeshStandardMaterial(params);
  m.envMapIntensity = env;
  return m;
}

export class SceneMaterials {
  readonly disposables: { dispose(): void }[] = [];
  private wallCache = new Map<RoomId, ReturnType<typeof wallTexture>>();
  private rugCache = new Map<RoomId, THREE.Texture>();

  // indoor, restyled per room
  wall = std({ color: "#ffffff", roughness: 0.92, bumpScale: 1.2 });
  trim = std({ color: "#efe9de", roughness: 0.6 });
  wood = std({ color: "#4a3324", roughness: 0.5 });
  woodDark = std({ color: "#2b1d14", roughness: 0.45 });
  duvet = new THREE.MeshPhysicalMaterial({ color: "#e9e3d6", roughness: 0.85, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color("#ffffff") });
  sheet = new THREE.MeshPhysicalMaterial({ color: "#f4f0e8", roughness: 0.8, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ffffff") });
  throwM = new THREE.MeshPhysicalMaterial({ color: "#9b4a2a", roughness: 0.95, sheen: 1, sheenRoughness: 0.8, sheenColor: new THREE.Color("#ffd2b0") });
  cushionA = new THREE.MeshPhysicalMaterial({ color: "#2e3f5c", roughness: 0.9, sheen: 0.8, sheenRoughness: 0.6, sheenColor: new THREE.Color("#c8d0ff") });
  cushionB = new THREE.MeshPhysicalMaterial({ color: "#c9b38a", roughness: 0.9, sheen: 0.8, sheenRoughness: 0.6, sheenColor: new THREE.Color("#ffffff") });
  headboard = new THREE.MeshPhysicalMaterial({ color: "#4a3324", roughness: 0.75, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ffe8c0") });
  chair = new THREE.MeshPhysicalMaterial({ color: "#7a4a2c", roughness: 0.7, sheen: 0.7, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ffe0c0") });
  curtain = std({ color: "#ece5d6", roughness: 0.95, side: THREE.DoubleSide, transparent: true, opacity: 0.88 });
  rug = std({ color: "#ffffff", roughness: 1 });
  floor = std({ color: "#ffffff", roughness: 0.62 });

  // fixed
  brass = std({ color: "#c49a5a", metalness: 1, roughness: 0.28 }, 1);
  iron = std({ color: "#1d1d1b", metalness: 0.7, roughness: 0.5 });
  glass = new THREE.MeshStandardMaterial({ color: "#c7d4d8", roughness: 0.04, metalness: 0, transparent: true, opacity: 0.1, depthWrite: false, envMapIntensity: 1.6 });
  shadeOn = new THREE.MeshStandardMaterial({ color: "#f3e3c2", roughness: 0.9, emissive: new THREE.Color("#ffb46a"), emissiveIntensity: 0, side: THREE.DoubleSide });
  bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), toneMapped: true });
  ceramic = std({ color: "#e9e3d6", roughness: 0.35 });
  terracotta = std({ color: "#a65b3c", roughness: 0.85 });
  leaf = std({ color: "#3f5a35", roughness: 0.7, side: THREE.DoubleSide });
  leafLight = std({ color: "#62804a", roughness: 0.7, side: THREE.DoubleSide });
  book = std({ color: "#ffffff", roughness: 0.75 });
  paper = std({ color: "#efe6d2", roughness: 0.9 });
  art = std({ color: "#ffffff", roughness: 0.8 });
  chart = std({ color: "#ffffff", roughness: 0.85 });
  hallWall = std({ color: "#2b3b3a", roughness: 0.85 });
  hallPanel = std({ color: "#22302f", roughness: 0.6 });
  hallCeiling = std({ color: "#7d766a", roughness: 0.9 });
  runner = std({ color: "#ffffff", roughness: 1 });
  door = std({ color: "#2f3d35", roughness: 0.42, bumpScale: 1.5 });
  sconce = new THREE.MeshStandardMaterial({ color: "#f3e3c2", roughness: 0.9, emissive: new THREE.Color("#ffb46a"), emissiveIntensity: 0.6, side: THREE.DoubleSide });

  // outdoors
  shingleWall = std({ color: "#ffffff", roughness: 0.95, bumpScale: 2 }, 1);
  shingleRoof = std({ color: "#ffffff", roughness: 0.9, bumpScale: 2 }, 1);
  trimOut = std({ color: "#f1ede4", roughness: 0.55 }, 1);
  deck = std({ color: "#8f7a62", roughness: 0.85 }, 1);
  stone = std({ color: "#8d8a83", roughness: 0.95 }, 1);
  brick = std({ color: "#7a4434", roughness: 0.95 }, 1);
  glassOut = new THREE.MeshStandardMaterial({
    color: "#1d262c",
    roughness: 0.06,
    metalness: 0.2,
    envMapIntensity: 1.4,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  windowGlow = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(0, 0, 0) });
  lanternGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0) });

  constructor() {
    const floor = oakFloor("#a77d55");
    floor.map.repeat.set(1 / floor.size, 1 / floor.size);
    floor.roughnessMap.repeat.copy(floor.map.repeat);
    this.floor.map = floor.map;
    this.floor.roughnessMap = floor.roughnessMap;

    const weave = weaveBump();
    weave.repeat.set(9, 9);
    for (const m of [this.duvet, this.sheet, this.throwM, this.curtain]) {
      m.bumpMap = weave;
      m.bumpScale = 0.6;
    }

    const sw = shingleTexture("wall", 3);
    sw.map.repeat.set(1 / sw.size, 1 / sw.size);
    sw.bumpMap.repeat.copy(sw.map.repeat);
    this.shingleWall.map = sw.map;
    this.shingleWall.bumpMap = sw.bumpMap;
    const sr = shingleTexture("roof", 9);
    sr.map.repeat.set(1 / sr.size, 1 / sr.size);
    sr.bumpMap.repeat.copy(sr.map.repeat);
    this.shingleRoof.map = sr.map;
    this.shingleRoof.bumpMap = sr.bumpMap;

    this.art.map = seascape(11, true);
    this.chart.map = chartPrint();
    const runner = runnerTexture();
    runner.repeat.set(1, 1.6);
    this.runner.map = runner;

    this.glass.envMapIntensity = 1.6;
    const door = doorTexture();
    this.door.map = door.map;
    this.door.bumpMap = door.bumpMap;
    this.disposables.push(door.map, door.bumpMap);

    this.disposables.push(floor.map, floor.roughnessMap, weave, sw.map, sw.bumpMap, sr.map, sr.bumpMap, this.art.map, this.chart.map, runner);
  }

  apply(id: RoomId, look: RoomLook) {
    let wall = this.wallCache.get(id);
    if (!wall) {
      wall = wallTexture(look);
      wall.map.repeat.set(1 / wall.width, 1 / wall.height);
      wall.bumpMap.repeat.copy(wall.map.repeat);
      this.wallCache.set(id, wall);
    }
    this.wall.map = wall.map;
    this.wall.bumpMap = wall.bumpMap;
    this.wall.needsUpdate = true;

    let rug = this.rugCache.get(id);
    if (!rug) {
      rug = rugTexture(look.rug.kind, look.rug.field, look.rug.ink, look.rug.accent, ROOMS.findIndex((r) => r.id === id) + 5);
      this.rugCache.set(id, rug);
    }
    this.rug.map = rug;
    this.rug.needsUpdate = true;

    this.trim.color.set(look.trim);
    this.wood.color.set(look.wood);
    this.duvet.color.set(look.duvet);
    this.sheet.color.set(look.sheet);
    this.throwM.color.set(look.throw);
    this.cushionA.color.set(look.cushionA);
    this.cushionB.color.set(look.cushionB);
    this.headboard.color.set(look.headboard);
    this.chair.color.set(look.chair);
    this.curtain.color.set(look.curtain);
    this.door.color.set(look.panelStyle === "raised" || look.panelStyle === "tall" ? look.panel : "#33443b");
  }

  dispose() {
    for (const d of this.disposables) d.dispose();
    for (const w of this.wallCache.values()) {
      w.map.dispose();
      w.bumpMap.dispose();
    }
    for (const r of this.rugCache.values()) r.dispose();
    for (const value of Object.values(this)) {
      if (value instanceof THREE.Material) value.dispose();
    }
  }
}
