import * as THREE from 'three';
import {
  CustomVehicleModel,
  MagicSpawnedObject,
} from '../types/game';
import {
  FriendRequestKind,
  getRequestBubbleIcon,
  VillagerRole,
} from '../data/friendRequests';
import {
  createClearcoatMaterial,
  createSheenFabricMaterial,
} from './materials';
import { buildDetailedVehicleMesh, ExtendedVehicleKind } from './vehiclesBuilder';
import { AnimalSpeciesKind, buildDetailedAnimalMesh } from './animalsAndDinosBuilder';

export type CartoonEmotion =
  | 'happy'
  | 'curious'
  | 'proud'
  | 'gentle'
  | 'surprised'
  | 'thinking'
  | 'sad';

export interface CartoonFaceRig {
  leftEyeGroup: THREE.Group;
  rightEyeGroup: THREE.Group;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  mouth: THREE.Mesh;
  leftCheek: THREE.Mesh;
  rightCheek: THREE.Mesh;
  blinkOffset: number;
}

export function createContactShadow(shadowTex: THREE.Texture, radius = 1.1): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.025;
  mesh.name = 'contact_shadow';
  return mesh;
}

function paintBubbleCanvas(
  canvas: HTMLCanvasElement,
  kind: FriendRequestKind | 'happy',
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Soft rounded speech bubble
  ctx.fillStyle = kind === 'happy' ? '#ECFDF5' : '#FFFBEB';
  ctx.strokeStyle = kind === 'happy' ? '#10B981' : '#F59E0B';
  ctx.lineWidth = 8;

  const r = 28;
  const x = 12;
  const y = 10;
  const bw = w - 24;
  const bh = h - 34;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + bw - r, y);
  ctx.quadraticCurveTo(x + bw, y, x + bw, y + r);
  ctx.lineTo(x + bw, y + bh - r);
  ctx.quadraticCurveTo(x + bw, y + bh, x + bw - r, y + bh);
  ctx.lineTo(w * 0.58, y + bh);
  ctx.lineTo(w * 0.5, h - 6);
  ctx.lineTo(w * 0.42, y + bh);
  ctx.lineTo(x + r, y + bh);
  ctx.quadraticCurveTo(x, y + bh, x, y + bh - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const icon = kind === 'happy' ? '🌟' : getRequestBubbleIcon(kind);
  ctx.font = '56px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(icon, w / 2, y + bh / 2 + 2);
}

export function createFriendBubbleSprite(kind: FriendRequestKind | 'happy'): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 144;
  canvas.height = 128;
  paintBubbleCanvas(canvas, kind);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.9, 0.8, 1);
  sprite.userData.bubbleCanvas = canvas;
  sprite.userData.bubbleKind = kind;
  return sprite;
}

export function updateFriendBubbleSprite(
  sprite: THREE.Sprite,
  kind: FriendRequestKind | 'happy',
) {
  if (sprite.userData.bubbleKind === kind) return;
  const canvas = sprite.userData.bubbleCanvas as HTMLCanvasElement | undefined;
  const map = sprite.material.map;
  if (!canvas || !map) return;
  paintBubbleCanvas(canvas, kind);
  map.needsUpdate = true;
  sprite.userData.bubbleKind = kind;
}

/**
 * Shared Cartoon Face Rig: expressive glossy eyes with dual catchlights, articulated brows,
 * rosy cheeks, and smooth speech lip-sync mouth across all characters & animals.
 */
function buildCartoonFace(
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
    cheekColor?: number;
    blinkOffset?: number;
  },
): CartoonFaceRig {
  const scleraMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.8,
  });
  const irisMat = new THREE.MeshPhysicalMaterial({
    color: options.irisColor,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.85,
  });
  const pupilMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.12,
    metalness: 0.1,
  });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const browMat = new THREE.MeshStandardMaterial({ color: options.browColor, roughness: 0.65 });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: options.cheekColor ?? 0xfca5a5,
    roughness: 0.82,
    transparent: true,
    opacity: 0.72,
  });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });

  const makeEye = (side: -1 | 1) => {
    const eg = new THREE.Group();
    eg.position.set(side * options.eyeX, options.eyeY, options.eyeZ);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(options.eyeRadius, 14, 12), scleraMat);
    sclera.scale.set(0.96, 1.14, 0.64);
    eg.add(sclera);

    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(options.eyeRadius * 0.66, 12, 10),
      irisMat,
    );
    iris.scale.set(1, 1.08, 0.5);
    iris.position.set(0, -0.005, options.eyeRadius * 0.45);
    eg.add(iris);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(options.eyeRadius * 0.36, 10, 8),
      pupilMat,
    );
    pupil.scale.set(1, 1.05, 0.5);
    pupil.position.set(0, -0.005, options.eyeRadius * 0.64);
    eg.add(pupil);

    const glintMain = new THREE.Mesh(
      new THREE.SphereGeometry(options.eyeRadius * 0.18, 6, 6),
      glintMat,
    );
    glintMain.position.set(
      options.eyeRadius * 0.22,
      options.eyeRadius * 0.28,
      options.eyeRadius * 0.75,
    );
    eg.add(glintMain);

    const glintSub = new THREE.Mesh(
      new THREE.SphereGeometry(options.eyeRadius * 0.09, 6, 6),
      glintMat,
    );
    glintSub.position.set(
      -options.eyeRadius * 0.18,
      -options.eyeRadius * 0.18,
      options.eyeRadius * 0.72,
    );
    eg.add(glintSub);

    headGroup.add(eg);
    return eg;
  };

  const leftEyeGroup = makeEye(-1);
  const rightEyeGroup = makeEye(1);

  const browGeo = new THREE.CapsuleGeometry(options.eyeRadius * 0.2, options.eyeRadius * 0.95, 4, 8);
  browGeo.rotateZ(Math.PI / 2);

  const leftBrow = new THREE.Mesh(browGeo, browMat);
  leftBrow.position.set(
    -options.eyeX,
    options.eyeY + options.eyeRadius * 1.38,
    options.eyeZ + 0.02,
  );
  headGroup.add(leftBrow);

  const rightBrow = new THREE.Mesh(browGeo, browMat);
  rightBrow.position.set(
    options.eyeX,
    options.eyeY + options.eyeRadius * 1.38,
    options.eyeZ + 0.02,
  );
  headGroup.add(rightBrow);

  const cheekGeo = new THREE.SphereGeometry(options.eyeRadius * 0.66, 10, 8);
  const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
  leftCheek.scale.set(1.25, 0.7, 0.45);
  leftCheek.position.set(
    -options.eyeX * 1.48,
    options.eyeY - options.eyeRadius * 1.05,
    options.eyeZ - 0.01,
  );
  headGroup.add(leftCheek);

  const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
  rightCheek.scale.set(1.25, 0.7, 0.45);
  rightCheek.position.set(
    options.eyeX * 1.48,
    options.eyeY - options.eyeRadius * 1.05,
    options.eyeZ - 0.01,
  );
  headGroup.add(rightCheek);

  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(options.mouthWidth * 0.42, options.mouthWidth * 0.12, 8, 14, Math.PI * 0.78),
    mouthMat,
  );
  mouth.rotation.z = Math.PI + (Math.PI - Math.PI * 0.78) / 2;
  mouth.position.set(0, options.mouthY + options.mouthWidth * 0.14, options.mouthZ);
  headGroup.add(mouth);

  return {
    leftEyeGroup,
    rightEyeGroup,
    leftBrow,
    rightBrow,
    mouth,
    leftCheek,
    rightCheek,
    blinkOffset: options.blinkOffset ?? 0,
  };
}

export function updateCartoonFaceAnimation(
  face: CartoonFaceRig,
  time: number,
  dt: number,
  emotion: CartoonEmotion,
  isSpeaking: boolean,
) {
  const blinkPhase = (time + face.blinkOffset) % 3.5;
  const isBlinking = blinkPhase > 3.35;
  const targetEyeY = isBlinking ? 0.1 : emotion === 'happy' || emotion === 'proud' ? 1.08 : 1.0;

  face.leftEyeGroup.scale.y = THREE.MathUtils.damp(face.leftEyeGroup.scale.y, targetEyeY, 24, dt);
  face.rightEyeGroup.scale.y = THREE.MathUtils.damp(face.rightEyeGroup.scale.y, targetEyeY, 24, dt);

  let browTilt = 0.08;
  let browLift = 0;
  if (emotion === 'curious' || emotion === 'thinking') {
    browTilt = 0.22;
    browLift = 0.025;
  } else if (emotion === 'surprised') {
    browTilt = 0.16;
    browLift = 0.045;
  } else if (emotion === 'sad') {
    browTilt = -0.25;
    browLift = -0.015;
  } else if (emotion === 'proud' || emotion === 'happy') {
    browTilt = 0.14;
    browLift = 0.02;
  }

  face.leftBrow.rotation.z = THREE.MathUtils.damp(
    face.leftBrow.rotation.z,
    emotion === 'thinking' ? 0.05 : browTilt,
    10,
    dt,
  );
  face.rightBrow.rotation.z = THREE.MathUtils.damp(
    face.rightBrow.rotation.z,
    emotion === 'thinking' ? 0.28 : -browTilt,
    10,
    dt,
  );
  const baseEyeY = face.leftEyeGroup.position.y + 0.085;
  face.leftBrow.position.y = THREE.MathUtils.damp(face.leftBrow.position.y, baseEyeY + browLift, 10, dt);
  face.rightBrow.position.y = THREE.MathUtils.damp(face.rightBrow.position.y, baseEyeY + browLift, 10, dt);

  if (isSpeaking) {
    const speakOpen = 0.85 + Math.abs(Math.sin(time * 16)) * 1.15;
    face.mouth.scale.set(1.05, speakOpen, 1.1);
  } else {
    const idleScaleX =
      emotion === 'surprised' ? 0.75 : emotion === 'happy' || emotion === 'proud' ? 1.12 : 0.9;
    const idleScaleY =
      emotion === 'surprised' ? 1.45 : emotion === 'happy' || emotion === 'proud' ? 1.05 : 0.85;
    face.mouth.scale.x = THREE.MathUtils.damp(face.mouth.scale.x, idleScaleX, 12, dt);
    face.mouth.scale.y = THREE.MathUtils.damp(face.mouth.scale.y, idleScaleY, 12, dt);
    const baseArcRot = Math.PI + (Math.PI - Math.PI * 0.78) / 2;
    const targetRotZ = emotion === 'sad' ? (Math.PI - Math.PI * 0.78) / 2 : baseArcRot;
    face.mouth.rotation.z = THREE.MathUtils.damp(face.mouth.rotation.z, targetRotZ, 10, dt);
  }
}

export function createVehicleMesh(
  vehicle: CustomVehicleModel,
  shadowTex: THREE.Texture,
  explicitKind?: ExtendedVehicleKind,
): THREE.Group {
  return buildDetailedVehicleMesh(vehicle, shadowTex, explicitKind);
}

export function createMagicSpawnMesh(
  obj: MagicSpawnedObject,
  shadowTex: THREE.Texture,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(obj.x, 0, obj.z);
  g.userData.interactiveType = 'magic_spawn';
  g.userData.magicSpawnId = obj.id;
  g.userData.ruName = obj.title;
  g.userData.kzName = obj.title;
  g.add(createContactShadow(shadowTex, 0.72));

  const mat = createClearcoatMaterial(new THREE.Color(obj.colorHex).getHex(), 0.14, 0.34);
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 0.45,
    roughness: 0.28,
  });

  if (obj.category === 'butterfly') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.36, 6, 8), glowMat);
    body.position.y = 1.2;
    body.rotation.x = Math.PI / 2;
    g.add(body);
    [-0.28, 0.28].forEach((wx) => {
      const wing = new THREE.Mesh(new THREE.CircleGeometry(0.34, 14), mat);
      wing.position.set(wx, 1.25, 0);
      wing.rotation.x = -Math.PI / 2.5;
      g.add(wing);
    });
  } else if (obj.category === 'flower') {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.07, 0.72, 8),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 }),
    );
    stem.position.y = 0.36;
    g.add(stem);
    [-0.18, 0.18].forEach((lx, idx) => {
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 }),
      );
      leaf.scale.set(1.3, 0.35, 0.7);
      leaf.position.set(lx, 0.3, 0);
      leaf.rotation.z = idx === 0 ? 0.3 : -0.3;
      g.add(leaf);
    });
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), glowMat);
    center.position.y = 0.78;
    g.add(center);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), mat);
      petal.scale.set(1, 0.6, 1);
      petal.position.set(Math.cos(a) * 0.25, 0.78, Math.sin(a) * 0.25);
      g.add(petal);
    }
  } else if (obj.category === 'fish') {
    const fBody = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), mat);
    fBody.scale.set(0.7, 0.9, 1.4);
    fBody.position.y = 0.85;
    g.add(fBody);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.32, 6), glowMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.set(0, 0.85, -0.45);
    g.add(tail);
  } else if (obj.category === 'car') {
    const cBody = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.4, 1.3), mat);
    cBody.position.y = 0.35;
    g.add(cBody);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.32, 0.65), glowMat);
    cab.position.set(0, 0.68, 0.05);
    g.add(cab);
  } else if (obj.category === 'house') {
    const walls = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.8, 0.95), mat);
    walls.position.y = 0.4;
    g.add(walls);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.6, 4), glowMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 1.1;
    g.add(roof);
  } else {
    const base = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.45, 8, 12), mat);
    base.position.y = 0.45;
    g.add(base);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), glowMat);
    head.position.y = 0.95;
    g.add(head);
  }

  return g;
}

export function createAnimalMesh(
  kind: AnimalSpeciesKind,
  shadowTex: THREE.Texture,
  ruName: string,
  kzName: string,
): THREE.Group {
  return buildDetailedAnimalMesh(kind, shadowTex, ruName, kzName);
}

export function updateAnimalAnimation(
  animal: THREE.Group,
  time: number,
  dt: number,
  excited = false,
  heroPos?: THREE.Vector3,
  avoidCenterRadius = 0,
) {
  const head = animal.userData.headGroup as THREE.Group | undefined;
  const tail = animal.userData.tail as THREE.Object3D | undefined;
  const legs = animal.userData.legs as THREE.Mesh[] | undefined;
  const wings = animal.userData.wings as THREE.Object3D[] | undefined;
  const face = animal.userData.face as CartoonFaceRig | undefined;
  const kind = animal.userData.animalKind as string | undefined;
  const bubble = animal.userData.bubbleSprite as THREE.Sprite | undefined;
  const now = Date.now();
  const isEating =
    typeof animal.userData.eatingUntil === 'number' &&
    animal.userData.eatingUntil > now;
  const localExcited =
    excited ||
    isEating ||
    (typeof animal.userData.excitedUntil === 'number' &&
      animal.userData.excitedUntil > now);

  const jawPivot = animal.userData.jawPivot as THREE.Object3D | undefined;
  const neckSegments = animal.userData.neckSegments as THREE.Object3D[] | undefined;
  const tailSegments = animal.userData.tailSegments as THREE.Object3D[] | undefined;
  const tentacles = animal.userData.tentacles as THREE.Object3D[] | undefined;
  const jellyDome = animal.userData.jellyDome as THREE.Mesh | undefined;

  if (face) {
    updateCartoonFaceAnimation(face, time, dt, localExcited ? 'happy' : 'gentle', isEating);
  }

  let headTrackYaw = 0;
  let nearDinoRoar = false;
  if (
    heroPos &&
    (kind === 'dino' ||
      kind === 'trex' ||
      kind === 'velociraptor' ||
      kind === 'brachiosaurus' ||
      kind === 'triceratops' ||
      kind === 'stegosaurus' ||
      kind === 'ankylosaurus' ||
      kind === 'shark')
  ) {
    const dx = heroPos.x - animal.position.x;
    const dz = heroPos.z - animal.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 11) {
      const worldYaw = Math.atan2(dx, dz);
      const localDelta = Math.atan2(
        Math.sin(worldYaw - animal.rotation.y),
        Math.cos(worldYaw - animal.rotation.y),
      );
      headTrackYaw = THREE.MathUtils.clamp(localDelta, -0.68, 0.68);
      if (dist < 3.6) nearDinoRoar = true;
    }
  }

  if (head) {
    if (isEating) {
      head.rotation.x = 0.42 + Math.sin(time * 12) * 0.16;
      head.rotation.y = Math.sin(time * 5) * 0.12;
      head.rotation.z = 0;
    } else {
      head.rotation.x = THREE.MathUtils.damp(head.rotation.x, 0, 8, dt);
      head.rotation.y = THREE.MathUtils.damp(
        head.rotation.y,
        headTrackYaw !== 0 ? headTrackYaw : Math.sin(time * (localExcited ? 4.8 : 1.6)) * 0.18,
        6,
        dt,
      );
      head.rotation.z = Math.sin(time * 2.2) * 0.08;
    }
  }
  if (jawPivot) {
    const roarOpen =
      localExcited || nearDinoRoar
        ? Math.abs(Math.sin(time * 7.5)) * 0.42
        : Math.max(0, Math.sin(time * 1.4)) * 0.12;
    jawPivot.rotation.x = THREE.MathUtils.damp(jawPivot.rotation.x, roarOpen, 10, dt);
  }
  if (neckSegments && neckSegments.length > 0) {
    neckSegments.forEach((seg, i) => {
      seg.rotation.x = Math.sin(time * 1.6 + i * 0.7) * 0.07;
      seg.rotation.z = Math.cos(time * 1.1 + i * 0.6) * 0.04;
    });
  }
  if (tailSegments && tailSegments.length > 0) {
    tailSegments.forEach((seg, i) => {
      seg.rotation.y = Math.sin(time * (localExcited ? 9.5 : 3.6) - i * 0.8) * (0.22 + i * 0.12);
    });
  } else if (tail) {
    tail.rotation.y = Math.sin(time * (localExcited ? 13 : 4.5)) * 0.4;
  }
  if (jellyDome) {
    const pulse = 1 + Math.sin(time * 3.4 + (animal.position.x || 0)) * 0.14;
    jellyDome.scale.set(pulse, 1 / Math.sqrt(pulse), pulse);
  }
  if (tentacles && tentacles.length > 0) {
    tentacles.forEach((tMesh, idx) => {
      tMesh.rotation.x = Math.sin(time * 3.0 + idx) * 0.24;
      tMesh.rotation.z = Math.cos(time * 2.6 + idx) * 0.24;
    });
  }
  if (bubble) {
    const baseY = (animal.userData.bubbleBaseY as number | undefined) ?? 1.85;
    bubble.position.y = baseY + Math.sin(time * 3.1 + (animal.position.x || 0)) * 0.1;
  }

  const isFlierOrSwimmer =
    kind === 'bird' ||
    kind === 'fish' ||
    kind === 'dolphin' ||
    kind === 'shark' ||
    kind === 'sea_turtle' ||
    kind === 'manta_ray' ||
    kind === 'jellyfish' ||
    kind === 'pteranodon' ||
    animal.userData.interactiveType === 'insect';

  // Cheerful hop when petted or fed
  if (typeof animal.userData.baseGroundY !== 'number') {
    animal.userData.baseGroundY = animal.position.y;
  }
  const baseGroundY = animal.userData.baseGroundY as number;
  if (localExcited && !isEating && !isFlierOrSwimmer) {
    animal.position.y = baseGroundY + Math.abs(Math.sin(time * 9.5)) * 0.28;
  } else if (!isFlierOrSwimmer) {
    animal.position.y = THREE.MathUtils.damp(animal.position.y, baseGroundY, 10, dt);
  }

  const roamX = animal.userData.roamOriginX as number | undefined;
  const roamZ = animal.userData.roamOriginZ as number | undefined;
  const roamSeed = (animal.userData.roamSeed as number | undefined) ?? 0;
  let isWalking = localExcited && !isEating;

  // Settled or roaming animals smoothly follow nearby hero when not eating, while avoiding center fountain/obstacle
  if (
    heroPos &&
    !isEating &&
    !animal.userData.isCurrentlyDriven &&
    !isFlierOrSwimmer &&
    typeof roamX === 'number' &&
    typeof roamZ === 'number'
  ) {
    const toHeroX = heroPos.x - animal.position.x;
    const toHeroZ = heroPos.z - animal.position.z;
    const distHero = Math.hypot(toHeroX, toHeroZ);
    if (distHero > 2.2 && distHero < 5.8) {
      const step = Math.min(dt * 1.85, distHero - 2.0);
      const nextX = animal.position.x + (toHeroX / distHero) * step;
      const nextZ = animal.position.z + (toHeroZ / distHero) * step;
      if (avoidCenterRadius <= 0 || Math.hypot(nextX, nextZ) > avoidCenterRadius) {
        animal.position.x = nextX;
        animal.position.z = nextZ;
        animal.rotation.y = Math.atan2(toHeroX, toHeroZ);
        isWalking = true;
      }
    } else if (distHero <= 2.2) {
      animal.rotation.y = Math.atan2(toHeroX, toHeroZ);
    } else {
      const t = time * 0.42 + roamSeed;
      const nx = roamX + Math.sin(t) * 1.45;
      const nz = roamZ + Math.sin(t * 0.7 + 1.1) * 1.25;
      if (avoidCenterRadius <= 0 || Math.hypot(nx, nz) > avoidCenterRadius) {
        const dx = nx - animal.position.x;
        const dz = nz - animal.position.z;
        if (Math.hypot(dx, dz) > 0.005) {
          animal.rotation.y = Math.atan2(dx, dz);
          isWalking = true;
        }
        animal.position.x = nx;
        animal.position.z = nz;
      }
    }
  } else if (
    !isEating &&
    !animal.userData.isCurrentlyDriven &&
    typeof roamX === 'number' &&
    typeof roamZ === 'number'
  ) {
    const t = time * 0.42 + roamSeed;
    const nx = roamX + Math.sin(t) * 1.45;
    const nz = roamZ + Math.sin(t * 0.7 + 1.1) * 1.25;
    if (avoidCenterRadius <= 0 || Math.hypot(nx, nz) > avoidCenterRadius) {
      const dx = nx - animal.position.x;
      const dz = nz - animal.position.z;
      if (Math.hypot(dx, dz) > 0.005) {
        animal.rotation.y = Math.atan2(dx, dz);
        isWalking = true;
      }
      animal.position.x = nx;
      animal.position.z = nz;
    }
  }

  if (legs && legs.length >= 2 && isWalking) {
    const stepFreq = localExcited ? 11 : 6.2;
    const stepAmp = localExcited ? 0.38 : 0.22;
    legs[0].rotation.x = Math.sin(time * stepFreq) * stepAmp;
    legs[1].rotation.x = -Math.sin(time * stepFreq) * stepAmp;
    if (legs.length === 4) {
      legs[2].rotation.x = -Math.sin(time * stepFreq) * stepAmp;
      legs[3].rotation.x = Math.sin(time * stepFreq) * stepAmp;
    }
  } else if (legs && legs.length >= 2) {
    for (let i = 0; i < legs.length; i++) {
      legs[i].rotation.x = THREE.MathUtils.damp(legs[i].rotation.x, 0, 8, dt);
    }
  }
  if (wings && wings.length === 2) {
    const isSwimmerFin = kind === 'manta_ray' || kind === 'sea_turtle';
    const flapFreq = kind === 'butterfly' ? 16 : isSwimmerFin ? 3.8 : 13.5;
    const flapAmp = kind === 'butterfly' ? 0.68 : isSwimmerFin ? 0.34 : 0.52;
    const phase = (animal.userData.wingPhase as number | undefined) ?? 0;
    wings[0].rotation.z = Math.sin(time * flapFreq + phase) * flapAmp;
    wings[1].rotation.z = -Math.sin(time * flapFreq + phase) * flapAmp;
  }
}

export function createVillagerMesh(
  role: VillagerRole,
  shadowTex: THREE.Texture,
  ruName: string,
  kzName: string,
): THREE.Group {
  const g = new THREE.Group();
  g.userData.interactiveType = 'villager';
  g.userData.villagerRole = role;
  g.userData.ruName = ruName;
  g.userData.kzName = kzName;
  g.add(createContactShadow(shadowTex, 0.92));

  const roleStyle: Record<
    VillagerRole,
    { outfit: number; accent: number; hair: number; skin: number }
  > = {
    builder: { outfit: 0x0284c7, accent: 0xfacc15, hair: 0x451a03, skin: 0xfbdcc4 },
    gardener: { outfit: 0x16a34a, accent: 0xf472b6, hair: 0x3b281e, skin: 0xfde2c8 },
    baker: { outfit: 0xfb7185, accent: 0xffffff, hair: 0x271911, skin: 0xffdfc4 },
    captain: { outfit: 0x1d4ed8, accent: 0xfbbf24, hair: 0x334155, skin: 0xfbdcc4 },
  };
  const pal = roleStyle[role];
  const skinMat = new THREE.MeshStandardMaterial({ color: pal.skin, roughness: 0.66 });
  const outfitMat = createSheenFabricMaterial(pal.outfit, 0xffffff);
  const accentMat = createClearcoatMaterial(pal.accent, 0.35, 0.25);
  const hairMat = new THREE.MeshStandardMaterial({ color: pal.hair, roughness: 0.68 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.88;
  g.add(bodyGroup);
  g.userData.bodyGroup = bodyGroup;

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.42, 10, 16), outfitMat);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.04, 8, 20), accentMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = -0.12;
  bodyGroup.add(belt);

  if (role === 'baker' || role === 'gardener') {
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.46, 0.08), accentMat);
    apron.position.set(0, -0.04, 0.25);
    bodyGroup.add(apron);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.64, 0);
  bodyGroup.add(headGroup);
  g.userData.headGroup = headGroup;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 18), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.335, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
    hairMat,
  );
  hairCap.rotation.x = -0.2;
  headGroup.add(hairCap);

  if (role === 'builder') {
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      accentMat,
    );
    helmet.position.y = 0.06;
    headGroup.add(helmet);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.045, 18), accentMat);
    brim.position.set(0, 0.08, 0.06);
    headGroup.add(brim);
  } else if (role === 'gardener') {
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.04, 20), accentMat);
    hatBrim.position.y = 0.16;
    headGroup.add(hatBrim);
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.18, 16), outfitMat);
    hatCrown.position.y = 0.25;
    headGroup.add(hatCrown);
  } else if (role === 'baker') {
    const toqueBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.18, 14), accentMat);
    toqueBase.position.y = 0.28;
    headGroup.add(toqueBase);
    const toquePuff = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), accentMat);
    toquePuff.position.y = 0.42;
    headGroup.add(toquePuff);
  } else {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.16, 16), outfitMat);
    cap.position.y = 0.26;
    headGroup.add(cap);
    const badge = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), accentMat);
    badge.position.set(0, 0.28, 0.26);
    headGroup.add(badge);
  }

  const face = buildCartoonFace(headGroup, {
    eyeX: 0.11,
    eyeY: 0.02,
    eyeZ: 0.285,
    eyeRadius: 0.066,
    irisColor: 0x0369a1,
    browColor: pal.hair,
    mouthY: -0.11,
    mouthZ: 0.295,
    mouthWidth: 0.115,
    cheekColor: 0xfda4af,
    blinkOffset: 1.7,
  });
  g.userData.face = face;

  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.34, 0.22, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.26, 6, 10), skinMat);
    sleeve.position.y = -0.15;
    sleeve.castShadow = true;
    arm.add(sleeve);
    const cuff = new THREE.Mesh(new THREE.SphereGeometry(0.082, 8, 8), accentMat);
    cuff.position.y = -0.02;
    arm.add(cuff);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyGroup.add(leftArm, rightArm);
  g.userData.leftArm = leftArm;
  g.userData.rightArm = rightArm;

  // Prop in right hand so each villager's role is immediately readable
  if (role === 'builder') {
    const hammerHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.34, 8), hairMat);
    hammerHandle.rotation.x = Math.PI / 3;
    hammerHandle.position.set(0, -0.32, 0.14);
    const hammerHead = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.08), accentMat);
    hammerHead.position.set(0, -0.22, 0.28);
    rightArm.add(hammerHandle, hammerHead);
  } else if (role === 'baker') {
    const basket = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), accentMat);
    basket.position.set(0, -0.3, 0.16);
    rightArm.add(basket);
  }

  const legs: THREE.Mesh[] = [];
  [-0.13, 0.13].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.26, 6, 10), outfitMat);
    leg.position.set(lx, 0.42, 0);
    leg.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.13, 6, 8), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.3, 0.05);
    leg.add(shoe);
    g.add(leg);
    legs.push(leg);
  });
  g.userData.legs = legs;

  return g;
}

export function updateVillagerAnimation(
  villager: THREE.Group,
  time: number,
  dt: number,
  excited = false,
) {
  const bodyGroup = villager.userData.bodyGroup as THREE.Group | undefined;
  const headGroup = villager.userData.headGroup as THREE.Group | undefined;
  const leftArm = villager.userData.leftArm as THREE.Group | undefined;
  const rightArm = villager.userData.rightArm as THREE.Group | undefined;
  const face = villager.userData.face as CartoonFaceRig | undefined;
  const bubble = villager.userData.bubbleSprite as THREE.Sprite | undefined;
  const isHappy =
    excited ||
    (typeof villager.userData.excitedUntil === 'number' &&
      villager.userData.excitedUntil > Date.now());

  if (face) {
    updateCartoonFaceAnimation(face, time, dt, isHappy ? 'happy' : 'gentle', isHappy);
  }
  if (bodyGroup) {
    const bounce = isHappy ? Math.abs(Math.sin(time * 9)) * 0.24 : Math.sin(time * 2.4) * 0.03;
    bodyGroup.position.y = 0.88 + bounce;
  }
  if (headGroup) {
    headGroup.rotation.y = Math.sin(time * (isHappy ? 4.2 : 1.4)) * 0.16;
  }
  if (leftArm && rightArm) {
    if (isHappy) {
      leftArm.rotation.z = -1.2 + Math.sin(time * 9) * 0.35;
      rightArm.rotation.z = 1.2 - Math.sin(time * 9) * 0.35;
    } else {
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.18, 6, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.22 + Math.sin(time * 2.8) * 0.16, 6, dt);
    }
  }
  if (bubble) {
    const baseY = (villager.userData.bubbleBaseY as number | undefined) ?? 2.35;
    bubble.position.y = baseY + Math.sin(time * 3 + (villager.position.x || 0)) * 0.1;
  }
}
