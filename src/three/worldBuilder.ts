import * as THREE from 'three';
import {
  BlockItem,
  CustomVehicleModel,
  GardenPlotState,
  GraphicsQuality,
  MagicSpawnedObject,
  PlacedBuilding,
  SeasonType,
  SettledAnimal,
  TimeOfDay,
  WeatherType,
  WorldId,
} from '../types/game';
import {
  createAnimalMesh,
  createContactShadow,
  createFriendBubbleSprite,
  createMagicSpawnMesh,
  createVehicleMesh,
  createVillagerMesh,
} from './characterFactory';
import { AnimalSpeciesKind } from './animalsAndDinosBuilder';
import {
  addDetailedCityDistricts,
  AutoFactoryRig,
  buildAutoFactoryEnvironment,
  buildConstructionSiteRig,
} from './factoryAndCityBuilder';
import { DINO_VALLEY_QUESTS, UNDERWATER_QUESTS } from '../data/deepExplorationQuests';
import { buildDetailedRobotMesh, buildDetailedInsectMesh } from './robotsAndInsectsBuilder';
import { getFriendsForWorld, VillagerRole, WorldFriendSpec } from '../data/friendRequests';
import {
  CITY_PATROL_ITEMS,
  CONSTRUCTION_CARGO_CRATES,
  CONSTRUCTION_CRANE_ORIGIN,
  POLICE_STATION_DROP_POS,
} from '../data/gardenAndFishing';
import {
  createCargoCrateMesh,
  createCargoDropPadMesh,
  createFishingPierAndRig,
  createGardenPlotMesh,
  createInteractiveCraneRig,
  createPatrolItemMesh,
  createPoliceStationMarker,
  InteractiveCraneRig,
} from './interactiveActivities';
import {
  createAnimatedWaterMaterial,
  createAsphaltMaterial,
  createBlockPbrMaterial,
  createClearcoatMaterial,
  createFoliageCanopyMaterial,
  createRoofTileMaterial,
  createStoneRockMaterial,
  createStuccoBuildingMaterial,
  createWoodBarkMaterial,
} from './materials';
import { createStudPlateTexture } from './proceduralTextures';
import { buildInstancedFoliage, buildTerrainMesh, groundHeightAt } from './terrain';

export interface CollectibleStarRef {
  id: string;
  mesh: THREE.Group;
  collected: boolean;
  collectAnim: number;
}

export interface QuestHotspotRef {
  id: string;
  stageIndex: number;
  type: string;
  mesh: THREE.Group;
  completed: boolean;
}

export interface DriveCheckpointRef {
  id: string;
  mesh: THREE.Group;
  ring: THREE.Mesh;
  x: number;
  z: number;
  passed: boolean;
}

export interface WorldObstacleCollider {
  x: number;
  z: number;
  radius: number;
}

export interface WorldAnimationRefs {
  clouds: THREE.Group[];
  orbiters: { mesh: THREE.Object3D; radius: number; speed: number; y: number; phase: number }[];
  bobbers: { mesh: THREE.Object3D; baseY: number; amp: number; speed: number; phase: number }[];
  rotators: { mesh: THREE.Object3D; speed: number }[];
  pendulums: { mesh: THREE.Object3D; amp: number; speed: number; phase: number }[];
  swayers: { mesh: THREE.Object3D; amp: number; speed: number; phase: number }[];
  animals: THREE.Group[];
  villagers: THREE.Group[];
  friends: THREE.Group[];
  robots: THREE.Group[];
  vehicles: THREE.Group[];
  autoFactory?: AutoFactoryRig;
  collectibles: CollectibleStarRef[];
  questHotspots: QuestHotspotRef[];
  checkpoints: DriveCheckpointRef[];
  obstacles: WorldObstacleCollider[];
  drivableVehicle?: THREE.Group;
  policeCar?: THREE.Group;
  craneRig?: InteractiveCraneRig;
  craneCrates: THREE.Group[];
  patrolItems: THREE.Group[];
  gardenMeshes: Map<string, THREE.Group>;
  waterPlane?: THREE.Mesh;
  bioluminescentMats: THREE.MeshStandardMaterial[];
  biocrystalMats: THREE.MeshStandardMaterial[];
  sharks: THREE.Group[];
  helperFish?: THREE.Group;
  kelpHidingSpots: { x: number; z: number; radius: number }[];
  subSpotlight?: THREE.SpotLight;
  constructionSite?: THREE.Group;
  dinoBarrier?: THREE.Group;
}

export function buildCityBuildingMesh(
  building: PlacedBuilding,
  isSelected: boolean,
  isNightMode = false,
  pendulumsOut?: { mesh: THREE.Object3D; amp: number; speed: number; phase: number }[],
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(building.x, building.y, building.z);
  g.rotation.y = building.rotationY;
  g.scale.setScalar(building.scale);
  g.userData.interactiveType = 'building';
  g.userData.buildingId = building.id;

  const mainMat = createStuccoBuildingMaterial(building.colorHex);
  const plinthMat = createBlockPbrMaterial('#94A3B8', 'brick');
  if (isSelected) {
    mainMat.emissive.setHex(0x38bdf8);
    mainMat.emissiveIntensity = 0.28;
  }
  const creamMat = createStuccoBuildingMaterial('#FEF9EF');
  const roofMat = createRoofTileMaterial('#EF4444');
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
  const windowMat = new THREE.MeshPhysicalMaterial({
    color: isNightMode ? 0xfef08a : 0xbae6fd,
    emissive: isNightMode ? 0xfacc15 : 0x38bdf8,
    emissiveIntensity: isNightMode ? 1.55 : 0.24,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    transparent: true,
    opacity: isNightMode ? 0.88 : 0.62,
  });
  const woodMat = createWoodBarkMaterial('#92400E', '#5C2908');

  if (building.buildingType === 'road_tile') {
    const asphalt = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.08, 2.2),
      createAsphaltMaterial(),
    );
    asphalt.position.y = 0.04;
    asphalt.receiveShadow = true;
    g.add(asphalt);
    return g;
  }

  if (building.buildingType === 'lake_feature') {
    const shore = new THREE.Mesh(
      new THREE.CylinderGeometry(2.95, 3.1, 0.1, 24),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.88 }),
    );
    shore.position.y = 0.05;
    g.add(shore);
    const basin = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 28),
      createAnimatedWaterMaterial({ color: 0x22d3ee }),
    );
    basin.rotation.x = -Math.PI / 2;
    basin.position.y = 0.13;
    basin.userData.interactiveType = 'water';
    g.add(basin);
    return g;
  }

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.48, 0.16, 20),
    new THREE.MeshStandardMaterial({ color: isSelected ? 0x38bdf8 : 0xe2e8f0, roughness: 0.78 }),
  );
  pad.position.y = 0.08;
  pad.receiveShadow = true;
  g.add(pad);

  if (building.buildingType === 'castle') {
    const keep = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 2.4), creamMat);
    keep.position.y = 1.28;
    keep.castShadow = true;
    keep.receiveShadow = true;
    g.add(keep);

    [
      [-1.4, -1.1],
      [1.4, -1.1],
      [-1.4, 1.1],
      [1.4, 1.1],
    ].forEach(([tx, tz]) => {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 3.1, 14), mainMat);
      tower.position.set(tx, 1.62, tz);
      tower.castShadow = true;
      g.add(tower);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.15, 14), roofMat);
      spire.position.set(tx, 3.68, tz);
      spire.castShadow = true;
      g.add(spire);
      const flag = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        createClearcoatMaterial(0xfacc15, 0.5, 0.2),
      );
      flag.position.set(tx, 4.26, tz);
      g.add(flag);
    });

    const gate = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.65, 6, 12), woodMat);
    gate.position.set(0, 0.72, 1.18);
    g.add(gate);
  } else if (building.buildingType === 'tower' || building.buildingType === 'hospital') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 3.4, 2.15), creamMat);
    body.position.y = 1.77;
    body.castShadow = true;
    g.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.35, 2.35), mainMat);
    roof.position.y = 3.55;
    roof.castShadow = true;
    g.add(roof);
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.36, 2.24), mainMat);
    band.position.y = 2.6;
    g.add(band);
    for (let row = 0; row < 3; row++) {
      [-0.5, 0.5].forEach((wx) => {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.08), trimMat);
        frame.position.set(wx, 0.9 + row * 0.85, 1.07);
        g.add(frame);
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.1), windowMat);
        win.position.set(wx, 0.9 + row * 0.85, 1.09);
        g.add(win);
      });
    }
  } else if (building.buildingType === 'bridge') {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.36, 1.9), woodMat);
    deck.position.y = 0.88;
    deck.castShadow = true;
    g.add(deck);
    [-1.55, 1.55].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 1.0, 12), creamMat);
      pillar.position.set(px, 0.5, 0);
      pillar.castShadow = true;
      g.add(pillar);
    });
    [-0.85, 0.85].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 4.1, 4, 8), trimMat);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, 1.28, rz);
      g.add(rail);
    });
  } else if (building.buildingType === 'park' || building.buildingType === 'zoo') {
    const lawn = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.15, 0.18, 18),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.85 }),
    );
    lawn.position.y = 0.16;
    g.add(lawn);
    [
      [-1, -0.7],
      [1.1, 0.5],
    ].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.95, 8), woodMat);
      trunk.position.set(tx, 0.65, tz);
      g.add(trunk);
      const canopyMat = new THREE.MeshStandardMaterial({
        color: building.buildingType === 'zoo' ? 0x16a34a : 0x22c55e,
        roughness: 0.74,
      });
      const foliage = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), canopyMat);
      foliage.position.set(tx, 1.35, tz);
      foliage.castShadow = true;
      g.add(foliage);
      const foliageTop = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), canopyMat);
      foliageTop.position.set(tx + 0.15, 1.72, tz);
      g.add(foliageTop);
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.6, 0.2), mainMat);
    sign.position.set(0, 0.9, 1.4);
    g.add(sign);
  } else if (building.buildingType === 'playground') {
    // Swinging carousel + slide + pendulum swing set!
    const swingFrameMat = createClearcoatMaterial(0x2563eb, 0.3, 0.28);
    [-0.95, 0.35].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.9, 8), swingFrameMat);
      post.position.set(px, 0.95, -0.4);
      post.castShadow = true;
      g.add(post);
    });
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.45, 8), swingFrameMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(-0.3, 1.88, -0.4);
    g.add(bar);

    const swingPivot = new THREE.Group();
    swingPivot.position.set(-0.3, 1.88, -0.4);
    const rope1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.25, 6), trimMat);
    rope1.position.set(-0.22, -0.62, 0);
    const rope2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.25, 6), trimMat);
    rope2.position.set(0.22, -0.62, 0);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.07, 0.26), roofMat);
    seat.position.set(0, -1.25, 0);
    swingPivot.add(rope1, rope2, seat);
    g.add(swingPivot);
    if (pendulumsOut) {
      pendulumsOut.push({ mesh: swingPivot, amp: 0.42, speed: 2.6, phase: building.x });
    }

    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 1.85), roofMat);
    slide.position.set(0.95, 0.68, 0.35);
    slide.rotation.x = 0.48;
    slide.castShadow = true;
    g.add(slide);
  } else {
    // Realistic Multi-Part House/Shop: Brick plinth, stucco walls, gabled roof, recessed glazed windows & balcony
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.34, 2.38), plinthMat);
    plinth.position.y = 0.22;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(2.52, 1.78, 2.22), mainMat);
    wall.position.y = 1.24;
    wall.castShadow = true;
    wall.receiveShadow = true;
    g.add(wall);

    const roofL = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.15, 1.48), roofMat);
    roofL.position.set(0, 2.46, -0.58);
    roofL.rotation.x = -0.5;
    roofL.castShadow = true;
    g.add(roofL);

    const roofR = new THREE.Mesh(new THREE.BoxGeometry(2.82, 0.15, 1.48), roofMat);
    roofR.position.set(0, 2.46, 0.58);
    roofR.rotation.x = 0.5;
    roofR.castShadow = true;
    g.add(roofR);

    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.86, 8), roofMat);
    ridge.rotation.z = Math.PI / 2;
    ridge.position.y = 2.82;
    g.add(ridge);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.72, 0.36), plinthMat);
    chimney.position.set(0.68, 2.88, -0.35);
    chimney.castShadow = true;
    g.add(chimney);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.96, 0.12), woodMat);
    door.position.set(0, 0.86, 1.12);
    g.add(door);

    const awning = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 0.52), trimMat);
    awning.position.set(0, 1.44, 1.32);
    awning.rotation.x = 0.18;
    g.add(awning);

    // Protruding 2nd-level decorative balcony bar
    const balconyRail = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 0.05), woodMat);
    balconyRail.position.set(0, 1.72, 1.54);
    g.add(balconyRail);

    [-0.76, 0.76].forEach((wx) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.1), trimMat);
      frame.position.set(wx, 1.42, 1.11);
      g.add(frame);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.12), windowMat);
      win.position.set(wx, 1.42, 1.13);
      g.add(win);
    });
  }

  return g;
}

export function buildBlockMesh(
  block: Omit<BlockItem, 'id'> & { id?: string },
  isNightMode = false,
  isGhostOutline = false,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(block.x * 1.1, block.y * 0.9 + 0.45, block.z * 1.1);
  g.rotation.y = block.rotationY;
  if (!isGhostOutline && block.id) {
    g.userData.interactiveType = 'block';
    g.userData.blockId = block.id;
    g.userData.gridX = block.x;
    g.userData.gridY = block.y;
    g.userData.gridZ = block.z;
  }

  const mat = isGhostOutline
    ? new THREE.MeshStandardMaterial({
        color: new THREE.Color(block.colorHex).getHex(),
        transparent: true,
        opacity: 0.34,
        roughness: 0.4,
        depthWrite: false,
      })
    : createBlockPbrMaterial(
        block.colorHex,
        block.materialKind ?? 'plastic',
        isNightMode,
        Boolean(block.isGlowing || block.shape === 'lantern' || block.shape === 'window_lit'),
      );

  const glowMat = isGhostOutline
    ? mat
    : new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfacc15,
        emissiveIntensity: isNightMode ? 1.85 : 0.75,
        roughness: 0.15,
      });

  if (block.shape === 'brick2x1') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.9, 1.0), mat);
    body.castShadow = !isGhostOutline;
    body.receiveShadow = !isGhostOutline;
    g.add(body);
    [-0.5, 0.5].forEach((sx) => {
      const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), mat);
      stud.position.set(sx, 0.5, 0);
      g.add(stud);
    });
  } else if (block.shape === 'cylinder') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.9, 16), mat);
    body.castShadow = !isGhostOutline;
    g.add(body);
  } else if (block.shape === 'cone') {
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.95, 14), mat);
    body.castShadow = !isGhostOutline;
    g.add(body);
  } else if (block.shape === 'slope' || block.shape === 'roof_tile') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.62, 0.9, 4), mat);
    body.rotation.y = Math.PI / 4;
    body.castShadow = !isGhostOutline;
    g.add(body);
  } else if (block.shape === 'arch') {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.18, 10, 16, Math.PI), mat);
    arch.position.y = -0.3;
    arch.castShadow = !isGhostOutline;
    g.add(arch);
  } else if (block.shape === 'battlement') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.55, 1.0), mat);
    base.position.y = -0.17;
    base.castShadow = !isGhostOutline;
    g.add(base);
    [-0.3, 0.3].forEach((bx) => {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.34), mat);
      merlon.position.set(bx, 0.28, 0.3);
      g.add(merlon);
      const merlonBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.34), mat);
      merlonBack.position.set(bx, 0.28, -0.3);
      g.add(merlonBack);
    });
  } else if (block.shape === 'column') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.72, 14), mat);
    shaft.castShadow = !isGhostOutline;
    g.add(shaft);
    const capTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.92), mat);
    capTop.position.y = 0.38;
    const capBot = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.92), mat);
    capBot.position.y = -0.38;
    g.add(capTop, capBot);
  } else if (block.shape === 'stairs') {
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3 + s * 0.3, 0.98), mat);
      step.position.set(-0.33 + s * 0.33, -0.3 + s * 0.15, 0);
      step.castShadow = !isGhostOutline;
      g.add(step);
    }
  } else if (block.shape === 'window_lit') {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.9, 1.0),
      isGhostOutline ? mat : createBlockPbrMaterial('#F8FAFC', 'stone'),
    );
    frame.castShadow = !isGhostOutline;
    g.add(frame);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.58, 1.04), glowMat);
    g.add(pane);
  } else if (block.shape === 'lantern') {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.16, 0.5, 10),
      isGhostOutline ? mat : createBlockPbrMaterial('#334155', 'stone'),
    );
    post.position.y = -0.2;
    g.add(post);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 1), glowMat);
    orb.position.y = 0.18;
    g.add(orb);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 6), mat);
    cap.position.y = 0.44;
    g.add(cap);
  } else if (block.shape === 'door_gate') {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.24), mat);
    door.castShadow = !isGhostOutline;
    g.add(door);
    const arch = new THREE.Mesh(
      new THREE.BoxGeometry(0.98, 0.16, 0.36),
      isGhostOutline ? mat : createBlockPbrMaterial('#94A3B8', 'stone'),
    );
    arch.position.y = 0.38;
    g.add(arch);
  } else if (block.shape === 'bridge_plank') {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.24, 1.0), mat);
    plank.position.y = -0.32;
    plank.castShadow = !isGhostOutline;
    plank.receiveShadow = !isGhostOutline;
    g.add(plank);
  } else if (block.shape === 'fence') {
    [-0.36, 0.36].forEach((fx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.85, 8), mat);
      post.position.set(fx, -0.02, 0);
      g.add(post);
    });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 0.12), mat);
    rail.position.y = 0.22;
    g.add(rail);
  } else if (block.shape === 'flower_bed') {
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.32, 1.0), mat);
    soil.position.y = -0.28;
    g.add(soil);
    [
      [-0.24, 0.18, 0xf472b6],
      [0.24, -0.18, 0xfacc15],
      [0, 0.05, 0x38bdf8],
    ].forEach(([fx, fz, fcol]) => {
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 8, 8),
        isGhostOutline ? mat : createBlockPbrMaterial(`#${fcol.toString(16).padStart(6, '0')}`, 'plastic'),
      );
      bloom.position.set(fx, 0.02, fz);
      g.add(bloom);
    });
  } else if (block.shape === 'pet_bed') {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 8, 16), mat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.28;
    g.add(rim);
    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.18, 14), glowMat);
    cushion.position.y = -0.32;
    g.add(cushion);
  } else if (block.shape === 'chest_decor') {
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.62, 0.66), mat);
    chest.position.y = -0.14;
    chest.castShadow = !isGhostOutline;
    g.add(chest);
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.7), glowMat);
    lock.position.y = -0.04;
    g.add(lock);
  } else {
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 1.0), mat);
    body.castShadow = !isGhostOutline;
    body.receiveShadow = !isGhostOutline;
    g.add(body);
    if (!isGhostOutline) {
      const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 12), mat);
      stud.position.y = 0.5;
      g.add(stud);
    }
  }

  return g;
}

/**
 * Interactive Hero Fruit Tree: tap or press Action nearby to shake and drop a juicy fruit!
 */
function buildInteractiveFruitTree(
  x: number,
  z: number,
  worldId: WorldId,
  canopyHex: number,
  fruitHex = 0xf43f5e,
): THREE.Group {
  const g = new THREE.Group();
  const gy = groundHeightAt(x, z, worldId);
  g.position.set(x, gy, z);
  g.userData.interactiveType = 'fruit_tree';
  g.userData.ruName = 'Яблоня';
  g.userData.kzName = 'Алма ағашы';

  const trunkMat = createWoodBarkMaterial('#8B5A3C', '#5C3A21');
  const leafMat = new THREE.MeshStandardMaterial({
    color: canopyHex,
    roughness: 0.68,
    metalness: 0.02,
  });
  const fruitMat = createClearcoatMaterial(fruitHex, 0.1, 0.18);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 1.8, 10), trunkMat);
  trunk.position.y = 0.9;
  trunk.castShadow = true;
  g.add(trunk);

  const crown = new THREE.Group();
  crown.position.y = 2.15;
  const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 12), leafMat);
  c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 10), leafMat);
  c2.position.set(-0.55, 0.45, 0.2);
  const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 10), leafMat);
  c3.position.set(0.55, 0.35, -0.2);
  crown.add(c1, c2, c3);

  const fruits: THREE.Mesh[] = [];
  [
    [-0.55, -0.35, 0.85],
    [0.62, -0.15, 0.78],
    [0.05, 0.48, 0.95],
  ].forEach(([fx, fy, fz]) => {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), fruitMat);
    f.position.set(fx, fy, fz);
    f.castShadow = true;
    crown.add(f);
    fruits.push(f);
  });
  g.userData.fruits = fruits;
  g.userData.crownGroup = crown;
  g.add(crown);
  return g;
}

/**
 * Interactive Treasure Chest with hinged lid that rotates open on tap/action!
 */
function buildInteractiveTreasureChest(x: number, z: number, worldId: WorldId): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, groundHeightAt(x, z, worldId), z);
  g.userData.interactiveType = 'treasure_chest';
  g.userData.opened = false;
  g.userData.ruName = 'Сундук сокровищ';
  g.userData.kzName = 'Қазына сандығы';

  const woodMat = createWoodBarkMaterial('#92400E', '#451A03');
  const goldMat = createClearcoatMaterial(0xfbbf24, 0.72, 0.22);

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 1.0), woodMat);
  base.position.y = 0.36;
  base.castShadow = true;
  g.add(base);

  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.9,
      roughness: 0.12,
    }),
  );
  gem.position.set(0, 0.68, 0);
  g.add(gem);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.72, -0.48);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.46, 12, 1, false, 0, Math.PI), woodMat);
  lid.rotation.z = Math.PI / 2;
  lid.rotation.x = Math.PI / 2;
  lid.position.set(0, 0, 0.48);
  lid.castShadow = true;
  lidPivot.add(lid);

  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.14), goldMat);
  clasp.position.set(0, 0.04, 0.96);
  lidPivot.add(clasp);

  g.add(lidPivot);
  g.userData.chestLid = lidPivot;
  return g;
}

/**
 * Interactive Bloomable Magic Flower Bud (opens petals smoothly when tapped/cast with magic!).
 */
function buildBloomFlowerBud(
  id: string,
  x: number,
  z: number,
  worldId: WorldId,
  colorHex: number,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, groundHeightAt(x, z, worldId), z);
  g.userData.interactiveType = 'bloom_flower';
  g.userData.bloomed = false;
  g.userData.flowerId = id;
  g.userData.ruName = 'Волшебный бутон';
  g.userData.kzName = 'Сиқырлы гүл';

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 0.65, 8),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 }),
  );
  stem.position.y = 0.32;
  g.add(stem);

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 0.4,
    }),
  );
  core.position.y = 0.72;
  g.add(core);

  const petalMat = createClearcoatMaterial(colorHex, 0.1, 0.28);
  const petals: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(ang) * 0.12, 0.68, Math.sin(ang) * 0.12);
    pivot.rotation.y = -ang;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), petalMat);
    petal.scale.set(1.2, 0.45, 0.75);
    petal.position.set(0.18, 0.12, 0);
    petal.rotation.z = 0.95; // closed bud initially!
    pivot.add(petal);
    g.add(pivot);
    petals.push(petal);
  }
  g.userData.petals = petals;
  return g;
}

/**
 * Multi-layered cartoon forest, bushes, textured stones grounded to terrain elevation!
 */
function addLayeredCartoonScenery(
  parent: THREE.Group,
  worldId: WorldId,
  treeCount: number,
  radiusMin: number,
  radiusMax: number,
  canopyColor: number,
  shadowTex: THREE.Texture,
) {
  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.36, 1.7, 10);
  const branchGeo = new THREE.CylinderGeometry(0.075, 0.14, 0.92, 8);
  const trunkMat = createWoodBarkMaterial('#7C4A2D', '#4A2B18');
  const leafGeo = new THREE.SphereGeometry(0.95, 14, 12);
  const canopyHex = `#${new THREE.Color(canopyColor).getHexString()}`;
  const leafMat = createFoliageCanopyMaterial(canopyHex);

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const branchesL = new THREE.InstancedMesh(branchGeo, trunkMat, treeCount);
  const branchesR = new THREE.InstancedMesh(branchGeo, trunkMat, treeCount);
  const crownsMain = new THREE.InstancedMesh(leafGeo, leafMat, treeCount);
  const crownsTop = new THREE.InstancedMesh(leafGeo, leafMat, treeCount);
  const crownsSide = new THREE.InstancedMesh(leafGeo, leafMat, treeCount);
  trunks.castShadow = true;
  branchesL.castShadow = true;
  branchesR.castShadow = true;
  crownsMain.castShadow = true;
  crownsTop.castShadow = true;

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  for (let i = 0; i < treeCount; i++) {
    const angle = (i / treeCount) * Math.PI * 2 + (i % 3) * 0.18;
    const r = radiusMin + (((i * 37) % 100) / 100) * (radiusMax - radiusMin);
    const s = 0.92 + ((i * 23) % 38) / 100;
    const tx = Math.cos(angle) * r;
    const tz = Math.sin(angle) * r;
    const gy = groundHeightAt(tx, tz, worldId);

    dummy.position.set(tx, gy + 0.82 * s, tz);
    dummy.rotation.set(0, angle, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx - 0.28 * s, gy + 1.48 * s, tz + 0.12 * s);
    dummy.rotation.set(0.18, angle, 0.56);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    branchesL.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx + 0.28 * s, gy + 1.56 * s, tz - 0.14 * s);
    dummy.rotation.set(-0.16, angle, -0.54);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    branchesR.setMatrixAt(i, dummy.matrix);

    dummy.rotation.set(0, 0, 0);
    dummy.position.set(tx, gy + 2.02 * s, tz);
    dummy.scale.set(s * 1.15, s * 0.94, s * 1.15);
    dummy.updateMatrix();
    crownsMain.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx - 0.42 * s, gy + 2.68 * s, tz + 0.18 * s);
    dummy.scale.set(s * 0.78, s * 0.76, s * 0.78);
    dummy.updateMatrix();
    crownsTop.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx + 0.48 * s, gy + 2.12 * s, tz - 0.26 * s);
    dummy.scale.set(s * 0.72, s * 0.7, s * 0.72);
    dummy.updateMatrix();
    crownsSide.setMatrixAt(i, dummy.matrix);

    tint.setHex(0xffffff).offsetHSL(((i % 5) - 2) * 0.02, 0.02, ((i % 3) - 1) * 0.06);
    crownsMain.setColorAt(i, tint);
    crownsTop.setColorAt(i, tint);
    crownsSide.setColorAt(i, tint);
  }
  [trunks, branchesL, branchesR, crownsMain, crownsTop, crownsSide].forEach((im) => {
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
  });
  parent.add(trunks, branchesL, branchesR, crownsMain, crownsTop, crownsSide);

  // Midground flowering/berry bushes & textured boulders grounded to terrain height
  const bushCount = 18;
  const bushMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.55, 10, 8),
    leafMat,
    bushCount,
  );
  const berryMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.11, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }),
    bushCount * 2,
  );
  const rockCount = 16;
  const rockMesh = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.58, 1),
    createStoneRockMaterial('#94A3B8', '#64748B'),
    rockCount,
  );
  const berryColors = [0xf43f5e, 0xfacc15, 0x38bdf8, 0xf472b6];

  for (let i = 0; i < bushCount; i++) {
    const a = (i / bushCount) * Math.PI * 2 + 0.3;
    const r = radiusMin - 2.4 + (i % 4) * 1.4;
    const bx = Math.cos(a) * r;
    const bz = Math.sin(a) * r;
    const by = groundHeightAt(bx, bz, worldId);
    const s = 0.78 + (i % 3) * 0.25;
    dummy.position.set(bx, by + 0.35 * s, bz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(s * 1.24, s * 0.82, s);
    dummy.updateMatrix();
    bushMesh.setMatrixAt(i, dummy.matrix);
    tint.setHex(0xffffff).offsetHSL(0, 0.04, 0.04);
    bushMesh.setColorAt(i, tint);

    for (let b = 0; b < 2; b++) {
      dummy.position.set(
        bx + (b === 0 ? -0.24 : 0.22) * s,
        by + (0.58 + b * 0.08) * s,
        bz + (b === 0 ? 0.26 : -0.18) * s,
      );
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      berryMesh.setMatrixAt(i * 2 + b, dummy.matrix);
      tint.setHex(berryColors[(i + b) % berryColors.length]);
      berryMesh.setColorAt(i * 2 + b, tint);
    }
  }
  for (let i = 0; i < rockCount; i++) {
    const a = (i / rockCount) * Math.PI * 2 + 0.7;
    const r = radiusMin - 1.5 + (i % 3) * 1.9;
    const rx = Math.cos(a) * r;
    const rz = Math.sin(a) * r;
    const ry = groundHeightAt(rx, rz, worldId);
    const s = 0.65 + (i % 4) * 0.22;
    dummy.position.set(rx, ry + 0.26 * s, rz);
    dummy.scale.set(s * 1.28, s * 0.75, s);
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix();
    rockMesh.setMatrixAt(i, dummy.matrix);
  }
  bushMesh.instanceMatrix.needsUpdate = true;
  if (bushMesh.instanceColor) bushMesh.instanceColor.needsUpdate = true;
  bushMesh.computeBoundingSphere();
  berryMesh.instanceMatrix.needsUpdate = true;
  if (berryMesh.instanceColor) berryMesh.instanceColor.needsUpdate = true;
  berryMesh.computeBoundingSphere();
  rockMesh.instanceMatrix.needsUpdate = true;
  rockMesh.computeBoundingSphere();
  parent.add(bushMesh, berryMesh, rockMesh);

  // Add 2 interactive hero fruit trees + outer THREE.LOD distant forest ring for 3x landscapes
  if (
    worldId !== 'space' &&
    worldId !== 'underwater' &&
    worldId !== 'robot_workshop' &&
    worldId !== 'block_workshop'
  ) {
    const ft1 = buildInteractiveFruitTree(-7.6, -2.5, worldId, canopyColor, 0xf43f5e);
    const ft2 = buildInteractiveFruitTree(8.2, 3.2, worldId, canopyColor, 0xf97316);
    parent.add(ft1, ft2);
    void shadowTex;
  }

  // Outer THREE.LOD trees spanning r = 34..68 for smooth 60 FPS across expanded 3x worlds
  const lodCount = 26;
  const simpleCanopyGeo = new THREE.ConeGeometry(1.45, 2.8, 7);
  const simpleTrunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 1.6, 6);
  for (let i = 0; i < lodCount; i++) {
    const ang = (i / lodCount) * Math.PI * 2 + 0.11;
    const rad = 35 + ((i * 17) % 31);
    const lx = Math.cos(ang) * rad;
    const lz = Math.sin(ang) * rad;
    const ly = groundHeightAt(lx, lz, worldId);
    const lod = new THREE.LOD();
    lod.position.set(lx, ly, lz);

    const hi = new THREE.Group();
    const hiTrunk = new THREE.Mesh(trunkGeo, trunkMat);
    hiTrunk.position.y = 0.85;
    const hiC1 = new THREE.Mesh(leafGeo, leafMat);
    hiC1.position.y = 2.15;
    hiC1.scale.set(1.25, 1.05, 1.25);
    const hiC2 = new THREE.Mesh(leafGeo, leafMat);
    hiC2.position.set(-0.4, 2.75, 0.2);
    hiC2.scale.setScalar(0.78);
    hi.add(hiTrunk, hiC1, hiC2);

    const lo = new THREE.Group();
    const loTrunk = new THREE.Mesh(simpleTrunkGeo, trunkMat);
    loTrunk.position.y = 0.8;
    const loCrown = new THREE.Mesh(simpleCanopyGeo, leafMat);
    loCrown.position.y = 2.55;
    lo.add(loTrunk, loCrown);

    lod.addLevel(hi, 0);
    lod.addLevel(lo, 34);
    parent.add(lod);
  }
}

function addStorybookSkyDome(
  parent: THREE.Group,
  skyHex: number,
  isNightMode: boolean,
  timeOfDay: TimeOfDay,
  worldId: WorldId,
) {
  const geo = new THREE.SphereGeometry(240, 24, 16);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const zenith = new THREE.Color(skyHex);
  const horizon = new THREE.Color(skyHex);
  if (worldId === 'space') {
    zenith.setHex(0x0f172a);
    horizon.setHex(0x312e81);
  } else if (worldId === 'underwater') {
    zenith.setHex(0x0e7490);
    horizon.setHex(0x67e8f9);
  } else if (isNightMode) {
    zenith.setHex(0x0f172a);
    horizon.setHex(0x334155);
  } else if (timeOfDay === 'sunset') {
    zenith.setHex(0xa855f7);
    horizon.setHex(0xfed7aa);
  } else if (timeOfDay === 'dawn') {
    zenith.setHex(0x7dd3fc);
    horizon.setHex(0xfef3c7);
  } else {
    zenith.offsetHSL(0, 0.08, -0.06);
    horizon.setHex(0xfef9c3).lerp(new THREE.Color(skyHex), 0.52);
  }

  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const ny = THREE.MathUtils.clamp((pos.getY(i) + 32) / 220, 0, 1);
    c.copy(horizon).lerp(zenith, Math.pow(ny, 0.75));
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const dome = new THREE.Mesh(geo, mat);
  dome.userData.isSkyFollower = true;
  parent.add(dome);
}

function addDistantParallaxHills(
  parent: THREE.Group,
  hillHex: string,
  skyHex: number,
  isNightMode: boolean,
  radiusBase = 132,
) {
  const farGeo = new THREE.SphereGeometry(1, 14, 10);
  const farColor = new THREE.Color(hillHex).lerp(new THREE.Color(skyHex), isNightMode ? 0.35 : 0.45);
  const farMat = new THREE.MeshStandardMaterial({
    color: farColor,
    roughness: 0.92,
    metalness: 0,
  });
  const count = 20;
  const farHills = new THREE.InstancedMesh(farGeo, farMat, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r = radiusBase + (i % 3) * 10;
    const w = 28 + (i % 4) * 7.5;
    const h = 14 + (i % 3) * 6.5;
    dummy.position.set(Math.cos(a) * r, -2.5, Math.sin(a) * r);
    dummy.scale.set(w, h, w * 0.72);
    dummy.rotation.set(0, -a, 0);
    dummy.updateMatrix();
    farHills.setMatrixAt(i, dummy.matrix);
  }
  farHills.instanceMatrix.needsUpdate = true;
  farHills.computeBoundingSphere();
  farHills.userData.isSkyFollower = true;
  parent.add(farHills);
}

function addSwayingWildflowers(
  parent: THREE.Group,
  refs: WorldAnimationRefs,
  worldId: WorldId,
) {
  const flowerColors = [0xf472b6, 0xfacc15, 0x38bdf8, 0xc084fc, 0xfb7185];
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.72 });
  const centerMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 });
  const spots: [number, number][] = [
    [-4.2, 4.4],
    [4.4, 4.1],
    [-6.4, -4.8],
    [6.1, -5.2],
    [-8.8, 0.8],
    [8.9, -0.6],
  ];
  spots.forEach(([fx, fz], idx) => {
    const fg = new THREE.Group();
    const gy = groundHeightAt(fx, fz, worldId);
    fg.position.set(fx, gy, fz);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.42, 6), stemMat);
    stem.position.y = 0.21;
    fg.add(stem);
    const petalMat = createClearcoatMaterial(flowerColors[idx % flowerColors.length], 0.12, 0.3);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), centerMat);
    head.position.y = 0.44;
    fg.add(head);
    for (let p = 0; p < 5; p++) {
      const ang = (p / 5) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), petalMat);
      pet.scale.set(1, 0.45, 1);
      pet.position.set(Math.cos(ang) * 0.13, 0.44, Math.sin(ang) * 0.13);
      fg.add(pet);
    }
    fg.userData.interactiveType = 'flower';
    parent.add(fg);
    refs.swayers.push({ mesh: fg, amp: 0.11, speed: 2.2 + (idx % 3) * 0.35, phase: idx * 0.9 });
  });
}

function addCollectibleBonusStars(
  parent: THREE.Group,
  refs: WorldAnimationRefs,
  shadowTex: THREE.Texture,
  worldId: WorldId,
  coords: { id: string; x: number; z: number }[],
) {
  const starMat = createClearcoatMaterial(0xfacc15, 0.45, 0.16);
  starMat.emissive.setHex(0xf59e0b);
  starMat.emissiveIntensity = 0.55;
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.4,
    side: THREE.DoubleSide,
  });

  coords.forEach((c, i) => {
    const gy = groundHeightAt(c.x, c.z, worldId);
    const g = new THREE.Group();
    g.position.set(c.x, gy, c.z);
    g.userData.interactiveType = 'bonus_star';
    g.userData.starId = c.id;
    g.add(createContactShadow(shadowTex, 0.55));

    const starBody = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), starMat);
    starBody.scale.set(1, 1.25, 0.42);
    starBody.position.y = 0.95;
    starBody.castShadow = true;
    g.add(starBody);

    const halo = new THREE.Mesh(new THREE.RingGeometry(0.48, 0.62, 20), haloMat);
    halo.position.y = 0.95;
    g.add(halo);

    parent.add(g);
    refs.rotators.push({ mesh: starBody, speed: 1.8 });
    refs.bobbers.push({ mesh: starBody, baseY: 0.95, amp: 0.14, speed: 3.2, phase: i * 0.9 });
    refs.collectibles.push({
      id: c.id,
      mesh: g,
      collected: false,
      collectAnim: 0,
    });
  });
}

function addClouds(parent: THREE.Group, refs: WorldAnimationRefs, isNightMode: boolean) {
  const cloudMat = new THREE.MeshStandardMaterial({
    color: isNightMode ? 0x64748b : 0xffffff,
    roughness: 0.92,
    metalness: 0,
  });
  for (let i = 0; i < 7; i++) {
    const cg = new THREE.Group();
    [
      [0, 0, 0, 1.25],
      [-0.95, -0.15, 0, 0.9],
      [0.95, -0.15, 0, 0.92],
      [0.2, 0.42, 0, 0.72],
    ].forEach(([cx, cy, cz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
      puff.position.set(cx, cy, cz);
      cg.add(puff);
    });
    cg.position.set(-30 + i * 10, 12.5 + (i % 3) * 2.2, -16 - (i % 2) * 8);
    parent.add(cg);
    refs.clouds.push(cg);
  }
}

function addLivingButterfliesAndBirds(
  parent: THREE.Group,
  refs: WorldAnimationRefs,
  shadowTex: THREE.Texture,
) {
  const wingPalette = [0xf472b6, 0xfacc15, 0x38bdf8, 0xa855f7];
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  for (let i = 0; i < 4; i++) {
    const bf = new THREE.Group();
    bf.userData.interactiveType = 'animal';
    bf.userData.animalKind = 'butterfly';
    bf.userData.ruName = 'Волшебная бабочка';
    bf.userData.kzName = 'Сиқырлы көбелек';
    bf.userData.wingPhase = i * 1.15;

    const bBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.16, 4, 8), bodyMat);
    bBody.rotation.x = Math.PI / 2;
    bf.add(bBody);

    const wMat = new THREE.MeshStandardMaterial({
      color: wingPalette[i % wingPalette.length],
      emissive: wingPalette[i % wingPalette.length],
      emissiveIntensity: 0.15,
      side: THREE.DoubleSide,
      roughness: 0.35,
    });
    const wingPivots: THREE.Group[] = [];
    [-1, 1].forEach((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.025, 0.01, 0);
      const upper = new THREE.Mesh(new THREE.CircleGeometry(0.16, 10), wMat);
      upper.rotation.x = -Math.PI / 2;
      upper.position.set(side * 0.15, 0, 0.04);
      upper.scale.set(1.1, 1.25, 1);
      pivot.add(upper);

      const lower = new THREE.Mesh(new THREE.CircleGeometry(0.11, 8), wMat);
      lower.rotation.x = -Math.PI / 2;
      lower.position.set(side * 0.12, 0, -0.1);
      pivot.add(lower);

      bf.add(pivot);
      wingPivots.push(pivot);
    });
    bf.userData.wings = wingPivots;
    parent.add(bf);
    refs.animals.push(bf);
    refs.orbiters.push({
      mesh: bf,
      radius: 3.8 + i * 1.4,
      speed: 0.6 + i * 0.08,
      y: 1.55 + (i % 2) * 0.6,
      phase: i * 1.2,
    });
  }

  for (let b = 0; b < 2; b++) {
    const bird = createAnimalMesh('bird', shadowTex, 'Птичка', 'Құс');
    parent.add(bird);
    refs.animals.push(bird);
    refs.orbiters.push({
      mesh: bird,
      radius: 8.5 + b * 2.5,
      speed: 0.55 + b * 0.14,
      y: 5.5 + b * 1.4,
      phase: b * 3.1,
    });
  }
}

function addRainbowArch(parent: THREE.Group, zOffset = -15) {
  const rainbowColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0x8b5cf6];
  rainbowColors.forEach((col, i) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(13 - i * 0.45, 0.24, 8, 40, Math.PI),
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.28,
        roughness: 0.3,
      }),
    );
    arc.position.set(0, 0, zOffset);
    parent.add(arc);
  });
}

function addQuestHotspotBeacon(
  parent: THREE.Group,
  refs: WorldAnimationRefs,
  id: string,
  stageIndex: number,
  type: string,
  x: number,
  z: number,
  worldId: WorldId,
  colorHex: number,
  ruName: string,
  kzName: string,
) {
  const gy = groundHeightAt(x, z, worldId);
  const g = new THREE.Group();
  g.position.set(x, gy, z);
  g.userData.interactiveType = 'quest_hotspot';
  g.userData.hotspotId = id;
  g.userData.stageIndex = stageIndex;
  g.userData.hotspotActionType = type;
  g.userData.ruName = ruName;
  g.userData.kzName = kzName;

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.92, 24),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.68,
      side: THREE.DoubleSide,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  g.add(ring);

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.85,
      roughness: 0.16,
    }),
  );
  crystal.position.y = 1.05;
  crystal.castShadow = true;
  g.add(crystal);

  refs.rotators.push({ mesh: crystal, speed: 1.5 });
  refs.bobbers.push({ mesh: crystal, baseY: 1.05, amp: 0.16, speed: 3.2, phase: stageIndex });

  parent.add(g);
  refs.questHotspots.push({
    id,
    stageIndex,
    type,
    mesh: g,
    completed: false,
  });
}

function attachBubbleToFriend(
  mesh: THREE.Group,
  friendSpec: WorldFriendSpec,
  isCompleted: boolean,
  baseY: number,
) {
  mesh.userData.friendId = friendSpec.id;
  mesh.userData.friendSpec = friendSpec;
  mesh.userData.ruName = friendSpec.ruName;
  mesh.userData.kzName = friendSpec.kzName;
  const bubble = createFriendBubbleSprite(isCompleted ? 'happy' : friendSpec.requestKind);
  bubble.position.set(0, baseY, 0);
  mesh.add(bubble);
  mesh.userData.bubbleSprite = bubble;
  mesh.userData.bubbleBaseY = baseY;
}

function addDriveCheckpoints(
  parent: THREE.Group,
  refs: WorldAnimationRefs,
  worldId: WorldId,
  radius: number,
  prefix: string,
) {
  const gateColors = [0x38bdf8, 0xfacc15, 0xf472b6, 0xa855f7];
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const gy = groundHeightAt(x, z, worldId);
    const gate = new THREE.Group();
    gate.position.set(x, gy, z);
    gate.rotation.y = -angle;

    const ringMat = new THREE.MeshStandardMaterial({
      color: gateColors[i % gateColors.length],
      emissive: gateColors[i % gateColors.length],
      emissiveIntensity: 0.72,
      roughness: 0.25,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.14, 10, 26, Math.PI), ringMat);
    ring.position.y = 0.2;
    gate.add(ring);

    [-1.75, 1.75].forEach((px) => {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.18, 0.55, 10),
        createClearcoatMaterial(0xf8fafc, 0.3, 0.25),
      );
      post.position.set(px, 0.26, 0);
      gate.add(post);
    });

    parent.add(gate);
    refs.checkpoints.push({
      id: `${prefix}_cp_${i}`,
      mesh: gate,
      ring,
      x,
      z,
      passed: false,
    });
  }
}

export function buildWorldEnvironment(
  worldId: WorldId,
  buildings: PlacedBuilding[],
  selectedBuildingId: string | null,
  blocks: BlockItem[],
  shadowTex: THREE.Texture,
  anisotropy: number,
  isMainMenu: boolean,
  weather: WeatherType = 'sunny',
  timeOfDay: TimeOfDay = 'day',
  season: SeasonType = 'summer',
  customVehicles: CustomVehicleModel[] = [],
  magicSpawnedObjects: MagicSpawnedObject[] = [],
  graphicsQuality: GraphicsQuality = 'medium',
  activeWorldStage = 0,
  settledAnimals: SettledAnimal[] = [],
  blueprintGhostBlocks: Omit<BlockItem, 'id'>[] = [],
  completedFriendIds: string[] = [],
  gardenPlots: GardenPlotState[] = [],
  policePatrolCompletedIds: string[] = [],
  craneDeliveredCrateIds: string[] = [],
  autoFactoryOrder: { step: number; paintColorHex: string } = { step: 0, paintColorHex: '#38BDF8' },
  underwaterQuestIds: string[] = [],
  dinoQuestIds: string[] = [],
  constructionStage = 0,
  completedVehicleMissionIds: string[] = [],
): { group: THREE.Group; refs: WorldAnimationRefs; skyColor: number } {
  void completedVehicleMissionIds;
  const group = new THREE.Group();
  const refs: WorldAnimationRefs = {
    clouds: [],
    orbiters: [],
    bobbers: [],
    rotators: [],
    pendulums: [],
    swayers: [],
    animals: [],
    villagers: [],
    friends: [],
    robots: [],
    vehicles: [],
    collectibles: [],
    questHotspots: [],
    checkpoints: [],
    obstacles: [],
    craneCrates: [],
    patrolItems: [],
    gardenMeshes: new Map<string, THREE.Group>(),
    bioluminescentMats: [],
    biocrystalMats: [],
    sharks: [],
    kelpHidingSpots: [],
  };

  let skyColor = 0xc5ebfa;
  let groundBase = '#76D36B';
  let groundAccent = '#5BBE52';
  let treeCanopy = 0x22c55e;
  let hillColor = '#4ADE80';

  if (season === 'autumn') {
    groundBase = '#D9B45A';
    groundAccent = '#B8893A';
    treeCanopy = 0xf59e0b;
    hillColor = '#D97706';
  } else if (season === 'winter' || weather === 'snow') {
    groundBase = '#E2E8F0';
    groundAccent = '#CBD5E1';
    treeCanopy = 0xdbeafe;
    hillColor = '#CBD5E1';
  } else if (season === 'spring') {
    groundBase = '#86EFAC';
    groundAccent = '#F472B6';
    treeCanopy = 0x4ade80;
    hillColor = '#4ADE80';
  }

  if (worldId === 'space') {
    skyColor = 0x131936;
    groundBase = '#334155';
    groundAccent = '#475569';
    hillColor = '#4F46E5';
  } else if (worldId === 'underwater') {
    skyColor = 0x16809e;
    groundBase = '#FDE68A';
    groundAccent = '#60A5FA';
    hillColor = '#0284C7';
  } else if (worldId === 'magic_kingdom') {
    skyColor = 0xfce7f3;
    groundBase = '#86EFAC';
    groundAccent = '#F472B6';
    hillColor = '#F9A8D4';
  } else if (worldId === 'dino_valley') {
    skyColor = 0xbef2dc;
    groundBase = '#68C964';
    groundAccent = '#A37B4E';
    treeCanopy = 0x16a34a;
    hillColor = '#34D399';
  } else if (worldId === 'insects_nature') {
    skyColor = 0xd9f99d;
    groundBase = '#84CC16';
    groundAccent = '#F472B6';
  } else if (worldId === 'vet_clinic') {
    skyColor = 0xccfbf1;
    groundBase = '#A7F3D0';
    groundAccent = '#5EEAD4';
  }

  if (worldId !== 'space' && worldId !== 'underwater') {
    if (timeOfDay === 'sunset') skyColor = 0xfdba74;
    else if (timeOfDay === 'dawn') skyColor = 0xfde68a;
    else if (timeOfDay === 'night' || weather === 'aurora') skyColor = 0x1e293b;
  }
  const isNightMode = timeOfDay === 'night' || weather === 'aurora' || worldId === 'space';

  const isVoxelSandbox = !isMainMenu && worldId === 'block_workshop';

  // Sculpted PBR terrain & swaying foliage (skipped in voxel sandbox where chunk meshes own terrain!)
  if (!isVoxelSandbox) {
    const terrain = buildTerrainMesh({
      worldId,
      season,
      isNight: isNightMode,
      groundHex: groundBase,
      accentHex: groundAccent,
      hillHex: hillColor,
      anisotropy,
      isLowQuality: graphicsQuality === 'low',
    });
    terrain.userData.interactiveType = 'ground';
    group.add(terrain);

    const tuftBudget = graphicsQuality === 'low' ? 160 : graphicsQuality === 'medium' ? 380 : 540;
    const foliage = buildInstancedFoliage({
      worldId,
      season,
      grassHex: treeCanopy,
      maxTufts: tuftBudget,
    });
    group.add(foliage);
  }

  // Layered storybook sky gradient dome + distant parallax hills + swaying flora
  addStorybookSkyDome(group, skyColor, isNightMode, timeOfDay, worldId);

  if (worldId !== 'space' && worldId !== 'underwater') {
    addDistantParallaxHills(group, hillColor, skyColor, isNightMode, 134);
    if (!isVoxelSandbox) {
      addSwayingWildflowers(group, refs, worldId);
    }
    addClouds(group, refs, isNightMode);
    // Warm sunlit orb or glowing night moon
    const celestial = new THREE.Mesh(
      new THREE.SphereGeometry(2.8, 18, 16),
      new THREE.MeshBasicMaterial({ color: isNightMode ? 0xf8fafc : 0xfef08a }),
    );
    celestial.position.set(42, 42, -72);
    celestial.userData.isSkyFollower = true;
    group.add(celestial);
  }
  if (weather === 'rainbow') {
    addRainbowArch(group, -17);
  }
  if (weather === 'aurora' || isNightMode) {
    const auroraMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(22, 1.1, 8, 40, Math.PI), auroraMat);
    ribbon.position.set(0, 8, -22);
    group.add(ribbon);
  }

  if (isMainMenu) {
    addLayeredCartoonScenery(group, worldId, 28, 13.5, 29, treeCanopy, shadowTex);
    addLivingButterfliesAndBirds(group, refs, shadowTex);
    const castle = buildCityBuildingMesh(
      {
        id: 'menu_castle',
        buildingType: 'castle',
        worldId: 'family_city',
        label: 'Castle',
        x: 0,
        y: groundHeightAt(0, -11, worldId),
        z: -11,
        rotationY: 0,
        colorHex: '#A855F7',
        scale: 1.4,
        createdBy: 'together',
        updatedAt: 0,
      },
      false,
      isNightMode,
      refs.pendulums,
    );
    group.add(castle);

    const dino = createAnimalMesh('dino', shadowTex, 'Динозаврик', 'Динозавр');
    dino.position.set(-5.2, groundHeightAt(-5.2, -3.5, worldId), -3.5);
    dino.rotation.y = 0.6;
    group.add(dino);
    refs.animals.push(dino);
    refs.bobbers.push({ mesh: dino, baseY: dino.position.y, amp: 0.08, speed: 3, phase: 0 });

    const unicorn = createAnimalMesh('unicorn', shadowTex, 'Единорог', 'Жалғызмүйіз');
    unicorn.position.set(5.2, groundHeightAt(5.2, -3.5, worldId), -3.5);
    unicorn.rotation.y = -0.6;
    group.add(unicorn);
    refs.animals.push(unicorn);
    refs.bobbers.push({
      mesh: unicorn,
      baseY: unicorn.position.y,
      amp: 0.08,
      speed: 2.6,
      phase: 1.4,
    });

    return { group, refs, skyColor };
  }

  // Spawn user's drawings brought to life in 3D grounded properly
  magicSpawnedObjects
    .filter((o) => o.worldId === worldId)
    .forEach((o, idx) => {
      const mesh = createMagicSpawnMesh(o, shadowTex);
      mesh.position.y = groundHeightAt(o.x, o.z, worldId);
      group.add(mesh);
      if (o.category === 'butterfly' || o.category === 'fish') {
        refs.bobbers.push({
          mesh,
          baseY: mesh.position.y,
          amp: 0.2,
          speed: 2.8,
          phase: idx,
        });
      }
    });

  // Spawn kid-settled animals with gentle roaming & interactive dialogue support
  settledAnimals
    .filter((a) => a.worldId === worldId)
    .forEach((animal, idx) => {
      const mesh = createAnimalMesh(animal.kind, shadowTex, animal.name, animal.name);
      const gy = groundHeightAt(animal.x, animal.z, worldId);
      mesh.position.set(animal.x, gy, animal.z);
      mesh.userData.interactiveType = 'settled_animal';
      mesh.userData.settledAnimalId = animal.id;
      mesh.userData.friendId = `settled_${animal.id}`;
      mesh.userData.roamOriginX = animal.x;
      mesh.userData.roamOriginZ = animal.z;
      mesh.userData.roamSeed = idx * 1.9;
      const bubble = createFriendBubbleSprite('pet');
      bubble.position.set(0, 1.75, 0);
      mesh.add(bubble);
      mesh.userData.bubbleSprite = bubble;
      mesh.userData.bubbleBaseY = 1.75;
      group.add(mesh);
      refs.animals.push(mesh);
      refs.friends.push(mesh);
      if (animal.kind === 'bird' || animal.kind === 'fish') {
        refs.bobbers.push({
          mesh,
          baseY: gy + (animal.kind === 'bird' ? 1.8 : 0.25),
          amp: 0.22,
          speed: 3.1,
          phase: idx,
        });
      }
    });

  if (worldId === 'family_city' || worldId === 'construction_city') {
    addLivingButterfliesAndBirds(group, refs, shadowTex);
    const road = new THREE.Mesh(
      new THREE.RingGeometry(5.5, 7.2, 48),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 }),
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.03;
    road.receiveShadow = true;
    group.add(road);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 2.2, 8),
        new THREE.MeshStandardMaterial({ color: 0x1e293b }),
      );
      pole.position.set(Math.cos(a) * 5.0, 1.1, Math.sin(a) * 5.0);
      group.add(pole);
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 10, 10),
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xfacc15,
          emissiveIntensity: isNightMode ? 1.9 : 0.25,
        }),
      );
      lamp.position.set(Math.cos(a) * 5.0, 2.25, Math.sin(a) * 5.0);
      group.add(lamp);
    }

    const fountainBase = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 2.3, 0.45, 22),
      createStoneRockMaterial('#94A3B8', '#64748B'),
    );
    fountainBase.position.y = 0.22;
    group.add(fountainBase);
    refs.obstacles.push({ x: 0, z: 0, radius: 2.35 });

    const water = new THREE.Mesh(
      new THREE.CircleGeometry(1.88, 28, 0, Math.PI * 2),
      createAnimatedWaterMaterial({ color: 0x22d3ee }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.48;
    water.userData.interactiveType = 'water';
    group.add(water);
    refs.waterPlane = water;

    const fountainJet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.35, 1.4, 12),
      createAnimatedWaterMaterial({ color: 0x7dd3fc, opacity: 0.78 }),
    );
    fountainJet.position.y = 1.05;
    fountainJet.userData.interactiveType = 'water';
    group.add(fountainJet);
    refs.bobbers.push({ mesh: fountainJet, baseY: 1.05, amp: 0.15, speed: 5, phase: 0 });

    buildings
      .filter((b) => (worldId === 'family_city' ? b.worldId === 'family_city' : true))
      .forEach((b) => {
        group.add(
          buildCityBuildingMesh(b, b.id === selectedBuildingId, isNightMode, refs.pendulums),
        );
        if (
          b.buildingType !== 'road_tile' &&
          b.buildingType !== 'bridge' &&
          b.buildingType !== 'lake_feature'
        ) {
          refs.obstacles.push({ x: b.x, z: b.z, radius: 1.55 * b.scale });
        }
      });

    // Detailed City Landmarks: Fire Station, School Clock Tower, Car Wash, Helipad & Benches
    addDetailedCityDistricts(group, refs, worldId, isNightMode);

    // Drivable road car parked beside road + orbiting cheerful city bus
    const drivableCar = createVehicleMesh(
      customVehicles[0] ?? {
        id: 'city_starter_car',
        name: 'Семейный электромобиль',
        chassis: 'race_car',
        cabinStyle: 'classic',
        mobility: 'wheels',
        toolAttachment: 'cargo_bed',
        colorHex: '#38BDF8',
        accentHex: '#FACC15',
        createdAt: 0,
      },
      shadowTex,
      customVehicles[0]?.chassis ?? 'family_car',
    );
    drivableCar.position.set(-5.8, 0, 2.4);
    drivableCar.rotation.y = 0.4;
    drivableCar.userData.drivable = true;
    drivableCar.userData.vehicleChassis = customVehicles[0]?.chassis ?? 'family_car';
    drivableCar.userData.ruName = 'Машина (нажми чтобы вести!)';
    drivableCar.userData.kzName = 'Көлік (жүргізу үшін бас!)';
    group.add(drivableCar);
    refs.drivableVehicle = drivableCar;
    refs.vehicles.push(drivableCar);

    if (worldId === 'family_city') {
      const policeCar = createVehicleMesh(
        {
          id: 'city_police_car',
          name: 'Патрульная машина',
          chassis: 'police_car',
          cabinStyle: 'standard',
          mobility: 'wheels',
          toolAttachment: 'cargo_bed',
          colorHex: '#1E3A8A',
          accentHex: '#F8FAFC',
          createdAt: 0,
        },
        shadowTex,
        'police_car',
      );
      policeCar.position.set(5.4, 0, -1.8);
      policeCar.rotation.y = -0.6;
      policeCar.userData.drivable = true;
      policeCar.userData.vehicleChassis = 'police_car';
      policeCar.userData.isPoliceCar = true;
      policeCar.userData.ruName = 'Полицейская машина (нажми чтобы вести!)';
      policeCar.userData.kzName = 'Полиция көлігі (жүргізу үшін бас!)';
      group.add(policeCar);
      refs.policeCar = policeCar;
      refs.vehicles.push(policeCar);

      const ambulance = createVehicleMesh(
        {
          id: 'city_ambulance',
          name: 'Скорая помощь',
          chassis: 'bus',
          cabinStyle: 'standard',
          mobility: 'wheels',
          toolAttachment: 'cargo_bed',
          colorHex: '#FFFFFF',
          accentHex: '#EF4444',
          createdAt: 0,
        },
        shadowTex,
        'ambulance',
      );
      ambulance.position.set(-10.2, 0, -3.2);
      ambulance.rotation.y = 0.7;
      ambulance.userData.drivable = true;
      ambulance.userData.vehicleChassis = 'ambulance';
      ambulance.userData.ruName = 'Скорая помощь (нажми чтобы вести!)';
      ambulance.userData.kzName = 'Жедел жәрдем (жүргізу үшін бас!)';
      group.add(ambulance);
      refs.vehicles.push(ambulance);

      const fireTruck = createVehicleMesh(
        {
          id: 'city_fire_truck',
          name: 'Пожарная машина',
          chassis: 'fire_truck',
          cabinStyle: 'standard',
          mobility: 'wheels',
          toolAttachment: 'water_cannon',
          colorHex: '#EF4444',
          accentHex: '#FACC15',
          createdAt: 0,
        },
        shadowTex,
        'fire_truck',
      );
      fireTruck.position.set(-13.8, 0, -4.6);
      fireTruck.rotation.y = 0.55;
      fireTruck.userData.drivable = true;
      fireTruck.userData.vehicleChassis = 'fire_truck';
      fireTruck.userData.ruName = 'Пожарная машина (нажми чтобы вести!)';
      fireTruck.userData.kzName = 'Өрт сөндіру көлігі (жүргізу үшін бас!)';
      group.add(fireTruck);
      refs.vehicles.push(fireTruck);

      const garbageTruck = createVehicleMesh(
        {
          id: 'city_garbage_truck',
          name: 'Мусоровоз Эко',
          chassis: 'dump_truck',
          cabinStyle: 'standard',
          mobility: 'wheels',
          toolAttachment: 'cargo_bed',
          colorHex: '#16A34A',
          accentHex: '#FACC15',
          createdAt: 0,
        },
        shadowTex,
        'garbage_truck',
      );
      garbageTruck.position.set(14.5, 0, 12.2);
      garbageTruck.rotation.y = -0.9;
      garbageTruck.userData.drivable = true;
      garbageTruck.userData.vehicleChassis = 'garbage_truck';
      garbageTruck.userData.ruName = 'Мусоровоз (нажми чтобы вести!)';
      garbageTruck.userData.kzName = 'Қоқыс көлігі (жүргізу үшін бас!)';
      group.add(garbageTruck);
      refs.vehicles.push(garbageTruck);

      const cityMoto = createVehicleMesh(
        {
          id: 'city_motorcycle',
          name: 'Быстрый мотоцикл',
          chassis: 'race_car',
          cabinStyle: 'classic',
          mobility: 'wheels',
          toolAttachment: 'cargo_bed',
          colorHex: '#F97316',
          accentHex: '#1E293B',
          createdAt: 0,
        },
        shadowTex,
        'motorcycle',
      );
      cityMoto.position.set(-14.2, 0, 11.4);
      cityMoto.rotation.y = 0.8;
      cityMoto.userData.drivable = true;
      cityMoto.userData.vehicleChassis = 'motorcycle';
      cityMoto.userData.ruName = 'Мотоцикл (нажми чтобы ехать!)';
      cityMoto.userData.kzName = 'Мотоцикл (жүргізу үшін бас!)';
      group.add(cityMoto);
      refs.vehicles.push(cityMoto);

      const station = createPoliceStationMarker(
        POLICE_STATION_DROP_POS.x,
        POLICE_STATION_DROP_POS.z,
        shadowTex,
      );
      group.add(station);
      refs.obstacles.push({
        x: POLICE_STATION_DROP_POS.x,
        z: POLICE_STATION_DROP_POS.z,
        radius: 1.45,
      });

      const donePatrolSet = new Set(policePatrolCompletedIds);
      CITY_PATROL_ITEMS.forEach((item, idx) => {
        if (donePatrolSet.has(item.id)) return;
        const pMesh = createPatrolItemMesh(item, shadowTex);
        group.add(pMesh);
        refs.patrolItems.push(pMesh);
        refs.bobbers.push({ mesh: pMesh, baseY: 0, amp: 0.08, speed: 2.8, phase: idx });
      });

      // Raised Garden Plots in Family City courtyard
      gardenPlots
        .filter((gp) => gp.worldId === 'family_city')
        .forEach((gp) => {
          const pm = createGardenPlotMesh(gp, 0, shadowTex);
          group.add(pm);
          refs.gardenMeshes.set(gp.id, pm);
        });

      const cityPier = createFishingPierAndRig(2.2, 2.2, 0, -0.75);
      group.add(cityPier);
    }

    const bus = createVehicleMesh(
      {
        id: 'city_bus',
        name: 'Школьный автобус',
        chassis: 'bus',
        cabinStyle: 'standard',
        mobility: 'wheels',
        toolAttachment: 'cargo_bed',
        colorHex: '#FACC15',
        accentHex: '#38BDF8',
        createdAt: 0,
      },
      shadowTex,
      'school_bus',
    );
    bus.userData.ruName = 'Автобус';
    bus.userData.kzName = 'Автобус';
    group.add(bus);
    refs.vehicles.push(bus);
    refs.orbiters.push({ mesh: bus, radius: 6.35, speed: 0.42, y: 0, phase: 0 });

    if (worldId === 'construction_city') {
      const siteRig = buildConstructionSiteRig(constructionStage, isNightMode, shadowTex);
      group.add(siteRig);
      refs.constructionSite = siteRig;
      refs.obstacles.push({ x: 0, z: -4.8, radius: 2.35 });

      const craneRig = createInteractiveCraneRig(shadowTex);
      craneRig.root.position.set(CONSTRUCTION_CRANE_ORIGIN.x, 0, CONSTRUCTION_CRANE_ORIGIN.z);
      group.add(craneRig.root);
      refs.craneRig = craneRig;
      refs.obstacles.push({
        x: CONSTRUCTION_CRANE_ORIGIN.x,
        z: CONSTRUCTION_CRANE_ORIGIN.z,
        radius: 1.5,
      });

      // Heavy construction machinery fleet around the site (all drivable!)
      const exc = createVehicleMesh(
        {
          id: 'cc_excavator',
          name: 'Экскаватор',
          chassis: 'excavator',
          cabinStyle: 'standard',
          mobility: 'tracks',
          toolAttachment: 'bucket',
          colorHex: '#F59E0B',
          accentHex: '#1E293B',
          createdAt: 0,
        },
        shadowTex,
        'excavator',
      );
      exc.position.set(-7.6, 0, -3.8);
      exc.rotation.y = 0.8;
      exc.userData.drivable = true;
      exc.userData.vehicleChassis = 'excavator';
      exc.userData.ruName = 'Экскаватор (нажми чтобы копать!)';
      exc.userData.kzName = 'Экскаватор (қазу үшін бас!)';
      group.add(exc);
      refs.vehicles.push(exc);

      const mixer = createVehicleMesh(
        {
          id: 'cc_mixer',
          name: 'Бетономешалка',
          chassis: 'mixer',
          cabinStyle: 'standard',
          mobility: 'wheels',
          toolAttachment: 'cargo_bed',
          colorHex: '#F97316',
          accentHex: '#F8FAFC',
          createdAt: 0,
        },
        shadowTex,
        'mixer',
      );
      mixer.position.set(7.8, 0, -4.4);
      mixer.rotation.y = -0.9;
      mixer.userData.drivable = true;
      mixer.userData.vehicleChassis = 'mixer';
      mixer.userData.ruName = 'Бетономешалка (нажми чтобы вести!)';
      mixer.userData.kzName = 'Бетон араластырғыш (жүргізу үшін бас!)';
      group.add(mixer);
      refs.vehicles.push(mixer);

      const dumpTruck = createVehicleMesh(
        {
          id: 'cc_dump',
          name: 'Самосвал',
          chassis: 'dump_truck',
          cabinStyle: 'standard',
          mobility: 'wheels',
          toolAttachment: 'cargo_bed',
          colorHex: '#EAB308',
          accentHex: '#334155',
          createdAt: 0,
        },
        shadowTex,
        'dump_truck',
      );
      dumpTruck.position.set(7.2, 0, 5.4);
      dumpTruck.rotation.y = -2.2;
      dumpTruck.userData.drivable = true;
      dumpTruck.userData.vehicleChassis = 'dump_truck';
      dumpTruck.userData.ruName = 'Самосвал (нажми чтобы выгрузить!)';
      dumpTruck.userData.kzName = 'Самосвал (түсіру үшін бас!)';
      group.add(dumpTruck);
      refs.vehicles.push(dumpTruck);

      const bulldozer = createVehicleMesh(
        {
          id: 'cc_bulldozer',
          name: 'Бульдозер',
          chassis: 'bulldozer',
          cabinStyle: 'standard',
          mobility: 'tracks',
          toolAttachment: 'bucket',
          colorHex: '#D97706',
          accentHex: '#1E293B',
          createdAt: 0,
        },
        shadowTex,
        'bulldozer',
      );
      bulldozer.position.set(-14.0, 0, -10.5);
      bulldozer.rotation.y = 0.45;
      bulldozer.userData.drivable = true;
      bulldozer.userData.vehicleChassis = 'bulldozer';
      bulldozer.userData.ruName = 'Бульдозер (нажми чтобы вести!)';
      bulldozer.userData.kzName = 'Бульдозер (жүргізу үшін бас!)';
      group.add(bulldozer);
      refs.vehicles.push(bulldozer);

      const craneTruck = createVehicleMesh(
        {
          id: 'cc_crane_truck',
          name: 'Автокран',
          chassis: 'tower_crane',
          cabinStyle: 'standard',
          mobility: 'wheels',
          toolAttachment: 'crane_hook',
          colorHex: '#EAB308',
          accentHex: '#0284C7',
          createdAt: 0,
        },
        shadowTex,
        'crane_truck',
      );
      craneTruck.position.set(14.2, 0, -10.2);
      craneTruck.rotation.y = -0.5;
      craneTruck.userData.drivable = true;
      craneTruck.userData.vehicleChassis = 'crane_truck';
      craneTruck.userData.ruName = 'Автокран (нажми чтобы вести!)';
      craneTruck.userData.kzName = 'Автокран (жүргізу үшін бас!)';
      group.add(craneTruck);
      refs.vehicles.push(craneTruck);

      const deliveredSet = new Set(craneDeliveredCrateIds);
      CONSTRUCTION_CARGO_CRATES.forEach((crateMeta) => {
        const pad = createCargoDropPadMesh(crateMeta);
        group.add(pad);
        const crateMesh = createCargoCrateMesh(crateMeta, shadowTex);
        if (deliveredSet.has(crateMeta.id)) {
          crateMesh.position.set(crateMeta.padX, 0.08, crateMeta.padZ);
          crateMesh.userData.delivered = true;
        }
        group.add(crateMesh);
        refs.craneCrates.push(crateMesh);
      });

      // 5 sequential blueprint pads for Construction City progression
      const stageCoords = [
        { id: 'cc_stage_0', x: -3.2, z: -2.5, color: 0xf97316, ru: 'Место для гаража', kz: 'Гараж орны' },
        { id: 'cc_stage_1', x: 3.5, z: -2.8, color: 0x38bdf8, ru: 'Место для моста', kz: 'Көпір орны' },
        { id: 'cc_stage_2', x: 0, z: -8.6, color: 0xfacc15, ru: 'Стартовая площадка ракеты', kz: 'Зымыран алаңы' },
        { id: 'cc_stage_3', x: -4.4, z: 3.4, color: 0x22c55e, ru: 'Участок дома Салима', kz: 'Сәлім үйінің орны' },
        { id: 'cc_stage_4', x: 4.4, z: 3.4, color: 0xec4899, ru: 'Дворец Сафины', kz: 'Сафина сарайы' },
      ];
      stageCoords.forEach((sc, idx) => {
        if (idx === activeWorldStage) {
          addQuestHotspotBeacon(
            group,
            refs,
            sc.id,
            idx,
            'build_pad',
            sc.x,
            sc.z,
            worldId,
            sc.color,
            sc.ru,
            sc.kz,
          );
        }
      });
    }

    if (worldId === 'construction_city') {
      addDriveCheckpoints(group, refs, worldId, 6.35, 'cc');
    }

    const cat = createAnimalMesh('cat', shadowTex, 'Кошка', 'Мысық');
    cat.position.set(3.2, 0, 2.8);
    cat.userData.roamOriginX = 3.2;
    cat.userData.roamOriginZ = 2.8;
    cat.userData.roamSeed = 0.7;
    group.add(cat);
    refs.animals.push(cat);
    refs.bobbers.push({ mesh: cat, baseY: 0, amp: 0.06, speed: 3.5, phase: 0.5 });

    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: `${worldId}_s1`, x: -4.2, z: 3.8 },
      { id: `${worldId}_s2`, x: 4.5, z: -4.0 },
      { id: `${worldId}_s3`, x: 0, z: -12.5 },
    ]);
    addLayeredCartoonScenery(group, worldId, 38, 23.5, 58, treeCanopy, shadowTex);
  } else if (worldId === 'vehicle_factory') {
    addLayeredCartoonScenery(group, worldId, 22, 18, 32, treeCanopy, shadowTex);
    refs.autoFactory = buildAutoFactoryEnvironment(
      group,
      refs,
      shadowTex,
      isNightMode,
      autoFactoryOrder.step,
      autoFactoryOrder.paintColorHex,
    );
    const track = new THREE.Mesh(
      new THREE.RingGeometry(6.2, 8.6, 48),
      createAsphaltMaterial(),
    );
    track.rotation.x = -Math.PI / 2;
    track.position.y = 0.03;
    group.add(track);
    addDriveCheckpoints(group, refs, worldId, 7.4, 'vf');

    const activeVeh = customVehicles[0] ?? {
      id: 'vf_starter_car',
      name: 'Волшебный гоночный болид',
      chassis: 'race_car',
      cabinStyle: 'classic',
      mobility: 'wheels',
      toolAttachment: 'cargo_bed',
      colorHex: '#0EA5E9',
      accentHex: '#FACC15',
      createdAt: 0,
    };
    const vMesh = createVehicleMesh(activeVeh, shadowTex);
    vMesh.position.set(7.4, 0, 0);
    vMesh.userData.drivable = true;
    vMesh.userData.ruName = `${activeVeh.name} (нажми чтобы ехать!)`;
    vMesh.userData.kzName = `${activeVeh.name} (жүргізу үшін бас!)`;
    group.add(vMesh);
    refs.drivableVehicle = vMesh;
    refs.vehicles.push(vMesh);
    refs.orbiters.push({ mesh: vMesh, radius: 7.4, speed: 0.52, y: 0, phase: 0 });
    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: 'vf_s1', x: -5.5, z: -2.5 },
      { id: 'vf_s2', x: 5.5, z: 2.5 },
    ]);
  } else if (worldId === 'robot_workshop') {
    addLayeredCartoonScenery(group, worldId, 18, 17, 30, 0x6366f1, shadowTex);
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 5.0, 0.25, 24),
      createClearcoatMaterial(0x1e293b, 0.55, 0.22),
    );
    pad.position.set(0, 0.12, -3.5);
    group.add(pad);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.1, 8, 32),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.1,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.3, -3.5);
    group.add(ring);
    refs.rotators.push({ mesh: ring, speed: 0.7 });

    const workshopRobots: Array<{
      role: 'helper' | 'builder' | 'welder' | 'firefighter' | 'delivery' | 'robo_pet';
      color: string;
      x: number;
      z: number;
      ru: string;
      kz: string;
    }> = [
      { role: 'helper', color: '#0EA5E9', x: -2.4, z: -3.2, ru: 'Робот-Помощник Спарк', kz: 'Спарк көмекші роботы' },
      { role: 'builder', color: '#F59E0B', x: 2.4, z: -3.2, ru: 'Робот-Строитель', kz: 'Құрылысшы робот' },
      { role: 'welder', color: '#EF4444', x: 0, z: -5.2, ru: 'Робот-Сварщик', kz: 'Дәнекерлеуші робот' },
      { role: 'firefighter', color: '#DC2626', x: -4.2, z: -0.6, ru: 'Пожарный Робот', kz: 'Өрт сөндіруші робот' },
      { role: 'delivery', color: '#10B981', x: 4.2, z: -0.6, ru: 'Робот-Доставщик', kz: 'Жеткізуші робот' },
      { role: 'robo_pet', color: '#EC4899', x: 1.4, z: -0.8, ru: 'Робо-Питомец Пип', kz: 'Пип робо-досы' },
    ];
    workshopRobots.forEach((rb, idx) => {
      const rMesh = buildDetailedRobotMesh(rb.role, rb.color, shadowTex, rb.ru, rb.kz);
      rMesh.position.set(rb.x, rb.z <= -2 ? 0.25 : 0, rb.z);
      rMesh.rotation.y = (idx - 2.5) * 0.28;
      group.add(rMesh);
      refs.robots.push(rMesh);
    });

    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: 'rw_s1', x: -4.2, z: -3.5 },
      { id: 'rw_s2', x: 4.2, z: -3.5 },
    ]);
  } else if (worldId === 'vet_clinic') {
    addLayeredCartoonScenery(group, worldId, 22, 16, 28, treeCanopy, shadowTex);
    const clinic = buildCityBuildingMesh(
      {
        id: 'vet_building',
        buildingType: 'hospital',
        worldId: 'family_city',
        label: 'Ветклиника',
        x: 0,
        y: groundHeightAt(0, -8.5, worldId),
        z: -8.5,
        rotationY: 0,
        colorHex: '#14B8A6',
        scale: 1.2,
        createdBy: 'safina',
        updatedAt: 0,
      },
      false,
      isNightMode,
      refs.pendulums,
    );
    group.add(clinic);
    refs.obstacles.push({ x: 0, z: -8.5, radius: 1.95 });

    // Courtyard Vet Examination Table, Scale & Water Bowl Station
    const examStation = new THREE.Group();
    const vetY = groundHeightAt(-4.8, -5.2, worldId);
    examStation.position.set(-4.8, vetY, -5.2);
    examStation.userData.interactiveType = 'vet_station';
    examStation.userData.ruName = 'Стол осмотра доктора Сафины';
    examStation.userData.kzName = 'Сафина дәрігердің тексеру үстелі';
    const tableTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.14, 1.05),
      createClearcoatMaterial(0xffffff, 0.15, 0.2),
    );
    tableTop.position.y = 0.78;
    const tableLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.24, 0.75, 10),
      createClearcoatMaterial(0x14b8a6, 0.3, 0.25),
    );
    tableLeg.position.y = 0.38;
    const medCross = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.12, 0.12),
      createClearcoatMaterial(0xef4444, 0.2, 0.25),
    );
    medCross.position.set(0, 0.9, 0);
    examStation.add(tableTop, tableLeg, medCross);
    group.add(examStation);

    const vetPatients: Array<{
      kind: AnimalSpeciesKind;
      x: number;
      z: number;
      ru: string;
      kz: string;
      seed: number;
    }> = [
      { kind: 'cat', x: -3.0, z: -2.4, ru: 'Котёнок Мурка', kz: 'Мурка мысық', seed: 0.2 },
      { kind: 'puppy', x: 0, z: -2.8, ru: 'Щенок Бобик', kz: 'Бобик күшік', seed: 1.4 },
      { kind: 'rabbit', x: 3.0, z: -2.4, ru: 'Кролик Пушок', kz: 'Үлпілдек қоян', seed: 2.6 },
      { kind: 'fox', x: -5.0, z: 0.4, ru: 'Лисёнок Рыжик', kz: 'Қызыл түлкі', seed: 3.3 },
      { kind: 'hedgehog', x: 4.8, z: 0.2, ru: 'Ёжик Колючка', kz: 'Кірпі дос', seed: 4.1 },
    ];
    vetPatients.forEach((vp, idx) => {
      const m = createAnimalMesh(vp.kind, shadowTex, vp.ru, vp.kz);
      m.position.set(vp.x, groundHeightAt(vp.x, vp.z, worldId), vp.z);
      m.userData.roamOriginX = vp.x;
      m.userData.roamOriginZ = vp.z;
      m.userData.roamSeed = vp.seed;
      group.add(m);
      refs.animals.push(m);
      refs.bobbers.push({ mesh: m, baseY: m.position.y, amp: 0.06, speed: 3 + idx * 0.2, phase: idx });
    });

    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: 'vet_s1', x: -4.5, z: 1.8 },
      { id: 'vet_s2', x: 4.5, z: 1.8 },
    ]);
  } else if (worldId === 'insects_nature') {
    addLayeredCartoonScenery(group, worldId, 24, 15, 28, treeCanopy, shadowTex);
    addLivingButterfliesAndBirds(group, refs, shadowTex);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = 4.2 + (i % 3) * 1.6;
      const fx = Math.cos(a) * r;
      const fz = Math.sin(a) * r - 2;
      const bud = buildBloomFlowerBud(
        `nat_bud_${i}`,
        fx,
        fz,
        worldId,
        [0xec4899, 0xfacc15, 0x38bdf8, 0xf97316][i % 4],
      );
      group.add(bud);
    }

    const insectSpecs: Array<{
      species: 'butterfly' | 'bee' | 'ladybug' | 'ant' | 'dragonfly' | 'beetle' | 'caterpillar' | 'firefly';
      color: string;
      x: number;
      z: number;
      ru: string;
      kz: string;
      flies: boolean;
    }> = [
      { species: 'butterfly', color: '#EC4899', x: -3.2, z: -2.0, ru: 'Бабочка-Красавица', kz: 'Сұлу көбелек', flies: true },
      { species: 'bee', color: '#FACC15', x: 2.8, z: -2.4, ru: 'Трудолюбивая Пчёлка', kz: 'Еңбекқор ара', flies: true },
      { species: 'ladybug', color: '#EF4444', x: -1.8, z: -4.2, ru: 'Божья коровка', kz: 'Қанқыз', flies: false },
      { species: 'ant', color: '#B45309', x: 1.8, z: -4.2, ru: 'Муравей-Строитель', kz: 'Құрылысшы құмырсқа', flies: false },
      { species: 'dragonfly', color: '#06B6D4', x: -4.6, z: -0.6, ru: 'Стрекоза', kz: 'Инелік', flies: true },
      { species: 'beetle', color: '#10B981', x: 4.5, z: -0.4, ru: 'Изумрудный Жук', kz: 'Зүмірет қоңыз', flies: false },
      { species: 'caterpillar', color: '#84CC16', x: 0, z: -5.4, ru: 'Гусеница Листик', kz: 'Жапырақ жұлдызқұрты', flies: false },
      { species: 'firefly', color: '#FDE047', x: 0.4, z: -1.6, ru: 'Светлячок', kz: 'Жарық қоңыз', flies: true },
    ];
    insectSpecs.forEach((ins, idx) => {
      const m = buildDetailedInsectMesh(ins.species, ins.color, shadowTex, ins.ru, ins.kz);
      const gy = groundHeightAt(ins.x, ins.z, worldId);
      m.position.set(ins.x, gy, ins.z);
      m.rotation.y = idx * 0.8;
      group.add(m);
      refs.animals.push(m);
      if (ins.flies) {
        refs.bobbers.push({ mesh: m, baseY: gy, amp: 0.24, speed: 3.4, phase: idx * 0.9 });
      }
    });

    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: 'ins_s1', x: -3.2, z: 2.5 },
      { id: 'ins_s2', x: 3.2, z: -5 },
    ]);
  } else if (worldId === 'dino_valley') {
    // 3x Sculpted Dino Valley: Volcano + Biocrystal Cave + Ancient Barrier + 12-Quest Deep Expedition!
    addLayeredCartoonScenery(group, worldId, 44, 21, 56, 0x16a34a, shadowTex);

    const volcanoX = -15.5;
    const volcanoZ = -21;
    const volcanoGroup = new THREE.Group();
    volcanoGroup.position.set(volcanoX, groundHeightAt(volcanoX, volcanoZ, worldId), volcanoZ);
    const rockMat = createStoneRockMaterial('#7C5838', '#523A24');
    const baseSlope = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 8.2, 3.8, 14), rockMat);
    baseSlope.position.y = 1.8;
    baseSlope.castShadow = true;
    volcanoGroup.add(baseSlope);

    const upperCone = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 5.0, 5.2, 14), rockMat);
    upperCone.position.y = 6.2;
    upperCone.castShadow = true;
    volcanoGroup.add(upperCone);

    const lavaGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.85, 0.38, 16),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 1.5,
      }),
    );
    lavaGlow.position.y = 8.6;
    volcanoGroup.add(lavaGlow);

    for (let s = 0; s < 3; s++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.85 + s * 0.25, 10, 8),
        new THREE.MeshStandardMaterial({
          color: 0xf1f5f9,
          transparent: true,
          opacity: 0.72,
          roughness: 0.9,
        }),
      );
      puff.position.set((s - 1) * 0.45, 9.8 + s * 1.1, 0);
      volcanoGroup.add(puff);
      refs.bobbers.push({ mesh: puff, baseY: 9.8 + s * 1.1, amp: 0.35, speed: 1.6, phase: s });
    }
    group.add(volcanoGroup);
    refs.obstacles.push({ x: volcanoX, z: volcanoZ, radius: 6.2 });

    // Volcanic Biocrystal Cave glowing intensely at night (x: -24, z: -12)
    const caveX = -24;
    const caveZ = -12;
    const caveGroup = new THREE.Group();
    caveGroup.position.set(caveX, groundHeightAt(caveX, caveZ, worldId), caveZ);
    const caveArch = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.95, 8, 14, Math.PI), rockMat);
    caveArch.position.y = 0.8;
    caveArch.castShadow = true;
    caveGroup.add(caveArch);

    [0x22d3ee, 0xc084fc, 0x34d399].forEach((cHex, idx) => {
      const crystalMat = new THREE.MeshStandardMaterial({
        color: cHex,
        emissive: cHex,
        emissiveIntensity: isNightMode ? 2.2 : 0.75,
        roughness: 0.16,
      });
      refs.biocrystalMats.push(crystalMat);
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.55 + idx * 0.12, 0), crystalMat);
      crystal.scale.set(0.65, 1.8, 0.65);
      crystal.position.set((idx - 1) * 1.2, 1.1 + (idx % 2) * 0.4, 0.2);
      crystal.rotation.z = (idx - 1) * 0.25;
      caveGroup.add(crystal);
    });
    group.add(caveGroup);

    // Towering Ancient Crystal Barrier at far north canyon (x: 0, z: -34)
    const barrierGroup = new THREE.Group();
    barrierGroup.position.set(0, groundHeightAt(0, -34, worldId), -34);
    const barrierMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 1.2,
      transparent: true,
      opacity: dinoQuestIds.includes('dino_12') ? 0.22 : 0.82,
      roughness: 0.12,
    });
    refs.biocrystalMats.push(barrierMat);
    const barrierWall = new THREE.Mesh(new THREE.BoxGeometry(8.5, 4.4, 0.9), barrierMat);
    barrierWall.position.y = 2.2;
    barrierGroup.add(barrierWall);
    group.add(barrierGroup);
    refs.dinoBarrier = barrierGroup;

    // Animated PBR River spanning the 3x valley (z ≈ -5.2)
    const river = new THREE.Mesh(
      new THREE.PlaneGeometry(116, 4.5, 36, 6),
      createAnimatedWaterMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, opacity: 0.85 }),
    );
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, -0.18, -5.2);
    river.userData.interactiveType = 'water';
    group.add(river);
    refs.waterPlane = river;

    const dinoPier = createFishingPierAndRig(5.5, -2.8, groundHeightAt(5.5, -2.8, worldId), Math.PI);
    group.add(dinoPier);

    // Scenic waterfall cliff cascade on the right bank
    const cliff = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.2, 3.4), rockMat);
    cliff.position.set(14.5, groundHeightAt(14.5, -6.5, worldId) + 2.4, -6.5);
    cliff.castShadow = true;
    group.add(cliff);
    refs.obstacles.push({ x: 14.5, z: -6.5, radius: 2.5 });
    const waterfallSheet = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 4.8, 4, 10),
      createAnimatedWaterMaterial({ color: 0x7dd3fc, opacity: 0.8 }),
    );
    waterfallSheet.position.set(14.5, groundHeightAt(14.5, -6.5, worldId) + 2.2, -4.75);
    waterfallSheet.userData.interactiveType = 'water';
    group.add(waterfallSheet);

    // Wooden Dino Bridge (unlocked or ghostly outline until Stage 4 completed)
    const bridgeBuilt = activeWorldStage >= 4 || dinoQuestIds.includes('dino_7');
    const bridgeMat = bridgeBuilt
      ? createWoodBarkMaterial('#92400E', '#451A03')
      : new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.38,
          roughness: 0.6,
        });
    const riverBridge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 5.4), bridgeMat);
    riverBridge.position.set(0.5, 0.14, -5.2);
    riverBridge.castShadow = bridgeBuilt;
    riverBridge.userData.interactiveType = bridgeBuilt ? 'bridge' : 'quest_hotspot';
    riverBridge.userData.hotspotId = 'dino_stage_3';
    riverBridge.userData.stageIndex = 3;
    riverBridge.userData.ruName = bridgeBuilt ? 'Мостик через реку' : 'Построить мост через реку!';
    riverBridge.userData.kzName = bridgeBuilt ? 'Өзен үстіндегі көпір' : 'Өзенге көпір салу!';
    group.add(riverBridge);

    // Dino footprints along sandy trail (Stage 0)
    const footprintMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.9 });
    for (let p = 0; p < 5; p++) {
      const fx = -2.2 + Math.sin(p * 0.7) * 0.8;
      const fz = 3.5 - p * 1.3;
      const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.05, 8), footprintMat);
      fp.position.set(fx, groundHeightAt(fx, fz, worldId) + 0.03, fz);
      fp.userData.interactiveType = 'quest_hotspot';
      fp.userData.hotspotId = 'dino_stage_0';
      fp.userData.stageIndex = 0;
      group.add(fp);
    }

    // Cozy mossy nest + hatching dino eggs (Stage 2)
    const nest = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.28, 8, 22),
      createWoodBarkMaterial('#A16207', '#713F12'),
    );
    nest.rotation.x = Math.PI / 2;
    nest.position.set(4.5, groundHeightAt(4.5, -0.5, worldId) + 0.12, -0.5);
    group.add(nest);

    [
      { x: 3.8, z: -0.2, color: 0xfef08a, id: 'egg_1' },
      { x: 5.1, z: -0.4, color: 0xa7f3d0, id: 'egg_2' },
      { x: 4.4, z: -1.3, color: 0xfbcfe8, id: 'egg_3' },
    ].forEach((egg, i) => {
      const gy = groundHeightAt(egg.x, egg.z, worldId);
      const eggMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 16, 14),
        createClearcoatMaterial(egg.color, 0.05, 0.24),
      );
      eggMesh.scale.set(0.85, 1.25, 0.85);
      eggMesh.position.set(egg.x, gy + 0.62, egg.z);
      eggMesh.castShadow = true;
      eggMesh.userData.interactiveType = 'dino_egg';
      eggMesh.userData.eggId = egg.id;
      group.add(eggMesh);
      refs.bobbers.push({ mesh: eggMesh, baseY: gy + 0.62, amp: 0.08, speed: 3, phase: i });
    });

    // Treasure chest across the river!
    const dinoChest = buildInteractiveTreasureChest(5.2, -9.2, worldId);
    group.add(dinoChest);

    // Full Prehistoric Dinosaur Ecosystem spread across 3x Valley
    const dinoSpecs: Array<{
      kind: AnimalSpeciesKind;
      x: number;
      z: number;
      rot: number;
      scale: number;
      ru: string;
      kz: string;
      sky?: boolean;
      nocturnal?: boolean;
    }> = [
      { kind: 'triceratops', x: -6.2, z: 2.2, rot: 0.5, scale: 1.32, ru: 'Трицератопс', kz: 'Трицератопс' },
      { kind: 'dino', x: -0.5, z: -8.5, rot: -0.3, scale: 0.85, ru: 'Малыш Дино', kz: 'Балапан Дино' },
      { kind: 'trex', x: -11.5, z: -15.2, rot: 0.7, scale: 1.38, ru: 'Тираннозавр Рекс', kz: 'Тираннозавр Рекс', nocturnal: true },
      { kind: 'brachiosaurus', x: 11.4, z: -13.8, rot: -0.6, scale: 1.45, ru: 'Брахиозавр', kz: 'Брахиозавр' },
      { kind: 'stegosaurus', x: 7.4, z: 3.2, rot: -1.1, scale: 1.22, ru: 'Стегозавр', kz: 'Стегозавр' },
      { kind: 'velociraptor', x: -3.2, z: -2.0, rot: 0.4, scale: 0.96, ru: 'Велоцираптор-разведчик', kz: 'Барлаушы велоцираптор', nocturnal: true },
      { kind: 'ankylosaurus', x: 16.4, z: 8.5, rot: -0.5, scale: 1.18, ru: 'Анкилозавр', kz: 'Анкилозавр' },
      { kind: 'pteranodon', x: 0, z: -8.0, rot: 0, scale: 1.15, ru: 'Птеранодон', kz: 'Птеранодон', sky: true },
    ];
    dinoSpecs.forEach((ds, idx) => {
      const dm = createAnimalMesh(ds.kind, shadowTex, ds.ru, ds.kz);
      const gy = ds.sky ? 6.2 : groundHeightAt(ds.x, ds.z, worldId);
      dm.position.set(ds.x, gy, ds.z);
      dm.rotation.y = ds.rot;
      dm.scale.setScalar(ds.scale);
      dm.userData.isDinosaur = true;
      dm.userData.isNocturnal = Boolean(ds.nocturnal);
      dm.userData.roamOriginX = ds.x;
      dm.userData.roamOriginZ = ds.z;
      dm.userData.roamSeed = idx * 1.1;
      group.add(dm);
      refs.animals.push(dm);
      if (ds.sky) {
        refs.orbiters.push({ mesh: dm, radius: 10.5, speed: 0.55, y: 6.4, phase: idx });
      } else {
        refs.bobbers.push({ mesh: dm, baseY: gy, amp: 0.05, speed: 2.2 + idx * 0.2, phase: idx * 0.7 });
      }
    });

    // 12 Deep Expedition Quests across Dino Valley
    const doneDinoSet = new Set(dinoQuestIds);
    DINO_VALLEY_QUESTS.forEach((dq, idx) => {
      if (doneDinoSet.has(dq.id)) return;
      const beacon = new THREE.Group();
      const bY = groundHeightAt(dq.x, dq.z, worldId);
      beacon.position.set(dq.x, bY, dq.z);
      beacon.userData.interactiveType = 'deep_quest_hotspot';
      beacon.userData.deepWorld = 'dino_valley';
      beacon.userData.deepQuestId = dq.id;
      beacon.userData.ruName = dq.ruTitle;
      beacon.userData.kzName = dq.kzTitle;

      const bCol = dq.prefersNight ? 0xc084fc : 0xfacc15;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.65, 0.9, 20),
        new THREE.MeshBasicMaterial({ color: bCol, transparent: true, opacity: 0.65, side: THREE.DoubleSide }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      beacon.add(ring);

      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32, 0),
        new THREE.MeshStandardMaterial({ color: bCol, emissive: bCol, emissiveIntensity: 0.95 }),
      );
      orb.position.y = 1.08;
      beacon.add(orb);
      refs.rotators.push({ mesh: orb, speed: 1.7 });
      refs.bobbers.push({ mesh: orb, baseY: 1.08, amp: 0.16, speed: 3.1, phase: idx });
      group.add(beacon);
    });

    // Active 5-stage hotspot marker (preserved for macro progression)
    const dinoStages = [
      { x: -2.0, z: 2.2, color: 0xfacc15, ru: 'Следы динозавров', kz: 'Динозавр іздері' },
      { x: -4.2, z: -1.8, color: 0xf97316, ru: 'Раскопки окаменелостей', kz: 'Қазба орны' },
      { x: 4.5, z: -0.5, color: 0x22c55e, ru: 'Покормить малыша Дино', kz: 'Дино балапанын тамақтандыр' },
      { x: 0.5, z: -3.2, color: 0x38bdf8, ru: 'Построить мост через реку', kz: 'Көпір салу' },
      { x: -0.5, z: -8.5, color: 0xec4899, ru: 'Спасти потерявшегося Дино', kz: 'Жоғалған Диноны құтқар' },
    ];
    dinoStages.forEach((ds, idx) => {
      if (idx === activeWorldStage) {
        addQuestHotspotBeacon(
          group,
          refs,
          `dino_stage_${idx}`,
          idx,
          'dino_quest',
          ds.x,
          ds.z,
          worldId,
          ds.color,
          ds.ru,
          ds.kz,
        );
      }
    });

    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: 'dino_s1', x: -3.2, z: 3.4 },
      { id: 'dino_s2', x: 3.5, z: -1.8 },
      { id: 'dino_s3', x: -4.2, z: -8.5 },
    ]);
  } else if (worldId === 'magic_kingdom') {
    addLayeredCartoonScenery(group, worldId, 28, 16, 30, treeCanopy, shadowTex);
    addLivingButterfliesAndBirds(group, refs, shadowTex);
    addRainbowArch(group, -13);

    const castle = buildCityBuildingMesh(
      {
        id: 'mk_castle',
        buildingType: 'castle',
        worldId: 'family_city',
        label: 'Волшебный замок',
        x: 0,
        y: groundHeightAt(0, -9, worldId),
        z: -9,
        rotationY: 0,
        colorHex: '#EC4899',
        scale: 1.35,
        createdBy: 'safina',
        updatedAt: 0,
      },
      false,
      isNightMode,
      refs.pendulums,
    );
    group.add(castle);
    refs.obstacles.push({ x: 0, z: -9, radius: 2.3 });

    const unicorn = createAnimalMesh('unicorn', shadowTex, 'Единорог', 'Жалғызмүйіз');
    unicorn.position.set(3.5, groundHeightAt(3.5, -2, worldId), -2);
    unicorn.rotation.y = -0.5;
    unicorn.userData.roamOriginX = 3.5;
    unicorn.userData.roamOriginZ = -2;
    unicorn.userData.roamSeed = 1.1;
    group.add(unicorn);
    refs.animals.push(unicorn);
    refs.bobbers.push({
      mesh: unicorn,
      baseY: unicorn.position.y,
      amp: 0.1,
      speed: 3,
      phase: 0,
    });

    const rainbowColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0x8b5cf6];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const fx = Math.cos(angle) * 5.2;
      const fz = Math.sin(angle) * 5.2 - 2;
      const bud = buildBloomFlowerBud(
        `mk_bud_${i}`,
        fx,
        fz,
        worldId,
        rainbowColors[i % rainbowColors.length],
      );
      group.add(bud);
    }

    const mkChest = buildInteractiveTreasureChest(-4.8, -5.5, worldId);
    group.add(mkChest);

    const mkStages = [
      { x: -3.6, z: 1.5, color: 0xf472b6, ru: 'Разбудить сад палочкой', kz: 'Сиқырлы бақты оят' },
      { x: 0, z: -2.0, color: 0x38bdf8, ru: 'Собрать радужные кристаллы', kz: 'Кемпірқосақ кристалдарын жина' },
      { x: 0, z: -6.5, color: 0xfacc15, ru: 'Украсить замок звёздами', kz: 'Қамалды жұлдыздармен безендір' },
      { x: 3.5, z: -2.0, color: 0xc084fc, ru: 'Прогулка с единорогом', kz: 'Жалғызмүйізбен серуен' },
      { x: 0, z: 1.2, color: 0xfb7185, ru: 'Праздничный салют!', kz: 'Мерекелік отшашу!' },
    ];
    mkStages.forEach((ms, idx) => {
      if (idx === activeWorldStage) {
        addQuestHotspotBeacon(
          group,
          refs,
          `mk_stage_${idx}`,
          idx,
          'magic_quest',
          ms.x,
          ms.z,
          worldId,
          ms.color,
          ms.ru,
          ms.kz,
        );
      }
    });

    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: 'mk_s1', x: -3.8, z: 2.2 },
      { id: 'mk_s2', x: 3.8, z: 2.2 },
      { id: 'mk_s3', x: 0, z: -4.2 },
    ]);
  } else if (worldId === 'block_workshop') {
    // Open Chunked Voxel World: chunk meshes + living wildlife + rideable horse & magic carpet + bonus stars!
    addLivingButterfliesAndBirds(group, refs, shadowTex);

    const workshopAnimals: Array<{
      kind: 'rabbit' | 'sheep' | 'puppy' | 'horse';
      x: number;
      z: number;
      ru: string;
      kz: string;
      drivable?: boolean;
    }> = [
      { kind: 'rabbit', x: -6.5, z: -2.2, ru: 'Кролик Прыг-Скок', kz: 'Секіргіш қоян' },
      { kind: 'sheep', x: 6.4, z: -3.2, ru: 'Овечка Облачко', kz: 'Бұлт қозы' },
      { kind: 'puppy', x: -3.4, z: 5.4, ru: 'Щенок Дружок', kz: 'Адал күшік' },
      { kind: 'horse', x: 6.8, z: 5.2, ru: 'Конь Ветерок (нажми чтобы ехать!)', kz: 'Жел тұлпар (міну үшін бас!)', drivable: true },
    ];

    workshopAnimals.forEach((wa, idx) => {
      const m = createAnimalMesh(wa.kind, shadowTex, wa.ru, wa.kz);
      m.position.set(wa.x, 0, wa.z);
      m.userData.roamOriginX = wa.x;
      m.userData.roamOriginZ = wa.z;
      m.userData.roamSeed = idx * 2.1;
      if (wa.drivable) {
        m.userData.drivable = true;
        m.userData.vehicleKind = 'horse';
      }
      group.add(m);
      refs.animals.push(m);
    });

    // Rideable Magic Boat-Carpet right beside the starter meadow plaza
    const magicCarpet = new THREE.Group();
    magicCarpet.position.set(-6.2, 0.24, 5.2);
    magicCarpet.userData.interactiveType = 'vehicle';
    magicCarpet.userData.drivable = true;
    magicCarpet.userData.vehicleKind = 'magic_carpet';
    magicCarpet.userData.ruName = 'Волшебный ковёр-лодка (жми WASD!)';
    magicCarpet.userData.kzName = 'Сиқырлы кілем-қайық (жүргізу үшін бас!)';
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.16, 2.35),
      createClearcoatMaterial(0x7c3aed, 0.22, 0.2),
    );
    deck.castShadow = true;
    magicCarpet.add(deck);
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(1.66, 0.12, 2.46),
      createClearcoatMaterial(0xfbbf24, 0.55, 0.22),
    );
    trim.position.y = -0.02;
    magicCarpet.add(trim);
    const seat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.48, 0.22, 12),
      createClearcoatMaterial(0xec4899, 0.15, 0.35),
    );
    seat.position.y = 0.18;
    magicCarpet.add(seat);
    group.add(magicCarpet);
    refs.drivableVehicle = magicCarpet;
    refs.bobbers.push({ mesh: magicCarpet, baseY: 0.24, amp: 0.08, speed: 2.4, phase: 0.4 });

    if (blueprintGhostBlocks.length > 0) {
      blueprintGhostBlocks.forEach((gb) => {
        const ghost = buildBlockMesh(gb, isNightMode, true);
        ghost.position.set(gb.x + 0.5, gb.y + 0.5, gb.z + 0.5);
        group.add(ghost);
      });
    }

    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: 'bw_s1', x: -7.5, z: -7.2 },
      { id: 'bw_s2', x: 7.5, z: -7.2 },
    ]);
  } else if (worldId === 'underwater') {
    // Drivable Yellow Bathyscaphe with real SpotLight searchlight!
    const sub = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.95, 2.2, 10, 16),
      createClearcoatMaterial(0xfacc15, 0.24, 0.22),
    );
    hull.rotation.x = Math.PI / 2;
    sub.add(hull);
    const glassDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 16, 12),
      new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        roughness: 0.08,
        clearcoat: 1,
        transparent: true,
        opacity: 0.58,
      }),
    );
    glassDome.position.set(0, 0.65, 0.2);
    sub.add(glassDome);

    const spotlightTarget = new THREE.Object3D();
    spotlightTarget.position.set(0, 0.2, 9.5);
    sub.add(spotlightTarget);
    const subSpot = new THREE.SpotLight(0xe0f2fe, 4.5, 26, Math.PI / 5, 0.45, 1.1);
    subSpot.position.set(0, 0.5, 1.35);
    subSpot.target = spotlightTarget;
    sub.add(subSpot);
    refs.subSpotlight = subSpot;

    sub.position.set(-4.5, 0.85, -2.5);
    sub.userData.interactiveType = 'vehicle';
    sub.userData.drivable = true;
    sub.userData.vehicleChassis = 'sub';
    sub.userData.ruName = 'Батискаф (нажми чтобы управлять и светить!)';
    sub.userData.kzName = 'Батискаф (басқару және жарық жағу!)';
    group.add(sub);
    refs.drivableVehicle = sub;
    refs.vehicles.push(sub);

    // Tall swaying Kelp Forest hiding spots (stealth against patrolling sharks)
    const kelpMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.65 });
    const kelpSpots = [
      { x: -10.5, z: -8.0, radius: 3.1 },
      { x: 10.8, z: -13.5, radius: 3.2 },
      { x: -12.0, z: -24.0, radius: 3.4 },
      { x: 7.5, z: -27.5, radius: 3.1 },
    ];
    kelpSpots.forEach((ks, kIdx) => {
      const kGroup = new THREE.Group();
      const gy = groundHeightAt(ks.x, ks.z, worldId);
      kGroup.position.set(ks.x, gy, ks.z);
      kGroup.userData.isHidingSpot = true;
      for (let b = 0; b < 7; b++) {
        const ang = (b / 7) * Math.PI * 2;
        const blade = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 3.2 + (b % 3) * 0.7, 4, 8), kelpMat);
        blade.position.set(Math.cos(ang) * 0.9, 1.8, Math.sin(ang) * 0.9);
        kGroup.add(blade);
      }
      group.add(kGroup);
      refs.swayers.push({ mesh: kGroup, amp: 0.08, speed: 1.5, phase: kIdx });
      refs.kelpHidingSpots.push(ks);
    });

    // Bioluminescent Coral Reefs & Deep Abyss Crystal Cave Arch (x: 20, z: -24)
    const coralPalette = [0xf472b6, 0xfb923c, 0x34d399, 0xa855f7, 0x22d3ee];
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const r = 10 + (i % 4) * 6;
      const cx = Math.cos(a) * r;
      const cz = Math.sin(a) * r;
      const col = coralPalette[i % coralPalette.length];
      const coralMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.25,
        roughness: 0.55,
      });
      refs.bioluminescentMats.push(coralMat);
      const coral = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.28, 1.1 + (i % 3) * 0.45, 6, 10),
        coralMat,
      );
      coral.position.set(cx, groundHeightAt(cx, cz, worldId) + 0.65, cz);
      group.add(coral);
    }

    const abyssArch = new THREE.Group();
    abyssArch.position.set(18, groundHeightAt(18, -24, worldId), -24);
    const archMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.85,
      roughness: 0.25,
    });
    refs.bioluminescentMats.push(archMat);
    const archTorus = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.75, 8, 18, Math.PI), archMat);
    archTorus.position.y = 0.6;
    abyssArch.add(archTorus);
    group.add(abyssArch);

    // Rich Marine Wildlife: Dolphin, Sharks, Sea Turtles, Manta Rays & Glowing Jellyfish!
    const dolphin = createAnimalMesh('dolphin', shadowTex, 'Дельфин', 'Дельфин');
    dolphin.position.set(4, 1.2, -3);
    group.add(dolphin);
    refs.animals.push(dolphin);
    refs.orbiters.push({ mesh: dolphin, radius: 6.5, speed: 0.65, y: 1.5, phase: 1.2 });

    [
      { x: 10, z: -10, phase: 0 },
      { x: -10, z: -22, phase: 2.5 },
    ].forEach((sh) => {
      const shark = createAnimalMesh('shark', shadowTex, 'Рифовая акула', 'Акула');
      shark.position.set(sh.x, 1.2, sh.z);
      shark.userData.patrolOriginX = sh.x;
      shark.userData.patrolOriginZ = sh.z;
      shark.userData.patrolPhase = sh.phase;
      group.add(shark);
      refs.sharks.push(shark);
      refs.animals.push(shark);
    });

    const turtle = createAnimalMesh('sea_turtle', shadowTex, 'Морская черепаха', 'Теңіз тасбақасы');
    turtle.position.set(-7, 1.1, 4);
    group.add(turtle);
    refs.animals.push(turtle);
    refs.orbiters.push({ mesh: turtle, radius: 8.5, speed: 0.35, y: 1.1, phase: 0.8 });

    const manta = createAnimalMesh('manta_ray', shadowTex, 'Морской скат', 'Теңіз скаты');
    manta.position.set(6, 2.2, -16);
    group.add(manta);
    refs.animals.push(manta);
    refs.orbiters.push({ mesh: manta, radius: 9.5, speed: 0.45, y: 2.1, phase: 3.1 });

    for (let j = 0; j < 4; j++) {
      const jf = createAnimalMesh('jellyfish', shadowTex, 'Светящаяся медуза', 'Жарқыраған медуза');
      const jx = -14 + j * 9.5;
      const jz = -14 - (j % 2) * 8;
      jf.position.set(jx, 2.4, jz);
      jf.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
          refs.bioluminescentMats.push(obj.material);
        }
      });
      group.add(jf);
      refs.animals.push(jf);
      refs.bobbers.push({ mesh: jf, baseY: 2.4, amp: 0.45, speed: 1.8, phase: j * 1.1 });
    }

    // Glowing Helper-Fish Companion (always swimming, softly lights up dark zones once uw_6 completed!)
    const helperFishGroup = new THREE.Group();
    const hfMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x22d3ee,
      emissiveIntensity: underwaterQuestIds.includes('uw_6') ? 1.8 : 0.75,
      roughness: 0.18,
    });
    refs.bioluminescentMats.push(hfMat);
    const hfBody = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), hfMat);
    hfBody.scale.set(0.85, 0.9, 1.4);
    helperFishGroup.add(hfBody);
    const hfTail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.28, 6), hfMat);
    hfTail.rotation.x = Math.PI / 2;
    hfTail.position.z = -0.38;
    helperFishGroup.add(hfTail);
    const hfLight = new THREE.PointLight(0x38bdf8, underwaterQuestIds.includes('uw_6') ? 2.4 : 0.9, 10);
    helperFishGroup.add(hfLight);
    helperFishGroup.position.set(2.2, 1.35, 1.5);
    helperFishGroup.userData.isHelperFish = true;
    helperFishGroup.userData.tamed = underwaterQuestIds.includes('uw_6');
    group.add(helperFishGroup);
    refs.helperFish = helperFishGroup;

    // 10 Deep Underwater Expedition Quests
    const doneUwSet = new Set(underwaterQuestIds);
    UNDERWATER_QUESTS.forEach((uq, idx) => {
      if (doneUwSet.has(uq.id)) return;
      const beacon = new THREE.Group();
      const bY = groundHeightAt(uq.x, uq.z, worldId);
      beacon.position.set(uq.x, bY, uq.z);
      beacon.userData.interactiveType = 'deep_quest_hotspot';
      beacon.userData.deepWorld = 'underwater';
      beacon.userData.deepQuestId = uq.id;
      beacon.userData.ruName = uq.ruTitle;
      beacon.userData.kzName = uq.kzTitle;

      const uMat = new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.1,
      });
      refs.bioluminescentMats.push(uMat);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), uMat);
      orb.position.y = 1.15;
      beacon.add(orb);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.7, 0.95, 20),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.65, side: THREE.DoubleSide }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.08;
      beacon.add(ring);
      refs.rotators.push({ mesh: orb, speed: 1.8 });
      refs.bobbers.push({ mesh: orb, baseY: 1.15, amp: 0.18, speed: 3.0, phase: idx });
      group.add(beacon);
    });

    const chest = buildInteractiveTreasureChest(2.5, -6, worldId);
    group.add(chest);
    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: 'uw_s1', x: -3.2, z: 1.5 },
      { id: 'uw_s2', x: 3.5, z: 2.0 },
    ]);
  } else if (worldId === 'space') {
    const starGeo = new THREE.OctahedronGeometry(0.16, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const stars = new THREE.InstancedMesh(starGeo, starMat, 120);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 120; i++) {
      const a = i * 2.39996;
      const r = 18 + (i % 15);
      dummy.position.set(Math.cos(a) * r, 4 + (i % 14) * 1.1, Math.sin(a) * r);
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);
    }
    stars.instanceMatrix.needsUpdate = true;
    stars.computeBoundingSphere();
    group.add(stars);

    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 24, 20),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.1,
      }),
    );
    sun.position.set(0, 4.5, -10);
    sun.userData.interactiveType = 'planet';
    sun.userData.ruName = 'Солнце';
    sun.userData.kzName = 'Күн';
    group.add(sun);

    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 20, 16),
      createClearcoatMaterial(0x3b82f6, 0.15, 0.3),
    );
    earth.position.set(5, 4.2, -10);
    earth.userData.interactiveType = 'planet';
    earth.userData.ruName = 'Земля';
    earth.userData.kzName = 'Жер';
    group.add(earth);
    refs.rotators.push({ mesh: earth, speed: 0.8 });

    const saturn = new THREE.Group();
    const sBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 18, 16),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.46 }),
    );
    saturn.add(sBody);
    const sRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.45, 0.14, 6, 28),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.46 }),
    );
    sRing.rotation.x = Math.PI / 2.4;
    saturn.add(sRing);
    saturn.position.set(-5.5, 4.6, -10);
    saturn.userData.interactiveType = 'planet';
    saturn.userData.ruName = 'Сатурн';
    saturn.userData.kzName = 'Сатурн';
    group.add(saturn);
    refs.rotators.push({ mesh: saturn, speed: 0.5 });

    const rocket = new THREE.Group();
    const rBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.65, 2.6, 14),
      createClearcoatMaterial(0xf8fafc, 0.3, 0.2),
    );
    rBody.position.y = 1.4;
    rocket.add(rBody);
    const rNose = new THREE.Mesh(
      new THREE.ConeGeometry(0.58, 1.1, 14),
      createClearcoatMaterial(0xef4444, 0.25, 0.2),
    );
    rNose.position.y = 3.2;
    rocket.add(rNose);
    rocket.position.set(3.5, 0, -3.5);
    rocket.userData.interactiveType = 'rocket';
    group.add(rocket);
    refs.bobbers.push({ mesh: rocket, baseY: 0, amp: 0.12, speed: 2.2, phase: 0 });
    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: 'sp_s1', x: -3.5, z: 2 },
      { id: 'sp_s2', x: 3.5, z: 2 },
    ]);
  } else if (worldId === 'farm') {
    addLayeredCartoonScenery(group, worldId, 24, 15, 30, treeCanopy, shadowTex);
    const barn = buildCityBuildingMesh(
      {
        id: 'farm_barn',
        buildingType: 'shop',
        worldId: 'family_city',
        label: 'Ферма',
        x: -5.5,
        y: groundHeightAt(-5.5, -6, worldId),
        z: -6,
        rotationY: 0.4,
        colorHex: '#DC2626',
        scale: 1.25,
        createdBy: 'together',
        updatedAt: 0,
      },
      false,
      isNightMode,
      refs.pendulums,
    );
    group.add(barn);
    refs.obstacles.push({ x: -5.5, z: -6, radius: 1.9 });

    // Scenic Farm Pond + Fishing Pier + Raised Garden Beds!
    const pondShore = new THREE.Mesh(
      new THREE.CylinderGeometry(3.1, 3.3, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.88 }),
    );
    pondShore.position.set(7.6, groundHeightAt(7.6, -3.5, worldId) + 0.04, -3.5);
    group.add(pondShore);
    const farmPond = new THREE.Mesh(
      new THREE.CircleGeometry(2.75, 28),
      createAnimatedWaterMaterial({ color: 0x22d3ee }),
    );
    farmPond.rotation.x = -Math.PI / 2;
    farmPond.position.set(7.6, groundHeightAt(7.6, -3.5, worldId) + 0.12, -3.5);
    farmPond.userData.interactiveType = 'water';
    group.add(farmPond);
    refs.waterPlane = farmPond;

    const farmPier = createFishingPierAndRig(6.2, -2.2, groundHeightAt(6.2, -2.2, worldId), -0.8);
    group.add(farmPier);

    gardenPlots
      .filter((gp) => gp.worldId === 'farm')
      .forEach((gp) => {
        const pm = createGardenPlotMesh(gp, groundHeightAt(gp.x, gp.z, worldId), shadowTex);
        group.add(pm);
        refs.gardenMeshes.set(gp.id, pm);
      });

    const farmAnimals: Array<{
      kind: AnimalSpeciesKind;
      x: number;
      z: number;
      ru: string;
      kz: string;
    }> = [
      { kind: 'cow', x: 3.8, z: -2.5, ru: 'Корова Бурёнка', kz: 'Сиыр', },
      { kind: 'cat', x: -2.5, z: 2.0, ru: 'Кошка Мурка', kz: 'Мысық' },
      { kind: 'goat', x: -6.2, z: 0.8, ru: 'Козочка Белка', kz: 'Ешкі' },
      { kind: 'sheep', x: 1.8, z: 4.5, ru: 'Овечка Барашек', kz: 'Қой' },
      { kind: 'pig', x: -3.6, z: -3.2, ru: 'Поросёнок Хрюша', kz: 'Торай' },
      { kind: 'horse', x: 6.4, z: 2.8, ru: 'Лошадка Ветерок', kz: 'Жылқы' },
    ];
    farmAnimals.forEach((fa, idx) => {
      const am = createAnimalMesh(fa.kind, shadowTex, fa.ru, fa.kz);
      const gy = groundHeightAt(fa.x, fa.z, worldId);
      am.position.set(fa.x, gy, fa.z);
      am.userData.roamOriginX = fa.x;
      am.userData.roamOriginZ = fa.z;
      am.userData.roamSeed = idx * 1.1;
      group.add(am);
      refs.animals.push(am);
      refs.bobbers.push({ mesh: am, baseY: gy, amp: 0.05, speed: 2.4, phase: idx });
    });

    const farmTractor = createVehicleMesh(
      {
        id: 'farm_tractor',
        name: 'Фермерский трактор',
        chassis: 'tractor',
        cabinStyle: 'standard',
        mobility: 'wheels',
        toolAttachment: 'cargo_bed',
        colorHex: '#16A34A',
        accentHex: '#FACC15',
        createdAt: 0,
      },
      shadowTex,
      'tractor',
    );
    farmTractor.position.set(-7.6, groundHeightAt(-7.6, -2.5, worldId), -2.5);
    farmTractor.rotation.y = 0.6;
    farmTractor.userData.drivable = true;
    farmTractor.userData.vehicleChassis = 'tractor';
    farmTractor.userData.ruName = 'Трактор (нажми чтобы вести!)';
    farmTractor.userData.kzName = 'Трактор (жүргізу үшін бас!)';
    group.add(farmTractor);
    refs.vehicles.push(farmTractor);

    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: 'fm_s1', x: 2.2, z: 3 },
      { id: 'fm_s2', x: -1.2, z: -4 },
    ]);
  } else if (worldId === 'transport') {
    addLayeredCartoonScenery(group, worldId, 38, 22, 58, treeCanopy, shadowTex);
    const track = new THREE.Mesh(
      new THREE.RingGeometry(6.5, 8.2, 48),
      createAsphaltMaterial(),
    );
    track.rotation.x = -Math.PI / 2;
    track.position.y = 0.03;
    group.add(track);
    addDriveCheckpoints(group, refs, worldId, 7.35, 'tr');

    const drivableCar = createVehicleMesh(
      customVehicles[0] ?? {
        id: 'tr_starter_car',
        name: 'Волшебный экспресс-мобиль',
        chassis: 'race_car',
        cabinStyle: 'classic',
        mobility: 'wheels',
        toolAttachment: 'cargo_bed',
        colorHex: '#3B82F6',
        accentHex: '#FACC15',
        createdAt: 0,
      },
      shadowTex,
      customVehicles[0]?.chassis ?? 'race_car',
    );
    drivableCar.position.set(-5.2, 0, 2.2);
    drivableCar.rotation.y = 0.5;
    drivableCar.userData.drivable = true;
    drivableCar.userData.vehicleChassis = customVehicles[0]?.chassis ?? 'race_car';
    drivableCar.userData.ruName = 'Экспресс-мобиль (нажми чтобы ехать!)';
    drivableCar.userData.kzName = 'Экспресс-көлік (жүргізу үшін бас!)';
    group.add(drivableCar);
    refs.drivableVehicle = drivableCar;
    refs.vehicles.push(drivableCar);

    const parkedBus = createVehicleMesh(
      {
        id: 'tr_parked_bus',
        name: 'Туристический автобус',
        chassis: 'bus',
        cabinStyle: 'standard',
        mobility: 'wheels',
        toolAttachment: 'cargo_bed',
        colorHex: '#FACC15',
        accentHex: '#0284C7',
        createdAt: 0,
      },
      shadowTex,
      'bus',
    );
    parkedBus.position.set(-12.5, 0, -4.5);
    parkedBus.rotation.y = 0.4;
    parkedBus.userData.drivable = true;
    parkedBus.userData.vehicleChassis = 'bus';
    parkedBus.userData.ruName = 'Автобус (нажми чтобы вести!)';
    parkedBus.userData.kzName = 'Автобус (жүргізу үшін бас!)';
    group.add(parkedBus);
    refs.vehicles.push(parkedBus);

    const parkedJeep = createVehicleMesh(
      {
        id: 'tr_parked_jeep',
        name: 'Внедорожник',
        chassis: 'race_car',
        cabinStyle: 'standard',
        mobility: 'wheels',
        toolAttachment: 'cargo_bed',
        colorHex: '#059669',
        accentHex: '#FACC15',
        createdAt: 0,
      },
      shadowTex,
      'jeep',
    );
    parkedJeep.position.set(12.2, 0, 4.2);
    parkedJeep.rotation.y = -0.6;
    parkedJeep.userData.drivable = true;
    parkedJeep.userData.vehicleChassis = 'jeep';
    parkedJeep.userData.ruName = 'Джип (нажми чтобы вести!)';
    parkedJeep.userData.kzName = 'Джип (жүргізу үшін бас!)';
    group.add(parkedJeep);
    refs.vehicles.push(parkedJeep);

    const train = createVehicleMesh(
      {
        id: 'tr_train',
        name: 'Волшебный паровоз',
        chassis: 'bus',
        cabinStyle: 'standard',
        mobility: 'wheels',
        toolAttachment: 'cargo_bed',
        colorHex: '#EF4444',
        accentHex: '#FACC15',
        createdAt: 0,
      },
      shadowTex,
      'train',
    );
    train.userData.ruName = 'Поезд';
    train.userData.kzName = 'Пойыз';
    group.add(train);
    refs.vehicles.push(train);
    refs.orbiters.push({ mesh: train, radius: 7.35, speed: 0.75, y: 0, phase: 0 });

    const plane = createVehicleMesh(
      {
        id: 'tr_plane',
        name: 'Небесный самолёт',
        chassis: 'plane',
        cabinStyle: 'classic',
        mobility: 'wings',
        toolAttachment: 'cargo_bed',
        colorHex: '#38BDF8',
        accentHex: '#FFFFFF',
        createdAt: 0,
      },
      shadowTex,
      'plane',
    );
    plane.userData.ruName = 'Самолёт';
    plane.userData.kzName = 'Ұшақ';
    group.add(plane);
    refs.vehicles.push(plane);
    refs.orbiters.push({ mesh: plane, radius: 9.5, speed: 0.9, y: 5.5, phase: 2.2 });

    const heli = createVehicleMesh(
      {
        id: 'tr_heli',
        name: 'Спасательный вертолёт',
        chassis: 'helicopter',
        cabinStyle: 'classic',
        mobility: 'wings',
        toolAttachment: 'cargo_bed',
        colorHex: '#F59E0B',
        accentHex: '#1E293B',
        createdAt: 0,
      },
      shadowTex,
      'helicopter',
    );
    heli.userData.ruName = 'Вертолёт';
    heli.userData.kzName = 'Тікұшақ';
    group.add(heli);
    refs.vehicles.push(heli);
    refs.orbiters.push({ mesh: heli, radius: 5.2, speed: 0.7, y: 4.8, phase: 4.1 });

    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: 'tr_s1', x: -3.2, z: -3.2 },
      { id: 'tr_s2', x: 3.2, z: 3.2 },
    ]);
  } else {
    addLayeredCartoonScenery(group, worldId, 24, 14, 28, treeCanopy, shadowTex);
    const stage = new THREE.Mesh(
      new THREE.CylinderGeometry(4.5, 5.0, 0.28, 24),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62 }),
    );
    stage.position.set(0, 0.14, -4.5);
    stage.receiveShadow = true;
    group.add(stage);

    const totem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.95, 0),
      createClearcoatMaterial(
        worldId === 'science' ? 0x0ea5e9 : worldId === 'creative' ? 0xd946ef : 0xf59e0b,
        0.4,
        0.16,
      ),
    );
    totem.position.set(0, 1.85, -4.5);
    totem.castShadow = true;
    totem.userData.interactiveType = 'treasure';
    group.add(totem);
    refs.rotators.push({ mesh: totem, speed: 0.9 });
    refs.bobbers.push({ mesh: totem, baseY: 1.85, amp: 0.18, speed: 2.5, phase: 0 });
    addCollectibleBonusStars(group, refs, shadowTex, worldId, [
      { id: `${worldId}_s1`, x: -3.2, z: -1.5 },
      { id: `${worldId}_s2`, x: 3.2, z: -1.5 },
    ]);
  }

  // Spawn or link interactive villagers & friend animals with floating request bubbles!
  const completedSet = new Set(completedFriendIds);
  const worldFriends = getFriendsForWorld(worldId);
  worldFriends.forEach((spec, idx) => {
    const isDone = completedSet.has(spec.id);
    if (spec.entityType === 'animal') {
      const existingAnimal = refs.animals.find(
        (an) => !an.userData.friendId && an.userData.animalKind === spec.kind,
      );
      if (existingAnimal) {
        attachBubbleToFriend(
          existingAnimal,
          spec,
          isDone,
          spec.kind === 'dolphin' ? 1.85 : 1.75,
        );
        refs.friends.push(existingAnimal);
        return;
      }
      const animalMesh = createAnimalMesh(
        spec.kind as AnimalSpeciesKind,
        shadowTex,
        spec.ruName,
        spec.kzName,
      );
      const gy = worldId === 'block_workshop' ? 0 : groundHeightAt(spec.x, spec.z, worldId);
      animalMesh.position.set(spec.x, gy, spec.z);
      animalMesh.rotation.y = (idx % 2 === 0 ? 1 : -1) * 0.4;
      attachBubbleToFriend(animalMesh, spec, isDone, 1.75);
      group.add(animalMesh);
      refs.animals.push(animalMesh);
      refs.friends.push(animalMesh);
      return;
    }

    const villager = createVillagerMesh(
      spec.kind as VillagerRole,
      shadowTex,
      spec.ruName,
      spec.kzName,
    );
    const gy = worldId === 'block_workshop' ? 0 : groundHeightAt(spec.x, spec.z, worldId);
    villager.position.set(spec.x, gy, spec.z);
    villager.rotation.y = Math.atan2(-spec.x, -spec.z);
    attachBubbleToFriend(villager, spec, isDone, 2.38);
    group.add(villager);
    refs.villagers.push(villager);
    refs.friends.push(villager);
  });

  return { group, refs, skyColor };
}
