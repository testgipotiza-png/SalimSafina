import * as THREE from 'three';
import { SeasonType, WorldId } from '../types/game';
import { createGrassBladeMaterial } from './materials';
import {
  createMeadowBumpTexture,
  createMeadowTexture,
  createPlazaGridTexture,
  createStudPlateTexture,
} from './proceduralTextures';

const _dummy = new THREE.Object3D();
const _tmpColor = new THREE.Color();

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Deterministic terrain elevation at world coordinates (x, z) for any world.
 * Guarantees central plaza (r < 11.5) stays cleanly flat (y = 0) for buildings, paths,
 * and young-child navigation, while rolling hills and riverbeds sculpt outward terrain.
 */
export function groundHeightAt(x: number, z: number, worldId?: WorldId): number {
  if (
    worldId === 'family_city' ||
    worldId === 'construction_city' ||
    worldId === 'block_workshop' ||
    worldId === 'vehicle_factory' ||
    worldId === 'robot_workshop' ||
    worldId === 'puzzles'
  ) {
    // Flat interactive plaza up to r = 28 for expanded 3x city districts; gentle outer mountain rim beyond r = 36
    const r = Math.hypot(x, z);
    if (r <= 28.0) return 0;
    const outerBlend = smoothstep(28.0, 68.0, r);
    const softHill =
      (Math.sin(x * 0.085) * Math.cos(z * 0.08) * 0.5 + 0.5) * 4.4 +
      (Math.sin(x * 0.045 + 1.4) * 0.5 + 0.5) * 2.6;
    return outerBlend * softHill;
  }

  if (worldId === 'underwater') {
    const r = Math.hypot(x, z);
    const centerFlat = smoothstep(6.5, 22.0, r);
    const sandDunes =
      Math.sin(x * 0.14) * Math.cos(z * 0.12) * 0.65 +
      Math.sin(x * 0.06 - z * 0.07) * 0.55;
    // Deep ocean trench in northern/far abyss (z < -16) for atmospheric depth exploration
    const trenchBlend = smoothstep(-15, -36, z);
    const abyssDrop = -3.4 * trenchBlend;
    return centerFlat * sandDunes + abyssDrop;
  }

  const r = Math.hypot(x, z);

  // Sculpted river channel in Dino Valley around z ≈ -5.2 spanning the 3x valley
  let riverDip = 0;
  if (worldId === 'dino_valley') {
    const curveZ = -5.2 + Math.sin(x * 0.12) * 1.4;
    const distFromRiver = Math.abs(z - curveZ);
    if (distFromRiver < 2.75 && Math.abs(x) < 62) {
      riverDip = -0.6 * (1 - smoothstep(0.65, 2.75, distFromRiver));
    }
  }

  if (r <= 14.5) {
    return riverDip;
  }

  const hillBlend = smoothstep(14.5, 58.0, r);
  const rolling =
    (Math.sin(x * 0.09 + 0.6) * Math.cos(z * 0.085 - 0.3) * 0.5 + 0.5) * 4.2 +
    (Math.cos(x * 0.045 - z * 0.05) * 0.5 + 0.5) * 2.5;

  return riverDip + hillBlend * rolling;
}

export function buildTerrainMesh(options: {
  worldId: WorldId;
  season: SeasonType;
  isNight: boolean;
  groundHex: string;
  accentHex: string;
  hillHex: string;
  anisotropy: number;
  isLowQuality?: boolean;
}): THREE.Group {
  const { worldId, season, isNight, groundHex, accentHex, hillHex, anisotropy, isLowQuality } = options;
  const terrainGroup = new THREE.Group();

  const isCity = worldId === 'family_city' || worldId === 'construction_city';
  const isWorkshop =
    worldId === 'block_workshop' ||
    worldId === 'vehicle_factory' ||
    worldId === 'robot_workshop';

  const radius = 144;
  const rings = isLowQuality ? 26 : 42;
  const radialSegs = isLowQuality ? 48 : 64;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const baseColor = new THREE.Color(groundHex);
  const hillTint = new THREE.Color(hillHex);
  const pathColor = new THREE.Color(
    worldId === 'underwater'
      ? '#0EA5E9'
      : worldId === 'space'
        ? '#4338CA'
        : season === 'winter'
          ? '#E2E8F0'
          : '#E7D3B0',
  );
  const riverBedColor = new THREE.Color('#786348');

  // Center vertex
  const centerY = groundHeightAt(0, 0, worldId);
  positions.push(0, centerY, 0);
  uvs.push(0.5, 0.5);
  colors.push(baseColor.r, baseColor.g, baseColor.b);

  for (let rIdx = 1; rIdx <= rings; rIdx++) {
    // Non-linear ring distribution: higher vertex density in the central play area
    const tNorm = rIdx / rings;
    const rad = Math.pow(tNorm, 1.35) * radius;
    for (let sIdx = 0; sIdx < radialSegs; sIdx++) {
      const theta = (sIdx / radialSegs) * Math.PI * 2;
      const vx = Math.cos(theta) * rad;
      const vz = Math.sin(theta) * rad;
      const vy = groundHeightAt(vx, vz, worldId);

      positions.push(vx, vy, vz);
      uvs.push(vx * 0.045 + 0.5, vz * 0.045 + 0.5);

      // Compute friendly Pixar-like vertex tinting (paths, hills, riverbed)
      _tmpColor.copy(baseColor);
      if (vy > 0.25) {
        const hMix = Math.min(0.65, vy * 0.16);
        _tmpColor.lerp(hillTint, hMix);
      }
      if (vy < -0.18 && worldId === 'dino_valley') {
        _tmpColor.lerp(riverBedColor, Math.min(0.85, Math.abs(vy) * 1.4));
      } else if (vy < -0.5 && worldId === 'underwater') {
        _tmpColor.lerp(new THREE.Color('#0F172A'), Math.min(0.75, Math.abs(vy) * 0.22));
      }
      // Subtle winding footpath toward center
      if (!isCity && !isWorkshop && worldId !== 'underwater' && worldId !== 'space') {
        const pathWave = Math.sin(vz * 0.16) * 2.2;
        const distToPath = Math.abs(vx - pathWave);
        if (distToPath < 1.45 && vz > -2 && vz < 26 && vy >= -0.05) {
          const pAlpha = (1 - distToPath / 1.45) * 0.62;
          _tmpColor.lerp(pathColor, pAlpha);
        }
      }
      colors.push(_tmpColor.r, _tmpColor.g, _tmpColor.b);
    }
  }

  // Center fan triangles
  for (let sIdx = 0; sIdx < radialSegs; sIdx++) {
    const next = (sIdx + 1) % radialSegs;
    indices.push(0, 1 + next, 1 + sIdx);
  }
  // Ring quads
  for (let rIdx = 1; rIdx < rings; rIdx++) {
    const rowA = 1 + (rIdx - 1) * radialSegs;
    const rowB = 1 + rIdx * radialSegs;
    for (let sIdx = 0; sIdx < radialSegs; sIdx++) {
      const next = (sIdx + 1) % radialSegs;
      const a = rowA + sIdx;
      const b = rowA + next;
      const c = rowB + sIdx;
      const d = rowB + next;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const terrainGeo = new THREE.BufferGeometry();
  terrainGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  terrainGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  terrainGeo.setIndex(indices);
  terrainGeo.computeVertexNormals();

  let groundTex: THREE.Texture;
  if (isCity) {
    groundTex = createPlazaGridTexture(anisotropy);
  } else if (isWorkshop) {
    groundTex = createStudPlateTexture(anisotropy);
  } else {
    groundTex = createMeadowTexture(groundHex, accentHex, 14, anisotropy);
  }

  const groundMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    bumpMap: !isCity && !isWorkshop ? createMeadowBumpTexture(14) : undefined,
    bumpScale: 0.035,
    vertexColors: true,
    roughness: isNight ? 0.94 : 0.88,
    metalness: 0.02,
  });

  const terrainMesh = new THREE.Mesh(terrainGeo, groundMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.name = 'sculpted_terrain';
  terrainGroup.add(terrainMesh);

  return terrainGroup;
}

/**
 * Adds instanced swaying grass tufts & cheerful wildflowers across expanded 3x organic worlds.
 */
export function buildInstancedFoliage(options: {
  worldId: WorldId;
  season: SeasonType;
  grassHex: number;
  maxTufts: number;
}): THREE.Group {
  const { worldId, season, grassHex, maxTufts } = options;
  const group = new THREE.Group();

  if (
    worldId === 'family_city' ||
    worldId === 'construction_city' ||
    worldId === 'block_workshop' ||
    worldId === 'space' ||
    worldId === 'underwater' ||
    worldId === 'puzzles' ||
    maxTufts <= 0
  ) {
    return group;
  }

  // Build tapered 2-blade tuft geometry
  const bladeGeo = new THREE.ConeGeometry(0.065, 0.42, 4, 1);
  bladeGeo.translate(0, 0.21, 0);

  const grassColor = season === 'autumn' ? 0xd97706 : season === 'winter' ? 0xdbeafe : grassHex;
  const grassMat = createGrassBladeMaterial(grassColor);

  const grassInst = new THREE.InstancedMesh(bladeGeo, grassMat, maxTufts);
  grassInst.receiveShadow = false;
  grassInst.castShadow = false;

  let placed = 0;
  for (let i = 0; i < maxTufts * 2 && placed < maxTufts; i++) {
    const angle = ((i * 137.508) % 360) * (Math.PI / 180);
    const radius = 5.2 + ((i * 29.73) % 62.5);
    const gx = Math.cos(angle) * radius;
    const gz = Math.sin(angle) * radius;
    const gy = groundHeightAt(gx, gz, worldId);
    // Avoid putting grass submerged underwater in Dino Valley river
    if (worldId === 'dino_valley' && gy < -0.1) continue;

    _dummy.position.set(gx, gy - 0.03, gz);
    _dummy.rotation.set(
      ((i % 5) - 2) * 0.08,
      (i * 0.9) % (Math.PI * 2),
      ((i % 3) - 1) * 0.09,
    );
    const scaleY = 0.72 + (i % 7) * 0.11;
    _dummy.scale.set(0.9 + (i % 3) * 0.2, scaleY, 0.9);
    _dummy.updateMatrix();
    grassInst.setMatrixAt(placed, _dummy.matrix);
    placed++;
  }
  grassInst.count = placed;
  grassInst.instanceMatrix.needsUpdate = true;
  grassInst.computeBoundingSphere();
  group.add(grassInst);

  // Add instanced cheerful wildflowers (petals) in spring/summer/magic worlds
  const flowerCap = Math.min(110, Math.floor(maxTufts / 3));
  if (flowerCap > 0 && season !== 'winter') {
    const petalGeo = new THREE.DodecahedronGeometry(0.11, 0);
    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.04,
    });
    const flowerInst = new THREE.InstancedMesh(petalGeo, petalMat, flowerCap);
    const palette = [0xf472b6, 0xfacc15, 0x38bdf8, 0xfb7185, 0xc084fc];
    let fPlaced = 0;
    for (let i = 0; i < flowerCap * 2 && fPlaced < flowerCap; i++) {
      const ang = ((i * 73.1) % 360) * (Math.PI / 180);
      const rad = 6.0 + ((i * 19.4) % 48.0);
      const fx = Math.cos(ang) * rad;
      const fz = Math.sin(ang) * rad;
      const fy = groundHeightAt(fx, fz, worldId);
      if (worldId === 'dino_valley' && fy < -0.08) continue;

      _dummy.position.set(fx, fy + 0.14, fz);
      _dummy.rotation.set(0, i * 0.4, 0);
      const sc = 0.75 + (i % 4) * 0.18;
      _dummy.scale.set(sc, sc * 0.65, sc);
      _dummy.updateMatrix();
      flowerInst.setMatrixAt(fPlaced, _dummy.matrix);
      _tmpColor.setHex(palette[i % palette.length]);
      flowerInst.setColorAt(fPlaced, _tmpColor);
      fPlaced++;
    }
    flowerInst.count = fPlaced;
    flowerInst.instanceMatrix.needsUpdate = true;
    if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
    flowerInst.computeBoundingSphere();
    group.add(flowerInst);
  }

  return group;
}
