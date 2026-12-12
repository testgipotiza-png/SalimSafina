import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

export type ProceduralTextureRes = 128 | 256 | 512;

function getOrCreateTexture(
  key: string,
  builder: () => THREE.CanvasTexture,
): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;
  const created = builder();
  created.userData.sharedCached = true;
  textureCache.set(key, created);
  return created;
}

export function getProceduralTextureCacheSize(): number {
  return textureCache.size;
}

export function disposeProceduralTextureCache(): void {
  textureCache.forEach((tex) => {
    tex.dispose();
  });
  textureCache.clear();
}

export function createMeadowTexture(
  baseColor: string,
  accentColor: string,
  repeat = 12,
  anisotropy = 4,
): THREE.CanvasTexture {
  return getOrCreateTexture(`meadow_${baseColor}_${accentColor}_${repeat}_${anisotropy}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    // Soft organic light/dark patches for Pixar-style meadow depth
    for (let i = 0; i < 48; i++) {
      const px = Math.abs((Math.sin(i * 19.31) * 43758.54) % 1) * 256;
      const py = Math.abs((Math.sin(i * 47.17) * 21345.19) % 1) * 256;
      const r = 14 + (i % 20);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.085)' : 'rgba(15, 23, 42, 0.045)';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grass tufts, clovers and pebbles
    for (let i = 0; i < 280; i++) {
      const x = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1) * 256;
      const y = Math.abs((Math.sin(i * 78.233) * 19341.123) % 1) * 256;
      if (i % 6 === 0) {
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.ellipse(x, y, 2.8, 1.8, (i % 3) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.17)' : 'rgba(22, 101, 52, 0.16)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 2.1, y - 4.2);
        ctx.moveTo(x, y);
        ctx.lineTo(x + 2.1, y - 4.5);
        ctx.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    tex.anisotropy = anisotropy;
    return tex;
  });
}

export function createMeadowBumpTexture(repeat = 12): THREE.CanvasTexture {
  return getOrCreateTexture(`meadow_bump_${repeat}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 360; i++) {
      const x = Math.abs((Math.sin(i * 23.17) * 43758.5453) % 1) * 256;
      const y = Math.abs((Math.sin(i * 91.73) * 19341.123) % 1) * 256;
      const shade = 100 + (i % 120);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.8 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    return tex;
  });
}

export function createPlazaGridTexture(anisotropy = 4): THREE.CanvasTexture {
  return getOrCreateTexture(`plaza_${anisotropy}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#EAE0CE';
    ctx.fillRect(0, 0, 256, 256);

    const tile = 64;
    for (let gx = 0; gx < 256; gx += tile) {
      for (let gy = 0; gy < 256; gy += tile) {
        const isLight = ((gx + gy) / tile) % 2 === 0;
        ctx.fillStyle = isLight ? '#FAF5EB' : '#EFE5D3';
        ctx.beginPath();
        ctx.roundRect(gx + 3, gy + 3, tile - 6, tile - 6, 12);
        ctx.fill();

        ctx.strokeStyle = 'rgba(180, 155, 120, 0.28)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Subtle stone speckle
        ctx.fillStyle = 'rgba(148, 125, 96, 0.12)';
        ctx.beginPath();
        ctx.arc(gx + 20, gy + 24, 3, 0, Math.PI * 2);
        ctx.arc(gx + 44, gy + 42, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    tex.anisotropy = anisotropy;
    return tex;
  });
}

export function createStoneTexture(
  baseColor = '#94A3B8',
  accentColor = '#64748B',
  repeat = 2,
): THREE.CanvasTexture {
  return getOrCreateTexture(`stone_${baseColor}_${accentColor}_${repeat}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 65; i++) {
      const x = Math.abs((Math.sin(i * 31.7) * 43758.5) % 1) * 256;
      const y = Math.abs((Math.sin(i * 63.1) * 21345.3) % 1) * 256;
      const r = 8 + (i % 18);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.12)' : accentColor;
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.72, (i % 5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    return tex;
  });
}

export function createStoneBumpTexture(repeat = 2): THREE.CanvasTexture {
  return getOrCreateTexture(`stone_bump_${repeat}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 120; i++) {
      const x = Math.abs((Math.sin(i * 15.9) * 43758.5) % 1) * 256;
      const y = Math.abs((Math.sin(i * 44.3) * 19341.1) % 1) * 256;
      const v = i % 2 === 0 ? 185 : 70;
      ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
      ctx.beginPath();
      ctx.arc(x, y, 4 + (i % 9), 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    return tex;
  });
}

export function createBarkTexture(
  baseColor = '#8B5A3C',
  ridgeColor = '#5C3A21',
): THREE.CanvasTexture {
  return getOrCreateTexture(`bark_${baseColor}_${ridgeColor}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 128, 256);

    for (let i = 0; i < 32; i++) {
      const x = (i / 32) * 128 + (i % 3) * 2;
      ctx.strokeStyle = i % 2 === 0 ? ridgeColor : 'rgba(255, 224, 189, 0.16)';
      ctx.lineWidth = 2 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 4, 85, x - 4, 170, x, 256);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createArmorHexTexture(
  baseColor = '#38BDF8',
  accentColor = '#0284C7',
): THREE.CanvasTexture {
  return getOrCreateTexture(`armor_${baseColor}_${accentColor}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 2;
    const size = 28;
    for (let y = 0; y < 280; y += size * 1.5) {
      for (let x = 0; x < 280; x += size * 1.732) {
        const offsetX = Math.floor(y / (size * 1.5)) % 2 === 0 ? 0 : size * 0.866;
        const cx = x + offsetX;
        const cy = y;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k + Math.PI / 6;
          const px = cx + Math.cos(ang) * (size * 0.52);
          const py = cy + Math.sin(ang) * (size * 0.52);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  });
}

export function createBrickStuccoTexture(baseColor: string): THREE.CanvasTexture {
  return getOrCreateTexture(`stucco_${baseColor}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 160; i++) {
      const x = Math.abs((Math.sin(i * 17.3) * 43758.5) % 1) * 256;
      const y = Math.abs((Math.sin(i * 53.7) * 19341.1) % 1) * 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.05)';
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 4), 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  });
}

export function createStudPlateTexture(anisotropy = 4): THREE.CanvasTexture {
  return getOrCreateTexture(`stud_${anisotropy}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#DCE9F7';
    ctx.fillRect(0, 0, 256, 256);

    const step = 32;
    for (let gx = step / 2; gx < 256; gx += step) {
      for (let gy = step / 2; gy < 256; gy += step) {
        ctx.fillStyle = '#B8CDE4';
        ctx.beginPath();
        ctx.arc(gx + 1.5, gy + 2, 9.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#EFF6FF';
        ctx.beginPath();
        ctx.arc(gx, gy, 8.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.anisotropy = anisotropy;
    return tex;
  });
}

export function createWaterBumpTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('water_bump', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 16) {
      for (let x = 0; x < 256; x += 16) {
        const wave = Math.sin(x * 0.08 + y * 0.04) * 35 + Math.cos(y * 0.09) * 30;
        const c = Math.max(20, Math.min(240, Math.round(128 + wave)));
        ctx.fillStyle = `rgb(${c},${c},${c})`;
        ctx.fillRect(x, y, 16, 16);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  });
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('contact_shadow', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.46)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.18)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
}

export function createMasonryBrickTexture(baseColor: string): THREE.CanvasTexture {
  return getOrCreateTexture(`masonry_${baseColor}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    const rowH = 64;
    const colW = 128;
    for (let row = 0; row < 4; row++) {
      const offset = row % 2 === 0 ? 0 : colW / 2;
      for (let col = -1; col < 3; col++) {
        const bx = col * colW + offset;
        const by = row * rowH;
        ctx.fillStyle = (row + col) % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
        ctx.fillRect(bx + 4, by + 4, colW - 8, rowH - 8);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 4;
        ctx.strokeRect(bx + 2, by + 2, colW - 4, rowH - 4);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1);
    return tex;
  });
}

export function createWoodPlankTexture(baseColor: string): THREE.CanvasTexture {
  return getOrCreateTexture(`plank_${baseColor}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    for (let row = 0; row < 4; row++) {
      const y = row * 64;
      ctx.fillStyle = row % 2 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
      ctx.fillRect(0, y + 2, 256, 60);
      ctx.strokeStyle = 'rgba(67, 20, 7, 0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();

      // Subtle wood grain waves
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y + 32);
      ctx.bezierCurveTo(85, y + 24, 170, y + 40, 256, y + 32);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createLeatherTexture(baseColor = '#7C4824'): THREE.CanvasTexture {
  return getOrCreateTexture(`leather_${baseColor}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 420; i++) {
      const x = Math.abs((Math.sin(i * 19.7) * 43758.5) % 1) * 256;
      const y = Math.abs((Math.sin(i * 57.3) * 19341.1) % 1) * 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.12)';
      ctx.beginPath();
      ctx.ellipse(x, y, 2.5 + (i % 3), 1.6 + (i % 2), (i % 6) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle stitched border
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.strokeRect(10, 10, 236, 236);
    ctx.setLineDash([]);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createCeramicTexture(baseColor = '#F8FAFC'): THREE.CanvasTexture {
  return getOrCreateTexture(`ceramic_${baseColor}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    const tile = 64;
    for (let y = 0; y < 256; y += tile) {
      for (let x = 0; x < 256; x += tile) {
        ctx.fillStyle = ((x + y) / tile) % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(148,163,184,0.08)';
        ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
        ctx.strokeStyle = 'rgba(203,213,225,0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createFabricWeaveTexture(baseColor = '#38BDF8'): THREE.CanvasTexture {
  return getOrCreateTexture(`fabric_${baseColor}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)';
      ctx.fillRect(0, y, 256, 4);
    }
    for (let x = 0; x < 256; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)';
      ctx.fillRect(x, 0, 4, 256);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  });
}

export function createBrushedMetalTexture(baseColor = '#CBD5E1'): THREE.CanvasTexture {
  return getOrCreateTexture(`metal_${baseColor}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, baseColor);
    grad.addColorStop(0.5, '#E2E8F0');
    grad.addColorStop(1, baseColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.06)';
      ctx.fillRect(0, y, 256, 1.5);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createAsphaltRoadTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('asphalt_road', () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#3B4454';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 600; i++) {
      const x = Math.abs((Math.sin(i * 17.1) * 43758.5) % 1) * 256;
      const y = Math.abs((Math.sin(i * 71.3) * 19341.1) % 1) * 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.16)';
      ctx.fillRect(x, y, 2, 2);
    }

    // Crisp side edge lines & dashed center divider
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 12, 256, 8);
    ctx.fillRect(0, 236, 256, 8);
    ctx.fillStyle = '#FACC15';
    for (let x = 12; x < 256; x += 48) {
      ctx.fillRect(x, 122, 28, 12);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 1);
    return tex;
  });
}

export function createClayRoofTileTexture(baseColor = '#EF4444'): THREE.CanvasTexture {
  return getOrCreateTexture(`roof_tile_${baseColor}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    const rows = 8;
    const cols = 8;
    const rowH = 256 / rows;
    const colW = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const cx = c * colW + shift + colW * 0.5;
        const cy = r * rowH;
        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.12)';
        ctx.beginPath();
        ctx.arc(cx, cy + rowH * 0.5, colW * 0.52, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = 'rgba(15,23,42,0.22)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  });
}

export function createAnimalCoatTexture(
  pattern: 'spots' | 'stripes' | 'fur',
  baseColor: string,
  accentColor: string,
): THREE.CanvasTexture {
  return getOrCreateTexture(`coat_${pattern}_${baseColor}_${accentColor}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    if (pattern === 'spots') {
      ctx.fillStyle = accentColor;
      for (let i = 0; i < 24; i++) {
        const x = Math.abs((Math.sin(i * 29.3) * 43758.5) % 1) * 236 + 10;
        const y = Math.abs((Math.sin(i * 61.7) * 19341.1) % 1) * 236 + 10;
        const rx = 10 + (i % 14);
        const ry = 8 + ((i * 3) % 12);
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, (i % 4) * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pattern === 'stripes') {
      ctx.fillStyle = accentColor;
      for (let x = 0; x < 256; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.quadraticCurveTo(x + 12, 128, x, 256);
        ctx.lineTo(x + 12, 256);
        ctx.quadraticCurveTo(x + 24, 128, x + 12, 0);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      for (let i = 0; i < 400; i++) {
        const x = Math.abs((Math.sin(i * 15.7) * 43758.5) % 1) * 256;
        const y = Math.abs((Math.sin(i * 41.9) * 19341.1) % 1) * 256;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : accentColor;
        ctx.globalAlpha = 0.24;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 2, y + 6);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createDinoScaleTexture(
  baseColor = '#4D6B4A',
  accentColor = '#2F432D',
  res: ProceduralTextureRes = 256,
): THREE.CanvasTexture {
  return getOrCreateTexture(`dino_scale_v2_${baseColor}_${accentColor}_${res}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, res, res);

    // Organic mottled earthy skin variation
    for (let i = 0; i < 42; i++) {
      const mx = Math.abs((Math.sin(i * 19.3) * 43758.5) % 1) * res;
      const my = Math.abs((Math.sin(i * 51.7) * 21345.3) % 1) * res;
      const rad = (18 + (i % 24)) * (res / 256);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 245, 220, 0.08)' : accentColor;
      ctx.globalAlpha = i % 3 === 0 ? 1 : 0.16;
      ctx.beginPath();
      ctx.ellipse(mx, my, rad, rad * 0.65, (i % 6) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Interlocking hexagonal/pebbled reptile scales
    const step = 22 * (res / 256);
    for (let row = 0; row * step * 0.78 < res + step; row++) {
      const y = row * step * 0.78;
      const shift = row % 2 === 0 ? 0 : step * 0.5;
      for (let col = -1; col * step < res + step; col++) {
        const cx = col * step + shift + Math.sin(row * 1.7 + col * 2.3) * 2.1;
        const cy = y + Math.cos(col * 1.9 + row * 1.3) * 1.8;
        const r = step * (0.4 + ((row + col) % 3) * 0.03);
        ctx.fillStyle = (row + col) % 4 === 0 ? accentColor : 'rgba(255,255,255,0.08)';
        ctx.globalAlpha = (row + col) % 4 === 0 ? 0.22 : 0.9;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI / 3) * k + Math.PI / 6;
          const px = cx + Math.cos(ang) * r;
          const py = cy + Math.sin(ang) * r * 0.88;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 0.34;
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  });
}

export function createDinoScaleBumpTexture(
  repeat = 2,
  res: ProceduralTextureRes = 256,
): THREE.CanvasTexture {
  return getOrCreateTexture(`dino_scale_bump_${repeat}_${res}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#4A4A4A';
    ctx.fillRect(0, 0, res, res);

    const step = 22 * (res / 256);
    for (let row = 0; row * step * 0.78 < res + step; row++) {
      const y = row * step * 0.78;
      const shift = row % 2 === 0 ? 0 : step * 0.5;
      for (let col = -1; col * step < res + step; col++) {
        const cx = col * step + shift + Math.sin(row * 1.7 + col * 2.3) * 2.1;
        const cy = y + Math.cos(col * 1.9 + row * 1.3) * 1.8;
        const r = step * 0.44;
        const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
        grad.addColorStop(0, '#EBEBEB');
        grad.addColorStop(0.65, '#B0B0B0');
        grad.addColorStop(1, '#363636');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    return tex;
  });
}

export function createDinoScaleRoughnessTexture(
  repeat = 2,
  res: ProceduralTextureRes = 256,
): THREE.CanvasTexture {
  return getOrCreateTexture(`dino_scale_rough_${repeat}_${res}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#D4D4D4'; // dusty matte crevices ~0.83 roughness
    ctx.fillRect(0, 0, res, res);

    const step = 22 * (res / 256);
    for (let row = 0; row * step * 0.78 < res + step; row++) {
      const y = row * step * 0.78;
      const shift = row % 2 === 0 ? 0 : step * 0.5;
      for (let col = -1; col * step < res + step; col++) {
        const cx = col * step + shift + Math.sin(row * 1.7 + col * 2.3) * 2.1;
        const cy = y + Math.cos(col * 1.9 + row * 1.3) * 1.8;
        const r = step * 0.36;
        // Scale crowns slightly smoother (~0.58 roughness) than matte crevices
        ctx.fillStyle = (row + col) % 3 === 0 ? '#989898' : '#ADADAD';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    return tex;
  });
}

export function createBarkBumpTexture(res: ProceduralTextureRes = 256): THREE.CanvasTexture {
  return getOrCreateTexture(`bark_bump_${res}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = res / 2;
    canvas.height = res;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 36; i++) {
      const x = (i / 36) * canvas.width + (i % 3) * 2;
      const v = i % 2 === 0 ? 45 : 210;
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 2 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 4, canvas.height * 0.33, x - 4, canvas.height * 0.66, x, canvas.height);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createWoodRoughnessTexture(res: ProceduralTextureRes = 256): THREE.CanvasTexture {
  return getOrCreateTexture(`wood_rough_${res}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#BDBDBD';
    ctx.fillRect(0, 0, res, res);

    const rowH = res / 4;
    for (let row = 0; row < 4; row++) {
      const y = row * rowH;
      ctx.fillStyle = row % 2 === 0 ? '#ADADAD' : '#C8C8C8';
      ctx.fillRect(0, y + 3, res, rowH - 6);
      ctx.fillStyle = '#EBEBEB';
      ctx.fillRect(0, y, res, 4);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createWoodPlankBumpTexture(res: ProceduralTextureRes = 256): THREE.CanvasTexture {
  return getOrCreateTexture(`wood_plank_bump_${res}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#B8B8B8';
    ctx.fillRect(0, 0, res, res);

    const rowH = res / 4;
    for (let row = 0; row < 4; row++) {
      const y = row * rowH;
      ctx.fillStyle = '#363636';
      ctx.fillRect(0, y, res, 4);
      ctx.strokeStyle = '#909090';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y + rowH * 0.5);
      ctx.bezierCurveTo(res * 0.33, y + rowH * 0.38, res * 0.66, y + rowH * 0.62, res, y + rowH * 0.5);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createStoneRoughnessTexture(
  repeat = 2,
  res: ProceduralTextureRes = 256,
): THREE.CanvasTexture {
  return getOrCreateTexture(`stone_rough_${repeat}_${res}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#C8C8C8';
    ctx.fillRect(0, 0, res, res);

    for (let i = 0; i < 90; i++) {
      const x = Math.abs((Math.sin(i * 19.1) * 43758.5) % 1) * res;
      const y = Math.abs((Math.sin(i * 47.9) * 19341.1) % 1) * res;
      const v = i % 3 === 0 ? 145 : 225;
      ctx.fillStyle = `rgba(${v},${v},${v},0.48)`;
      ctx.beginPath();
      ctx.arc(x, y, 4 + (i % 10), 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    return tex;
  });
}

export function createBrickBumpTexture(res: ProceduralTextureRes = 256): THREE.CanvasTexture {
  return getOrCreateTexture(`brick_bump_${res}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#383838'; // deep mortar joints
    ctx.fillRect(0, 0, res, res);

    const rowH = res / 4;
    const colW = res / 2;
    for (let row = 0; row < 4; row++) {
      const offset = row % 2 === 0 ? 0 : colW / 2;
      for (let col = -1; col < 3; col++) {
        const bx = col * colW + offset;
        const by = row * rowH;
        ctx.fillStyle = (row + col) % 2 === 0 ? '#D8D8D8' : '#C6C6C6';
        ctx.fillRect(bx + 4, by + 4, colW - 8, rowH - 8);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createBrickRoughnessTexture(res: ProceduralTextureRes = 256): THREE.CanvasTexture {
  return getOrCreateTexture(`brick_rough_${res}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#EAEAEA'; // coarse mortar
    ctx.fillRect(0, 0, res, res);

    const rowH = res / 4;
    const colW = res / 2;
    for (let row = 0; row < 4; row++) {
      const offset = row % 2 === 0 ? 0 : colW / 2;
      for (let col = -1; col < 3; col++) {
        const bx = col * colW + offset;
        const by = row * rowH;
        ctx.fillStyle = '#ADADAD';
        ctx.fillRect(bx + 4, by + 4, colW - 8, rowH - 8);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createBrushedMetalBumpTexture(res: ProceduralTextureRes = 256): THREE.CanvasTexture {
  return getOrCreateTexture(`metal_bump_${res}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, res, res);

    for (let y = 0; y < res; y += 2) {
      const v = y % 4 === 0 ? 155 : 102;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, res, 1);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createBrushedMetalRoughnessTexture(res: ProceduralTextureRes = 256): THREE.CanvasTexture {
  return getOrCreateTexture(`metal_rough_${res}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#565656';
    ctx.fillRect(0, 0, res, res);

    for (let y = 0; y < res; y += 3) {
      const v = y % 6 === 0 ? 115 : 68;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, res, 1.5);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}

export function createSafinaTunicTexture(baseHex = '#F5C428'): THREE.CanvasTexture {
  return getOrCreateTexture(`hero_safina_tunic_${baseHex}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let y = 0; y < 256; y += 6) {
      ctx.fillRect(0, y, 256, 2);
    }

    const cx = 128;
    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, 10, 48, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();

    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, 10, 40, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    for (let i = 0; i < 9; i++) {
      const a = 0.22 * Math.PI + (i / 8) * 0.56 * Math.PI;
      const px = cx + Math.cos(a) * 44;
      const py = 10 + Math.sin(a) * 44;
      ctx.fillStyle = i % 2 === 0 ? '#EA580C' : '#FEF08A';
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(180, 83, 9, 0.28)';
    ctx.fillRect(123, 50, 10, 190);
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 232, 252, 16);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
}

export function createSafinaSkirtTexture(baseHex = '#F97316'): THREE.CanvasTexture {
  return getOrCreateTexture(`hero_safina_skirt_${baseHex}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#EA580C');
    grad.addColorStop(0.5, baseHex);
    grad.addColorStop(0.9, '#FB923C');
    grad.addColorStop(1, '#FEF3C7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    for (let x = 0; x < 512; x += 32) {
      const pGrad = ctx.createLinearGradient(x, 0, x + 32, 0);
      pGrad.addColorStop(0, 'rgba(124, 45, 18, 0.24)');
      pGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
      pGrad.addColorStop(1, 'rgba(124, 45, 18, 0.24)');
      ctx.fillStyle = pGrad;
      ctx.fillRect(x, 0, 32, 240);
    }

    ctx.fillStyle = 'rgba(254, 240, 138, 0.72)';
    for (let i = 0; i < 42; i++) {
      const sx = (i * 73) % 504;
      const sy = 40 + ((i * 59) % 175);
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#FFFBEB';
    for (let x = 0; x < 512; x += 24) {
      ctx.beginPath();
      ctx.arc(x + 12, 246, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 232);
    ctx.lineTo(512, 232);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  });
}

export function createSalimVestTexture(baseHex = '#7D4E2D'): THREE.CanvasTexture {
  return getOrCreateTexture(`hero_salim_vest_${baseHex}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let i = 0; i < 240; i++) {
      ctx.fillRect((i * 37) % 256, (i * 53) % 256, 3, 2);
    }

    ctx.fillStyle = '#F7F3EA';
    ctx.fillRect(104, 0, 48, 256);

    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(86, 18, 16, 220);
    ctx.strokeRect(154, 18, 16, 220);
    ctx.setLineDash([]);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
}

export function createRadialGlowTexture(colorHex = '#FACC15'): THREE.CanvasTexture {
  return getOrCreateTexture(`radial_glow_${colorHex}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, '#FFFBEB');
    grad.addColorStop(0.32, colorHex);
    grad.addColorStop(0.7, 'rgba(251, 146, 60, 0.28)');
    grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
}

export function createCanopyLeafTexture(baseColor = '#22C55E'): THREE.CanvasTexture {
  return getOrCreateTexture(`canopy_${baseColor}`, () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 160; i++) {
      const x = Math.abs((Math.sin(i * 21.7) * 43758.5) % 1) * 256;
      const y = Math.abs((Math.sin(i * 49.1) * 19341.1) % 1) * 256;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(20, 83, 45, 0.14)';
      ctx.beginPath();
      ctx.ellipse(x, y, 10, 6, (i % 5) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  });
}


