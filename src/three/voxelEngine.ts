import {
  getVoxelMeta,
  isVoxelSolid,
  isVoxelTransparent,
  isVoxelWater,
} from '../data/voxelCatalog';
import { VoxelDeltaChange, VoxelTypeId } from '../types/game';

export const CHUNK_SIZE = 16;
export const CHUNK_HEIGHT = 64;
export const WORLD_Y_OFFSET = -16; // wy=15 spans worldY [-1..0], so top of starter plaza sits cleanly at y=0
export const STARTER_SURFACE_WY = 15;
export const WATER_LEVEL_WY = 15;
export const MAX_VOXEL_HISTORY = 40;

export const ATLAS_COLS = 8;
export const ATLAS_ROWS = 8;

export type VoxelBiomeId =
  | 'plaza'
  | 'meadow'
  | 'forest'
  | 'desert_lake'
  | 'mountains'
  | 'magic_grove';

export function voxelKey(wx: number, wy: number, wz: number): string {
  return `${wx},${wy},${wz}`;
}

export function chunkKey(cx: number, cz: number): string {
  return `${cx},${cz}`;
}

export function worldToChunkCoord(v: number): number {
  return Math.floor(v / CHUNK_SIZE);
}

export function worldToLocalCoord(v: number): number {
  return ((v % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
}

export function voxelWyToWorldMinY(wy: number): number {
  return wy + WORLD_Y_OFFSET;
}

export function worldYToVoxelWy(worldY: number): number {
  return Math.floor(worldY - WORLD_Y_OFFSET);
}

function hash2D(x: number, z: number, seed: number): number {
  const n = Math.sin(x * 127.1 + z * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function hash3D(x: number, y: number, z: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 269.5 + z * 419.2 + seed * 53.3) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise2D(x: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2D(ix, iz, seed);
  const b = hash2D(ix + 1, iz, seed);
  const c = hash2D(ix, iz + 1, seed);
  const d = hash2D(ix + 1, iz + 1, seed);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function smoothNoise3D(x: number, y: number, z: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const c000 = hash3D(ix, iy, iz, seed);
  const c100 = hash3D(ix + 1, iy, iz, seed);
  const c010 = hash3D(ix, iy + 1, iz, seed);
  const c110 = hash3D(ix + 1, iy + 1, iz, seed);
  const c001 = hash3D(ix, iy, iz + 1, seed);
  const c101 = hash3D(ix + 1, iy, iz + 1, seed);
  const c011 = hash3D(ix, iy + 1, iz + 1, seed);
  const c111 = hash3D(ix + 1, iy + 1, iz + 1, seed);

  const x00 = c000 + (c100 - c000) * ux;
  const x10 = c010 + (c110 - c010) * ux;
  const x01 = c001 + (c101 - c001) * ux;
  const x11 = c011 + (c111 - c011) * ux;

  const y0 = x00 + (x10 - x00) * uy;
  const y1 = x01 + (x11 - x01) * uy;
  return y0 + (y1 - y0) * uz;
}

function fbm2D(x: number, z: number, seed: number, baseFreq = 0.042): number {
  let value = 0;
  let amp = 0.56;
  let freq = baseFreq;
  for (let i = 0; i < 3; i++) {
    value += amp * smoothNoise2D(x * freq, z * freq, seed + i * 29);
    freq *= 2.04;
    amp *= 0.45;
  }
  return value;
}

export function getBiomeAt(wx: number, wz: number, seed: number): VoxelBiomeId {
  const distFromCenter = Math.hypot(wx, wz);
  if (distFromCenter <= 8.5) return 'plaza';

  const elev = fbm2D(wx, wz, seed, 0.028);
  const moist = fbm2D(wx + 240, wz - 170, seed + 401, 0.025);

  if (elev > 0.67) return 'mountains';
  if (elev < 0.34) return 'desert_lake';
  if (moist > 0.67) return 'magic_grove';
  if (moist > 0.49) return 'forest';
  return 'meadow';
}

export function getProceduralSurfaceWy(wx: number, wz: number, seed: number): number {
  const distFromCenter = Math.hypot(wx, wz);
  if (distFromCenter <= 7.5) {
    return STARTER_SURFACE_WY;
  }

  const elev = fbm2D(wx, wz, seed, 0.028);
  const detail = fbm2D(wx, wz, seed + 137, 0.065);
  let targetWy: number;

  if (elev > 0.67) {
    // Tall scenic hills and snowy peaks up to wy=36
    const mountainRatio = Math.min(1, (elev - 0.67) / 0.28);
    targetWy = Math.round(19 + mountainRatio * 17 + detail * 4);
  } else if (elev < 0.34) {
    // Sandy shores, lakes, and river basins (water level at wy=15)
    const basinRatio = Math.min(1, (0.34 - elev) / 0.24);
    targetWy = Math.round(15 - basinRatio * 5 + (detail - 0.5) * 1.5);
  } else {
    // Rolling meadow, forest, or magic grove terrain
    targetWy = Math.round(14.5 + elev * 7.5 + (detail - 0.5) * 2.5);
  }

  const blend = Math.min(1, Math.max(0, (distFromCenter - 7.5) / 8));
  return Math.max(8, Math.min(44, Math.round(STARTER_SURFACE_WY * (1 - blend) + targetWy * blend)));
}

function hasProceduralTreeAt(
  wx: number,
  wz: number,
  seed: number,
): { trunkWy: number; height: number; isMagic: boolean } | null {
  const dist = Math.hypot(wx, wz);
  if (dist < 10.5) return null;

  const cellX = Math.floor(wx / 6);
  const cellZ = Math.floor(wz / 6);
  const h = hash2D(cellX, cellZ, seed + 511);
  const biome = getBiomeAt(cellX * 6 + 3, cellZ * 6 + 3, seed);
  const threshold = biome === 'forest' ? 0.36 : biome === 'magic_grove' ? 0.45 : biome === 'meadow' ? 0.66 : 0.92;
  if (h < threshold) return null;

  const treeX = cellX * 6 + 1 + Math.floor(hash2D(cellX, cellZ, seed + 71) * 4);
  const treeZ = cellZ * 6 + 1 + Math.floor(hash2D(cellX, cellZ, seed + 97) * 4);
  if (treeX !== wx || treeZ !== wz) return null;

  const surf = getProceduralSurfaceWy(treeX, treeZ, seed);
  if (surf < WATER_LEVEL_WY || surf > 26) return null;

  return {
    trunkWy: surf + 1,
    height: 3 + (Math.floor(h * 10) % 3),
    isMagic: biome === 'magic_grove',
  };
}

export function getProceduralVoxel(wx: number, wy: number, wz: number, seed: number): VoxelTypeId {
  if (wy < 0 || wy >= CHUNK_HEIGHT) return 0;
  if (wy === 0) return 3; // Bedrock stone

  // Starter plaza props (easy to find right near spawn): workbench, furnace, and magic portal block!
  if (wy === STARTER_SURFACE_WY + 1) {
    if (wx === 4 && wz === 3) return 35; // workbench_block
    if (wx === 5 && wz === 3) return 36; // furnace_block
    if (wx === -4 && wz === -4) return 34; // portal_block
  }

  const distFromCenter = Math.hypot(wx, wz);
  const biome = getBiomeAt(wx, wz, seed);
  const surfaceWy = getProceduralSurfaceWy(wx, wz, seed);

  // Underground & surface terrain
  if (wy <= surfaceWy) {
    // Starter cobblestone plaza tile accents right near spawn
    if (
      wy === STARTER_SURFACE_WY &&
      Math.abs(wx) <= 2 &&
      wz >= 0 &&
      wz <= 4 &&
      (wx + wz) % 2 === 0
    ) {
      return 18; // cobblestone
    }

    // 3D Underground caves (kept away from starter plaza center so spawn never collapses)
    if (distFromCenter > 9.5 && wy >= 2 && wy <= Math.min(13, surfaceWy - 3)) {
      const cave = smoothNoise3D(wx * 0.11, wy * 0.16, wz * 0.11, seed + 909);
      if (cave > 0.72) {
        return 0;
      }
    }

    if (wy === surfaceWy) {
      if (surfaceWy < WATER_LEVEL_WY) return 9; // sand riverbed
      if (surfaceWy === WATER_LEVEL_WY && getProceduralSurfaceWy(wx + 1, wz, seed) < WATER_LEVEL_WY) {
        return 9; // sandy beach edge
      }
      if (biome === 'desert_lake' && surfaceWy <= WATER_LEVEL_WY + 2) return 9;
      if (surfaceWy >= 28) return 14; // snowy mountain peak
      if (surfaceWy >= 24) return 3; // rocky alpine ridge
      return 1; // sunlit grass top
    }

    // Clay near lakes/rivers
    if (surfaceWy < WATER_LEVEL_WY && wy >= surfaceWy - 2) {
      return 21; // clay
    }

    if (wy >= surfaceWy - 2 && surfaceWy >= WATER_LEVEL_WY && surfaceWy < 24) {
      return 2; // dirt layer
    }

    // Rich mineral and ore layers underground
    const oreNoise = hash3D(wx * 2, wy * 3, wz * 2, seed + 303);
    if (wy <= 4 && oreNoise > 0.962) return 24; // diamond_ore
    if (wy <= 6 && oreNoise > 0.94) return 17; // crystal
    if (wy <= 9 && oreNoise > 0.915) return 12; // gold
    if (wy <= 12 && oreNoise > 0.875) return 23; // iron_ore
    if (wy <= 14 && oreNoise > 0.83) return 22; // coal_ore

    return 3; // stone
  }

  // Lakes, rivers & water basins
  if (wy <= WATER_LEVEL_WY && surfaceWy < WATER_LEVEL_WY) {
    return 10; // water
  }

  // Wildflowers, sugarberry blossoms & magic crystal spires on surface
  if (wy === surfaceWy + 1 && surfaceWy >= WATER_LEVEL_WY && surfaceWy < 24 && distFromCenter > 8) {
    const deco = hash2D(wx, wz, seed + 888);
    if (biome === 'magic_grove' && deco > 0.945) {
      return deco > 0.982 ? 17 : 20;
    }
    if (deco > 0.966) {
      return 20; // flower_block
    }
  }

  // Procedural oak & magic grove trees (3x3 neighborhood check)
  if (wy >= WATER_LEVEL_WY + 1 && wy <= 34) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const tree = hasProceduralTreeAt(wx + dx, wz + dz, seed);
        if (!tree) continue;
        const trunkTop = tree.trunkWy + tree.height - 1;
        if (dx === 0 && dz === 0 && wy >= tree.trunkWy && wy <= trunkTop) {
          return 4; // oak_log
        }
        const dy = wy - trunkTop;
        if (dy >= 0 && dy <= 2) {
          const maxR = dy === 2 ? 1 : 2;
          if (
            Math.abs(dx) <= maxR &&
            Math.abs(dz) <= maxR &&
            !(dy === 2 && Math.abs(dx) === 1 && Math.abs(dz) === 1)
          ) {
            if (tree.isMagic && dy === 2 && dx === 0 && dz === 0) {
              return 15; // pastel pink blossom crown tip
            }
            return 5; // oak_leaves
          }
        }
      }
    }
  }

  return 0;
}

export interface ChunkGeometryData {
  cx: number;
  cz: number;
  opaque: ChunkMeshBuffers;
  translucent: ChunkMeshBuffers;
}

export interface ChunkMeshBuffers {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  colors: Float32Array;
  indices: Uint32Array;
  vertexCount: number;
  indexCount: number;
}

interface FaceDef {
  dir: [number, number, number];
  corners: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ];
  shade: number;
  role: 'top' | 'side' | 'bottom';
}

const VOXEL_FACES: FaceDef[] = [
  // +Y Top
  {
    dir: [0, 1, 0],
    corners: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
    shade: 1.0,
    role: 'top',
  },
  // -Y Bottom
  {
    dir: [0, -1, 0],
    corners: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
    shade: 0.66,
    role: 'bottom',
  },
  // +X East
  {
    dir: [1, 0, 0],
    corners: [
      [1, 0, 1],
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
    ],
    shade: 0.88,
    role: 'side',
  },
  // -X West
  {
    dir: [-1, 0, 0],
    corners: [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
    shade: 0.84,
    role: 'side',
  },
  // +Z South
  {
    dir: [0, 0, 1],
    corners: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
    shade: 0.92,
    role: 'side',
  },
  // -Z North
  {
    dir: [0, 0, -1],
    corners: [
      [1, 0, 0],
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
    shade: 0.8,
    role: 'side',
  },
];

export class VoxelWorldEngine {
  public seed: number;
  public deltas: Record<string, VoxelTypeId>;
  public undoStack: VoxelDeltaChange[][] = [];
  public redoStack: VoxelDeltaChange[][] = [];
  public openDoors = new Set<string>();
  private chunkCache = new Map<string, Uint8Array>();

  constructor(seed = 2026, initialDeltas: Record<string, VoxelTypeId> = {}) {
    this.seed = seed;
    this.deltas = { ...initialDeltas };
  }

  public reset(seed: number, deltas: Record<string, VoxelTypeId> = {}) {
    this.seed = seed;
    this.deltas = { ...deltas };
    this.undoStack = [];
    this.redoStack = [];
    this.openDoors.clear();
    this.chunkCache.clear();
  }

  public isDoorOpen(wx: number, wy: number, wz: number): boolean {
    return this.openDoors.has(voxelKey(wx, wy, wz));
  }

  public toggleDoor(wx: number, wy: number, wz: number): { opened: boolean; dirtyChunks: string[] } {
    const key = voxelKey(wx, wy, wz);
    const wasOpen = this.openDoors.has(key);
    if (wasOpen) {
      this.openDoors.delete(key);
    } else {
      this.openDoors.add(key);
    }
    const cx = worldToChunkCoord(wx);
    const cz = worldToChunkCoord(wz);
    return {
      opened: !wasOpen,
      dirtyChunks: [chunkKey(cx, cz)],
    };
  }

  private getOrBuildChunkArray(cx: number, cz: number): Uint8Array {
    const key = chunkKey(cx, cz);
    const cached = this.chunkCache.get(key);
    if (cached) return cached;

    const arr = new Uint8Array(CHUNK_SIZE * CHUNK_HEIGHT * CHUNK_SIZE);
    const baseWx = cx * CHUNK_SIZE;
    const baseWz = cz * CHUNK_SIZE;

    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wz = baseWz + lz;
      for (let lx = 0; lx < CHUNK_SIZE; lx++) {
        const wx = baseWx + lx;
        for (let wy = 0; wy < CHUNK_HEIGHT; wy++) {
          const id = getProceduralVoxel(wx, wy, wz, this.seed);
          if (id !== 0) {
            arr[(wy * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = id;
          }
        }
      }
    }

    // Overlay player deltas belonging to this chunk
    for (const [dKey, val] of Object.entries(this.deltas)) {
      const parts = dKey.split(',');
      if (parts.length !== 3) continue;
      const wx = Number(parts[0]);
      const wy = Number(parts[1]);
      const wz = Number(parts[2]);
      if (wy < 0 || wy >= CHUNK_HEIGHT) continue;
      if (worldToChunkCoord(wx) !== cx || worldToChunkCoord(wz) !== cz) continue;
      const lx = worldToLocalCoord(wx);
      const lz = worldToLocalCoord(wz);
      arr[(wy * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = val;
    }

    this.chunkCache.set(key, arr);
    return arr;
  }

  public getVoxel(wx: number, wy: number, wz: number): VoxelTypeId {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return 0;
    const cx = worldToChunkCoord(wx);
    const cz = worldToChunkCoord(wz);
    const arr = this.getOrBuildChunkArray(cx, cz);
    const lx = worldToLocalCoord(wx);
    const lz = worldToLocalCoord(wz);
    return arr[(wy * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] as VoxelTypeId;
  }

  public applyEditBatch(
    edits: Array<{ x: number; y: number; z: number; next: VoxelTypeId }>,
    recordHistory = true,
  ): { applied: VoxelDeltaChange[]; dirtyChunks: string[] } {
    const applied: VoxelDeltaChange[] = [];
    const dirtySet = new Set<string>();

    for (const e of edits) {
      if (e.y < 1 || e.y >= CHUNK_HEIGHT) continue; // wy=0 bedrock stays indestructible so player never falls into void!
      const prev = this.getVoxel(e.x, e.y, e.z);
      if (prev === e.next) continue;

      const cx = worldToChunkCoord(e.x);
      const cz = worldToChunkCoord(e.z);
      const lx = worldToLocalCoord(e.x);
      const lz = worldToLocalCoord(e.z);

      const arr = this.getOrBuildChunkArray(cx, cz);
      arr[(e.y * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] = e.next;

      const k = voxelKey(e.x, e.y, e.z);
      const proc = getProceduralVoxel(e.x, e.y, e.z, this.seed);
      if (e.next === proc) {
        delete this.deltas[k];
      } else {
        this.deltas[k] = e.next;
      }

      applied.push({ x: e.x, y: e.y, z: e.z, prev, next: e.next });
      dirtySet.add(chunkKey(cx, cz));
      if (lx === 0) dirtySet.add(chunkKey(cx - 1, cz));
      if (lx === CHUNK_SIZE - 1) dirtySet.add(chunkKey(cx + 1, cz));
      if (lz === 0) dirtySet.add(chunkKey(cx, cz - 1));
      if (lz === CHUNK_SIZE - 1) dirtySet.add(chunkKey(cx, cz + 1));
    }

    if (recordHistory && applied.length > 0) {
      this.undoStack.push(applied);
      if (this.undoStack.length > MAX_VOXEL_HISTORY) {
        this.undoStack.shift();
      }
      this.redoStack = [];
    }

    return { applied, dirtyChunks: Array.from(dirtySet) };
  }

  public undo(): { reverted: VoxelDeltaChange[]; dirtyChunks: string[] } {
    const batch = this.undoStack.pop();
    if (!batch || batch.length === 0) return { reverted: [], dirtyChunks: [] };

    const reverseEdits = batch.map((c) => ({ x: c.x, y: c.y, z: c.z, next: c.prev }));
    const res = this.applyEditBatch(reverseEdits, false);
    this.redoStack.push(batch);
    return { reverted: batch, dirtyChunks: res.dirtyChunks };
  }

  public redo(): { reapplied: VoxelDeltaChange[]; dirtyChunks: string[] } {
    const batch = this.redoStack.pop();
    if (!batch || batch.length === 0) return { reapplied: [], dirtyChunks: [] };

    const forwardEdits = batch.map((c) => ({ x: c.x, y: c.y, z: c.z, next: c.next }));
    const res = this.applyEditBatch(forwardEdits, false);
    this.undoStack.push(batch);
    return { reapplied: batch, dirtyChunks: res.dirtyChunks };
  }

  public canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  public canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  /**
   * Returns world Y standing height at (worldX, worldZ) respecting current foot height
   * so heroes can walk under roofs/bridges or step onto blocks cleanly!
   */
  public getSupportSurfaceY(worldX: number, worldZ: number, currentFootWorldY: number): number {
    const wx = Math.floor(worldX);
    const wz = Math.floor(worldZ);
    const maxStepUpWy = Math.min(CHUNK_HEIGHT - 1, worldYToVoxelWy(currentFootWorldY + 1.15));

    for (let wy = maxStepUpWy; wy >= 0; wy--) {
      const id = this.getVoxel(wx, wy, wz);
      if (isVoxelSolid(id)) {
        return voxelWyToWorldMinY(wy) + 1;
      }
    }
    return 0;
  }

  public isPointInsideSolid(worldX: number, worldY: number, worldZ: number): boolean {
    const wx = Math.floor(worldX);
    const wy = worldYToVoxelWy(worldY);
    const wz = Math.floor(worldZ);
    const id = this.getVoxel(wx, wy, wz);
    if (id === 29 && this.openDoors.has(voxelKey(wx, wy, wz))) {
      return false;
    }
    return isVoxelSolid(id);
  }

  public isCylinderBlocked(
    worldX: number,
    footWorldY: number,
    worldZ: number,
    radius = 0.34,
    height = 1.65,
  ): boolean {
    const sampleY1 = footWorldY + 0.55;
    const sampleY2 = footWorldY + Math.min(height - 0.1, 1.35);
    const offsets = [
      [radius, 0],
      [-radius, 0],
      [0, radius],
      [0, -radius],
    ];
    for (const [ox, oz] of offsets) {
      if (
        this.isPointInsideSolid(worldX + ox, sampleY1, worldZ + oz) ||
        this.isPointInsideSolid(worldX + ox, sampleY2, worldZ + oz)
      ) {
        return true;
      }
    }
    return false;
  }

  public buildChunkGeometryData(cx: number, cz: number): ChunkGeometryData {
    const arr = this.getOrBuildChunkArray(cx, cz);
    const baseWx = cx * CHUNK_SIZE;
    const baseWz = cz * CHUNK_SIZE;

    const opaquePos: number[] = [];
    const opaqueNorm: number[] = [];
    const opaqueUv: number[] = [];
    const opaqueCol: number[] = [];
    const opaqueIdx: number[] = [];

    const transPos: number[] = [];
    const transNorm: number[] = [];
    const transUv: number[] = [];
    const transCol: number[] = [];
    const transIdx: number[] = [];

    const inset = 0.012;

    for (let wy = 0; wy < CHUNK_HEIGHT; wy++) {
      const worldMinY = voxelWyToWorldMinY(wy);
      for (let lz = 0; lz < CHUNK_SIZE; lz++) {
        const wz = baseWz + lz;
        for (let lx = 0; lx < CHUNK_SIZE; lx++) {
          const id = arr[(wy * CHUNK_SIZE + lz) * CHUNK_SIZE + lx] as VoxelTypeId;
          if (id === 0) continue;
          const meta = getVoxelMeta(id);
          if (!meta) continue;

          const wx = baseWx + lx;
          if (id === 29 && this.openDoors.has(voxelKey(wx, wy, wz))) continue;
          const isTrans = Boolean(meta.isTransparent);

          const posArr = isTrans ? transPos : opaquePos;
          const normArr = isTrans ? transNorm : opaqueNorm;
          const uvArr = isTrans ? transUv : opaqueUv;
          const colArr = isTrans ? transCol : opaqueCol;
          const idxArr = isTrans ? transIdx : opaqueIdx;

          for (const face of VOXEL_FACES) {
            const nx = wx + face.dir[0];
            const ny = wy + face.dir[1];
            const nz = wz + face.dir[2];

            if (ny < 0) continue; // bottom of world bedrock never visible

            const neighborId =
              lx + face.dir[0] >= 0 &&
              lx + face.dir[0] < CHUNK_SIZE &&
              lz + face.dir[2] >= 0 &&
              lz + face.dir[2] < CHUNK_SIZE &&
              ny >= 0 &&
              ny < CHUNK_HEIGHT
                ? (arr[(ny * CHUNK_SIZE + (lz + face.dir[2])) * CHUNK_SIZE + (lx + face.dir[0])] as VoxelTypeId)
                : this.getVoxel(nx, ny, nz);

            // Face culling rules:
            // - Opaque voxel: hide face if neighbor is opaque
            // - Translucent voxel: hide face if neighbor is non-air (opaque or same translucent type)
            if (!isTrans) {
              if (neighborId !== 0 && !isVoxelTransparent(neighborId)) continue;
            } else {
              if (neighborId === id || (neighborId !== 0 && !isVoxelTransparent(neighborId))) continue;
            }

            const tileIdx =
              face.role === 'top' ? meta.tiles[0] : face.role === 'side' ? meta.tiles[1] : meta.tiles[2];
            const tileCol = tileIdx % ATLAS_COLS;
            const tileRow = Math.floor(tileIdx / ATLAS_COLS);
            const u0 = (tileCol + inset) / ATLAS_COLS;
            const u1 = (tileCol + 1 - inset) / ATLAS_COLS;
            const v1 = 1 - (tileRow + inset) / ATLAS_ROWS;
            const v0 = 1 - (tileRow + 1 - inset) / ATLAS_ROWS;

            const vStart = posArr.length / 3;
            const yTopTrim = isVoxelWater(id) && face.role === 'top' ? -0.14 : 0;

            for (let c = 0; c < 4; c++) {
              const corner = face.corners[c];
              const vx = wx + corner[0];
              const vy = worldMinY + corner[1] + (corner[1] === 1 ? yTopTrim : 0);
              const vz = wz + corner[2];
              posArr.push(vx, vy, vz);
              normArr.push(face.dir[0], face.dir[1], face.dir[2]);

              // Subtle vertex AO darkening for crisp corner depth
              let ao = face.shade;
              if (!isTrans && face.role === 'top') {
                const sx = corner[0] === 0 ? -1 : 1;
                const sz = corner[2] === 0 ? -1 : 1;
                const s1 = this.getVoxel(wx + sx, wy + 1, wz) !== 0 && !isVoxelTransparent(this.getVoxel(wx + sx, wy + 1, wz));
                const s2 = this.getVoxel(wx, wy + 1, wz + sz) !== 0 && !isVoxelTransparent(this.getVoxel(wx, wy + 1, wz + sz));
                const sc = this.getVoxel(wx + sx, wy + 1, wz + sz) !== 0 && !isVoxelTransparent(this.getVoxel(wx + sx, wy + 1, wz + sz));
                const occ = s1 && s2 ? 3 : Number(s1) + Number(s2) + Number(sc);
                ao *= 1 - occ * 0.085;
              }
              const glowBoost = meta.isGlowing ? 1.15 : 1.0;
              const shadeFinal = Math.min(1.15, ao * glowBoost);
              colArr.push(shadeFinal, shadeFinal, shadeFinal);
            }

            uvArr.push(u0, v0, u1, v0, u1, v1, u0, v1);
            idxArr.push(vStart, vStart + 1, vStart + 2, vStart, vStart + 2, vStart + 3);
          }
        }
      }
    }

    return {
      cx,
      cz,
      opaque: {
        positions: new Float32Array(opaquePos),
        normals: new Float32Array(opaqueNorm),
        uvs: new Float32Array(opaqueUv),
        colors: new Float32Array(opaqueCol),
        indices: new Uint32Array(opaqueIdx),
        vertexCount: opaquePos.length / 3,
        indexCount: opaqueIdx.length,
      },
      translucent: {
        positions: new Float32Array(transPos),
        normals: new Float32Array(transNorm),
        uvs: new Float32Array(transUv),
        colors: new Float32Array(transCol),
        indices: new Uint32Array(transIdx),
        vertexCount: transPos.length / 3,
        indexCount: transIdx.length,
      },
    };
  }
}

export function resolveVoxelHitCoordinates(
  hitPoint: { x: number; y: number; z: number },
  faceNormal: { x: number; y: number; z: number },
): {
  breakCoord: { x: number; y: number; z: number };
  placeCoord: { x: number; y: number; z: number };
} {
  const bx = Math.floor(hitPoint.x - faceNormal.x * 0.5);
  const by = worldYToVoxelWy(hitPoint.y - faceNormal.y * 0.5);
  const bz = Math.floor(hitPoint.z - faceNormal.z * 0.5);

  const px = Math.floor(hitPoint.x + faceNormal.x * 0.5);
  const py = worldYToVoxelWy(hitPoint.y + faceNormal.y * 0.5);
  const pz = Math.floor(hitPoint.z + faceNormal.z * 0.5);

  return {
    breakCoord: { x: bx, y: by, z: bz },
    placeCoord: { x: px, y: py, z: pz },
  };
}
