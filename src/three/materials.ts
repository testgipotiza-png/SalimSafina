import * as THREE from 'three';
import {
  createAnimalCoatTexture,
  createArmorHexTexture,
  createAsphaltRoadTexture,
  createBarkBumpTexture,
  createBarkTexture,
  createBrickBumpTexture,
  createBrickRoughnessTexture,
  createBrickStuccoTexture,
  createBrushedMetalBumpTexture,
  createBrushedMetalRoughnessTexture,
  createBrushedMetalTexture,
  createCanopyLeafTexture,
  createCeramicTexture,
  createClayRoofTileTexture,
  createDinoScaleBumpTexture,
  createDinoScaleRoughnessTexture,
  createDinoScaleTexture,
  createFabricWeaveTexture,
  createLeatherTexture,
  createMasonryBrickTexture,
  createStoneBumpTexture,
  createStoneRoughnessTexture,
  createStoneTexture,
  createWaterBumpTexture,
  createWoodPlankBumpTexture,
  createWoodPlankTexture,
  createWoodRoughnessTexture,
} from './proceduralTextures';
import type { BlockMaterialKind } from '../types/game';

export interface AnimatedWaterUniforms {
  uTime: { value: number };
  uRipplePos: { value: THREE.Vector2 };
  uRippleAge: { value: number };
}

const activeWaterUniforms = new Set<AnimatedWaterUniforms>();
const activeGrassUniforms = new Set<{ uTime: { value: number } }>();
const pbrMaterialCache = new Map<string, THREE.Material>();

export function updateShaderUniforms(elapsedSec: number, rippleAgeDelta: number) {
  for (const u of activeWaterUniforms) {
    u.uTime.value = elapsedSec;
    if (u.uRippleAge.value < 5.0) {
      u.uRippleAge.value += rippleAgeDelta;
    }
  }
  for (const g of activeGrassUniforms) {
    g.uTime.value = elapsedSec;
  }
}

export function triggerWaterRipple(worldX: number, worldZ: number) {
  for (const u of activeWaterUniforms) {
    u.uRipplePos.value.set(worldX, worldZ);
    u.uRippleAge.value = 0.01;
  }
}

export function clearShaderUniformRefs() {
  activeWaterUniforms.clear();
  activeGrassUniforms.clear();
}

export function disposePbrMaterialCache() {
  pbrMaterialCache.forEach((mat) => {
    mat.dispose();
  });
  pbrMaterialCache.clear();
}

export function createAnimatedWaterMaterial(options?: {
  color?: number;
  emissive?: number;
  opacity?: number;
}): THREE.MeshPhysicalMaterial {
  const uniforms: AnimatedWaterUniforms = {
    uTime: { value: 0 },
    uRipplePos: { value: new THREE.Vector2(0, 0) },
    uRippleAge: { value: 9.0 },
  };
  activeWaterUniforms.add(uniforms);

  const waterBump = createWaterBumpTexture();
  const mat = new THREE.MeshPhysicalMaterial({
    color: options?.color ?? 0x22d3ee,
    emissive: options?.emissive ?? 0x0891b2,
    emissiveIntensity: 0.14,
    roughness: 0.09,
    metalness: 0.06,
    clearcoat: 0.92,
    clearcoatRoughness: 0.06,
    bumpMap: waterBump,
    bumpScale: 0.04,
    transparent: true,
    opacity: options?.opacity ?? 0.84,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uRipplePos = uniforms.uRipplePos;
    shader.uniforms.uRippleAge = uniforms.uRippleAge;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform vec2 uRipplePos;
        uniform float uRippleAge;
        varying vec3 vWaterWorldPos;
        varying float vWaveCrest;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 wPos = modelMatrix * vec4(transformed, 1.0);
        float wave = sin(wPos.x * 1.15 + uTime * 2.1) * 0.035 + cos(wPos.z * 1.35 - uTime * 1.7) * 0.03;
        float distR = distance(wPos.xz, uRipplePos);
        float rippleEnvelope = exp(-distR * 0.42) * exp(-uRippleAge * 1.35) * step(uRippleAge, 4.0);
        float rippleWave = sin(distR * 4.2 - uRippleAge * 11.0) * 0.11 * rippleEnvelope;
        transformed.z += wave + rippleWave;
        vWaveCrest = wave * 8.0 + rippleWave * 6.0;
        vWaterWorldPos = wPos.xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform vec2 uRipplePos;
        uniform float uRippleAge;
        varying vec3 vWaterWorldPos;
        varying float vWaveCrest;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float shimmer = smoothstep(0.18, 0.55, sin(vWaterWorldPos.x * 2.1 + uTime * 2.3) * cos(vWaterWorldPos.z * 2.4 - uTime * 1.9));
        float rDist = distance(vWaterWorldPos.xz, uRipplePos);
        float ring = smoothstep(0.45, 0.0, abs(rDist - uRippleAge * 3.6)) * exp(-uRippleAge * 1.2) * step(uRippleAge, 4.0);
        totalEmissiveRadiance += vec3(0.42, 0.85, 0.96) * (shimmer * 0.12 + max(vWaveCrest, 0.0) * 0.2 + ring * 0.55);`,
      );
  };
  mat.customProgramCacheKey = () => 'salim_safina_animated_water_v1';
  return mat;
}

export function createGrassBladeMaterial(colorHex: number): THREE.MeshStandardMaterial {
  const u = { uTime: { value: 0 } };
  activeGrassUniforms.add(u);

  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.72,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = u.uTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float tipMask = clamp(position.y / 0.42, 0.0, 1.0);
        float instSeed = instanceMatrix[3][0] * 0.7 + instanceMatrix[3][2] * 1.1;
        transformed.x += sin(uTime * 2.2 + instSeed) * 0.075 * tipMask * tipMask;
        transformed.z += cos(uTime * 1.8 + instSeed * 0.8) * 0.045 * tipMask * tipMask;`,
      );
  };
  mat.customProgramCacheKey = () => `grass_sway_${colorHex}`;
  return mat;
}

export function createClearcoatMaterial(color: number, metalness = 0.25, roughness = 0.18) {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness,
    roughness,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
}

export function createHexArmorMaterial(baseColorHex: string, accentColorHex: string) {
  const map = createArmorHexTexture(baseColorHex, accentColorHex);
  return new THREE.MeshPhysicalMaterial({
    map,
    metalness: 0.36,
    roughness: 0.22,
    clearcoat: 0.88,
    clearcoatRoughness: 0.12,
  });
}

export function createSheenFabricMaterial(color: number, sheenColor = 0xffffff) {
  const hex = `#${new THREE.Color(color).getHexString()}`;
  return new THREE.MeshPhysicalMaterial({
    map: createFabricWeaveTexture(hex),
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.04,
    sheen: 0.75,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color(sheenColor),
  });
}

export function createBrushedMetalMaterial(colorHex = '#CBD5E1', roughness = 0.42) {
  return new THREE.MeshPhysicalMaterial({
    map: createBrushedMetalTexture(colorHex),
    bumpMap: createBrushedMetalBumpTexture(),
    bumpScale: 0.012,
    roughnessMap: createBrushedMetalRoughnessTexture(),
    color: 0xffffff,
    metalness: 0.78,
    roughness,
    clearcoat: 0.38,
    clearcoatRoughness: 0.2,
  });
}

export function createCeramicMaterial(colorHex = '#F8FAFC') {
  return new THREE.MeshPhysicalMaterial({
    map: createCeramicTexture(colorHex),
    color: 0xffffff,
    roughness: 0.16,
    metalness: 0.04,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
  });
}

export function createLeatherMaterial(colorHex = '#7C4824') {
  return new THREE.MeshStandardMaterial({
    map: createLeatherTexture(colorHex),
    color: 0xffffff,
    roughness: 0.64,
    metalness: 0.06,
  });
}

export function createAsphaltMaterial() {
  return new THREE.MeshStandardMaterial({
    map: createAsphaltRoadTexture(),
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.04,
  });
}

export function createRoofTileMaterial(colorHex = '#EF4444') {
  return new THREE.MeshPhysicalMaterial({
    map: createClayRoofTileTexture(colorHex),
    color: 0xffffff,
    roughness: 0.48,
    metalness: 0.06,
    clearcoat: 0.35,
  });
}

export function createAnimalCoatMaterial(
  pattern: 'spots' | 'stripes' | 'fur',
  baseHex: string,
  accentHex: string,
) {
  return new THREE.MeshStandardMaterial({
    map: createAnimalCoatTexture(pattern, baseHex, accentHex),
    color: 0xffffff,
    roughness: 0.74,
    metalness: 0.02,
  });
}

export function createDinoSkinMaterial(baseHex = '#4D6B4A', accentHex = '#2F432D') {
  return new THREE.MeshPhysicalMaterial({
    map: createDinoScaleTexture(baseHex, accentHex),
    bumpMap: createDinoScaleBumpTexture(2),
    bumpScale: 0.036,
    roughnessMap: createDinoScaleRoughnessTexture(2),
    color: 0xffffff,
    roughness: 0.76,
    metalness: 0.03,
    clearcoat: 0.12,
    clearcoatRoughness: 0.52,
  });
}

export function createFoliageCanopyMaterial(colorHex = '#22C55E') {
  return new THREE.MeshStandardMaterial({
    map: createCanopyLeafTexture(colorHex),
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.02,
  });
}

export function createWoodBarkMaterial(colorHex = '#8B5A3C', ridgeHex = '#5C3A21') {
  return new THREE.MeshStandardMaterial({
    map: createBarkTexture(colorHex, ridgeHex),
    bumpMap: createBarkBumpTexture(),
    bumpScale: 0.035,
    roughnessMap: createWoodRoughnessTexture(),
    roughness: 0.9,
    metalness: 0.02,
  });
}

export function createStoneRockMaterial(baseHex = '#94A3B8', accentHex = '#64748B') {
  return new THREE.MeshStandardMaterial({
    map: createStoneTexture(baseHex, accentHex, 2),
    bumpMap: createStoneBumpTexture(2),
    bumpScale: 0.05,
    roughnessMap: createStoneRoughnessTexture(2),
    roughness: 0.88,
    metalness: 0.04,
  });
}

export function createStuccoBuildingMaterial(colorHex: string) {
  return new THREE.MeshStandardMaterial({
    map: createBrickStuccoTexture(colorHex),
    bumpMap: createStoneBumpTexture(2),
    bumpScale: 0.014,
    roughness: 0.62,
    metalness: 0.04,
  });
}

export function createBlockPbrMaterial(
  colorHex: string,
  materialKind: BlockMaterialKind = 'plastic',
  isNightMode = false,
  isGlowing = false,
): THREE.Material {
  const key = `${colorHex}_${materialKind}_${isNightMode ? 1 : 0}_${isGlowing ? 1 : 0}`;
  const cached = pbrMaterialCache.get(key);
  if (cached) return cached;

  const col = new THREE.Color(colorHex).getHex();
  let mat: THREE.Material;
  if (materialKind === 'brick') {
    mat = new THREE.MeshStandardMaterial({
      map: createMasonryBrickTexture(colorHex),
      bumpMap: createBrickBumpTexture(),
      bumpScale: 0.035,
      roughnessMap: createBrickRoughnessTexture(),
      roughness: 0.82,
      metalness: 0.04,
    });
  } else if (materialKind === 'wood') {
    mat = new THREE.MeshStandardMaterial({
      map: createWoodPlankTexture(colorHex),
      bumpMap: createWoodPlankBumpTexture(),
      bumpScale: 0.028,
      roughnessMap: createWoodRoughnessTexture(),
      roughness: 0.84,
      metalness: 0.02,
    });
  } else if (materialKind === 'stone') {
    mat = new THREE.MeshStandardMaterial({
      map: createStoneTexture(colorHex, '#475569', 1),
      bumpMap: createStoneBumpTexture(1),
      bumpScale: 0.045,
      roughnessMap: createStoneRoughnessTexture(1),
      roughness: 0.86,
      metalness: 0.06,
    });
  } else if (materialKind === 'gold') {
    mat = new THREE.MeshPhysicalMaterial({
      color: col,
      bumpMap: createBrushedMetalBumpTexture(),
      bumpScale: 0.01,
      roughnessMap: createBrushedMetalRoughnessTexture(),
      metalness: 0.82,
      roughness: 0.24,
      clearcoat: 0.9,
      emissive: isGlowing ? col : 0x000000,
      emissiveIntensity: isGlowing ? (isNightMode ? 1.45 : 0.45) : 0,
    });
  } else if (materialKind === 'glass') {
    mat = new THREE.MeshPhysicalMaterial({
      color: col,
      roughness: 0.1,
      metalness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: isGlowing ? 0.92 : 0.68,
      emissive: isGlowing ? 0xfef08a : col,
      emissiveIntensity: isGlowing ? (isNightMode ? 1.4 : 0.48) : 0.1,
    });
  } else if (materialKind === 'grass') {
    mat = new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.78,
      metalness: 0.02,
    });
  } else {
    mat = createClearcoatMaterial(col, 0.08, 0.22);
  }

  mat.userData.sharedCached = true;
  pbrMaterialCache.set(key, mat);
  return mat;
}
