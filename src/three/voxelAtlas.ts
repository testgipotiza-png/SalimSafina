import * as THREE from 'three';

export const ATLAS_COLS = 8;
export const ATLAS_ROWS = 8;
export const TILE_PX = 64;

function seededRand(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  tileIdx: number,
  drawer: (x0: number, y0: number) => void,
) {
  const col = tileIdx % ATLAS_COLS;
  const row = Math.floor(tileIdx / ATLAS_COLS);
  const x0 = col * TILE_PX;
  const y0 = row * TILE_PX;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, TILE_PX, TILE_PX);
  ctx.clip();
  drawer(x0, y0);
  ctx.restore();
}

function paintNoiseSpeckles(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  base: string,
  light: string,
  dark: string,
  seedOffset: number,
  count = 48,
) {
  ctx.fillStyle = base;
  ctx.fillRect(x0, y0, TILE_PX, TILE_PX);
  for (let i = 0; i < count; i++) {
    const px = x0 + Math.floor(seededRand(seedOffset + i * 3) * 16) * 4;
    const py = y0 + Math.floor(seededRand(seedOffset + i * 3 + 1) * 16) * 4;
    ctx.fillStyle = seededRand(seedOffset + i * 3 + 2) > 0.5 ? light : dark;
    ctx.fillRect(px, py, 4, 4);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x0, y0, TILE_PX, 2);
  ctx.fillRect(x0, y0, 2, TILE_PX);
  ctx.fillStyle = 'rgba(15,23,42,0.12)';
  ctx.fillRect(x0, y0 + TILE_PX - 2, TILE_PX, 2);
  ctx.fillRect(x0 + TILE_PX - 2, y0, 2, TILE_PX);
}

let cachedAtlasTexture: THREE.CanvasTexture | null = null;

export function createVoxelAtlasTexture(anisotropy = 4): THREE.CanvasTexture {
  if (cachedAtlasTexture) return cachedAtlasTexture;

  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_COLS * TILE_PX;
  canvas.height = ATLAS_ROWS * TILE_PX;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 0: Grass Top
  drawTile(ctx, 0, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#62D45A', '#7EE876', '#4BB543', 100, 56);
    for (let i = 0; i < 8; i++) {
      const fx = x0 + 6 + ((i * 19) % 52);
      const fy = y0 + 6 + ((i * 23) % 52);
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#A7F3D0';
      ctx.fillRect(fx, fy, 4, 4);
    }
  });

  // 1: Grass Side
  drawTile(ctx, 1, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#9E6B43', '#B47E54', '#7E5231', 200, 44);
    ctx.fillStyle = '#5FD157';
    ctx.fillRect(x0, y0, TILE_PX, 18);
    for (let x = 0; x < TILE_PX; x += 8) {
      const drop = 16 + Math.floor(seededRand(210 + x) * 12);
      ctx.fillStyle = x % 16 === 0 ? '#4BB543' : '#6FE067';
      ctx.fillRect(x0 + x, y0, 8, drop);
    }
  });

  // 2: Dirt
  drawTile(ctx, 2, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#9E6B43', '#B57F54', '#7C5130', 300, 52);
  });

  // 3: Stone
  drawTile(ctx, 3, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#94A3B8', '#CBD5E1', '#64748B', 400, 56);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(x0 + 8, y0 + 16, 20, 4);
    ctx.fillRect(x0 + 36, y0 + 44, 18, 4);
  });

  // 4: Sand
  drawTile(ctx, 4, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#F5D37E', '#FEF08A', '#E2B654', 500, 48);
  });

  // 5: Water
  drawTile(ctx, 5, (x0, y0) => {
    ctx.fillStyle = 'rgba(34, 211, 238, 0.84)';
    ctx.fillRect(x0, y0, TILE_PX, TILE_PX);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
    for (let y = 8; y < TILE_PX; y += 16) {
      ctx.fillRect(x0 + 6, y0 + y, 22, 4);
      ctx.fillRect(x0 + 36, y0 + y + 6, 20, 4);
    }
  });

  // 6: Snow
  drawTile(ctx, 6, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#F8FAFC', '#FFFFFF', '#E2E8F0', 600, 32);
  });

  // 7: Oak Log Top
  drawTile(ctx, 7, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#D7A876', '#E9C59A', '#B5834F', 700, 30);
    ctx.strokeStyle = '#9C6B3B';
    ctx.lineWidth = 4;
    ctx.strokeRect(x0 + 6, y0 + 6, TILE_PX - 12, TILE_PX - 12);
    ctx.strokeRect(x0 + 18, y0 + 18, TILE_PX - 36, TILE_PX - 36);
  });

  // 8: Oak Log Side
  drawTile(ctx, 8, (x0, y0) => {
    ctx.fillStyle = '#8B5A3C';
    ctx.fillRect(x0, y0, TILE_PX, TILE_PX);
    for (let x = 0; x < TILE_PX; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? '#6E442A' : '#A16D4B';
      ctx.fillRect(x0 + x, y0, 4, TILE_PX);
    }
  });

  // 9: Oak Leaves
  drawTile(ctx, 9, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#36B85A', '#5CE07E', '#218C40', 900, 70);
  });

  // 10: Wood Planks
  drawTile(ctx, 10, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#CA8A4B', '#DFA468', '#B37336', 1000, 32);
    ctx.fillStyle = '#854D27';
    for (let y = 14; y < TILE_PX; y += 16) {
      ctx.fillRect(x0, y0 + y, TILE_PX, 3);
    }
    ctx.fillRect(x0 + 30, y0, 3, 16);
    ctx.fillRect(x0 + 14, y0 + 16, 3, 16);
    ctx.fillRect(x0 + 44, y0 + 32, 3, 16);
  });

  // 11: Flower Bush Top
  drawTile(ctx, 11, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#4ADE80', '#86EFAC', '#22C55E', 1100, 48);
    const blooms = [
      [14, 14, '#F472B6'],
      [42, 16, '#FACC15'],
      [20, 44, '#38BDF8'],
      [46, 42, '#FB7185'],
    ] as const;
    blooms.forEach(([bx, by, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(x0 + bx, y0 + by, 10, 10);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(x0 + bx + 3, y0 + by + 3, 4, 4);
    });
  });

  // 12: Red Brick
  drawTile(ctx, 12, (x0, y0) => {
    ctx.fillStyle = '#E05D44';
    ctx.fillRect(x0, y0, TILE_PX, TILE_PX);
    ctx.fillStyle = '#F8FAFC';
    for (let y = 0; y < TILE_PX; y += 16) {
      ctx.fillRect(x0, y0 + y, TILE_PX, 3);
      const offset = (y / 16) % 2 === 0 ? 0 : 16;
      for (let x = offset; x < TILE_PX; x += 32) {
        ctx.fillRect(x0 + x, y0 + y, 3, 16);
      }
    }
  });

  // 13: Roof Tile
  drawTile(ctx, 13, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#F97316', '#FB923C', '#EA580C', 1300, 32);
    ctx.fillStyle = '#C2410C';
    for (let y = 12; y < TILE_PX; y += 16) {
      ctx.fillRect(x0, y0 + y, TILE_PX, 4);
    }
  });

  // 14: Cobblestone
  drawTile(ctx, 14, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#CBD5E1', '#E2E8F0', '#94A3B8', 1400, 44);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 3;
    ctx.strokeRect(x0 + 4, y0 + 4, 24, 24);
    ctx.strokeRect(x0 + 34, y0 + 6, 26, 20);
    ctx.strokeRect(x0 + 8, y0 + 34, 28, 24);
  });

  // 15: Glass
  drawTile(ctx, 15, (x0, y0) => {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.36)';
    ctx.fillRect(x0, y0, TILE_PX, TILE_PX);
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.92)';
    ctx.lineWidth = 4;
    ctx.strokeRect(x0 + 2, y0 + 2, TILE_PX - 4, TILE_PX - 4);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.fillRect(x0 + 10, y0 + 12, 12, 4);
    ctx.fillRect(x0 + 16, y0 + 16, 10, 4);
    ctx.fillRect(x0 + 38, y0 + 38, 12, 4);
  });

  // 16: Gold
  drawTile(ctx, 16, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#FBBF24', '#FDE68A', '#D97706', 1600, 40);
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 4;
    ctx.strokeRect(x0 + 5, y0 + 5, TILE_PX - 10, TILE_PX - 10);
  });

  // 17: Glowing Lantern
  drawTile(ctx, 17, (x0, y0) => {
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x0, y0, TILE_PX, TILE_PX);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(x0 + 8, y0 + 8, TILE_PX - 16, TILE_PX - 16);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x0 + 18, y0 + 18, TILE_PX - 36, TILE_PX - 36);
  });

  // 18: Pastel Pink
  drawTile(ctx, 18, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#F472B6', '#FBCFE8', '#DB2777', 1800, 36);
  });

  // 19: Pastel Blue
  drawTile(ctx, 19, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#38BDF8', '#BAE6FD', '#0284C7', 1900, 36);
  });

  // 20: Crystal
  drawTile(ctx, 20, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#A855F7', '#E9D5FF', '#7E22CE', 2000, 44);
    ctx.fillStyle = '#F3E8FF';
    ctx.fillRect(x0 + 18, y0 + 18, 12, 12);
    ctx.fillRect(x0 + 36, y0 + 34, 10, 10);
  });

  // 21: Yellow Wool
  drawTile(ctx, 21, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#FACC15', '#FEF08A', '#EAB308', 2100, 48);
  });

  // 22: Clay
  drawTile(ctx, 22, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#BAC6D6', '#D4DFEC', '#94A3B8', 2200, 38);
  });

  // 23: Coal Ore
  drawTile(ctx, 23, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#8E9AAF', '#CBD5E1', '#64748B', 2300, 40);
    const specks = [[12, 14], [38, 18], [20, 40], [44, 44]] as const;
    specks.forEach(([sx, sy]) => {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(x0 + sx, y0 + sy, 10, 8);
      ctx.fillStyle = '#334155';
      ctx.fillRect(x0 + sx + 2, y0 + sy + 2, 4, 4);
    });
  });

  // 24: Iron Ore
  drawTile(ctx, 24, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#94A3B8', '#CBD5E1', '#64748B', 2400, 40);
    const specks = [[10, 14], [36, 12], [22, 36], [42, 42]] as const;
    specks.forEach(([sx, sy]) => {
      ctx.fillStyle = '#FDBA74';
      ctx.fillRect(x0 + sx, y0 + sy, 11, 8);
      ctx.fillStyle = '#FED7AA';
      ctx.fillRect(x0 + sx + 2, y0 + sy + 2, 5, 3);
    });
  });

  // 25: Diamond Ore
  drawTile(ctx, 25, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#7C8BA1', '#94A3B8', '#475569', 2500, 40);
    const gems = [[12, 12], [38, 16], [16, 42], [44, 40]] as const;
    gems.forEach(([gx, gy]) => {
      ctx.fillStyle = '#06B6D4';
      ctx.fillRect(x0 + gx, y0 + gy, 10, 10);
      ctx.fillStyle = '#A5F3FC';
      ctx.fillRect(x0 + gx + 2, y0 + gy + 2, 5, 5);
    });
  });

  // 26: White Marble
  drawTile(ctx, 26, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#F8FAFC', '#FFFFFF', '#E2E8F0', 2600, 24);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0 + 6, y0 + 18);
    ctx.lineTo(x0 + 28, y0 + 26);
    ctx.lineTo(x0 + 54, y0 + 16);
    ctx.stroke();
  });

  // 27: Stained Glass
  drawTile(ctx, 27, (x0, y0) => {
    ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
    ctx.fillRect(x0, y0, 32, 32);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.fillRect(x0 + 32, y0, 32, 32);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.fillRect(x0, y0 + 32, 32, 32);
    ctx.fillStyle = 'rgba(168, 85, 247, 0.55)';
    ctx.fillRect(x0 + 32, y0 + 32, 32, 32);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.strokeRect(x0 + 2, y0 + 2, TILE_PX - 4, TILE_PX - 4);
    ctx.beginPath();
    ctx.moveTo(x0 + 32, y0);
    ctx.lineTo(x0 + 32, y0 + 64);
    ctx.moveTo(x0, y0 + 32);
    ctx.lineTo(x0 + 64, y0 + 32);
    ctx.stroke();
  });

  // 28: Stone Pillar Side
  drawTile(ctx, 28, (x0, y0) => {
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(x0, y0, TILE_PX, TILE_PX);
    for (let x = 6; x < TILE_PX; x += 14) {
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(x0 + x, y0, 6, TILE_PX);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x0 + x + 6, y0, 2, TILE_PX);
    }
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x0, y0, TILE_PX, 6);
    ctx.fillRect(x0, y0 + TILE_PX - 6, TILE_PX, 6);
  });

  // 29: Carved Stairs Wood
  drawTile(ctx, 29, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#D99B58', '#F2B872', '#B57738', 2900, 34);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x0, y0 + 20, TILE_PX, 4);
    ctx.fillRect(x0, y0 + 44, TILE_PX, 4);
  });

  // 30: Door Arch Side
  drawTile(ctx, 30, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#A1622B', '#C27D38', '#78350F', 3000, 32);
    ctx.strokeStyle = '#5C2908';
    ctx.lineWidth = 4;
    ctx.strokeRect(x0 + 8, y0 + 6, TILE_PX - 16, TILE_PX - 6);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x0 + 42, y0 + 32, 6, 8);
  });

  // 31: Rainbow Block
  drawTile(ctx, 31, (x0, y0) => {
    const bands = ['#FB7185', '#FB923C', '#FACC15', '#4ADE80', '#38BDF8', '#A855F7'];
    const h = Math.ceil(TILE_PX / bands.length);
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(x0, y0 + i * h, TILE_PX, h + 1);
    });
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x0 + 2, y0 + 2, TILE_PX - 4, TILE_PX - 4);
  });

  // 32: Golden Star Block
  drawTile(ctx, 32, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#1D4ED8', '#3B82F6', '#1E3A8A', 3200, 24);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    const cx = x0 + 32;
    const cy = y0 + 32;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 20 : 9;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  });

  // 33: Heart Block
  drawTile(ctx, 33, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#FFF1F2', '#FFFFFF', '#FFE4E6', 3300, 20);
    ctx.fillStyle = '#F43F5E';
    ctx.fillRect(x0 + 14, y0 + 16, 16, 16);
    ctx.fillRect(x0 + 34, y0 + 16, 16, 16);
    ctx.fillRect(x0 + 14, y0 + 26, 36, 14);
    ctx.fillRect(x0 + 20, y0 + 40, 24, 8);
    ctx.fillRect(x0 + 26, y0 + 48, 12, 6);
  });

  // 34: Happy Smiley Block
  drawTile(ctx, 34, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#FDE047', '#FEF08A', '#FACC15', 3400, 20);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x0 + 18, y0 + 20, 8, 10);
    ctx.fillRect(x0 + 38, y0 + 20, 8, 10);
    ctx.fillStyle = '#FB7185';
    ctx.fillRect(x0 + 10, y0 + 32, 8, 6);
    ctx.fillRect(x0 + 46, y0 + 32, 8, 6);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x0 + 20, y0 + 40, 24, 5);
    ctx.fillRect(x0 + 16, y0 + 36, 5, 5);
    ctx.fillRect(x0 + 43, y0 + 36, 5, 5);
  });

  // 35: Magic Portal Block
  drawTile(ctx, 35, (x0, y0) => {
    ctx.fillStyle = '#4C1D95';
    ctx.fillRect(x0, y0, TILE_PX, TILE_PX);
    ctx.fillStyle = '#7C3AED';
    ctx.fillRect(x0 + 8, y0 + 8, TILE_PX - 16, TILE_PX - 16);
    ctx.fillStyle = '#C084FC';
    ctx.fillRect(x0 + 16, y0 + 16, TILE_PX - 32, TILE_PX - 32);
    ctx.fillStyle = '#F5D0FE';
    ctx.fillRect(x0 + 24, y0 + 24, 16, 16);
  });

  // 36: Workbench Top
  drawTile(ctx, 36, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#D99B58', '#F2B872', '#B57738', 3600, 26);
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 3;
    ctx.strokeRect(x0 + 4, y0 + 4, TILE_PX - 8, TILE_PX - 8);
    ctx.beginPath();
    ctx.moveTo(x0 + 22, y0 + 4);
    ctx.lineTo(x0 + 22, y0 + TILE_PX - 4);
    ctx.moveTo(x0 + 42, y0 + 4);
    ctx.lineTo(x0 + 42, y0 + TILE_PX - 4);
    ctx.moveTo(x0 + 4, y0 + 22);
    ctx.lineTo(x0 + TILE_PX - 4, y0 + 22);
    ctx.moveTo(x0 + 4, y0 + 42);
    ctx.lineTo(x0 + TILE_PX - 4, y0 + 42);
    ctx.stroke();
  });

  // 37: Workbench Side
  drawTile(ctx, 37, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#B4692E', '#CA8A4B', '#854D27', 3700, 28);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x0 + 16, y0 + 18, 8, 28);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x0 + 12, y0 + 14, 16, 8);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(x0 + 38, y0 + 20, 12, 24);
  });

  // 38: Furnace Side
  drawTile(ctx, 38, (x0, y0) => {
    paintNoiseSpeckles(ctx, x0, y0, '#64748B', '#94A3B8', '#475569', 3800, 36);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x0 + 14, y0 + 26, 36, 30);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(x0 + 18, y0 + 32, 28, 20);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(x0 + 24, y0 + 38, 16, 12);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.anisotropy = Math.min(4, anisotropy);
  tex.needsUpdate = true;
  cachedAtlasTexture = tex;
  return tex;
}

export function createVoxelOpaqueMaterial(anisotropy = 4): THREE.MeshStandardMaterial {
  const atlas = createVoxelAtlasTexture(anisotropy);
  return new THREE.MeshStandardMaterial({
    map: atlas,
    vertexColors: true,
    roughness: 0.72,
    metalness: 0.05,
  });
}

export function createVoxelTranslucentMaterial(anisotropy = 4): THREE.MeshStandardMaterial {
  const atlas = createVoxelAtlasTexture(anisotropy);
  return new THREE.MeshStandardMaterial({
    map: atlas,
    vertexColors: true,
    transparent: true,
    opacity: 0.84,
    roughness: 0.16,
    metalness: 0.08,
    depthWrite: false,
  });
}
