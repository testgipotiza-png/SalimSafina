import * as THREE from 'three';
import {
  createAnimalCoatMaterial,
  createClearcoatMaterial,
  createDinoSkinMaterial,
} from './materials';
import {
  CartoonFaceRig,
  createContactShadow,
} from './characterFactory';

export type AnimalSpeciesKind =
  | 'dino'
  | 'unicorn'
  | 'cat'
  | 'dolphin'
  | 'cow'
  | 'puppy'
  | 'rabbit'
  | 'bird'
  | 'sheep'
  | 'horse'
  | 'fish'
  | 'goat'
  | 'pig'
  | 'fox'
  | 'bear'
  | 'deer'
  | 'hedgehog'
  | 'squirrel'
  | 'panda'
  | 'lion'
  | 'elephant'
  | 'giraffe'
  | 'zebra'
  | 'trex'
  | 'triceratops'
  | 'brachiosaurus'
  | 'stegosaurus'
  | 'velociraptor'
  | 'pteranodon'
  | 'ankylosaurus'
  | 'shark'
  | 'sea_turtle'
  | 'manta_ray'
  | 'jellyfish';

function buildAnimalFace(
  headGroup: THREE.Group,
  eyeX: number,
  eyeY: number,
  eyeZ: number,
  eyeRadius: number,
  irisColor: number,
  mouthY: number,
  mouthZ: number,
  blinkOffset: number,
): CartoonFaceRig {
  const scleraMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.14, clearcoat: 0.8 });
  const irisMat = new THREE.MeshPhysicalMaterial({ color: irisColor, roughness: 0.16, clearcoat: 0.85 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const browMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xfca5a5, roughness: 0.8, transparent: true, opacity: 0.72 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });

  const makeEye = (side: -1 | 1) => {
    const eg = new THREE.Group();
    eg.position.set(side * eyeX, eyeY, eyeZ);
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius, 14, 12), scleraMat);
    sclera.scale.set(0.96, 1.14, 0.64);
    eg.add(sclera);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius * 0.66, 12, 10), irisMat);
    iris.scale.set(1, 1.08, 0.5);
    iris.position.set(0, -0.004, eyeRadius * 0.45);
    eg.add(iris);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius * 0.36, 10, 8), pupilMat);
    pupil.scale.set(1, 1.05, 0.5);
    pupil.position.set(0, -0.004, eyeRadius * 0.64);
    eg.add(pupil);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(eyeRadius * 0.19, 6, 6), glintMat);
    glint.position.set(eyeRadius * 0.2, eyeRadius * 0.26, eyeRadius * 0.76);
    eg.add(glint);
    headGroup.add(eg);
    return eg;
  };

  const leftEyeGroup = makeEye(-1);
  const rightEyeGroup = makeEye(1);
  const browGeo = new THREE.CapsuleGeometry(eyeRadius * 0.18, eyeRadius * 0.9, 4, 8);
  browGeo.rotateZ(Math.PI / 2);
  const leftBrow = new THREE.Mesh(browGeo, browMat);
  leftBrow.position.set(-eyeX, eyeY + eyeRadius * 1.35, eyeZ + 0.018);
  const rightBrow = new THREE.Mesh(browGeo, browMat);
  rightBrow.position.set(eyeX, eyeY + eyeRadius * 1.35, eyeZ + 0.018);
  headGroup.add(leftBrow, rightBrow);

  const cheekGeo = new THREE.SphereGeometry(eyeRadius * 0.64, 8, 6);
  const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
  leftCheek.scale.set(1.25, 0.68, 0.42);
  leftCheek.position.set(-eyeX * 1.44, eyeY - eyeRadius * 1.02, eyeZ - 0.01);
  const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
  rightCheek.scale.set(1.25, 0.68, 0.42);
  rightCheek.position.set(eyeX * 1.44, eyeY - eyeRadius * 1.02, eyeZ - 0.01);
  headGroup.add(leftCheek, rightCheek);

  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.04, 0.011, 8, 12, Math.PI * 0.78),
    mouthMat,
  );
  mouth.rotation.z = Math.PI + (Math.PI - Math.PI * 0.78) / 2;
  mouth.position.set(0, mouthY, mouthZ);
  headGroup.add(mouth);

  return {
    leftEyeGroup,
    rightEyeGroup,
    leftBrow,
    rightBrow,
    mouth,
    leftCheek,
    rightCheek,
    blinkOffset,
  };
}

export function buildDetailedAnimalMesh(
  kind: AnimalSpeciesKind,
  shadowTex: THREE.Texture,
  ruName: string,
  kzName: string,
): THREE.Group {
  const g = new THREE.Group();
  g.userData.interactiveType = 'animal';
  g.userData.animalKind = kind;
  g.userData.ruName = ruName;
  g.userData.kzName = kzName;

  if (
    kind !== 'bird' &&
    kind !== 'fish' &&
    kind !== 'pteranodon' &&
    kind !== 'shark' &&
    kind !== 'sea_turtle' &&
    kind !== 'manta_ray' &&
    kind !== 'jellyfish'
  ) {
    g.add(createContactShadow(shadowTex, kind === 'elephant' || kind === 'brachiosaurus' || kind === 'trex' ? 1.28 : 0.92));
  }

  // Aquatic & Avian species
  if (kind === 'bird') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), createClearcoatMaterial(0x38bdf8, 0.1, 0.35));
    body.scale.set(0.92, 0.88, 1.24);
    g.add(body);
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 6), createClearcoatMaterial(0xfacc15, 0.1, 0.35));
    crest.position.set(0, 0.18, 0.04);
    g.add(crest);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 8), createClearcoatMaterial(0xf97316, 0.1, 0.3));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.01, 0.24);
    g.add(beak);
    const wings: THREE.Mesh[] = [];
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.45 });
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), wingMat);
      wing.scale.set(1.3, 0.22, 0.68);
      wing.position.set(side * 0.22, 0.04, 0);
      g.add(wing);
      wings.push(wing);
    });
    g.userData.wings = wings;
    g.userData.face = buildAnimalFace(g, 0.08, 0.05, 0.17, 0.036, 0x0f172a, -0.04, 0.19, 0.5);
    return g;
  }

  if (kind === 'fish' || kind === 'dolphin') {
    const isDolphin = kind === 'dolphin';
    const mainMat = createClearcoatMaterial(isDolphin ? 0x38bdf8 : 0x06b6d4, 0.14, 0.24);
    const accentMat = createClearcoatMaterial(isDolphin ? 0xe0f2fe : 0xfacc15, 0.12, 0.28);

    const lod = new THREE.LOD();
    const hiDetail = new THREE.Group();
    const loDetail = new THREE.Group();

    const body = new THREE.Mesh(
      isDolphin ? new THREE.CapsuleGeometry(0.3, 0.84, 12, 16) : new THREE.SphereGeometry(0.28, 14, 12),
      mainMat,
    );
    if (isDolphin) body.rotation.x = Math.PI / 2;
    else body.scale.set(0.72, 0.96, 1.38);
    body.position.y = 0.68;
    body.castShadow = true;
    hiDetail.add(body);

    if (isDolphin) {
      const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.23, 0.72, 8, 12), accentMat);
      belly.rotation.x = Math.PI / 2;
      belly.position.set(0, 0.59, 0.04);
      hiDetail.add(belly);
      [-1, 1].forEach((side) => {
        const flipper = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 0.18), mainMat);
        flipper.position.set(side * 0.34, 0.56, 0.12);
        flipper.rotation.y = side * -0.45;
        flipper.rotation.z = side * -0.22;
        hiDetail.add(flipper);
      });
    }

    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 8), isDolphin ? mainMat : accentMat);
    dorsal.position.set(0, 1.02, -0.05);
    dorsal.rotation.x = -0.38;
    hiDetail.add(dorsal);

    const loMesh = new THREE.Mesh(new THREE.SphereGeometry(0.34, 6, 6), mainMat);
    loMesh.scale.set(0.85, 0.85, 1.8);
    loMesh.position.y = 0.68;
    loDetail.add(loMesh);

    lod.addLevel(hiDetail, 0);
    lod.addLevel(loDetail, 26);
    g.add(lod);

    const tail = new THREE.Group();
    tail.position.set(0, 0.68, isDolphin ? -0.64 : -0.42);
    const fluke = new THREE.Mesh(new THREE.BoxGeometry(isDolphin ? 0.48 : 0.08, isDolphin ? 0.07 : 0.36, 0.24), accentMat);
    tail.add(fluke);
    g.add(tail);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.7, isDolphin ? 0.46 : 0.22);
    g.add(headGroup);
    if (isDolphin) {
      const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.2, 6, 8), mainMat);
      snout.rotation.x = Math.PI / 2;
      snout.position.set(0, -0.06, 0.26);
      headGroup.add(snout);
    }
    g.userData.face = buildAnimalFace(headGroup, 0.15, 0.05, 0.15, 0.055, 0x0284c7, -0.06, 0.2, 1.1);
    g.userData.headGroup = headGroup;
    g.userData.tail = tail;
    return g;
  }

  if (kind === 'shark') {
    const sharkMat = createClearcoatMaterial(0x334155, 0.16, 0.26);
    const bellyMat = createClearcoatMaterial(0xe2e8f0, 0.1, 0.28);
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });

    const lod = new THREE.LOD();
    const hiDetail = new THREE.Group();
    const loDetail = new THREE.Group();

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.45, 10, 16), sharkMat);
    torso.rotation.x = Math.PI / 2;
    torso.position.y = 0.86;
    torso.castShadow = true;
    hiDetail.add(torso);

    const underbelly = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 1.25, 8, 12), bellyMat);
    underbelly.rotation.x = Math.PI / 2;
    underbelly.position.set(0, 0.73, 0.05);
    hiDetail.add(underbelly);

    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.68, 8), sharkMat);
    dorsal.position.set(0, 1.44, -0.1);
    dorsal.rotation.x = -0.35;
    dorsal.scale.set(0.35, 1, 1.2);
    hiDetail.add(dorsal);

    [-1, 1].forEach((side) => {
      const pec = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.34), sharkMat);
      pec.position.set(side * 0.58, 0.7, 0.25);
      pec.rotation.y = side * -0.45;
      pec.rotation.z = side * -0.25;
      hiDetail.add(pec);
      // 3 anatomical gill slits per side
      for (let gs = 0; gs < 3; gs++) {
        const gill = new THREE.Mesh(
          new THREE.BoxGeometry(0.025, 0.19, 0.02),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 }),
        );
        gill.position.set(side * 0.39, 0.85, 0.56 - gs * 0.085);
        gill.rotation.x = 0.14;
        hiDetail.add(gill);
      }
    });

    const loMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.4, 4, 8), sharkMat);
    loMesh.rotation.x = Math.PI / 2;
    loMesh.position.y = 0.86;
    loDetail.add(loMesh);

    lod.addLevel(hiDetail, 0);
    lod.addLevel(loDetail, 30);
    g.add(lod);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.88, 0.92);
    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.62, 12), sharkMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.06, 0.25);
    headGroup.add(snout);

    // Upper teeth row
    for (let ut = -2; ut <= 2; ut++) {
      const uTooth = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.065, 5), toothMat);
      uTooth.rotation.x = Math.PI;
      uTooth.position.set(ut * 0.068, -0.05, 0.34);
      headGroup.add(uTooth);
    }

    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, -0.14, 0.02);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.44), bellyMat);
    jaw.position.set(0, 0, 0.18);
    jawPivot.add(jaw);
    for (let t = -2; t <= 2; t++) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.075, 5), toothMat);
      tooth.position.set(t * 0.065, 0.08, 0.34);
      jawPivot.add(tooth);
    }
    headGroup.add(jawPivot);
    g.userData.jawPivot = jawPivot;
    g.userData.face = buildAnimalFace(headGroup, 0.22, 0.1, 0.12, 0.055, 0xf59e0b, -0.12, 0.26, 0.4);
    g.add(headGroup);
    g.userData.headGroup = headGroup;

    const tail = new THREE.Group();
    tail.position.set(0, 0.86, -0.95);
    const tailSeg1 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 8), sharkMat);
    tailSeg1.rotation.x = -Math.PI / 2;
    tailSeg1.position.z = -0.28;
    tail.add(tailSeg1);
    const upperFin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.28), sharkMat);
    upperFin.position.set(0, 0.24, -0.62);
    upperFin.rotation.x = 0.42;
    tail.add(upperFin);
    const lowerFin = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.4, 0.22), sharkMat);
    lowerFin.position.set(0, -0.18, -0.58);
    lowerFin.rotation.x = -0.42;
    tail.add(lowerFin);
    g.add(tail);
    g.userData.tail = tail;
    return g;
  }

  if (kind === 'sea_turtle') {
    const shellMat = createDinoSkinMaterial('#2B5F38', '#14381E');
    const skinMat = createDinoSkinMaterial('#4D8B58', '#2F5C38');
    const plastronMat = new THREE.MeshStandardMaterial({ color: 0xe6d79c, roughness: 0.62 });

    const lod = new THREE.LOD();
    const hiDetail = new THREE.Group();
    const loDetail = new THREE.Group();

    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), shellMat);
    shell.scale.set(1.0, 0.65, 1.24);
    shell.position.y = 0.52;
    shell.castShadow = true;
    hiDetail.add(shell);

    const plastron = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.44, 0.1, 16), plastronMat);
    plastron.scale.set(1, 1, 1.2);
    plastron.position.y = 0.48;
    hiDetail.add(plastron);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.065, 8, 18), plastronMat);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1, 1.24, 1);
    rim.position.y = 0.52;
    hiDetail.add(rim);

    const loMesh = new THREE.Mesh(new THREE.SphereGeometry(0.54, 8, 6), shellMat);
    loMesh.scale.set(1, 0.55, 1.2);
    loMesh.position.y = 0.52;
    loDetail.add(loMesh);

    lod.addLevel(hiDetail, 0);
    lod.addLevel(loDetail, 26);
    g.add(lod);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.6, 0.72);
    const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.2, 6, 8), skinMat);
    neck.rotation.x = Math.PI / 2.2;
    neck.position.set(0, -0.02, -0.14);
    headGroup.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
    head.scale.set(0.95, 0.9, 1.12);
    headGroup.add(head);
    g.userData.face = buildAnimalFace(headGroup, 0.09, 0.05, 0.15, 0.044, 0x0f172a, -0.05, 0.18, 0.7);
    g.add(headGroup);
    g.userData.headGroup = headGroup;

    const wings: THREE.Object3D[] = [];
    [-1, 1].forEach((side) => {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), skinMat);
      shoulder.position.set(side * 0.42, 0.5, 0.28);
      g.add(shoulder);
      const flipper = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.46, 6, 10), skinMat);
      flipper.scale.set(1, 1, 0.42);
      flipper.rotation.z = side * Math.PI / 2;
      flipper.rotation.y = side * -0.4;
      flipper.position.set(side * 0.6, 0.5, 0.24);
      g.add(flipper);
      wings.push(flipper);

      const backFlipper = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.26, 6, 8), skinMat);
      backFlipper.scale.set(1, 1, 0.42);
      backFlipper.rotation.z = side * Math.PI / 2;
      backFlipper.rotation.y = side * 0.45;
      backFlipper.position.set(side * 0.42, 0.46, -0.45);
      g.add(backFlipper);
    });
    g.userData.wings = wings;
    return g;
  }

  if (kind === 'manta_ray') {
    const topMat = createClearcoatMaterial(0x1e3a8a, 0.2, 0.24);
    const wingMat = createClearcoatMaterial(0x38bdf8, 0.18, 0.26);
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });

    const lod = new THREE.LOD();
    const hiDetail = new THREE.Group();
    const loDetail = new THREE.Group();

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 10), topMat);
    body.scale.set(1.25, 0.28, 1.35);
    body.position.y = 0.72;
    hiDetail.add(body);

    const underBody = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 8), bellyMat);
    underBody.scale.set(1.18, 0.18, 1.25);
    underBody.position.y = 0.65;
    hiDetail.add(underBody);

    [-0.22, 0.22].forEach((cx) => {
      const horn = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.24, 4, 6), wingMat);
      horn.rotation.x = Math.PI / 2;
      horn.position.set(cx, 0.7, 0.66);
      hiDetail.add(horn);
    });

    const loBody = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 1.1), topMat);
    loBody.position.y = 0.72;
    loDetail.add(loBody);

    lod.addLevel(hiDetail, 0);
    lod.addLevel(loDetail, 28);
    g.add(lod);

    const wings: THREE.Object3D[] = [];
    [-1, 1].forEach((side) => {
      const wg = new THREE.Group();
      wg.position.set(side * 0.42, 0.72, 0.05);
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.15, 4), wingMat);
      blade.rotation.z = side * -Math.PI / 2;
      blade.scale.set(0.22, 1.0, 1.1);
      blade.position.set(side * 0.56, 0, -0.05);
      wg.add(blade);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.35, 6), topMat);
      tip.rotation.z = side * -Math.PI / 2.2;
      tip.scale.set(0.4, 1, 0.7);
      tip.position.set(side * 1.05, 0.04, -0.14);
      wg.add(tip);
      g.add(wg);
      wings.push(wg);
    });
    g.userData.wings = wings;

    const tail = new THREE.Group();
    tail.position.set(0, 0.72, -0.58);
    const whip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.95, 6), topMat);
    whip.rotation.x = -Math.PI / 2;
    whip.position.z = -0.45;
    tail.add(whip);
    g.add(tail);
    g.userData.tail = tail;

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.75, 0.52);
    g.userData.face = buildAnimalFace(headGroup, 0.18, 0.02, 0.08, 0.04, 0xfef08a, -0.05, 0.14, 0.8);
    g.add(headGroup);
    g.userData.headGroup = headGroup;
    return g;
  }

  if (kind === 'jellyfish') {
    const bellMat = new THREE.MeshPhysicalMaterial({
      color: 0xe879f9,
      emissive: 0xc026d3,
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: 0.74,
      roughness: 0.12,
      clearcoat: 1,
    });
    const tentMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.85,
      roughness: 0.25,
    });

    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), bellMat);
    dome.position.y = 1.15;
    g.add(dome);
    g.userData.jellyDome = dome;

    // Glowing radial bioluminescent bell ribs & scalloped rim
    for (let r = 0; r < 6; r++) {
      const ang = (r / 6) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.014, 6, 12, Math.PI * 0.52), tentMat);
      rib.rotation.y = ang;
      rib.position.y = 1.12;
      g.add(rib);
    }
    const bellRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 8, 20), tentMat);
    bellRim.rotation.x = Math.PI / 2;
    bellRim.position.y = 1.07;
    g.add(bellRim);

    const core = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), tentMat);
    core.position.y = 1.08;
    g.add(core);

    const tentacles: THREE.Object3D[] = [];
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const tg = new THREE.Group();
      tg.position.set(Math.cos(ang) * 0.22, 1.0, Math.sin(ang) * 0.22);
      const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.008, 0.65, 6), tentMat);
      strand.position.y = -0.32;
      tg.add(strand);
      g.add(tg);
      tentacles.push(tg);
    }
    g.userData.tentacles = tentacles;
    return g;
  }

  // Pteranodon (Flying Dinosaur!)
  if (kind === 'pteranodon') {
    const skinMat = createDinoSkinMaterial('#F97316', '#C2410C');
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.55, side: THREE.DoubleSide });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.52, 8, 12), skinMat);
    body.rotation.x = Math.PI / 2;
    body.position.y = 1.65;
    g.add(body);
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.82, 0.45);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.48, 8), createClearcoatMaterial(0xfacc15, 0.1, 0.3));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.02, 0.26);
    headGroup.add(beak);
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.44, 8), skinMat);
    crest.rotation.x = -Math.PI / 2.2;
    crest.position.set(0, 0.12, -0.22);
    headGroup.add(crest);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), skinMat);
    headGroup.add(skull);
    g.userData.face = buildAnimalFace(headGroup, 0.09, 0.04, 0.12, 0.045, 0xf59e0b, -0.05, 0.16, 0.4);
    g.add(headGroup);
    g.userData.headGroup = headGroup;

    const wings: THREE.Object3D[] = [];
    [-1, 1].forEach((side) => {
      const wg = new THREE.Group();
      wg.position.set(side * 0.22, 1.72, 0.05);
      const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.55), wingMat);
      wingBlade.position.set(side * 0.58, 0, -0.06);
      wg.add(wingBlade);
      g.add(wg);
      wings.push(wg);
    });
    g.userData.wings = wings;
    return g;
  }

  // Dinosaur Species (dino/triceratops, trex, brachiosaurus, stegosaurus, velociraptor, ankylosaurus)
  if (
    kind === 'dino' ||
    kind === 'triceratops' ||
    kind === 'trex' ||
    kind === 'brachiosaurus' ||
    kind === 'stegosaurus' ||
    kind === 'velociraptor' ||
    kind === 'ankylosaurus'
  ) {
    const dinoPalettes: Record<string, { base: string; accent: string; belly: number; legH: number }> = {
      dino: { base: '#4D734C', accent: '#2E472D', belly: 0xd9cfa8, legH: 0.34 },
      triceratops: { base: '#5F714A', accent: '#39452C', belly: 0xd8cba8, legH: 0.34 },
      trex: { base: '#8B4A32', accent: '#4A2518', belly: 0xd6bfa2, legH: 0.46 },
      brachiosaurus: { base: '#5D7078', accent: '#394850', belly: 0xcad6d8, legH: 0.58 },
      stegosaurus: { base: '#5B6D3D', accent: '#3A4624', belly: 0xd1cfb0, legH: 0.34 },
      velociraptor: { base: '#7A5448', accent: '#482F29', belly: 0xdfd0be, legH: 0.42 },
      ankylosaurus: { base: '#7E5E3E', accent: '#4D3823', belly: 0xd6c7ad, legH: 0.28 },
    };
    g.userData.isDinosaur = true;
    const pal = dinoPalettes[kind];
    const skinMat = createDinoSkinMaterial(pal.base, pal.accent);
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xe9dec2, roughness: 0.48, metalness: 0.04 });
    const accentMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(pal.accent).getHex(), roughness: 0.72 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: pal.belly, roughness: 0.76 });

    const isBiped = kind === 'trex' || kind === 'velociraptor';
    const isLongNeck = kind === 'brachiosaurus';
    const bodyY = isBiped ? 0.8 : isLongNeck ? 0.95 : 0.62;
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xfaf6e8, roughness: 0.32 });

    // Wrap static body/belly/back armor in a THREE.LOD for smooth 60 FPS
    const bodyLod = new THREE.LOD();
    const bodyHi = new THREE.Group();
    const bodyLo = new THREE.Group();

    const torso = new THREE.Mesh(
      new THREE.CapsuleGeometry(kind === 'ankylosaurus' ? 0.42 : 0.35, isBiped ? 0.48 : 0.7, 12, 16),
      skinMat,
    );
    torso.rotation.x = isBiped ? Math.PI / 3.2 : Math.PI / 2;
    torso.position.y = bodyY;
    if (kind === 'ankylosaurus') torso.scale.set(1.22, 1.0, 0.85);
    torso.castShadow = true;
    bodyHi.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.29, 12, 10), bellyMat);
    belly.scale.set(0.86, 0.75, 1.32);
    belly.position.set(0, bodyY - 0.12, 0.04);
    bodyHi.add(belly);

    // Dorsal ridge osteoderms
    for (let r = 0; r < 5; r++) {
      const scute = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.115, 5), accentMat);
      scute.position.set(0, bodyY + (isBiped ? 0.24 - r * 0.07 : 0.32), 0.28 - r * 0.19);
      scute.rotation.x = -0.32;
      bodyHi.add(scute);
    }

    const loTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.56, 4, 6), skinMat);
    loTorso.rotation.x = isBiped ? Math.PI / 3.2 : Math.PI / 2;
    loTorso.position.y = bodyY;
    bodyLo.add(loTorso);

    bodyLod.addLevel(bodyHi, 0);
    bodyLod.addLevel(bodyLo, 30);
    g.add(bodyLod);

    // Articulated Multi-Segment Neck & Head placement
    const headGroup = new THREE.Group();
    const neckSegments: THREE.Object3D[] = [];
    if (isLongNeck) {
      const neckJoint0 = new THREE.Group();
      neckJoint0.position.set(0, 1.05, 0.36);
      const seg0 = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.52, 12), skinMat);
      seg0.position.set(0, 0.24, 0.08);
      seg0.rotation.x = 0.26;
      seg0.castShadow = true;
      neckJoint0.add(seg0);

      const neckJoint1 = new THREE.Group();
      neckJoint1.position.set(0, 0.46, 0.16);
      const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.52, 12), skinMat);
      seg1.position.set(0, 0.24, 0.08);
      seg1.rotation.x = 0.26;
      seg1.castShadow = true;
      neckJoint1.add(seg1);

      const neckJoint2 = new THREE.Group();
      neckJoint2.position.set(0, 0.46, 0.16);
      const seg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.46, 12), skinMat);
      seg2.position.set(0, 0.2, 0.06);
      seg2.rotation.x = 0.22;
      neckJoint2.add(seg2);

      headGroup.position.set(0, 0.44, 0.12);
      neckJoint2.add(headGroup);
      neckJoint1.add(neckJoint2);
      neckJoint0.add(neckJoint1);
      g.add(neckJoint0);
      neckSegments.push(neckJoint0, neckJoint1, neckJoint2);
      g.userData.neckSegments = neckSegments;
    } else if (isBiped) {
      headGroup.position.set(0, 1.26, 0.46);
      g.add(headGroup);
    } else {
      headGroup.position.set(0, 0.86, 0.54);
      g.add(headGroup);
    }
    g.userData.headGroup = headGroup;

    const head = new THREE.Mesh(new THREE.SphereGeometry(isBiped ? 0.31 : 0.27, 16, 14), skinMat);
    head.scale.set(0.95, 0.92, 1.22);
    head.castShadow = true;
    headGroup.add(head);

    // Sculpted brow crests & snout nostrils for authentic dinosaur silhouette
    [-0.12, 0.12].forEach((bx) => {
      const browCrest = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.12, 4, 6), accentMat);
      browCrest.rotation.x = Math.PI / 2.2;
      browCrest.position.set(bx, 0.16, 0.18);
      headGroup.add(browCrest);
      const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), accentMat);
      nostril.position.set(bx * 0.5, 0.04, 0.33);
      headGroup.add(nostril);
    });

    if (isBiped) {
      [-0.1, -0.035, 0.035, 0.1].forEach((utx) => {
        const upperTooth = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.06, 5), toothMat);
        upperTooth.rotation.x = Math.PI;
        upperTooth.position.set(utx, -0.055, 0.32);
        headGroup.add(upperTooth);
      });
    }

    // Articulated lower jaw + teeth for predators
    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, -0.09, 0.08);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.13, 0.34), skinMat);
    jaw.position.set(0, -0.02, 0.14);
    jawPivot.add(jaw);
    if (isBiped) {
      [-0.1, -0.03, 0.04, 0.1].forEach((tx) => {
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.068, 5), toothMat);
        tooth.position.set(tx, 0.06, 0.25);
        jawPivot.add(tooth);
      });
    }
    headGroup.add(jawPivot);
    g.userData.jawPivot = jawPivot;

    g.userData.face = buildAnimalFace(headGroup, 0.12, 0.06, 0.24, 0.06, 0xf59e0b, -0.09, 0.35, 0.9);

    // Species-specific dinosaur features!
    if (kind === 'dino' || kind === 'triceratops') {
      const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.35, 0.09, 18), accentMat);
      frill.rotation.x = Math.PI / 2.6;
      frill.position.set(0, 0.22, -0.14);
      headGroup.add(frill);
      for (let f = -3; f <= 3; f++) {
        const frillKnob = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 6), hornMat);
        const ang = f * 0.32;
        frillKnob.position.set(Math.sin(ang) * 0.37, 0.26 + Math.cos(ang) * 0.22, -0.18);
        frillKnob.rotation.z = -ang;
        headGroup.add(frillKnob);
      }
      [-0.13, 0.13].forEach((hx) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.28, 8), hornMat);
        horn.rotation.x = Math.PI / 3;
        horn.position.set(hx, 0.21, 0.22);
        headGroup.add(horn);
      });
      const noseHorn = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.16, 8), hornMat);
      noseHorn.rotation.x = Math.PI / 4;
      noseHorn.position.set(0, 0.04, 0.36);
      headGroup.add(noseHorn);
    } else if (kind === 'stegosaurus') {
      for (let p = 0; p < 5; p++) {
        const plate = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), hornMat);
        plate.scale.set(0.35, 1.25, 0.95);
        plate.position.set(p % 2 === 0 ? -0.06 : 0.06, bodyY + 0.38, 0.34 - p * 0.22);
        g.add(plate);
      }
    } else if (kind === 'ankylosaurus') {
      for (let s = 0; s < 6; s++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 6), hornMat);
        spike.position.set((s % 2 === 0 ? -1 : 1) * 0.38, bodyY + 0.1, 0.3 - Math.floor(s / 2) * 0.3);
        spike.rotation.z = s % 2 === 0 ? 0.85 : -0.85;
        g.add(spike);
      }
    } else if (kind === 'trex' || kind === 'velociraptor') {
      [-0.22, 0.22].forEach((ax) => {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.16, 4, 6), skinMat);
        arm.position.set(ax, bodyY + 0.02, 0.3);
        arm.rotation.x = 0.7;
        g.add(arm);
        [-0.02, 0.02].forEach((cx) => {
          const claw = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.06, 5), hornMat);
          claw.position.set(ax + cx, bodyY - 0.06, 0.42);
          claw.rotation.x = Math.PI * 0.65;
          g.add(claw);
        });
      });
    }

    // Articulated Legs with knee joint cap & clawed feet
    const legs: THREE.Mesh[] = [];
    const legCoords = isBiped
      ? [[-0.2, 0], [0.2, 0]]
      : [[-0.2, -0.26], [0.2, -0.26], [-0.2, 0.26], [0.2, 0.26]];
    legCoords.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, pal.legH, 6, 10), skinMat);
      leg.position.set(lx, pal.legH * 0.65, lz);
      leg.castShadow = true;
      const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.115, 8, 8), accentMat);
      kneeJoint.position.set(0, pal.legH * 0.25, 0.02);
      leg.add(kneeJoint);
      [-0.04, 0, 0.04].forEach((tx) => {
        const toeClaw = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.075, 5), hornMat);
        toeClaw.rotation.x = Math.PI / 2;
        toeClaw.position.set(tx, -pal.legH * 0.56, 0.11);
        leg.add(toeClaw);
      });
      g.add(leg);
      legs.push(leg);
    });
    g.userData.legs = legs;

    // Multi-segment articulated tail with dorsal osteoderms
    const tail = new THREE.Group();
    tail.position.set(0, bodyY - 0.06, -0.45);
    const tailSeg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.42, 10), skinMat);
    tailSeg1.rotation.x = Math.PI / 2;
    tailSeg1.position.z = -0.2;
    tail.add(tailSeg1);
    [-0.12, -0.28].forEach((tz) => {
      const tScute = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 5), accentMat);
      tScute.position.set(0, 0.15, tz);
      tScute.rotation.x = -0.25;
      tail.add(tScute);
    });

    const tailJoint2 = new THREE.Group();
    tailJoint2.position.set(0, 0, -0.4);
    const tailSeg2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.52, 10), skinMat);
    tailSeg2.rotation.x = -Math.PI / 2;
    tailSeg2.position.z = -0.24;
    tailJoint2.add(tailSeg2);
    if (kind === 'ankylosaurus') {
      const club = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), accentMat);
      club.position.z = -0.48;
      tailJoint2.add(club);
    }
    tail.add(tailJoint2);
    g.add(tail);
    g.userData.tail = tail;
    g.userData.tailSegments = [tail, tailJoint2];
    return g;
  }

  // Mammals & Land Animals (cow, goat, pig, horse, unicorn, sheep, cat, puppy, rabbit, fox, bear, deer, hedgehog, squirrel, panda, lion, elephant, giraffe, zebra)
  const specMap: Record<string, {
    coat: THREE.Material;
    belly: number;
    accent: number;
    legH: number;
    earStyle: 'pointed' | 'floppy' | 'round' | 'long' | 'antler' | 'tiny';
    hasMane?: boolean;
    hasTrunk?: boolean;
    longNeck?: boolean;
    spikyBack?: boolean;
    bigTail?: boolean;
  }> = {
    cow: { coat: createAnimalCoatMaterial('spots', '#FFFFFF', '#1E293B'), belly: 0xfff7ed, accent: 0xfbbf24, legH: 0.32, earStyle: 'floppy' },
    zebra: { coat: createAnimalCoatMaterial('stripes', '#F8FAFC', '#1E293B'), belly: 0xf8fafc, accent: 0x0f172a, legH: 0.38, earStyle: 'pointed', hasMane: true },
    giraffe: { coat: createAnimalCoatMaterial('spots', '#FDE047', '#B45309'), belly: 0xfef9c3, accent: 0x92400e, legH: 0.56, earStyle: 'tiny', longNeck: true },
    panda: { coat: createAnimalCoatMaterial('spots', '#FFFFFF', '#1E293B'), belly: 0xf8fafc, accent: 0x1e293b, legH: 0.3, earStyle: 'round' },
    fox: { coat: createAnimalCoatMaterial('fur', '#EA580C', '#C2410C'), belly: 0xfff7ed, accent: 0xf8fafc, legH: 0.28, earStyle: 'pointed', bigTail: true },
    bear: { coat: createAnimalCoatMaterial('fur', '#78350F', '#451A03'), belly: 0xd97706, accent: 0x451a03, legH: 0.34, earStyle: 'round' },
    lion: { coat: createAnimalCoatMaterial('fur', '#F59E0B', '#D97706'), belly: 0xfef3c7, accent: 0x92400e, legH: 0.36, earStyle: 'round', hasMane: true },
    elephant: { coat: createAnimalCoatMaterial('fur', '#94A3B8', '#64748B'), belly: 0xcbd5e1, accent: 0x64748b, legH: 0.42, earStyle: 'floppy', hasTrunk: true },
    deer: { coat: createAnimalCoatMaterial('spots', '#B45309', '#FEF3C7'), belly: 0xfef3c7, accent: 0x78350f, legH: 0.4, earStyle: 'antler' },
    hedgehog: { coat: createAnimalCoatMaterial('fur', '#78716C', '#44403C'), belly: 0xfde68a, accent: 0x57534e, legH: 0.16, earStyle: 'tiny', spikyBack: true },
    squirrel: { coat: createAnimalCoatMaterial('fur', '#D97706', '#92400E'), belly: 0xfef3c7, accent: 0x92400e, legH: 0.22, earStyle: 'pointed', bigTail: true },
    goat: { coat: createAnimalCoatMaterial('fur', '#F1F5F9', '#CBD5E1'), belly: 0xffffff, accent: 0x94a3b8, legH: 0.3, earStyle: 'pointed' },
    pig: { coat: new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.56 }), belly: 0xfce7f3, accent: 0xf472b6, legH: 0.24, earStyle: 'floppy' },
    sheep: { coat: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.92 }), belly: 0xfef3c7, accent: 0xfef3c7, legH: 0.28, earStyle: 'floppy' },
    horse: { coat: createAnimalCoatMaterial('fur', '#B45309', '#78350F'), belly: 0xfde68a, accent: 0x451a03, legH: 0.4, earStyle: 'pointed', hasMane: true },
    unicorn: { coat: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.44 }), belly: 0xfff1f2, accent: 0xf472b6, legH: 0.38, earStyle: 'pointed', hasMane: true },
    cat: { coat: createAnimalCoatMaterial('stripes', '#FB923C', '#EA580C'), belly: 0xfff7ed, accent: 0xfbbf24, legH: 0.28, earStyle: 'pointed', bigTail: true },
    puppy: { coat: createAnimalCoatMaterial('fur', '#D97706', '#B45309'), belly: 0xfff7ed, accent: 0x38bdf8, legH: 0.28, earStyle: 'floppy' },
    rabbit: { coat: new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.7 }), belly: 0xfff1f2, accent: 0xf472b6, legH: 0.24, earStyle: 'long' },
  };
  const cfg = specMap[kind] ?? specMap.cat;
  const bellyMat = new THREE.MeshStandardMaterial({ color: cfg.belly, roughness: 0.72 });
  const accentMat = createClearcoatMaterial(cfg.accent, 0.18, 0.32);

  const bodyY = cfg.legH + 0.26;
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(kind === 'elephant' ? 0.42 : kind === 'hedgehog' ? 0.32 : 0.3, kind === 'hedgehog' ? 0.28 : 0.54, 10, 14),
    cfg.coat,
  );
  torso.rotation.x = Math.PI / 2;
  torso.position.y = bodyY;
  torso.castShadow = true;
  g.add(torso);

  if (kind === 'sheep') {
    [[-0.22, 0.62, 0.1], [0.22, 0.62, 0.1], [0, 0.74, -0.1], [-0.2, 0.58, -0.2], [0.2, 0.58, -0.2]].forEach(([wx, wy, wz]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), cfg.coat);
      puff.position.set(wx, wy, wz);
      g.add(puff);
    });
  }
  if (cfg.spikyBack) {
    for (let s = 0; s < 10; s++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 6), accentMat);
      sp.position.set(Math.sin(s * 1.4) * 0.2, bodyY + 0.26, 0.16 - (s % 5) * 0.11);
      sp.rotation.x = -0.35;
      g.add(sp);
    }
  }

  const headGroup = new THREE.Group();
  if (cfg.longNeck) {
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.05, 10), cfg.coat);
    neck.position.set(0, bodyY + 0.62, 0.36);
    neck.rotation.x = 0.22;
    g.add(neck);
    headGroup.position.set(0, bodyY + 1.15, 0.52);
  } else {
    headGroup.position.set(0, bodyY + 0.34, 0.42);
  }
  g.add(headGroup);
  g.userData.headGroup = headGroup;

  const head = new THREE.Mesh(new THREE.SphereGeometry(kind === 'elephant' ? 0.34 : 0.275, 16, 14), cfg.coat);
  head.castShadow = true;
  headGroup.add(head);

  if (cfg.hasTrunk) {
    const trunk = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.48, 6, 10), cfg.coat);
    trunk.position.set(0, -0.14, 0.34);
    trunk.rotation.x = -0.45;
    headGroup.add(trunk);
  } else {
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), bellyMat);
    muzzle.scale.set(1.15, 0.78, 0.9);
    muzzle.position.set(0, -0.06, 0.22);
    headGroup.add(muzzle);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(kind === 'pig' ? 0.07 : 0.042, 8, 8), new THREE.MeshStandardMaterial({ color: kind === 'pig' ? 0xf472b6 : 0x1e293b }));
    nose.position.set(0, -0.02, 0.32);
    headGroup.add(nose);
  }

  g.userData.face = buildAnimalFace(headGroup, 0.12, 0.07, 0.23, 0.06, 0x0284c7, -0.11, 0.29, 0.4);

  // Ears / Antlers / Mane / Unicorn Horn
  [-1, 1].forEach((side) => {
    if (cfg.earStyle === 'pointed') {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 8), cfg.coat);
      ear.position.set(side * 0.15, 0.26, 0.02);
      headGroup.add(ear);
    } else if (cfg.earStyle === 'long') {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.28, 6, 8), cfg.coat);
      ear.position.set(side * 0.12, 0.34, 0.02);
      headGroup.add(ear);
    } else if (cfg.earStyle === 'floppy') {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(kind === 'elephant' ? 0.26 : 0.1, 8, 8), cfg.coat);
      ear.scale.set(0.35, 1.35, 0.8);
      ear.position.set(side * (kind === 'elephant' ? 0.34 : 0.25), 0.04, 0);
      headGroup.add(ear);
    } else if (cfg.earStyle === 'round') {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), accentMat);
      ear.position.set(side * 0.18, 0.24, 0);
      headGroup.add(ear);
    } else if (cfg.earStyle === 'antler') {
      const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.34, 6), accentMat);
      antler.position.set(side * 0.13, 0.34, 0);
      antler.rotation.z = side * -0.35;
      headGroup.add(antler);
    }
  });

  if (kind === 'unicorn') {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36, 10), accentMat);
    horn.position.set(0, 0.36, 0.08);
    horn.rotation.x = 0.3;
    headGroup.add(horn);
  }
  if (kind === 'lion') {
    const lionMane = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.1, 10, 18), accentMat);
    lionMane.position.set(0, 0.02, 0.02);
    headGroup.add(lionMane);
  } else if (cfg.hasMane) {
    const mane = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.28, 6, 10), accentMat);
    mane.position.set(0, 0.18, -0.18);
    mane.rotation.x = -0.35;
    headGroup.add(mane);
  }

  // 4 articulated legs
  const legs: THREE.Mesh[] = [];
  [[-0.18, -0.22], [0.18, -0.22], [-0.18, 0.22], [0.18, 0.22]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(kind === 'elephant' ? 0.11 : 0.075, cfg.legH, 6, 10), cfg.coat);
    leg.position.set(lx, cfg.legH * 0.62, lz);
    leg.castShadow = true;
    g.add(leg);
    legs.push(leg);
  });
  g.userData.legs = legs;

  const tail = new THREE.Mesh(
    new THREE.CapsuleGeometry(cfg.bigTail ? 0.095 : 0.048, cfg.bigTail ? 0.42 : 0.28, 6, 8),
    cfg.bigTail ? accentMat : cfg.coat,
  );
  tail.position.set(0, bodyY + 0.12, -0.44);
  tail.rotation.x = cfg.bigTail ? -0.95 : -0.55;
  g.add(tail);
  g.userData.tail = tail;

  return g;
}
