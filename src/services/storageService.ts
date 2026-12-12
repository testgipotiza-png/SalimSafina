import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { INITIAL_CITY_BUILDINGS } from '../data/worldsData';
import { DEFAULT_VOXEL_HOTBAR } from '../data/voxelCatalog';
import {
  createDefaultHouseInteriors,
  DEFAULT_GARDEN_PLOTS,
} from '../data/gardenAndFishing';
import {
  AutoFactoryOrderState,
  BackpackToolId,
  CharacterMemoryItem,
  ChildProfile,
  CityBlueprint,
  CustomAvatarConfig,
  CustomRobotConfig,
  CustomUserWorld,
  CustomVehicleModel,
  FamilySettings,
  FishingCatchRecord,
  FishSpeciesId,
  GardenPlotState,
  HarvestInventory,
  HeroCustomizationState,
  HouseInteriorConfig,
  MagicBookEntry,
  MagicSpawnedObject,
  PlacedBuilding,
  SavedBlockBuild,
  SettledAnimal,
  StoryCampaignProgress,
  VoxelWorldState,
  WorldId,
} from '../types/game';
import { auth, db, handleFirestoreError, OperationType } from './firebaseClient';

const STORAGE_KEY = 'salim_safina_magic_world_v1';
const BACKUP_STORAGE_KEY = 'salim_safina_magic_world_backup_v1';
const IDB_NAME = 'salim_safina_magic_world_db';
const IDB_STORE = 'save_snapshots';

export const ALL_WORLD_IDS: WorldId[] = [
  'family_city',
  'dino_valley',
  'magic_kingdom',
  'construction_city',
  'block_workshop',
  'vehicle_factory',
  'robot_workshop',
  'puzzles',
  'underwater',
  'space',
  'farm',
  'vet_clinic',
  'insects_nature',
  'transport',
  'creative',
  'science',
  'adventures',
];

export interface LocalGameState {
  version: number;
  settings: FamilySettings;
  profiles: Record<'salim' | 'safina', ChildProfile>;
  buildings: PlacedBuilding[];
  buildingHistory: PlacedBuilding[][];
  buildingRedoStack: PlacedBuilding[][];
  blueprints: CityBlueprint[];
  blockBuilds: SavedBlockBuild[];
  customAvatars: CustomAvatarConfig[];
  customVehicles: CustomVehicleModel[];
  customRobot: CustomRobotConfig;
  magicSpawnedObjects: MagicSpawnedObject[];
  magicBook: MagicBookEntry[];
  customWorlds: CustomUserWorld[];
  characterMemories: CharacterMemoryItem[];
  campaign: Record<'salim' | 'safina', StoryCampaignProgress>;
  worldLevelProgress: Record<'salim' | 'safina', Record<string, number>>;
  worldStageStepProgress: Record<'salim' | 'safina', Record<string, number>>;
  completedFriendRequests: string[];
  backpackItems: Record<'salim' | 'safina', BackpackToolId[]>;
  equippedToolId: Record<'salim' | 'safina', BackpackToolId | null>;
  settledAnimals: SettledAnimal[];
  unlockedArcadeModes: string[];
  voxelWorld: VoxelWorldState;
  heroCustomization: HeroCustomizationState;
  gardenPlots: GardenPlotState[];
  harvestInventory: HarvestInventory;
  fishingCollection: Partial<Record<FishSpeciesId, FishingCatchRecord>>;
  houseInteriors: Record<'salim_house' | 'safina_house', HouseInteriorConfig>;
  policePatrolCompletedIds: string[];
  craneDeliveredCrateIds: string[];
  autoFactoryOrder: AutoFactoryOrderState;
  vetHealedIds: string[];
  observedInsectIds: string[];
  robotTasks: Record<string, string>;
  underwaterQuestIds: string[];
  dinoQuestIds: string[];
  constructionStage: number;
  completedVehicleMissionIds: string[];
  dinoCycleAuto: boolean;
  removedWorldObjectIds?: Record<string, string[]>;
  hasSavedSession: boolean;
  lastSyncedAt: number | null;
}

export function createDefaultState(): LocalGameState {
  const defaultAvatars: CustomAvatarConfig[] = [
    {
      id: 'avatar_salim_default',
      ownerChild: 'salim',
      name: 'Салим Исследователь',
      species: 'boy',
      skinOrBodyColor: '#FDE0C2',
      hairStyle: 'short',
      hairColor: '#3B281E',
      outfitStyle: 'explorer',
      outfitColor: '#0284C7',
      accessory: 'visor',
      voicePreset: 'curious',
      voicePitch: 1.08,
      voiceSpeed: 0.96,
      createdAt: 1,
    },
    {
      id: 'avatar_safina_default',
      ownerChild: 'safina',
      name: 'Сафина Звёздочка',
      species: 'girl',
      skinOrBodyColor: '#FFE4CE',
      hairStyle: 'buns',
      hairColor: '#4A2C1D',
      outfitStyle: 'fairy_dress',
      outfitColor: '#EC4899',
      accessory: 'crown',
      voicePreset: 'gentle',
      voicePitch: 1.24,
      voiceSpeed: 0.9,
      createdAt: 1,
    },
  ];

  return {
    version: 2,
    settings: {
      activeLanguage: 'ru',
      parentPin: '1234',
      sessionLimitSalimMin: 40,
      sessionLimitSafinaMin: 20,
      voiceEnabled: true,
      micEnabled: true,
      cameraAndPhotoEnabled: false,
      aiMemoryEnabled: true,
      aiDifficulty: 'balanced',
      graphicsQuality: 'high',
      shadowsEnabled: true,
      particlesEnabled: true,
      voiceSpeed: 0.96,
      voiceTone: 'warm',
      voiceURI: '',
      cameraSensitivity: 1.0,
      volume: 0.8,
      musicVolume: 0.45,
      sfxVolume: 0.85,
      touchSensitivity: 1.0,
      safinaLargeButtons: true,
      mobileControlStyle: 'dpad_joystick',
      hudOpacity: 0.84,
      hintsEnabled: true,
      allowedWorlds: ALL_WORLD_IDS,
      activeRoomCode: null,
    },
    profiles: {
      salim: {
        childKey: 'salim',
        displayName: 'Салим',
        age: 6,
        stars: 12,
        unlockedWorlds: ALL_WORLD_IDS,
        learnedWords: [],
        completedPuzzles: 0,
        completedQuests: [],
        unlockedItems: ['visor_cyan', 'dino_backpack'],
        equippedPet: 'baby_dino',
        equippedOutfit: 'explorer',
        activeAvatarId: 'avatar_salim_default',
        activityCounts: { building: 0, vehicles: 0, animals: 0, drawing: 0, logic: 0, nature: 0 },
      },
      safina: {
        childKey: 'safina',
        displayName: 'Сафина',
        age: 2,
        stars: 10,
        unlockedWorlds: ALL_WORLD_IDS,
        learnedWords: [],
        completedPuzzles: 0,
        completedQuests: [],
        unlockedItems: ['star_crown', 'flower_wand'],
        equippedPet: 'unicorn_pet',
        equippedOutfit: 'fairy_dress',
        activeAvatarId: 'avatar_safina_default',
        activityCounts: { building: 0, vehicles: 0, animals: 0, drawing: 0, logic: 0, nature: 0 },
      },
    },
    buildings: INITIAL_CITY_BUILDINGS,
    buildingHistory: [],
    buildingRedoStack: [],
    blueprints: [],
    blockBuilds: [],
    customAvatars: defaultAvatars,
    customVehicles: [
      {
        id: 'veh_starter_excavator',
        name: 'Золотой экскаватор Тима',
        chassis: 'excavator',
        cabinStyle: 'standard',
        mobility: 'tracks',
        toolAttachment: 'bucket',
        colorHex: '#F59E0B',
        accentHex: '#1E293B',
        createdAt: 1,
      },
    ],
    customRobot: {
      id: 'robot_main',
      name: 'Рекс-Трансформер',
      headStyle: 'visor',
      bodyColor: '#10B981',
      accentColor: '#2563EB',
      mobility: 'legs',
      tool: 'wrench',
      currentForm: 'robot',
    },
    magicSpawnedObjects: [],
    magicBook: [
      {
        id: 'mb_welcome',
        type: 'achievement',
        title: 'Добро пожаловать в Волшебный Мир!',
        worldId: 'family_city',
        childKey: 'together',
        note: 'Салим и Сафина открыли карту семейного города.',
        createdAt: 1,
      },
    ],
    customWorlds: [],
    characterMemories: [],
    campaign: {
      salim: {
        activeChapterId: 1,
        activeMissionIndex: 0,
        activeStepIndex: 0,
        completedChapters: [],
        completedMissionIds: [],
        pausedWorldId: 'family_city',
        pausedPosition: { x: 0, z: 2.5 },
        lastPlayedAt: Date.now(),
      },
      safina: {
        activeChapterId: 1,
        activeMissionIndex: 0,
        activeStepIndex: 0,
        completedChapters: [],
        completedMissionIds: [],
        pausedWorldId: 'magic_kingdom',
        pausedPosition: { x: 0, z: 2.5 },
        lastPlayedAt: Date.now(),
      },
    },
    worldLevelProgress: {
      salim: {},
      safina: {},
    },
    worldStageStepProgress: {
      salim: {},
      safina: {},
    },
    completedFriendRequests: [],
    backpackItems: {
      salim: ['magic_lantern', 'jet_wings', 'golden_trowel', 'lumi_watering_can'],
      safina: ['magic_lantern', 'jet_wings', 'golden_trowel', 'lumi_watering_can'],
    },
    equippedToolId: {
      salim: 'golden_trowel',
      safina: 'lumi_watering_can',
    },
    settledAnimals: [
      {
        id: 'settled_puppy_city',
        kind: 'puppy',
        name: 'Джек',
        worldId: 'family_city',
        x: 3.4,
        z: 1.8,
        colorHex: '#D97706',
        happiness: 90,
        createdAt: 1,
      },
      {
        id: 'settled_sheep_workshop',
        kind: 'sheep',
        name: 'Пушинка',
        worldId: 'block_workshop',
        x: -7.5,
        z: 4.5,
        colorHex: '#F8FAFC',
        happiness: 95,
        createdAt: 1,
      },
    ],
    unlockedArcadeModes: ['town_strategy', 'firefly_catch', 'star_ramp'],
    voxelWorld: {
      activeWorldName: 'Волшебная долина',
      seed: 2026,
      sandboxMode: 'creative',
      heroPos: { x: 0, y: 0, z: 2.5 },
      deltas: {},
      hotbar: [...DEFAULT_VOXEL_HOTBAR],
      selectedSlot: 0,
      collectedCounts: { 1: 24, 2: 16, 3: 16, 4: 8, 6: 24, 7: 12, 9: 12, 18: 12 },
      unlockedHarvestTools: ['hand', 'wooden_pickaxe', 'axe', 'shovel'],
      activeHarvestTool: 'hand',
      savedSlots: [],
      lastUpdatedAt: Date.now(),
    },
    heroCustomization: {
      activeControlledHero: 'salim',
      showSalim: true,
      showSafina: true,
      safina: {
        showStaff: true,
        showBag: true,
        showFlowerOrnaments: true,
        topColorHex: '#F5C428',
        skirtColorHex: '#F97316',
        extraAccessory: 'none',
      },
      salim: {
        showVest: true,
        showToolBelt: true,
        showKneePads: true,
        heldTool: 'auto',
        shirtColorHex: '#F7F3EA',
        vestColorHex: '#7D4E2D',
        extraAccessory: 'none',
      },
    },
    gardenPlots: DEFAULT_GARDEN_PLOTS.map((p) => ({ ...p })),
    harvestInventory: { carrot: 1, strawberry: 0, pumpkin: 0, sunflower: 0 },
    fishingCollection: {},
    houseInteriors: createDefaultHouseInteriors(),
    policePatrolCompletedIds: [],
    craneDeliveredCrateIds: [],
    autoFactoryOrder: {
      stepIndex: 0,
      chassis: 'race_car',
      colorHex: '#38BDF8',
      accentHex: '#FACC15',
      builtCount: 0,
    },
    vetHealedIds: [],
    observedInsectIds: [],
    robotTasks: {},
    underwaterQuestIds: [],
    dinoQuestIds: [],
    constructionStage: 0,
    completedVehicleMissionIds: [],
    dinoCycleAuto: true,
    removedWorldObjectIds: {},
    hasSavedSession: false,
    lastSyncedAt: null,
  };
}

export function loadLocalState(): LocalGameState {
  const tryParse = (raw: string | null): LocalGameState | null => {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as Partial<LocalGameState>;
      const defaults = createDefaultState();
      return {
        version: 2,
        settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
        profiles: {
          salim: {
            ...defaults.profiles.salim,
            ...(parsed.profiles?.salim ?? {}),
            activityCounts: {
              ...defaults.profiles.salim.activityCounts,
              ...(parsed.profiles?.salim?.activityCounts ?? {}),
            },
          },
          safina: {
            ...defaults.profiles.safina,
            ...(parsed.profiles?.safina ?? {}),
            activityCounts: {
              ...defaults.profiles.safina.activityCounts,
              ...(parsed.profiles?.safina?.activityCounts ?? {}),
            },
          },
        },
        buildings: Array.isArray(parsed.buildings) && parsed.buildings.length > 0 ? parsed.buildings : defaults.buildings,
        buildingHistory: Array.isArray(parsed.buildingHistory) ? parsed.buildingHistory.slice(-10) : [],
        buildingRedoStack: Array.isArray(parsed.buildingRedoStack) ? parsed.buildingRedoStack.slice(-10) : [],
        blueprints: Array.isArray(parsed.blueprints) ? parsed.blueprints.slice(-12) : [],
        blockBuilds: Array.isArray(parsed.blockBuilds) ? parsed.blockBuilds : [],
        customAvatars:
          Array.isArray(parsed.customAvatars) && parsed.customAvatars.length > 0
            ? parsed.customAvatars
            : defaults.customAvatars,
        customVehicles:
          Array.isArray(parsed.customVehicles) && parsed.customVehicles.length > 0
            ? parsed.customVehicles
            : defaults.customVehicles,
        customRobot: parsed.customRobot ? { ...defaults.customRobot, ...parsed.customRobot } : defaults.customRobot,
        magicSpawnedObjects: Array.isArray(parsed.magicSpawnedObjects) ? parsed.magicSpawnedObjects.slice(-24) : [],
        magicBook:
          Array.isArray(parsed.magicBook) && parsed.magicBook.length > 0 ? parsed.magicBook.slice(-40) : defaults.magicBook,
        customWorlds: Array.isArray(parsed.customWorlds) ? parsed.customWorlds.slice(-10) : [],
        characterMemories: Array.isArray(parsed.characterMemories) ? parsed.characterMemories.slice(-30) : [],
        campaign: {
          salim: { ...defaults.campaign.salim, ...(parsed.campaign?.salim ?? {}) },
          safina: { ...defaults.campaign.safina, ...(parsed.campaign?.safina ?? {}) },
        },
        worldLevelProgress: {
          salim: { ...(parsed.worldLevelProgress?.salim ?? {}) },
          safina: { ...(parsed.worldLevelProgress?.safina ?? {}) },
        },
        worldStageStepProgress: {
          salim: { ...(parsed.worldStageStepProgress?.salim ?? {}) },
          safina: { ...(parsed.worldStageStepProgress?.safina ?? {}) },
        },
        completedFriendRequests: Array.isArray(parsed.completedFriendRequests)
          ? parsed.completedFriendRequests.slice(-80)
          : defaults.completedFriendRequests,
        backpackItems: {
          salim: Array.isArray(parsed.backpackItems?.salim) && parsed.backpackItems.salim.length > 0
            ? parsed.backpackItems.salim
            : defaults.backpackItems.salim,
          safina: Array.isArray(parsed.backpackItems?.safina) && parsed.backpackItems.safina.length > 0
            ? parsed.backpackItems.safina
            : defaults.backpackItems.safina,
        },
        equippedToolId: {
          salim: parsed.equippedToolId?.salim !== undefined ? parsed.equippedToolId.salim : defaults.equippedToolId.salim,
          safina: parsed.equippedToolId?.safina !== undefined ? parsed.equippedToolId.safina : defaults.equippedToolId.safina,
        },
        settledAnimals: Array.isArray(parsed.settledAnimals)
          ? parsed.settledAnimals.slice(-30)
          : defaults.settledAnimals,
        unlockedArcadeModes: Array.isArray(parsed.unlockedArcadeModes) && parsed.unlockedArcadeModes.length > 0
          ? parsed.unlockedArcadeModes
          : defaults.unlockedArcadeModes,
        voxelWorld: parsed.voxelWorld
          ? {
              activeWorldName:
                typeof parsed.voxelWorld.activeWorldName === 'string' && parsed.voxelWorld.activeWorldName.length > 0
                  ? parsed.voxelWorld.activeWorldName
                  : defaults.voxelWorld.activeWorldName,
              seed: typeof parsed.voxelWorld.seed === 'number' ? parsed.voxelWorld.seed : defaults.voxelWorld.seed,
              sandboxMode:
                parsed.voxelWorld.sandboxMode === 'creative' ||
                parsed.voxelWorld.sandboxMode === 'explorer' ||
                parsed.voxelWorld.sandboxMode === 'adventure'
                  ? parsed.voxelWorld.sandboxMode
                  : defaults.voxelWorld.sandboxMode,
              heroPos:
                parsed.voxelWorld.heroPos &&
                typeof parsed.voxelWorld.heroPos.x === 'number' &&
                typeof parsed.voxelWorld.heroPos.y === 'number' &&
                typeof parsed.voxelWorld.heroPos.z === 'number'
                  ? parsed.voxelWorld.heroPos
                  : defaults.voxelWorld.heroPos,
              deltas:
                parsed.voxelWorld.deltas && typeof parsed.voxelWorld.deltas === 'object'
                  ? parsed.voxelWorld.deltas
                  : {},
              hotbar:
                Array.isArray(parsed.voxelWorld.hotbar) && parsed.voxelWorld.hotbar.length === 9
                  ? parsed.voxelWorld.hotbar
                  : defaults.voxelWorld.hotbar,
              selectedSlot:
                typeof parsed.voxelWorld.selectedSlot === 'number'
                  ? Math.max(0, Math.min(8, parsed.voxelWorld.selectedSlot))
                  : 0,
              collectedCounts:
                parsed.voxelWorld.collectedCounts && typeof parsed.voxelWorld.collectedCounts === 'object'
                  ? parsed.voxelWorld.collectedCounts
                  : defaults.voxelWorld.collectedCounts,
              unlockedHarvestTools:
                Array.isArray(parsed.voxelWorld.unlockedHarvestTools) &&
                parsed.voxelWorld.unlockedHarvestTools.length > 0
                  ? parsed.voxelWorld.unlockedHarvestTools
                  : defaults.voxelWorld.unlockedHarvestTools,
              activeHarvestTool:
                typeof parsed.voxelWorld.activeHarvestTool === 'string'
                  ? parsed.voxelWorld.activeHarvestTool
                  : defaults.voxelWorld.activeHarvestTool,
              savedSlots: Array.isArray(parsed.voxelWorld.savedSlots)
                ? parsed.voxelWorld.savedSlots.slice(0, 12)
                : [],
              lastUpdatedAt:
                typeof parsed.voxelWorld.lastUpdatedAt === 'number'
                  ? parsed.voxelWorld.lastUpdatedAt
                  : Date.now(),
            }
          : defaults.voxelWorld,
        heroCustomization: parsed.heroCustomization
          ? {
              activeControlledHero:
                parsed.heroCustomization.activeControlledHero === 'safina' ? 'safina' : 'salim',
              showSalim: parsed.heroCustomization.showSalim ?? defaults.heroCustomization.showSalim,
              showSafina: parsed.heroCustomization.showSafina ?? defaults.heroCustomization.showSafina,
              safina: {
                ...defaults.heroCustomization.safina,
                ...(parsed.heroCustomization.safina ?? {}),
              },
              salim: {
                ...defaults.heroCustomization.salim,
                ...(parsed.heroCustomization.salim ?? {}),
              },
            }
          : defaults.heroCustomization,
        gardenPlots:
          Array.isArray(parsed.gardenPlots) && parsed.gardenPlots.length > 0
            ? parsed.gardenPlots
            : defaults.gardenPlots,
        harvestInventory: {
          ...defaults.harvestInventory,
          ...(parsed.harvestInventory ?? {}),
        },
        fishingCollection:
          parsed.fishingCollection && typeof parsed.fishingCollection === 'object'
            ? parsed.fishingCollection
            : {},
        houseInteriors: {
          salim_house: {
            ...defaults.houseInteriors.salim_house,
            ...(parsed.houseInteriors?.salim_house ?? {}),
          },
          safina_house: {
            ...defaults.houseInteriors.safina_house,
            ...(parsed.houseInteriors?.safina_house ?? {}),
          },
        },
        policePatrolCompletedIds: Array.isArray(parsed.policePatrolCompletedIds)
          ? parsed.policePatrolCompletedIds
          : [],
        craneDeliveredCrateIds: Array.isArray(parsed.craneDeliveredCrateIds)
          ? parsed.craneDeliveredCrateIds
          : [],
        autoFactoryOrder: parsed.autoFactoryOrder
          ? {
              ...defaults.autoFactoryOrder,
              ...parsed.autoFactoryOrder,
            }
          : defaults.autoFactoryOrder,
        vetHealedIds: Array.isArray(parsed.vetHealedIds) ? parsed.vetHealedIds : [],
        observedInsectIds: Array.isArray(parsed.observedInsectIds) ? parsed.observedInsectIds : [],
        robotTasks:
          parsed.robotTasks && typeof parsed.robotTasks === 'object' ? parsed.robotTasks : {},
        underwaterQuestIds: Array.isArray(parsed.underwaterQuestIds)
          ? parsed.underwaterQuestIds.slice(-30)
          : [],
        dinoQuestIds: Array.isArray(parsed.dinoQuestIds)
          ? parsed.dinoQuestIds.slice(-30)
          : [],
        constructionStage:
          typeof parsed.constructionStage === 'number'
            ? Math.max(0, Math.min(4, Math.floor(parsed.constructionStage)))
            : 0,
        completedVehicleMissionIds: Array.isArray(parsed.completedVehicleMissionIds)
          ? parsed.completedVehicleMissionIds.slice(-100)
          : [],
        dinoCycleAuto: typeof parsed.dinoCycleAuto === 'boolean' ? parsed.dinoCycleAuto : true,
        removedWorldObjectIds:
          parsed.removedWorldObjectIds && typeof parsed.removedWorldObjectIds === 'object'
            ? parsed.removedWorldObjectIds
            : {},
        hasSavedSession: Boolean(parsed.hasSavedSession),
        lastSyncedAt: parsed.lastSyncedAt ?? null,
      };
    } catch {
      return null;
    }
  };

  return (
    tryParse(localStorage.getItem(STORAGE_KEY)) ??
    tryParse(localStorage.getItem(BACKUP_STORAGE_KEY)) ??
    createDefaultState()
  );
}

export function migrateParsedGameState(raw: string): LocalGameState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<LocalGameState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profiles) return null;
    const prevPrimary = localStorage.getItem(STORAGE_KEY);
    localStorage.setItem(STORAGE_KEY, raw);
    const hydrated = loadLocalState();
    if (prevPrimary !== null) {
      localStorage.setItem(STORAGE_KEY, prevPrimary);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    return hydrated;
  } catch {
    return null;
  }
}

export function exportLocalStateJson(state: LocalGameState): string {
  return JSON.stringify(state, null, 2);
}

export function importLocalStateJson(rawJson: string): LocalGameState | null {
  const migrated = migrateParsedGameState(rawJson);
  if (!migrated) return null;
  saveLocalState(migrated);
  return migrated;
}

export async function mirrorStateToIndexedDB(state: LocalGameState): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  try {
    await new Promise<void>((resolve) => {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const dbInst = req.result;
        if (!dbInst.objectStoreNames.contains(IDB_STORE)) {
          dbInst.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const dbInst = req.result;
        const tx = dbInst.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(JSON.stringify(state), 'latest');
        tx.oncomplete = () => {
          dbInst.close();
          resolve();
        };
        tx.onerror = () => {
          dbInst.close();
          resolve();
        };
      };
      req.onerror = () => resolve();
    });
  } catch {
    // ignore IndexedDB unavailability
  }
}

export async function recoverStateFromIndexedDB(): Promise<LocalGameState | null> {
  if (typeof indexedDB === 'undefined') return null;
  try {
    return await new Promise<LocalGameState | null>((resolve) => {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const dbInst = req.result;
        if (!dbInst.objectStoreNames.contains(IDB_STORE)) {
          dbInst.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const dbInst = req.result;
        const tx = dbInst.transaction(IDB_STORE, 'readonly');
        const getReq = tx.objectStore(IDB_STORE).get('latest');
        getReq.onsuccess = () => {
          const raw = typeof getReq.result === 'string' ? getReq.result : null;
          dbInst.close();
          resolve(raw ? migrateParsedGameState(raw) : null);
        };
        getReq.onerror = () => {
          dbInst.close();
          resolve(null);
        };
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export function saveLocalState(state: LocalGameState): { ok: boolean; error?: string } {
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY, serialized);
    localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
    void mirrorStateToIndexedDB(state);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Storage quota exceeded' };
  }
}

export function clearLocalState(): LocalGameState {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(BACKUP_STORAGE_KEY);
  } catch {
    // ignore
  }
  const fresh = createDefaultState();
  void mirrorStateToIndexedDB(fresh);
  return fresh;
}

export async function syncStateToCloud(state: LocalGameState): Promise<number> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  const familyId = user.uid;
  const familyPath = `families/${familyId}`;

  try {
    await setDoc(
      doc(db, 'families', familyId),
      {
        ownerId: familyId,
        parentPinHash: `pin_${state.settings.parentPin}`,
        activeLanguage: state.settings.activeLanguage,
        sessionLimitSalimMin: state.settings.sessionLimitSalimMin,
        sessionLimitSafinaMin: state.settings.sessionLimitSafinaMin,
        voiceEnabled: state.settings.voiceEnabled,
        micEnabled: state.settings.micEnabled,
        graphicsQuality: state.settings.graphicsQuality,
        volume: state.settings.volume,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );

    const batch = writeBatch(db);
    (['salim', 'safina'] as const).forEach((childKey) => {
      const p = state.profiles[childKey];
      batch.set(doc(db, 'families', familyId, 'children', childKey), {
        ownerId: familyId,
        childKey,
        displayName: p.displayName.slice(0, 40),
        age: p.age,
        stars: p.stars,
        unlockedWorlds: p.unlockedWorlds.slice(0, 12),
        learnedWords: p.learnedWords.slice(0, 200),
        completedPuzzles: p.completedPuzzles,
        completedQuests: p.completedQuests.slice(0, 30),
        equippedPet: p.equippedPet.slice(0, 40),
        equippedOutfit: p.equippedOutfit.slice(0, 40),
        updatedAt: serverTimestamp(),
      });
    });

    state.buildings.slice(0, 25).forEach((b) => {
      const safeId = b.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
      batch.set(doc(db, 'families', familyId, 'cityBuildings', safeId), {
        ownerId: familyId,
        buildingType: b.buildingType.slice(0, 40),
        worldId: b.worldId,
        label: b.label.slice(0, 60),
        x: b.x,
        y: b.y,
        z: b.z,
        rotationY: b.rotationY,
        colorHex: b.colorHex,
        scale: b.scale,
        createdBy: b.createdBy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    state.blockBuilds.slice(0, 12).forEach((blk) => {
      const safeId = blk.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
      batch.set(doc(db, 'families', familyId, 'blockBuilds', safeId), {
        ownerId: familyId,
        title: blk.title.slice(0, 60),
        templateId: blk.templateId.slice(0, 40),
        blocks: blk.blocks.slice(0, 64),
        createdBy: blk.createdBy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
    return Date.now();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, familyPath);
  }
}

export async function restoreStateFromCloud(currentState: LocalGameState): Promise<LocalGameState | null> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  const familyId = user.uid;

  try {
    const childrenSnap = await getDocs(
      query(
        collection(db, 'families', familyId, 'children'),
        where('ownerId', '==', familyId),
        limit(5),
      ),
    );
    const buildingsSnap = await getDocs(
      query(
        collection(db, 'families', familyId, 'cityBuildings'),
        where('ownerId', '==', familyId),
        limit(30),
      ),
    );
    const blocksSnap = await getDocs(
      query(
        collection(db, 'families', familyId, 'blockBuilds'),
        where('ownerId', '==', familyId),
        limit(20),
      ),
    );

    if (childrenSnap.empty && buildingsSnap.empty && blocksSnap.empty) {
      return null;
    }

    const next = { ...currentState };
    childrenSnap.forEach((docSnap) => {
      const d = docSnap.data();
      if (d.childKey === 'salim' || d.childKey === 'safina') {
        const key: 'salim' | 'safina' = d.childKey;
        const base = next.profiles[key];
        next.profiles[key] = {
          ...base,
          displayName: typeof d.displayName === 'string' ? d.displayName : base.displayName,
          age: typeof d.age === 'number' ? d.age : base.age,
          stars: typeof d.stars === 'number' ? Math.max(d.stars, base.stars) : base.stars,
          learnedWords: Array.isArray(d.learnedWords) ? d.learnedWords : base.learnedWords,
          completedPuzzles: typeof d.completedPuzzles === 'number' ? d.completedPuzzles : base.completedPuzzles,
          completedQuests: Array.isArray(d.completedQuests) ? d.completedQuests : base.completedQuests,
        };
      }
    });

    if (!buildingsSnap.empty) {
      const cloudBuildings: PlacedBuilding[] = [];
      buildingsSnap.forEach((docSnap) => {
        const d = docSnap.data();
        cloudBuildings.push({
          id: docSnap.id,
          buildingType: d.buildingType,
          worldId: d.worldId,
          label: d.label,
          x: d.x,
          y: d.y,
          z: d.z,
          rotationY: d.rotationY,
          colorHex: d.colorHex,
          scale: d.scale,
          createdBy: d.createdBy,
          updatedAt: Date.now(),
        });
      });
      next.buildings = cloudBuildings;
    }

    if (!blocksSnap.empty) {
      const cloudBlocks: SavedBlockBuild[] = [];
      blocksSnap.forEach((docSnap) => {
        const d = docSnap.data();
        cloudBlocks.push({
          id: docSnap.id,
          title: d.title,
          templateId: d.templateId,
          blocks: Array.isArray(d.blocks) ? d.blocks : [],
          createdBy: d.createdBy,
          updatedAt: Date.now(),
        });
      });
      next.blockBuilds = cloudBlocks;
    }

    next.lastSyncedAt = Date.now();
    saveLocalState(next);
    return next;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `families/${familyId}`);
  }
}
