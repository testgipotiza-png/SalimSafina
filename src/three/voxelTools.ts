import { BlockStampMode, VoxelPatternBlock, VoxelTypeId } from '../types/game';
import { CHUNK_HEIGHT, VoxelWorldEngine } from './voxelEngine';

export interface VoxelCoord {
  x: number;
  y: number;
  z: number;
}

export interface VoxelEditItem {
  x: number;
  y: number;
  z: number;
  next: VoxelTypeId;
}

function clampY(y: number): number | null {
  if (y < 1 || y >= CHUNK_HEIGHT) return null;
  return y;
}

export function computeStampCoords(
  gx: number,
  gy: number,
  gz: number,
  stamp: BlockStampMode,
  facingYaw = 0,
): VoxelCoord[] {
  const results: VoxelCoord[] = [];
  const pushValid = (x: number, y: number, z: number) => {
    const cy = clampY(y);
    if (cy !== null) results.push({ x, y: cy, z });
  };

  // Horizontal tangent perpendicular to view direction
  const runAlongZ = Math.abs(Math.sin(facingYaw)) > Math.abs(Math.cos(facingYaw));
  const tx = runAlongZ ? 0 : 1;
  const tz = runAlongZ ? 1 : 0;

  if (stamp === 'wall3x1') {
    for (let d = -1; d <= 1; d++) {
      pushValid(gx + tx * d, gy, gz + tz * d);
    }
  } else if (stamp === 'row5') {
    for (let d = -2; d <= 2; d++) {
      pushValid(gx + tx * d, gy, gz + tz * d);
    }
  } else if (stamp === 'col1x3') {
    for (let dy = 0; dy < 3; dy++) {
      pushValid(gx, gy + dy, gz);
    }
  } else if (stamp === 'area3x3') {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        pushValid(gx + dx, gy, gz + dz);
      }
    }
  } else {
    pushValid(gx, gy, gz);
  }

  return results;
}

/**
 * 3D Bresenham line between anchor A and endpoint B.
 */
export function computeLineCoords(a: VoxelCoord, b: VoxelCoord, maxCount = 256): VoxelCoord[] {
  const results: VoxelCoord[] = [];
  let x1 = Math.round(a.x);
  let y1 = Math.round(a.y);
  let z1 = Math.round(a.z);
  const x2 = Math.round(b.x);
  const y2 = Math.round(b.y);
  const z2 = Math.round(b.z);

  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);
  const dz = Math.abs(z2 - z1);
  const xs = x2 > x1 ? 1 : -1;
  const ys = y2 > y1 ? 1 : -1;
  const zs = z2 > z1 ? 1 : -1;

  const pushIfValid = (x: number, y: number, z: number) => {
    if (results.length >= maxCount) return;
    if (y >= 1 && y < CHUNK_HEIGHT) {
      results.push({ x, y, z });
    }
  };

  pushIfValid(x1, y1, z1);

  if (dx >= dy && dx >= dz) {
    let p1 = 2 * dy - dx;
    let p2 = 2 * dz - dx;
    while (x1 !== x2 && results.length < maxCount) {
      x1 += xs;
      if (p1 >= 0) {
        y1 += ys;
        p1 -= 2 * dx;
      }
      if (p2 >= 0) {
        z1 += zs;
        p2 -= 2 * dx;
      }
      p1 += 2 * dy;
      p2 += 2 * dz;
      pushIfValid(x1, y1, z1);
    }
  } else if (dy >= dx && dy >= dz) {
    let p1 = 2 * dx - dy;
    let p2 = 2 * dz - dy;
    while (y1 !== y2 && results.length < maxCount) {
      y1 += ys;
      if (p1 >= 0) {
        x1 += xs;
        p1 -= 2 * dy;
      }
      if (p2 >= 0) {
        z1 += zs;
        p2 -= 2 * dy;
      }
      p1 += 2 * dx;
      p2 += 2 * dz;
      pushIfValid(x1, y1, z1);
    }
  } else {
    let p1 = 2 * dy - dz;
    let p2 = 2 * dx - dz;
    while (z1 !== z2 && results.length < maxCount) {
      z1 += zs;
      if (p1 >= 0) {
        y1 += ys;
        p1 -= 2 * dz;
      }
      if (p2 >= 0) {
        x1 += xs;
        p2 -= 2 * dz;
      }
      p1 += 2 * dy;
      p2 += 2 * dx;
      pushIfValid(x1, y1, z1);
    }
  }

  return results;
}

/**
 * Extrudes a horizontal line from A to B vertically by `wallHeight` blocks.
 */
export function computeWallCoords(
  a: VoxelCoord,
  b: VoxelCoord,
  wallHeight = 4,
  maxCount = 320,
): VoxelCoord[] {
  const baseLine = computeLineCoords({ x: a.x, y: a.y, z: a.z }, { x: b.x, y: a.y, z: b.z }, 80);
  const results: VoxelCoord[] = [];
  for (const pt of baseLine) {
    for (let dy = 0; dy < wallHeight; dy++) {
      if (results.length >= maxCount) return results;
      const y = pt.y + dy;
      if (y >= 1 && y < CHUNK_HEIGHT) {
        results.push({ x: pt.x, y, z: pt.z });
      }
    }
  }
  return results;
}

/**
 * Stepped staircase ascending from A toward B in XZ.
 */
export function computeStairsCoords(a: VoxelCoord, b: VoxelCoord, maxCount = 256): VoxelCoord[] {
  const flatSteps = computeLineCoords(
    { x: a.x, y: a.y, z: a.z },
    { x: b.x, y: a.y, z: b.z },
    48,
  );
  const results: VoxelCoord[] = [];
  flatSteps.forEach((pt, idx) => {
    if (results.length >= maxCount) return;
    const stepY = a.y + idx;
    if (stepY >= 1 && stepY < CHUNK_HEIGHT) {
      results.push({ x: pt.x, y: stepY, z: pt.z });
    }
  });
  return results;
}

/**
 * Axis-aligned bounding box fill or demolition, clamped cleanly to `maxCount`.
 */
export function computeBoxCoords(
  a: VoxelCoord,
  b: VoxelCoord,
  maxCount = 400,
): { coords: VoxelCoord[]; clamped: boolean } {
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  const minY = Math.max(1, Math.min(a.y, b.y));
  const maxY = Math.min(CHUNK_HEIGHT - 1, Math.max(a.y, b.y));
  const minZ = Math.min(a.z, b.z);
  const maxZ = Math.max(a.z, b.z);

  const coords: VoxelCoord[] = [];
  let clamped = false;

  for (let y = minY; y <= maxY; y++) {
    for (let z = minZ; z <= maxZ; z++) {
      for (let x = minX; x <= maxX; x++) {
        if (coords.length >= maxCount) {
          clamped = true;
          return { coords, clamped };
        }
        coords.push({ x, y, z });
      }
    }
  }
  return { coords, clamped };
}

export function extractCopyPattern(
  engine: VoxelWorldEngine,
  a: VoxelCoord,
  b: VoxelCoord,
  maxCount = 360,
): VoxelPatternBlock[] {
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  const minY = Math.max(1, Math.min(a.y, b.y));
  const maxY = Math.min(CHUNK_HEIGHT - 1, Math.max(a.y, b.y));
  const minZ = Math.min(a.z, b.z);
  const maxZ = Math.max(a.z, b.z);

  const pattern: VoxelPatternBlock[] = [];
  for (let y = minY; y <= maxY; y++) {
    for (let z = minZ; z <= maxZ; z++) {
      for (let x = minX; x <= maxX; x++) {
        if (pattern.length >= maxCount) return pattern;
        const id = engine.getVoxel(x, y, z);
        if (id !== 0) {
          pattern.push({
            dx: x - minX,
            dy: y - minY,
            dz: z - minZ,
            id,
          });
        }
      }
    }
  }
  return pattern;
}

export function rotatePatternCW(pattern: VoxelPatternBlock[]): VoxelPatternBlock[] {
  if (pattern.length === 0) return [];
  const rotated = pattern.map((b) => ({
    dx: -b.dz,
    dy: b.dy,
    dz: b.dx,
    id: b.id,
  }));
  let minDx = Infinity;
  let minDz = Infinity;
  for (const b of rotated) {
    if (b.dx < minDx) minDx = b.dx;
    if (b.dz < minDz) minDz = b.dz;
  }
  return rotated.map((b) => ({
    dx: b.dx - minDx,
    dy: b.dy,
    dz: b.dz - minDz,
    id: b.id,
  }));
}

export function applyPastePattern(
  origin: VoxelCoord,
  pattern: VoxelPatternBlock[],
): VoxelEditItem[] {
  const edits: VoxelEditItem[] = [];
  for (const b of pattern) {
    const y = origin.y + b.dy;
    if (y >= 1 && y < CHUNK_HEIGHT) {
      edits.push({
        x: origin.x + b.dx,
        y,
        z: origin.z + b.dz,
        next: b.id,
      });
    }
  }
  return edits;
}
