import * as THREE from 'three';
import {
  CraneCargoMeta,
  PatrolLostItemMeta,
} from '../data/gardenAndFishing';
import { GardenPlotState } from '../types/game';
import { createContactShadow } from './characterFactory';
import { createClearcoatMaterial, createStoneRockMaterial, createWoodBarkMaterial } from './materials';

export interface InteractiveCraneRig {
  root: THREE.Group;
  slewGroup: THREE.Group;
  trolleyGroup: THREE.Group;
  cableMesh: THREE.Mesh;
  hookGroup: THREE.Group;
  magnetMat: THREE.MeshStandardMaterial;
}

export function createInteractiveCraneRig(shadowTex: THREE.Texture): InteractiveCraneRig {
  const root = new THREE.Group();
  root.userData.interactiveType = 'construction_crane';
  root.userData.ruName = 'Башенный кран (нажми для управления!)';
  root.userData.kzName = 'Мұнаралы кран (басқару үшін бас!)';
  root.add(createContactShadow(shadowTex, 2.2));

  const orangeMat = createClearcoatMaterial(0xf97316, 0.35, 0.25);
  const yellowMat = createClearcoatMaterial(0xfacc15, 0.3, 0.25);
  const darkMetal = createStoneRockMaterial('#334155', '#1E293B');
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.1,
    clearcoat: 1,
    transparent: true,
    opacity: 0.78,
  });

  const basePad = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.4, 2.6), darkMetal);
  basePad.position.y = 0.2;
  basePad.receiveShadow = true;
  basePad.castShadow = true;
  root.add(basePad);

  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.75, 6.9, 0.75), orangeMat);
  mast.position.y = 3.65;
  mast.castShadow = true;
  root.add(mast);

  // Diagonal lattice accents on mast
  for (let i = 0; i < 4; i++) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.84), yellowMat);
    brace.position.y = 1.4 + i * 1.5;
    root.add(brace);
  }

  const slewGroup = new THREE.Group();
  slewGroup.position.set(0, 7.1, 0);
  root.add(slewGroup);

  const turretRing = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.35, 16), darkMetal);
  slewGroup.add(turretRing);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.05, 1.0), orangeMat);
  cab.position.set(0.4, 0.55, 0.65);
  cab.castShadow = true;
  slewGroup.add(cab);

  const cabWin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.18), glassMat);
  cabWin.position.set(0.6, 0.62, 1.08);
  slewGroup.add(cabWin);

  // Counterweight arm (-X) and long main jib (+X)
  const counterArm = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.42, 0.55), yellowMat);
  counterArm.position.set(-1.5, 0.55, 0);
  counterArm.castShadow = true;
  slewGroup.add(counterArm);

  const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.9), darkMetal);
  counterWeight.position.set(-2.5, 0.3, 0);
  counterWeight.castShadow = true;
  slewGroup.add(counterWeight);

  const jib = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.42, 0.52), yellowMat);
  jib.position.set(4.1, 0.65, 0);
  jib.castShadow = true;
  slewGroup.add(jib);

  const apex = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.35, 4), orangeMat);
  apex.rotation.y = Math.PI / 4;
  apex.position.set(0, 1.55, 0);
  slewGroup.add(apex);

  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
    }),
  );
  beacon.position.set(0, 2.28, 0);
  slewGroup.add(beacon);

  const trolleyGroup = new THREE.Group();
  trolleyGroup.position.set(4.5, 0.42, 0);
  slewGroup.add(trolleyGroup);

  const trolleyBody = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 0.68), orangeMat);
  trolleyGroup.add(trolleyBody);

  const cableMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 1, 8),
    darkMetal,
  );
  cableMesh.position.y = -0.5;
  trolleyGroup.add(cableMesh);

  const hookGroup = new THREE.Group();
  hookGroup.position.y = -1.5;
  trolleyGroup.add(hookGroup);

  const magnetMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.75,
    roughness: 0.22,
    metalness: 0.5,
  });

  const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.22, 12), orangeMat);
  pulley.rotation.x = Math.PI / 2;
  hookGroup.add(pulley);

  const magnetDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.18, 16), magnetMat);
  magnetDisc.position.y = -0.26;
  hookGroup.add(magnetDisc);

  return { root, slewGroup, trolleyGroup, cableMesh, hookGroup, magnetMat };
}

export function updateCraneRigVisuals(
  rig: InteractiveCraneRig,
  slewAngle: number,
  trolleyRadius: number,
  hookDrop: number,
  hasCrate: boolean,
  time: number,
) {
  rig.slewGroup.rotation.y = slewAngle;
  const clampedR = THREE.MathUtils.clamp(trolleyRadius, 2.2, 8.0);
  rig.trolleyGroup.position.x = clampedR;
  const cableLen = THREE.MathUtils.clamp(hookDrop, 0.8, 6.2);
  rig.cableMesh.scale.y = cableLen;
  rig.cableMesh.position.y = -cableLen * 0.5;
  rig.hookGroup.position.y = -cableLen;
  rig.magnetMat.emissiveIntensity = hasCrate
    ? 1.45 + Math.sin(time * 8) * 0.35
    : 0.55 + Math.sin(time * 3) * 0.15;
}

export function createCargoCrateMesh(
  crate: CraneCargoMeta,
  shadowTex: THREE.Texture,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(crate.x, 0, crate.z);
  g.userData.interactiveType = 'crane_crate';
  g.userData.crateId = crate.id;
  g.userData.ruName = crate.ru;
  g.userData.kzName = crate.kz;
  g.add(createContactShadow(shadowTex, 1.15));

  const mainMat = createClearcoatMaterial(new THREE.Color(crate.colorHex).getHex(), 0.25, 0.25);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 1.15), mainMat);
  box.position.y = 0.48;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);

  const topPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.12, 14), frameMat);
  topPlate.position.y = 1.0;
  g.add(topPlate);
  return g;
}

export function createCargoDropPadMesh(crate: CraneCargoMeta): THREE.Group {
  const g = new THREE.Group();
  g.position.set(crate.padX, 0.04, crate.padZ);
  g.userData.padCrateId = crate.id;

  const col = new THREE.Color(crate.colorHex).getHex();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.12, 0.08, 20),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 }),
  );
  g.add(base);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.72, 0.98, 24),
    new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  g.add(ring);
  return g;
}

export function createPoliceStationMarker(
  x: number,
  z: number,
  shadowTex: THREE.Texture,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.userData.interactiveType = 'police_station';
  g.userData.ruName = 'Пост полиции и безопасности';
  g.userData.kzName = 'Полиция және қауіпсіздік бекеті';
  g.add(createContactShadow(shadowTex, 1.6));

  const blueMat = createClearcoatMaterial(0x1d4ed8, 0.3, 0.22);
  const whiteMat = createClearcoatMaterial(0xf8fafc, 0.2, 0.25);
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.55, 1.8), whiteMat);
  base.position.y = 0.78;
  base.castShadow = true;
  g.add(base);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.32, 2.05), blueMat);
  roof.position.y = 1.68;
  roof.castShadow = true;
  g.add(roof);

  const redLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.3 }),
  );
  redLight.position.set(-0.35, 1.98, 0);
  const blueLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.3 }),
  );
  blueLight.position.set(0.35, 1.98, 0);
  g.add(redLight, blueLight);

  const dropRing = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 1.85, 28),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    }),
  );
  dropRing.rotation.x = -Math.PI / 2;
  dropRing.position.set(0, 0.05, 1.5);
  g.add(dropRing);

  return g;
}

export function createPatrolItemMesh(
  item: PatrolLostItemMeta,
  shadowTex: THREE.Texture,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(item.x, 0, item.z);
  g.userData.interactiveType = 'patrol_item';
  g.userData.patrolItemId = item.id;
  g.userData.ruName = item.ru;
  g.userData.kzName = item.kz;
  g.add(createContactShadow(shadowTex, 0.75));

  const mat = createClearcoatMaterial(new THREE.Color(item.colorHex).getHex(), 0.2, 0.25);
  if (item.kind === 'cone') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.62), mat);
    base.position.y = 0.05;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.78, 12), mat);
    cone.position.y = 0.44;
    cone.castShadow = true;
    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.2, 0.16, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf8fafc, emissiveIntensity: 0.3 }),
    );
    stripe.position.y = 0.44;
    g.add(base, cone, stripe);
  } else if (item.kind === 'cart') {
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 0.95), mat);
    basket.position.y = 0.42;
    basket.castShadow = true;
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    [-0.32, 0.32].forEach((wx) => {
      [-0.32, 0.32].forEach((wz) => {
        const w = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), wheelMat);
        w.position.set(wx, 0.11, wz);
        g.add(w);
      });
    });
    g.add(basket);
  } else {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.68), mat);
    box.position.y = 0.34;
    box.castShadow = true;
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.12, 0.16),
      createClearcoatMaterial(0xf43f5e, 0.2, 0.2),
    );
    ribbon.position.y = 0.38;
    g.add(box, ribbon);
  }

  const beaconRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.72, 20),
    new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    }),
  );
  beaconRing.rotation.x = -Math.PI / 2;
  beaconRing.position.y = 0.04;
  g.add(beaconRing);

  return g;
}

export function createGardenPlotMesh(
  plot: GardenPlotState,
  groundY: number,
  shadowTex: THREE.Texture,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(plot.x, groundY, plot.z);
  g.userData.interactiveType = 'garden_plot';
  g.userData.plotId = plot.id;
  g.userData.ruName = 'Грядка огорода';
  g.userData.kzName = 'Бақша жүйегі';
  g.add(createContactShadow(shadowTex, 1.35));

  const woodMat = createWoodBarkMaterial('#92400E', '#5C2908');
  const soilMat = new THREE.MeshStandardMaterial({
    color: plot.wateredCount > 0 ? 0x5c3a21 : 0x785032,
    roughness: 0.94,
  });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.28, 1.45), woodMat);
  frame.position.y = 0.14;
  frame.castShadow = true;
  frame.receiveShadow = true;
  g.add(frame);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.22, 1.22), soilMat);
  soil.position.y = 0.2;
  soil.receiveShadow = true;
  g.add(soil);

  const cropGroup = new THREE.Group();
  cropGroup.position.y = 0.32;
  g.add(cropGroup);
  g.userData.cropGroup = cropGroup;

  syncGardenPlotVisual(g, plot);
  return g;
}

export function syncGardenPlotVisual(group: THREE.Group, plot: GardenPlotState) {
  const cropGroup = group.userData.cropGroup as THREE.Group | undefined;
  if (!cropGroup) return;

  while (cropGroup.children.length > 0) {
    const child = cropGroup.children.pop();
    if (child) cropGroup.remove(child);
  }

  if (!plot.cropId || plot.stage === 0) return;

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });
  const fruitHex =
    plot.cropId === 'carrot'
      ? 0xf97316
      : plot.cropId === 'strawberry'
        ? 0xef4444
        : plot.cropId === 'pumpkin'
          ? 0xea580c
          : 0xfacc15;
  const fruitMat = createClearcoatMaterial(fruitHex, 0.12, 0.24);

  const offsets = [-0.42, 0, 0.42];
  offsets.forEach((ox) => {
    const stemH = plot.stage === 1 ? 0.18 : plot.stage === 2 ? 0.34 : 0.48;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, stemH, 6), leafMat);
    stem.position.set(ox, stemH * 0.5, 0);
    cropGroup.add(stem);

    if (plot.stage >= 2) {
      [-0.1, 0.1].forEach((lx) => {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), leafMat);
        leaf.scale.set(1.25, 0.35, 0.8);
        leaf.position.set(ox + lx, stemH * 0.72, 0);
        cropGroup.add(leaf);
      });
    }

    if (plot.stage === 3) {
      if (plot.cropId === 'sunflower') {
        const head = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12), fruitMat);
        head.rotation.x = Math.PI / 2.6;
        head.position.set(ox, stemH + 0.08, 0.06);
        cropGroup.add(head);
        const seedCenter = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 }),
        );
        seedCenter.position.set(ox, stemH + 0.1, 0.1);
        cropGroup.add(seedCenter);
      } else {
        const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), fruitMat);
        fruit.scale.set(1, plot.cropId === 'carrot' ? 1.35 : 0.9, 1);
        fruit.position.set(ox, 0.14, 0.16);
        fruit.castShadow = true;
        cropGroup.add(fruit);
      }
    }
  });

  if (plot.stage === 3) {
    const readyStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfacc15,
        emissiveIntensity: 1.0,
      }),
    );
    readyStar.position.set(0, 0.92, 0);
    cropGroup.add(readyStar);
  }
}

export function createFishingPierAndRig(
  x: number,
  z: number,
  groundY: number,
  rotY: number,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, groundY, z);
  g.rotation.y = rotY;
  g.userData.interactiveType = 'fishing_spot';
  g.userData.ruName = 'Рыбацкий мостик';
  g.userData.kzName = 'Балық аулау көпірі';

  const woodMat = createWoodBarkMaterial('#92400E', '#5C2908');
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 2.2), woodMat);
  deck.position.y = 0.24;
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  [-0.72, 0.72].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.8, 8), woodMat);
    post.position.set(px, 0.4, -0.8);
    g.add(post);
  });

  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.2, 0.34, 12),
    createClearcoatMaterial(0x38bdf8, 0.2, 0.25),
  );
  bucket.position.set(0.55, 0.5, 0.55);
  g.add(bucket);

  const bobberRing = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 0.95, 22),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    }),
  );
  bobberRing.rotation.x = -Math.PI / 2;
  bobberRing.position.set(0, 0.08, 0);
  g.add(bobberRing);

  return g;
}

export function createFishingBobberMesh(): THREE.Group {
  const g = new THREE.Group();
  g.visible = false;

  const top = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25 }),
  );
  const bot = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }),
  );
  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.34, 20),
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    }),
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.y = -0.02;
  g.add(top, bot, ripple);
  g.userData.ripple = ripple;
  return g;
}
