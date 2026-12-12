import * as THREE from 'three';
import { WorldId } from '../types/game';
import {
  createAsphaltMaterial,
  createBlockPbrMaterial,
  createBrushedMetalMaterial,
  createClearcoatMaterial,
  createRoofTileMaterial,
  createStoneRockMaterial,
  createStuccoBuildingMaterial,
  createWoodBarkMaterial,
} from './materials';
import { groundHeightAt } from './terrain';
import type { WorldAnimationRefs } from './worldBuilder';

export interface AutoFactoryRig {
  robotArms: THREE.Group[];
  conveyorRollers: THREE.Mesh[];
  washBrushes: THREE.Mesh[];
  stageCarGroup: THREE.Group;
  paintNozzleLight: THREE.MeshStandardMaterial;
  liftPlatform: THREE.Group;
}

/**
 * Helper: adds a realistic multi-part residential/civic house (masonry brick plinth,
 * recessed transparent physical-glass windows, protruding balcony with railing, pitched tiled roof).
 */
function buildRealisticMultiPartHouse(options: {
  x: number;
  z: number;
  rotY: number;
  worldId: WorldId;
  wallHex: string;
  roofHex: string;
  isNightMode: boolean;
  ruName: string;
  kzName: string;
}): THREE.Group {
  const { x, z, rotY, worldId, wallHex, roofHex, isNightMode, ruName, kzName } = options;
  const g = new THREE.Group();
  g.position.set(x, groundHeightAt(x, z, worldId), z);
  g.rotation.y = rotY;
  g.userData.interactiveType = 'building';
  g.userData.ruName = ruName;
  g.userData.kzName = kzName;

  const plinthMat = createBlockPbrMaterial('#9CA3AF', 'brick');
  const wallMat = createStuccoBuildingMaterial(wallHex);
  const roofMat = createRoofTileMaterial(roofHex);
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const woodMat = createWoodBarkMaterial('#92400E', '#5C2908');
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: isNightMode ? 0xfef08a : 0xbae6fd,
    emissive: isNightMode ? 0xfacc15 : 0x38bdf8,
    emissiveIntensity: isNightMode ? 1.35 : 0.2,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    transparent: true,
    opacity: isNightMode ? 0.88 : 0.62,
  });

  // Brick foundation plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.48, 2.8), plinthMat);
  plinth.position.y = 0.24;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Main 2-story body
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.18, 2.35, 2.58), wallMat);
  body.position.y = 1.65;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Gabled pitched tiled roof + overhanging eaves
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.18, 1.72), roofMat);
  roofL.position.set(0, 3.22, -0.68);
  roofL.rotation.x = -0.52;
  roofL.castShadow = true;
  g.add(roofL);

  const roofR = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.18, 1.72), roofMat);
  roofR.position.set(0, 3.22, 0.68);
  roofR.rotation.x = 0.52;
  roofR.castShadow = true;
  g.add(roofR);

  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.55, 8), roofMat);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.y = 3.65;
  g.add(ridge);

  // Brick chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, 0.42), plinthMat);
  chimney.position.set(0.95, 3.65, -0.45);
  chimney.castShadow = true;
  g.add(chimney);

  // Recessed glazed windows with white mullions on front & sides
  [-0.95, 0.95].forEach((wx) => {
    [1.15, 2.25].forEach((wy) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.62, 0.1), trimMat);
      frame.position.set(wx, wy, 1.29);
      g.add(frame);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.48, 0.12), glassMat);
      pane.position.set(wx, wy, 1.3);
      g.add(pane);
    });
  });

  // Front oak door + stone step
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.15, 0.12), woodMat);
  door.position.set(0, 1.04, 1.29);
  g.add(door);

  // Protruding 2nd-floor balcony + guard railing
  const balconySlab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 0.65), trimMat);
  balconySlab.position.set(0, 1.78, 1.56);
  balconySlab.castShadow = true;
  g.add(balconySlab);
  const railBar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.06), woodMat);
  railBar.position.set(0, 2.15, 1.84);
  g.add(railBar);
  [-0.68, 0, 0.68].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.38, 6), woodMat);
    post.position.set(px, 1.97, 1.84);
    g.add(post);
  });

  return g;
}

/**
 * Adds detailed multi-part city landmarks around the outer plaza of Family City & Construction City:
 * Fire Station, School Clock Tower, Bakery, Auto Wash & Garage, Airport Control Tower,
 * plus 3x outer avenue ring & realistic brick-and-glass neighborhood houses.
 */
export function addDetailedCityDistricts(
  parent: THREE.Group,
  refs: WorldAnimationRefs,
  worldId: WorldId,
  isNightMode: boolean,
) {
  const stuccoCream = createStuccoBuildingMaterial('#FEF9EF');
  const brickRed = createBlockPbrMaterial('#DC2626', 'brick');
  const plinthBrick = createBlockPbrMaterial('#94A3B8', 'brick');
  const blueTrim = createClearcoatMaterial(0x0284c7, 0.2, 0.25);
  const metalMat = createBrushedMetalMaterial('#CBD5E1', 0.28);
  const roofRed = createRoofTileMaterial('#EF4444');
  const roofBlue = createRoofTileMaterial('#2563EB');
  const windowMat = new THREE.MeshPhysicalMaterial({
    color: isNightMode ? 0xfef08a : 0xbae6fd,
    emissive: isNightMode ? 0xfacc15 : 0x38bdf8,
    emissiveIntensity: isNightMode ? 1.4 : 0.22,
    roughness: 0.1,
    clearcoat: 1.0,
    transparent: true,
    opacity: isNightMode ? 0.88 : 0.64,
  });
  const woodMat = createWoodBarkMaterial('#92400E', '#5C2908');

  // 0. Outer Grand Boulevard Ring Road (radius 19..22) across the 3x city
  const outerBoulevard = new THREE.Mesh(
    new THREE.RingGeometry(19.2, 22.0, 56),
    createAsphaltMaterial(),
  );
  outerBoulevard.rotation.x = -Math.PI / 2;
  outerBoulevard.position.y = 0.025;
  outerBoulevard.receiveShadow = true;
  parent.add(outerBoulevard);

  // 1. Fire Station with Masonry Plinth, Garage Bay & Bell Tower (x: -10.8, z: -7.5)
  const fireStation = new THREE.Group();
  const fsY = groundHeightAt(-10.8, -7.5, worldId);
  fireStation.position.set(-10.8, fsY, -7.5);
  fireStation.rotation.y = 0.55;
  fireStation.userData.interactiveType = 'building';
  fireStation.userData.ruName = 'Пожарная часть';
  fireStation.userData.kzName = 'Өрт сөндіру бөлімі';

  const fsPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.35, 2.8), plinthBrick);
  fsPlinth.position.y = 0.17;
  fireStation.add(fsPlinth);

  const fsBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 2.6), brickRed);
  fsBase.position.y = 1.25;
  fsBase.castShadow = true;
  fsBase.receiveShadow = true;
  fireStation.add(fsBase);

  const fsGarageDoor = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.45, 0.14), metalMat);
  fsGarageDoor.position.set(-0.35, 0.92, 1.32);
  fireStation.add(fsGarageDoor);

  const fsRoof = new THREE.Mesh(new THREE.BoxGeometry(3.68, 0.25, 2.88), roofRed);
  fsRoof.position.y = 2.45;
  fireStation.add(fsRoof);

  const hoseTower = new THREE.Mesh(new THREE.BoxGeometry(1.05, 3.8, 1.05), stuccoCream);
  hoseTower.position.set(1.05, 1.9, -0.45);
  hoseTower.castShadow = true;
  fireStation.add(hoseTower);

  const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(0.86, 0.9, 4), roofRed);
  towerRoof.rotation.y = Math.PI / 4;
  towerRoof.position.set(1.05, 4.22, -0.45);
  fireStation.add(towerRoof);

  const fsBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.2 }),
  );
  fsBeacon.position.set(-0.35, 2.7, 1.1);
  fireStation.add(fsBeacon);

  parent.add(fireStation);
  refs.obstacles.push({ x: -10.8, z: -7.5, radius: 2.3 });

  // 2. Town School & Clock Tower with Balcony & Transparent Glass Windows (x: 10.6, z: -7.8)
  const school = new THREE.Group();
  school.position.set(10.6, groundHeightAt(10.6, -7.8, worldId), -7.8);
  school.rotation.y = -0.5;
  school.userData.interactiveType = 'building';
  school.userData.ruName = 'Школа и библиотека';
  school.userData.kzName = 'Мектеп пен кітапхана';

  const schPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, 2.6), plinthBrick);
  schPlinth.position.y = 0.17;
  school.add(schPlinth);

  const schBody = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 2.4), stuccoCream);
  schBody.position.y = 1.25;
  schBody.castShadow = true;
  school.add(schBody);

  const schRoof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.15, 4), roofBlue);
  schRoof.rotation.y = Math.PI / 4;
  schRoof.position.y = 2.9;
  school.add(schRoof);

  const clockBox = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.6, 1.0), stuccoCream);
  clockBox.position.set(0, 3.1, 0.25);
  school.add(clockBox);

  const clockFace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16),
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.4 }),
  );
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(0, 3.38, 0.77);
  school.add(clockFace);

  [-1.1, 0, 1.1].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.68, 0.1), windowMat);
    win.position.set(wx, 1.38, 1.22);
    school.add(win);
  });

  parent.add(school);
  refs.obstacles.push({ x: 10.6, z: -7.8, radius: 2.3 });

  // 3. Car Wash & Service Arch beside ring road (x: -10.8, z: 6.4)
  const carWash = new THREE.Group();
  carWash.position.set(-10.8, groundHeightAt(-10.8, 6.4, worldId), 6.4);
  carWash.rotation.y = 0.85;
  carWash.userData.interactiveType = 'building';
  carWash.userData.ruName = 'Автомойка и сервис';
  carWash.userData.kzName = 'Көлік жуу және сервис';

  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.14, 3.4),
    createStoneRockMaterial('#CBD5E1', '#94A3B8'),
  );
  pad.position.y = 0.07;
  pad.receiveShadow = true;
  carWash.add(pad);

  [-1.25, 1.25].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.25, 2.4), blueTrim);
    pillar.position.set(px, 1.15, 0);
    pillar.castShadow = true;
    carWash.add(pillar);
  });
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.45, 2.5), stuccoCream);
  archTop.position.set(0, 2.35, 0);
  carWash.add(archTop);

  [-0.78, 0.78].forEach((bx, idx) => {
    const brush = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 1.55, 12),
      createClearcoatMaterial(idx === 0 ? 0x38bdf8 : 0xf472b6, 0.1, 0.35),
    );
    brush.position.set(bx, 1.15, 0);
    carWash.add(brush);
    refs.rotators.push({ mesh: brush, speed: 3.4 });
  });

  parent.add(carWash);
  refs.obstacles.push({ x: -10.8, z: 6.4, radius: 2.1 });

  // 4. Mini Airport Control Tower & Helipad (x: 11.4, z: 6.5)
  const airport = new THREE.Group();
  airport.position.set(11.4, groundHeightAt(11.4, 6.5, worldId), 6.5);
  airport.rotation.y = -0.7;
  airport.userData.interactiveType = 'building';
  airport.userData.ruName = 'Аэропорт и вертолётная площадка';
  airport.userData.kzName = 'Әуежай және тікұшақ алаңы';

  const helipad = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.25, 0.14, 24),
    createAsphaltMaterial(),
  );
  helipad.position.y = 0.07;
  helipad.receiveShadow = true;
  airport.add(helipad);

  const hRing = new THREE.Mesh(
    new THREE.RingGeometry(1.45, 1.72, 24),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, side: THREE.DoubleSide }),
  );
  hRing.rotation.x = -Math.PI / 2;
  hRing.position.y = 0.15;
  airport.add(hRing);

  const atcShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.5, 3.2, 12), stuccoCream);
  atcShaft.position.set(1.6, 1.6, -1.35);
  atcShaft.castShadow = true;
  airport.add(atcShaft);

  const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.62, 0.72, 12), windowMat);
  atcCab.position.set(1.6, 3.45, -1.35);
  airport.add(atcCab);

  const radarDish = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.22), metalMat);
  radarDish.position.set(1.6, 4.05, -1.35);
  airport.add(radarDish);
  refs.rotators.push({ mesh: radarDish, speed: 2.2 });

  parent.add(airport);
  refs.obstacles.push({ x: 11.4, z: 6.5, radius: 1.9 });

  // 5. Outer 3x Neighborhood Realistic Brick-and-Glass Houses along Grand Boulevard
  const suburbanHouses = [
    { x: -16.8, z: -16.8, rotY: 0.72, wall: '#FDE68A', roof: '#EA580C', ru: 'Уютный кирпичный дом', kz: 'Жайлы кірпіш үй' },
    { x: 17.5, z: -16.2, rotY: -0.78, wall: '#BFDBFE', roof: '#2563EB', ru: 'Дом с балконом', kz: 'Балконы бар үй' },
    { x: -18.2, z: 16.5, rotY: 2.35, wall: '#FBCFE8', roof: '#DB2777', ru: 'Семейная вилла', kz: 'Отбасылық вилла' },
    { x: 18.0, z: 16.8, rotY: -2.4, wall: '#BBF7D0', roof: '#16A34A', ru: 'Эко-коттедж', kz: 'Эко-коттедж' },
  ];
  suburbanHouses.forEach((sh) => {
    const h = buildRealisticMultiPartHouse({
      x: sh.x,
      z: sh.z,
      rotY: sh.rotY,
      worldId,
      wallHex: sh.wall,
      roofHex: sh.roof,
      isNightMode,
      ruName: sh.ru,
      kzName: sh.kz,
    });
    parent.add(h);
    refs.obstacles.push({ x: sh.x, z: sh.z, radius: 2.3 });
  });

  // 6. Cozy wooden benches & flower planters around central plaza
  for (let b = 0; b < 4; b++) {
    const a = (b / 4) * Math.PI * 2 + Math.PI / 4;
    const bx = Math.cos(a) * 4.25;
    const bz = Math.sin(a) * 4.25;
    const bench = new THREE.Group();
    bench.position.set(bx, 0, bz);
    bench.rotation.y = -a + Math.PI / 2;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.42), woodMat);
    seat.position.y = 0.36;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.38, 0.08), woodMat);
    back.position.set(0, 0.6, -0.17);
    [-0.45, 0.45].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.35, 0.36), metalMat);
      leg.position.set(lx, 0.18, 0);
      bench.add(leg);
    });
    bench.add(seat, back);
    parent.add(bench);
  }
}

/**
 * Interactive 4-Step Construction Simulator Rig in `construction_city`:
 * Stage 0: Staked Earth Plot -> Stage 1: Excavated Foundation Pit -> Stage 2: Poured Concrete Slab
 * -> Stage 3: Stacked Brick Walls & Scaffolding -> Stage 4: Finished Brick-and-Glass House + Roof!
 */
export function buildConstructionSiteRig(
  constructionStage: number,
  isNightMode: boolean,
  shadowTex: THREE.Texture,
): THREE.Group {
  const site = new THREE.Group();
  site.position.set(0, 0, -4.8);
  site.userData.interactiveType = 'construction_site';
  site.userData.constructionStage = constructionStage;
  site.userData.ruName =
    constructionStage >= 4
      ? 'Готовый кирпично-стеклянный дом!'
      : `Стройплощадка: этап ${constructionStage + 1}/4 (нажми чтобы строить!)`;
  site.userData.kzName =
    constructionStage >= 4
      ? 'Дайын кірпіш-әйнек үй!'
      : `Құрылыс алаңы: ${constructionStage + 1}/4 кезең (салу үшін бас!)`;

  const soilMat = new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.92 });
  const gravelMat = createStoneRockMaterial('#94A3B8', '#64748B');
  const concreteMat = createStoneRockMaterial('#CBD5E1', '#94A3B8');
  const brickMat = createBlockPbrMaterial('#C2410C', 'brick');
  const woodMat = createWoodBarkMaterial('#B45309', '#78350F');
  const roofMat = createRoofTileMaterial('#DC2626');
  const metalMat = createBrushedMetalMaterial('#94A3B8', 0.25);
  const hazardMat = createClearcoatMaterial(0xfacc15, 0.2, 0.25);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: isNightMode ? 0xfef08a : 0xbae6fd,
    emissive: isNightMode ? 0xfacc15 : 0x38bdf8,
    emissiveIntensity: isNightMode ? 1.4 : 0.22,
    roughness: 0.08,
    clearcoat: 1,
    transparent: true,
    opacity: isNightMode ? 0.88 : 0.62,
  });

  // Base plot perimeter & safety bollards
  const plotPad = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 4.2), soilMat);
  plotPad.position.y = 0.04;
  plotPad.receiveShadow = true;
  site.add(plotPad);

  [
    [-2.4, -1.9],
    [2.4, -1.9],
    [-2.4, 1.9],
    [2.4, 1.9],
  ].forEach(([bx, bz]) => {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.55, 8), hazardMat);
    bollard.position.set(bx, 0.3, bz);
    site.add(bollard);
  });

  if (constructionStage >= 1 && constructionStage < 2) {
    // Stage 1: Excavated foundation pit with gravel bed & dirt rim
    const pitBed = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 3.0), gravelMat);
    pitBed.position.y = 0.09;
    pitBed.receiveShadow = true;
    site.add(pitBed);
    [-1.95, 1.95].forEach((mx) => {
      const mound = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 3.2), soilMat);
      mound.position.set(mx, 0.22, 0);
      site.add(mound);
    });
  }

  if (constructionStage >= 2) {
    // Stage 2: Poured reinforced concrete foundation slab
    const slab = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.38, 3.1), concreteMat);
    slab.position.y = 0.23;
    slab.castShadow = true;
    slab.receiveShadow = true;
    site.add(slab);
    if (constructionStage === 2) {
      // Exposed rebar pins waiting for brickwork
      for (let i = -3; i <= 3; i++) {
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 6), metalMat);
        pin.position.set(i * 0.52, 0.58, 1.38);
        site.add(pin);
      }
    }
  }

  if (constructionStage >= 3) {
    // Stage 3: Stacked brick walls + scaffolding poles + glass window openings
    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.28), brickMat);
    frontLeft.position.set(-1.25, 1.44, 1.32);
    frontLeft.castShadow = true;
    site.add(frontLeft);

    const frontRight = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.28), brickMat);
    frontRight.position.set(1.25, 1.44, 1.32);
    frontRight.castShadow = true;
    site.add(frontRight);

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.68, 0.42, 0.28), brickMat);
    lintel.position.set(0, 2.26, 1.32);
    site.add(lintel);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.68, 2.05, 0.28), brickMat);
    backWall.position.set(0, 1.44, -1.32);
    backWall.castShadow = true;
    site.add(backWall);

    [-1.72, 1.72].forEach((sx) => {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.05, 2.6), brickMat);
      sideWall.position.set(sx, 1.44, 0);
      sideWall.castShadow = true;
      site.add(sideWall);
    });

    if (constructionStage === 3) {
      // Scaffolding bars around brick shell
      [-2.15, 2.15].forEach((sx) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.75, 8), hazardMat);
        pole.position.set(sx, 1.4, 1.65);
        site.add(pole);
      });
    }
  }

  if (constructionStage >= 4) {
    // Stage 4: Complete brick-and-glass house with transparent windows, balcony, door & tiled gabled roof!
    [-1.25, 1.25].forEach((wx) => {
      const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.1), glassMat);
      glassPane.position.set(wx, 1.45, 1.42);
      site.add(glassPane);
    });

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.22, 0.14), woodMat);
    door.position.set(0, 1.04, 1.36);
    site.add(door);

    const balcony = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 0.62), concreteMat);
    balcony.position.set(0, 2.05, 1.62);
    site.add(balcony);

    const roofL = new THREE.Mesh(new THREE.BoxGeometry(4.15, 0.2, 2.05), roofMat);
    roofL.position.set(0, 3.02, -0.78);
    roofL.rotation.x = -0.52;
    roofL.castShadow = true;
    site.add(roofL);

    const roofR = new THREE.Mesh(new THREE.BoxGeometry(4.15, 0.2, 2.05), roofMat);
    roofR.position.set(0, 3.02, 0.78);
    roofR.rotation.x = 0.52;
    roofR.castShadow = true;
    site.add(roofR);

    const roofRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.18, 8), roofMat);
    roofRidge.rotation.z = Math.PI / 2;
    roofRidge.position.y = 3.55;
    site.add(roofRidge);
  }

  void shadowTex;
  return site;
}

/**
 * Full 3D Auto Factory environment for `vehicle_factory`:
 * Assembly hangar, conveyor belt with spinning rollers, articulated yellow robotic arms,
 * hydraulic car lift, glowing paint booth, warehouse racks, and interactive station beacons.
 */
export function buildAutoFactoryEnvironment(
  parent: THREE.Group,
  refs: WorldAnimationRefs,
  shadowTex: THREE.Texture,
  isNightMode: boolean,
  factoryStep = 0,
  paintColorHex = '#38BDF8',
): AutoFactoryRig {
  const steelMat = createBrushedMetalMaterial('#94A3B8', 0.32);
  const brightSteel = createBrushedMetalMaterial('#E2E8F0', 0.22);
  const hazardYellow = createClearcoatMaterial(0xfacc15, 0.28, 0.24);
  const robotOrange = createClearcoatMaterial(0xf97316, 0.3, 0.2);
  const conveyorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const glassWallMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.1,
    transparent: true,
    opacity: 0.42,
    clearcoat: 0.9,
  });

  // Main Assembly Hall Structure at z = -4.5
  const hall = new THREE.Group();
  hall.position.set(0, 0, -4.5);

  const factoryFloor = new THREE.Mesh(
    new THREE.BoxGeometry(13.6, 0.18, 8.2),
    createStoneRockMaterial('#CBD5E1', '#94A3B8'),
  );
  factoryFloor.position.y = 0.09;
  factoryFloor.receiveShadow = true;
  hall.add(factoryFloor);

  // Steel gantry pillars & glass skylight roof arches
  [-5.8, -1.9, 1.9, 5.8].forEach((px) => {
    [-3.6, 3.6].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.6, 0.36), steelMat);
      col.position.set(px, 2.3, pz);
      col.castShadow = true;
      hall.add(col);
    });
    const truss = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 7.6), hazardYellow);
    truss.position.set(px, 4.6, 0);
    hall.add(truss);
  });

  const roofGlass = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.12, 7.4), glassWallMat);
  roofGlass.position.set(0, 4.78, 0);
  hall.add(roofGlass);

  // Back wall glass + factory emblem
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(12.0, 2.6, 0.18), glassWallMat);
  backWall.position.set(0, 2.6, -3.7);
  hall.add(backWall);

  // Motorized Conveyor Belt along center of hall
  const conveyorBed = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.32, 2.0), conveyorMat);
  conveyorBed.position.set(0, 0.34, 0);
  conveyorBed.receiveShadow = true;
  hall.add(conveyorBed);

  const conveyorRollers: THREE.Mesh[] = [];
  for (let i = -5; i <= 5; i++) {
    const rollerPivot = new THREE.Group();
    rollerPivot.rotation.x = Math.PI / 2;
    rollerPivot.position.set(i * 0.98, 0.52, 0);
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.85, 10), brightSteel);
    rollerPivot.add(roller);
    hall.add(rollerPivot);
    conveyorRollers.push(roller);
    refs.rotators.push({ mesh: roller, speed: 3.2 });
  }

  // Progressive 3D Car-under-Assembly sitting on the conveyor (reflects factoryStep 0..11!)
  const stageCarGroup = new THREE.Group();
  const stageX = THREE.MathUtils.clamp(-4.0 + factoryStep * 0.72, -4.0, 4.0);
  stageCarGroup.position.set(stageX, 0.65, 0);
  stageCarGroup.userData.interactiveType = 'factory_station';
  stageCarGroup.userData.stationStep = factoryStep;
  stageCarGroup.userData.ruName = 'Авто на конвейере (нажми для сборки!)';
  stageCarGroup.userData.kzName = 'Конвейердегі көлік (жинау үшін бас!)';

  const bodyPaint = createClearcoatMaterial(new THREE.Color(paintColorHex).getHex(), 0.35, 0.18);
  if (factoryStep >= 2) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.36, 1.35), brightSteel);
    frame.castShadow = true;
    stageCarGroup.add(frame);
  }
  if (factoryStep >= 3) {
    const shell = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.52, 1.3),
      factoryStep >= 8 ? bodyPaint : steelMat,
    );
    shell.position.y = 0.36;
    shell.castShadow = true;
    stageCarGroup.add(shell);
  }
  if (factoryStep >= 4) {
    [
      [-0.78, -0.72],
      [0.78, -0.72],
      [-0.78, 0.72],
      [0.78, 0.72],
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.22, 14),
        conveyorMat,
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, -0.05, wz);
      stageCarGroup.add(wheel);
    });
  }
  if (factoryStep >= 6) {
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.45, 1.15),
      factoryStep >= 8 ? bodyPaint : steelMat,
    );
    roof.position.set(-0.1, 0.82, 0);
    stageCarGroup.add(roof);
  }
  if (factoryStep >= 7) {
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 1.18), glassWallMat);
    windshield.position.set(0.35, 0.8, 0);
    stageCarGroup.add(windshield);
  }
  hall.add(stageCarGroup);
  refs.bobbers.push({ mesh: stageCarGroup, baseY: 0.65, amp: 0.03, speed: 2.5, phase: 0 });

  // 2 Articulated Yellow/Orange Industrial Robotic Arms beside conveyor
  const robotArms: THREE.Group[] = [];
  [-1.9, 1.4].forEach((rx, idx) => {
    const armBase = new THREE.Group();
    armBase.position.set(rx, 0.18, idx === 0 ? -1.85 : 1.85);
    armBase.userData.interactiveType = 'factory_station';
    armBase.userData.ruName = 'Робот-сборщик на линии';
    armBase.userData.kzName = 'Желідегі құрастырушы робот';

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.4, 12), hazardYellow);
    pedestal.position.y = 0.2;
    armBase.add(pedestal);

    const turret = new THREE.Group();
    turret.position.y = 0.45;
    const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.35, 0.26), robotOrange);
    lowerArm.position.y = 0.65;
    lowerArm.rotation.x = idx === 0 ? 0.35 : -0.35;
    turret.add(lowerArm);

    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.1, 0.2), hazardYellow);
    upperArm.position.set(0, 1.25, idx === 0 ? 0.55 : -0.55);
    upperArm.rotation.x = idx === 0 ? 1.15 : -1.15;
    turret.add(upperArm);

    const weldTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.6,
      }),
    );
    weldTip.position.set(0, 1.0, idx === 0 ? 1.05 : -1.05);
    turret.add(weldTip);

    armBase.add(turret);
    hall.add(armBase);
    robotArms.push(turret);
    refs.pendulums.push({ mesh: turret, amp: 0.22, speed: 2.2 + idx * 0.5, phase: idx * 1.4 });
  });

  // Paint Booth Arch at right end (x = +3.2)
  const paintBooth = new THREE.Group();
  paintBooth.position.set(3.2, 0.18, 0);
  paintBooth.userData.interactiveType = 'factory_station';
  paintBooth.userData.stationStep = 8;
  paintBooth.userData.ruName = 'Покрасочная камера';
  paintBooth.userData.kzName = 'Бояу камерасы';

  [-1.25, 1.25].forEach((pz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.3, 0.24), brightSteel);
    post.position.set(0, 1.15, pz);
    paintBooth.add(post);
  });
  const sprayBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 2.75), brightSteel);
  sprayBar.position.set(0, 2.35, 0);
  paintBooth.add(sprayBar);

  const paintNozzleLight = new THREE.MeshStandardMaterial({
    color: new THREE.Color(paintColorHex),
    emissive: new THREE.Color(paintColorHex),
    emissiveIntensity: isNightMode ? 1.5 : 0.85,
  });
  [-0.65, 0, 0.65].forEach((nz) => {
    const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 8), paintNozzleLight);
    nozzle.position.set(0, 2.15, nz);
    nozzle.rotation.x = Math.PI;
    paintBooth.add(nozzle);
  });
  hall.add(paintBooth);

  // Parts Warehouse Storage Rack on left side (x: -4.8, z: -2.4)
  const warehouseRack = new THREE.Group();
  warehouseRack.position.set(-4.8, 0.18, -2.4);
  warehouseRack.userData.interactiveType = 'factory_station';
  warehouseRack.userData.stationStep = 1;
  warehouseRack.userData.ruName = 'Склад автозапчастей';
  warehouseRack.userData.kzName = 'Автобөлшектер қоймасы';

  [-0.9, 0.9].forEach((rx) => {
    const upright = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 0.9), steelMat);
    upright.position.set(rx, 1.05, 0);
    warehouseRack.add(upright);
  });
  [0.65, 1.35, 2.0].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.95), hazardYellow);
    shelf.position.set(0, sy, 0);
    warehouseRack.add(shelf);
  });
  for (let t = 0; t < 3; t++) {
    const spareTire = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.09, 8, 14), conveyorMat);
    spareTire.position.set(-0.48 + t * 0.48, 0.92, 0);
    warehouseRack.add(spareTire);
  }
  const crateBox = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 0.55), robotOrange);
  crateBox.position.set(-0.35, 1.6, 0);
  warehouseRack.add(crateBox);
  hall.add(warehouseRack);

  // Hydraulic Lift Inspection Station outside hall entrance (x: 4.8, z: 2.6)
  const liftPlatform = new THREE.Group();
  liftPlatform.position.set(4.8, 0.18, 2.6);
  liftPlatform.userData.interactiveType = 'factory_station';
  liftPlatform.userData.stationStep = 9;
  liftPlatform.userData.ruName = 'Стенд проверки качества';
  liftPlatform.userData.kzName = 'Сапа тексеру стенді';

  const liftDeck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 1.6), hazardYellow);
  liftDeck.position.y = 0.25;
  liftPlatform.add(liftDeck);
  [-1.05, 1.05].forEach((lx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.9, 0.18), robotOrange);
    post.position.set(lx, 0.95, 0);
    liftPlatform.add(post);
  });
  hall.add(liftPlatform);

  parent.add(hall);
  refs.obstacles.push({ x: 0, z: -4.5, radius: 3.8 });
  void shadowTex;

  return {
    robotArms,
    conveyorRollers,
    washBrushes: [],
    stageCarGroup,
    paintNozzleLight,
    liftPlatform,
  };
}
