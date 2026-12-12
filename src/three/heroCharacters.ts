import * as THREE from 'three';
import {
  HeroAnimationAction,
  HeroCustomizationState,
  HeroExtraAccessory,
  SalimToolChoice,
} from '../types/game';
import {
  CartoonEmotion,
  CartoonFaceRig,
  createContactShadow,
  updateCartoonFaceAnimation,
} from './characterFactory';
import {
  createBarkBumpTexture,
  createBarkTexture,
  createFabricWeaveTexture,
  createLeatherTexture,
  createRadialGlowTexture,
  createSafinaSkirtTexture,
  createSafinaTunicTexture,
  createSalimVestTexture,
} from './proceduralTextures';

export interface HeroAnimContext {
  action: HeroAnimationAction;
  isMoving: boolean;
  isRunning: boolean;
  isSpeaking: boolean;
  emotion: CartoonEmotion;
  jumpAirY: number;
  squashY: number;
  isSeated?: boolean;
  isFlying?: boolean;
  isSwimming?: boolean;
  staffGlowBoost?: number;
}

interface ExtraAccessoriesBundle {
  crown: THREE.Group;
  glasses: THREE.Group;
  wings: THREE.Group;
  cape: THREE.Group;
  visor: THREE.Mesh;
  helmet: THREE.Group;
}

export interface SafinaHeroRig {
  kind: 'safina';
  root: THREE.Group;
  pelvisGroup: THREE.Group;
  torsoGroup: THREE.Group;
  chestGroup: THREE.Group;
  headGroup: THREE.Group;
  face: CartoonFaceRig;
  skirtGroup: THREE.Group;
  bagGroup: THREE.Group;
  bagStrapMesh: THREE.Mesh;
  bagOrbMat: THREE.MeshStandardMaterial;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  leftPigtail: THREE.Group;
  rightPigtail: THREE.Group;
  leftFlower: THREE.Group;
  rightFlower: THREE.Group;
  staffGroup: THREE.Group;
  staffLeafMat: THREE.MeshStandardMaterial;
  staffHalo: THREE.Sprite;
  staffLight: THREE.PointLight;
  tunicMat: THREE.MeshPhysicalMaterial;
  skirtMat: THREE.MeshPhysicalMaterial;
  accessories: ExtraAccessoriesBundle;
  mixer: THREE.AnimationMixer;
  basePelvisY: number;
  walkPhase: number;
  currentStaffGlow: number;
}

export interface SalimHeroRig {
  kind: 'salim';
  root: THREE.Group;
  pelvisGroup: THREE.Group;
  torsoGroup: THREE.Group;
  chestGroup: THREE.Group;
  headGroup: THREE.Group;
  face: CartoonFaceRig;
  vestGroup: THREE.Group;
  toolBeltGroup: THREE.Group;
  kneePadLeft: THREE.Group;
  kneePadRight: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  hammerProp: THREE.Group;
  pickaxeProp: THREE.Group;
  miniHouseProp: THREE.Group;
  shirtMat: THREE.MeshStandardMaterial;
  vestMat: THREE.MeshStandardMaterial;
  accessories: ExtraAccessoriesBundle;
  mixer: THREE.AnimationMixer;
  basePelvisY: number;
  walkPhase: number;
  configuredTool: SalimToolChoice;
}

// ---------- Procedural Geometries & Textures ----------

function createMapleLeafGeometry(scale = 1, depth = 0.025): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.34 * scale);
  s.lineTo(0.03 * scale, -0.18 * scale);
  s.lineTo(0.24 * scale, -0.22 * scale);
  s.lineTo(0.18 * scale, -0.06 * scale);
  s.lineTo(0.36 * scale, 0.06 * scale);
  s.lineTo(0.22 * scale, 0.14 * scale);
  s.lineTo(0.26 * scale, 0.25 * scale);
  s.lineTo(0.11 * scale, 0.21 * scale);
  s.lineTo(0.0, 0.42 * scale);
  s.lineTo(-0.11 * scale, 0.21 * scale);
  s.lineTo(-0.26 * scale, 0.25 * scale);
  s.lineTo(-0.22 * scale, 0.14 * scale);
  s.lineTo(-0.36 * scale, 0.06 * scale);
  s.lineTo(-0.18 * scale, -0.06 * scale);
  s.lineTo(-0.24 * scale, -0.22 * scale);
  s.lineTo(-0.03 * scale, -0.18 * scale);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.35,
    bevelSize: depth * 0.35,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createRadialGlowSprite(colorHex = '#FACC15'): THREE.Sprite {
  const tex = createRadialGlowTexture(colorHex);
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  return new THREE.Sprite(mat);
}

// ---------- Child Face Builder (Expressive Dark-Brown Eyes, Soft Nose, Catchlights) ----------

function buildChildCartoonFace(
  headGroup: THREE.Group,
  options: {
    eyeX: number;
    eyeY: number;
    eyeZ: number;
    eyeRadius: number;
    irisColor: number;
    browColor: number;
    mouthY: number;
    mouthZ: number;
    mouthWidth: number;
    skinColor: number;
    cheekColor: number;
    blinkOffset: number;
    hasEyelashes?: boolean;
  },
): CartoonFaceRig {
  const scleraMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.75,
  });
  const irisMat = new THREE.MeshPhysicalMaterial({
    color: options.irisColor,
    roughness: 0.15,
    metalness: 0.06,
    clearcoat: 0.9,
  });
  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x110a08,
    roughness: 0.1,
    metalness: 0.08,
  });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const browMat = new THREE.MeshStandardMaterial({ color: options.browColor, roughness: 0.7 });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: options.cheekColor,
    roughness: 0.85,
    transparent: true,
    opacity: 0.56,
  });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0xc95b61, roughness: 0.48 });
  const noseMat = new THREE.MeshStandardMaterial({ color: options.skinColor, roughness: 0.72 });
  const lashMat = new THREE.MeshStandardMaterial({ color: 0x24140e, roughness: 0.65 });

  const makeEye = (side: -1 | 1) => {
    const eg = new THREE.Group();
    eg.position.set(side * options.eyeX, options.eyeY, options.eyeZ);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(options.eyeRadius, 16, 14), scleraMat);
    sclera.scale.set(1.06, 0.96, 0.56);
    eg.add(sclera);

    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(options.eyeRadius * 0.72, 14, 12),
      irisMat,
    );
    iris.scale.set(1, 1, 0.45);
    iris.position.set(0, 0, options.eyeRadius * 0.36);
    eg.add(iris);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(options.eyeRadius * 0.42, 12, 10),
      pupilMat,
    );
    pupil.scale.set(1, 1, 0.45);
    pupil.position.set(0, 0, options.eyeRadius * 0.5);
    eg.add(pupil);

    const glintMain = new THREE.Mesh(
      new THREE.SphereGeometry(options.eyeRadius * 0.2, 8, 8),
      glintMat,
    );
    glintMain.position.set(
      options.eyeRadius * 0.22,
      options.eyeRadius * 0.22,
      options.eyeRadius * 0.64,
    );
    eg.add(glintMain);

    const glintSub = new THREE.Mesh(
      new THREE.SphereGeometry(options.eyeRadius * 0.1, 6, 6),
      glintMat,
    );
    glintSub.position.set(
      -options.eyeRadius * 0.18,
      -options.eyeRadius * 0.16,
      options.eyeRadius * 0.6,
    );
    eg.add(glintSub);

    // Subtle upper lash line for warm cartoon appeal
    const lashArc = new THREE.Mesh(
      new THREE.TorusGeometry(options.eyeRadius * 0.95, options.eyeRadius * 0.12, 6, 12, Math.PI * 0.8),
      lashMat,
    );
    lashArc.rotation.z = Math.PI * 0.1;
    lashArc.position.set(0, options.eyeRadius * 0.1, options.eyeRadius * 0.28);
    lashArc.scale.set(1.06, 0.92, 0.6);
    eg.add(lashArc);

    if (options.hasEyelashes) {
      const wingLash = new THREE.Mesh(
        new THREE.CapsuleGeometry(options.eyeRadius * 0.08, options.eyeRadius * 0.22, 4, 6),
        lashMat,
      );
      wingLash.position.set(side * options.eyeRadius * 0.88, options.eyeRadius * 0.48, options.eyeRadius * 0.3);
      wingLash.rotation.z = side * -0.65;
      eg.add(wingLash);
    }

    headGroup.add(eg);
    return eg;
  };

  const leftEyeGroup = makeEye(-1);
  const rightEyeGroup = makeEye(1);

  // Cute sculpted child button nose + soft nasal bridge + chin contour
  const noseBridge = new THREE.Mesh(
    new THREE.CapsuleGeometry(options.eyeRadius * 0.22, options.eyeRadius * 0.6, 4, 8),
    noseMat,
  );
  noseBridge.position.set(0, options.eyeY - options.eyeRadius * 0.45, options.eyeZ + 0.025);
  noseBridge.rotation.x = -0.22;
  headGroup.add(noseBridge);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(options.eyeRadius * 0.48, 12, 10), noseMat);
  nose.scale.set(1.12, 0.85, 0.94);
  nose.position.set(0, options.eyeY - options.eyeRadius * 1.12, options.eyeZ + 0.044);
  headGroup.add(nose);

  const chinContour = new THREE.Mesh(new THREE.SphereGeometry(options.eyeRadius * 1.02, 12, 10), noseMat);
  chinContour.scale.set(1.28, 0.68, 0.72);
  chinContour.position.set(0, options.mouthY - options.eyeRadius * 1.18, options.mouthZ - 0.028);
  headGroup.add(chinContour);

  const browGeo = new THREE.CapsuleGeometry(options.eyeRadius * 0.16, options.eyeRadius * 1.05, 4, 8);
  browGeo.rotateZ(Math.PI / 2);

  const leftBrow = new THREE.Mesh(browGeo, browMat);
  leftBrow.position.set(-options.eyeX, options.eyeY + options.eyeRadius * 1.4, options.eyeZ + 0.012);
  headGroup.add(leftBrow);

  const rightBrow = new THREE.Mesh(browGeo, browMat);
  rightBrow.position.set(options.eyeX, options.eyeY + options.eyeRadius * 1.4, options.eyeZ + 0.012);
  headGroup.add(rightBrow);

  const cheekGeo = new THREE.SphereGeometry(options.eyeRadius * 0.82, 10, 8);
  const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
  leftCheek.scale.set(1.25, 0.72, 0.4);
  leftCheek.position.set(
    -options.eyeX * 1.45,
    options.eyeY - options.eyeRadius * 1.25,
    options.eyeZ - 0.025,
  );
  headGroup.add(leftCheek);

  const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
  rightCheek.scale.set(1.25, 0.72, 0.4);
  rightCheek.position.set(
    options.eyeX * 1.45,
    options.eyeY - options.eyeRadius * 1.25,
    options.eyeZ - 0.025,
  );
  headGroup.add(rightCheek);

  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(options.mouthWidth * 0.45, options.mouthWidth * 0.11, 8, 16, Math.PI * 0.76),
    mouthMat,
  );
  mouth.rotation.z = Math.PI + (Math.PI - Math.PI * 0.76) / 2;
  mouth.position.set(0, options.mouthY + options.mouthWidth * 0.12, options.mouthZ);
  headGroup.add(mouth);

  return {
    leftEyeGroup,
    rightEyeGroup,
    leftBrow,
    rightBrow,
    mouth,
    leftCheek,
    rightCheek,
    blinkOffset: options.blinkOffset,
  };
}

// ---------- Shared Extra Customizable Accessories ----------

function buildExtraAccessories(
  headGroup: THREE.Group,
  torsoGroup: THREE.Group,
  headRadius: number,
  torsoTopY: number,
): ExtraAccessoriesBundle {
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.25,
    metalness: 0.55,
  });

  // 1. Crown
  const crown = new THREE.Group();
  crown.position.set(0, headRadius + 0.03, 0.02);
  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 16), goldMat);
  crownRing.rotation.x = Math.PI / 2;
  crown.add(crownRing);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.075, 6), goldMat);
    tip.position.set(Math.cos(a) * 0.1, 0.04, Math.sin(a) * 0.1);
    crown.add(tip);
  }
  crown.visible = false;
  headGroup.add(crown);

  // 2. Round Glasses
  const glasses = new THREE.Group();
  glasses.position.set(0, 0.015, headRadius + 0.02);
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.3,
    metalness: 0.45,
  });
  [-0.088, 0.088].forEach((gx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.01, 8, 18), frameMat);
    rim.position.x = gx;
    glasses.add(rim);
  });
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.064, 6), frameMat);
  bridge.rotation.z = Math.PI / 2;
  glasses.add(bridge);
  glasses.visible = false;
  headGroup.add(glasses);

  // 3. Visor
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(headRadius * 1.45, 0.075, 0.12),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.72,
      roughness: 0.1,
    }),
  );
  visor.position.set(0, 0.025, headRadius * 0.88);
  visor.visible = false;
  headGroup.add(visor);

  // 4. Builder Safety Helmet
  const helmet = new THREE.Group();
  helmet.position.set(0, 0.09, 0);
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28 });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius * 1.12, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
    helmetMat,
  );
  dome.castShadow = true;
  helmet.add(dome);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(headRadius * 1.2, headRadius * 1.2, 0.03, 18), helmetMat);
  brim.position.set(0, 0, 0.03);
  helmet.add(brim);
  helmet.visible = false;
  headGroup.add(helmet);

  // 5. Fairy Wings
  const wings = new THREE.Group();
  wings.position.set(0, torsoTopY * 0.68, -0.14);
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.25,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    roughness: 0.15,
  });
  [-1, 1].forEach((side) => {
    const wMesh = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), wingMat);
    wMesh.scale.set(0.9, 1.35, 1);
    wMesh.position.set(side * 0.2, 0.08, -0.02);
    wMesh.rotation.y = side * -0.35;
    wings.add(wMesh);
  });
  wings.visible = false;
  torsoGroup.add(wings);

  // 6. Adventure Cape
  const cape = new THREE.Group();
  cape.position.set(0, torsoTopY * 0.9, -0.13);
  const capeMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.56, 12, 1, true, Math.PI * 0.65, Math.PI * 0.7),
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.75, side: THREE.DoubleSide }),
  );
  capeMesh.position.y = -0.26;
  capeMesh.rotation.x = 0.2;
  cape.add(capeMesh);
  cape.visible = false;
  torsoGroup.add(cape);

  return { crown, glasses, wings, cape, visor, helmet };
}

function applyExtraAccessory(bundle: ExtraAccessoriesBundle, acc: HeroExtraAccessory) {
  bundle.crown.visible = acc === 'crown';
  bundle.glasses.visible = acc === 'glasses';
  bundle.wings.visible = acc === 'wings';
  bundle.cape.visible = acc === 'cape';
  bundle.visor.visible = acc === 'visor';
  bundle.helmet.visible = acc === 'helmet';
}

// ---------- Boot & Glove Builders ----------

function createCraftsmanBoot(
  skinMat: THREE.Material,
  bootMat: THREE.Material,
  soleMat: THREE.Material,
  brassMat: THREE.Material,
  withSockCuff: boolean,
  sockMat?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();

  // Sole sits cleanly at y = 0..0.036
  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.036, 0.195), soleMat);
  sole.position.set(0, 0.018, 0.028);
  sole.castShadow = true;
  g.add(sole);

  const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), bootMat);
  toeCap.scale.set(1.0, 0.72, 1.25);
  toeCap.position.set(0, 0.056, 0.068);
  toeCap.castShadow = true;
  g.add(toeCap);

  const heelCup = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.145, 12), bootMat);
  heelCup.position.set(0, 0.105, -0.005);
  heelCup.castShadow = true;
  g.add(heelCup);

  // Two ankle straps with brass buckles
  [0.08, 0.14].forEach((sy) => {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.01, 6, 14), soleMat);
    strap.rotation.x = Math.PI / 2;
    strap.position.set(0, sy, -0.004);
    g.add(strap);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.02, 0.014), brassMat);
    buckle.position.set(0.048, sy, 0.016);
    g.add(buckle);
  });

  if (withSockCuff && sockMat) {
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.018, 8, 14), sockMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0.184, -0.004);
    g.add(cuff);
  }

  // Lower shin segment inside boot top
  const shinStub = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.08, 10), skinMat);
  shinStub.position.set(0, 0.21, -0.004);
  g.add(shinStub);

  return g;
}

function createFingerlessGloveHand(
  skinMat: THREE.Material,
  gloveMat: THREE.Material,
  cuffMat: THREE.Material,
): THREE.Group {
  const hand = new THREE.Group();

  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.04, 0.055, 10), cuffMat);
  cuff.position.y = 0.015;
  hand.add(cuff);

  const palmWrap = new THREE.Mesh(new THREE.SphereGeometry(0.043, 10, 8), gloveMat);
  palmWrap.scale.set(0.95, 0.9, 0.85);
  palmWrap.position.y = -0.025;
  hand.add(palmWrap);

  // 4 articulated individual fingers protruding from fingerless glove
  const fingerOffsets = [-0.022, -0.007, 0.008, 0.023];
  const fingerLengths = [0.024, 0.03, 0.028, 0.021];
  fingerOffsets.forEach((fx, idx) => {
    const f = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0082, fingerLengths[idx], 4, 6),
      skinMat,
    );
    f.position.set(fx, -0.056 - (idx === 1 || idx === 2 ? 0.003 : 0), 0.004);
    f.rotation.x = 0.14;
    hand.add(f);
  });

  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.024, 4, 6), skinMat);
  thumb.position.set(0.03, -0.036, 0.022);
  thumb.rotation.z = -0.45;
  thumb.rotation.x = 0.2;
  hand.add(thumb);

  return hand;
}

// =====================================================================
// 1. САФИНА (SAFINA — Girl with Orange Pigtail Flowers, Yellow Tunic,
//    Ruffled Leaf Skirt, Crossbody Satchel & Gnarled Maple-Leaf Staff)
// =====================================================================

export function createSafinaHeroRig(
  shadowTex: THREE.Texture,
  custom?: HeroCustomizationState['safina'],
): SafinaHeroRig {
  const root = new THREE.Group();
  root.name = 'hero_safina';
  root.userData.interactiveType = 'safina';
  root.userData.ruName = 'Сафина';
  root.userData.kzName = 'Сафина';
  root.add(createContactShadow(shadowTex, 0.86));

  const topColorHex = custom?.topColorHex ?? '#F5C428';
  const skirtColorHex = custom?.skirtColorHex ?? '#F97316';

  const skinColor = 0xfad6be;
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.66, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x382016, roughness: 0.56, metalness: 0.06 });
  const tunicTex = createSafinaTunicTexture(topColorHex);
  const tunicMat = new THREE.MeshPhysicalMaterial({
    map: tunicTex,
    color: 0xffffff,
    roughness: 0.6,
    metalness: 0.03,
    sheen: 0.4,
    sheenColor: new THREE.Color(0xfef08a),
  });
  const solidTunicMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(topColorHex), roughness: 0.6 });
  const skirtTex = createSafinaSkirtTexture(skirtColorHex);
  const skirtMat = new THREE.MeshPhysicalMaterial({
    map: skirtTex,
    color: 0xffffff,
    roughness: 0.56,
    metalness: 0.04,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xfdba74),
    side: THREE.DoubleSide,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    map: createLeatherTexture('#7C4824'),
    color: 0xffffff,
    roughness: 0.64,
    metalness: 0.08,
  });
  const darkLeatherMat = new THREE.MeshStandardMaterial({
    map: createLeatherTexture('#4B2A14'),
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.06,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x3a2011, roughness: 0.85 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.25, metalness: 0.68 });
  const sockMat = new THREE.MeshStandardMaterial({ color: 0xf5ebd6, roughness: 0.82 });
  const creamClothMat = new THREE.MeshStandardMaterial({ color: 0xede5d4, roughness: 0.84 });

  const mapleLeafGeo = createMapleLeafGeometry(0.18, 0.012);
  const autumnLeafMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.22,
    roughness: 0.42,
  });

  // Pelvis root (height of hip center = 0.46 so feet rest flush at y = 0!)
  const basePelvisY = 0.46;
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.set(0, basePelvisY, 0);
  root.add(pelvisGroup);

  // Articulated Legs with smooth spherical hip/knee joint caps
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.11, -0.02, 0);

    const hipCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), skinMat);
    hip.add(hipCap);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.14, 6, 10), skinMat);
    thigh.position.y = -0.10;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.21, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), skinMat);
    knee.add(kneeCap);

    const boot = createCraftsmanBoot(skinMat, leatherMat, soleMat, brassMat, true, sockMat);
    boot.position.y = -0.23; // 0.46 - 0.02 - 0.21 - 0.23 = 0.00 exact ground contact!
    knee.add(boot);

    pelvisGroup.add(hip);
    return { hip, knee };
  };
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Ruffled multi-layered orange skirt with sculpted pleats & 3D maple leaves
  const skirtGroup = new THREE.Group();
  skirtGroup.position.set(0, 0.04, 0);

  const skirtGeo = new THREE.CylinderGeometry(0.185, 0.37, 0.34, 32, 4, false);
  const posAttr = skirtGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const angle = Math.atan2(vz, vx);
    const tDown = (0.17 - vy) / 0.34;
    const pleat = Math.sin(angle * 12) * 0.024 * tDown;
    const r = Math.hypot(vx, vz);
    if (r > 0.01) {
      const scaleR = (r + pleat) / r;
      posAttr.setX(i, vx * scaleR);
      posAttr.setZ(i, vz * scaleR);
    }
  }
  skirtGeo.computeVertexNormals();
  const skirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
  skirtMesh.position.y = -0.13;
  skirtMesh.castShadow = true;
  skirtGroup.add(skirtMesh);

  // 4 3D autumn maple leaf cutouts adorning Safina's skirt
  const leafAngles = [-0.62, -0.18, 0.26, 0.72];
  leafAngles.forEach((ang, idx) => {
    const leaf = new THREE.Mesh(mapleLeafGeo, autumnLeafMat);
    const radius = 0.30;
    const ly = idx % 2 === 0 ? -0.16 : -0.20;
    leaf.position.set(Math.sin(ang) * radius, ly, Math.cos(ang) * radius);
    leaf.rotation.y = ang;
    leaf.rotation.x = -0.35;
    leaf.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.25;
    skirtGroup.add(leaf);
  });
  pelvisGroup.add(skirtGroup);

  // Torso & Chest (Golden-Yellow Tunic + Belt + Toggle Clasps)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.02, 0);
  pelvisGroup.add(torsoGroup);

  const chestGroup = new THREE.Group();
  chestGroup.name = 'chestGroup';
  torsoGroup.add(chestGroup);

  // Upper tunic torso rotated so mandala texture front aligns with +Z
  const tunicBody = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.19, 0.34, 22), tunicMat);
  tunicBody.position.y = 0.18;
  tunicBody.rotation.y = -Math.PI / 2;
  tunicBody.castShadow = true;
  chestGroup.add(tunicBody);

  // Flared yellow peplum below belt
  const tunicPeplum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.182, 0.245, 0.14, 22, 1, false),
    solidTunicMat,
  );
  tunicPeplum.position.y = -0.02;
  tunicPeplum.castShadow = true;
  chestGroup.add(tunicPeplum);

  // 3 front toggle frog clasps down the chest
  [0.26, 0.19, 0.12].forEach((cy) => {
    const claspBand = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.015, 0.022), leatherMat);
    claspBand.position.set(0, cy, 0.165);
    chestGroup.add(claspBand);
    const toggle = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.018, 4, 6), brassMat);
    toggle.rotation.z = Math.PI / 2;
    toggle.position.set(0, cy, 0.175);
    chestGroup.add(toggle);
  });

  // Brown waist belt with brass buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.188, 0.192, 0.05, 22), leatherMat);
  belt.position.y = 0.055;
  chestGroup.add(belt);

  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.056, 0.026), brassMat);
  beltBuckle.position.set(0, 0.055, 0.192);
  chestGroup.add(beltBuckle);
  const beltBuckleInner = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.03, 0.03), darkLeatherMat);
  beltBuckleInner.position.set(0, 0.055, 0.194);
  chestGroup.add(beltBuckleInner);

  // Crossbody brown leather satchel bag + glowing golden orb charm
  const bagGroup = new THREE.Group();
  bagGroup.position.set(0.225, 0.02, 0.03);
  bagGroup.rotation.z = -0.08;

  const satchelBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.145, 0.155), leatherMat);
  satchelBody.castShadow = true;
  bagGroup.add(satchelBody);

  const satchelFlap = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.095, 0.162), darkLeatherMat);
  satchelFlap.position.set(0, 0.032, 0.002);
  bagGroup.add(satchelFlap);

  const bagBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.036, 0.026), brassMat);
  bagBuckle.position.set(0.062, -0.006, 0);
  bagGroup.add(bagBuckle);

  const orbCord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.05, 6), brassMat);
  orbCord.position.set(0.055, -0.06, 0.055);
  bagGroup.add(orbCord);

  const bagOrbMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.9,
    roughness: 0.15,
    metalness: 0.1,
  });
  const bagOrb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), bagOrbMat);
  bagOrb.position.set(0.055, -0.092, 0.055);
  bagGroup.add(bagOrb);
  chestGroup.add(bagGroup);

  // Diagonal leather crossbody strap (Safina's right shoulder x=-0.12 to left hip x=+0.21)
  const strapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.115, 0.35, 0.09),
    new THREE.Vector3(0.02, 0.22, 0.185),
    new THREE.Vector3(0.19, 0.08, 0.10),
    new THREE.Vector3(0.215, 0.04, 0.0),
    new THREE.Vector3(0.08, 0.18, -0.175),
    new THREE.Vector3(-0.115, 0.35, -0.08),
  ], true);
  const bagStrapMesh = new THREE.Mesh(
    new THREE.TubeGeometry(strapCurve, 32, 0.017, 6, true),
    leatherMat,
  );
  chestGroup.add(bagStrapMesh);

  // Articulated Arms (rightArm at x=-0.195 holds magic staff; leftArm at x=+0.195)
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.195, 0.31, 0);

    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), solidTunicMat);
    puff.scale.set(1.05, 0.95, 1.05);
    puff.castShadow = true;
    shoulder.add(puff);

    const sleeveTrim = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.009, 6, 14), brassMat);
    sleeveTrim.rotation.x = Math.PI / 2;
    sleeveTrim.position.y = -0.052;
    shoulder.add(sleeveTrim);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.039, 0.12, 6, 8), skinMat);
    upperArm.position.y = -0.095;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.175, 0);
    shoulder.add(elbow);

    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), skinMat);
    elbow.add(elbowCap);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.11, 6, 8), skinMat);
    forearm.position.y = -0.075;
    forearm.castShadow = true;
    elbow.add(forearm);

    const wristCap = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), skinMat);
    wristCap.position.y = -0.142;
    elbow.add(wristCap);

    const hand = createFingerlessGloveHand(skinMat, leatherMat, darkLeatherMat);
    hand.position.set(0, -0.155, 0);
    elbow.add(hand);

    chestGroup.add(shoulder);
    return { shoulder, elbow, hand };
  };
  const rightArm = buildArm(-1); // Safina's right hand = viewer's left!
  const leftArm = buildArm(1);

  // Gnarled Wooden Magic Staff with white grip wrap & glowing maple leaf in her right hand
  const staffGroup = new THREE.Group();
  staffGroup.position.set(-0.02, -0.04, 0.045);

  const staffWoodMat = new THREE.MeshStandardMaterial({
    map: createBarkTexture('#6D4325', '#472B17'),
    bumpMap: createBarkBumpTexture(),
    bumpScale: 0.024,
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.04,
  });

  const shaftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, -0.44, -0.02),
    new THREE.Vector3(-0.015, -0.16, 0.01),
    new THREE.Vector3(0.015, 0.12, 0.0),
    new THREE.Vector3(-0.02, 0.38, -0.01),
    new THREE.Vector3(0.0, 0.56, 0.0),
  ]);
  const shaftMesh = new THREE.Mesh(new THREE.TubeGeometry(shaftCurve, 26, 0.024, 8, false), staffWoodMat);
  shaftMesh.castShadow = true;
  staffGroup.add(shaftMesh);

  // White cloth hand grip wrap
  const gripWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.028, 0.16, 10), creamClothMat);
  gripWrap.position.set(0.008, -0.01, 0.005);
  staffGroup.add(gripWrap);

  // Two curved wooden cradle prongs at top
  const leftProng = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.54, 0),
        new THREE.Vector3(-0.08, 0.63, 0.01),
        new THREE.Vector3(-0.055, 0.78, 0),
        new THREE.Vector3(-0.01, 0.85, 0),
      ]),
      14,
      0.018,
      7,
      false,
    ),
    staffWoodMat,
  );
  staffGroup.add(leftProng);

  const rightProng = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.54, 0),
        new THREE.Vector3(0.085, 0.62, -0.01),
        new THREE.Vector3(0.07, 0.76, 0),
      ]),
      12,
      0.016,
      7,
      false,
    ),
    staffWoodMat,
  );
  staffGroup.add(rightProng);

  // Small organic side twig sprout
  const sideTwig = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.012, 0.09, 6), staffWoodMat);
  sideTwig.position.set(-0.04, 0.44, 0.01);
  sideTwig.rotation.z = 0.68;
  staffGroup.add(sideTwig);

  // Glowing golden-amber maple leaf inside staff cradle
  const staffLeafMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.35,
    roughness: 0.2,
    metalness: 0.08,
  });
  const staffLeaf = new THREE.Mesh(createMapleLeafGeometry(0.24, 0.018), staffLeafMat);
  staffLeaf.position.set(0, 0.70, 0.01);
  staffGroup.add(staffLeaf);

  const staffHalo = createRadialGlowSprite('#FACC15');
  staffHalo.position.set(0, 0.70, 0.02);
  staffHalo.scale.set(0.36, 0.36, 1);
  staffGroup.add(staffHalo);

  const staffLight = new THREE.PointLight(0xfbbf24, 0.75, 4.5);
  staffLight.position.set(0, 0.70, 0.08);
  staffGroup.add(staffLight);

  rightArm.hand.add(staffGroup);

  // Head & Neck
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.48, 0.01);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.1, 10), skinMat);
  neck.position.set(0, -0.14, 0);
  headGroup.add(neck);

  // Cute rounded child head with soft chubby cheeks
  const headBase = new THREE.Mesh(new THREE.SphereGeometry(0.225, 24, 20), skinMat);
  headBase.scale.set(1.03, 0.96, 0.95);
  headBase.castShadow = true;
  headGroup.add(headBase);

  [-0.195, 0.195].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), skinMat);
    ear.scale.set(0.6, 1.0, 0.7);
    ear.position.set(ex, -0.02, -0.02);
    headGroup.add(ear);

    const goldStud = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), brassMat);
    goldStud.position.set(ex * 1.02, -0.05, -0.01);
    headGroup.add(goldStud);
  });

  // Dark-brown glossy hair cap with neat center part & temple wisps
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.236, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  hairCap.rotation.x = -0.26;
  hairCap.scale.set(1.04, 1.0, 0.98);
  hairCap.castShadow = true;
  headGroup.add(hairCap);

  // Clean subtle center part highlight strip
  const partHighlight = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.022, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xf6ccb0, roughness: 0.75 }),
  );
  partHighlight.position.set(0, 0.215, 0.055);
  partHighlight.rotation.x = 0.28;
  headGroup.add(partHighlight);

  // Soft curved bangs framing left & right forehead
  [-1, 1].forEach((side) => {
    const bangCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.01, 0.19, 0.17),
      new THREE.Vector3(side * 0.12, 0.155, 0.185),
      new THREE.Vector3(side * 0.20, 0.06, 0.14),
    ]);
    const bang = new THREE.Mesh(new THREE.TubeGeometry(bangCurve, 12, 0.034, 8, false), hairMat);
    headGroup.add(bang);
  });

  // Twin articulated wavy curly pigtails + bright orange chrysanthemum pom-pom flowers!
  const flowerOrangeMain = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.52 });
  const flowerOrangeBright = new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.48 });
  const flowerDeep = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.56 });

  const buildPigtailAndFlower = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.21, 0.135, -0.02);

    // Lush 22-petal chrysanthemum / marigold puff flower ornament
    const flowerGroup = new THREE.Group();
    flowerGroup.position.set(side * 0.015, 0.035, 0.02);
    for (let p = 0; p < 22; p++) {
      const phi = Math.acos(1 - (2 * (p + 0.5)) / 22);
      const theta = Math.PI * (1 + Math.sqrt(5)) * p;
      const petalMat = p % 3 === 0 ? flowerOrangeBright : p % 3 === 1 ? flowerOrangeMain : flowerDeep;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.024, 7, 6), petalMat);
      petal.scale.set(0.75, 1.45, 0.75);
      const r = 0.046;
      petal.position.set(
        Math.sin(phi) * Math.cos(theta) * r,
        Math.cos(phi) * r,
        Math.sin(phi) * Math.sin(theta) * r,
      );
      petal.lookAt(petal.position.clone().multiplyScalar(2));
      flowerGroup.add(petal);
    }
    pivot.add(flowerGroup);

    // Wavy bouncy pigtail main curl + lower spiral curl
    const curlA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.09, -0.04, -0.02),
      new THREE.Vector3(side * 0.125, -0.15, 0.01),
      new THREE.Vector3(side * 0.085, -0.27, -0.015),
      new THREE.Vector3(side * 0.12, -0.35, 0.025),
    ]);
    const mainStrand = new THREE.Mesh(new THREE.TubeGeometry(curlA, 18, 0.042, 9, false), hairMat);
    mainStrand.castShadow = true;
    pivot.add(mainStrand);

    const curlB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.04, -0.04, -0.04),
      new THREE.Vector3(side * 0.115, -0.13, -0.06),
      new THREE.Vector3(side * 0.07, -0.24, -0.03),
      new THREE.Vector3(side * 0.11, -0.32, -0.05),
    ]);
    const subStrand = new THREE.Mesh(new THREE.TubeGeometry(curlB, 14, 0.028, 7, false), hairMat);
    pivot.add(subStrand);

    const curlC = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.02, -0.02, 0.03),
      new THREE.Vector3(side * 0.08, -0.14, 0.05),
      new THREE.Vector3(side * 0.05, -0.25, 0.035),
      new THREE.Vector3(side * 0.095, -0.34, 0.055),
    ]);
    const frontLock = new THREE.Mesh(new THREE.TubeGeometry(curlC, 14, 0.022, 7, false), hairMat);
    pivot.add(frontLock);

    const templeWisp = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * -0.015, -0.06, 0.12),
          new THREE.Vector3(side * -0.005, -0.14, 0.14),
          new THREE.Vector3(side * 0.02, -0.19, 0.12),
        ]),
        8,
        0.011,
        6,
        false,
      ),
      hairMat,
    );
    pivot.add(templeWisp);

    headGroup.add(pivot);
    return { pivot, flowerGroup };
  };

  const rightPig = buildPigtailAndFlower(-1);
  const leftPig = buildPigtailAndFlower(1);

  const face = buildChildCartoonFace(headGroup, {
    eyeX: 0.082,
    eyeY: 0.01,
    eyeZ: 0.195,
    eyeRadius: 0.046,
    irisColor: 0x26140c,
    browColor: 0x2f1910,
    mouthY: -0.082,
    mouthZ: 0.196,
    mouthWidth: 0.084,
    skinColor,
    cheekColor: 0xf48b94,
    blinkOffset: 0.7,
    hasEyelashes: true,
  });

  chestGroup.add(headGroup);

  const accessories = buildExtraAccessories(headGroup, chestGroup, 0.225, 0.34);

  // Subtle idle breathing AnimationClip via Three.js AnimationMixer
  const mixer = new THREE.AnimationMixer(root);
  const breathTrack = new THREE.VectorKeyframeTrack(
    'chestGroup.scale',
    [0, 1.4, 2.8],
    [1, 1, 1, 1.018, 0.992, 1.018, 1, 1, 1],
  );
  const breathClip = new THREE.AnimationClip('safina_idle_breath', 2.8, [breathTrack]);
  mixer.clipAction(breathClip).play();

  const rig: SafinaHeroRig = {
    kind: 'safina',
    root,
    pelvisGroup,
    torsoGroup,
    chestGroup,
    headGroup,
    face,
    skirtGroup,
    bagGroup,
    bagStrapMesh,
    bagOrbMat,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    leftPigtail: leftPig.pivot,
    rightPigtail: rightPig.pivot,
    leftFlower: leftPig.flowerGroup,
    rightFlower: rightPig.flowerGroup,
    staffGroup,
    staffLeafMat,
    staffHalo,
    staffLight,
    tunicMat,
    skirtMat,
    accessories,
    mixer,
    basePelvisY,
    walkPhase: 0,
    currentStaffGlow: 1.0,
  };

  if (custom) applySafinaCustomization(rig, custom);
  return rig;
}

export function applySafinaCustomization(
  rig: SafinaHeroRig,
  custom: HeroCustomizationState['safina'],
) {
  rig.staffGroup.visible = custom.showStaff;
  rig.staffLight.intensity = custom.showStaff ? 0.75 : 0;
  rig.bagGroup.visible = custom.showBag;
  rig.bagStrapMesh.visible = custom.showBag;
  rig.leftFlower.visible = custom.showFlowerOrnaments;
  rig.rightFlower.visible = custom.showFlowerOrnaments;

  if (custom.topColorHex && custom.topColorHex !== '#F5C428') {
    rig.tunicMat.color.set(custom.topColorHex);
  } else {
    rig.tunicMat.color.setHex(0xffffff);
  }
  if (custom.skirtColorHex && custom.skirtColorHex !== '#F97316') {
    rig.skirtMat.color.set(custom.skirtColorHex);
  } else {
    rig.skirtMat.color.setHex(0xffffff);
  }
  applyExtraAccessory(rig.accessories, custom.extraAccessory);
}

// =====================================================================
// 2. САЛИМ (SALIM — Boy with Short Layered Hair, Cream Shirt & Bow Tie,
//    Brown Leather Vest with Maple Leaf Pin, Tool Belt, Knee Guards,
//    Strapped Work Boots & Switchable Hammer / Pickaxe / Mini House)
// =====================================================================

export function createSalimHeroRig(
  shadowTex: THREE.Texture,
  custom?: HeroCustomizationState['salim'],
): SalimHeroRig {
  const root = new THREE.Group();
  root.name = 'hero_salim';
  root.userData.interactiveType = 'salim';
  root.userData.ruName = 'Салим';
  root.userData.kzName = 'Салим';
  root.add(createContactShadow(shadowTex, 0.92));

  const shirtColorHex = custom?.shirtColorHex ?? '#F7F3EA';
  const vestColorHex = custom?.vestColorHex ?? '#7D4E2D';

  const skinColor = 0xfad9c2;
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.66, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x341e15, roughness: 0.6, metalness: 0.05 });
  const shirtMat = new THREE.MeshStandardMaterial({
    map: createFabricWeaveTexture(shirtColorHex),
    color: 0xffffff,
    roughness: 0.68,
  });
  const bowTieMat = new THREE.MeshStandardMaterial({ color: 0x1e242e, roughness: 0.45, metalness: 0.08 });
  const vestTex = createSalimVestTexture(vestColorHex);
  const vestMat = new THREE.MeshStandardMaterial({ map: vestTex, color: 0xffffff, roughness: 0.66, metalness: 0.06 });
  const solidVestMat = new THREE.MeshStandardMaterial({
    map: createLeatherTexture(vestColorHex),
    color: 0xffffff,
    roughness: 0.68,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    map: createFabricWeaveTexture('#2D3744'),
    color: 0xffffff,
    roughness: 0.78,
    metalness: 0.04,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    map: createLeatherTexture('#784624'),
    color: 0xffffff,
    roughness: 0.64,
    metalness: 0.08,
  });
  const darkLeatherMat = new THREE.MeshStandardMaterial({
    map: createLeatherTexture('#4B2A14'),
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.06,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x3b2213, roughness: 0.85 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x8d8272, roughness: 0.34, metalness: 0.56 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.25, metalness: 0.68 });

  // Slightly taller boy proportions: hip center y = 0.56 so boots rest flush at y = 0!
  const basePelvisY = 0.56;
  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.set(0, basePelvisY, 0);
  root.add(pelvisGroup);

  const pelvisShorts = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.11, 18), pantsMat);
  pelvisShorts.position.y = -0.01;
  pelvisShorts.castShadow = true;
  pelvisGroup.add(pelvisShorts);

  // Articulated Legs with smooth spherical hip/knee joint caps + Brown Padded Knee Guards
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.105, -0.03, 0);

    const hipCap = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), pantsMat);
    hip.add(hipCap);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.17, 6, 10), pantsMat);
    thigh.position.y = -0.125;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.25, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), pantsMat);
    knee.add(kneeCap);

    const shinPants = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.14, 6, 10), pantsMat);
    shinPants.position.y = -0.10;
    shinPants.castShadow = true;
    knee.add(shinPants);

    // Padded Brown & Metal Knee Guard right at knee cap
    const kneePadGroup = new THREE.Group();
    kneePadGroup.position.set(0, 0.0, 0.008);
    const padStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.065, 12), leatherMat);
    kneePadGroup.add(padStrap);
    const padShield = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), steelMat);
    padShield.scale.set(1.05, 1.2, 0.55);
    padShield.position.set(0, 0, 0.048);
    kneePadGroup.add(padShield);
    knee.add(kneePadGroup);

    const boot = createCraftsmanBoot(pantsMat, leatherMat, soleMat, brassMat, false);
    boot.position.y = -0.28; // 0.56 - 0.03 - 0.25 - 0.28 = 0.00 exact ground contact!
    knee.add(boot);

    pelvisGroup.add(hip);
    return { hip, knee, kneePadGroup };
  };
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Torso & Chest (Cream Collared Shirt, Bow Tie, Brown Leather Vest + Maple Brooch, Tool Belt)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.03, 0);
  pelvisGroup.add(torsoGroup);

  const chestGroup = new THREE.Group();
  chestGroup.name = 'chestGroup';
  torsoGroup.add(chestGroup);

  const shirtBody = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.17, 0.36, 20), shirtMat);
  shirtBody.position.y = 0.19;
  shirtBody.castShadow = true;
  chestGroup.add(shirtBody);

  // Pointed white collar lapels + dark bow tie
  [-1, 1].forEach((side) => {
    const collarWing = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, 0.025), shirtMat);
    collarWing.position.set(side * 0.048, 0.365, 0.145);
    collarWing.rotation.z = side * -0.34;
    collarWing.rotation.y = side * 0.35;
    chestGroup.add(collarWing);
  });

  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.345, 0.172);
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), bowTieMat);
  bowGroup.add(bowCenter);
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.055, 6), bowTieMat);
    wing.rotation.z = side * (Math.PI / 2);
    wing.scale.set(0.85, 1, 0.55);
    wing.position.x = side * 0.028;
    bowGroup.add(wing);
  });
  chestGroup.add(bowGroup);

  // Brown craftsman leather vest
  const vestGroup = new THREE.Group();
  const vestShell = new THREE.Mesh(new THREE.CylinderGeometry(0.174, 0.18, 0.34, 22), vestMat);
  vestShell.position.y = 0.18;
  vestShell.rotation.y = -Math.PI / 2;
  vestShell.castShadow = true;
  vestGroup.add(vestShell);

  // Brass vest snap straps & autumn maple leaf pin on chest
  [-0.08, 0.08].forEach((vx) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.24, 0.018), darkLeatherMat);
    strap.position.set(vx, 0.2, 0.172);
    vestGroup.add(strap);
    [0.24, 0.14].forEach((by) => {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.01, 8), brassMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(vx, by, 0.184);
      vestGroup.add(btn);
    });
  });

  const chestLeaf = new THREE.Mesh(
    createMapleLeafGeometry(0.14, 0.012),
    new THREE.MeshStandardMaterial({ color: 0xea580c, emissive: 0xc2410c, emissiveIntensity: 0.2, roughness: 0.45 }),
  );
  chestLeaf.position.set(-0.085, 0.26, 0.182);
  chestLeaf.rotation.z = 0.28;
  vestGroup.add(chestLeaf);
  chestGroup.add(vestGroup);

  // Explorer field backpack on Salim's back with straps & rolled sleeping mat
  const backpackGroup = new THREE.Group();
  backpackGroup.position.set(0, 0.20, -0.195);
  const packMain = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.27, 0.14), leatherMat);
  packMain.castShadow = true;
  backpackGroup.add(packMain);
  const packFlap = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.11, 0.15), darkLeatherMat);
  packFlap.position.set(0, 0.095, 0);
  backpackGroup.add(packFlap);
  const packBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.032, 0.02), brassMat);
  packBuckle.position.set(0, 0.04, -0.076);
  backpackGroup.add(packBuckle);
  const packRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.78 }),
  );
  packRoll.rotation.z = Math.PI / 2;
  packRoll.position.set(0, 0.165, -0.01);
  backpackGroup.add(packRoll);
  [-0.09, 0.09].forEach((sx) => {
    const sStrap = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.26, 0.045), darkLeatherMat);
    sStrap.position.set(sx, 0.02, 0.12);
    backpackGroup.add(sStrap);
  });
  chestGroup.add(backpackGroup);

  // Craftsman leather tool belt with side pouches & slotted tools
  const toolBeltGroup = new THREE.Group();
  toolBeltGroup.position.y = 0.02;
  const beltBand = new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.188, 0.056, 22), darkLeatherMat);
  toolBeltGroup.add(beltBand);
  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.058, 0.026), brassMat);
  beltBuckle.position.set(0, 0, 0.188);
  toolBeltGroup.add(beltBuckle);

  [-0.195, 0.195].forEach((px, idx) => {
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.115, 0.125), leatherMat);
    pouch.position.set(px, -0.025, 0.02);
    pouch.castShadow = true;
    toolBeltGroup.add(pouch);

    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.052, 0.132), darkLeatherMat);
    flap.position.set(px, 0.01, 0.02);
    toolBeltGroup.add(flap);

    // Slotted miniature tool handle sticking out
    const miniHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.012, 0.09, 6),
      idx === 0 ? solidVestMat : steelMat,
    );
    miniHandle.position.set(px + (idx === 0 ? -0.01 : 0.01), 0.05, 0.04);
    miniHandle.rotation.z = idx === 0 ? 0.25 : -0.25;
    toolBeltGroup.add(miniHandle);
  });
  chestGroup.add(toolBeltGroup);

  // Articulated Arms (Rolled-up cream sleeves + peach forearms + brown fingerless gloves)
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.205, 0.32, 0);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.12, 6, 10), shirtMat);
    sleeve.position.y = -0.07;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const rolledCuff = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.016, 8, 12), shirtMat);
    rolledCuff.rotation.x = Math.PI / 2;
    rolledCuff.position.y = -0.15;
    shoulder.add(rolledCuff);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.175, 0);
    shoulder.add(elbow);

    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), skinMat);
    elbow.add(elbowCap);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.12, 6, 8), skinMat);
    forearm.position.y = -0.075;
    forearm.castShadow = true;
    elbow.add(forearm);

    const wristCap = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), skinMat);
    wristCap.position.y = -0.142;
    elbow.add(wristCap);

    const hand = createFingerlessGloveHand(skinMat, leatherMat, darkLeatherMat);
    hand.position.set(0, -0.155, 0);
    elbow.add(hand);

    chestGroup.add(shoulder);
    return { shoulder, elbow, hand };
  };
  const rightArm = buildArm(-1);
  const leftArm = buildArm(1);

  // Prop 1: Builder Hammer in Right Hand
  const hammerProp = new THREE.Group();
  hammerProp.position.set(0, -0.045, 0.03);
  hammerProp.rotation.x = Math.PI / 2;
  const hHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.28, 8), leatherMat);
  hHandle.position.y = 0.08;
  hammerProp.add(hHandle);
  const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.135), steelMat);
  hHead.position.y = 0.21;
  hHead.castShadow = true;
  hammerProp.add(hHead);
  hammerProp.visible = false;
  rightArm.hand.add(hammerProp);

  // Prop 2: Crystal/Stone Pickaxe in Right Hand
  const pickaxeProp = new THREE.Group();
  pickaxeProp.position.set(0, -0.045, 0.03);
  pickaxeProp.rotation.x = Math.PI / 2;
  const pHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.34, 8), leatherMat);
  pHandle.position.y = 0.1;
  pickaxeProp.add(pHandle);
  const pArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.02, 6, 14, Math.PI * 0.72),
    steelMat,
  );
  pArc.position.set(0, 0.15, 0);
  pArc.rotation.z = Math.PI * 0.14;
  pickaxeProp.add(pArc);
  pickaxeProp.visible = false;
  rightArm.hand.add(pickaxeProp);

  // Prop 3: Miniature Wooden Autumn Diorama House (cradled in both hands matching reference photo!)
  const miniHouseProp = new THREE.Group();
  miniHouseProp.position.set(0, 0.13, 0.32);

  const trayWoodMat = new THREE.MeshStandardMaterial({ color: 0xb6895b, roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 });
  const glowWinMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.9,
    roughness: 0.25,
  });

  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.028, 0.28), trayWoodMat);
  tray.castShadow = true;
  miniHouseProp.add(tray);

  const meadowPatch = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.012, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.85 }),
  );
  meadowPatch.position.y = 0.018;
  miniHouseProp.add(meadowPatch);

  // Tiny wooden cottage
  const cabinWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.11, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xd9a066, roughness: 0.7 }),
  );
  cabinWall.position.set(-0.08, 0.078, 0);
  miniHouseProp.add(cabinWall);

  const cabinRoof = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.09, 4), roofMat);
  cabinRoof.rotation.y = Math.PI / 4;
  cabinRoof.position.set(-0.08, 0.175, 0);
  miniHouseProp.add(cabinRoof);

  const cabinWin = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.01), glowWinMat);
  cabinWin.position.set(-0.05, 0.08, 0.072);
  miniHouseProp.add(cabinWin);

  const cabinDoor = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.054, 0.01), darkLeatherMat);
  cabinDoor.position.set(-0.11, 0.052, 0.072);
  miniHouseProp.add(cabinDoor);

  // Tiny autumn tree & pumpkin on right side of diorama
  const miniTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.08, 6), darkLeatherMat);
  miniTrunk.position.set(0.11, 0.06, -0.03);
  miniHouseProp.add(miniTrunk);

  const miniTreeCanopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65 }),
  );
  miniTreeCanopy.position.set(0.11, 0.125, -0.03);
  miniHouseProp.add(miniTreeCanopy);

  const miniPumpkin = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 }),
  );
  miniPumpkin.position.set(0.03, 0.036, 0.06);
  miniHouseProp.add(miniPumpkin);

  const miniPond = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.008, 12),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15 }),
  );
  miniPond.position.set(0.1, 0.024, 0.055);
  miniHouseProp.add(miniPond);

  // Second smaller autumn maple tree + perimeter wooden fence + porch lantern
  const miniTree2Trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.013, 0.065, 6), darkLeatherMat);
  miniTree2Trunk.position.set(0.16, 0.052, -0.065);
  miniHouseProp.add(miniTree2Trunk);

  const miniTree2Canopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.046, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.62 }),
  );
  miniTree2Canopy.position.set(0.16, 0.098, -0.065);
  miniHouseProp.add(miniTree2Canopy);

  const porchLantern = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), glowWinMat);
  porchLantern.position.set(-0.08, 0.105, 0.085);
  miniHouseProp.add(porchLantern);

  const frontFence = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.018, 0.01), trayWoodMat);
  frontFence.position.set(0, 0.036, 0.125);
  miniHouseProp.add(frontFence);

  miniHouseProp.visible = false;
  chestGroup.add(miniHouseProp);

  // Head & Neck (Short Layered Brown Hair + Forehead Bangs)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.50, 0.01);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.1, 10), skinMat);
  neck.position.set(0, -0.145, 0);
  headGroup.add(neck);

  const headBase = new THREE.Mesh(new THREE.SphereGeometry(0.228, 24, 20), skinMat);
  headBase.scale.set(0.98, 1.03, 0.95);
  headBase.castShadow = true;
  headGroup.add(headBase);

  [-0.20, 0.20].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), skinMat);
    ear.scale.set(0.58, 1.02, 0.7);
    ear.position.set(ex, -0.015, -0.015);
    headGroup.add(ear);
  });

  // Short sculpted dark-brown layered hair
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.242, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat,
  );
  hairCrown.rotation.x = -0.28;
  hairCrown.scale.set(1.01, 1.06, 0.99);
  hairCrown.castShadow = true;
  headGroup.add(hairCrown);

  // Textured layered forehead bangs
  for (let b = -3; b <= 3; b++) {
    const bang = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.11, 6), hairMat);
    bang.position.set(b * 0.048, 0.145 - Math.abs(b) * 0.012, 0.175 - Math.abs(b) * 0.016);
    bang.rotation.x = Math.PI - 0.35;
    bang.rotation.z = b * -0.12 + 0.12;
    headGroup.add(bang);
  }

  // Sideburns & back hair volume
  [-1, 1].forEach((side) => {
    const sideburn = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.065, 4, 6), hairMat);
    sideburn.position.set(side * 0.195, 0.055, 0.045);
    sideburn.rotation.z = side * 0.15;
    headGroup.add(sideburn);
  });

  const face = buildChildCartoonFace(headGroup, {
    eyeX: 0.082,
    eyeY: 0.005,
    eyeZ: 0.195,
    eyeRadius: 0.043,
    irisColor: 0x26140c,
    browColor: 0x2c180f,
    mouthY: -0.085,
    mouthZ: 0.198,
    mouthWidth: 0.082,
    skinColor,
    cheekColor: 0xf49797,
    blinkOffset: 1.9,
    hasEyelashes: false,
  });

  chestGroup.add(headGroup);

  const accessories = buildExtraAccessories(headGroup, chestGroup, 0.228, 0.36);

  const mixer = new THREE.AnimationMixer(root);
  const breathTrack = new THREE.VectorKeyframeTrack(
    'chestGroup.scale',
    [0, 1.5, 3.0],
    [1, 1, 1, 1.015, 0.993, 1.015, 1, 1, 1],
  );
  const breathClip = new THREE.AnimationClip('salim_idle_breath', 3.0, [breathTrack]);
  mixer.clipAction(breathClip).play();

  const rig: SalimHeroRig = {
    kind: 'salim',
    root,
    pelvisGroup,
    torsoGroup,
    chestGroup,
    headGroup,
    face,
    vestGroup,
    toolBeltGroup,
    kneePadLeft: leftLeg.kneePadGroup,
    kneePadRight: rightLeg.kneePadGroup,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    hammerProp,
    pickaxeProp,
    miniHouseProp,
    shirtMat,
    vestMat,
    accessories,
    mixer,
    basePelvisY,
    walkPhase: 0,
    configuredTool: custom?.heldTool ?? 'auto',
  };

  if (custom) applySalimCustomization(rig, custom);
  return rig;
}

export function applySalimCustomization(
  rig: SalimHeroRig,
  custom: HeroCustomizationState['salim'],
) {
  rig.vestGroup.visible = custom.showVest;
  rig.toolBeltGroup.visible = custom.showToolBelt;
  rig.kneePadLeft.visible = custom.showKneePads;
  rig.kneePadRight.visible = custom.showKneePads;
  rig.configuredTool = custom.heldTool;

  if (custom.shirtColorHex) {
    rig.shirtMat.color.set(custom.shirtColorHex);
  }
  if (custom.vestColorHex && custom.vestColorHex !== '#7D4E2D') {
    rig.vestMat.color.set(custom.vestColorHex);
  } else {
    rig.vestMat.color.setHex(0xffffff);
  }
  applyExtraAccessory(rig.accessories, custom.extraAccessory);
}

// =====================================================================
// 3. SILKY-SMOOTH ARTICULATED ANIMATIONS (ZERO GC ALLOCATIONS)
// =====================================================================

export function updateSafinaHeroAnimation(
  rig: SafinaHeroRig,
  time: number,
  dt: number,
  ctx: HeroAnimContext,
) {
  rig.mixer.update(dt);

  const act = ctx.action;
  const speedFreq = ctx.isRunning ? 12.5 : 8.2;
  if (ctx.isMoving) {
    rig.walkPhase += dt * speedFreq;
  }

  let pelvisOffsetY = 0;
  let torsoPitch = 0;
  let torsoYaw = 0;
  let torsoRoll = 0;
  let headPitch = Math.sin(time * 1.9) * 0.03;
  let headYaw = Math.sin(time * 1.1) * 0.06;
  let headRoll = 0;

  let lShX = 0;
  let lShZ = 0.14;
  let lElX = -0.18;
  let rShX = -0.45; // holding staff upright gently
  let rShZ = -0.16;
  let rElX = -0.78;

  let lHipX = 0;
  let lKneeX = 0;
  let rHipX = 0;
  let rKneeX = 0;

  let staffGlowTarget = 0.95 + Math.sin(time * 3.1) * 0.18;

  if (ctx.isSeated) {
    pelvisOffsetY = -0.16;
    torsoPitch = 0.08;
    lHipX = -1.25;
    lKneeX = 1.2;
    rHipX = -1.25;
    rKneeX = 1.2;
    lShX = -0.75;
    lElX = -0.5;
    rShX = -0.75;
    rElX = -0.5;
  } else if (ctx.isFlying) {
    pelvisOffsetY = Math.sin(time * 3.8) * 0.08;
    torsoPitch = ctx.isMoving ? 0.22 : 0.04;
    lShZ = 0.85 + Math.sin(time * 5.2) * 0.14;
    lShX = -0.32;
    rShZ = -0.82 - Math.sin(time * 5.2) * 0.14;
    rShX = -0.58;
    lHipX = 0.18 + Math.sin(time * 3.2) * 0.12;
    lKneeX = 0.36;
    rHipX = -0.14 - Math.sin(time * 3.2) * 0.12;
    rKneeX = 0.28;
    staffGlowTarget = 1.65;
  } else if (ctx.isSwimming || act === 'swim') {
    const stroke = time * (ctx.isMoving ? 6.5 : 3.2);
    pelvisOffsetY = Math.sin(time * 2.6) * 0.08;
    torsoPitch = ctx.isMoving ? 0.78 : 0.22;
    torsoRoll = Math.sin(stroke) * 0.14;
    headPitch = ctx.isMoving ? -0.58 : -0.12;
    lShX = -1.35 + Math.sin(stroke) * 0.95;
    lShZ = 0.55 + Math.cos(stroke) * 0.24;
    lElX = -0.35;
    rShX = -1.35 - Math.sin(stroke) * 0.95;
    rShZ = -0.55 - Math.cos(stroke) * 0.24;
    rElX = -0.45;
    lHipX = Math.sin(stroke * 1.4) * 0.55;
    lKneeX = 0.35 + Math.max(0, -Math.sin(stroke * 1.4)) * 0.45;
    rHipX = -Math.sin(stroke * 1.4) * 0.55;
    rKneeX = 0.35 + Math.max(0, Math.sin(stroke * 1.4)) * 0.45;
    staffGlowTarget = 1.85;
  } else if (ctx.jumpAirY > 0.08 || act === 'jump') {
    const airY = ctx.jumpAirY > 0.08 ? 0 : Math.abs(Math.sin(time * 7)) * 0.35;
    pelvisOffsetY = airY;
    torsoPitch = -0.06;
    lShZ = 0.95;
    lShX = -0.35;
    rShZ = -0.85;
    rShX = -0.65;
    lHipX = -0.32;
    lKneeX = 0.52;
    rHipX = 0.22;
    rKneeX = 0.25;
  } else if (act === 'land') {
    pelvisOffsetY = -0.065;
    torsoPitch = 0.14;
    lHipX = -0.28;
    lKneeX = 0.56;
    rHipX = -0.28;
    rKneeX = 0.56;
    lShZ = 0.38;
    rShZ = -0.38;
  } else if (act === 'magic_staff' || act === 'plant') {
    staffGlowTarget = 2.6 + Math.sin(time * 12) * 0.45;
    pelvisOffsetY = act === 'plant' ? -0.06 : Math.sin(time * 5) * 0.03;
    torsoPitch = act === 'plant' ? 0.24 : -0.08;
    rShX = -2.15 + Math.sin(time * 7) * 0.18;
    rShZ = -0.38;
    rElX = -0.28;
    lShX = -0.55;
    lShZ = 0.55 + Math.sin(time * 5) * 0.15;
    headPitch = -0.14;
  } else if (act === 'dance') {
    pelvisOffsetY = Math.abs(Math.sin(time * 7.5)) * 0.09;
    torsoYaw = Math.sin(time * 3.75) * 0.26;
    torsoRoll = Math.sin(time * 7.5) * 0.09;
    lShZ = 0.72 + Math.sin(time * 7.5) * 0.48;
    lShX = -0.35;
    rShZ = -0.68 - Math.sin(time * 7.5) * 0.36;
    rShX = -0.95 + Math.cos(time * 7.5) * 0.28;
    lHipX = Math.sin(time * 7.5) * 0.22;
    rHipX = -Math.sin(time * 7.5) * 0.22;
    lKneeX = Math.max(0, -lHipX * 0.8);
    rKneeX = Math.max(0, -rHipX * 0.8);
    headRoll = Math.sin(time * 3.75) * 0.12;
  } else if (act === 'wave') {
    lShZ = 1.68 + Math.sin(time * 11) * 0.32;
    lShX = -0.25;
    lElX = -0.65 + Math.sin(time * 11) * 0.25;
    headRoll = 0.1;
  } else if (act === 'joy') {
    staffGlowTarget = 1.85;
    pelvisOffsetY = Math.abs(Math.sin(time * 8)) * 0.11;
    lShZ = 1.25;
    lShX = -0.35;
    rShZ = -1.1;
    rShX = -1.25;
    rElX = -0.35;
    headPitch = -0.12;
  } else if (act === 'pet') {
    torsoPitch = 0.28;
    lShX = -0.95 + Math.sin(time * 9) * 0.22;
    lElX = -0.25;
    headPitch = 0.16;
  } else if (act === 'build' || act === 'place_block' || act === 'interact') {
    torsoPitch = 0.12;
    lShX = -1.05 + Math.sin(time * 10) * 0.32;
    lElX = -0.32;
  } else if (act === 'fish') {
    torsoPitch = 0.08;
    rShX = -1.05 + Math.sin(time * 2.2) * 0.08;
    rElX = -0.45;
    lShX = -0.55;
    lElX = -0.65;
    headPitch = 0.08;
  } else if (act === 'carry') {
    torsoPitch = 0.04;
    lShX = -0.82;
    lShZ = 0.06;
    lElX = -0.96;
    rShX = -0.58;
    rShZ = -0.12;
    rElX = -0.78;
    if (ctx.isMoving) {
      const stride = ctx.isRunning ? 0.62 : 0.44;
      const w = rig.walkPhase;
      pelvisOffsetY = Math.abs(Math.sin(w)) * 0.036;
      lHipX = Math.sin(w) * stride;
      rHipX = -Math.sin(w) * stride;
      lKneeX = Math.max(0, -Math.cos(w) * 0.48);
      rKneeX = Math.max(0, Math.cos(w) * 0.48);
    }
  } else if (act === 'think') {
    torsoPitch = 0.04;
    headRoll = 0.18;
    headPitch = -0.06;
    lShX = -1.15;
    lShZ = -0.24;
    lElX = -1.15;
  } else if (ctx.isMoving) {
    const stride = ctx.isRunning ? 0.72 : 0.48;
    const armSwing = ctx.isRunning ? 0.56 : 0.36;
    const w = rig.walkPhase;
    pelvisOffsetY = Math.abs(Math.sin(w)) * (ctx.isRunning ? 0.055 : 0.032);
    torsoPitch = ctx.isRunning ? 0.15 : 0.06;
    torsoRoll = Math.sin(w) * 0.045;
    lHipX = Math.sin(w) * stride;
    rHipX = -Math.sin(w) * stride;
    lKneeX = Math.max(0, -Math.cos(w) * (ctx.isRunning ? 0.75 : 0.45));
    rKneeX = Math.max(0, Math.cos(w) * (ctx.isRunning ? 0.75 : 0.45));
    lShX = -Math.sin(w) * armSwing;
    lElX = ctx.isRunning ? -0.82 : -0.32;
    // Right arm carries staff comfortably while walking/running
    rShX = -0.45 + Math.sin(w) * (armSwing * 0.45);
    rElX = -0.78;
  }

  const damp = THREE.MathUtils.damp;
  const airStretch = ctx.jumpAirY > 0.1 ? 1.05 : 1;
  const totalSquash = ctx.squashY * airStretch;
  const xzSquash = 1 / Math.sqrt(Math.max(0.7, totalSquash));

  rig.pelvisGroup.scale.set(xzSquash, totalSquash, xzSquash);
  rig.pelvisGroup.position.y = damp(
    rig.pelvisGroup.position.y,
    rig.basePelvisY + ctx.jumpAirY + pelvisOffsetY,
    16,
    dt,
  );

  rig.torsoGroup.rotation.x = damp(rig.torsoGroup.rotation.x, torsoPitch, 12, dt);
  rig.torsoGroup.rotation.y = damp(rig.torsoGroup.rotation.y, torsoYaw, 12, dt);
  rig.torsoGroup.rotation.z = damp(rig.torsoGroup.rotation.z, torsoRoll, 12, dt);

  rig.headGroup.rotation.x = damp(rig.headGroup.rotation.x, headPitch, 10, dt);
  rig.headGroup.rotation.y = damp(rig.headGroup.rotation.y, headYaw, 10, dt);
  rig.headGroup.rotation.z = damp(rig.headGroup.rotation.z, headRoll, 10, dt);

  rig.leftShoulder.rotation.x = damp(rig.leftShoulder.rotation.x, lShX, 14, dt);
  rig.leftShoulder.rotation.z = damp(rig.leftShoulder.rotation.z, lShZ, 14, dt);
  rig.leftElbow.rotation.x = damp(rig.leftElbow.rotation.x, lElX, 14, dt);

  rig.rightShoulder.rotation.x = damp(rig.rightShoulder.rotation.x, rShX, 14, dt);
  rig.rightShoulder.rotation.z = damp(rig.rightShoulder.rotation.z, rShZ, 14, dt);
  rig.rightElbow.rotation.x = damp(rig.rightElbow.rotation.x, rElX, 14, dt);

  rig.leftHip.rotation.x = damp(rig.leftHip.rotation.x, lHipX, 14, dt);
  rig.leftKnee.rotation.x = damp(rig.leftKnee.rotation.x, lKneeX, 14, dt);
  rig.rightHip.rotation.x = damp(rig.rightHip.rotation.x, rHipX, 14, dt);
  rig.rightKnee.rotation.x = damp(rig.rightKnee.rotation.x, rKneeX, 14, dt);

  // Secondary overlapping physics on pigtails, skirt & crossbody bag
  const bounceAmp = ctx.isMoving ? (ctx.isRunning ? 0.18 : 0.11) : 0.04;
  const bounceFreq = ctx.isMoving ? speedFreq : 2.6;
  rig.leftPigtail.rotation.z = damp(
    rig.leftPigtail.rotation.z,
    0.05 + Math.sin(time * bounceFreq) * bounceAmp + Math.max(0, ctx.jumpAirY) * 0.2,
    10,
    dt,
  );
  rig.rightPigtail.rotation.z = damp(
    rig.rightPigtail.rotation.z,
    -0.05 - Math.sin(time * bounceFreq + 0.4) * bounceAmp - Math.max(0, ctx.jumpAirY) * 0.2,
    10,
    dt,
  );
  rig.skirtGroup.rotation.x = damp(
    rig.skirtGroup.rotation.x,
    (ctx.isMoving ? -0.09 : 0) + Math.sin(time * bounceFreq) * 0.03,
    10,
    dt,
  );
  rig.bagGroup.rotation.z = damp(
    rig.bagGroup.rotation.z,
    -0.08 + Math.sin(time * bounceFreq + 0.5) * (ctx.isMoving ? 0.09 : 0.02),
    10,
    dt,
  );

  // Staff maple-leaf glow & dynamic magic pulse
  const desiredGlow = staffGlowTarget + (ctx.staffGlowBoost ?? 0);
  rig.currentStaffGlow = damp(rig.currentStaffGlow, desiredGlow, 8, dt);
  rig.staffLeafMat.emissiveIntensity = rig.currentStaffGlow;
  rig.staffHalo.scale.setScalar(0.32 + rig.currentStaffGlow * 0.14);
  if (rig.staffGroup.visible) {
    rig.staffLight.intensity = 0.55 + rig.currentStaffGlow * 0.65;
  }
  rig.bagOrbMat.emissiveIntensity = 0.75 + Math.sin(time * 3.5) * 0.25;

  if (rig.accessories.wings.visible) {
    rig.accessories.wings.rotation.y = Math.sin(time * 9) * 0.22;
  }
  if (rig.accessories.cape.visible) {
    rig.accessories.cape.rotation.x = 0.14 + (ctx.isMoving ? 0.28 : 0) + Math.sin(time * 4) * 0.06;
  }

  updateCartoonFaceAnimation(
    rig.face,
    time,
    dt,
    ctx.isSpeaking ? 'happy' : ctx.emotion,
    ctx.isSpeaking,
  );
}

export function updateSalimHeroAnimation(
  rig: SalimHeroRig,
  time: number,
  dt: number,
  ctx: HeroAnimContext,
) {
  rig.mixer.update(dt);

  const act = ctx.action;
  const speedFreq = ctx.isRunning ? 12.2 : 8.0;
  if (ctx.isMoving) {
    rig.walkPhase += dt * speedFreq;
  }

  // Decide which tool Salim holds cleanly based on action or user preference
  let activeProp: 'hammer' | 'pickaxe' | 'mini_house' | 'none' = 'none';
  if (act === 'carry') {
    activeProp = 'mini_house';
  } else if (act === 'hammer' || act === 'build' || act === 'place_block') {
    activeProp = 'hammer';
  } else if (act === 'pickaxe' || act === 'break_block') {
    activeProp = 'pickaxe';
  } else if (rig.configuredTool !== 'auto') {
    activeProp = rig.configuredTool;
  }

  if (ctx.isSeated || act === 'drive' || act === 'crane') {
    activeProp = 'none';
  }

  rig.hammerProp.visible = activeProp === 'hammer';
  rig.pickaxeProp.visible = activeProp === 'pickaxe';
  rig.miniHouseProp.visible = activeProp === 'mini_house';

  let pelvisOffsetY = 0;
  let torsoPitch = 0;
  let torsoYaw = 0;
  let torsoRoll = 0;
  let headPitch = Math.sin(time * 1.8) * 0.025;
  let headYaw = Math.sin(time * 1.05) * 0.06;
  let headRoll = 0;

  let lShX = 0;
  let lShZ = 0.14;
  let lElX = -0.18;
  let rShX = 0;
  let rShZ = -0.14;
  let rElX = -0.18;

  let lHipX = 0;
  let lKneeX = 0;
  let rHipX = 0;
  let rKneeX = 0;

  if (ctx.isSeated || act === 'drive' || act === 'crane') {
    pelvisOffsetY = -0.18;
    torsoPitch = 0.08;
    lHipX = -1.28;
    lKneeX = 1.24;
    rHipX = -1.28;
    rKneeX = 1.24;
    lShX = -0.82 + Math.sin(time * 3.5) * 0.06;
    lElX = -0.52;
    rShX = -0.82 - Math.sin(time * 3.5) * 0.06;
    rElX = -0.52;
  } else if (ctx.isFlying) {
    pelvisOffsetY = Math.sin(time * 3.6) * 0.08;
    torsoPitch = ctx.isMoving ? 0.24 : 0.04;
    lShZ = 0.82 + Math.sin(time * 5.0) * 0.12;
    lShX = -0.28;
    rShZ = -0.82 - Math.sin(time * 5.0) * 0.12;
    rShX = -0.28;
    lHipX = 0.18 + Math.sin(time * 3.2) * 0.1;
    lKneeX = 0.38;
    rHipX = -0.12 - Math.sin(time * 3.2) * 0.1;
    rKneeX = 0.28;
  } else if (ctx.isSwimming || act === 'swim') {
    const stroke = time * (ctx.isMoving ? 6.4 : 3.0);
    pelvisOffsetY = Math.sin(time * 2.5) * 0.08;
    torsoPitch = ctx.isMoving ? 0.82 : 0.24;
    torsoRoll = Math.sin(stroke) * 0.16;
    headPitch = ctx.isMoving ? -0.62 : -0.12;
    lShX = -1.42 + Math.sin(stroke) * 1.0;
    lShZ = 0.48 + Math.cos(stroke) * 0.24;
    lElX = -0.35;
    rShX = -1.42 - Math.sin(stroke) * 1.0;
    rShZ = -0.48 - Math.cos(stroke) * 0.24;
    rElX = -0.35;
    lHipX = Math.sin(stroke * 1.4) * 0.58;
    lKneeX = 0.36 + Math.max(0, -Math.sin(stroke * 1.4)) * 0.48;
    rHipX = -Math.sin(stroke * 1.4) * 0.58;
    rKneeX = 0.36 + Math.max(0, Math.sin(stroke * 1.4)) * 0.48;
  } else if (ctx.jumpAirY > 0.08 || act === 'jump') {
    const airY = ctx.jumpAirY > 0.08 ? 0 : Math.abs(Math.sin(time * 7)) * 0.35;
    pelvisOffsetY = airY;
    torsoPitch = -0.06;
    lShZ = 0.95;
    lShX = -0.35;
    rShZ = -0.95;
    rShX = -0.35;
    lHipX = -0.35;
    lKneeX = 0.56;
    rHipX = 0.24;
    rKneeX = 0.24;
  } else if (act === 'land') {
    pelvisOffsetY = -0.075;
    torsoPitch = 0.14;
    lHipX = -0.3;
    lKneeX = 0.6;
    rHipX = -0.3;
    rKneeX = 0.6;
  } else if (act === 'hammer' || act === 'build' || act === 'place_block') {
    const swing = Math.sin(time * 13);
    torsoPitch = 0.14;
    torsoYaw = -0.15 + swing * 0.08;
    rShX = -1.35 + swing * 0.68;
    rElX = -0.55 + swing * 0.25;
    lShX = -0.45;
    lElX = -0.45;
  } else if (act === 'pickaxe' || act === 'break_block') {
    const swing = Math.sin(time * 12);
    torsoPitch = 0.18 + Math.max(0, swing) * 0.12;
    rShX = -1.65 + swing * 0.85;
    rElX = -0.35 + swing * 0.22;
    lShX = -1.15 + swing * 0.45;
    lElX = -0.55;
  } else if (act === 'dance') {
    pelvisOffsetY = Math.abs(Math.sin(time * 7.2)) * 0.09;
    torsoYaw = Math.sin(time * 3.6) * 0.25;
    torsoRoll = Math.sin(time * 7.2) * 0.08;
    lShZ = 0.65 + Math.sin(time * 7.2) * 0.45;
    rShZ = -0.65 - Math.sin(time * 7.2) * 0.45;
    lHipX = Math.sin(time * 7.2) * 0.22;
    rHipX = -Math.sin(time * 7.2) * 0.22;
    lKneeX = Math.max(0, -lHipX * 0.8);
    rKneeX = Math.max(0, -rHipX * 0.8);
    headRoll = Math.sin(time * 3.6) * 0.1;
  } else if (act === 'wave') {
    rShZ = -1.68 - Math.sin(time * 11) * 0.32;
    rShX = -0.25;
    rElX = -0.65 + Math.sin(time * 11) * 0.25;
    headRoll = -0.08;
  } else if (act === 'joy') {
    pelvisOffsetY = Math.abs(Math.sin(time * 8)) * 0.11;
    lShZ = 1.2;
    lShX = -0.35;
    rShZ = -1.2;
    rShX = -0.35;
    headPitch = -0.12;
  } else if (act === 'think') {
    headRoll = -0.14;
    headPitch = -0.06;
    rShX = -1.12;
    rShZ = 0.22;
    rElX = -1.18;
    lShX = -0.28;
    lElX = -0.65;
  } else if (act === 'pet') {
    torsoPitch = 0.26;
    rShX = -0.95 + Math.sin(time * 9) * 0.2;
    rElX = -0.28;
    headPitch = 0.15;
  } else if (act === 'fish') {
    torsoPitch = 0.08;
    rShX = -1.05 + Math.sin(time * 2.2) * 0.08;
    rElX = -0.48;
    lShX = -0.58;
    lElX = -0.68;
    headPitch = 0.08;
  } else if (activeProp === 'mini_house') {
    // Carrying miniature wooden autumn house with both hands (matching reference artwork!)
    lShX = -0.68;
    lShZ = 0.02;
    lElX = -0.92;
    rShX = -0.68;
    rShZ = -0.02;
    rElX = -0.92;
    if (ctx.isMoving) {
      const stride = ctx.isRunning ? 0.62 : 0.44;
      const w = rig.walkPhase;
      pelvisOffsetY = Math.abs(Math.sin(w)) * 0.04;
      torsoPitch = 0.06;
      lHipX = Math.sin(w) * stride;
      rHipX = -Math.sin(w) * stride;
      lKneeX = Math.max(0, -Math.cos(w) * 0.52);
      rKneeX = Math.max(0, Math.cos(w) * 0.52);
    }
  } else if (ctx.isMoving) {
    const stride = ctx.isRunning ? 0.75 : 0.5;
    const armSwing = ctx.isRunning ? 0.62 : 0.4;
    const w = rig.walkPhase;
    pelvisOffsetY = Math.abs(Math.sin(w)) * (ctx.isRunning ? 0.06 : 0.032);
    torsoPitch = ctx.isRunning ? 0.16 : 0.06;
    torsoRoll = Math.sin(w) * 0.045;
    lHipX = Math.sin(w) * stride;
    rHipX = -Math.sin(w) * stride;
    lKneeX = Math.max(0, -Math.cos(w) * (ctx.isRunning ? 0.78 : 0.46));
    rKneeX = Math.max(0, Math.cos(w) * (ctx.isRunning ? 0.78 : 0.46));
    lShX = -Math.sin(w) * armSwing;
    rShX = Math.sin(w) * armSwing;
    lElX = ctx.isRunning ? -0.88 : -0.34;
    rElX = ctx.isRunning ? -0.88 : -0.34;
  }

  const damp = THREE.MathUtils.damp;
  const airStretch = ctx.jumpAirY > 0.1 ? 1.05 : 1;
  const totalSquash = ctx.squashY * airStretch;
  const xzSquash = 1 / Math.sqrt(Math.max(0.7, totalSquash));

  rig.pelvisGroup.scale.set(xzSquash, totalSquash, xzSquash);
  rig.pelvisGroup.position.y = damp(
    rig.pelvisGroup.position.y,
    rig.basePelvisY + ctx.jumpAirY + pelvisOffsetY,
    16,
    dt,
  );

  rig.torsoGroup.rotation.x = damp(rig.torsoGroup.rotation.x, torsoPitch, 12, dt);
  rig.torsoGroup.rotation.y = damp(rig.torsoGroup.rotation.y, torsoYaw, 12, dt);
  rig.torsoGroup.rotation.z = damp(rig.torsoGroup.rotation.z, torsoRoll, 12, dt);

  rig.headGroup.rotation.x = damp(rig.headGroup.rotation.x, headPitch, 10, dt);
  rig.headGroup.rotation.y = damp(rig.headGroup.rotation.y, headYaw, 10, dt);
  rig.headGroup.rotation.z = damp(rig.headGroup.rotation.z, headRoll, 10, dt);

  rig.leftShoulder.rotation.x = damp(rig.leftShoulder.rotation.x, lShX, 14, dt);
  rig.leftShoulder.rotation.z = damp(rig.leftShoulder.rotation.z, lShZ, 14, dt);
  rig.leftElbow.rotation.x = damp(rig.leftElbow.rotation.x, lElX, 14, dt);

  rig.rightShoulder.rotation.x = damp(rig.rightShoulder.rotation.x, rShX, 14, dt);
  rig.rightShoulder.rotation.z = damp(rig.rightShoulder.rotation.z, rShZ, 14, dt);
  rig.rightElbow.rotation.x = damp(rig.rightElbow.rotation.x, rElX, 14, dt);

  rig.leftHip.rotation.x = damp(rig.leftHip.rotation.x, lHipX, 14, dt);
  rig.leftKnee.rotation.x = damp(rig.leftKnee.rotation.x, lKneeX, 14, dt);
  rig.rightHip.rotation.x = damp(rig.rightHip.rotation.x, rHipX, 14, dt);
  rig.rightKnee.rotation.x = damp(rig.rightKnee.rotation.x, rKneeX, 14, dt);

  if (rig.accessories.wings.visible) {
    rig.accessories.wings.rotation.y = Math.sin(time * 9) * 0.22;
  }
  if (rig.accessories.cape.visible) {
    rig.accessories.cape.rotation.x = 0.14 + (ctx.isMoving ? 0.28 : 0) + Math.sin(time * 4) * 0.06;
  }

  updateCartoonFaceAnimation(
    rig.face,
    time,
    dt,
    ctx.isSpeaking ? 'happy' : ctx.emotion,
    ctx.isSpeaking,
  );
}
