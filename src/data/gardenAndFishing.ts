import {
  FishSpeciesId,
  GardenCropId,
  GardenPlotState,
  HouseInteriorConfig,
  HouseInteriorFurnitureId,
  HouseInteriorThemeId,
  WorldId,
} from '../types/game';

export interface CropMeta {
  id: GardenCropId;
  ru: string;
  kz: string;
  emoji: string;
  colorHex: string;
  leafHex: string;
  rewardStars: number;
}

export const GARDEN_CROPS: CropMeta[] = [
  {
    id: 'carrot',
    ru: 'Морковка',
    kz: 'Сәбіз',
    emoji: '🥕',
    colorHex: '#F97316',
    leafHex: '#22C55E',
    rewardStars: 2,
  },
  {
    id: 'strawberry',
    ru: 'Клубника',
    kz: 'Құлпынай',
    emoji: '🍓',
    colorHex: '#EF4444',
    leafHex: '#16A34A',
    rewardStars: 3,
  },
  {
    id: 'pumpkin',
    ru: 'Тыква',
    kz: 'Асқабақ',
    emoji: '🎃',
    colorHex: '#EA580C',
    leafHex: '#15803D',
    rewardStars: 3,
  },
  {
    id: 'sunflower',
    ru: 'Подсолнух',
    kz: 'Күнбағыс',
    emoji: '🌻',
    colorHex: '#FACC15',
    leafHex: '#22C55E',
    rewardStars: 2,
  },
];

export const DEFAULT_GARDEN_PLOTS: GardenPlotState[] = [
  { id: 'farm_plot_1', worldId: 'farm', x: -5.2, z: 3.4, cropId: 'carrot', stage: 2, wateredCount: 1, updatedAt: 1 },
  { id: 'farm_plot_2', worldId: 'farm', x: -2.9, z: 3.4, cropId: 'strawberry', stage: 1, wateredCount: 0, updatedAt: 1 },
  { id: 'farm_plot_3', worldId: 'farm', x: -5.2, z: 5.5, cropId: null, stage: 0, wateredCount: 0, updatedAt: 1 },
  { id: 'farm_plot_4', worldId: 'farm', x: -2.9, z: 5.5, cropId: 'sunflower', stage: 3, wateredCount: 2, updatedAt: 1 },
  { id: 'city_plot_1', worldId: 'family_city', x: -5.4, z: 5.6, cropId: 'strawberry', stage: 2, wateredCount: 1, updatedAt: 1 },
  { id: 'city_plot_2', worldId: 'family_city', x: -3.2, z: 5.6, cropId: null, stage: 0, wateredCount: 0, updatedAt: 1 },
];

export interface FishMeta {
  id: FishSpeciesId;
  ru: string;
  kz: string;
  emoji: string;
  colorHex: string;
  accentHex: string;
  minSizeCm: number;
  maxSizeCm: number;
  rarityWeight: number;
  rewardStars: number;
}

export const FISH_SPECIES: FishMeta[] = [
  {
    id: 'goldfish',
    ru: 'Золотая рыбка',
    kz: 'Алтын балық',
    emoji: '🐠',
    colorHex: '#F59E0B',
    accentHex: '#FDE047',
    minSizeCm: 12,
    maxSizeCm: 24,
    rarityWeight: 32,
    rewardStars: 2,
  },
  {
    id: 'rainbow_carp',
    ru: 'Радужный карп',
    kz: 'Кемпірқосақ сазан',
    emoji: '🐟',
    colorHex: '#38BDF8',
    accentHex: '#F472B6',
    minSizeCm: 18,
    maxSizeCm: 36,
    rarityWeight: 24,
    rewardStars: 2,
  },
  {
    id: 'star_trout',
    ru: 'Звёздная форель',
    kz: 'Жұлдызды бахтах',
    emoji: '🐡',
    colorHex: '#34D399',
    accentHex: '#A7F3D0',
    minSizeCm: 20,
    maxSizeCm: 42,
    rarityWeight: 18,
    rewardStars: 3,
  },
  {
    id: 'pearl_clownfish',
    ru: 'Жемчужный клоун',
    kz: 'Інжу балық',
    emoji: '🧡',
    colorHex: '#FB7185',
    accentHex: '#FFFFFF',
    minSizeCm: 10,
    maxSizeCm: 20,
    rarityWeight: 14,
    rewardStars: 3,
  },
  {
    id: 'moon_koi',
    ru: 'Лунный кои',
    kz: 'Айлы кои',
    emoji: '🌙',
    colorHex: '#818CF8',
    accentHex: '#FEF08A',
    minSizeCm: 24,
    maxSizeCm: 48,
    rarityWeight: 8,
    rewardStars: 4,
  },
  {
    id: 'coral_angel',
    ru: 'Коралловый ангел',
    kz: 'Маржан періштесі',
    emoji: '✨',
    colorHex: '#EC4899',
    accentHex: '#22D3EE',
    minSizeCm: 16,
    maxSizeCm: 32,
    rarityWeight: 4,
    rewardStars: 5,
  },
];

export function pickRandomFish(): { meta: FishMeta; sizeCm: number } {
  const totalWeight = FISH_SPECIES.reduce((sum, f) => sum + f.rarityWeight, 0);
  let r = Math.random() * totalWeight;
  let chosen = FISH_SPECIES[0];
  for (const fish of FISH_SPECIES) {
    r -= fish.rarityWeight;
    if (r <= 0) {
      chosen = fish;
      break;
    }
  }
  const sizeCm = Math.round(
    chosen.minSizeCm + Math.random() * (chosen.maxSizeCm - chosen.minSizeCm),
  );
  return { meta: chosen, sizeCm };
}

export interface FishingZoneSpot {
  worldId: WorldId;
  x: number;
  z: number;
  bobberTargetX: number;
  bobberTargetZ: number;
  radius: number;
}

export const FISHING_SPOTS: FishingZoneSpot[] = [
  { worldId: 'family_city', x: 0, z: 0, bobberTargetX: 1.1, bobberTargetZ: 0.9, radius: 4.5 },
  { worldId: 'farm', x: 6.2, z: -2.2, bobberTargetX: 7.4, bobberTargetZ: -3.2, radius: 5.0 },
  { worldId: 'dino_valley', x: 5.5, z: 3.5, bobberTargetX: 7.2, bobberTargetZ: 4.4, radius: 5.2 },
  { worldId: 'underwater', x: 0, z: 0, bobberTargetX: 2.2, bobberTargetZ: 2.2, radius: 14 },
];

export interface PatrolLostItemMeta {
  id: string;
  ru: string;
  kz: string;
  x: number;
  z: number;
  colorHex: string;
  kind: 'parcel' | 'cone' | 'cart';
}

export const CITY_PATROL_ITEMS: PatrolLostItemMeta[] = [
  { id: 'patrol_parcel', ru: 'Потерянная посылка', kz: 'Жоғалған сәлемдеме', x: -11.5, z: 8.4, colorHex: '#F59E0B', kind: 'parcel' },
  { id: 'patrol_cone', ru: 'Дорожный конус', kz: 'Жол конусы', x: 11.4, z: 7.2, colorHex: '#F97316', kind: 'cone' },
  { id: 'patrol_cart', ru: 'Сбежавшая тележка', kz: 'Қашқан арбаша', x: 1.5, z: -11.2, colorHex: '#38BDF8', kind: 'cart' },
];

export const POLICE_STATION_DROP_POS = { x: 7.2, z: -4.2 };

export interface CraneCargoMeta {
  id: string;
  ru: string;
  kz: string;
  x: number;
  z: number;
  padX: number;
  padZ: number;
  colorHex: string;
}

export const CONSTRUCTION_CRANE_ORIGIN = { x: -7.5, z: -5.5 };

export const CONSTRUCTION_CARGO_CRATES: CraneCargoMeta[] = [
  { id: 'crate_gold', ru: 'Золотой модуль', kz: 'Алтын модуль', x: -3.2, z: -5.5, padX: -7.5, padZ: -1.2, colorHex: '#F59E0B' },
  { id: 'crate_sky', ru: 'Голубая балка', kz: 'Көк арқалық', x: -7.5, padX: -11.8, z: -9.8, padZ: -5.5, colorHex: '#0EA5E9' },
  { id: 'crate_rose', ru: 'Крыша башни', kz: 'Мұнара шатыры', x: -11.2, z: -2.0, padX: -3.5, padZ: -2.0, colorHex: '#EC4899' },
];

export interface HouseThemeMeta {
  id: HouseInteriorThemeId;
  ru: string;
  kz: string;
  wallBg: string;
  trimBg: string;
  floorBg: string;
}

export const HOUSE_INTERIOR_THEMES: HouseThemeMeta[] = [
  { id: 'warm_cream', ru: 'Тёплый уют', kz: 'Жылы жайлылық', wallBg: '#FEF3C7', trimBg: '#F59E0B', floorBg: '#D97706' },
  { id: 'sky_blue', ru: 'Небесная мечта', kz: 'Аспан арманы', wallBg: '#E0F2FE', trimBg: '#0EA5E9', floorBg: '#92400E' },
  { id: 'peach_sunset', ru: 'Персиковый закат', kz: 'Шабдалы шапақ', wallBg: '#FFEDD5', trimBg: '#FB7185', floorBg: '#B45309' },
  { id: 'mint_forest', ru: 'Лесная свежесть', kz: 'Орман самалы', wallBg: '#DCFCE7', trimBg: '#10B981', floorBg: '#854D0E' },
];

export interface HouseFurnitureMeta {
  id: HouseInteriorFurnitureId;
  ru: string;
  kz: string;
  emoji: string;
}

export const HOUSE_FURNITURE_CATALOG: HouseFurnitureMeta[] = [
  { id: 'desk', ru: 'Стол мастера', kz: 'Шебер үстелі', emoji: '🪑' },
  { id: 'bookshelf', ru: 'Книжный шкаф', kz: 'Кітап сөресі', emoji: '📚' },
  { id: 'toy_chest', ru: 'Сундук игрушек', kz: 'Ойыншық сандығы', emoji: '🧸' },
  { id: 'aquarium', ru: 'Аквариум с рыбкой', kz: 'Балықты аквариум', emoji: '🐠' },
  { id: 'plant_pot', ru: 'Волшебный цветок', kz: 'Сиқырлы гүл', emoji: '🪴' },
];

export function createDefaultHouseInteriors(): Record<'salim_house' | 'safina_house', HouseInteriorConfig> {
  return {
    salim_house: {
      houseKey: 'salim_house',
      wallTheme: 'sky_blue',
      rugColorHex: '#38BDF8',
      bedColorHex: '#2563EB',
      furniture: ['desk', 'bookshelf', 'aquarium'],
      hungPhotoId: 'mb_welcome',
      petInside: true,
      updatedAt: 1,
    },
    safina_house: {
      houseKey: 'safina_house',
      wallTheme: 'peach_sunset',
      rugColorHex: '#F472B6',
      bedColorHex: '#EC4899',
      furniture: ['toy_chest', 'plant_pot', 'bookshelf'],
      hungPhotoId: 'mb_welcome',
      petInside: true,
      updatedAt: 1,
    },
  };
}
