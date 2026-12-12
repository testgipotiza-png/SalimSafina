import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  ArrowDown,
  ArrowUp,
  Backpack,
  BookHeart,
  Camera,
  ChevronDown,
  ChevronUp,
  CloudSun,
  Compass,
  Construction,
  Eraser,
  Eye,
  EyeOff,
  Feather,
  FlaskConical,
  Gamepad2,
  Hammer,
  Hand,
  Home,
  MessageCircle,
  MessageCircleHeart,
  Moon,
  Move,
  Music,
  Pause,
  RotateCcw,
  Sliders,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Truck,
  Undo2,
  Volume2,
  VolumeX,
  Wand2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  AdventureCompassIcon,
  AnimalsPawIcon,
  BlocksCubeIcon,
  CreativeBrushIcon,
  DinoFootprintIcon,
  FactoryTruckIcon,
  HeroesStarIcon,
  InsectLadybugIcon,
  LearningBookIcon,
  MoreGridIcon,
  PuzzlePieceIcon,
  RobotBotIcon,
  VetStethoscopeIcon,
  WorldGlobeIcon,
} from './components/TabIcons';
import { ActivityHudOverlay } from './components/ActivityHudOverlay';
import { AICompanionBar } from './components/AICompanionBar';
import { AnimalSettlerModal } from './components/AnimalSettlerModal';
import { AvatarAndMagicBookModal } from './components/AvatarAndMagicBookModal';
import { BackpackDock } from './components/BackpackDock';
import { CityBuilderBar } from './components/CityBuilderBar';
import { CreativeAndScienceModal } from './components/CreativeAndScienceModal';
import { DinoEncyclopediaModal } from './components/DinoEncyclopediaModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HouseInteriorModal } from './components/HouseInteriorModal';
import { LearningModal } from './components/LearningModal';
import { MainMenuOverlay } from './components/MainMenuOverlay';
import { MiniGamesArcadeModal } from './components/MiniGamesArcadeModal';
import {
  getMissionTargetMeters,
  MissionTrackerModal,
} from './components/MissionTrackerModal';
import { MobileFloatingJoystick } from './components/MobileFloatingJoystick';
import { NearbyFriendPanel } from './components/NearbyFriendPanel';
import { ObjectInspectorModal } from './components/ObjectInspectorModal';
import { ParentDashboardModal } from './components/ParentDashboardModal';
import { PuzzlesModal } from './components/PuzzlesModal';
import { SettingsModal } from './components/SettingsModal';
import { StoryCampaignAndPauseModal } from './components/StoryCampaignAndPauseModal';
import { VehicleAndRobotWorkshopModal } from './components/VehicleAndRobotWorkshopModal';
import { VetAndInsectsModal } from './components/VetAndInsectsModal';
import { VoxelHotbar } from './components/VoxelHotbar';
import { VoxelInventoryModal, VoxelInventoryTab } from './components/VoxelInventoryModal';
import { WorldsAndQuestsModal } from './components/WorldsAndQuestsModal';
import { WorldRouteMapModal } from './components/WorldRouteMapModal';
import { WorldVictoryModal } from './components/WorldVictoryModal';
import {
  NearbyFriendInfo,
  WorldViewport3D,
  WorldViewportHandle,
} from './components/WorldViewport3D';
import {
  ARCHITECT_BLUEPRINTS,
  BACKPACK_TOOLS,
  SETTLEABLE_ANIMALS,
} from './data/blockWorldCatalog';
import {
  AUTO_FACTORY_STEPS,
  INSECT_SPECIES,
  STORY_CAMPAIGN_CHAPTERS,
  WORLD_EVENTS,
} from './data/campaignAndCharacters';
import {
  CONSTRUCTION_SIM_STEPS,
  DINO_VALLEY_QUESTS,
  UNDERWATER_QUESTS,
  VEHICLE_MISSIONS,
} from './data/deepExplorationQuests';
import {
  canCraftRecipe,
  CraftingRecipe,
  getHarvestToolMeta,
  getHarvestYieldCount,
} from './data/craftingRecipes';
import { FOOD_TREATS, FoodTreatId, getFriendSpecById } from './data/friendRequests';
import { getStageText, getWorldRoute, StageObjectiveType } from './data/worldLevels';
import { t, WORLDS_LIST } from './data/localization';
import {
  DEFAULT_VOXEL_HOTBAR,
  getVoxelMeta,
  isVoxelSolid,
  mapLegacyBlockToVoxel,
} from './data/voxelCatalog';
import {
  GARDEN_CROPS,
  pickRandomFish,
} from './data/gardenAndFishing';
import { BLOCK_TEMPLATES } from './data/worldsData';
import { audioService } from './services/audioService';
import { auth, testConnection } from './services/firebaseClient';
import { CartoonEmotion } from './three/characterFactory';
import { groundHeightAt } from './three/terrain';
import {
  CHUNK_HEIGHT,
  STARTER_SURFACE_WY,
  VoxelWorldEngine,
} from './three/voxelEngine';
import {
  applyPastePattern,
  computeBoxCoords,
  computeLineCoords,
  computeStairsCoords,
  computeStampCoords,
  computeWallCoords,
  extractCopyPattern,
  rotatePatternCW,
} from './three/voxelTools';
import {
  clearLocalState,
  loadLocalState,
  LocalGameState,
  recoverStateFromIndexedDB,
  restoreStateFromCloud,
  saveLocalState,
  syncStateToCloud,
} from './services/storageService';
import {
  AIActionResult,
  AutoFactoryOrderState,
  BackpackToolId,
  BlockItem,
  BlockStampMode,
  BuildingType,
  CameraMode,
  CityBlueprint,
  CustomAvatarConfig,
  CustomUserWorld,
  CustomVehicleModel,
  FishingCatchRecord,
  FishSpeciesId,
  GardenCropId,
  GardenPlotState,
  HarvestToolId,
  HeroAnimationAction,
  HeroCustomizationState,
  HeroKey,
  HouseInteriorConfig,
  InspectableItem,
  LumiState,
  MagicBookEntry,
  MagicSpawnedObject,
  PlacedBuilding,
  PlayMode,
  RobosaurState,
  SandboxGameMode,
  SavedVoxelWorldSlot,
  SeasonType,
  SettledAnimal,
  SettledAnimalKind,
  SpawnableMagicCategory,
  TimeOfDay,
  TransformerForm,
  VoxelPatternBlock,
  VoxelToolMode,
  VoxelTypeId,
  WeatherType,
  WorldId,
  WorldInteractionController,
} from './types/game';

type ActiveModalType =
  | null
  | 'worlds'
  | 'quests'
  | 'puzzles'
  | 'learn'
  | 'dino'
  | 'creative'
  | 'science'
  | 'parents'
  | 'vehicles'
  | 'robots'
  | 'vet'
  | 'insects'
  | 'avatar'
  | 'magic_book'
  | 'my_worlds'
  | 'campaign'
  | 'route_map'
  | 'animals_settler'
  | 'arcade'
  | 'missions'
  | 'pause';

const WEATHER_ORDER: WeatherType[] = ['sunny', 'rain', 'snow', 'rainbow', 'aurora'];
const TIME_ORDER: TimeOfDay[] = ['day', 'sunset', 'night', 'dawn'];
const SEASON_ORDER: SeasonType[] = ['spring', 'summer', 'autumn', 'winter'];

function MagicWorldApp() {
  const [gameState, setGameState] = useState<LocalGameState>(() => loadLocalState());
  const [user, setUser] = useState<User | null>(null);
  const [isMainMenu, setIsMainMenu] = useState(true);
  const [playMode, setPlayMode] = useState<PlayMode>('salim');
  const [worldId, setWorldId] = useState<WorldId>('family_city');

  const [cameraMode, setCameraMode] = useState<CameraMode>('third_person');
  const [weather, setWeather] = useState<WeatherType>('sunny');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [season, setSeason] = useState<SeasonType>('summer');
  const [celebrationBurst, setCelebrationBurst] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);

  const [robosaurState, setRobosaurState] = useState<RobosaurState>(() => ({
    isRobotForm: false,
    transformerForm: gameState.customRobot.currentForm ?? 'dino',
    action: 'idle',
  }));
  const [lumiState, setLumiState] = useState<LumiState>({ action: 'idle' });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [heroEmotion, setHeroEmotion] = useState<CartoonEmotion>('happy');

  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [blocks] = useState<BlockItem[]>([]);
  const [voxelRevision, setVoxelRevision] = useState(0);
  const [voxelToolMode, setVoxelToolMode] = useState<VoxelToolMode>('place');
  const [voxelStampMode, setVoxelStampMode] = useState<BlockStampMode>('1x1');
  const [pendingAnchor, setPendingAnchor] = useState<{ x: number; y: number; z: number } | null>(null);
  const [copyPattern, setCopyPattern] = useState<VoxelPatternBlock[]>([]);
  const [pendingMassDemolish, setPendingMassDemolish] = useState<{
    coords: Array<{ x: number; y: number; z: number }>;
  } | null>(null);
  const [isFlying, setIsFlying] = useState(false);
  const [showVoxelInventory, setShowVoxelInventory] = useState(false);
  const [voxelInventoryTab, setVoxelInventoryTab] = useState<VoxelInventoryTab>('blocks');
  const [activeBlueprintId, setActiveBlueprintId] = useState<string | null>(null);
  const [lastMistake, setLastMistake] = useState<string | null>(null);

  const [backpackOpen, setBackpackOpen] = useState(false);
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [drivingState, setDrivingState] = useState<{ active: boolean; vehicleChassis?: string }>({
    active: false,
  });
  const [activeVehicleMissionId, setActiveVehicleMissionId] = useState<string | null>(null);
  const [vehicleDriveMeters, setVehicleDriveMeters] = useState<Record<string, number>>({});
  const vehicleMetersRef = useRef<Record<string, number>>({});
  const [activeContextEntity, setActiveContextEntity] = useState<{
    type: string;
    ruName?: string;
    kzName?: string;
    vehicleKind?: string;
    robotRole?: string;
    insectSpecies?: string;
    stationStep?: number;
  } | null>(null);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [postcardMode, setPostcardMode] = useState(false);
  const [speechBanner, setSpeechBanner] = useState<{ text: string; mutedReason: boolean } | null>(null);
  const speechBannerTimerRef = useRef<number | null>(null);
  const [friendExpandTrigger, setFriendExpandTrigger] = useState(0);
  const [showAI, setShowAI] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [activeHouseInteriorKey, setActiveHouseInteriorKey] = useState<'salim_house' | 'safina_house' | null>(null);
  const [activeGardenPlotId, setActiveGardenPlotId] = useState<string | null>(null);
  const [selectedCropId, setSelectedCropId] = useState<GardenCropId>('carrot');
  const [craneHudState, setCraneHudState] = useState<{ active: boolean; heldCrateId: string | null }>({
    active: false,
    heldCrateId: null,
  });
  const [policeHudState, setPoliceHudState] = useState<{
    active: boolean;
    sirenOn: boolean;
    carryingItemId: string | null;
  }>({
    active: false,
    sirenOn: false,
    carryingItemId: null,
  });
  const [fishingHudState, setFishingHudState] = useState<{
    phase: 'idle' | 'waiting' | 'bite';
    nearWater: boolean;
  }>({
    phase: 'idle',
    nearWater: false,
  });
  const [ghostPreviewCount, setGhostPreviewCount] = useState(0);
  const [stampRotationOffset, setStampRotationOffset] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [bonusPopup, setBonusPopup] = useState<{ key: number; label: string } | null>(null);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [nearbyFriend, setNearbyFriend] = useState<NearbyFriendInfo | null>(null);
  const [dismissedFriendId, setDismissedFriendId] = useState<string | null>(null);
  const [victoryInfo, setVictoryInfo] = useState<{ worldId: WorldId; earnedStars: number } | null>(null);
  const [inspectedCandidate, setInspectedCandidate] = useState<InspectableItem | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [movingInspectItem, setMovingInspectItem] = useState<InspectableItem | null>(null);
  const [carriedItem, setCarriedItem] = useState<InspectableItem | null>(null);

  const moveVectorRef = useRef({ x: 0, z: 0 });
  const verticalFlyInputRef = useRef(0);
  const prevNearbyIdRef = useRef<string | null>(null);
  const dirtyChunksRef = useRef<Set<string>>(new Set());
  const voxelEngineRef = useRef<VoxelWorldEngine | null>(null);
  if (!voxelEngineRef.current) {
    voxelEngineRef.current = new VoxelWorldEngine(
      gameState.voxelWorld.seed,
      gameState.voxelWorld.deltas,
    );
  }
  const viewportHandleRef = useRef<WorldViewportHandle | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const emotionTimerRef = useRef<number | null>(null);

  const lang = gameState.settings.activeLanguage;
  const activeControlledHeroKey: HeroKey =
    playMode === 'together'
      ? gameState.heroCustomization.activeControlledHero
      : playMode === 'safina'
        ? 'safina'
        : 'salim';
  const isSafina = activeControlledHeroKey === 'safina';
  const activeProfileKey: 'salim' | 'safina' = isSafina ? 'safina' : 'salim';
  const activeProfile = gameState.profiles[activeProfileKey];
  const activeCampaign = gameState.campaign[activeProfileKey];
  const activeWorldStage = Math.min(
    5,
    gameState.worldLevelProgress?.[activeProfileKey]?.[worldId] ?? 0,
  );
  const currentStageProgress =
    gameState.worldStageStepProgress?.[activeProfileKey]?.[worldId] ?? 0;
  const worldStages = useMemo(() => getWorldRoute(worldId), [worldId]);
  const currentStageMeta = activeWorldStage < 5 ? worldStages[activeWorldStage] ?? null : null;
  const completedFriendIds = gameState.completedFriendRequests ?? [];
  const visibleNearbyFriend =
    nearbyFriend && nearbyFriend.friendId !== dismissedFriendId ? nearbyFriend : null;

  const voxelHotbar =
    gameState.voxelWorld.hotbar?.length === 9
      ? gameState.voxelWorld.hotbar
      : DEFAULT_VOXEL_HOTBAR;
  const selectedHotbarSlot = Math.min(8, Math.max(0, gameState.voxelWorld.selectedSlot ?? 0));
  const activeVoxelId: VoxelTypeId = voxelHotbar[selectedHotbarSlot] ?? 1;
  const sandboxMode: SandboxGameMode = gameState.voxelWorld.sandboxMode ?? 'creative';
  const activeHarvestTool: HarvestToolId = gameState.voxelWorld.activeHarvestTool ?? 'hand';
  const unlockedHarvestTools: HarvestToolId[] =
    gameState.voxelWorld.unlockedHarvestTools ?? ['hand', 'wooden_pickaxe', 'axe', 'shovel'];

  const equippedToolId = gameState.equippedToolId?.[activeProfileKey] ?? null;
  const unlockedBackpackTools = useMemo(() => {
    const base = gameState.backpackItems?.[activeProfileKey] ?? [
      'magic_lantern',
      'jet_wings',
      'golden_trowel',
      'lumi_watering_can',
    ];
    if (activeProfile.stars >= 15 && !base.includes('explorer_key_compass')) {
      return [...base, 'explorer_key_compass' as BackpackToolId];
    }
    return base;
  }, [gameState.backpackItems, activeProfileKey, activeProfile.stars]);

  const settledAnimalsInWorld = useMemo(
    () => (gameState.settledAnimals ?? []).filter((a) => a.worldId === worldId),
    [gameState.settledAnimals, worldId],
  );

  const activeBlueprint = useMemo(
    () => ARCHITECT_BLUEPRINTS.find((bp) => bp.id === activeBlueprintId) ?? null,
    [activeBlueprintId],
  );

  const blueprintGhostBlocks = useMemo(
    () => (activeBlueprint ? activeBlueprint.blocks : []),
    [activeBlueprint],
  );

  const blueprintProgressCount = useMemo(() => {
    if (blueprintGhostBlocks.length === 0 || !voxelEngineRef.current) return 0;
    const engine = voxelEngineRef.current;
    return blueprintGhostBlocks.filter(
      (gb) => engine.getVoxel(Math.round(gb.x), Math.round(gb.y) + STARTER_SURFACE_WY + 1, Math.round(gb.z)) !== 0,
    ).length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blueprintGhostBlocks, voxelRevision]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3600);
  };

  const triggerHeroEmotion = (nextEmotion: CartoonEmotion, durationMs = 2400) => {
    setHeroEmotion(nextEmotion);
    if (emotionTimerRef.current) window.clearTimeout(emotionTimerRef.current);
    emotionTimerRef.current = window.setTimeout(() => setHeroEmotion('happy'), durationMs);
  };

  const handleUpdateHeroCustomization = (patch: Partial<HeroCustomizationState>) => {
    setGameState((prev) => ({
      ...prev,
      heroCustomization: {
        ...prev.heroCustomization,
        ...patch,
        safina: {
          ...prev.heroCustomization.safina,
          ...(patch.safina ?? {}),
        },
        salim: {
          ...prev.heroCustomization.salim,
          ...(patch.salim ?? {}),
        },
      },
    }));
  };

  const handleSwitchControlledHero = () => {
    const nextHero: HeroKey = activeControlledHeroKey === 'salim' ? 'safina' : 'salim';
    audioService.playClick();
    if (playMode !== 'together') {
      setPlayMode('together');
    }
    handleUpdateHeroCustomization({
      activeControlledHero: nextHero,
      showSalim: true,
      showSafina: true,
    });
    viewportHandleRef.current?.triggerHeroAnimation(nextHero, nextHero === 'safina' ? 'magic_staff' : 'wave', 1500);
    const label =
      nextHero === 'safina'
        ? lang === 'kz'
          ? 'Енді Сафинамен ойнаймыз!'
          : 'Теперь играем за Сафину!'
        : lang === 'kz'
          ? 'Енді Салиммен ойнаймыз!'
          : 'Теперь играем за Салима!';
    showToast(label);
  };

  const triggerBonusPopup = (count: number) => {
    setBonusPopup({ key: Date.now(), label: `+${count} ★` });
  };

  // Boot connection check, IndexedDB backup recovery & auth observer
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    const hasLocal =
      Boolean(localStorage.getItem('salim_safina_magic_world_v1')) ||
      Boolean(localStorage.getItem('salim_safina_magic_world_backup_v1'));
    if (!hasLocal) {
      void recoverStateFromIndexedDB().then((recovered) => {
        if (recovered) {
          setGameState(recovered);
          voxelEngineRef.current?.reset(recovered.voxelWorld.seed, recovered.voxelWorld.deltas);
          dirtyChunksRef.current.add('__RESET_ALL__');
          setVoxelRevision((r) => r + 1);
        }
      });
    }
    return unsub;
  }, []);

  // Reset transient activity HUDs when changing worlds
  useEffect(() => {
    setCraneHudState({ active: false, heldCrateId: null });
    setPoliceHudState({ active: false, sirenOn: false, carryingItemId: null });
    setFishingHudState({ phase: 'idle', nearWater: false });
    setActiveGardenPlotId(null);
    setActiveContextEntity(null);
    setMoreDrawerOpen(false);
  }, [worldId]);

  // Persist local state on change & sync audio config (music + SFX + voiceSpeed + tone + preferred voice)
  useEffect(() => {
    saveLocalState(gameState);
    audioService.setConfig(
      gameState.settings.volume,
      gameState.settings.voiceEnabled,
      gameState.settings.musicVolume,
      gameState.settings.sfxVolume,
      gameState.settings.voiceSpeed,
      gameState.settings.voiceTone ?? 'warm',
      gameState.settings.voiceURI ?? '',
    );
  }, [gameState]);

  // Register lightweight translucent banner when sound/voice is muted or speechSynthesis unavailable
  useEffect(() => {
    audioService.setSpeechFallbackHandler((text, mutedReason) => {
      setSpeechBanner({ text, mutedReason });
      if (speechBannerTimerRef.current) {
        window.clearTimeout(speechBannerTimerRef.current);
      }
      speechBannerTimerRef.current = window.setTimeout(() => {
        setSpeechBanner(null);
      }, 3800);
    });
    return () => {
      audioService.setSpeechFallbackHandler(null);
      if (speechBannerTimerRef.current) {
        window.clearTimeout(speechBannerTimerRef.current);
      }
    };
  }, []);

  const cycleCameraMode = () => {
    setCameraMode((m) =>
      m === 'third_person'
        ? 'first_person'
        : m === 'first_person'
          ? 'top_down'
          : m === 'top_down'
            ? 'free_fly'
            : 'third_person',
    );
  };

  // Keyboard shortcuts ('H' dock, 'V'/'C' camera, '1-9' hotbar, 'B/I' inventory, Ctrl+Z/Y undo/redo, 'Escape' pause)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || isMainMenu) return;
      if (e.code === 'KeyH') {
        setHudCollapsed((v) => !v);
      } else if (e.code === 'KeyV') {
        cycleCameraMode();
      } else if (e.code === 'KeyC') {
        if (!isFlying) {
          cycleCameraMode();
        }
      } else if (e.code === 'Escape') {
        if (showVoxelInventory) {
          setShowVoxelInventory(false);
        } else if (moreDrawerOpen) {
          setMoreDrawerOpen(false);
        } else {
          setActiveModal((prev) => (prev ? null : 'pause'));
        }
      } else if (worldId === 'block_workshop') {
        if (e.key >= '1' && e.key <= '9') {
          const slotIdx = Number(e.key) - 1;
          setGameState((prev) => ({
            ...prev,
            voxelWorld: { ...prev.voxelWorld, selectedSlot: slotIdx },
          }));
          setVoxelToolMode('place');
          audioService.playClick();
        } else if (e.code === 'KeyB' || e.code === 'KeyI') {
          setVoxelInventoryTab('blocks');
          setShowVoxelInventory((v) => !v);
        } else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
          e.preventDefault();
          const engine = voxelEngineRef.current;
          if (!engine) return;
          if (e.shiftKey) {
            const { reapplied, dirtyChunks } = engine.redo();
            if (reapplied.length > 0) commitVoxelChanges(dirtyChunks);
          } else {
            const { reverted, dirtyChunks } = engine.undo();
            if (reverted.length > 0) commitVoxelChanges(dirtyChunks);
          }
        } else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyY') {
          e.preventDefault();
          const engine = voxelEngineRef.current;
          if (!engine) return;
          const { reapplied, dirtyChunks } = engine.redo();
          if (reapplied.length > 0) commitVoxelChanges(dirtyChunks);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMainMenu, worldId, showVoxelInventory, isFlying, moreDrawerOpen]);

  // Session timer
  useEffect(() => {
    if (isMainMenu) return;
    const id = window.setInterval(() => {
      setSessionSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isMainMenu]);

  const sessionLimitSec =
    (isSafina
      ? gameState.settings.sessionLimitSafinaMin
      : gameState.settings.sessionLimitSalimMin) * 60;
  const sessionExpired = !isMainMenu && sessionSeconds >= sessionLimitSec;

  const incrementActivity = (
    bucket: keyof LocalGameState['profiles']['salim']['activityCounts'],
  ) => {
    setGameState((prev) => {
      const nextProfiles = { ...prev.profiles };
      const targets: ('salim' | 'safina')[] =
        playMode === 'together' ? ['salim', 'safina'] : [activeProfileKey];
      targets.forEach((k) => {
        nextProfiles[k] = {
          ...nextProfiles[k],
          activityCounts: {
            ...nextProfiles[k].activityCounts,
            [bucket]: (nextProfiles[k].activityCounts?.[bucket] ?? 0) + 1,
          },
        };
      });
      return { ...prev, profiles: nextProfiles };
    });
  };

  // Advance active 12-Chapter Story Campaign missions cleanly on real gameplay actions
  const completeCampaignStepByAction = (
    actionKey: 'visit_world' | 'build_object' | 'assemble_vehicle' | 'care_pet' | 'draw_or_magic' | 'solve_puzzle' | 'interact_entity',
    contextWorld?: WorldId,
  ) => {
    let unlockedChapterToast: string | null = null;
    setGameState((prev) => {
      const nextCampaign = { ...prev.campaign };
      const nextProfiles = { ...prev.profiles };
      let nextMagicBook = prev.magicBook;
      const targets: ('salim' | 'safina')[] =
        playMode === 'together' ? ['salim', 'safina'] : [activeProfileKey];

      targets.forEach((k) => {
        const prog = nextCampaign[k];
        const ch = STORY_CAMPAIGN_CHAPTERS.find((c) => c.id === prog.activeChapterId);
        if (!ch) return;
        const step = ch.missions[prog.activeMissionIndex];
        if (!step) return;

        const worldMatches = !step.targetWorld || !contextWorld || step.targetWorld === contextWorld || contextWorld === ch.worldId;
        if (step.actionKey !== actionKey && !(actionKey === 'build_object' && ch.worldId === 'construction_city' && step.actionKey === 'build_object')) {
          return;
        }
        if (!worldMatches && actionKey === 'visit_world') return;

        if (prog.completedMissionIds.includes(step.id)) return;
        const completedMissionIds = [...prog.completedMissionIds, step.id];
        const nextIdx = prog.activeMissionIndex + 1;

        if (nextIdx < ch.missions.length) {
          nextCampaign[k] = {
            ...prog,
            activeMissionIndex: nextIdx,
            completedMissionIds,
            lastPlayedAt: Date.now(),
          };
          nextProfiles[k] = {
            ...nextProfiles[k],
            stars: nextProfiles[k].stars + 2,
          };
          unlockedChapterToast =
            lang === 'kz'
              ? `Кезең орындалды: ${step.titleKz} (+2 ★)`
              : `Шаг выполнен: ${step.titleRu} (+2 ★)`;
        } else {
          // Chapter completed!
          const completedChapters = prog.completedChapters.includes(ch.id)
            ? prog.completedChapters
            : [...prog.completedChapters, ch.id];
          const nextChapId = Math.min(12, ch.id + 1);
          nextCampaign[k] = {
            ...prog,
            activeChapterId: nextChapId,
            activeMissionIndex: 0,
            completedChapters,
            completedMissionIds,
            lastPlayedAt: Date.now(),
          };
          const rewardName = lang === 'kz' ? ch.rewardTitleKz : ch.rewardTitleRu;
          nextProfiles[k] = {
            ...nextProfiles[k],
            stars: nextProfiles[k].stars + ch.rewardStars,
            unlockedItems: nextProfiles[k].unlockedItems.includes(rewardName)
              ? nextProfiles[k].unlockedItems
              : [...nextProfiles[k].unlockedItems, rewardName],
          };
          nextMagicBook = [
            {
              id: `mb_ch_${ch.id}_${Date.now()}`,
              type: 'achievement' as const,
              title: lang === 'kz' ? ch.titleKz : ch.titleRu,
              worldId: ch.worldId,
              childKey: playMode,
              note: rewardName,
              createdAt: Date.now(),
            },
            ...nextMagicBook,
          ].slice(0, 40);
          unlockedChapterToast =
            lang === 'kz'
              ? `${ch.titleKz} аяқталды! +${ch.rewardStars} ★`
              : `${ch.titleRu} пройдена! +${ch.rewardStars} ★`;
        }
      });

      if (!unlockedChapterToast) return prev;
      return {
        ...prev,
        campaign: nextCampaign,
        profiles: nextProfiles,
        magicBook: nextMagicBook,
      };
    });

    if (unlockedChapterToast) {
      audioService.playStarReward();
      setCelebrationBurst((b) => b + 1);
      showToast(unlockedChapterToast);
    }
  };

  const rewardStars = (count: number, reason: string) => {
    setGameState((prev) => {
      const nextProfiles = { ...prev.profiles };
      const targets: ('salim' | 'safina')[] =
        playMode === 'together' ? ['salim', 'safina'] : [activeProfileKey];
      targets.forEach((k) => {
        const curCounts = nextProfiles[k].activityCounts ?? {
          building: 0,
          vehicles: 0,
          animals: 0,
          drawing: 0,
          logic: 0,
          nature: 0,
        };
        const updatedCounts = { ...curCounts };
        if (reason === 'puzzle') updatedCounts.logic += 1;
        else if (reason === 'vehicle_test') updatedCounts.vehicles += 1;
        else if (reason === 'animals' || reason === 'feed_treat' || reason === 'pet_care') {
          updatedCounts.animals += 1;
        }
        else if (reason === 'drawing' || reason === 'music') updatedCounts.drawing += 1;
        else if (reason === 'insects') updatedCounts.nature += 1;

        nextProfiles[k] = {
          ...nextProfiles[k],
          stars: nextProfiles[k].stars + count,
          completedPuzzles:
            reason === 'puzzle'
              ? nextProfiles[k].completedPuzzles + 1
              : nextProfiles[k].completedPuzzles,
          activityCounts: updatedCounts,
        };
      });
      return { ...prev, profiles: nextProfiles };
    });

    if (reason === 'puzzle') {
      completeCampaignStepByAction('solve_puzzle', 'puzzles');
      recordWorldStageObjective('explore_action', 1);
    } else if (reason === 'insects') {
      completeCampaignStepByAction('interact_entity', 'insects_nature');
      recordWorldStageObjective('explore_action', 1);
    } else if (
      reason === 'drawing' ||
      reason === 'music' ||
      reason === 'science' ||
      reason === 'learn'
    ) {
      recordWorldStageObjective('explore_action', 1);
    } else if (reason === 'animals') {
      recordWorldStageObjective('pet_friend', 1);
    }
    triggerHeroEmotion('proud');
    triggerBonusPopup(count);
    showToast(`+${count} ★`);
  };

  const handleLearnWord = (cardId: string) => {
    setGameState((prev) => {
      const cur = prev.profiles[activeProfileKey];
      if (cur.learnedWords.includes(cardId)) return prev;
      return {
        ...prev,
        profiles: {
          ...prev.profiles,
          [activeProfileKey]: {
            ...cur,
            stars: cur.stars + 1,
            learnedWords: [...cur.learnedWords, cardId].slice(-200),
          },
        },
      };
    });
    recordWorldStageObjective('explore_action', 1);
  };

  const completeQuest = (questId: string, stars: number, label: string) => {
    setGameState((prev) => {
      const cur = prev.profiles[activeProfileKey];
      if (cur.completedQuests.includes(questId)) return prev;
      return {
        ...prev,
        profiles: {
          ...prev.profiles,
          [activeProfileKey]: {
            ...cur,
            stars: cur.stars + stars,
            completedQuests: [...cur.completedQuests, questId],
          },
        },
      };
    });
    audioService.playStarReward();
    showToast(`${label} (+${stars} ★)`);
  };

  const triggerRobosaurAction = (action: RobosaurState['action'], durationMs = 2200) => {
    setRobosaurState((prev) => ({ ...prev, action }));
    setTimeout(() => {
      setRobosaurState((prev) => ({ ...prev, action: 'idle' }));
    }, durationMs);
  };

  const triggerLumiAction = (action: LumiState['action'], durationMs = 2400) => {
    setLumiState({ action });
    setTimeout(() => setLumiState({ action: 'idle' }), durationMs);
  };

  const selectWorldAndOpenStudio = (target: WorldId) => {
    const safeTarget = gameState.settings.allowedWorlds.includes(target)
      ? target
      : gameState.settings.allowedWorlds[0] ?? 'family_city';
    prevNearbyIdRef.current = null;
    setNearbyFriend(null);
    setDismissedFriendId(null);
    setVictoryInfo(null);
    setInspectedCandidate(null);
    setInspectorOpen(false);
    setMovingInspectItem(null);
    setCarriedItem(null);
    setActiveContextEntity(null);
    setBackpackOpen(false);
    setMoreDrawerOpen(false);
    setWorldId(safeTarget);
    setGameState((prev) => ({
      ...prev,
      hasSavedSession: true,
      campaign: {
        ...prev.campaign,
        [activeProfileKey]: {
          ...prev.campaign[activeProfileKey],
          pausedWorldId: safeTarget,
          lastPlayedAt: Date.now(),
        },
      },
    }));
    completeCampaignStepByAction('visit_world', safeTarget);

    // Gentle voice guidance for Safina toddler mode upon entering any world
    if (playMode === 'safina') {
      const stageIdx = Math.min(4, gameState.worldLevelProgress?.safina?.[safeTarget] ?? 0);
      const stageObj = getWorldRoute(safeTarget)[stageIdx];
      if (stageObj) {
        const voiceText = getStageText(stageObj, lang).voice;
        audioService.speak(voiceText, lang, 0.9, 1.18, setIsSpeaking);
      }
    }
  };

  const handleStartPlay = (
    mode: PlayMode,
    targetWorld: WorldId = 'family_city',
    openModal?: 'quests' | 'creative' | 'learn' | 'avatar',
  ) => {
    audioService.playClick();
    setPlayMode(mode);
    const safeTarget = gameState.settings.allowedWorlds.includes(targetWorld)
      ? targetWorld
      : gameState.settings.allowedWorlds[0] ?? 'family_city';
    prevNearbyIdRef.current = null;
    setNearbyFriend(null);
    setDismissedFriendId(null);
    setVictoryInfo(null);
    setInspectedCandidate(null);
    setInspectorOpen(false);
    setMovingInspectItem(null);
    setCarriedItem(null);
    setActiveContextEntity(null);
    setWorldId(safeTarget);
    setIsMainMenu(false);
    setBackpackOpen(false);

    setGameState((prev) => ({
      ...prev,
      hasSavedSession: true,
      heroCustomization: {
        ...prev.heroCustomization,
        activeControlledHero: mode === 'safina' ? 'safina' : mode === 'salim' ? 'salim' : prev.heroCustomization.activeControlledHero,
        showSalim: mode === 'safina' ? prev.heroCustomization.showSalim : true,
        showSafina: mode === 'salim' ? prev.heroCustomization.showSafina : true,
      },
      campaign: {
        ...prev.campaign,
        [mode === 'safina' ? 'safina' : 'salim']: {
          ...prev.campaign[mode === 'safina' ? 'safina' : 'salim'],
          pausedWorldId: safeTarget,
          lastPlayedAt: Date.now(),
        },
      },
    }));

    if (mode === 'safina') {
      const greeting =
        lang === 'kz'
          ? `Сәлем! Мен ${gameState.profiles.safina.displayName}мын, сиқырлы таяқшаммен бірге ойнайық!`
          : `Привет! Я ${gameState.profiles.safina.displayName}, давай творить чудеса с волшебным посохом!`;
      audioService.speak(greeting, lang, 0.9, 1.18, setIsSpeaking);
      triggerLumiAction('magic');
      window.setTimeout(() => {
        viewportHandleRef.current?.triggerHeroAnimation('safina', 'magic_staff', 1800);
      }, 120);
      showToast(greeting);
    } else if (mode === 'salim') {
      const greeting =
        lang === 'kz'
          ? `Сәлем! Мен ${gameState.profiles.salim.displayName}мын, құрылыс пен жаңалықтарға дайынмын!`
          : `Привет! Я ${gameState.profiles.salim.displayName}, готов строить и исследовать миры!`;
      audioService.speak(greeting, lang, 0.95, 1.0, setIsSpeaking);
      triggerRobosaurAction('cheer');
      window.setTimeout(() => {
        viewportHandleRef.current?.triggerHeroAnimation('salim', 'wave', 1800);
      }, 120);
      showToast(greeting);
    } else {
      const greeting =
        lang === 'kz'
          ? `Сәлем! ${gameState.profiles.safina.displayName} мен ${gameState.profiles.salim.displayName} саяхатқа дайын!`
          : `Привет! ${gameState.profiles.safina.displayName} и ${gameState.profiles.salim.displayName} готовы к приключениям!`;
      audioService.speak(greeting, lang, 0.94, 1.1, setIsSpeaking);
      triggerRobosaurAction('cheer');
      triggerLumiAction('wave');
      window.setTimeout(() => {
        viewportHandleRef.current?.triggerHeroAnimation('safina', 'wave', 1800);
        viewportHandleRef.current?.triggerHeroAnimation('salim', 'joy', 1800);
      }, 120);
      showToast(greeting);
    }

    if (openModal === 'quests') setActiveModal('campaign');
    else if (openModal) setActiveModal(openModal);
  };

  const handleContinueAdventure = () => {
    const resumeWorld = activeCampaign.pausedWorldId ?? 'family_city';
    handleStartPlay(playMode, resumeWorld);
  };

  const advanceWorldStage = (stageIndexOverride?: number) => {
    const curStage = gameState.worldLevelProgress?.[activeProfileKey]?.[worldId] ?? 0;
    if (curStage >= 5) return;
    if (typeof stageIndexOverride === 'number' && stageIndexOverride !== curStage) return;

    const completedStage = worldStages[curStage];
    const nextStage = Math.min(5, curStage + 1);
    const starsEarned = completedStage?.rewardStars ?? 3;

    setGameState((prev) => {
      const prevStage = prev.worldLevelProgress?.[activeProfileKey]?.[worldId] ?? 0;
      if (prevStage !== curStage || prevStage >= 5) return prev;
      const nextProgress = {
        ...prev.worldLevelProgress,
        [activeProfileKey]: {
          ...(prev.worldLevelProgress?.[activeProfileKey] ?? {}),
          [worldId]: nextStage,
        },
      };
      const nextStepProgress = {
        ...(prev.worldStageStepProgress ?? { salim: {}, safina: {} }),
        [activeProfileKey]: {
          ...(prev.worldStageStepProgress?.[activeProfileKey] ?? {}),
          [worldId]: 0,
        },
      };
      const curProf = prev.profiles[activeProfileKey];
      const nextBook =
        nextStage === 5
          ? [
              {
                id: `mb_world_${worldId}_${Date.now()}`,
                type: 'achievement' as const,
                title: lang === 'kz' ? `${worldId}: 5 кезең аяқталды!` : `Мир пройден (5/5): ${worldId}`,
                worldId,
                childKey: playMode,
                note: completedStage ? getStageText(completedStage, lang).title : '',
                createdAt: Date.now(),
              },
              ...prev.magicBook,
            ].slice(0, 40)
          : prev.magicBook;

      return {
        ...prev,
        worldLevelProgress: nextProgress,
        worldStageStepProgress: nextStepProgress,
        profiles: {
          ...prev.profiles,
          [activeProfileKey]: {
            ...curProf,
            stars: curProf.stars + starsEarned,
          },
        },
        magicBook: nextBook,
      };
    });

    audioService.playStarReward();
    if (nextStage === 5) {
      audioService.playFireworks();
      const totalWorldStars = worldStages.reduce((sum, st) => sum + st.rewardStars, 0);
      setVictoryInfo({ worldId, earnedStars: totalWorldStars });
    }
    setCelebrationBurst((b) => b + 1);
    triggerBonusPopup(starsEarned);
    const stageTitle = completedStage ? getStageText(completedStage, lang).title : '';
    showToast(
      lang === 'kz'
        ? `Кезең аяқталды (${nextStage}/5): ${stageTitle} +${starsEarned} ★`
        : `Этап пройден (${nextStage}/5): ${stageTitle} +${starsEarned} ★`,
    );
  };

  const recordWorldStageObjective = (
    objectiveType: StageObjectiveType,
    amount = 1,
  ): boolean => {
    const curStage = gameState.worldLevelProgress?.[activeProfileKey]?.[worldId] ?? 0;
    if (curStage >= 5) return false;
    const stage = worldStages[curStage];
    if (!stage || stage.objectiveType !== objectiveType) return false;

    const curStep = gameState.worldStageStepProgress?.[activeProfileKey]?.[worldId] ?? 0;
    const nextStep = curStep + amount;
    if (nextStep >= stage.targetCount) {
      advanceWorldStage(curStage);
      return true;
    }

    setGameState((prev) => ({
      ...prev,
      worldStageStepProgress: {
        ...(prev.worldStageStepProgress ?? { salim: {}, safina: {} }),
        [activeProfileKey]: {
          ...(prev.worldStageStepProgress?.[activeProfileKey] ?? {}),
          [worldId]: nextStep,
        },
      },
    }));
    return true;
  };

  const markFriendCompleted = (friendId: string) => {
    setGameState((prev) => {
      const existing = prev.completedFriendRequests ?? [];
      if (existing.includes(friendId)) return prev;
      return {
        ...prev,
        completedFriendRequests: [...existing, friendId].slice(-80),
      };
    });
  };

  const handleNearbyFriendChange = (friend: NearbyFriendInfo | null) => {
    const nextId = friend?.friendId ?? null;
    if (nextId !== prevNearbyIdRef.current) {
      prevNearbyIdRef.current = nextId;
      setDismissedFriendId(null);
    }
    if (friend?.source === 'click') {
      setDismissedFriendId(null);
      setFriendExpandTrigger((n) => n + 1);
    }
    setNearbyFriend(friend);
  };

  const handleFeedFriend = (friendId: string, foodId: FoodTreatId) => {
    const spec =
      (nearbyFriend?.friendId === friendId ? nearbyFriend.spec : undefined) ??
      getFriendSpecById(friendId);
    const treat = FOOD_TREATS.find((f) => f.id === foodId);
    const isFav = Boolean(spec?.favoriteFood && spec.favoriteFood === foodId);

    viewportHandleRef.current?.triggerFriendReaction(friendId, 'feed');
    viewportHandleRef.current?.triggerHeroAnimation(activeControlledHeroKey, 'joy', 1400);
    audioService.playHappyPet();
    triggerHeroEmotion('happy');
    setCelebrationBurst((b) => b + 1);
    markFriendCompleted(friendId);

    const bonus = isFav ? 3 : 2;
    rewardStars(bonus, 'feed_treat');
    const reply = spec
      ? lang === 'kz'
        ? spec.happyKz
        : spec.happyRu
      : lang === 'kz'
        ? `${treat?.emoji ?? '🍓'} Өте дәмді! Рақмет!`
        : `${treat?.emoji ?? '🍓'} Очень вкусно! Спасибо!`;
    audioService.speak(reply, lang, 0.94, isSafina ? 1.16 : 1.04, setIsSpeaking);
    showToast(`${treat?.emoji ?? ''} ${reply}`);

    recordWorldStageObjective('feed_friend', 1);
    completeCampaignStepByAction('care_pet', worldId);
  };

  const handlePetFriend = (friendId: string) => {
    const spec =
      (nearbyFriend?.friendId === friendId ? nearbyFriend.spec : undefined) ??
      getFriendSpecById(friendId);
    viewportHandleRef.current?.triggerFriendReaction(friendId, 'pet');
    viewportHandleRef.current?.triggerHeroAnimation(activeControlledHeroKey, 'pet', 1400);
    audioService.playHappyPet();
    triggerHeroEmotion('happy');
    setCelebrationBurst((b) => b + 1);
    markFriendCompleted(friendId);

    rewardStars(2, 'pet_care');
    const reply = spec
      ? lang === 'kz'
        ? spec.happyKz
        : spec.happyRu
      : lang === 'kz'
        ? 'Мейірімді досым, рақмет!'
        : 'Как приятно! Спасибо, добрый друг!';
    audioService.speak(reply, lang, 0.94, isSafina ? 1.16 : 1.04, setIsSpeaking);
    showToast(`❤️ ${reply}`);

    recordWorldStageObjective('pet_friend', 1);
    completeCampaignStepByAction('care_pet', worldId);
  };

  const handleBuildFriendRequest = (friend: NearbyFriendInfo) => {
    const spec = friend.spec;
    viewportHandleRef.current?.triggerFriendReaction(friend.friendId, 'celebrate');
    markFriendCompleted(friend.friendId);

    if (
      spec?.requestKind === 'build_house' ||
      spec?.requestKind === 'build_castle' ||
      spec?.requestKind === 'build_tower'
    ) {
      if (
        (worldId === 'family_city' || worldId === 'construction_city') &&
        spec.requestedBuildingType
      ) {
        handleAddBuilding(
          spec.requestedBuildingType,
          lang === 'kz' ? 'Досқа арналған үй' : 'Постройка для друга',
          spec.requestKind === 'build_castle' ? '#A855F7' : '#F59E0B',
        );
      } else if (worldId === 'block_workshop' && spec.requestedBlueprintId) {
        handleInstantBuildBlueprint(spec.requestedBlueprintId);
        recordWorldStageObjective('build_object', 4);
      } else {
        rewardStars(3, 'building');
        recordWorldStageObjective('build_object', 1);
      }
    } else if (spec?.requestKind === 'build_bridge') {
      audioService.playCraftSuccess();
      setCelebrationBurst((b) => b + 1);
      rewardStars(3, 'building');
      if (!recordWorldStageObjective('build_object', 1) && activeWorldStage === 3) {
        advanceWorldStage(3);
      }
    } else if (spec?.requestKind === 'build_car') {
      audioService.playVehicleHorn();
      rewardStars(2, 'vehicle_test');
      recordWorldStageObjective('build_object', 1);
      setActiveModal('vehicles');
    } else {
      audioService.playMagicSparkle();
      triggerLumiAction('magic', 1600);
      setCelebrationBurst((b) => b + 1);
      rewardStars(2, 'magic');
      recordWorldStageObjective('explore_action', 1);
    }

    const reply = spec
      ? lang === 'kz'
        ? spec.happyKz
        : spec.happyRu
      : lang === 'kz'
        ? 'Керемет көмек!'
        : 'Отличная помощь!';
    audioService.speak(reply, lang, 0.94, isSafina ? 1.15 : 1.03, setIsSpeaking);
    showToast(reply);
  };

  const handleCheckpointReached = (_checkpointId: string) => {
    audioService.playCheckpointPass();
    setCelebrationBurst((b) => b + 1);
    triggerHeroEmotion('proud');
    rewardStars(2, 'vehicle_test');
    recordWorldStageObjective('drive_checkpoint', 1);
    showToast(
      lang === 'kz'
        ? 'Қақпадан сәтті өттің! +2 ★'
        : 'Контрольные ворота пройдены! +2 ★',
    );
  };

  const handleInteractEntity = (payload: {
    type: string;
    ruName?: string;
    kzName?: string;
    id?: string;
    stageIndex?: number;
    robotRole?: string;
    insectSpecies?: string;
    stationStep?: number;
    vehicleKind?: string;
  }) => {
    if (payload.type === 'quest_hotspot') {
      advanceWorldStage(payload.stageIndex);
      return;
    }
    if (payload.type === 'construction_crane') {
      showToast(lang === 'kz' ? payload.kzName ?? t(lang, 'craneModeTitle') : payload.ruName ?? t(lang, 'craneModeTitle'));
      recordWorldStageObjective('explore_action', 1);
      return;
    }
    if (payload.type === 'garden_plot') {
      audioService.playClick();
      if (payload.id) setActiveGardenPlotId(payload.id);
      return;
    }
    if (payload.type === 'fishing_spot') {
      viewportHandleRef.current?.castOrReelFishing();
      return;
    }
    if (payload.type === 'patrol_pickup' || payload.type === 'police_station') {
      if (payload.ruName && payload.kzName) {
        showToast(lang === 'kz' ? payload.kzName : payload.ruName);
      }
      return;
    }
    if (payload.type === 'drive_enter' || payload.type === 'drive_exit') {
      audioService.playVehicleHorn();
      setActiveContextEntity(payload.type === 'drive_enter' ? payload : null);
      if (payload.ruName && payload.kzName) {
        showToast(lang === 'kz' ? payload.kzName : payload.ruName);
      }
      return;
    }
    if (payload.type === 'robot') {
      setActiveContextEntity(payload);
      if (payload.ruName && payload.kzName) {
        showToast(lang === 'kz' ? payload.kzName : payload.ruName);
      }
      recordWorldStageObjective('explore_action', 1);
      completeCampaignStepByAction('interact_entity', worldId);
      return;
    }
    if (payload.type === 'insect') {
      setActiveContextEntity(payload);
      if (payload.insectSpecies) {
        const sp = payload.insectSpecies;
        setGameState((prev) => ({
          ...prev,
          observedInsectIds: prev.observedInsectIds.includes(sp)
            ? prev.observedInsectIds
            : [...prev.observedInsectIds, sp],
        }));
        const meta = INSECT_SPECIES.find((i) => i.id === sp);
        if (meta) {
          audioService.speakBilingual(meta.ru, meta.kz, lang);
        }
      }
      if (payload.ruName && payload.kzName) {
        showToast(lang === 'kz' ? payload.kzName : payload.ruName);
      }
      rewardStars(1, 'insects');
      return;
    }
    if (payload.type === 'factory_station') {
      setActiveContextEntity(payload);
      if (typeof payload.stationStep === 'number') {
        const nextStep = Math.min(AUTO_FACTORY_STEPS.length - 1, Math.max(0, payload.stationStep));
        setGameState((prev) => ({
          ...prev,
          autoFactoryOrder: {
            ...prev.autoFactoryOrder,
            stepIndex: nextStep,
          },
        }));
      }
      if (payload.ruName && payload.kzName) {
        showToast(lang === 'kz' ? payload.kzName : payload.ruName);
      }
      recordWorldStageObjective('explore_action', 1);
      completeCampaignStepByAction('assemble_vehicle', worldId);
      return;
    }
    if (payload.type === 'vet_station') {
      setActiveContextEntity(payload);
      if (payload.ruName && payload.kzName) {
        showToast(lang === 'kz' ? payload.kzName : payload.ruName);
      }
      recordWorldStageObjective('explore_action', 1);
      return;
    }
    if (payload.type === 'fruit_tree' || payload.type === 'water') {
      audioService.playMagicSparkle();
      triggerHeroEmotion('happy');
      if (payload.ruName && payload.kzName) {
        showToast(lang === 'kz' ? payload.kzName : payload.ruName);
      }
      recordWorldStageObjective('explore_action', 1);
      return;
    }
    if (payload.type === 'bonus_star') {
      audioService.playStarReward();
      triggerRobosaurAction('cheer', 1400);
      triggerLumiAction('magic', 1400);
      rewardStars(1, 'bonus_star');
      recordWorldStageObjective('collect_star', 1);
      completeCampaignStepByAction('interact_entity', worldId);
    } else if (payload.type === 'salim') {
      audioService.playCraftSuccess();
      viewportHandleRef.current?.triggerHeroAnimation('salim', 'joy', 1600);
      triggerHeroEmotion('proud');
      const name = gameState.profiles.salim.displayName;
      showToast(
        lang === 'kz'
          ? `${name}: Кел, бірге үй салайық!`
          : `${name}: Привет! Давай строить и исследовать вместе!`,
      );
      recordWorldStageObjective('explore_action', 1);
    } else if (payload.type === 'safina') {
      audioService.playMagicSparkle();
      viewportHandleRef.current?.triggerHeroAnimation('safina', 'magic_staff', 1800);
      triggerHeroEmotion('happy');
      const name = gameState.profiles.safina.displayName;
      showToast(
        lang === 'kz'
          ? `${name}: Сиқырлы жапырақ жарқырады!`
          : `${name}: Смотри, как сияет мой осенний посох!`,
      );
      recordWorldStageObjective('explore_action', 1);
    } else if (payload.type === 'robosaur') {
      audioService.playTransform();
      audioService.playCharacterChirp('rex');
      const forms: TransformerForm[] = ['dino', 'robot', 'car', 'builder', 'plane'];
      const nextIdx = (forms.indexOf(robosaurState.transformerForm) + 1) % forms.length;
      const nextForm = forms[nextIdx];
      setRobosaurState({
        isRobotForm: nextForm !== 'dino',
        transformerForm: nextForm,
        action: 'cheer',
      });
      triggerHeroEmotion('proud');
      setTimeout(() => setRobosaurState((p) => ({ ...p, action: 'idle' })), 1800);
      showToast(
        lang === 'kz'
          ? `Рекс түрленді: ${nextForm}!`
          : `Рекс трансформировался: ${nextForm}!`,
      );
      recordWorldStageObjective('explore_action', 1);
      completeCampaignStepByAction('assemble_vehicle', worldId);
    } else if (payload.type === 'lumi') {
      audioService.playCharacterChirp('lumi');
      triggerLumiAction('magic');
      triggerHeroEmotion('happy');
      const name = gameState.profiles.safina.displayName;
      showToast(lang === 'kz' ? `Люми ${name}ға сиқыр сыйлады!` : `Люми дарит волшебство ${name}е!`);
      recordWorldStageObjective('explore_action', 1);
    } else if (payload.type === 'villager') {
      audioService.playCharacterChirp('lumi');
      triggerHeroEmotion('happy');
      if (payload.ruName && payload.kzName) {
        const line = lang === 'kz' ? payload.kzName : payload.ruName;
        showToast(line);
      }
      completeCampaignStepByAction('interact_entity', worldId);
    } else if (payload.type === 'settled_animal') {
      const pet = gameState.settledAnimals.find((a) => a.id === payload.id);
      const speciesMeta = SETTLEABLE_ANIMALS.find((m) => m.kind === pet?.kind);
      audioService.playAnimalSound(pet?.kind ?? 'puppy');
      audioService.playCharacterChirp('pet');
      triggerHeroEmotion('happy');
      if (pet && speciesMeta) {
        const hint = lang === 'kz' ? speciesMeta.hintKz : speciesMeta.hintRu;
        const line = `${pet.name}: ${hint}`;
        audioService.speak(line, lang, 0.94, isSafina ? 1.15 : 1.02, setIsSpeaking);
        showToast(line);
      } else if (payload.ruName && payload.kzName) {
        showToast(lang === 'kz' ? payload.kzName : payload.ruName);
      }
      completeCampaignStepByAction('interact_entity', worldId);
    } else if (payload.type === 'animal') {
      audioService.playAnimalSound(
        payload.ruName === 'Кошка'
          ? 'cat'
          : payload.ruName === 'Корова'
            ? 'cow'
            : payload.ruName === 'Дельфин'
              ? 'dolphin'
              : payload.ruName === 'Щенок'
                ? 'puppy'
                : 'dino',
      );
      triggerHeroEmotion('curious');
      if (payload.ruName && payload.kzName) {
        audioService.speakBilingual(payload.ruName, payload.kzName, lang);
        showToast(`${payload.ruName} · ${payload.kzName}`);
      }
      if (worldId === 'magic_kingdom') {
        completeQuest('q_magic_flowers', 5, lang === 'kz' ? 'Сиқырлы бақ!' : 'Волшебный сад!');
      }
      recordWorldStageObjective('explore_action', 1);
      completeCampaignStepByAction('interact_entity', worldId);
    } else if (payload.type === 'dino_egg') {
      audioService.playAnimalSound('dino');
      triggerHeroEmotion('surprised');
      completeQuest(
        'q_dino_egg',
        5,
        lang === 'kz' ? 'Динозавр жұмыртқасы табылды!' : 'Яйцо динозавра найдено!',
      );
      recordWorldStageObjective('explore_action', 1);
      completeCampaignStepByAction('interact_entity', 'dino_valley');
    } else if (payload.type === 'flower') {
      audioService.playMagicSparkle();
      rewardStars(1, 'insects');
      recordWorldStageObjective('explore_action', 1);
    } else if (payload.type === 'treasure') {
      audioService.playStarReward();
      triggerHeroEmotion('proud');
      if (worldId === 'underwater') {
        completeQuest('q_ocean_treasure', 5, lang === 'kz' ? 'Мұхит қазынасы!' : 'Морское сокровище!');
      } else {
        rewardStars(2, 'treasure');
      }
      recordWorldStageObjective('explore_action', 1);
      completeCampaignStepByAction('interact_entity', worldId);
    } else if (payload.type === 'rocket') {
      audioService.playTransform();
      triggerHeroEmotion('surprised');
      completeQuest('q_space_launch', 5, lang === 'kz' ? 'Зымыран ұшты!' : 'Ракета запущена!');
      recordWorldStageObjective('explore_action', 1);
      completeCampaignStepByAction('interact_entity', 'space');
    } else if (payload.type === 'planet' || payload.type === 'vehicle') {
      audioService.playVehicleHorn();
      triggerHeroEmotion('curious');
      if (payload.type === 'vehicle') {
        setActiveContextEntity(payload);
      }
      if (payload.ruName && payload.kzName) {
        audioService.speakBilingual(payload.ruName, payload.kzName, lang);
        showToast(`${payload.ruName} · ${payload.kzName}`);
      }
      recordWorldStageObjective('explore_action', 1);
      completeCampaignStepByAction('interact_entity', worldId);
    }
  };

  const handleDeepQuestComplete = (
    deepWorld: 'underwater' | 'dino_valley',
    questId: string,
  ) => {
    const list = deepWorld === 'underwater' ? UNDERWATER_QUESTS : DINO_VALLEY_QUESTS;
    const questMeta = list.find((q) => q.id === questId);
    if (!questMeta) return;

    let newlyCompleted = false;
    setGameState((prev) => {
      const existing =
        deepWorld === 'underwater' ? prev.underwaterQuestIds ?? [] : prev.dinoQuestIds ?? [];
      if (existing.includes(questId)) return prev;
      newlyCompleted = true;
      const nextIds = [...existing, questId];
      const curProf = prev.profiles[activeProfileKey];
      return {
        ...prev,
        underwaterQuestIds: deepWorld === 'underwater' ? nextIds : prev.underwaterQuestIds ?? [],
        dinoQuestIds: deepWorld === 'dino_valley' ? nextIds : prev.dinoQuestIds ?? [],
        profiles: {
          ...prev.profiles,
          [activeProfileKey]: {
            ...curProf,
            stars: curProf.stars + questMeta.rewardStars,
          },
        },
      };
    });

    if (newlyCompleted) {
      audioService.playStarReward();
      setCelebrationBurst((b) => b + 1);
      triggerHeroEmotion('proud');
      triggerBonusPopup(questMeta.rewardStars);
      recordWorldStageObjective('explore_action', 1);
      const dialogue = lang === 'kz' ? questMeta.kzDialogue : questMeta.ruDialogue;
      audioService.speak(dialogue, lang, 0.94, isSafina ? 1.15 : 1.03, setIsSpeaking);
      showToast(`${questMeta.badgeEmoji} ${dialogue} (+${questMeta.rewardStars} ★)`);
    }
  };

  const handleConstructionAdvance = () => {
    const curStage = gameState.constructionStage ?? 0;
    if (curStage >= 4) {
      showToast(t(lang, 'constructionDoneLabel'));
      return;
    }
    const stepMeta = CONSTRUCTION_SIM_STEPS[curStage];
    const nextStage = Math.min(4, curStage + 1);
    const starsEarned = stepMeta?.rewardStars ?? 4;

    setGameState((prev) => {
      const cur = prev.constructionStage ?? 0;
      if (cur >= 4) return prev;
      const curProf = prev.profiles[activeProfileKey];
      return {
        ...prev,
        constructionStage: Math.min(4, cur + 1),
        profiles: {
          ...prev.profiles,
          [activeProfileKey]: {
            ...curProf,
            stars: curProf.stars + starsEarned,
          },
        },
      };
    });

    if (nextStage === 1) audioService.playConcretePour();
    else if (nextStage === 4) {
      audioService.playCraneLift();
      audioService.playFireworks();
    } else {
      audioService.playCraftSuccess();
    }
    setCelebrationBurst((b) => b + 1);
    triggerBonusPopup(starsEarned);
    recordWorldStageObjective('build_object', 2);
    const title = stepMeta ? (lang === 'kz' ? stepMeta.kzTitle : stepMeta.ruTitle) : '';
    showToast(`🏗️ ${title} (+${starsEarned} ★)`);
  };

  const handleConstructionReset = () => {
    audioService.playClick();
    setGameState((prev) => ({ ...prev, constructionStage: 0 }));
    showToast(t(lang, 'constructionResetBtn'));
  };

  const handleToggleDinoCycle = () => {
    audioService.playClick();
    setGameState((prev) => ({
      ...prev,
      dinoCycleAuto: !(prev.dinoCycleAuto ?? true),
    }));
  };

  const handleVehicleDriveTick = (chassis: string, distMeters: number) => {
    const nextTotal = (vehicleMetersRef.current[chassis] ?? 0) + distMeters;
    vehicleMetersRef.current[chassis] = nextTotal;
    setVehicleDriveMeters((prev) => ({ ...prev, [chassis]: nextTotal }));

    const doneSet = new Set(gameState.completedVehicleMissionIds ?? []);
    const candidate =
      (activeVehicleMissionId
        ? VEHICLE_MISSIONS.find(
            (m) => m.id === activeVehicleMissionId && m.vehicleType === chassis && !doneSet.has(m.id),
          )
        : undefined) ??
      VEHICLE_MISSIONS.find(
        (m) => m.vehicleType === chassis && m.worldId === worldId && !doneSet.has(m.id),
      ) ??
      VEHICLE_MISSIONS.find((m) => m.vehicleType === chassis && !doneSet.has(m.id));

    if (!candidate) return;
    if (activeProfile.stars < candidate.unlockStars) return;

    const targetMeters = getMissionTargetMeters(candidate.index);
    if (nextTotal < targetMeters) return;

    vehicleMetersRef.current[chassis] = 0;
    setVehicleDriveMeters((prev) => ({ ...prev, [chassis]: 0 }));

    setGameState((prev) => {
      const existing = prev.completedVehicleMissionIds ?? [];
      if (existing.includes(candidate.id)) return prev;
      const curProf = prev.profiles[activeProfileKey];
      return {
        ...prev,
        completedVehicleMissionIds: [...existing, candidate.id],
        profiles: {
          ...prev.profiles,
          [activeProfileKey]: {
            ...curProf,
            stars: curProf.stars + candidate.rewardStars,
          },
        },
      };
    });

    audioService.playStarReward();
    setCelebrationBurst((b) => b + 1);
    triggerBonusPopup(candidate.rewardStars);
    recordWorldStageObjective('drive_checkpoint', 1);
    const title = lang === 'kz' ? candidate.kzTitle : candidate.ruTitle;
    showToast(`${candidate.badgeEmoji} ${title} (+${candidate.rewardStars} ★)`);
  };

  const handleTeleportToSpot = (targetWorld: WorldId, x: number, z: number) => {
    audioService.playPortalMagic();
    if (targetWorld !== worldId) {
      selectWorldAndOpenStudio(targetWorld);
    }
    window.setTimeout(() => {
      const gy = groundHeightAt(x, z, targetWorld);
      viewportHandleRef.current?.teleportHeroTo(x, gy + 0.6, z);
    }, 180);
  };

  // City Building CRUD + Clone + Drag + Undo/Redo + Blueprints
  const handleAddBuilding = (type: BuildingType, label: string, colorHex: string) => {
    audioService.playStarReward();
    const angle = (gameState.buildings.length * 1.15) % (Math.PI * 2);
    const radius = 10 + (gameState.buildings.length % 3) * 3;
    const newB: PlacedBuilding = {
      id: `b_${Date.now()}`,
      buildingType: type,
      worldId: worldId === 'construction_city' ? 'construction_city' : 'family_city',
      label,
      x: Number((Math.cos(angle) * radius).toFixed(1)),
      y: 0,
      z: Number((Math.sin(angle) * radius).toFixed(1)),
      rotationY: 0,
      colorHex,
      scale: 1,
      createdBy: playMode,
      updatedAt: Date.now(),
    };
    setGameState((prev) => ({
      ...prev,
      buildingHistory: [...prev.buildingHistory.slice(-9), prev.buildings],
      buildingRedoStack: [],
      buildings: [...prev.buildings, newB],
    }));
    setSelectedBuildingId(newB.id);
    viewportHandleRef.current?.triggerHeroAnimation('salim', 'build', 1600);
    incrementActivity('building');
    completeQuest('q_build_bridge', 5, lang === 'kz' ? 'Жаңа ғимарат салынды!' : 'Новая постройка готова!');
    completeCampaignStepByAction('build_object', worldId);
    recordWorldStageObjective('build_object', 1);
  };

  const handleUpdateBuilding = (id: string, patch: Partial<PlacedBuilding>) => {
    audioService.playClick();
    setGameState((prev) => ({
      ...prev,
      buildingHistory: [...prev.buildingHistory.slice(-9), prev.buildings],
      buildingRedoStack: [],
      buildings: prev.buildings.map((b) =>
        b.id === id ? { ...b, ...patch, updatedAt: Date.now() } : b,
      ),
    }));
  };

  const handleMoveBuilding = (id: string, x: number, z: number) => {
    setGameState((prev) => ({
      ...prev,
      buildings: prev.buildings.map((b) =>
        b.id === id ? { ...b, x, z, updatedAt: Date.now() } : b,
      ),
    }));
  };

  const handleCloneBuilding = (b: PlacedBuilding) => {
    audioService.playMagicSparkle();
    const cloned: PlacedBuilding = {
      ...b,
      id: `b_${Date.now()}`,
      x: Number((b.x + 2.5).toFixed(1)),
      z: Number((b.z + 2.5).toFixed(1)),
      updatedAt: Date.now(),
    };
    setGameState((prev) => ({
      ...prev,
      buildingHistory: [...prev.buildingHistory.slice(-9), prev.buildings],
      buildingRedoStack: [],
      buildings: [...prev.buildings, cloned],
    }));
    setSelectedBuildingId(cloned.id);
    incrementActivity('building');
  };

  const handleDeleteBuilding = (id: string) => {
    audioService.playClick();
    setGameState((prev) => ({
      ...prev,
      buildingHistory: [...prev.buildingHistory.slice(-9), prev.buildings],
      buildingRedoStack: [],
      buildings: prev.buildings.filter((b) => b.id !== id),
    }));
    setSelectedBuildingId(null);
  };

  const handleUndoBuilding = () => {
    setGameState((prev) => {
      if (prev.buildingHistory.length === 0) return prev;
      const previous = prev.buildingHistory[prev.buildingHistory.length - 1];
      return {
        ...prev,
        buildingRedoStack: [...prev.buildingRedoStack.slice(-9), prev.buildings],
        buildings: previous,
        buildingHistory: prev.buildingHistory.slice(0, -1),
      };
    });
    setSelectedBuildingId(null);
  };

  const handleRedoBuilding = () => {
    setGameState((prev) => {
      if (prev.buildingRedoStack.length === 0) return prev;
      const next = prev.buildingRedoStack[prev.buildingRedoStack.length - 1];
      return {
        ...prev,
        buildingHistory: [...prev.buildingHistory.slice(-9), prev.buildings],
        buildings: next,
        buildingRedoStack: prev.buildingRedoStack.slice(0, -1),
      };
    });
    setSelectedBuildingId(null);
  };

  const handleSaveBlueprint = () => {
    audioService.playStarReward();
    const bp: CityBlueprint = {
      id: `bp_${Date.now()}`,
      name: `${lang === 'kz' ? 'Жоба' : 'Чертёж'} #${gameState.blueprints.length + 1}`,
      buildings: gameState.buildings.slice(0, 28),
      createdAt: Date.now(),
    };
    setGameState((prev) => ({
      ...prev,
      blueprints: [bp, ...prev.blueprints].slice(0, 12),
    }));
    showToast(lang === 'kz' ? 'Қала сызбасы сақталды!' : 'Чертёж города сохранён!');
  };

  const handleLoadBlueprint = (bp: CityBlueprint) => {
    audioService.playMagicSparkle();
    setGameState((prev) => ({
      ...prev,
      buildingHistory: [...prev.buildingHistory.slice(-9), prev.buildings],
      buildingRedoStack: [],
      buildings: bp.buildings,
    }));
    setSelectedBuildingId(null);
    showToast(bp.name);
  };

  // Real 3D Voxel Sandbox actions (place, break, pick, multi-block tools, crafting, harvest tools, Undo/Redo, Save/Load)
  const commitVoxelChanges = (
    dirtyChunks: string[],
    collectedPatch?: Record<number, number>,
  ) => {
    const engine = voxelEngineRef.current;
    if (!engine) return;
    dirtyChunks.forEach((ck) => dirtyChunksRef.current.add(ck));
    setVoxelRevision((r) => r + 1);
    const curHeroPos = viewportHandleRef.current?.getHeroPosition();
    setGameState((prev) => ({
      ...prev,
      hasSavedSession: true,
      voxelWorld: {
        ...prev.voxelWorld,
        seed: engine.seed,
        heroPos: curHeroPos ?? prev.voxelWorld.heroPos,
        deltas: { ...engine.deltas },
        collectedCounts: collectedPatch ?? prev.voxelWorld.collectedCounts,
        lastUpdatedAt: Date.now(),
      },
    }));
  };

  const handleSelectHotbarSlot = (slotIdx: number) => {
    audioService.playClick();
    const clamped = Math.min(8, Math.max(0, slotIdx));
    setGameState((prev) => ({
      ...prev,
      voxelWorld: { ...prev.voxelWorld, selectedSlot: clamped },
    }));
    if (voxelToolMode === 'eyedropper') {
      setVoxelToolMode('place');
    }
  };

  const handleAssignVoxelToSlot = (slotIdx: number, voxelId: VoxelTypeId) => {
    audioService.playClick();
    setGameState((prev) => {
      const nextHotbar = [...(prev.voxelWorld.hotbar ?? DEFAULT_VOXEL_HOTBAR)];
      nextHotbar[slotIdx] = voxelId;
      return {
        ...prev,
        voxelWorld: {
          ...prev.voxelWorld,
          hotbar: nextHotbar.slice(0, 9),
          selectedSlot: slotIdx,
        },
      };
    });
    setVoxelToolMode('place');
  };

  const tryPlaceVoxelEdits = (
    coords: Array<{ x: number; y: number; z: number }>,
    voxelId: VoxelTypeId,
    heroCoord?: { x: number; y: number; z: number },
  ): boolean => {
    const engine = voxelEngineRef.current;
    if (!engine) return false;
    const solidPlacement = isVoxelSolid(voxelId);
    const filteredCoords = coords.filter((c) => {
      if (c.y < 1 || c.y >= CHUNK_HEIGHT) return false;
      if (
        solidPlacement &&
        heroCoord &&
        c.x === heroCoord.x &&
        c.z === heroCoord.z &&
        (c.y === heroCoord.y || c.y === heroCoord.y + 1)
      ) {
        return false;
      }
      return true;
    });

    if (filteredCoords.length === 0) return false;

    const currentCounts = { ...(gameState.voxelWorld.collectedCounts ?? {}) };
    if (sandboxMode !== 'creative') {
      const owned = currentCounts[voxelId] ?? 0;
      if (owned < filteredCoords.length) {
        const meta = getVoxelMeta(voxelId);
        const blockTitle = meta ? (lang === 'kz' ? meta.kz : meta.ru) : '';
        showToast(
          lang === 'kz'
            ? `${blockTitle} жеткіліксіз (${owned}/${filteredCoords.length})! Кен қаз немесе Шығармашылықты қос.`
            : `Не хватает блоков «${blockTitle}» (${owned}/${filteredCoords.length})! Добывай ресурсы или включи Творчество ∞.`,
        );
        return false;
      }
    }

    const edits = filteredCoords.map((c) => ({ x: c.x, y: c.y, z: c.z, next: voxelId }));
    const { applied, dirtyChunks } = engine.applyEditBatch(edits, true);
    if (applied.length === 0) return false;

    if (sandboxMode !== 'creative') {
      currentCounts[voxelId] = Math.max(0, (currentCounts[voxelId] ?? 0) - applied.length);
    }

    audioService.playClick();
    commitVoxelChanges(dirtyChunks, sandboxMode !== 'creative' ? currentCounts : undefined);
    incrementActivity('building');
    recordWorldStageObjective('build_object', applied.length);
    return true;
  };

  const handlePlaceVoxelAt = (gx: number, gy: number, gz: number, facingYaw = 0) => {
    if (gy < 1 || gy >= CHUNK_HEIGHT) {
      const msg =
        lang === 'kz'
          ? 'Биіктік шегіне жетті! Жанынан салып көр!'
          : 'Башня достигла самого неба! Попробуй построить рядом!';
      setLastMistake(msg);
      showToast(msg);
      return;
    }

    setLastMistake(null);
    const effectiveStamp: BlockStampMode =
      voxelStampMode === '1x1' && equippedToolId === 'golden_trowel' ? 'wall3x1' : voxelStampMode;
    const coords = computeStampCoords(gx, gy, gz, effectiveStamp, facingYaw);
    tryPlaceVoxelEdits(coords, activeVoxelId);
  };

  const executeBreakCoords = (coords: Array<{ x: number; y: number; z: number }>) => {
    const engine = voxelEngineRef.current;
    if (!engine || coords.length === 0) return;

    const edits = coords
      .filter((c) => c.y > 0)
      .map((c) => ({ x: c.x, y: c.y, z: c.z, next: 0 as VoxelTypeId }));
    if (edits.length === 0) return;

    const { applied, dirtyChunks } = engine.applyEditBatch(edits, true);
    if (applied.length === 0) return;

    const toolMeta = getHarvestToolMeta(activeHarvestTool);
    let hitOre = false;
    let discoveredRareName: string | null = null;

    const nextCollected = { ...(gameState.voxelWorld.collectedCounts ?? {}) };
    applied.forEach((c) => {
      if (c.prev !== 0) {
        const prevMeta = getVoxelMeta(c.prev);
        const yieldCount = getHarvestYieldCount(
          activeHarvestTool,
          prevMeta?.preferredTool ?? 'hand',
        );
        nextCollected[c.prev] = (nextCollected[c.prev] ?? 0) + yieldCount;
        if (prevMeta?.preferredTool === 'pickaxe') hitOre = true;
        if (prevMeta && (prevMeta.rarity === 'rare' || prevMeta.rarity === 'magic')) {
          discoveredRareName = `${lang === 'kz' ? prevMeta.kz : prevMeta.ru} (+${yieldCount})`;
        }
      }
    });

    if (hitOre || toolMeta.id.includes('pickaxe')) {
      audioService.playMiningHit();
    } else {
      audioService.playBlockBreak();
    }

    commitVoxelChanges(dirtyChunks, nextCollected);
    if (discoveredRareName) {
      showToast(
        lang === 'kz' ? `Сирек олжа: ${discoveredRareName}!` : `Редкая добыча: ${discoveredRareName}!`,
      );
    }
  };

  const handleBreakVoxelAt = (gx: number, gy: number, gz: number) => {
    const engine = voxelEngineRef.current;
    if (!engine) return;
    if (gy <= 0) {
      showToast(lang === 'kz' ? 'Төменгі тас бұзылмайды!' : 'Нижний камень мира защищён!');
      return;
    }

    const toolMeta = getHarvestToolMeta(activeHarvestTool);
    const targets: Array<{ x: number; y: number; z: number }> = [{ x: gx, y: gy, z: gz }];
    if (toolMeta.areaBreakRadius && toolMeta.areaBreakRadius > 0) {
      const neighbors = [
        { x: gx + 1, y: gy, z: gz },
        { x: gx - 1, y: gy, z: gz },
        { x: gx, y: gy, z: gz + 1 },
        { x: gx, y: gy, z: gz - 1 },
      ];
      neighbors.forEach((n) => {
        if (n.y > 0 && engine.getVoxel(n.x, n.y, n.z) !== 0) {
          targets.push(n);
        }
      });
    }

    executeBreakCoords(targets);
  };

  const handlePickVoxelId = (voxelId: VoxelTypeId) => {
    if (voxelId === 0) return;
    audioService.playClick();
    const existingIdx = voxelHotbar.indexOf(voxelId);
    if (existingIdx >= 0) {
      setGameState((prev) => ({
        ...prev,
        voxelWorld: { ...prev.voxelWorld, selectedSlot: existingIdx },
      }));
    } else {
      handleAssignVoxelToSlot(selectedHotbarSlot, voxelId);
    }
    setVoxelToolMode('place');
    const meta = getVoxelMeta(voxelId);
    if (meta) {
      showToast(lang === 'kz' ? meta.kz : meta.ru);
    }
  };

  const handleVoxelToolClick = (payload: {
    breakCoord: { x: number; y: number; z: number };
    placeCoord: { x: number; y: number; z: number };
    hitVoxelId: VoxelTypeId;
    heroYaw: number;
    heroCoord: { x: number; y: number; z: number };
    isRightClick: boolean;
  }) => {
    const engine = voxelEngineRef.current;
    if (!engine) return;
    const { breakCoord, placeCoord, hitVoxelId, heroYaw, heroCoord, isRightClick } = payload;

    if (isRightClick || voxelToolMode === 'break') {
      handleBreakVoxelAt(breakCoord.x, breakCoord.y, breakCoord.z);
      return;
    }

    if (voxelToolMode === 'eyedropper') {
      handlePickVoxelId(hitVoxelId);
      return;
    }

    // Interactive voxel door toggle (passable when opened)
    if (voxelToolMode === 'place' && hitVoxelId === 29) {
      const { opened, dirtyChunks } = engine.toggleDoor(breakCoord.x, breakCoord.y, breakCoord.z);
      dirtyChunks.forEach((ck) => dirtyChunksRef.current.add(ck));
      setVoxelRevision((r) => r + 1);
      audioService.playDoorToggle(opened);
      showToast(t(lang, opened ? 'doorOpenedMsg' : 'doorClosedMsg'));
      return;
    }

    // Interactive world blocks when clicked with place/hand tool
    const hitMeta = getVoxelMeta(hitVoxelId);
    if (voxelToolMode === 'place' && hitMeta?.isInteractive) {
      if (hitMeta.isInteractive === 'workbench' || hitMeta.isInteractive === 'furnace') {
        audioService.playClick();
        setVoxelInventoryTab('craft');
        setShowVoxelInventory(true);
        return;
      }
      if (hitMeta.isInteractive === 'portal') {
        audioService.playPortalMagic();
        setCelebrationBurst((b) => b + 1);
        const destX = Math.round(breakCoord.x + 28);
        const destZ = Math.round(breakCoord.z - 24);
        const destY = Math.max(0, engine.getSupportSurfaceY(destX + 0.5, destZ + 0.5, 48));
        viewportHandleRef.current?.teleportHeroTo(destX + 0.5, destY + 0.2, destZ + 0.5);
        showToast(
          lang === 'kz'
            ? 'Сиқырлы портал жаңа биомға апарды!'
            : 'Волшебный портал перенёс героя в новый биом!',
        );
        return;
      }
    }

    if (voxelToolMode === 'place') {
      const effectiveStamp: BlockStampMode =
        voxelStampMode === '1x1' && equippedToolId === 'golden_trowel' ? 'wall3x1' : voxelStampMode;
      const coords = computeStampCoords(
        placeCoord.x,
        placeCoord.y,
        placeCoord.z,
        effectiveStamp,
        heroYaw,
      );
      tryPlaceVoxelEdits(coords, activeVoxelId, heroCoord);
      return;
    }

    if (voxelToolMode === 'paste') {
      if (copyPattern.length === 0) {
        showToast(
          lang === 'kz' ? 'Алдымен «Көшіру» құралымен таңдаңыз' : 'Сначала скопируйте постройку инструментом «Копия»',
        );
        return;
      }
      const edits = applyPastePattern(placeCoord, copyPattern).filter((e) => {
        if (!isVoxelSolid(e.next)) return true;
        return !(
          e.x === heroCoord.x &&
          e.z === heroCoord.z &&
          (e.y === heroCoord.y || e.y === heroCoord.y + 1)
        );
      });
      if (edits.length === 0) return;

      if (sandboxMode !== 'creative') {
        const needed: Record<number, number> = {};
        edits.forEach((e) => {
          needed[e.next] = (needed[e.next] ?? 0) + 1;
        });
        const counts = gameState.voxelWorld.collectedCounts ?? {};
        for (const [vidStr, req] of Object.entries(needed)) {
          if ((counts[Number(vidStr)] ?? 0) < req) {
            showToast(
              lang === 'kz'
                ? 'Қою үшін ресурстар жеткіліксіз! Шығармашылық режимін қосыңыз.'
                : 'Не хватает блоков для вставки! Переключите режим в Творчество ∞.',
            );
            return;
          }
        }
        const nextCounts = { ...counts };
        const { applied, dirtyChunks } = engine.applyEditBatch(edits, true);
        if (applied.length > 0) {
          applied.forEach((a) => {
            nextCounts[a.next] = Math.max(0, (nextCounts[a.next] ?? 0) - 1);
          });
          audioService.playCraftSuccess();
          commitVoxelChanges(dirtyChunks, nextCounts);
          showToast(
            lang === 'kz'
              ? `Құрылыс орнатылды (${applied.length} блок)!`
              : `Постройка вставлена (${applied.length} блоков)!`,
          );
        }
      } else {
        const { applied, dirtyChunks } = engine.applyEditBatch(edits, true);
        if (applied.length > 0) {
          audioService.playCraftSuccess();
          commitVoxelChanges(dirtyChunks);
          showToast(
            lang === 'kz'
              ? `Құрылыс орнатылды (${applied.length} блок)!`
              : `Постройка вставлена (${applied.length} блоков)!`,
          );
        }
      }
      return;
    }

    // Two-point tools: line, wall, stairs, fill, copy, demolish_area
    const isDestructiveOrRegion = voxelToolMode === 'copy' || voxelToolMode === 'demolish_area';
    const anchorTarget = isDestructiveOrRegion ? breakCoord : placeCoord;

    if (!pendingAnchor) {
      audioService.playClick();
      setPendingAnchor(anchorTarget);
      showToast(
        lang === 'kz'
          ? '1-нүкте таңдалды! Енді 2-нүктені басыңыз.'
          : 'Точка 1 выбрана! Нажмите точку 2, чтобы завершить.',
      );
      return;
    }

    const anchorA = pendingAnchor;
    setPendingAnchor(null);

    if (voxelToolMode === 'copy') {
      const pattern = extractCopyPattern(engine, anchorA, breakCoord);
      if (pattern.length === 0) {
        showToast(lang === 'kz' ? 'Бұл аймақ бос' : 'Выделенная область пуста');
        return;
      }
      setCopyPattern(pattern);
      setVoxelToolMode('paste');
      audioService.playCraftSuccess();
      showToast(
        lang === 'kz'
          ? `${pattern.length} блок көшірілді! Қоятын жерді басыңыз.`
          : `Скопировано блоков: ${pattern.length}! Нажмите на землю для вставки.`,
      );
      return;
    }

    if (voxelToolMode === 'demolish_area') {
      const { coords } = computeBoxCoords(anchorA, breakCoord, 360);
      const nonAir = coords.filter((c) => c.y > 0 && engine.getVoxel(c.x, c.y, c.z) !== 0);
      if (nonAir.length === 0) {
        showToast(lang === 'kz' ? 'Бұзатын блок жоқ' : 'В выделенной области нет блоков');
        return;
      }
      if (nonAir.length > 12) {
        setPendingMassDemolish({ coords: nonAir });
      } else {
        executeBreakCoords(nonAir);
      }
      return;
    }

    let buildCoords: Array<{ x: number; y: number; z: number }> = [];
    if (voxelToolMode === 'line') {
      buildCoords = computeLineCoords(anchorA, placeCoord);
    } else if (voxelToolMode === 'wall') {
      buildCoords = computeWallCoords(anchorA, placeCoord, 4);
    } else if (voxelToolMode === 'stairs') {
      buildCoords = computeStairsCoords(anchorA, placeCoord);
    } else if (voxelToolMode === 'fill') {
      buildCoords = computeBoxCoords(anchorA, placeCoord, 360).coords;
    }
    tryPlaceVoxelEdits(buildCoords, activeVoxelId, heroCoord);
  };

  const handleCraftRecipe = (recipe: CraftingRecipe) => {
    const counts = { ...(gameState.voxelWorld.collectedCounts ?? {}) };
    if (sandboxMode !== 'creative' && !canCraftRecipe(recipe, counts)) {
      showToast(lang === 'kz' ? 'Ресурс жеткіліксіз!' : 'Недостаточно ресурсов для крафта!');
      return;
    }
    if (sandboxMode !== 'creative') {
      recipe.ingredients.forEach((ing) => {
        counts[ing.voxelId] = Math.max(0, (counts[ing.voxelId] ?? 0) - ing.count);
      });
    }

    if (recipe.outputKind === 'tool' && recipe.outputToolId) {
      const nextTools = unlockedHarvestTools.includes(recipe.outputToolId)
        ? unlockedHarvestTools
        : [...unlockedHarvestTools, recipe.outputToolId];
      setGameState((prev) => ({
        ...prev,
        voxelWorld: {
          ...prev.voxelWorld,
          collectedCounts: counts,
          unlockedHarvestTools: nextTools,
          activeHarvestTool: recipe.outputToolId!,
        },
      }));
      audioService.playCraftSuccess();
      setCelebrationBurst((b) => b + 1);
      showToast(
        lang === 'kz'
          ? `Жаңа құрал жасалды: ${recipe.kz}!`
          : `Скрафчен инструмент: ${recipe.ru}!`,
      );
      return;
    }

    if (recipe.outputKind === 'block' && recipe.outputVoxelId) {
      const addCount = recipe.outputCount ?? 1;
      counts[recipe.outputVoxelId] = (counts[recipe.outputVoxelId] ?? 0) + addCount;
      const nextHotbar = [...voxelHotbar];
      let nextSlot = selectedHotbarSlot;
      const existingSlot = nextHotbar.indexOf(recipe.outputVoxelId);
      if (existingSlot >= 0) {
        nextSlot = existingSlot;
      } else {
        nextHotbar[nextSlot] = recipe.outputVoxelId;
      }
      setGameState((prev) => ({
        ...prev,
        voxelWorld: {
          ...prev.voxelWorld,
          collectedCounts: counts,
          hotbar: nextHotbar,
          selectedSlot: nextSlot,
        },
      }));
      audioService.playCraftSuccess();
      showToast(
        lang === 'kz'
          ? `Жасалды: ${recipe.kz}!`
          : `Создано на верстаке: ${recipe.ru}!`,
      );
    }
  };

  const handleSelectHarvestTool = (toolId: HarvestToolId) => {
    audioService.playClick();
    setGameState((prev) => ({
      ...prev,
      voxelWorld: { ...prev.voxelWorld, activeHarvestTool: toolId },
    }));
    const meta = getHarvestToolMeta(toolId);
    showToast(lang === 'kz' ? meta.kz : meta.ru);
  };

  const handleChangeSandboxMode = (mode: SandboxGameMode) => {
    audioService.playClick();
    setGameState((prev) => ({
      ...prev,
      voxelWorld: { ...prev.voxelWorld, sandboxMode: mode },
    }));
    const label =
      mode === 'creative'
        ? t(lang, 'sandboxCreative')
        : mode === 'explorer'
          ? t(lang, 'sandboxExplorer')
          : t(lang, 'sandboxAdventure');
    showToast(label);
  };

  const handleRenameActiveWorld = (name: string) => {
    audioService.playClick();
    setGameState((prev) => ({
      ...prev,
      voxelWorld: { ...prev.voxelWorld, activeWorldName: name },
    }));
    showToast(name);
  };

  const handleRotateCopyPattern = () => {
    if (copyPattern.length === 0) return;
    audioService.playClick();
    setCopyPattern((prev) => rotatePatternCW(prev));
    showToast(lang === 'kz' ? '90° бұрылды' : 'Построение повёрнуто на 90°');
  };

  const handleRotateAction = () => {
    if (worldId === 'block_workshop') {
      if (copyPattern.length > 0) {
        handleRotateCopyPattern();
        return;
      }
      audioService.playClick();
      setStampRotationOffset((prev) => (prev + Math.PI / 2) % (Math.PI * 2));
      showToast(lang === 'kz' ? 'Үлгі 90° бұрылды' : 'Штамп повёрнут на 90°');
      return;
    }
    if (selectedBuilding) {
      handleUpdateBuilding(selectedBuilding.id, {
        rotationY: selectedBuilding.rotationY + Math.PI / 4,
      });
    }
  };

  const handlePlantPlot = (plotId: string, cropId: GardenCropId) => {
    const plot = gameState.gardenPlots.find((p) => p.id === plotId);
    if (!plot) return;
    const updated: GardenPlotState = {
      ...plot,
      cropId,
      stage: 1,
      wateredCount: 0,
      updatedAt: Date.now(),
    };
    setGameState((prev) => ({
      ...prev,
      gardenPlots: prev.gardenPlots.map((p) => (p.id === plotId ? updated : p)),
    }));
    viewportHandleRef.current?.refreshGardenPlotVisual(updated);
    viewportHandleRef.current?.triggerHeroAnimation(activeControlledHeroKey, 'plant', 1200);
    audioService.playBlockPlace();
    incrementActivity('nature');
  };

  const handleWaterPlot = (plotId: string) => {
    const plot = gameState.gardenPlots.find((p) => p.id === plotId);
    if (!plot || plot.stage === 0 || plot.stage >= 3) return;
    const nextStage = Math.min(3, plot.stage + 1) as 0 | 1 | 2 | 3;
    const updated: GardenPlotState = {
      ...plot,
      stage: nextStage,
      wateredCount: plot.wateredCount + 1,
      updatedAt: Date.now(),
    };
    setGameState((prev) => ({
      ...prev,
      gardenPlots: prev.gardenPlots.map((p) => (p.id === plotId ? updated : p)),
    }));
    viewportHandleRef.current?.refreshGardenPlotVisual(updated);
    audioService.playWaterPour();
    recordWorldStageObjective('explore_action', 1);
  };

  const handleHarvestPlot = (plotId: string) => {
    const plot = gameState.gardenPlots.find((p) => p.id === plotId);
    if (!plot || !plot.cropId || plot.stage < 3) return;
    const cropMeta = GARDEN_CROPS.find((c) => c.id === plot.cropId);
    const updated: GardenPlotState = {
      ...plot,
      cropId: null,
      stage: 0,
      wateredCount: 0,
      updatedAt: Date.now(),
    };
    setGameState((prev) => ({
      ...prev,
      gardenPlots: prev.gardenPlots.map((p) => (p.id === plotId ? updated : p)),
      harvestInventory: {
        ...prev.harvestInventory,
        [plot.cropId!]: (prev.harvestInventory[plot.cropId!] ?? 0) + 1,
      },
    }));
    viewportHandleRef.current?.refreshGardenPlotVisual(updated);
    audioService.playHarvest();
    rewardStars(cropMeta?.rewardStars ?? 2, 'nature');
    recordWorldStageObjective('explore_action', 1);
    if (cropMeta) {
      showToast(`${cropMeta.emoji} +1 ${lang === 'kz' ? cropMeta.kz : cropMeta.ru}!`);
    }
  };

  const handleFeedHarvestToAnimal = (cropId: GardenCropId) => {
    if ((gameState.harvestInventory[cropId] ?? 0) <= 0) return;
    const fed = viewportHandleRef.current?.feedNearestAnimal();
    if (!fed) {
      showToast(
        lang === 'kz' ? 'Жақын маңда жануар жоқ!' : 'Подойди поближе к зверьку или динозаврику!',
      );
      return;
    }
    setGameState((prev) => ({
      ...prev,
      harvestInventory: {
        ...prev.harvestInventory,
        [cropId]: Math.max(0, (prev.harvestInventory[cropId] ?? 0) - 1),
      },
    }));
    audioService.playHappyPet();
    rewardStars(2, 'feed_treat');
    recordWorldStageObjective('feed_friend', 1);
    showToast(t(lang, 'petJoyHint'));
  };

  const handleFishCaught = () => {
    const { meta, sizeCm } = pickRandomFish();
    setGameState((prev) => {
      const prevRec = prev.fishingCollection[meta.id];
      const nextRec: FishingCatchRecord = {
        speciesId: meta.id,
        count: (prevRec?.count ?? 0) + 1,
        bestSizeCm: Math.max(prevRec?.bestSizeCm ?? 0, sizeCm),
        lastCaughtAt: Date.now(),
      };
      return {
        ...prev,
        fishingCollection: {
          ...prev.fishingCollection,
          [meta.id]: nextRec,
        },
      };
    });
    rewardStars(meta.rewardStars, 'nature');
    recordWorldStageObjective('explore_action', 1);
    showToast(
      `${meta.emoji} ${lang === 'kz' ? meta.kz : meta.ru} (${sizeCm} см) +${meta.rewardStars} ★`,
    );
  };

  const handleCraneCrateDelivered = (crateId: string) => {
    setGameState((prev) => ({
      ...prev,
      craneDeliveredCrateIds: prev.craneDeliveredCrateIds.includes(crateId)
        ? prev.craneDeliveredCrateIds
        : [...prev.craneDeliveredCrateIds, crateId],
    }));
    rewardStars(3, 'building');
    recordWorldStageObjective('build_object', 1);
    showToast(t(lang, 'craneDeliveredMsg'));
  };

  const handlePatrolItemDelivered = (itemId: string) => {
    setGameState((prev) => ({
      ...prev,
      policePatrolCompletedIds: prev.policePatrolCompletedIds.includes(itemId)
        ? prev.policePatrolCompletedIds
        : [...prev.policePatrolCompletedIds, itemId],
    }));
    rewardStars(3, 'vehicle_test');
    recordWorldStageObjective('drive_checkpoint', 1);
    showToast(t(lang, 'policeDeliveredMsg'));
  };

  const handleVoxelUndo = () => {
    const engine = voxelEngineRef.current;
    if (!engine) return;
    const { reverted, dirtyChunks } = engine.undo();
    if (reverted.length === 0) return;
    audioService.playClick();
    commitVoxelChanges(dirtyChunks);
  };

  const handleVoxelRedo = () => {
    const engine = voxelEngineRef.current;
    if (!engine) return;
    const { reapplied, dirtyChunks } = engine.redo();
    if (reapplied.length === 0) return;
    audioService.playClick();
    commitVoxelChanges(dirtyChunks);
  };

  const handleInstantBuildBlueprint = (bpId: string) => {
    const bp = ARCHITECT_BLUEPRINTS.find((item) => item.id === bpId);
    const engine = voxelEngineRef.current;
    if (!bp || !engine) return;
    audioService.playMagicSparkle();
    const edits = bp.blocks.map((b) => ({
      x: Math.round(b.x),
      y: Math.min(CHUNK_HEIGHT - 2, Math.max(1, Math.round(b.y) + STARTER_SURFACE_WY + 1)),
      z: Math.round(b.z),
      next: mapLegacyBlockToVoxel(b),
    }));
    const { dirtyChunks } = engine.applyEditBatch(edits, true);
    commitVoxelChanges(dirtyChunks);
    setActiveBlueprintId(bp.id);
    setCelebrationBurst((c) => c + 1);
    rewardStars(2, 'blocks');
    recordWorldStageObjective('build_object', 4);
    showToast(lang === 'kz' ? `${bp.kz} салынды!` : `${bp.ru} построен из блоков!`);
  };

  const handleLoadBlockTemplate = (templateId: string) => {
    const tpl = BLOCK_TEMPLATES.find((tItem) => tItem.id === templateId);
    const engine = voxelEngineRef.current;
    if (!tpl || !engine) return;
    audioService.playMagicSparkle();
    const edits = tpl.blocks.map((b) => ({
      x: Math.round(b.x),
      y: Math.min(CHUNK_HEIGHT - 2, Math.max(1, Math.round(b.y) + STARTER_SURFACE_WY + 1)),
      z: Math.round(b.z),
      next: mapLegacyBlockToVoxel(b),
    }));
    const { dirtyChunks } = engine.applyEditBatch(edits, true);
    commitVoxelChanges(dirtyChunks);
    recordWorldStageObjective('build_object', 4);
    showToast(lang === 'kz' ? `${tpl.kz} құрастырылды!` : `Построен шаблон: ${tpl.ru}!`);
  };

  const handleSaveVoxelWorldSlot = (name: string) => {
    const engine = voxelEngineRef.current;
    if (!engine) return;
    audioService.playStarReward();
    const curHeroPos = viewportHandleRef.current?.getHeroPosition() ?? gameState.voxelWorld.heroPos;
    const slot: SavedVoxelWorldSlot = {
      id: `vw_${Date.now()}`,
      name,
      seed: engine.seed,
      deltas: { ...engine.deltas },
      editedCount: Object.keys(engine.deltas).length,
      sandboxMode,
      heroPos: curHeroPos,
      updatedAt: Date.now(),
    };
    setGameState((prev) => ({
      ...prev,
      voxelWorld: {
        ...prev.voxelWorld,
        activeWorldName: name,
        heroPos: curHeroPos,
        savedSlots: [slot, ...(prev.voxelWorld.savedSlots ?? [])].slice(0, 12),
        lastUpdatedAt: Date.now(),
      },
    }));
    recordWorldStageObjective('explore_action', 1);
    rewardStars(2, 'blocks');
    showToast(lang === 'kz' ? `Әлем сақталды: ${name}` : `Мир сохранён: ${name}`);
  };

  const handleLoadVoxelWorldSlot = (slot: SavedVoxelWorldSlot) => {
    const engine = voxelEngineRef.current;
    if (!engine) return;
    audioService.playMagicSparkle();
    engine.reset(slot.seed, slot.deltas);
    dirtyChunksRef.current.add('__RESET_ALL__');
    setVoxelRevision((r) => r + 1);
    setPendingAnchor(null);
    const nextHeroPos = slot.heroPos ?? { x: 0, y: 0, z: 2.5 };
    setGameState((prev) => ({
      ...prev,
      voxelWorld: {
        ...prev.voxelWorld,
        activeWorldName: slot.name,
        seed: slot.seed,
        sandboxMode: slot.sandboxMode ?? prev.voxelWorld.sandboxMode,
        heroPos: nextHeroPos,
        deltas: { ...slot.deltas },
        lastUpdatedAt: Date.now(),
      },
    }));
    viewportHandleRef.current?.teleportHeroTo(nextHeroPos.x, nextHeroPos.y, nextHeroPos.z);
    setShowVoxelInventory(false);
    showToast(lang === 'kz' ? `Жүктелді: ${slot.name}` : `Загружен мир: ${slot.name}`);
  };

  const handleDeleteVoxelWorldSlot = (slotId: string) => {
    audioService.playClick();
    setGameState((prev) => ({
      ...prev,
      voxelWorld: {
        ...prev.voxelWorld,
        savedSlots: (prev.voxelWorld.savedSlots ?? []).filter((s) => s.id !== slotId),
      },
    }));
  };

  const handleCreateNewVoxelWorld = (name: string) => {
    const engine = voxelEngineRef.current;
    if (!engine) return;
    audioService.playMagicSparkle();
    const newSeed = Math.floor(1000 + Math.random() * 8999);
    engine.reset(newSeed, {});
    dirtyChunksRef.current.add('__RESET_ALL__');
    setVoxelRevision((r) => r + 1);
    setPendingAnchor(null);
    setCopyPattern([]);
    const startPos = { x: 0, y: 0, z: 2.5 };
    setGameState((prev) => ({
      ...prev,
      voxelWorld: {
        ...prev.voxelWorld,
        activeWorldName: name,
        seed: newSeed,
        heroPos: startPos,
        deltas: {},
        lastUpdatedAt: Date.now(),
      },
    }));
    viewportHandleRef.current?.resetHeroPosition();
    setShowVoxelInventory(false);
    showToast(lang === 'kz' ? `Жаңа әлем #${newSeed}` : `Создан новый мир (Seed #${newSeed})`);
  };

  // Magic Backpack actions
  const handleSelectBackpackTool = (toolId: BackpackToolId) => {
    audioService.playClick();
    const meta = BACKPACK_TOOLS.find((item) => item.id === toolId);
    setGameState((prev) => ({
      ...prev,
      equippedToolId: {
        ...prev.equippedToolId,
        [activeProfileKey]: toolId,
      },
    }));
    if (meta) {
      showToast(`${lang === 'kz' ? meta.kz : meta.ru}: ${lang === 'kz' ? meta.descKz : meta.descRu}`);
    }
  };

  const handleActivateBackpackPower = (toolId: BackpackToolId) => {
    audioService.playMagicSparkle();
    viewportHandleRef.current?.activateBackpackEffect(toolId);
    const meta = BACKPACK_TOOLS.find((item) => item.id === toolId);
    if (toolId === 'lumi_watering_can') {
      setCelebrationBurst((c) => c + 1);
      triggerLumiAction('magic');
    } else if (toolId === 'jet_wings') {
      if (worldId === 'block_workshop') {
        setIsFlying((f) => !f);
      } else {
        viewportHandleRef.current?.jumpHero();
      }
    } else if (toolId === 'golden_trowel' && worldId === 'block_workshop') {
      setVoxelStampMode('wall3x1');
    }
    if (meta) {
      showToast(`✨ ${lang === 'kz' ? meta.kz : meta.ru}!`);
    }
  };

  const handleUnlockExplorerTool = () => {
    setGameState((prev) => {
      const cur = prev.backpackItems[activeProfileKey] ?? [];
      if (cur.includes('explorer_key_compass')) return prev;
      return {
        ...prev,
        backpackItems: {
          ...prev.backpackItems,
          [activeProfileKey]: [...cur, 'explorer_key_compass' as BackpackToolId],
        },
        equippedToolId: {
          ...prev.equippedToolId,
          [activeProfileKey]: 'explorer_key_compass',
        },
      };
    });
  };

  // Settled Animals actions
  const handleSpawnSettledAnimal = (kind: SettledAnimalKind, customName: string) => {
    const meta = SETTLEABLE_ANIMALS.find((m) => m.kind === kind) ?? SETTLEABLE_ANIMALS[0];
    const angle = settledAnimalsInWorld.length * 1.45;
    const radius = 3.8 + (settledAnimalsInWorld.length % 3) * 1.4;
    const newPet: SettledAnimal = {
      id: `pet_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      kind,
      name: customName,
      worldId,
      x: Number((Math.cos(angle) * radius).toFixed(1)),
      z: Number((Math.sin(angle) * radius).toFixed(1)),
      colorHex: meta.colorHex,
      happiness: 90,
      createdAt: Date.now(),
    };
    audioService.playAnimalSound(kind);
    setGameState((prev) => ({
      ...prev,
      settledAnimals: [...prev.settledAnimals, newPet].slice(-30),
    }));
    incrementActivity('animals');
    showToast(
      lang === 'kz'
        ? `${newPet.name} осы әлемге қоныстанды!`
        : `${newPet.name} поселился в мире!`,
    );
  };

  const handleCareSettledAnimal = (animal: SettledAnimal) => {
    audioService.playAnimalSound(animal.kind);
    setGameState((prev) => ({
      ...prev,
      settledAnimals: prev.settledAnimals.map((a) =>
        a.id === animal.id ? { ...a, happiness: Math.min(100, a.happiness + 10) } : a,
      ),
    }));
    rewardStars(1, 'animals');
  };

  const handleSpeakToSettledAnimal = (animal: SettledAnimal, hint: string) => {
    audioService.playAnimalSound(animal.kind);
    triggerHeroEmotion('happy');
    const line = `${animal.name}: ${hint}`;
    audioService.speak(line, lang, 0.94, isSafina ? 1.15 : 1.0, setIsSpeaking);
    showToast(line);
  };

  const handleRemoveSettledAnimal = (id: string) => {
    audioService.playClick();
    setGameState((prev) => ({
      ...prev,
      settledAnimals: prev.settledAnimals.filter((a) => a.id !== id),
    }));
  };

  // Drawing-to-3D magic spawn + Magic Book entry
  const handleSpawnDrawing3D = (
    category: SpawnableMagicCategory,
    title: string,
    colorHex: string,
    previewDataUrl?: string,
  ) => {
    audioService.playMagicSparkle();
    const angle = (gameState.magicSpawnedObjects.length * 1.3) % (Math.PI * 2);
    const radius = 5.5 + (gameState.magicSpawnedObjects.length % 3) * 1.5;
    const spawned: MagicSpawnedObject = {
      id: `draw3d_${Date.now()}`,
      category,
      worldId,
      title,
      colorHex,
      x: Number((Math.cos(angle) * radius).toFixed(1)),
      z: Number((Math.sin(angle) * radius).toFixed(1)),
      createdAt: Date.now(),
    };
    const bookEntry: MagicBookEntry = {
      id: `mb_draw_${Date.now()}`,
      type: 'drawing',
      title,
      worldId,
      childKey: playMode,
      dataUrl: previewDataUrl,
      note: lang === 'kz' ? '3D әлемде тірілген сурет!' : 'Рисунок ожил в 3D-мире!',
      createdAt: Date.now(),
    };
    setGameState((prev) => ({
      ...prev,
      magicSpawnedObjects: [...prev.magicSpawnedObjects.slice(-23), spawned],
      magicBook: [bookEntry, ...prev.magicBook].slice(0, 40),
    }));
    incrementActivity('drawing');
    setCelebrationBurst((b) => b + 1);
    viewportHandleRef.current?.triggerHeroAnimation('safina', 'magic_staff', 1600);
    completeCampaignStepByAction('draw_or_magic', 'creative');
    showToast(lang === 'kz' ? `${title} 3D-де тірілді!` : `${title} ожил в 3D-мире!`);
  };

  const handleHeroTalk = () => {
    const heroName =
      activeControlledHeroKey === 'safina'
        ? gameState.profiles.safina.displayName
        : gameState.profiles.salim.displayName;
    const worldLabel = lang === 'kz' ? currentWorldMeta.kz : currentWorldMeta.ru;
    const phrases =
      activeControlledHeroKey === 'safina'
        ? lang === 'kz'
          ? [
              `Мен ${heroName}мын! Сиқырлы таяқшаммен жұлдызшалар жасайық!`,
              `${worldLabel} сондай әдемі! Қарашы, айнала қандай ғажап!`,
              `Достармен ойнап, билеуге дайынмын!`,
            ]
          : [
              `Я ${heroName}! Взмахнём волшебным посохом и найдём звёздочки!`,
              `Как красиво в мире «${worldLabel}»! Полетели исследовать!`,
              `Давай подружимся со зверятами и сделаем яркую открытку!`,
            ]
        : lang === 'kz'
          ? [
              `Мен ${heroName}мін! Құрылыс салып, техникамен жүруге дайынмын!`,
              `${worldLabel} әлемінде жаңа қызықты тапсырмалар бар!`,
              `Ұшу батырмасын басып, биіктен қарайықшы!`,
            ]
          : [
              `Я ${heroName}! Давай построим что-нибудь классное или прокатимся на транспорте!`,
              `В мире «${worldLabel}» столько всего интересного — вперёд к приключениям!`,
              `Включай полёт или зови Сафину — вместе веселее!`,
            ];
    const line = phrases[Math.floor(Math.random() * phrases.length)];
    audioService.speak(
      line,
      lang,
      activeControlledHeroKey === 'safina' ? 0.92 : 0.96,
      activeControlledHeroKey === 'safina' ? 1.18 : 1.04,
      setIsSpeaking,
    );
    viewportHandleRef.current?.triggerHeroAnimation(
      activeControlledHeroKey,
      activeControlledHeroKey === 'safina' ? 'magic_staff' : 'wave',
      1500,
    );
    showToast(line);
  };

  // Photo Mode snapshot -> saves straight to Magic Book
  const handleCapture3DPhoto = () => {
    const snap = viewportHandleRef.current?.captureSnapshot();
    if (!snap) {
      showToast(lang === 'kz' ? 'Фото түсірілмеді' : 'Не удалось сделать снимок');
      return;
    }
    audioService.playMagicSparkle();
    viewportHandleRef.current?.triggerHeroAnimation('safina', 'wave', 1500);
    viewportHandleRef.current?.triggerHeroAnimation('salim', 'wave', 1500);
    const worldMeta = WORLDS_LIST.find((w) => w.id === worldId) ?? WORLDS_LIST[0];
    const entry: MagicBookEntry = {
      id: `mb_photo_${Date.now()}`,
      type: 'photo',
      title: lang === 'kz' ? `${worldMeta.kz} фотосы` : `Фото: ${worldMeta.ru}`,
      worldId,
      childKey: playMode,
      dataUrl: snap,
      note:
        lang === 'kz'
          ? 'Сиқырлы кітапқа сақталды!'
          : 'Сохранено в Волшебную книгу!',
      createdAt: Date.now(),
    };
    setGameState((prev) => ({
      ...prev,
      magicBook: [entry, ...prev.magicBook].slice(0, 40),
    }));
    completeCampaignStepByAction('draw_or_magic', worldId);
    showToast(lang === 'kz' ? 'Фото Сиқырлы кітапта!' : 'Снимок сохранён в Волшебную книгу!');
  };

  // Cycle Weather + Time of Day gently
  const handleCycleAtmosphere = () => {
    audioService.playClick();
    const nextW = WEATHER_ORDER[(WEATHER_ORDER.indexOf(weather) + 1) % WEATHER_ORDER.length];
    const nextT = TIME_ORDER[(TIME_ORDER.indexOf(timeOfDay) + 1) % TIME_ORDER.length];
    setWeather(nextW);
    setTimeOfDay(nextT);
    showToast(`${nextW} · ${nextT}`);
  };

  const handleTriggerWorldEvent = (eventId: string, eventWorldId: WorldId) => {
    audioService.playFireworks();
    setWorldId(eventWorldId);
    if (eventId === 'fireworks_night') {
      setTimeOfDay('night');
      setWeather('aurora');
    } else if (eventId === 'harvest_day') {
      setSeason('autumn');
      setWeather('rainbow');
    } else {
      setWeather('rainbow');
    }
    setCelebrationBurst((b) => b + 1);
    const evt = WORLD_EVENTS.find((e) => e.id === eventId);
    showToast(evt ? (lang === 'kz' ? evt.kz : evt.ru) : 'Праздник!');
  };

  // Execute AI Companion safe actions
  const handleAIAction = (res: AIActionResult) => {
    if (res.actionType === 'transform_robosaur') {
      audioService.playTransform();
      setRobosaurState((prev) => ({
        isRobotForm: !prev.isRobotForm,
        transformerForm: prev.isRobotForm ? 'dino' : 'robot',
        action: 'cheer',
      }));
      setTimeout(() => setRobosaurState((p) => ({ ...p, action: 'idle' })), 1800);
    } else if (res.actionType === 'dance') {
      audioService.playMagicSparkle();
      triggerRobosaurAction('dance', 3000);
      triggerLumiAction('dance', 3000);
    } else if (res.actionType === 'celebrate') {
      audioService.playFireworks();
      setCelebrationBurst((b) => b + 1);
      triggerRobosaurAction('cheer');
      triggerLumiAction('magic');
    } else if (res.actionType === 'open_world' && res.actionTarget) {
      selectWorldAndOpenStudio(res.actionTarget as WorldId);
    } else if (res.actionType === 'start_build') {
      setWorldId('block_workshop');
    } else if (res.actionType === 'weather_change' && res.actionTarget) {
      const target = res.actionTarget as WeatherType | TimeOfDay | SeasonType;
      if (WEATHER_ORDER.includes(target as WeatherType)) {
        setWeather(target as WeatherType);
      } else if (TIME_ORDER.includes(target as TimeOfDay)) {
        setTimeOfDay(target as TimeOfDay);
      } else if (SEASON_ORDER.includes(target as SeasonType)) {
        setSeason(target as SeasonType);
      }
      audioService.playMagicSparkle();
    }
  };

  const currentWorldMeta = useMemo(
    () => WORLDS_LIST.find((w) => w.id === worldId) ?? WORLDS_LIST[0],
    [worldId],
  );

  const selectedBuilding = useMemo(
    () => gameState.buildings.find((b) => b.id === selectedBuildingId) ?? null,
    [gameState.buildings, selectedBuildingId],
  );

  const remainingMin = Math.max(0, Math.ceil((sessionLimitSec - sessionSeconds) / 60));

  const nextWorldCandidate = useMemo(() => {
    const allowed = gameState.settings.allowedWorlds;
    if (allowed.length <= 1) return undefined;
    const idx = allowed.indexOf(worldId);
    const ordered = idx >= 0 ? [...allowed.slice(idx + 1), ...allowed.slice(0, idx)] : allowed;
    const prog = gameState.worldLevelProgress?.[activeProfileKey] ?? {};
    return ordered.find((w) => w !== worldId && (prog[w] ?? 0) < 5) ?? ordered.find((w) => w !== worldId);
  }, [gameState.settings.allowedWorlds, gameState.worldLevelProgress, activeProfileKey, worldId]);

  const worldInteractionController: WorldInteractionController = {
    inspect: (item) => {
      audioService.playClick();
      setInspectedCandidate(item);
      setInspectorOpen(true);
    },
    pickUp: (itemId) => {
      const candidate =
        inspectedCandidate?.id === itemId
          ? inspectedCandidate
          : carriedItem?.id === itemId
            ? carriedItem
            : null;
      const ok = viewportHandleRef.current?.pickUpWorldObject(itemId) ?? false;
      if (!ok) return false;
      audioService.playHappyPet();
      if (candidate) setCarriedItem(candidate);
      setInspectorOpen(false);
      showToast(t(lang, 'objectPickedUpMsg'));
      return true;
    },
    dropCarried: () => {
      const prevCarried = carriedItem;
      const heroPos = viewportHandleRef.current?.getHeroPosition();
      viewportHandleRef.current?.dropCarriedObject();
      if (prevCarried && heroPos) {
        const dropX = Number((heroPos.x + 1.4).toFixed(1));
        const dropZ = Number((heroPos.z + 1.4).toFixed(1));
        if (prevCarried.sourceKind === 'building' && prevCarried.sourceId) {
          handleMoveBuilding(prevCarried.sourceId, dropX, dropZ);
        } else if (prevCarried.sourceKind === 'settled_animal' && prevCarried.sourceId) {
          setGameState((prev) => ({
            ...prev,
            settledAnimals: prev.settledAnimals.map((a) =>
              a.id === prevCarried.sourceId ? { ...a, x: dropX, z: dropZ } : a,
            ),
          }));
        } else if (prevCarried.sourceKind === 'magic_spawn' && prevCarried.sourceId) {
          setGameState((prev) => ({
            ...prev,
            magicSpawnedObjects: prev.magicSpawnedObjects.map((m) =>
              m.id === prevCarried.sourceId ? { ...m, x: dropX, z: dropZ } : m,
            ),
          }));
        }
      }
      setCarriedItem(null);
      audioService.playClick();
      showToast(t(lang, 'objectDroppedMsg'));
    },
    moveTo: (itemId, pos) => {
      const target =
        movingInspectItem?.id === itemId
          ? movingInspectItem
          : inspectedCandidate?.id === itemId
            ? inspectedCandidate
            : null;
      const [nx, , nz] = pos;
      if (target?.sourceKind === 'building' && target.sourceId) {
        handleMoveBuilding(target.sourceId, nx, nz);
      } else if (target?.sourceKind === 'settled_animal' && target.sourceId) {
        setGameState((prev) => ({
          ...prev,
          settledAnimals: prev.settledAnimals.map((a) =>
            a.id === target.sourceId ? { ...a, x: nx, z: nz } : a,
          ),
        }));
      } else if (target?.sourceKind === 'magic_spawn' && target.sourceId) {
        setGameState((prev) => ({
          ...prev,
          magicSpawnedObjects: prev.magicSpawnedObjects.map((m) =>
            m.id === target.sourceId ? { ...m, x: nx, z: nz } : m,
          ),
        }));
      }
      viewportHandleRef.current?.moveWorldObject(itemId, pos);
      setMovingInspectItem(null);
      setInspectedCandidate((prev) => (prev && prev.id === itemId ? { ...prev, position: pos } : prev));
      audioService.playClick();
      showToast(t(lang, 'objectMovedMsg'));
      return true;
    },
    removeItem: (itemId) => {
      const target =
        inspectedCandidate?.id === itemId
          ? inspectedCandidate
          : carriedItem?.id === itemId
            ? carriedItem
            : movingInspectItem?.id === itemId
              ? movingInspectItem
              : null;
      if (carriedItem?.id === itemId) {
        viewportHandleRef.current?.dropCarriedObject();
        setCarriedItem(null);
      }
      if (target?.sourceKind === 'building' && target.sourceId) {
        handleDeleteBuilding(target.sourceId);
      } else if (target?.sourceKind === 'settled_animal' && target.sourceId) {
        handleRemoveSettledAnimal(target.sourceId);
      } else if (target?.sourceKind === 'magic_spawn' && target.sourceId) {
        setGameState((prev) => ({
          ...prev,
          magicSpawnedObjects: prev.magicSpawnedObjects.filter((m) => m.id !== target.sourceId),
        }));
      } else {
        setGameState((prev) => {
          const prevMap = prev.removedWorldObjectIds ?? {};
          const existing = prevMap[worldId] ?? [];
          if (existing.includes(itemId)) return prev;
          return {
            ...prev,
            removedWorldObjectIds: {
              ...prevMap,
              [worldId]: [...existing, itemId],
            },
          };
        });
        viewportHandleRef.current?.removeWorldObject(itemId);
      }
      setInspectedCandidate((prev) => (prev && prev.id === itemId ? null : prev));
      setInspectorOpen(false);
      setMovingInspectItem(null);
      setActiveContextEntity(null);
      audioService.playClick();
      showToast(t(lang, 'objectRemovedMsg'));
      return true;
    },
    cancelMove: () => {
      setMovingInspectItem(null);
    },
  };

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-sky-100">
      {/* 3D Interactive World Canvas */}
      <WorldViewport3D
        viewportRef={viewportHandleRef}
        isMainMenu={isMainMenu}
        playMode={playMode}
        worldId={worldId}
        cameraMode={cameraMode}
        weather={weather}
        timeOfDay={timeOfDay}
        season={season}
        celebrationBurst={celebrationBurst}
        graphicsQuality={gameState.settings.graphicsQuality}
        shadowsEnabled={gameState.settings.shadowsEnabled}
        particlesEnabled={gameState.settings.particlesEnabled}
        cameraSensitivity={gameState.settings.cameraSensitivity}
        robosaurState={robosaurState}
        lumiState={lumiState}
        heroCustomization={gameState.heroCustomization}
        isSpeaking={isSpeaking}
        heroEmotion={heroEmotion}
        buildings={gameState.buildings}
        selectedBuildingId={selectedBuildingId}
        blocks={blocks}
        blueprintGhostBlocks={blueprintGhostBlocks}
        settledAnimals={settledAnimalsInWorld}
        gardenPlots={gameState.gardenPlots}
        policePatrolCompletedIds={gameState.policePatrolCompletedIds}
        craneDeliveredCrateIds={gameState.craneDeliveredCrateIds}
        equippedToolId={equippedToolId}
        voxelEngine={voxelEngineRef.current}
        voxelRevision={voxelRevision}
        dirtyChunksRef={dirtyChunksRef}
        voxelToolMode={voxelToolMode}
        voxelStampMode={voxelStampMode}
        stampRotationOffset={stampRotationOffset}
        pendingAnchor={pendingAnchor}
        copyPattern={copyPattern}
        initialHeroPos={gameState.voxelWorld.heroPos}
        activeVoxelId={activeVoxelId}
        isFlying={isFlying}
        onToggleFlying={(next) => setIsFlying((prev) => (typeof next === 'boolean' ? next : !prev))}
        verticalFlyInputRef={verticalFlyInputRef}
        customVehicles={gameState.customVehicles}
        magicSpawnedObjects={gameState.magicSpawnedObjects}
        autoFactoryOrder={{
          step: gameState.autoFactoryOrder?.stepIndex ?? 0,
          paintColorHex: gameState.autoFactoryOrder?.colorHex ?? '#F59E0B',
        }}
        activeWorldStage={activeWorldStage}
        completedFriendIds={completedFriendIds}
        moveVectorRef={moveVectorRef}
        onSelectBuilding={setSelectedBuildingId}
        onMoveBuilding={handleMoveBuilding}
        onPlaceVoxelAt={handlePlaceVoxelAt}
        onBreakVoxelAt={handleBreakVoxelAt}
        onPickVoxelId={handlePickVoxelId}
        onRotateKey={handleRotateAction}
        onHotbarWheelDelta={(delta) => {
          const next = (selectedHotbarSlot + delta + 9) % 9;
          handleSelectHotbarSlot(next);
        }}
        onGhostPreviewCountChange={setGhostPreviewCount}
        onNearbyFriendChange={handleNearbyFriendChange}
        onCheckpointReached={handleCheckpointReached}
        onCraneStateChange={setCraneHudState}
        onCraneCrateDelivered={handleCraneCrateDelivered}
        onPoliceStateChange={setPoliceHudState}
        onPatrolItemDelivered={handlePatrolItemDelivered}
        onFishingStateChange={setFishingHudState}
        onFishCaught={handleFishCaught}
        onVoxelToolClick={handleVoxelToolClick}
        onInteractEntity={handleInteractEntity}
        dinoCycleAuto={gameState.dinoCycleAuto ?? true}
        underwaterQuestIds={gameState.underwaterQuestIds ?? []}
        dinoQuestIds={gameState.dinoQuestIds ?? []}
        constructionStage={gameState.constructionStage ?? 0}
        completedVehicleMissionIds={gameState.completedVehicleMissionIds ?? []}
        onDeepQuestComplete={handleDeepQuestComplete}
        onConstructionAdvance={handleConstructionAdvance}
        onVehicleDriveTick={handleVehicleDriveTick}
        onDrivingStateChange={setDrivingState}
        hasModalOpen={
          activeModal !== null ||
          inspectorOpen ||
          showSettingsModal ||
          showVoxelInventory ||
          Boolean(activeHouseInteriorKey) ||
          Boolean(pendingMassDemolish)
        }
        removedObjectIds={gameState.removedWorldObjectIds?.[worldId] ?? []}
        movingInspectItem={movingInspectItem}
        carriedItem={carriedItem}
        onInspectCandidate={(item, openModalDirectly) => {
          setInspectedCandidate(item);
          if (item && openModalDirectly) {
            setInspectorOpen(true);
          }
        }}
        onCompleteWorldMove={(itemId, pos) => {
          worldInteractionController.moveTo(itemId, pos);
        }}
        onCancelWorldMove={() => {
          worldInteractionController.cancelMove();
        }}
      />

      {/* Main Menu Overlay */}
      {isMainMenu && (
        <MainMenuOverlay
          lang={lang}
          salimName={gameState.profiles.salim.displayName}
          safinaName={gameState.profiles.safina.displayName}
          hasSavedSession={gameState.hasSavedSession}
          onChangeLanguage={(l) =>
            setGameState((prev) => ({
              ...prev,
              settings: { ...prev.settings, activeLanguage: l },
            }))
          }
          onContinueAdventure={handleContinueAdventure}
          onStartPlay={handleStartPlay}
          onOpenParents={() => setActiveModal('parents')}
        />
      )}

      {/* Active Gameplay HUD */}
      {!isMainMenu && postcardMode && (
        <div className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
          <div className="mx-auto mt-safe rounded-full backdrop-blur-md bg-slate-950/60 border border-amber-300/50 px-4 py-1.5 text-xs sm:text-sm font-black text-amber-200 shadow-lg">
            ✨ {t(lang, 'brandTitle')} · {lang === 'kz' ? currentWorldMeta.kz : currentWorldMeta.ru}
          </div>
          <div className="inset-4 absolute rounded-[32px] border-[3px] border-dashed border-amber-200/75 pointer-events-none" />
          <div className="mx-auto mb-safe pointer-events-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                handleCapture3DPhoto();
              }}
              className="min-h-[46px] px-5 rounded-full bg-gradient-to-r from-pink-500 to-amber-500 text-white font-black text-sm shadow-xl inline-flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Camera className="w-4 h-4" />
              {t(lang, 'postcardTakePhoto')}
            </button>
            <button
              type="button"
              onClick={() => {
                audioService.playClick();
                setPostcardMode(false);
              }}
              className="min-h-[46px] px-4 rounded-full backdrop-blur-md bg-slate-950/75 border border-white/30 text-white font-extrabold text-sm inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <X className="w-4 h-4" />
              {t(lang, 'close')}
            </button>
          </div>
        </div>
      )}

      {!isMainMenu && !postcardMode && hudCollapsed && (
        <div className="fixed top-safe right-safe z-20 flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => {
              audioService.playClick();
              viewportHandleRef.current?.returnCameraToHero();
              viewportHandleRef.current?.resetHeroPosition();
              setCameraMode('third_person');
            }}
            className="glass-panel min-h-[44px] px-3 rounded-2xl flex items-center gap-1.5 text-xs font-extrabold text-slate-50 cursor-pointer whitespace-nowrap hover:brightness-110"
            title={t(lang, 'returnToHero')}
          >
            <RotateCcw className="w-4 h-4 text-sky-300 live-icon" />
            <span>{t(lang, 'returnToHero')}</span>
          </button>
          <button
            onClick={() => {
              audioService.playClick();
              setHudCollapsed(false);
            }}
            className="min-h-[44px] px-3.5 rounded-2xl backdrop-blur-md bg-sky-500/90 hover:bg-sky-400 text-white border border-sky-300/60 shadow-lg flex items-center gap-1.5 text-xs font-black cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-4 h-4 live-icon" />
            <span>{t(lang, 'showControls')}</span>
          </button>
        </div>
      )}

      {!isMainMenu && !postcardMode && !hudCollapsed && (() => {
        const hudAlpha = Math.min(0.84, Math.max(0.45, gameState.settings.hudOpacity ?? 0.68));
        const hudBgStyle = {
          background: `rgba(18, 24, 38, ${hudAlpha})`,
        };
        const showHintChip = (gameState.settings.hintsEnabled ?? true) && !hintDismissed;
        const underwaterCount = (gameState.underwaterQuestIds ?? []).length;
        const dinoCount = (gameState.dinoQuestIds ?? []).length;
        const vehicleMissionsCount = (gameState.completedVehicleMissionIds ?? []).length;
        return (
        <>
          {/* Single-Row Liquid-Glass Top Header */}
          <header className="fixed top-safe left-safe right-safe z-20 flex items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-1.5 pointer-events-auto flex-nowrap overflow-x-auto max-w-[54vw] sm:max-w-[64vw]">
              <button
                onClick={() => {
                  audioService.playClick();
                  setActiveModal('pause');
                }}
                style={hudBgStyle}
                className="glass-panel h-11 px-3 rounded-2xl flex items-center gap-1.5 text-slate-50 font-extrabold text-sm cursor-pointer hover:brightness-110 whitespace-nowrap shrink-0"
              >
                <Pause className="w-4 h-4 text-sky-300 live-icon" />
                <span className="hidden sm:inline">{t(lang, 'pauseMenu')}</span>
              </button>

              <button
                onClick={() => setActiveModal('worlds')}
                style={hudBgStyle}
                className="glass-panel h-11 px-3 rounded-2xl flex items-center gap-2 cursor-pointer hover:brightness-110 shrink-0"
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0 ring-2 ring-white/40"
                  style={{ backgroundColor: currentWorldMeta.accentHex }}
                />
                <span className="font-extrabold text-slate-50 text-xs sm:text-sm whitespace-nowrap truncate max-w-[120px] sm:max-w-[200px]">
                  {lang === 'kz' ? currentWorldMeta.kz : currentWorldMeta.ru}
                </span>
              </button>

              <button
                onClick={() => {
                  audioService.playClick();
                  setActiveModal('route_map');
                }}
                style={hudBgStyle}
                className="glass-panel h-11 px-3 rounded-2xl border-amber-300/40 flex items-center gap-1.5 text-xs font-extrabold text-amber-200 cursor-pointer hover:brightness-110 shrink-0 whitespace-nowrap"
                title={lang === 'kz' ? 'Саяхат картасы' : 'Карта этапов'}
              >
                <span className="live-icon">🗺️</span>
                <span className="tabular-nums">{activeWorldStage}/5</span>
              </button>

              <button
                onClick={() => {
                  audioService.playClick();
                  cycleCameraMode();
                }}
                style={cameraMode === 'third_person' ? hudBgStyle : undefined}
                className={`h-11 px-3 rounded-2xl border shadow-lg flex items-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 ${
                  cameraMode !== 'third_person'
                    ? 'backdrop-blur-md bg-sky-500/90 text-white border-sky-300/60'
                    : 'glass-panel text-slate-50 hover:brightness-110'
                }`}
              >
                <Eye className="w-4 h-4 text-sky-300 live-icon" />
                <span className="hidden md:inline">
                  {cameraMode === 'top_down'
                    ? t(lang, 'cameraTopDown')
                    : cameraMode === 'first_person'
                      ? drivingState.active
                        ? t(lang, 'driveCameraCockpit')
                        : t(lang, 'cameraFirstPerson')
                      : cameraMode === 'free_fly'
                        ? t(lang, 'cameraFreeFly')
                        : drivingState.active
                          ? t(lang, 'driveCameraChase')
                          : t(lang, 'cameraThirdPerson')}
                </span>
              </button>

              {cameraMode === 'free_fly' && (
                <button
                  onClick={() => {
                    audioService.playClick();
                    viewportHandleRef.current?.returnCameraToHero();
                    setCameraMode('third_person');
                  }}
                  className="h-11 px-3 rounded-2xl backdrop-blur-md bg-amber-400 hover:bg-amber-300 text-slate-950 border border-amber-200 shadow-lg flex items-center gap-1.5 text-xs font-black cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t(lang, 'returnToHero')}
                </button>
              )}

              <button
                onClick={handleCycleAtmosphere}
                style={hudBgStyle}
                className="glass-panel h-11 px-3 rounded-2xl flex items-center gap-1.5 text-xs font-extrabold text-slate-50 cursor-pointer hover:brightness-110 whitespace-nowrap shrink-0"
                title={t(lang, 'weatherLabel')}
              >
                <CloudSun className="w-4 h-4 text-amber-300 live-icon" />
                <span className="hidden xl:inline capitalize">
                  {weather} · {timeOfDay}
                </span>
              </button>

              <button
                onClick={handleSwitchControlledHero}
                className={`h-11 px-3 rounded-2xl backdrop-blur-md border shadow-lg flex items-center gap-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap shrink-0 ${
                  activeControlledHeroKey === 'safina'
                    ? 'bg-orange-500/90 text-white border-orange-300/60'
                    : 'bg-amber-600/90 text-white border-amber-300/60'
                }`}
                title={t(lang, 'switchHero')}
              >
                <span className="live-icon">{activeControlledHeroKey === 'safina' ? '🪄' : '🔨'}</span>
                <span className="hidden sm:inline">
                  {activeControlledHeroKey === 'safina'
                    ? gameState.profiles.safina.displayName
                    : gameState.profiles.salim.displayName}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 pointer-events-auto shrink-0 flex-nowrap">
              <button
                onClick={() => {
                  audioService.playClick();
                  setPostcardMode(true);
                }}
                style={hudBgStyle}
                className="glass-panel h-11 px-2.5 sm:px-3 rounded-2xl flex items-center gap-1.5 text-xs font-extrabold text-slate-50 cursor-pointer hover:brightness-110 whitespace-nowrap"
                aria-label={t(lang, 'postcardBtn')}
                title={t(lang, 'postcardTitle')}
              >
                <Camera className="w-4 h-4 text-pink-300 live-icon" />
                <span className="hidden lg:inline">{t(lang, 'postcardBtn')}</span>
              </button>

              <button
                onClick={() => {
                  viewportHandleRef.current?.returnCameraToHero();
                  viewportHandleRef.current?.resetHeroPosition();
                  setCameraMode('third_person');
                  audioService.playMagicSparkle();
                  showToast(t(lang, 'resetHeroMsg'));
                }}
                style={hudBgStyle}
                className="glass-panel h-11 w-11 rounded-2xl flex items-center justify-center cursor-pointer hover:brightness-110"
                title={t(lang, 'returnToHero')}
                aria-label={t(lang, 'returnToHero')}
              >
                <RotateCcw className="w-4 h-4 text-sky-300 live-icon" />
              </button>

              <button
                onClick={() => {
                  if (soundMuted) {
                    audioService.setSoundMuted(false);
                    setSoundMuted(false);
                  }
                  const playing = audioService.toggleWorldMusic();
                  setMusicPlaying(playing);
                }}
                style={musicPlaying && !soundMuted ? undefined : hudBgStyle}
                className={`h-11 w-11 rounded-2xl border shadow-lg flex items-center justify-center cursor-pointer ${
                  musicPlaying && !soundMuted
                    ? 'backdrop-blur-md bg-emerald-500/90 text-slate-950 border-emerald-300/60'
                    : 'glass-panel text-slate-100 hover:brightness-110'
                }`}
                title="Music"
                aria-label="Music"
              >
                <Music className="w-4 h-4 live-icon" />
              </button>

              <button
                onClick={() => {
                  const nextMuted = !soundMuted;
                  setSoundMuted(nextMuted);
                  audioService.setSoundMuted(nextMuted);
                  if (nextMuted) setMusicPlaying(false);
                  else audioService.playClick();
                }}
                style={soundMuted ? undefined : hudBgStyle}
                className={`h-11 w-11 rounded-2xl border shadow-lg flex items-center justify-center cursor-pointer ${
                  soundMuted
                    ? 'backdrop-blur-md bg-rose-500/90 text-white border-rose-300/60'
                    : 'glass-panel text-slate-100 hover:brightness-110'
                }`}
                title={t(lang, soundMuted ? 'soundOff' : 'soundOn')}
                aria-label={t(lang, soundMuted ? 'soundOff' : 'soundOn')}
              >
                {soundMuted ? <VolumeX className="w-4 h-4 live-icon" /> : <Volume2 className="w-4 h-4 live-icon" />}
              </button>

              <div className="relative">
                <div className="h-11 px-3.5 rounded-2xl backdrop-blur-md bg-amber-400 border border-amber-200 border-b-4 border-b-amber-600 text-slate-950 shadow-lg flex items-center gap-1.5 font-extrabold text-sm tabular-nums">
                  <Star className="w-4 h-4 fill-slate-950 live-icon" />
                  <span>{activeProfile.stars}</span>
                </div>
                {bonusPopup && (
                  <div
                    key={bonusPopup.key}
                    className="animate-float-bonus pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-amber-300 border-2 border-white text-slate-950 font-black text-xs shadow-md whitespace-nowrap"
                  >
                    {bonusPopup.label}
                  </div>
                )}
              </div>

              <div
                style={hudBgStyle}
                className="glass-panel hidden xl:flex h-11 px-3 rounded-2xl items-center text-xs font-extrabold text-slate-200 tabular-nums"
              >
                {remainingMin} {lang === 'kz' ? 'мин' : 'мин'}
              </div>

              <button
                onClick={() =>
                  setGameState((prev) => ({
                    ...prev,
                    settings: {
                      ...prev.settings,
                      activeLanguage: lang === 'ru' ? 'kz' : 'ru',
                    },
                  }))
                }
                style={hudBgStyle}
                className="glass-panel cartoon-btn h-11 px-3 rounded-2xl text-xs font-extrabold text-amber-200 cursor-pointer hover:brightness-110"
              >
                {lang.toUpperCase()}
              </button>

              <button
                onClick={() => {
                  audioService.playClick();
                  setShowSettingsModal(true);
                }}
                style={hudBgStyle}
                className="glass-panel h-11 w-11 rounded-2xl flex items-center justify-center text-slate-100 hover:brightness-110 cursor-pointer"
                title={t(lang, 'settingsTitle')}
                aria-label={t(lang, 'settingsTitle')}
              >
                <Sliders className="w-4 h-4 text-sky-300 live-icon" />
              </button>

              <button
                onClick={() => {
                  audioService.playClick();
                  setHudCollapsed(true);
                }}
                style={hudBgStyle}
                className="glass-panel h-11 px-2.5 sm:px-3 rounded-2xl flex items-center gap-1.5 text-xs font-extrabold text-slate-100 hover:brightness-110 cursor-pointer whitespace-nowrap"
                title={`${t(lang, 'cleanScreen')} (H)`}
                aria-label={t(lang, 'cleanScreen')}
              >
                <EyeOff className="w-4 h-4 text-slate-300 live-icon" />
                <span className="hidden lg:inline">{t(lang, 'cleanScreen')}</span>
              </button>
            </div>
          </header>

          <ActivityHudOverlay
            lang={lang}
            craneState={craneHudState}
            craneDeliveredCrateIds={gameState.craneDeliveredCrateIds}
            policeState={policeHudState}
            policePatrolCompletedIds={gameState.policePatrolCompletedIds}
            activeGardenPlot={
              activeGardenPlotId
                ? gameState.gardenPlots.find((p) => p.id === activeGardenPlotId) ?? null
                : null
            }
            selectedCropId={selectedCropId}
            harvestInventory={gameState.harvestInventory}
            fishingState={fishingHudState}
            fishingCollection={gameState.fishingCollection}
            onSelectCrop={setSelectedCropId}
            onPlantPlot={handlePlantPlot}
            onWaterPlot={handleWaterPlot}
            onHarvestPlot={handleHarvestPlot}
            onFeedHarvestToAnimal={handleFeedHarvestToAnimal}
            onCloseGardenPlot={() => setActiveGardenPlotId(null)}
            onCraneNudge={(ds, dt, dd) => viewportHandleRef.current?.craneNudge(ds, dt, dd)}
            onCraneGrabOrDrop={() => viewportHandleRef.current?.craneGrabOrDrop()}
            onCraneExit={() => viewportHandleRef.current?.craneExit()}
            onTogglePoliceSiren={() => viewportHandleRef.current?.togglePoliceSiren()}
            onCastOrReelFishing={() => viewportHandleRef.current?.castOrReelFishing()}
          />

          {/* Top-Left Non-Overlapping Liquid-Glass Stack (below single-row header) */}
          <div className="fixed top-[max(4.5rem,calc(env(safe-area-inset-top)+3.75rem))] left-safe z-20 pointer-events-auto max-w-[235px] sm:max-w-xs flex flex-col gap-1.5">
            {currentStageMeta && (
              <button
                type="button"
                onClick={() => {
                  audioService.playClick();
                  setActiveModal('route_map');
                }}
                style={hudBgStyle}
                className={`glass-panel w-full text-left rounded-2xl border-amber-300/40 flex items-center gap-2.5 cursor-pointer hover:brightness-110 ${
                  isSafina ? 'px-3.5 py-2.5' : 'px-3 py-2'
                }`}
              >
                <span className="text-xl shrink-0 live-icon">{currentStageMeta.badgeIcon}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-amber-300">
                      {t(lang, 'stageGoal')} · {activeWorldStage + 1}/5
                    </span>
                    <span className="text-xs font-black text-sky-300 tabular-nums">
                      {Math.min(currentStageMeta.targetCount, currentStageProgress)}/{currentStageMeta.targetCount}
                    </span>
                  </div>
                  <p className="truncate text-xs font-black text-white">
                    {getStageText(currentStageMeta, lang).title}
                  </p>
                </div>
              </button>
            )}

            {/* Deep Quests, Construction Simulator & 60 Vehicle Missions Pill */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  audioService.playClick();
                  setActiveModal('missions');
                }}
                style={hudBgStyle}
                className="glass-panel rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] font-black text-slate-50 cursor-pointer hover:brightness-110 whitespace-nowrap"
              >
                {worldId === 'construction_city' ? (
                  <Construction className="w-3.5 h-3.5 text-amber-300 live-icon" />
                ) : worldId === 'vehicle_factory' || worldId === 'transport' ? (
                  <Truck className="w-3.5 h-3.5 text-emerald-300 live-icon" />
                ) : (
                  <Compass className="w-3.5 h-3.5 text-sky-300 live-icon" />
                )}
                <span>
                  {worldId === 'construction_city'
                    ? `${t(lang, 'constructionSimTitle')} (${gameState.constructionStage ?? 0}/4)`
                    : worldId === 'underwater'
                      ? `${t(lang, 'deepQuestsBtn')} (${underwaterCount}/10)`
                      : worldId === 'dino_valley'
                        ? `${t(lang, 'deepQuestsBtn')} (${dinoCount}/12)`
                        : `${t(lang, 'deepQuestsBtn')} · ${vehicleMissionsCount}/60`}
                </span>
              </button>

              {worldId === 'dino_valley' && (
                <button
                  type="button"
                  onClick={handleToggleDinoCycle}
                  style={hudBgStyle}
                  className="glass-panel rounded-xl px-2.5 py-1.5 flex items-center gap-1 text-[11px] font-black text-indigo-200 cursor-pointer hover:brightness-110 whitespace-nowrap"
                  title={t(lang, 'cycleAutoLabel')}
                >
                  {(gameState.dinoCycleAuto ?? true) ? (
                    <Moon className="w-3.5 h-3.5 text-indigo-300 live-icon" />
                  ) : (
                    <Sun className="w-3.5 h-3.5 text-amber-300 live-icon" />
                  )}
                  <span>{(gameState.dinoCycleAuto ?? true) ? '24h' : 'Day'}</span>
                </button>
              )}

              {drivingState.active && (
                <button
                  type="button"
                  onClick={() => {
                    audioService.playClick();
                    setCameraMode((prev) =>
                      prev === 'first_person' ? 'third_person' : 'first_person',
                    );
                  }}
                  className={`rounded-xl backdrop-blur-md border shadow px-2.5 py-1.5 flex items-center gap-1 text-[11px] font-black cursor-pointer whitespace-nowrap ${
                    cameraMode === 'first_person'
                      ? 'bg-sky-500/90 text-white border-sky-300'
                      : 'bg-amber-400 text-slate-950 border-amber-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 live-icon" />
                  <span>
                    {cameraMode === 'first_person'
                      ? t(lang, 'driveCameraChase')
                      : t(lang, 'driveCameraCockpit')}
                  </span>
                </button>
              )}
            </div>

            {showHintChip && (
              <div
                style={hudBgStyle}
                className="glass-panel rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px] font-bold text-slate-200"
              >
                <span className="truncate">
                  {worldId === 'block_workshop'
                    ? lang === 'kz'
                      ? 'WASD · Ұшу F · Төмен C/Shift · Камера V'
                      : 'WASD · Полёт F · Вниз C/Shift · Камера V'
                    : lang === 'kz'
                      ? 'WASD · Секіру Space · Әрекет E · Камера V'
                      : 'WASD · Прыжок Space · Действие E · Камера V'}
                </span>
                <button
                  onClick={() => setHintDismissed(true)}
                  className="text-slate-300 hover:text-white shrink-0 cursor-pointer"
                  aria-label={t(lang, 'hintBarDismiss')}
                >
                  <X className="w-3.5 h-3.5 live-icon" />
                </button>
              </div>
            )}
          </div>

          {/* Auto-Fading Top Speech Banner when Sound/Voice Muted or Speech Unavailable */}
          {speechBanner && (
            <div className="fixed top-[max(4.5rem,calc(env(safe-area-inset-top)+3.75rem))] inset-x-0 z-30 flex justify-center px-4 pointer-events-none">
              <div className="backdrop-blur-md bg-slate-950/75 border border-sky-300/50 text-white rounded-2xl px-4 py-2 shadow-xl max-w-md flex items-center gap-2 text-xs sm:text-sm font-bold">
                {speechBanner.mutedReason ? (
                  <VolumeX className="w-4 h-4 text-amber-300 shrink-0" />
                ) : (
                  <MessageCircle className="w-4 h-4 text-sky-300 shrink-0" />
                )}
                <span className="line-clamp-2">{speechBanner.text}</span>
              </div>
            </div>
          )}

          {/* Toast Feedback Banner */}
          {toast && !speechBanner && (
            <div className="fixed top-[max(4.5rem,calc(env(safe-area-inset-top)+3.75rem))] inset-x-0 z-25 flex justify-center px-4 pointer-events-none">
              <div className="glass-panel rounded-3xl border-amber-300/60 text-white px-5 py-2 text-sm font-extrabold">
                {toast}
              </div>
            </div>
          )}

          {/* Active Move-Mode & Carried Object Floating Chips */}
          {(movingInspectItem || carriedItem) && (
            <div className="fixed top-[148px] left-1/2 -translate-x-1/2 z-25 flex flex-wrap items-center justify-center gap-2 px-3 pointer-events-none">
              {movingInspectItem && (
                <div className="glass-panel pointer-events-auto rounded-2xl border-amber-300/60 px-3.5 py-2 flex items-center gap-2.5 text-xs font-extrabold text-amber-100">
                  <Move className="w-4 h-4 text-amber-300 live-icon shrink-0" />
                  <span className="whitespace-nowrap">
                    {t(lang, 'movingPrompt')}: {lang === 'kz' ? movingInspectItem.nameKz : movingInspectItem.nameRu}
                  </span>
                  <button
                    type="button"
                    onClick={() => worldInteractionController.cancelMove()}
                    className="min-h-[34px] px-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-black whitespace-nowrap cursor-pointer"
                  >
                    {t(lang, 'cancel')} (Esc)
                  </button>
                </div>
              )}

              {carriedItem && (
                <div className="glass-panel pointer-events-auto rounded-2xl border-sky-300/60 px-3.5 py-2 flex items-center gap-2.5 text-xs font-extrabold text-sky-100">
                  <Hand className="w-4 h-4 text-amber-300 live-icon shrink-0" />
                  <span className="whitespace-nowrap">
                    {t(lang, 'carriedLabel')}: {lang === 'kz' ? carriedItem.nameKz : carriedItem.nameRu}
                  </span>
                  <button
                    type="button"
                    onClick={() => worldInteractionController.dropCarried()}
                    className="min-h-[34px] px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black whitespace-nowrap cursor-pointer"
                  >
                    {t(lang, 'dropHereBtn')}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Center Aim Crosshair in First-Person Camera */}
          {cameraMode === 'first_person' && (
            <div className="fixed inset-0 z-15 pointer-events-none flex items-center justify-center">
              <div className="w-5 h-5 flex items-center justify-center text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] font-black text-lg select-none">
                +
              </div>
            </div>
          )}

          {/* Left-zone Ergonomic Directional Arrows + Floating Touch Joystick */}
          <MobileFloatingJoystick
            controlStyle={gameState.settings.mobileControlStyle ?? 'dpad_joystick'}
            isSafina={isSafina}
            isDriving={drivingState.active}
            disabled={
              isMainMenu ||
              postcardMode ||
              activeModal !== null ||
              inspectorOpen ||
              showSettingsModal ||
              showVoxelInventory
            }
            onVectorChange={(dx, dz) => {
              moveVectorRef.current.x = dx;
              moveVectorRef.current.z = dz;
            }}
          />

          {/* Right-side Ergonomic Grouped Touch & PC Controls */}
          <div
            className={`fixed right-safe z-15 flex flex-col items-end gap-2 pointer-events-auto transition-all duration-300 ${
              backpackOpen ? 'bottom-[max(7.25rem,calc(env(safe-area-inset-bottom)+6.5rem))]' : 'bottom-safe'
            }`}
          >
            {visibleNearbyFriend && (
              <div
                style={hudBgStyle}
                className="glass-panel flex items-center gap-1.5 rounded-2xl border-amber-300/45 p-1"
              >
                <button
                  onClick={() => handlePetFriend(visibleNearbyFriend.friendId)}
                  className="min-h-[44px] px-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95"
                >
                  <span className="live-icon">❤️</span> {t(lang, 'petQuickBtn')}
                </button>
                <button
                  onClick={() =>
                    handleFeedFriend(
                      visibleNearbyFriend.friendId,
                      visibleNearbyFriend.spec?.favoriteFood ?? 'berries',
                    )
                  }
                  className="min-h-[44px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95"
                >
                  <span className="live-icon">🍓</span> {t(lang, 'feedQuickBtn')}
                </button>
              </div>
            )}

            {/* Universal Flight Altitude Controls across ALL worlds */}
            {isFlying && !drivingState.active && (
              <div
                style={hudBgStyle}
                className="glass-panel flex items-center gap-1.5 rounded-2xl border-sky-300/45 p-1.5"
              >
                <button
                  type="button"
                  onPointerDown={() => {
                    verticalFlyInputRef.current = 1;
                  }}
                  onPointerUp={() => {
                    verticalFlyInputRef.current = 0;
                  }}
                  onPointerCancel={() => {
                    verticalFlyInputRef.current = 0;
                  }}
                  onPointerLeave={() => {
                    verticalFlyInputRef.current = 0;
                  }}
                  className="min-h-[44px] rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-black shadow px-3 py-2 text-xs inline-flex items-center gap-1 cursor-pointer select-none whitespace-nowrap active:scale-95"
                >
                  <ArrowUp className="w-4 h-4 live-icon" />
                  {t(lang, 'flyUpBtn')}
                </button>
                <button
                  type="button"
                  onPointerDown={() => {
                    verticalFlyInputRef.current = -1;
                  }}
                  onPointerUp={() => {
                    verticalFlyInputRef.current = 0;
                  }}
                  onPointerCancel={() => {
                    verticalFlyInputRef.current = 0;
                  }}
                  onPointerLeave={() => {
                    verticalFlyInputRef.current = 0;
                  }}
                  className="min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black shadow px-3 py-2 text-xs inline-flex items-center gap-1 cursor-pointer select-none whitespace-nowrap active:scale-95"
                >
                  <ArrowDown className="w-4 h-4 live-icon" />
                  {t(lang, 'flyDownBtn')}
                </button>
              </div>
            )}

            {worldId === 'block_workshop' && !drivingState.active && (
              <div
                style={hudBgStyle}
                className="glass-panel flex flex-col items-end gap-1.5 rounded-2xl border-sky-300/40 p-1.5"
              >
                {/* Quick 1 / 3 / Line stamp switcher + Zoom */}
                <div className="flex items-center gap-1 flex-wrap justify-end">
                  {([
                    { mode: '1x1' as const, label: t(lang, 'stampOne') },
                    { mode: 'wall3x1' as const, label: t(lang, 'stampThree') },
                    { mode: 'row5' as const, label: t(lang, 'stampLine') },
                  ]).map((st) => (
                    <button
                      key={st.mode}
                      onClick={() => {
                        audioService.playClick();
                        setVoxelStampMode(st.mode);
                        setVoxelToolMode('place');
                      }}
                      className={`min-h-[40px] px-2.5 rounded-xl font-black text-xs cursor-pointer whitespace-nowrap active:scale-95 ${
                        voxelStampMode === st.mode
                          ? 'bg-amber-400 text-slate-950 shadow'
                          : 'bg-white/12 text-slate-100 hover:bg-white/20 border border-white/18'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                  <button
                    onClick={() => viewportHandleRef.current?.zoomCamera(-1)}
                    className="h-10 w-10 rounded-xl bg-white/12 hover:bg-white/22 text-slate-100 font-black border border-white/18 flex items-center justify-center cursor-pointer active:scale-95"
                    aria-label="Zoom In"
                    title="+"
                  >
                    <ZoomIn className="w-4 h-4 live-icon" />
                  </button>
                  <button
                    onClick={() => viewportHandleRef.current?.zoomCamera(1)}
                    className="h-10 w-10 rounded-xl bg-white/12 hover:bg-white/22 text-slate-100 font-black border border-white/18 flex items-center justify-center cursor-pointer active:scale-95"
                    aria-label="Zoom Out"
                    title="-"
                  >
                    <ZoomOut className="w-4 h-4 live-icon" />
                  </button>
                </div>

                {/* Enlarged Place / Hammer Break / Undo row */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleVoxelUndo}
                    disabled={!(voxelEngineRef.current?.canUndo() ?? false)}
                    className={`min-h-[44px] px-3 rounded-xl font-black text-xs sm:text-sm inline-flex items-center gap-1 shadow cursor-pointer whitespace-nowrap active:scale-95 ${
                      voxelEngineRef.current?.canUndo()
                        ? 'bg-white/15 hover:bg-white/25 text-slate-50 border border-white/25'
                        : 'bg-white/5 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Undo2 className="w-4 h-4 live-icon" />
                    {t(lang, 'undo')}
                  </button>
                  <button
                    onClick={() => viewportHandleRef.current?.breakBlockAtHeroFront()}
                    className={`min-h-[44px] rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-black shadow-lg border-b-4 border-rose-700 active:scale-95 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      isSafina ? 'px-4 py-2 text-base' : 'px-3 py-2 text-xs sm:text-sm'
                    }`}
                  >
                    <Eraser className="w-4 h-4 live-icon" />
                    {t(lang, 'hammerBreakBtn')}
                  </button>
                  <button
                    onClick={() => viewportHandleRef.current?.placeBlockAtHeroFront()}
                    className={`min-h-[44px] rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-black shadow-lg border-b-4 border-blue-700 active:scale-95 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      isSafina ? 'px-4 py-2 text-base' : 'px-3.5 py-2 text-xs sm:text-sm'
                    }`}
                  >
                    <Hammer className="w-4 h-4 live-icon" />
                    {lang === 'kz' ? 'Блок қою' : 'Поставить'}
                  </button>
                </div>
              </div>
            )}

            {/* Compact Utility Strip (Flight in ALL worlds, Hero Talk, AI Buddy, Home) */}
            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              {!drivingState.active && (
                <button
                  type="button"
                  onClick={() => {
                    audioService.playClick();
                    setIsFlying((f) => !f);
                  }}
                  style={isFlying ? undefined : hudBgStyle}
                  className={`min-h-[44px] px-3 rounded-2xl border shadow-lg font-black inline-flex items-center gap-1 text-xs cursor-pointer whitespace-nowrap active:scale-95 ${
                    isFlying
                      ? 'bg-sky-500 text-white border-sky-200'
                      : 'glass-panel text-sky-200 hover:brightness-110'
                  }`}
                  title={`${t(lang, 'flightMode')} (F)`}
                >
                  <Feather className="w-4 h-4 live-icon" />
                  <span>{t(lang, 'flightMode')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleHeroTalk}
                style={hudBgStyle}
                className="glass-panel min-h-[44px] px-3 rounded-2xl text-slate-50 font-black inline-flex items-center gap-1 text-xs cursor-pointer whitespace-nowrap hover:brightness-110 active:scale-95"
                title={t(lang, 'talkBtn')}
              >
                <MessageCircle className="w-4 h-4 text-sky-300 live-icon" />
                <span className="hidden sm:inline">{t(lang, 'talkBtn')}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAI((v) => !v)}
                style={hudBgStyle}
                className="glass-panel min-h-[44px] px-3 rounded-2xl border-sky-300/45 text-white font-black inline-flex items-center gap-1 text-xs cursor-pointer whitespace-nowrap hover:brightness-110 active:scale-95"
              >
                <span className="live-icon">💬</span>
                <span className="hidden md:inline">{t(lang, 'askBuddy')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioService.playClick();
                  setIsMainMenu(true);
                }}
                style={hudBgStyle}
                className="glass-panel min-h-[44px] w-11 sm:w-auto sm:px-3 rounded-2xl text-slate-50 font-black inline-flex items-center justify-center gap-1 text-xs cursor-pointer whitespace-nowrap hover:brightness-110 active:scale-95"
                title={t(lang, 'homeBtn')}
              >
                <Home className="w-4 h-4 text-amber-300 live-icon" />
                <span className="hidden sm:inline">{t(lang, 'homeBtn')}</span>
              </button>
            </div>

            {/* Primary Thumb Cluster: Automatic Driving Pedals vs Walk/Jump/Action */}
            {drivingState.active ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onPointerDown={() => {
                    moveVectorRef.current.z = 1;
                  }}
                  onPointerUp={() => {
                    moveVectorRef.current.z = 0;
                  }}
                  onPointerCancel={() => {
                    moveVectorRef.current.z = 0;
                  }}
                  onPointerLeave={() => {
                    moveVectorRef.current.z = 0;
                  }}
                  className="min-h-[48px] px-3.5 rounded-2xl backdrop-blur-md bg-slate-900/75 hover:bg-slate-800 text-white font-black shadow-lg border border-white/25 inline-flex items-center gap-1 cursor-pointer select-none whitespace-nowrap active:scale-95"
                >
                  <ArrowDown className="w-4 h-4 text-rose-300" />
                  <span className="text-xs sm:text-sm">{t(lang, 'brakeBtn')}</span>
                </button>
                <button
                  type="button"
                  onPointerDown={() => {
                    moveVectorRef.current.z = -1;
                  }}
                  onPointerUp={() => {
                    moveVectorRef.current.z = 0;
                  }}
                  onPointerCancel={() => {
                    moveVectorRef.current.z = 0;
                  }}
                  onPointerLeave={() => {
                    moveVectorRef.current.z = 0;
                  }}
                  className="min-h-[52px] px-5 rounded-2xl backdrop-blur-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black shadow-lg border-b-4 border-emerald-700 inline-flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap active:scale-95"
                >
                  <ArrowUp className="w-5 h-5" />
                  <span className="text-sm sm:text-base">{t(lang, 'gasBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioService.playVehicleHorn();
                    audioService.playHydraulicMove();
                  }}
                  className="min-h-[48px] px-3.5 rounded-2xl backdrop-blur-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-black shadow-lg border-b-4 border-amber-600 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap active:scale-95"
                  title={t(lang, 'actHornWork')}
                >
                  <span className="live-icon">📣</span>
                </button>
                <button
                  type="button"
                  onClick={() => viewportHandleRef.current?.jumpHero()}
                  className="min-h-[48px] px-3.5 rounded-2xl backdrop-blur-md bg-rose-500 hover:bg-rose-400 text-white font-black shadow-lg border-b-4 border-rose-700 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap active:scale-95"
                  title={t(lang, 'actExitDrive')}
                >
                  <X className="w-4 h-4" />
                  <span className="text-xs sm:text-sm">{t(lang, 'actExitDrive')}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => viewportHandleRef.current?.triggerContextAction()}
                  className={`min-h-[48px] rounded-2xl backdrop-blur-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-black shadow-lg border-b-4 border-amber-600 active:scale-95 cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                    isSafina ? 'px-5 py-3 text-base' : 'px-4 py-2.5 text-sm'
                  }`}
                >
                  <span className="live-icon">✨</span> {lang === 'kz' ? 'Әрекет' : 'Действие'}
                </button>
                <button
                  type="button"
                  onClick={() => viewportHandleRef.current?.jumpHero()}
                  className={`min-h-[48px] rounded-2xl backdrop-blur-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black shadow-lg border-b-4 border-emerald-700 active:scale-95 cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                    isSafina ? 'px-5 py-3 text-base' : 'px-4 py-2.5 text-sm'
                  }`}
                >
                  <span className="live-icon">🦘</span> {lang === 'kz' ? 'Секіру' : 'Прыжок'}
                </button>
              </div>
            )}
          </div>

          {/* Nearby Friend Chip & Context Bar (never blocked by collapsed bottom toolbar) */}
          {(visibleNearbyFriend || activeContextEntity || inspectedCandidate) && (
            <div
              className={`fixed left-1/2 -translate-x-1/2 z-25 flex flex-col items-center gap-2 px-3 w-full max-w-[920px] pointer-events-none transition-all duration-300 ${
                backpackOpen ? 'bottom-44' : 'bottom-16'
              }`}
            >
              {visibleNearbyFriend && (
                <div className="w-full flex justify-center sm:justify-end pointer-events-none">
                  <NearbyFriendPanel
                    friend={visibleNearbyFriend}
                    lang={lang}
                    isSafina={isSafina}
                    isCompleted={completedFriendIds.includes(visibleNearbyFriend.friendId)}
                    expandTrigger={friendExpandTrigger}
                    onFeed={handleFeedFriend}
                    onPet={handlePetFriend}
                    onBuildRequest={handleBuildFriendRequest}
                    onSpeak={(text) =>
                      audioService.speak(text, lang, 0.94, isSafina ? 1.18 : 1.04, setIsSpeaking)
                    }
                    onDismiss={() => setDismissedFriendId(visibleNearbyFriend.friendId)}
                  />
                </div>
              )}

              {(activeContextEntity || inspectedCandidate) && (
                <div
                  style={hudBgStyle}
                  className="glass-panel pointer-events-auto rounded-2xl border-amber-300/45 px-3 py-2 flex items-center gap-2 flex-wrap justify-center max-w-[920px]"
                >
                  <span className="text-xs font-black text-amber-200 px-1.5 whitespace-nowrap">
                    {inspectedCandidate
                      ? lang === 'kz'
                        ? inspectedCandidate.nameKz
                        : inspectedCandidate.nameRu
                      : lang === 'kz'
                        ? activeContextEntity?.kzName ?? activeContextEntity?.ruName ?? ''
                        : activeContextEntity?.ruName ?? activeContextEntity?.kzName ?? ''}
                  </span>
                  {(activeContextEntity?.type === 'drive_enter' || activeContextEntity?.type === 'vehicle') && (
                    <>
                      <button
                        onClick={() => {
                          audioService.playVehicleHorn();
                          audioService.playHydraulicMove();
                          rewardStars(1, 'vehicle_test');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                      >
                        {t(lang, 'actHornWork')}
                      </button>
                      {activeContextEntity?.type === 'drive_enter' && (
                        <>
                          <button
                            onClick={() => {
                              audioService.playClick();
                              setCameraMode((prev) =>
                                prev === 'first_person' ? 'third_person' : 'first_person',
                              );
                            }}
                            className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                          >
                            {cameraMode === 'first_person'
                              ? t(lang, 'driveCameraChase')
                              : t(lang, 'driveCameraCockpit')}
                          </button>
                          <button
                            onClick={() => viewportHandleRef.current?.triggerContextAction()}
                            className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                          >
                            {t(lang, 'actExitDrive')}
                          </button>
                        </>
                      )}
                    </>
                  )}
                  {activeContextEntity?.type === 'robot' && (
                    <button
                      onClick={() => setActiveModal('robots')}
                      className="px-3 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                    >
                      {t(lang, 'actRobotTask')}
                    </button>
                  )}
                  {activeContextEntity?.type === 'vet_station' && (
                    <button
                      onClick={() => setActiveModal('vet')}
                      className="px-3 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                    >
                      {t(lang, 'actVetTreat')}
                    </button>
                  )}
                  {activeContextEntity?.type === 'insect' && (
                    <button
                      onClick={() => setActiveModal('insects')}
                      className="px-3 py-1.5 rounded-xl bg-lime-500 hover:bg-lime-400 text-slate-950 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                    >
                      {t(lang, 'actInspectInsect')}
                    </button>
                  )}
                  {activeContextEntity?.type === 'factory_station' && (
                    <button
                      onClick={() => setActiveModal('vehicles')}
                      className="px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                    >
                      {t(lang, 'actFactoryStep')}
                    </button>
                  )}

                  {inspectedCandidate && (
                    <>
                      <button
                        type="button"
                        onClick={() => worldInteractionController.inspect(inspectedCandidate)}
                        className="px-2.5 py-1.5 rounded-xl bg-white/14 hover:bg-white/24 border border-white/20 text-slate-50 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5 text-sky-300 live-icon" />
                        <span>{t(lang, 'inspectBtn')}</span>
                      </button>

                      {inspectedCandidate.canPickUp && (
                        <button
                          type="button"
                          onClick={() => {
                            if (carriedItem?.id === inspectedCandidate.id) {
                              worldInteractionController.dropCarried();
                            } else {
                              worldInteractionController.pickUp(inspectedCandidate.id);
                            }
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Hand className="w-3.5 h-3.5 live-icon" />
                          <span>
                            {carriedItem?.id === inspectedCandidate.id
                              ? t(lang, 'dropHereBtn')
                              : t(lang, 'pickUpBtn')}
                          </span>
                        </button>
                      )}

                      {inspectedCandidate.canMove && (
                        <button
                          type="button"
                          onClick={() => {
                            audioService.playClick();
                            setMovingInspectItem(inspectedCandidate);
                            setInspectorOpen(false);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Move className="w-3.5 h-3.5 live-icon" />
                          <span>{t(lang, 'moveObjBtn')}</span>
                        </button>
                      )}

                      {inspectedCandidate.canRemove && (
                        <button
                          type="button"
                          onClick={() => worldInteractionController.removeItem(inspectedCandidate.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-500/85 hover:bg-rose-500 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Trash2 className="w-3.5 h-3.5 live-icon" />
                          <span>{t(lang, 'removeObjBtn')}</span>
                        </button>
                      )}
                    </>
                  )}

                  <button
                    onClick={() => {
                      setActiveContextEntity(null);
                      setInspectedCandidate(null);
                    }}
                    className="w-7 h-7 rounded-lg bg-white/12 hover:bg-white/22 text-slate-100 flex items-center justify-center cursor-pointer"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4 live-icon" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Compact Toggle Pill ("Рюкзак / Скрыть") always accessible at bottom-center */}
          <div className="fixed bottom-safe left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
            <button
              type="button"
              onClick={() => {
                audioService.playClick();
                setBackpackOpen((v) => {
                  if (v) setMoreDrawerOpen(false);
                  return !v;
                });
              }}
              style={hudBgStyle}
              className="glass-panel min-h-[42px] px-4 py-2 rounded-full flex items-center gap-2 text-xs sm:text-sm font-black text-slate-50 cursor-pointer hover:brightness-110 whitespace-nowrap active:scale-95"
            >
              <Backpack className="w-4 h-4 text-amber-300 live-icon" />
              <span>{backpackOpen ? t(lang, 'closeBackpack') : t(lang, 'openBackpack')}</span>
              {backpackOpen ? (
                <ChevronDown className="w-4 h-4 text-slate-300 live-icon" />
              ) : (
                <ChevronUp className="w-4 h-4 text-slate-300 live-icon" />
              )}
            </button>
          </div>

          {/* Collapsible Entire Bottom Toolbar (hidden completely until clicked) */}
          <div
            className={`fixed bottom-[max(3.75rem,calc(env(safe-area-inset-bottom)+3.25rem))] inset-x-0 z-20 flex flex-col items-center px-3 ${
              backpackOpen ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div
              className={`mb-1.5 flex items-center gap-1.5 transition-all duration-260 ${
                backpackOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-3 pointer-events-none'
              }`}
            >
              <BackpackDock
                lang={lang}
                isSafina={isSafina}
                unlockedTools={unlockedBackpackTools}
                equippedToolId={equippedToolId}
                stars={activeProfile.stars}
                onSelectTool={handleSelectBackpackTool}
                onActivateToolPower={handleActivateBackpackPower}
              />
            </div>

            {/* Secondary Studios Drawer ("Ещё / Толығырақ") with spring .glass-panel unpacking */}
            <div
              style={hudBgStyle}
              className={`glass-panel ${
                backpackOpen && moreDrawerOpen ? 'pointer-events-auto mb-2 max-h-[280px]' : 'is-collapsed max-h-0 overflow-hidden !p-0 !border-0 mb-0'
              } w-full max-w-[920px] rounded-3xl p-3 grid grid-cols-3 sm:grid-cols-5 gap-2`}
            >
              <button
                onClick={() => {
                  setMoreDrawerOpen(false);
                  setActiveModal('robots');
                }}
                className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-slate-50 font-extrabold text-xs flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <RobotBotIcon className="w-7 h-7 live-icon" />
                <span>{lang === 'kz' ? 'Роботтар' : 'Роботы'}</span>
              </button>
              <button
                onClick={() => {
                  setMoreDrawerOpen(false);
                  setActiveModal('vet');
                }}
                className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-slate-50 font-extrabold text-xs flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <VetStethoscopeIcon className="w-7 h-7 live-icon" />
                <span>{t(lang, 'vetClinic')}</span>
              </button>
              <button
                onClick={() => {
                  setMoreDrawerOpen(false);
                  setActiveModal('insects');
                }}
                className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-slate-50 font-extrabold text-xs flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <InsectLadybugIcon className="w-7 h-7 live-icon" />
                <span>{t(lang, 'insects')}</span>
              </button>
              <button
                onClick={() => {
                  setMoreDrawerOpen(false);
                  setActiveModal('puzzles');
                }}
                className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-slate-50 font-extrabold text-xs flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <PuzzlePieceIcon className="w-7 h-7 live-icon" />
                <span>{t(lang, 'puzzles')}</span>
              </button>
              <button
                onClick={() => {
                  setMoreDrawerOpen(false);
                  setActiveModal('learn');
                }}
                className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-slate-50 font-extrabold text-xs flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <LearningBookIcon className="w-7 h-7 live-icon" />
                <span>{t(lang, 'learn')}</span>
              </button>
              <button
                onClick={() => {
                  setMoreDrawerOpen(false);
                  setActiveModal('creative');
                }}
                className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-slate-50 font-extrabold text-xs flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <CreativeBrushIcon className="w-7 h-7 live-icon" />
                <span>{t(lang, 'creativity')}</span>
              </button>
              {!isSafina && (
                <>
                  <button
                    onClick={() => {
                      setMoreDrawerOpen(false);
                      setActiveModal('dino');
                    }}
                    className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-slate-50 font-extrabold text-xs flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <DinoFootprintIcon className="w-7 h-7 live-icon" />
                    <span>{t(lang, 'dinoBook')}</span>
                  </button>
                  <button
                    onClick={() => {
                      setMoreDrawerOpen(false);
                      setActiveModal('science');
                    }}
                    className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-slate-50 font-extrabold text-xs flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <FlaskConical className="w-6 h-6 text-cyan-300 live-icon" />
                    <span>{lang === 'kz' ? 'Ғылым' : 'Наука'}</span>
                  </button>
                </>
              )}
              <button
                onClick={() => {
                  setMoreDrawerOpen(false);
                  setActiveModal('magic_book');
                }}
                className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-slate-50 font-extrabold text-xs flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <BookHeart className="w-6 h-6 text-pink-300 live-icon" />
                <span>{t(lang, 'magicBook')}</span>
              </button>
              <button
                onClick={() => {
                  setMoreDrawerOpen(false);
                  setActiveModal('arcade');
                }}
                className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-slate-50 font-extrabold text-xs flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <Gamepad2 className="w-6 h-6 text-amber-300 live-icon" />
                <span>{t(lang, 'arcadeGames')}</span>
              </button>
            </div>

            <div
              style={hudBgStyle}
              className={`glass-panel ${
                backpackOpen ? 'pointer-events-auto' : 'is-collapsed'
              } w-full max-w-[920px] rounded-[28px] p-2.5 sm:p-3 flex flex-col gap-2`}
            >
              {/* Context Builder Toolbars */}
              {(worldId === 'family_city' || worldId === 'construction_city') && (
                <CityBuilderBar
                  lang={lang}
                  isSafina={isSafina}
                  selectedBuilding={selectedBuilding}
                  canUndo={gameState.buildingHistory.length > 0}
                  canRedo={gameState.buildingRedoStack.length > 0}
                  blueprints={gameState.blueprints}
                  onAddBuilding={handleAddBuilding}
                  onUpdateBuilding={handleUpdateBuilding}
                  onCloneBuilding={handleCloneBuilding}
                  onDeleteBuilding={handleDeleteBuilding}
                  onUndo={handleUndoBuilding}
                  onRedo={handleRedoBuilding}
                  onSaveBlueprint={handleSaveBlueprint}
                  onLoadBlueprint={handleLoadBlueprint}
                  onEnterHouse={(hk) => {
                    audioService.playClick();
                    setActiveHouseInteriorKey(hk);
                  }}
                />
              )}

              {worldId === 'block_workshop' && (
                <VoxelHotbar
                  lang={lang}
                  isSafina={isSafina}
                  worldName={gameState.voxelWorld.activeWorldName}
                  sandboxMode={sandboxMode}
                  activeHarvestTool={activeHarvestTool}
                  hotbar={voxelHotbar}
                  selectedSlot={selectedHotbarSlot}
                  collectedCounts={gameState.voxelWorld.collectedCounts ?? {}}
                  toolMode={voxelToolMode}
                  stampMode={voxelStampMode}
                  isFlying={isFlying}
                  canUndo={voxelEngineRef.current?.canUndo() ?? false}
                  canRedo={voxelEngineRef.current?.canRedo() ?? false}
                  copyPatternCount={copyPattern.length}
                  pendingAnchor={pendingAnchor}
                  activeBlueprintId={activeBlueprintId}
                  blueprintProgressCount={blueprintProgressCount}
                  blueprintTotalCount={blueprintGhostBlocks.length}
                  ghostPreviewCount={ghostPreviewCount}
                  onSelectSlot={handleSelectHotbarSlot}
                  onSelectToolMode={(m) => {
                    setVoxelToolMode(m);
                    setPendingAnchor(null);
                  }}
                  onSelectStampMode={setVoxelStampMode}
                  onChangeSandboxMode={handleChangeSandboxMode}
                  onRotateCopyPattern={handleRotateCopyPattern}
                  onRotateStamp={handleRotateAction}
                  onClearAnchor={() => setPendingAnchor(null)}
                  onToggleFlying={() => setIsFlying((f) => !f)}
                  onUndo={handleVoxelUndo}
                  onRedo={handleVoxelRedo}
                  onOpenInventory={(tab = 'blocks') => {
                    setVoxelInventoryTab(tab);
                    setShowVoxelInventory(true);
                  }}
                  onSelectBlueprintGhost={setActiveBlueprintId}
                  onInstantBuildBlueprint={handleInstantBuildBlueprint}
                  onLoadTemplate={handleLoadBlockTemplate}
                />
              )}

              {/* Streamlined Primary Tabs + "More" Studios Drawer + Hero Quick Action */}
              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 justify-between">
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={handleSwitchControlledHero}
                    className={`min-h-[44px] inline-flex items-center gap-1 px-2.5 rounded-2xl font-extrabold text-xs whitespace-nowrap cursor-pointer border ${
                      activeControlledHeroKey === 'safina'
                        ? 'bg-orange-500/25 text-orange-100 border-orange-300/45'
                        : 'bg-amber-400/25 text-amber-100 border-amber-300/45'
                    }`}
                    title={t(lang, 'switchHero')}
                  >
                    <span className="live-icon">{activeControlledHeroKey === 'safina' ? '🪄 Сафина' : '🔨 Салим'}</span>
                  </button>

                  {activeControlledHeroKey === 'salim' ? (
                    <button
                      onClick={() => {
                        audioService.playCraftSuccess();
                        viewportHandleRef.current?.triggerHeroAnimation('salim', 'hammer', 1500);
                        recordWorldStageObjective('explore_action', 1);
                      }}
                      className="min-h-[44px] inline-flex items-center gap-1 px-2.5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-extrabold text-xs whitespace-nowrap cursor-pointer"
                    >
                      <Hammer className="w-4 h-4 live-icon" />
                      <span className="hidden md:inline">{t(lang, 'hammerAction')}</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        audioService.playMagicSparkle();
                        triggerLumiAction('magic');
                        viewportHandleRef.current?.triggerHeroAnimation('safina', 'magic_staff', 1800);
                        recordWorldStageObjective('explore_action', 1);
                      }}
                      className="min-h-[44px] inline-flex items-center gap-1 px-3 rounded-2xl bg-orange-500 hover:bg-orange-400 text-white font-extrabold text-xs whitespace-nowrap cursor-pointer"
                    >
                      <Wand2 className="w-4 h-4 live-icon" />
                      <span className="hidden md:inline">{t(lang, 'magic')}</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      audioService.playMagicSparkle();
                      triggerRobosaurAction('dance', 2600);
                      triggerLumiAction('dance', 2600);
                      viewportHandleRef.current?.triggerHeroAnimation('safina', 'dance', 2600);
                      viewportHandleRef.current?.triggerHeroAnimation('salim', 'dance', 2600);
                      recordWorldStageObjective('explore_action', 1);
                    }}
                    className="min-h-[44px] inline-flex items-center gap-1 px-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs whitespace-nowrap cursor-pointer"
                    title={t(lang, 'dance')}
                  >
                    <Sparkles className="w-4 h-4 live-icon" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setActiveModal('worlds')}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold whitespace-nowrap cursor-pointer ${
                      isSafina ? 'px-4 py-2 text-sm' : 'px-3 py-2 text-xs'
                    }`}
                  >
                    <WorldGlobeIcon className="w-5 h-5 live-icon" />
                    <span>{t(lang, 'worlds')}</span>
                  </button>

                  <button
                    onClick={() => setWorldId('block_workshop')}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-2xl font-extrabold whitespace-nowrap cursor-pointer ${
                      worldId === 'block_workshop'
                        ? 'bg-blue-500 text-white'
                        : 'bg-white/12 hover:bg-white/20 text-slate-50 border border-white/18'
                    } ${isSafina ? 'px-4 py-2 text-sm' : 'px-3 py-2 text-xs'}`}
                  >
                    <BlocksCubeIcon className="w-5 h-5 live-icon" />
                    <span>{t(lang, 'blocks')}</span>
                  </button>

                  <button
                    onClick={() => setActiveModal('avatar')}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/18 text-amber-200 font-extrabold whitespace-nowrap cursor-pointer ${
                      isSafina ? 'px-4 py-2 text-sm' : 'px-3 py-2 text-xs'
                    }`}
                  >
                    <HeroesStarIcon className="w-5 h-5 live-icon" />
                    <span className="hidden sm:inline">{t(lang, 'heroCreator')}</span>
                  </button>

                  <button
                    onClick={() => setActiveModal('vehicles')}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/18 text-orange-200 font-extrabold whitespace-nowrap cursor-pointer ${
                      isSafina ? 'px-4 py-2 text-sm' : 'px-3 py-2 text-xs'
                    }`}
                  >
                    <FactoryTruckIcon className="w-5 h-5 live-icon" />
                    <span className="hidden sm:inline">{t(lang, 'vehicles')}</span>
                  </button>

                  <button
                    onClick={() => setActiveModal('animals_settler')}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/18 text-emerald-200 font-extrabold whitespace-nowrap cursor-pointer ${
                      isSafina ? 'px-4 py-2 text-sm' : 'px-3 py-2 text-xs'
                    }`}
                  >
                    <AnimalsPawIcon className="w-5 h-5 live-icon" />
                    <span className="hidden sm:inline">{t(lang, 'settleAnimals')}</span>
                  </button>

                  <button
                    onClick={() => setActiveModal('missions')}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-extrabold whitespace-nowrap cursor-pointer ${
                      isSafina ? 'px-4 py-2 text-sm' : 'px-3 py-2 text-xs'
                    }`}
                  >
                    <Compass className="w-4 h-4 live-icon" />
                    <span className="hidden md:inline">{t(lang, 'deepQuestsBtn')}</span>
                  </button>

                  <button
                    onClick={() => setActiveModal('campaign')}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-extrabold whitespace-nowrap cursor-pointer ${
                      isSafina ? 'px-4 py-2 text-sm' : 'px-3 py-2 text-xs'
                    }`}
                  >
                    <AdventureCompassIcon className="w-5 h-5 live-icon" />
                    <span className="hidden md:inline">{t(lang, 'tabAdventures')}</span>
                  </button>

                  <button
                    onClick={() => {
                      audioService.playClick();
                      setMoreDrawerOpen((v) => !v);
                    }}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-2xl font-extrabold whitespace-nowrap cursor-pointer border ${
                      moreDrawerOpen
                        ? 'bg-sky-500 text-white border-sky-300'
                        : 'bg-white/12 hover:bg-white/20 text-slate-50 border-white/20'
                    } ${isSafina ? 'px-4 py-2 text-sm' : 'px-3 py-2 text-xs'}`}
                  >
                    <MoreGridIcon className="w-5 h-5 live-icon" />
                    <span>{t(lang, 'tabMore')}</span>
                  </button>

                  <button
                    onClick={() => setShowAI((v) => !v)}
                    className="min-h-[44px] inline-flex items-center gap-1 px-2.5 rounded-2xl bg-white/14 hover:bg-white/24 border border-white/20 text-white font-extrabold text-xs whitespace-nowrap cursor-pointer"
                    title={t(lang, 'askBuddy')}
                  >
                    <MessageCircleHeart className="w-4 h-4 text-sky-300 live-icon" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
        );
      })()}

      {/* AI Companion Prompt Bar */}
      {showAI && !isMainMenu && (
        <AICompanionBar
          lang={lang}
          playMode={playMode}
          worldId={worldId}
          childName={activeProfile.displayName}
          micEnabled={gameState.settings.micEnabled}
          aiDifficulty={gameState.settings.aiDifficulty}
          memories={gameState.characterMemories}
          gameContext={{
            worldStage: activeWorldStage,
            blocksCount: Object.keys(gameState.voxelWorld.deltas).length,
            settledAnimalsCount: settledAnimalsInWorld.length,
            equippedToolId,
            lastMistake,
          }}
          onSaveMemory={(characterId, summary) => {
            if (!gameState.settings.aiMemoryEnabled) return;
            setGameState((prev) => ({
              ...prev,
              characterMemories: [
                {
                  id: `mem_${Date.now()}`,
                  characterId,
                  summary,
                  timestamp: Date.now(),
                },
                ...prev.characterMemories,
              ].slice(0, 30),
            }));
          }}
          onSpeakingChange={setIsSpeaking}
          onEmotionChange={setHeroEmotion}
          onExecuteAction={handleAIAction}
          onClose={() => setShowAI(false)}
        />
      )}

      {/* Modals */}
      {(activeModal === 'worlds' || activeModal === 'quests') && (
        <WorldsAndQuestsModal
          lang={lang}
          isSafina={isSafina}
          currentWorld={worldId}
          allowedWorlds={gameState.settings.allowedWorlds}
          completedQuests={activeProfile.completedQuests}
          initialTab={activeModal === 'quests' ? 'quests' : 'worlds'}
          onSelectWorld={(w) => {
            audioService.playClick();
            selectWorldAndOpenStudio(w);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {(activeModal === 'vehicles' || activeModal === 'robots') && (
        <VehicleAndRobotWorkshopModal
          lang={lang}
          initialTab={activeModal === 'robots' ? 'robots' : 'vehicles'}
          savedVehicles={gameState.customVehicles}
          robotConfig={gameState.customRobot}
          autoFactoryOrder={gameState.autoFactoryOrder}
          robotTasks={gameState.robotTasks ?? {}}
          onSaveVehicle={(vehicle: CustomVehicleModel) => {
            setGameState((prev) => ({
              ...prev,
              customVehicles: [vehicle, ...prev.customVehicles].slice(0, 12),
            }));
            incrementActivity('vehicles');
          }}
          onUpdateFactoryOrder={(patch: Partial<AutoFactoryOrderState>) => {
            setGameState((prev) => ({
              ...prev,
              autoFactoryOrder: {
                ...prev.autoFactoryOrder,
                ...patch,
              },
            }));
          }}
          onCompleteFactoryVehicle={(vehicle: CustomVehicleModel) => {
            setGameState((prev) => ({
              ...prev,
              customVehicles: [vehicle, ...prev.customVehicles].slice(0, 12),
              autoFactoryOrder: {
                ...prev.autoFactoryOrder,
                stepIndex: 0,
                builtCount: (prev.autoFactoryOrder?.builtCount ?? 0) + 1,
              },
            }));
            incrementActivity('vehicles');
            rewardStars(5, 'vehicle_test');
          }}
          onUpdateRobot={(robot) => {
            setGameState((prev) => ({ ...prev, customRobot: robot }));
            setRobosaurState((prev) => ({
              ...prev,
              isRobotForm: robot.currentForm !== 'dino',
              transformerForm: robot.currentForm,
            }));
          }}
          onAssignRobotTask={(robotId, task) => {
            setGameState((prev) => ({
              ...prev,
              robotTasks: {
                ...(prev.robotTasks ?? {}),
                [robotId]: task,
              },
            }));
          }}
          onTriggerTransformForm={(form) => {
            setRobosaurState({
              isRobotForm: form !== 'dino',
              transformerForm: form,
              action: 'cheer',
            });
            setTimeout(() => setRobosaurState((p) => ({ ...p, action: 'idle' })), 1800);
          }}
          onRewardStar={rewardStars}
          onCompleteStepHint={(k) => completeCampaignStepByAction(k, worldId)}
          onClose={() => setActiveModal(null)}
        />
      )}

      {(activeModal === 'vet' || activeModal === 'insects') && (
        <VetAndInsectsModal
          lang={lang}
          isSafina={isSafina}
          initialTab={activeModal === 'insects' ? 'insects' : 'vet'}
          vetHealedIds={gameState.vetHealedIds ?? []}
          observedInsectIds={gameState.observedInsectIds ?? []}
          onMarkVetHealed={(petId) => {
            setGameState((prev) => ({
              ...prev,
              vetHealedIds: prev.vetHealedIds.includes(petId)
                ? prev.vetHealedIds
                : [...prev.vetHealedIds, petId],
            }));
          }}
          onMarkInsectObserved={(speciesId) => {
            setGameState((prev) => ({
              ...prev,
              observedInsectIds: prev.observedInsectIds.includes(speciesId)
                ? prev.observedInsectIds
                : [...prev.observedInsectIds, speciesId],
            }));
          }}
          onRewardStar={rewardStars}
          onCompleteStepHint={(k) => completeCampaignStepByAction(k, worldId)}
          onClose={() => setActiveModal(null)}
        />
      )}

      {(activeModal === 'avatar' || activeModal === 'magic_book' || activeModal === 'my_worlds') && (
        <AvatarAndMagicBookModal
          lang={lang}
          initialTab={activeModal}
          activeChild={activeProfileKey}
          cameraAndPhotoEnabled={gameState.settings.cameraAndPhotoEnabled}
          avatars={gameState.customAvatars}
          activeAvatarId={activeProfile.activeAvatarId}
          heroCustomization={gameState.heroCustomization}
          heroEmotion={heroEmotion}
          magicBook={gameState.magicBook}
          customWorlds={gameState.customWorlds}
          currentWorldId={worldId}
          onUpdateHeroCustomization={handleUpdateHeroCustomization}
          onSelectEmotion={(em) => triggerHeroEmotion(em, 5000)}
          onTriggerHeroAnim={(hero, action) => {
            viewportHandleRef.current?.triggerHeroAnimation(hero, action, 2200);
          }}
          onSaveAvatar={(avatar: CustomAvatarConfig, activate: boolean) => {
            setGameState((prev) => {
              const filtered = prev.customAvatars.filter((a) => a.id !== avatar.id);
              const nextAvatars = [avatar, ...filtered].slice(0, 10);
              const nextProfiles = activate
                ? {
                    ...prev.profiles,
                    [activeProfileKey]: {
                      ...prev.profiles[activeProfileKey],
                      activeAvatarId: avatar.id,
                    },
                  }
                : prev.profiles;
              return { ...prev, customAvatars: nextAvatars, profiles: nextProfiles };
            });
            showToast(lang === 'kz' ? `${avatar.name} сақталды!` : `Герой ${avatar.name} сохранён!`);
          }}
          onSelectActiveAvatar={(avatarId) => {
            setGameState((prev) => ({
              ...prev,
              profiles: {
                ...prev.profiles,
                [activeProfileKey]: {
                  ...prev.profiles[activeProfileKey],
                  activeAvatarId: avatarId,
                },
              },
            }));
          }}
          onCapture3DPhoto={handleCapture3DPhoto}
          onDeleteMagicBookEntry={(id) => {
            setGameState((prev) => ({
              ...prev,
              magicBook: prev.magicBook.filter((m) => m.id !== id),
            }));
          }}
          onCreateCustomWorld={(w: CustomUserWorld) => {
            setGameState((prev) => ({
              ...prev,
              customWorlds: [w, ...prev.customWorlds].slice(0, 10),
            }));
            setWorldId(w.baseWorldId);
            setWeather(w.weather);
            setTimeOfDay(w.timeOfDay);
            setSeason(w.season);
            showToast(w.name);
          }}
          onLoadCustomWorld={(w) => {
            setWorldId(w.baseWorldId);
            setWeather(w.weather);
            setTimeOfDay(w.timeOfDay);
            setSeason(w.season);
            setActiveModal(null);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {(activeModal === 'campaign' || activeModal === 'pause') && (
        <StoryCampaignAndPauseModal
          lang={lang}
          mode={activeModal}
          childKey={activeProfileKey}
          profile={activeProfile}
          campaign={activeCampaign}
          onSelectChapterWorld={(chapterId, w) => {
            setGameState((prev) => ({
              ...prev,
              campaign: {
                ...prev.campaign,
                [activeProfileKey]: {
                  ...prev.campaign[activeProfileKey],
                  activeChapterId: chapterId,
                },
              },
            }));
            setActiveModal(null);
            selectWorldAndOpenStudio(w);
          }}
          onTriggerWorldEvent={(eventId, w) => {
            setActiveModal(null);
            handleTriggerWorldEvent(eventId, w);
          }}
          onSaveAndExit={() => {
            const curHeroPos =
              viewportHandleRef.current?.getHeroPosition() ?? gameState.voxelWorld.heroPos;
            const nextState: LocalGameState = {
              ...gameState,
              hasSavedSession: true,
              voxelWorld: {
                ...gameState.voxelWorld,
                heroPos: curHeroPos,
                lastUpdatedAt: Date.now(),
              },
              campaign: {
                ...gameState.campaign,
                [activeProfileKey]: {
                  ...gameState.campaign[activeProfileKey],
                  pausedWorldId: worldId,
                  pausedPosition: { x: curHeroPos.x, z: curHeroPos.z },
                  lastPlayedAt: Date.now(),
                },
              },
            };
            const saveRes = saveLocalState(nextState);
            setGameState(nextState);
            setActiveModal(null);
            setShowAI(false);
            setIsMainMenu(true);
            if (!saveRes.ok) {
              showToast(saveRes.error ?? 'Ошибка сохранения');
            }
          }}
          onOpenWorlds={() => setActiveModal('worlds')}
          onOpenHeroCreator={() => setActiveModal('avatar')}
          onToggleMusic={() => {
            const playing = audioService.toggleWorldMusic();
            setMusicPlaying(playing);
          }}
          onToggleLanguage={() =>
            setGameState((prev) => ({
              ...prev,
              settings: {
                ...prev.settings,
                activeLanguage: lang === 'ru' ? 'kz' : 'ru',
              },
            }))
          }
          onOpenSettings={() => setShowSettingsModal(true)}
          onReturnMainCity={() => {
            setWorldId('family_city');
            setActiveModal(null);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'puzzles' && (
        <PuzzlesModal
          lang={lang}
          isSafina={isSafina}
          onRewardStar={rewardStars}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'learn' && (
        <LearningModal
          lang={lang}
          isSafina={isSafina}
          learnedWords={activeProfile.learnedWords}
          onLearnWord={handleLearnWord}
          onRewardStar={rewardStars}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'dino' && (
        <DinoEncyclopediaModal
          lang={lang}
          onRewardStar={rewardStars}
          onClose={() => setActiveModal(null)}
        />
      )}

      {(activeModal === 'creative' || activeModal === 'science') && (
        <CreativeAndScienceModal
          lang={lang}
          initialTab={activeModal === 'science' ? 'science' : 'music'}
          onSpawnDrawing3D={handleSpawnDrawing3D}
          onRewardStar={rewardStars}
          onClose={() => setActiveModal(null)}
        />
      )}

      <WorldRouteMapModal
        open={activeModal === 'route_map'}
        lang={lang}
        worldId={worldId}
        completedStageIndex={activeWorldStage}
        currentStageProgress={currentStageProgress}
        isSafinaMode={isSafina}
        onClose={() => setActiveModal(null)}
        onSpeakHint={(voiceText) => {
          audioService.speak(voiceText, lang, 0.92, isSafina ? 1.18 : 1.0, setIsSpeaking);
        }}
        onCompleteCurrentStage={() => {
          advanceWorldStage();
        }}
      />

      <WorldVictoryModal
        open={victoryInfo !== null}
        lang={lang}
        worldId={victoryInfo?.worldId ?? worldId}
        earnedStars={victoryInfo?.earnedStars ?? 22}
        hasNextWorld={Boolean(nextWorldCandidate)}
        nextWorldId={nextWorldCandidate}
        onNextLevel={() => {
          if (nextWorldCandidate) {
            audioService.playClick();
            selectWorldAndOpenStudio(nextWorldCandidate);
          }
          setVictoryInfo(null);
        }}
        onPlayAgain={() => {
          audioService.playMagicSparkle();
          setGameState((prev) => ({
            ...prev,
            worldLevelProgress: {
              ...prev.worldLevelProgress,
              [activeProfileKey]: {
                ...(prev.worldLevelProgress?.[activeProfileKey] ?? {}),
                [worldId]: 0,
              },
            },
            worldStageStepProgress: {
              ...(prev.worldStageStepProgress ?? { salim: {}, safina: {} }),
              [activeProfileKey]: {
                ...(prev.worldStageStepProgress?.[activeProfileKey] ?? {}),
                [worldId]: 0,
              },
            },
          }));
          setVictoryInfo(null);
          viewportHandleRef.current?.resetHeroPosition();
        }}
        onClose={() => setVictoryInfo(null)}
      />

      <AnimalSettlerModal
        isOpen={activeModal === 'animals_settler'}
        lang={lang}
        activeWorldId={worldId}
        settledAnimalsInWorld={settledAnimalsInWorld}
        onClose={() => setActiveModal(null)}
        onSpawnAnimal={handleSpawnSettledAnimal}
        onCareAnimal={handleCareSettledAnimal}
        onSpeakToAnimal={handleSpeakToSettledAnimal}
        onRemoveAnimal={handleRemoveSettledAnimal}
      />

      <MiniGamesArcadeModal
        isOpen={activeModal === 'arcade'}
        lang={lang}
        isSafina={isSafina}
        onRewardStars={rewardStars}
        onUnlockExplorerTool={handleUnlockExplorerTool}
        onReportMistake={(note) => setLastMistake(note)}
        onClose={() => setActiveModal(null)}
      />

      <VoxelInventoryModal
        isOpen={showVoxelInventory}
        initialTab={voxelInventoryTab}
        lang={lang}
        isSafina={isSafina}
        sandboxMode={sandboxMode}
        hotbar={voxelHotbar}
        selectedSlot={selectedHotbarSlot}
        collectedCounts={gameState.voxelWorld.collectedCounts ?? {}}
        unlockedHarvestTools={unlockedHarvestTools}
        activeHarvestTool={activeHarvestTool}
        activeWorldName={gameState.voxelWorld.activeWorldName}
        seed={gameState.voxelWorld.seed}
        editedCount={Object.keys(gameState.voxelWorld.deltas).length}
        savedSlots={gameState.voxelWorld.savedSlots ?? []}
        onSelectSlot={handleSelectHotbarSlot}
        onAssignVoxelToSlot={handleAssignVoxelToSlot}
        onCraftRecipe={handleCraftRecipe}
        onSelectHarvestTool={handleSelectHarvestTool}
        onChangeSandboxMode={handleChangeSandboxMode}
        onRenameActiveWorld={handleRenameActiveWorld}
        onSaveWorldSlot={handleSaveVoxelWorldSlot}
        onLoadWorldSlot={handleLoadVoxelWorldSlot}
        onDeleteWorldSlot={handleDeleteVoxelWorldSlot}
        onCreateNewWorld={handleCreateNewVoxelWorld}
        onClose={() => setShowVoxelInventory(false)}
      />

      <MissionTrackerModal
        open={activeModal === 'missions'}
        lang={lang}
        worldId={worldId}
        underwaterQuestIds={gameState.underwaterQuestIds ?? []}
        dinoQuestIds={gameState.dinoQuestIds ?? []}
        constructionStage={gameState.constructionStage ?? 0}
        completedVehicleMissionIds={gameState.completedVehicleMissionIds ?? []}
        activeVehicleChassis={drivingState.vehicleChassis}
        activeVehicleMissionId={activeVehicleMissionId}
        vehicleDriveMeters={vehicleDriveMeters}
        dinoCycleAuto={gameState.dinoCycleAuto ?? true}
        playerStars={activeProfile.stars}
        onTeleportToSpot={handleTeleportToSpot}
        onAdvanceConstruction={handleConstructionAdvance}
        onResetConstruction={handleConstructionReset}
        onSelectVehicleMission={(id) => setActiveVehicleMissionId(id)}
        onToggleDinoCycle={handleToggleDinoCycle}
        onClose={() => setActiveModal(null)}
      />

      {pendingMassDemolish && (
        <div className="fixed inset-0 z-45 flex items-center justify-center bg-slate-950/32 p-4">
          <div className="max-w-sm w-full rounded-3xl bg-[#FFFDF8]/92 p-6 text-center shadow-2xl border-4 border-rose-200 flex flex-col gap-3">
            <h3 className="text-lg font-black text-slate-900">
              {t(lang, 'confirmDemolishTitle')}
            </h3>
            <p className="text-sm font-bold text-slate-600">
              {t(lang, 'confirmDemolishDesc')}{' '}
              <span className="text-rose-600 font-black">
                {pendingMassDemolish.coords.length}
              </span>
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setPendingMassDemolish(null)}
                className="flex-1 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-sm cursor-pointer"
              >
                {t(lang, 'cancel')}
              </button>
              <button
                onClick={() => {
                  const coords = pendingMassDemolish.coords;
                  setPendingMassDemolish(null);
                  executeBreakCoords(coords);
                }}
                className="flex-1 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-sm border-b-2 border-rose-800 cursor-pointer"
              >
                {t(lang, 'deleteSelected')}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'parents' && (
        <ParentDashboardModal
          state={gameState}
          user={user}
          onUpdateState={setGameState}
          onSyncToCloud={async () => {
            const syncedAt = await syncStateToCloud(gameState);
            setGameState((prev) => ({ ...prev, lastSyncedAt: syncedAt }));
          }}
          onRestoreFromCloud={async () => {
            const restored = await restoreStateFromCloud(gameState);
            if (restored) {
              setGameState(restored);
              voxelEngineRef.current?.reset(restored.voxelWorld.seed, restored.voxelWorld.deltas);
              dirtyChunksRef.current.add('__RESET_ALL__');
              setVoxelRevision((r) => r + 1);
            }
          }}
          onDeleteAllData={() => {
            const fresh = clearLocalState();
            setGameState(fresh);
            voxelEngineRef.current?.reset(fresh.voxelWorld.seed, fresh.voxelWorld.deltas);
            dirtyChunksRef.current.add('__RESET_ALL__');
            setVoxelRevision((r) => r + 1);
          }}
          onResetSessionTimer={() => setSessionSeconds(0)}
          onClose={() => setActiveModal(null)}
        />
      )}

      <SettingsModal
        open={showSettingsModal}
        state={gameState}
        onUpdateState={setGameState}
        onImportState={(nextState) => {
          setGameState(nextState);
          voxelEngineRef.current?.reset(nextState.voxelWorld.seed, nextState.voxelWorld.deltas);
          dirtyChunksRef.current.add('__RESET_ALL__');
          setVoxelRevision((r) => r + 1);
        }}
        onClose={() => setShowSettingsModal(false)}
      />

      {activeHouseInteriorKey && (
        <HouseInteriorModal
          open={activeHouseInteriorKey !== null}
          lang={lang}
          houseKey={activeHouseInteriorKey}
          heroName={
            activeHouseInteriorKey === 'safina_house'
              ? gameState.profiles.safina.displayName
              : gameState.profiles.salim.displayName
          }
          config={gameState.houseInteriors[activeHouseInteriorKey]}
          magicBook={gameState.magicBook}
          onChangeConfig={(nextCfg: HouseInteriorConfig) => {
            setGameState((prev) => ({
              ...prev,
              houseInteriors: {
                ...prev.houseInteriors,
                [nextCfg.houseKey]: nextCfg,
              },
            }));
          }}
          onClose={() => setActiveHouseInteriorKey(null)}
        />
      )}

      {inspectorOpen && inspectedCandidate && (
        <ObjectInspectorModal
          item={inspectedCandidate}
          lang={lang}
          isCarried={carriedItem?.id === inspectedCandidate.id}
          onSpeak={(text) => audioService.speak(text, lang, 0.94, isSafina ? 1.15 : 1.02, setIsSpeaking)}
          onPickUp={(itemId) => {
            worldInteractionController.pickUp(itemId);
          }}
          onDropCarried={() => {
            worldInteractionController.dropCarried();
          }}
          onStartMove={(item) => {
            audioService.playClick();
            setMovingInspectItem(item);
            setInspectorOpen(false);
          }}
          onRemove={(itemId) => {
            worldInteractionController.removeItem(itemId);
          }}
          onClose={() => setInspectorOpen(false)}
        />
      )}

      {/* Session Time Limit Friendly Rest Screen */}
      {sessionExpired && activeModal !== 'parents' && (
        <div className="fixed inset-0 z-35 flex items-center justify-center bg-slate-950/36 p-6">
          <div className="max-w-md w-full rounded-3xl bg-[#FFFDF8]/92 p-7 text-center shadow-2xl border-2 border-amber-200 flex flex-col gap-4">
            <h2 className="text-2xl font-extrabold text-slate-900">
              {t(lang, 'sessionPauseTitle')}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t(lang, 'sessionPauseDesc')}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setIsMainMenu(true)}
                className="flex-1 py-3 rounded-2xl bg-sky-600 text-white font-extrabold text-sm cursor-pointer"
              >
                {t(lang, 'homeMenu')}
              </button>
              <button
                onClick={() => setActiveModal('parents')}
                className="flex-1 py-3 rounded-2xl bg-slate-900 text-white font-extrabold text-sm cursor-pointer"
              >
                {t(lang, 'forParents')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MagicWorldApp />
    </ErrorBoundary>
  );
}
