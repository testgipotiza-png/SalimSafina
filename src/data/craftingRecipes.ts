import { PreferredToolType } from './voxelCatalog';
import { HarvestToolId, VoxelTypeId } from '../types/game';

export interface HarvestToolMeta {
  id: HarvestToolId;
  ru: string;
  kz: string;
  descRu: string;
  descKz: string;
  colorHex: string;
  preferredMatches: PreferredToolType[];
  harvestBonus: number;
  areaBreakRadius?: number;
}

export const HARVEST_TOOLS_META: HarvestToolMeta[] = [
  {
    id: 'hand',
    ru: 'Рука строителя',
    kz: 'Құрылысшы қолы',
    descRu: 'Собирает любые простые блоки и цветы',
    descKz: 'Қарапайым блоктар мен гүлдерді жинайды',
    colorHex: '#FBBF24',
    preferredMatches: ['hand'],
    harvestBonus: 1,
  },
  {
    id: 'shovel',
    ru: 'Сапёрная лопата',
    kz: 'Күрек',
    descRu: 'Быстро копает землю, песок, снег и глину (+2 блока)',
    descKz: 'Топырақ, құм, қар және сазды тез қазады (+2)',
    colorHex: '#38BDF8',
    preferredMatches: ['shovel'],
    harvestBonus: 2,
  },
  {
    id: 'axe',
    ru: 'Плотницкий топор',
    kz: 'Балта',
    descRu: 'Добывает дуб, листву и деревянные блоки (+2 блока)',
    descKz: 'Емен, жапырақ және ағаш блоктарды тез алады (+2)',
    colorHex: '#C27D38',
    preferredMatches: ['axe'],
    harvestBonus: 2,
  },
  {
    id: 'wooden_pickaxe',
    ru: 'Деревянная кирка',
    kz: 'Ағаш қайла',
    descRu: 'Первая кирка для камня и угольной руды (+1)',
    descKz: 'Тас пен көмір кеніне арналған алғашқы қайла (+1)',
    colorHex: '#CA8A4B',
    preferredMatches: ['pickaxe'],
    harvestBonus: 2,
  },
  {
    id: 'stone_pickaxe',
    ru: 'Каменная кирка',
    kz: 'Тас қайла',
    descRu: 'Крепкая кирка для железа, кирпича и мрамора (+2)',
    descKz: 'Темір, кірпіш және мәрмәрға арналған берік қайла (+2)',
    colorHex: '#94A3B8',
    preferredMatches: ['pickaxe'],
    harvestBonus: 3,
  },
  {
    id: 'iron_pickaxe',
    ru: 'Железная кирка',
    kz: 'Темір қайла',
    descRu: 'Добывает золото и алмазы (+3)',
    descKz: 'Алтын мен алмастарды өндіреді (+3)',
    colorHex: '#CBD5E1',
    preferredMatches: ['pickaxe'],
    harvestBonus: 4,
  },
  {
    id: 'gold_pickaxe',
    ru: 'Золотая кирка',
    kz: 'Алтын қайла',
    descRu: 'Солнечная кирка удачи (+4 ресурса)',
    descKz: 'Сәттілік сыйлайтын алтын қайла (+4)',
    colorHex: '#FACC15',
    preferredMatches: ['pickaxe'],
    harvestBonus: 5,
  },
  {
    id: 'magic_pickaxe',
    ru: 'Магическая кирка',
    kz: 'Сиқырлы қайла',
    descRu: 'Мощная кирка: ломает мини-область и даёт +5 ресурсов!',
    descKz: 'Күшті қайла: маңайын да бұзып, +5 ресурс береді!',
    colorHex: '#A855F7',
    preferredMatches: ['pickaxe', 'shovel', 'axe', 'hand'],
    harvestBonus: 6,
    areaBreakRadius: 1,
  },
];

export interface CraftingIngredient {
  voxelId: VoxelTypeId;
  count: number;
}

export interface CraftingRecipe {
  id: string;
  ru: string;
  kz: string;
  ingredients: CraftingIngredient[];
  outputKind: 'block' | 'tool';
  outputVoxelId?: VoxelTypeId;
  outputCount?: number;
  outputToolId?: HarvestToolId;
  station: 'hand' | 'workbench' | 'furnace';
}

export const CRAFTING_RECIPES: CraftingRecipe[] = [
  {
    id: 'craft_planks',
    ru: 'Доски (4 шт.)',
    kz: 'Тақтай (4 дана)',
    ingredients: [{ voxelId: 4, count: 1 }],
    outputKind: 'block',
    outputVoxelId: 6,
    outputCount: 4,
    station: 'hand',
  },
  {
    id: 'craft_workbench',
    ru: 'Рабочий верстак',
    kz: 'Шебер үстелі',
    ingredients: [{ voxelId: 6, count: 4 }],
    outputKind: 'block',
    outputVoxelId: 35,
    outputCount: 1,
    station: 'hand',
  },
  {
    id: 'craft_furnace',
    ru: 'Волшебная печь',
    kz: 'Сиқырлы пеш',
    ingredients: [{ voxelId: 3, count: 4 }],
    outputKind: 'block',
    outputVoxelId: 36,
    outputCount: 1,
    station: 'workbench',
  },
  {
    id: 'craft_wood_pickaxe',
    ru: 'Деревянная кирка',
    kz: 'Ағаш қайла',
    ingredients: [{ voxelId: 6, count: 3 }],
    outputKind: 'tool',
    outputToolId: 'wooden_pickaxe',
    station: 'workbench',
  },
  {
    id: 'craft_stone_pickaxe',
    ru: 'Каменная кирка',
    kz: 'Тас қайла',
    ingredients: [
      { voxelId: 3, count: 3 },
      { voxelId: 6, count: 2 },
    ],
    outputKind: 'tool',
    outputToolId: 'stone_pickaxe',
    station: 'workbench',
  },
  {
    id: 'craft_iron_pickaxe',
    ru: 'Железная кирка',
    kz: 'Темір қайла',
    ingredients: [
      { voxelId: 23, count: 3 },
      { voxelId: 6, count: 2 },
    ],
    outputKind: 'tool',
    outputToolId: 'iron_pickaxe',
    station: 'workbench',
  },
  {
    id: 'craft_gold_pickaxe',
    ru: 'Золотая кирка',
    kz: 'Алтын қайла',
    ingredients: [
      { voxelId: 12, count: 2 },
      { voxelId: 6, count: 2 },
    ],
    outputKind: 'tool',
    outputToolId: 'gold_pickaxe',
    station: 'workbench',
  },
  {
    id: 'craft_magic_pickaxe',
    ru: 'Магическая кирка',
    kz: 'Сиқырлы қайла',
    ingredients: [
      { voxelId: 24, count: 2 },
      { voxelId: 17, count: 2 },
    ],
    outputKind: 'tool',
    outputToolId: 'magic_pickaxe',
    station: 'workbench',
  },
  {
    id: 'craft_stairs',
    ru: 'Резные ступеньки (4 шт.)',
    kz: 'Баспалдақ (4 дана)',
    ingredients: [{ voxelId: 6, count: 3 }],
    outputKind: 'block',
    outputVoxelId: 28,
    outputCount: 4,
    station: 'workbench',
  },
  {
    id: 'craft_door',
    ru: 'Дверь-арка (2 шт.)',
    kz: 'Есік-қақпа (2 дана)',
    ingredients: [{ voxelId: 6, count: 4 }],
    outputKind: 'block',
    outputVoxelId: 29,
    outputCount: 2,
    station: 'workbench',
  },
  {
    id: 'craft_cobble',
    ru: 'Брусчатка (4 шт.)',
    kz: 'Тас төсем (4 дана)',
    ingredients: [{ voxelId: 3, count: 2 }],
    outputKind: 'block',
    outputVoxelId: 18,
    outputCount: 4,
    station: 'workbench',
  },
  {
    id: 'craft_brick',
    ru: 'Красный кирпич (4 шт.)',
    kz: 'Қызыл кірпіш (4 дана)',
    ingredients: [
      { voxelId: 21, count: 2 },
      { voxelId: 22, count: 1 },
    ],
    outputKind: 'block',
    outputVoxelId: 7,
    outputCount: 4,
    station: 'furnace',
  },
  {
    id: 'craft_glass',
    ru: 'Хрустальное стекло (4 шт.)',
    kz: 'Шыны блок (4 дана)',
    ingredients: [
      { voxelId: 9, count: 2 },
      { voxelId: 22, count: 1 },
    ],
    outputKind: 'block',
    outputVoxelId: 11,
    outputCount: 4,
    station: 'furnace',
  },
  {
    id: 'craft_marble',
    ru: 'Белый мрамор (4 шт.)',
    kz: 'Ақ мәрмәр (4 дана)',
    ingredients: [
      { voxelId: 3, count: 2 },
      { voxelId: 23, count: 1 },
    ],
    outputKind: 'block',
    outputVoxelId: 25,
    outputCount: 4,
    station: 'furnace',
  },
  {
    id: 'craft_pillar',
    ru: 'Дворцовая колонна (4 шт.)',
    kz: 'Сарай бағаны (4 дана)',
    ingredients: [{ voxelId: 25, count: 2 }],
    outputKind: 'block',
    outputVoxelId: 27,
    outputCount: 4,
    station: 'workbench',
  },
  {
    id: 'craft_stained_glass',
    ru: 'Цветной витраж (4 шт.)',
    kz: 'Түрлі-түсті витраж (4 дана)',
    ingredients: [
      { voxelId: 11, count: 2 },
      { voxelId: 20, count: 1 },
    ],
    outputKind: 'block',
    outputVoxelId: 26,
    outputCount: 4,
    station: 'workbench',
  },
  {
    id: 'craft_lantern',
    ru: 'Фонарик-светильник (4 шт.)',
    kz: 'Сиқырлы шам (4 дана)',
    ingredients: [
      { voxelId: 22, count: 1 },
      { voxelId: 11, count: 1 },
    ],
    outputKind: 'block',
    outputVoxelId: 13,
    outputCount: 4,
    station: 'workbench',
  },
  {
    id: 'craft_rainbow',
    ru: 'Радужный блок (4 шт.)',
    kz: 'Кемпірқосақ блогы (4 дана)',
    ingredients: [
      { voxelId: 20, count: 2 },
      { voxelId: 17, count: 1 },
    ],
    outputKind: 'block',
    outputVoxelId: 30,
    outputCount: 4,
    station: 'workbench',
  },
  {
    id: 'craft_star_block',
    ru: 'Блок-звезда (4 шт.)',
    kz: 'Жұлдыз блогы (4 дана)',
    ingredients: [
      { voxelId: 12, count: 1 },
      { voxelId: 17, count: 1 },
    ],
    outputKind: 'block',
    outputVoxelId: 31,
    outputCount: 4,
    station: 'workbench',
  },
  {
    id: 'craft_heart_block',
    ru: 'Блок-сердечко (4 шт.)',
    kz: 'Жүрекше блогы (4 дана)',
    ingredients: [
      { voxelId: 20, count: 1 },
      { voxelId: 15, count: 1 },
    ],
    outputKind: 'block',
    outputVoxelId: 32,
    outputCount: 4,
    station: 'workbench',
  },
  {
    id: 'craft_portal',
    ru: 'Волшебный портал (2 шт.)',
    kz: 'Сиқырлы портал (2 дана)',
    ingredients: [
      { voxelId: 24, count: 1 },
      { voxelId: 17, count: 2 },
    ],
    outputKind: 'block',
    outputVoxelId: 34,
    outputCount: 2,
    station: 'workbench',
  },
];

export function canCraftRecipe(
  recipe: CraftingRecipe,
  collectedCounts: Record<number, number>,
): boolean {
  return recipe.ingredients.every((ing) => (collectedCounts[ing.voxelId] ?? 0) >= ing.count);
}

export function getHarvestToolMeta(id: HarvestToolId): HarvestToolMeta {
  return HARVEST_TOOLS_META.find((t) => t.id === id) ?? HARVEST_TOOLS_META[0];
}

export function getHarvestYieldCount(
  toolId: HarvestToolId,
  preferredTool: PreferredToolType,
): number {
  const meta = getHarvestToolMeta(toolId);
  if (meta.preferredMatches.includes(preferredTool)) {
    return meta.harvestBonus;
  }
  return 1;
}
