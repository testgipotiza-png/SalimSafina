import { BlockItem, VoxelTypeId } from '../types/game';

export type VoxelCategoryId = 'nature' | 'minerals' | 'wood' | 'building' | 'magic' | 'kids';
export type VoxelRarity = 'common' | 'rare' | 'magic';
export type PreferredToolType = 'hand' | 'shovel' | 'axe' | 'pickaxe';

export interface VoxelBlockMeta {
  id: VoxelTypeId;
  key: string;
  category: VoxelCategoryId;
  rarity: VoxelRarity;
  preferredTool: PreferredToolType;
  hardness: number;
  ru: string;
  kz: string;
  colorHex: string;
  topColorHex?: string;
  isTransparent?: boolean;
  isWater?: boolean;
  isGlowing?: boolean;
  isInteractive?: 'workbench' | 'furnace' | 'portal' | 'door';
  /** Tile indices [top, side, bottom] in the 8x8 texture atlas */
  tiles: [number, number, number];
}

export const VOXEL_CATEGORIES: Array<{ id: VoxelCategoryId; ru: string; kz: string }> = [
  { id: 'nature', ru: 'Природа', kz: 'Табиғат' },
  { id: 'minerals', ru: 'Руды и минералы', kz: 'Кендер мен тастар' },
  { id: 'wood', ru: 'Дерево и уют', kz: 'Ағаш және жайлылық' },
  { id: 'building', ru: 'Стройка и декор', kz: 'Құрылыс және сән' },
  { id: 'magic', ru: 'Магия и свет', kz: 'Сиқыр және жарық' },
  { id: 'kids', ru: 'Детские блоки', kz: 'Балалар блоктары' },
];

export const VOXEL_BLOCKS: VoxelBlockMeta[] = [
  {
    id: 1,
    key: 'grass',
    category: 'nature',
    rarity: 'common',
    preferredTool: 'shovel',
    hardness: 1,
    ru: 'Трава и дёрн',
    kz: 'Шөп пен топырақ',
    colorHex: '#59C152',
    topColorHex: '#68D95F',
    tiles: [0, 1, 2],
  },
  {
    id: 2,
    key: 'dirt',
    category: 'nature',
    rarity: 'common',
    preferredTool: 'shovel',
    hardness: 1,
    ru: 'Земля',
    kz: 'Топырақ',
    colorHex: '#9E6B43',
    tiles: [2, 2, 2],
  },
  {
    id: 3,
    key: 'stone',
    category: 'minerals',
    rarity: 'common',
    preferredTool: 'pickaxe',
    hardness: 2,
    ru: 'Камень',
    kz: 'Тас',
    colorHex: '#8E9AAF',
    tiles: [3, 3, 3],
  },
  {
    id: 9,
    key: 'sand',
    category: 'nature',
    rarity: 'common',
    preferredTool: 'shovel',
    hardness: 1,
    ru: 'Тёплый песок',
    kz: 'Жылы құм',
    colorHex: '#F3D078',
    tiles: [4, 4, 4],
  },
  {
    id: 10,
    key: 'water',
    category: 'nature',
    rarity: 'common',
    preferredTool: 'hand',
    hardness: 1,
    ru: 'Вода',
    kz: 'Су',
    colorHex: '#22D3EE',
    isTransparent: true,
    isWater: true,
    tiles: [5, 5, 5],
  },
  {
    id: 14,
    key: 'snow',
    category: 'nature',
    rarity: 'common',
    preferredTool: 'shovel',
    hardness: 1,
    ru: 'Снежок',
    kz: 'Қар',
    colorHex: '#F1F5F9',
    tiles: [6, 6, 6],
  },
  {
    id: 21,
    key: 'clay',
    category: 'minerals',
    rarity: 'common',
    preferredTool: 'shovel',
    hardness: 1,
    ru: 'Глина',
    kz: 'Саз балшық',
    colorHex: '#B8C4D4',
    tiles: [22, 22, 22],
  },
  {
    id: 22,
    key: 'coal_ore',
    category: 'minerals',
    rarity: 'common',
    preferredTool: 'pickaxe',
    hardness: 2,
    ru: 'Угольная руда',
    kz: 'Көмір кені',
    colorHex: '#475569',
    tiles: [23, 23, 23],
  },
  {
    id: 23,
    key: 'iron_ore',
    category: 'minerals',
    rarity: 'rare',
    preferredTool: 'pickaxe',
    hardness: 2,
    ru: 'Железная руда',
    kz: 'Темір кені',
    colorHex: '#CBD5E1',
    topColorHex: '#FDBA74',
    tiles: [24, 24, 24],
  },
  {
    id: 12,
    key: 'gold',
    category: 'minerals',
    rarity: 'rare',
    preferredTool: 'pickaxe',
    hardness: 3,
    ru: 'Золотой блок',
    kz: 'Алтын блок',
    colorHex: '#FBBF24',
    tiles: [16, 16, 16],
  },
  {
    id: 24,
    key: 'diamond_ore',
    category: 'minerals',
    rarity: 'magic',
    preferredTool: 'pickaxe',
    hardness: 3,
    ru: 'Алмазный минерал',
    kz: 'Алмас минералы',
    colorHex: '#22D3EE',
    isGlowing: true,
    tiles: [25, 25, 25],
  },
  {
    id: 4,
    key: 'oak_log',
    category: 'wood',
    rarity: 'common',
    preferredTool: 'axe',
    hardness: 2,
    ru: 'Бревно дуба',
    kz: 'Емен бөренесі',
    colorHex: '#8B5A3C',
    topColorHex: '#D6A87C',
    tiles: [7, 8, 7],
  },
  {
    id: 5,
    key: 'oak_leaves',
    category: 'wood',
    rarity: 'common',
    preferredTool: 'axe',
    hardness: 1,
    ru: 'Листва дерева',
    kz: 'Ағаш жапырағы',
    colorHex: '#34B558',
    tiles: [9, 9, 9],
  },
  {
    id: 6,
    key: 'planks',
    category: 'wood',
    rarity: 'common',
    preferredTool: 'axe',
    hardness: 1,
    ru: 'Доски',
    kz: 'Тақтай',
    colorHex: '#C98A4B',
    tiles: [10, 10, 10],
  },
  {
    id: 20,
    key: 'flower_block',
    category: 'nature',
    rarity: 'common',
    preferredTool: 'hand',
    hardness: 1,
    ru: 'Цветочный куст',
    kz: 'Гүлді бұта',
    colorHex: '#4ADE80',
    topColorHex: '#F472B6',
    tiles: [11, 9, 2],
  },
  {
    id: 28,
    key: 'stairs_wood',
    category: 'wood',
    rarity: 'common',
    preferredTool: 'axe',
    hardness: 1,
    ru: 'Резная ступенька',
    kz: 'Баспалдақ ағаш',
    colorHex: '#D99B58',
    tiles: [29, 29, 10],
  },
  {
    id: 29,
    key: 'door_block',
    category: 'wood',
    rarity: 'rare',
    preferredTool: 'axe',
    hardness: 1,
    ru: 'Дверь-арка',
    kz: 'Есік-қақпа',
    colorHex: '#A1622B',
    isInteractive: 'door',
    tiles: [10, 30, 10],
  },
  {
    id: 35,
    key: 'workbench_block',
    category: 'wood',
    rarity: 'rare',
    preferredTool: 'axe',
    hardness: 2,
    ru: 'Рабочий верстак',
    kz: 'Шебер үстелі',
    colorHex: '#C27D38',
    topColorHex: '#F59E0B',
    isInteractive: 'workbench',
    tiles: [36, 37, 10],
  },
  {
    id: 36,
    key: 'furnace_block',
    category: 'building',
    rarity: 'rare',
    preferredTool: 'pickaxe',
    hardness: 2,
    ru: 'Волшебная печь',
    kz: 'Сиқырлы пеш',
    colorHex: '#64748B',
    topColorHex: '#F97316',
    isGlowing: true,
    isInteractive: 'furnace',
    tiles: [3, 38, 3],
  },
  {
    id: 7,
    key: 'brick',
    category: 'building',
    rarity: 'common',
    preferredTool: 'pickaxe',
    hardness: 2,
    ru: 'Красный кирпич',
    kz: 'Қызыл кірпіш',
    colorHex: '#DF5D44',
    tiles: [12, 12, 12],
  },
  {
    id: 8,
    key: 'roof_tile',
    category: 'building',
    rarity: 'common',
    preferredTool: 'pickaxe',
    hardness: 1,
    ru: 'Черепица крыши',
    kz: 'Шатыр',
    colorHex: '#F97316',
    tiles: [13, 13, 13],
  },
  {
    id: 18,
    key: 'cobblestone',
    category: 'building',
    rarity: 'common',
    preferredTool: 'pickaxe',
    hardness: 2,
    ru: 'Брусчатка',
    kz: 'Тас төсем',
    colorHex: '#CBD5E1',
    tiles: [14, 14, 14],
  },
  {
    id: 25,
    key: 'marble',
    category: 'building',
    rarity: 'rare',
    preferredTool: 'pickaxe',
    hardness: 2,
    ru: 'Белый мрамор',
    kz: 'Ақ мәрмәр',
    colorHex: '#F8FAFC',
    tiles: [26, 26, 26],
  },
  {
    id: 27,
    key: 'pillar_stone',
    category: 'building',
    rarity: 'rare',
    preferredTool: 'pickaxe',
    hardness: 2,
    ru: 'Дворцовая колонна',
    kz: 'Сарай бағаны',
    colorHex: '#E2E8F0',
    tiles: [26, 28, 26],
  },
  {
    id: 11,
    key: 'glass',
    category: 'building',
    rarity: 'common',
    preferredTool: 'pickaxe',
    hardness: 1,
    ru: 'Хрустальное стекло',
    kz: 'Шыны блок',
    colorHex: '#93C5FD',
    isTransparent: true,
    tiles: [15, 15, 15],
  },
  {
    id: 26,
    key: 'stained_glass',
    category: 'building',
    rarity: 'rare',
    preferredTool: 'pickaxe',
    hardness: 1,
    ru: 'Цветной витраж',
    kz: 'Түрлі-түсті витраж',
    colorHex: '#F472B6',
    isTransparent: true,
    tiles: [27, 27, 27],
  },
  {
    id: 13,
    key: 'lantern',
    category: 'magic',
    rarity: 'rare',
    preferredTool: 'pickaxe',
    hardness: 1,
    ru: 'Фонарик-светильник',
    kz: 'Сиқырлы шам',
    colorHex: '#FDE047',
    isGlowing: true,
    tiles: [17, 17, 17],
  },
  {
    id: 17,
    key: 'crystal',
    category: 'magic',
    rarity: 'magic',
    preferredTool: 'pickaxe',
    hardness: 2,
    ru: 'Магический кристалл',
    kz: 'Сиқырлы кристал',
    colorHex: '#A855F7',
    isGlowing: true,
    tiles: [20, 20, 20],
  },
  {
    id: 30,
    key: 'rainbow_block',
    category: 'magic',
    rarity: 'magic',
    preferredTool: 'hand',
    hardness: 1,
    ru: 'Радужный блок',
    kz: 'Кемпірқосақ блогы',
    colorHex: '#FB7185',
    topColorHex: '#38BDF8',
    isGlowing: true,
    tiles: [31, 31, 31],
  },
  {
    id: 34,
    key: 'portal_block',
    category: 'magic',
    rarity: 'magic',
    preferredTool: 'pickaxe',
    hardness: 2,
    ru: 'Волшебный портал',
    kz: 'Сиқырлы портал',
    colorHex: '#7C3AED',
    isGlowing: true,
    isInteractive: 'portal',
    tiles: [35, 35, 35],
  },
  {
    id: 15,
    key: 'pastel_pink',
    category: 'kids',
    rarity: 'common',
    preferredTool: 'hand',
    hardness: 1,
    ru: 'Розовый замок',
    kz: 'Қызғылт блок',
    colorHex: '#F472B6',
    tiles: [18, 18, 18],
  },
  {
    id: 16,
    key: 'pastel_blue',
    category: 'kids',
    rarity: 'common',
    preferredTool: 'hand',
    hardness: 1,
    ru: 'Небесный блок',
    kz: 'Аспан көк блок',
    colorHex: '#38BDF8',
    tiles: [19, 19, 19],
  },
  {
    id: 19,
    key: 'wool_yellow',
    category: 'kids',
    rarity: 'common',
    preferredTool: 'hand',
    hardness: 1,
    ru: 'Солнечный блок',
    kz: 'Күн сары блок',
    colorHex: '#FACC15',
    tiles: [21, 21, 21],
  },
  {
    id: 31,
    key: 'star_block',
    category: 'kids',
    rarity: 'magic',
    preferredTool: 'hand',
    hardness: 1,
    ru: 'Блок-звезда',
    kz: 'Жұлдыз блогы',
    colorHex: '#FBBF24',
    isGlowing: true,
    tiles: [32, 32, 32],
  },
  {
    id: 32,
    key: 'heart_block',
    category: 'kids',
    rarity: 'magic',
    preferredTool: 'hand',
    hardness: 1,
    ru: 'Блок-сердечко',
    kz: 'Жүрекше блогы',
    colorHex: '#FB7185',
    isGlowing: true,
    tiles: [33, 33, 33],
  },
  {
    id: 33,
    key: 'smiley_block',
    category: 'kids',
    rarity: 'rare',
    preferredTool: 'hand',
    hardness: 1,
    ru: 'Весёлый смайлик',
    kz: 'Көңілді смайлик',
    colorHex: '#FDE047',
    tiles: [21, 34, 21],
  },
];

export const VOXEL_META_MAP: Record<number, VoxelBlockMeta> = Object.fromEntries(
  VOXEL_BLOCKS.map((b) => [b.id, b]),
);

export const DEFAULT_VOXEL_HOTBAR: VoxelTypeId[] = [1, 6, 7, 25, 8, 11, 13, 30, 31];

export function getVoxelMeta(id: VoxelTypeId): VoxelBlockMeta | null {
  if (id === 0) return null;
  return VOXEL_META_MAP[id] ?? null;
}

export function isVoxelTransparent(id: VoxelTypeId): boolean {
  return Boolean(VOXEL_META_MAP[id]?.isTransparent);
}

export function isVoxelSolid(id: VoxelTypeId): boolean {
  if (id === 0) return false;
  return id !== 10; // Water is non-solid swim/walk-through; everything else is solid
}

export function isVoxelWater(id: VoxelTypeId): boolean {
  return id === 10;
}

/** Map legacy blueprint BlockItem into VoxelTypeId for seamless 3D blueprint stamping */
export function mapLegacyBlockToVoxel(block: Omit<BlockItem, 'id'>): VoxelTypeId {
  if (block.shape === 'lantern') return 13;
  if (block.shape === 'window_lit' || block.materialKind === 'glass') return 11;
  if (block.shape === 'roof_tile' || block.shape === 'slope') return 8;
  if (block.shape === 'flower_bed' || block.shape === 'cylinder') return 20;
  if (block.shape === 'pet_bed') return 15;
  if (block.shape === 'door_gate') return 29;
  if (block.shape === 'stairs') return 28;
  if (block.materialKind === 'wood' || block.shape === 'bridge_plank' || block.shape === 'fence' || block.shape === 'chest_decor') {
    return 6;
  }
  if (block.materialKind === 'gold' || block.shape === 'cone') return 12;
  if (block.shape === 'column') return 27;
  if (block.materialKind === 'stone' || block.shape === 'arch' || block.shape === 'battlement') {
    return block.colorHex.toUpperCase() === '#A855F7' ? 17 : 18;
  }
  if (block.materialKind === 'grass') return 1;
  return 7;
}
