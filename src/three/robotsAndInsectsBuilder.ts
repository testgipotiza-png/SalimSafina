import * as THREE from 'three';
import { InsectSpeciesId, RobotRoleId } from '../types/game';
import {
  createBrushedMetalMaterial,
  createClearcoatMaterial,
  createHexArmorMaterial,
} from './materials';
import { createContactShadow } from './characterFactory';

function createChestScreenSprite(emoji: string, bgHex = '#0F172A'): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 128, 96);
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 120, 88);
  ctx.font = '46px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, 64, 48);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.3),
    new THREE.MeshBasicMaterial({ map: tex }),
  );
}

export function buildDetailedRobotMesh(
  role: RobotRoleId,
  colorHex: string,
  shadowTex: THREE.Texture,
  ruName: string,
  kzName: string,
): THREE.Group {
  const g = new THREE.Group();
  g.userData.interactiveType = 'robot';
  g.userData.robotRole = role;
  g.userData.ruName = ruName;
  g.userData.kzName = kzName;
  g.add(createContactShadow(shadowTex, 0.88));

  const bodyMat = createHexArmorMaterial(colorHex, '#0F172A');
  const metalMat = createBrushedMetalMaterial('#CBD5E1', 0.25);
  const darkMetal = createBrushedMetalMaterial('#334155', 0.42);
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.65,
  });

  const isPet = role === 'robo_pet';
  const torsoY = isPet ? 0.62 : 0.96;

  // Locomotion base (wheels/tracks for loader/delivery, articulated legs for others)
  if (role === 'loader' || role === 'delivery' || role === 'welder') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.26, 0.96), darkMetal);
    base.position.y = 0.24;
    base.castShadow = true;
    g.add(base);
    [[-0.46, 0.3], [0.46, 0.3], [-0.46, -0.3], [0.46, -0.3]].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 14), darkMetal);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.18, wz);
      g.add(wheel);
    });
  } else {
    [-0.18, 0.18].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.32, 6, 8), metalMat);
      leg.position.set(lx, 0.34, 0);
      leg.castShadow = true;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.3), darkMetal);
      foot.position.set(lx, 0.06, 0.05);
      g.add(leg, foot);
    });
  }

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = torsoY;
  g.add(bodyGroup);
  g.userData.bodyGroup = bodyGroup;

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(isPet ? 0.72 : 0.78, isPet ? 0.46 : 0.68, isPet ? 0.84 : 0.52),
    bodyMat,
  );
  torso.castShadow = true;
  bodyGroup.add(torso);

  const emojiMap: Record<RobotRoleId, string> = {
    helper: '⚡',
    builder: '🔨',
    welder: '🔥',
    loader: '📦',
    firefighter: '🚒',
    explorer: '🧭',
    delivery: '🎁',
    friend: '😊',
    robo_pet: '🐾',
  };
  const screen = createChestScreenSprite(emojiMap[role] ?? '🤖');
  screen.position.set(0, 0.04, isPet ? 0.43 : 0.27);
  bodyGroup.add(screen);

  // Head + Glowing LED Eyes + Antenna
  const headGroup = new THREE.Group();
  headGroup.position.set(0, isPet ? 0.38 : 0.56, isPet ? 0.24 : 0);
  bodyGroup.add(headGroup);
  g.userData.headGroup = headGroup;

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.46), metalMat);
  head.castShadow = true;
  headGroup.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.06), darkMetal);
  visor.position.set(0, 0.02, 0.23);
  headGroup.add(visor);

  [-0.11, 0.11].forEach((ex) => {
    const ledEye = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), eyeMat);
    ledEye.position.set(ex, 0.02, 0.26);
    headGroup.add(ledEye);
  });

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.24, 8), metalMat);
  antenna.position.set(0, 0.32, 0);
  const antBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
  antBulb.position.set(0, 0.45, 0);
  headGroup.add(antenna, antBulb);

  // Articulated arms with tool ends
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.48, 0.16, 0);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.48, 0.16, 0);
  [-1, 1].forEach((side) => {
    const ag = side < 0 ? leftArm : rightArm;
    const armBeam = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.34, 6, 8), metalMat);
    armBeam.position.y = -0.18;
    armBeam.castShadow = true;
    ag.add(armBeam);
    const claw = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), bodyMat);
    claw.position.y = -0.4;
    ag.add(claw);
  });
  bodyGroup.add(leftArm, rightArm);
  g.userData.leftArm = leftArm;
  g.userData.rightArm = rightArm;

  return g;
}

export function buildDetailedInsectMesh(
  species: InsectSpeciesId,
  colorHex: string,
  shadowTex: THREE.Texture,
  ruName: string,
  kzName: string,
): THREE.Group {
  const g = new THREE.Group();
  g.userData.interactiveType = 'insect';
  g.userData.insectSpecies = species;
  g.userData.ruName = ruName;
  g.userData.kzName = kzName;
  g.add(createContactShadow(shadowTex, 0.5));

  const mainMat = createClearcoatMaterial(new THREE.Color(colorHex).getHex(), 0.18, 0.24);
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: species === 'firefly' ? 2.1 : 0.4,
  });

  if (species === 'caterpillar') {
    for (let i = 0; i < 5; i++) {
      const seg = new THREE.Mesh(
        new THREE.SphereGeometry(0.15 - i * 0.01, 10, 8),
        i % 2 === 0 ? mainMat : createClearcoatMaterial(0xfacc15, 0.1, 0.3),
      );
      seg.position.set(0, 0.18 + Math.sin(i * 1.1) * 0.05, 0.35 - i * 0.2);
      seg.castShadow = true;
      g.add(seg);
    }
    addInsectAntennaeAndEyes(g, 0, 0.22, 0.45, darkMat);
    return g;
  }

  const baseY = species === 'butterfly' || species === 'bee' || species === 'dragonfly' || species === 'firefly' ? 0.92 : 0.24;

  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), darkMat);
  thorax.position.set(0, baseY, 0.06);
  g.add(thorax);

  const abdomen = new THREE.Mesh(
    new THREE.CapsuleGeometry(species === 'dragonfly' ? 0.06 : 0.14, species === 'dragonfly' ? 0.52 : 0.24, 8, 10),
    species === 'firefly' ? glowMat : mainMat,
  );
  abdomen.rotation.x = Math.PI / 2;
  abdomen.position.set(0, baseY, -0.22);
  abdomen.castShadow = true;
  g.add(abdomen);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), darkMat);
  head.position.set(0, baseY + 0.02, 0.24);
  g.add(head);
  addInsectAntennaeAndEyes(g, 0, baseY + 0.04, 0.31, darkMat);

  if (species === 'ladybug') {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mainMat);
    shell.position.set(0, baseY - 0.02, -0.08);
    g.add(shell);
    [[-0.09, 0.14, -0.02], [0.09, 0.14, -0.14], [0, 0.17, -0.18]].forEach(([sx, sy, sz]) => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), darkMat);
      dot.position.set(sx, baseY + sy, sz);
      g.add(dot);
    });
  }

  if (species === 'butterfly' || species === 'bee' || species === 'dragonfly' || species === 'firefly') {
    const wingMat = new THREE.MeshPhysicalMaterial({
      color: species === 'butterfly' ? new THREE.Color(colorHex) : 0xe0f2fe,
      transparent: true,
      opacity: species === 'butterfly' ? 0.88 : 0.65,
      side: THREE.DoubleSide,
      roughness: 0.2,
    });
    const wingPivots: THREE.Group[] = [];
    [-1, 1].forEach((side) => {
      const wp = new THREE.Group();
      wp.position.set(side * 0.12, baseY + 0.08, 0.05);
      const wing = new THREE.Mesh(
        new THREE.CircleGeometry(species === 'butterfly' ? 0.32 : 0.22, 12),
        wingMat,
      );
      wing.rotation.x = -Math.PI / 2;
      wing.position.set(side * (species === 'butterfly' ? 0.24 : 0.18), 0, 0);
      wing.scale.set(species === 'dragonfly' ? 1.8 : 1.15, 0.72, 1);
      wp.add(wing);
      g.add(wp);
      wingPivots.push(wp);
    });
    g.userData.wings = wingPivots;
    g.userData.wingPhase = colorHex.charCodeAt(1) * 0.3;
  }

  return g;
}

function addInsectAntennaeAndEyes(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
) {
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-0.06, 0.06].forEach((sx) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeMat);
    eye.position.set(x + sx, y + 0.02, z + 0.02);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.18, 6), mat);
    ant.position.set(x + sx * 1.1, y + 0.11, z + 0.03);
    ant.rotation.x = 0.38;
    ant.rotation.z = sx < 0 ? 0.28 : -0.28;
    parent.add(eye, ant);
  });
}

export function updateRobotAnimation(robot: THREE.Group, time: number, dt: number) {
  const body = robot.userData.bodyGroup as THREE.Group | undefined;
  const head = robot.userData.headGroup as THREE.Group | undefined;
  const leftArm = robot.userData.leftArm as THREE.Group | undefined;
  const rightArm = robot.userData.rightArm as THREE.Group | undefined;
  const taskUntil = (robot.userData.taskUntil as number | undefined) ?? 0;
  const activeTask = taskUntil > Date.now();

  if (body) {
    body.position.y =
      (robot.userData.robotRole === 'robo_pet' ? 0.62 : 0.96) +
      Math.sin(time * (activeTask ? 8 : 2.8)) * (activeTask ? 0.08 : 0.03);
  }
  if (head) {
    head.rotation.y = Math.sin(time * (activeTask ? 4 : 1.5)) * 0.22;
  }
  if (leftArm && rightArm) {
    if (activeTask) {
      leftArm.rotation.x = -0.8 + Math.sin(time * 9) * 0.45;
      rightArm.rotation.x = -0.8 - Math.sin(time * 9) * 0.45;
    } else {
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, Math.sin(time * 2) * 0.1, 6, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -Math.sin(time * 2) * 0.1, 6, dt);
    }
  }
}
