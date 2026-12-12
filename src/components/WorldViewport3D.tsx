import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BackpackToolId,
  BlockItem,
  BlockShape,
  BlockStampMode,
  CameraMode,
  CustomVehicleModel,
  GardenPlotState,
  GraphicsQuality,
  HeroAnimationAction,
  HeroCustomizationState,
  HeroKey,
  InspectableCategory,
  InspectableItem,
  LumiState,
  MagicSpawnedObject,
  PlacedBuilding,
  PlayMode,
  RobosaurState,
  SeasonType,
  SettledAnimal,
  TimeOfDay,
  VoxelPatternBlock,
  VoxelToolMode,
  VoxelTypeId,
  WeatherType,
  WorldId,
} from '../types/game';
import {
  CONSTRUCTION_CARGO_CRATES,
  CONSTRUCTION_CRANE_ORIGIN,
  FISHING_SPOTS,
  POLICE_STATION_DROP_POS,
} from '../data/gardenAndFishing';
import {
  createFishingBobberMesh,
  syncGardenPlotVisual,
  updateCraneRigVisuals,
} from '../three/interactiveActivities';
import { getVoxelMeta, isVoxelSolid } from '../data/voxelCatalog';
import {
  CHUNK_HEIGHT,
  chunkKey,
  resolveVoxelHitCoordinates,
  VoxelWorldEngine,
  voxelWyToWorldMinY,
  worldToChunkCoord,
  worldYToVoxelWy,
} from '../three/voxelEngine';
import {
  applyPastePattern,
  computeBoxCoords,
  computeLineCoords,
  computeStairsCoords,
  computeStampCoords,
  computeWallCoords,
} from '../three/voxelTools';
import { createVoxelOpaqueMaterial, createVoxelTranslucentMaterial } from '../three/voxelAtlas';
import { ChunkMeshPair, createChunkMeshPair, disposeChunkMeshPair } from '../three/voxelMeshBuilder';
import {
  CartoonEmotion,
  updateAnimalAnimation,
  updateFriendBubbleSprite,
  updateVillagerAnimation,
} from '../three/characterFactory';
import {
  applySafinaCustomization,
  applySalimCustomization,
  createSafinaHeroRig,
  createSalimHeroRig,
  SafinaHeroRig,
  SalimHeroRig,
  updateSafinaHeroAnimation,
  updateSalimHeroAnimation,
} from '../three/heroCharacters';
import { WorldFriendSpec } from '../data/friendRequests';
import {
  clearShaderUniformRefs,
  triggerWaterRipple,
  updateShaderUniforms,
} from '../three/materials';
import { createContactShadowTexture } from '../three/proceduralTextures';
import { groundHeightAt } from '../three/terrain';
import { buildWorldEnvironment, WorldAnimationRefs } from '../three/worldBuilder';
import { updateRobotAnimation } from '../three/robotsAndInsectsBuilder';
import { updateVehicleSubAnimations } from '../three/vehiclesBuilder';
import { audioService } from '../services/audioService';

const _targetPos = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _dragIntersect = new THREE.Vector3();
const _dummy = new THREE.Object3D();

const _normalWorld = new THREE.Vector3();
const _normalMat = new THREE.Matrix3();
const _hookWorldPos = new THREE.Vector3();

export interface NearbyFriendInfo {
  friendId: string;
  spec?: WorldFriendSpec;
  ruName: string;
  kzName: string;
  entityType: 'villager' | 'animal' | 'settled_animal';
  source?: 'proximity' | 'click';
}

export interface WorldViewportHandle {
  captureSnapshot: () => string | null;
  jumpHero: () => void;
  resetHeroPosition: () => void;
  teleportHeroTo: (x: number, y: number, z: number) => void;
  getHeroPosition: () => { x: number; y: number; z: number };
  zoomCamera: (delta: number) => void;
  returnCameraToHero: () => void;
  triggerContextAction: () => void;
  placeBlockAtHeroFront: () => void;
  breakBlockAtHeroFront: () => void;
  activateBackpackEffect: (toolId: BackpackToolId) => void;
  triggerFriendReaction: (friendId: string, kind: 'feed' | 'pet' | 'celebrate') => void;
  triggerHeroAnimation: (hero: HeroKey, action: HeroAnimationAction, durationMs?: number) => void;
  craneGrabOrDrop: () => void;
  craneExit: () => void;
  craneNudge: (dSlew: number, dTrolley: number, dDrop: number) => void;
  togglePoliceSiren: () => void;
  castOrReelFishing: () => void;
  refreshGardenPlotVisual: (plot: GardenPlotState) => void;
  feedNearestAnimal: () => boolean;
  pickUpWorldObject: (objectId: string) => boolean;
  dropCarriedObject: () => void;
  moveWorldObject: (objectId: string, pos: [number, number, number]) => boolean;
  removeWorldObject: (objectId: string) => boolean;
}

interface BounceTarget {
  obj: THREE.Object3D;
  baseScale: THREE.Vector3;
  age: number;
}

interface FallingFruit {
  mesh: THREE.Mesh;
  vy: number;
  groundY: number;
  age: number;
}

interface WorldViewport3DProps {
  viewportRef?: React.Ref<WorldViewportHandle>;
  isMainMenu: boolean;
  playMode: PlayMode;
  worldId: WorldId;
  cameraMode: CameraMode;
  weather: WeatherType;
  timeOfDay: TimeOfDay;
  season: SeasonType;
  celebrationBurst: number;
  graphicsQuality: GraphicsQuality;
  shadowsEnabled?: boolean;
  particlesEnabled?: boolean;
  cameraSensitivity?: number;
  robosaurState: RobosaurState;
  lumiState: LumiState;
  heroCustomization?: HeroCustomizationState;
  salimAnimAction?: HeroAnimationAction;
  safinaAnimAction?: HeroAnimationAction;
  isSpeaking: boolean;
  heroEmotion?: CartoonEmotion;
  buildings: PlacedBuilding[];
  selectedBuildingId: string | null;
  blocks: BlockItem[];
  blueprintGhostBlocks?: Omit<BlockItem, 'id'>[];
  settledAnimals?: SettledAnimal[];
  gardenPlots?: GardenPlotState[];
  policePatrolCompletedIds?: string[];
  craneDeliveredCrateIds?: string[];
  equippedToolId?: BackpackToolId | null;
  voxelEngine: VoxelWorldEngine;
  voxelRevision: number;
  dirtyChunksRef: React.MutableRefObject<Set<string>>;
  voxelToolMode: VoxelToolMode;
  voxelStampMode?: BlockStampMode;
  stampRotationOffset?: number;
  pendingAnchor?: { x: number; y: number; z: number } | null;
  copyPattern?: VoxelPatternBlock[];
  initialHeroPos?: { x: number; y: number; z: number };
  activeVoxelId: VoxelTypeId;
  isFlying: boolean;
  onToggleFlying: (next?: boolean) => void;
  verticalFlyInputRef: React.MutableRefObject<number>;
  customVehicles: CustomVehicleModel[];
  magicSpawnedObjects: MagicSpawnedObject[];
  autoFactoryOrder?: { step: number; paintColorHex: string };
  activeWorldStage?: number;
  completedFriendIds?: string[];
  moveVectorRef: React.MutableRefObject<{ x: number; z: number }>;
  onSelectBuilding: (buildingId: string | null) => void;
  onMoveBuilding: (buildingId: string, x: number, z: number) => void;
  onPlaceVoxelAt: (x: number, y: number, z: number) => void;
  onBreakVoxelAt: (x: number, y: number, z: number) => void;
  onPickVoxelId: (voxelId: VoxelTypeId) => void;
  onRotateKey?: () => void;
  onHotbarWheelDelta?: (delta: 1 | -1) => void;
  onGhostPreviewCountChange?: (count: number) => void;
  onNearbyFriendChange?: (friend: NearbyFriendInfo | null) => void;
  onCheckpointReached?: (checkpointId: string) => void;
  onCraneStateChange?: (state: { active: boolean; heldCrateId: string | null }) => void;
  onCraneCrateDelivered?: (crateId: string) => void;
  onPoliceStateChange?: (state: { active: boolean; sirenOn: boolean; carryingItemId: string | null }) => void;
  onPatrolItemDelivered?: (itemId: string) => void;
  onFishingStateChange?: (state: { phase: 'idle' | 'waiting' | 'bite'; nearWater: boolean }) => void;
  onFishCaught?: () => void;
  onVoxelToolClick?: (payload: {
    breakCoord: { x: number; y: number; z: number };
    placeCoord: { x: number; y: number; z: number };
    hitVoxelId: VoxelTypeId;
    heroYaw: number;
    heroCoord: { x: number; y: number; z: number };
    isRightClick: boolean;
  }) => void;
  onInteractEntity: (payload: {
    type: string;
    ruName?: string;
    kzName?: string;
    id?: string;
    stageIndex?: number;
    robotRole?: string;
    insectSpecies?: string;
    stationStep?: number;
    vehicleKind?: string;
  }) => void;
  dinoCycleAuto?: boolean;
  underwaterQuestIds?: string[];
  dinoQuestIds?: string[];
  constructionStage?: number;
  completedVehicleMissionIds?: string[];
  onDeepQuestComplete?: (world: 'underwater' | 'dino_valley', questId: string) => void;
  onConstructionAdvance?: () => void;
  onVehicleDriveTick?: (chassis: string, distMeters: number) => void;
  onDrivingStateChange?: (state: { active: boolean; vehicleChassis?: string }) => void;
  hasModalOpen?: boolean;
  removedObjectIds?: string[];
  movingInspectItem?: InspectableItem | null;
  carriedItem?: InspectableItem | null;
  onInspectCandidate?: (item: InspectableItem | null, openModal?: boolean) => void;
  onCompleteWorldMove?: (itemId: string, pos: [number, number, number]) => void;
  onCancelWorldMove?: () => void;
}

export const WorldViewport3D: React.FC<WorldViewport3DProps> = ({
  viewportRef,
  isMainMenu,
  playMode,
  worldId,
  cameraMode,
  weather,
  timeOfDay,
  season,
  celebrationBurst,
  graphicsQuality,
  shadowsEnabled = true,
  particlesEnabled = true,
  cameraSensitivity = 1.0,
  robosaurState,
  lumiState,
  heroCustomization,
  salimAnimAction = 'idle',
  safinaAnimAction = 'idle',
  isSpeaking,
  heroEmotion = 'happy',
  buildings,
  selectedBuildingId,
  blocks,
  blueprintGhostBlocks = [],
  settledAnimals = [],
  gardenPlots = [],
  policePatrolCompletedIds = [],
  craneDeliveredCrateIds = [],
  equippedToolId = null,
  voxelEngine,
  voxelRevision,
  dirtyChunksRef,
  voxelToolMode,
  voxelStampMode = '1x1',
  stampRotationOffset = 0,
  pendingAnchor = null,
  copyPattern = [],
  initialHeroPos,
  activeVoxelId,
  isFlying,
  onToggleFlying,
  verticalFlyInputRef,
  customVehicles,
  magicSpawnedObjects,
  autoFactoryOrder,
  activeWorldStage = 0,
  completedFriendIds = [],
  moveVectorRef,
  onSelectBuilding,
  onMoveBuilding,
  onPlaceVoxelAt,
  onBreakVoxelAt,
  onPickVoxelId,
  onRotateKey,
  onHotbarWheelDelta,
  onGhostPreviewCountChange,
  onNearbyFriendChange,
  onCheckpointReached,
  onCraneStateChange,
  onCraneCrateDelivered,
  onPoliceStateChange,
  onPatrolItemDelivered,
  onFishingStateChange,
  onFishCaught,
  onVoxelToolClick,
  onInteractEntity,
  dinoCycleAuto = true,
  underwaterQuestIds = [],
  dinoQuestIds = [],
  constructionStage = 0,
  completedVehicleMissionIds = [],
  onDeepQuestComplete,
  onConstructionAdvance,
  onVehicleDriveTick,
  onDrivingStateChange,
  hasModalOpen = false,
  removedObjectIds = [],
  movingInspectItem = null,
  carriedItem = null,
  onInspectCandidate,
  onCompleteWorldMove,
  onCancelWorldMove,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);

  const propsRef = useRef({
    isMainMenu,
    playMode,
    worldId,
    cameraMode,
    weather,
    timeOfDay,
    season,
    celebrationBurst,
    graphicsQuality,
    shadowsEnabled,
    particlesEnabled,
    cameraSensitivity,
    robosaurState,
    lumiState,
    heroCustomization,
    salimAnimAction,
    safinaAnimAction,
    isSpeaking,
    heroEmotion,
    activeWorldStage,
    completedFriendIds,
    gardenPlots,
    policePatrolCompletedIds,
    craneDeliveredCrateIds,
    equippedToolId,
    voxelEngine,
    voxelToolMode,
    voxelStampMode,
    stampRotationOffset,
    pendingAnchor,
    copyPattern,
    initialHeroPos,
    activeVoxelId,
    isFlying,
    onToggleFlying,
    onSelectBuilding,
    onMoveBuilding,
    onPlaceVoxelAt,
    onBreakVoxelAt,
    onPickVoxelId,
    onRotateKey,
    onHotbarWheelDelta,
    onGhostPreviewCountChange,
    onNearbyFriendChange,
    onCheckpointReached,
    onCraneStateChange,
    onCraneCrateDelivered,
    onPoliceStateChange,
    onPatrolItemDelivered,
    onFishingStateChange,
    onFishCaught,
    onVoxelToolClick,
    onInteractEntity,
    dinoCycleAuto,
    underwaterQuestIds,
    dinoQuestIds,
    constructionStage,
    completedVehicleMissionIds,
    onDeepQuestComplete,
    onConstructionAdvance,
    onVehicleDriveTick,
    onDrivingStateChange,
    hasModalOpen,
    removedObjectIds,
    movingInspectItem,
    carriedItem,
    onInspectCandidate,
    onCompleteWorldMove,
    onCancelWorldMove,
  });
  propsRef.current = {
    isMainMenu,
    playMode,
    worldId,
    cameraMode,
    weather,
    timeOfDay,
    season,
    celebrationBurst,
    graphicsQuality,
    shadowsEnabled,
    particlesEnabled,
    cameraSensitivity,
    robosaurState,
    lumiState,
    heroCustomization,
    salimAnimAction,
    safinaAnimAction,
    isSpeaking,
    heroEmotion,
    activeWorldStage,
    completedFriendIds,
    gardenPlots,
    policePatrolCompletedIds,
    craneDeliveredCrateIds,
    equippedToolId,
    voxelEngine,
    voxelToolMode,
    voxelStampMode,
    stampRotationOffset,
    pendingAnchor,
    copyPattern,
    initialHeroPos,
    activeVoxelId,
    isFlying,
    onToggleFlying,
    onSelectBuilding,
    onMoveBuilding,
    onPlaceVoxelAt,
    onBreakVoxelAt,
    onPickVoxelId,
    onRotateKey,
    onHotbarWheelDelta,
    onGhostPreviewCountChange,
    onNearbyFriendChange,
    onCheckpointReached,
    onCraneStateChange,
    onCraneCrateDelivered,
    onPoliceStateChange,
    onPatrolItemDelivered,
    onFishingStateChange,
    onFishCaught,
    onVoxelToolClick,
    onInteractEntity,
    dinoCycleAuto,
    underwaterQuestIds,
    dinoQuestIds,
    constructionStage,
    completedVehicleMissionIds,
    onDeepQuestComplete,
    onConstructionAdvance,
    onVehicleDriveTick,
    onDrivingStateChange,
    hasModalOpen,
    removedObjectIds,
    movingInspectItem,
    carriedItem,
    onInspectCandidate,
    onCompleteWorldMove,
    onCancelWorldMove,
  };

  const sceneRef = useRef<THREE.Scene | null>(null);
  const worldGroupRef = useRef<THREE.Group | null>(null);
  const animRefsRef = useRef<WorldAnimationRefs | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const shadowTexRef = useRef<THREE.Texture | null>(null);
  const isSoftwareGlRef = useRef<boolean>(false);
  const salimRigRef = useRef<SalimHeroRig | null>(null);
  const safinaRigRef = useRef<SafinaHeroRig | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const clickTargetRef = useRef<THREE.Vector3 | null>(null);
  const cameraTransitionRef = useRef<boolean>(false);
  const collectedBonusIdsRef = useRef<Set<string>>(new Set());
  const activeBouncesRef = useRef<BounceTarget[]>([]);
  const fallingFruitsRef = useRef<FallingFruit[]>([]);
  const openedChestsRef = useRef<THREE.Object3D[]>([]);
  const bloomedFlowersRef = useRef<THREE.Mesh[][]>([]);
  const localSparkleUntilRef = useRef<number>(0);
  const heroTransientAnimRef = useRef<{
    salim: { action: HeroAnimationAction; until: number };
    safina: { action: HeroAnimationAction; until: number };
  }>({
    salim: { action: 'idle', until: 0 },
    safina: { action: 'idle', until: 0 },
  });

  const getControlledHeroKey = (): HeroKey => {
    const hc = propsRef.current.heroCustomization;
    const mode = propsRef.current.playMode;
    const preferred = hc?.activeControlledHero ?? (mode === 'safina' ? 'safina' : 'salim');
    if (hc) {
      if (preferred === 'safina' && !hc.showSafina && hc.showSalim) return 'salim';
      if (preferred === 'salim' && !hc.showSalim && hc.showSafina) return 'safina';
    }
    return preferred;
  };

  const getControlledRoot = (): THREE.Group | undefined => {
    return getControlledHeroKey() === 'safina'
      ? safinaRigRef.current?.root
      : salimRigRef.current?.root;
  };

  const triggerTransientAnim = (hero: HeroKey, action: HeroAnimationAction, durationMs = 950) => {
    heroTransientAnimRef.current[hero] = {
      action,
      until: Date.now() + durationMs,
    };
  };

  // Jump physics (anticipation crouch -> air stretch -> landing squash) & driving/activities state
  const jumpPhysicsRef = useRef({
    y: 0,
    vy: 0,
    phase: 'idle' as 'idle' | 'crouch' | 'air',
    crouchTimer: 0,
    squashY: 1,
    dustAccum: 0,
  });
  const isDrivingRef = useRef(false);
  const activeDrivenRef = useRef<THREE.Object3D | null>(null);
  const excitedUntilRef = useRef(0);
  const actionTriggerFnRef = useRef<(() => void) | null>(null);
  const spawnDustFnRef = useRef<((x: number, y: number, z: number, count?: number, spread?: number) => void) | null>(null);
  const spawnJoyBurstFnRef = useRef<((x: number, y: number, z: number, count?: number) => void) | null>(null);
  const ghostInstancedRef = useRef<THREE.InstancedMesh | null>(null);
  const lastGhostCountRef = useRef<number>(0);
  const anchorMarkerRef = useRef<THREE.Mesh | null>(null);
  const voxelOutlineRef = useRef<THREE.LineSegments | null>(null);
  const lanternLightRef = useRef<THREE.PointLight | null>(null);
  const compassPointerRef = useRef<THREE.Mesh | null>(null);
  const voxelGroupRef = useRef<THREE.Group | null>(null);
  const loadedChunksRef = useRef<Map<string, ChunkMeshPair>>(new Map());
  const syncChunksFnRef = useRef<((cxPos: number, czPos: number, dirtyKeys?: Set<string>) => void) | null>(null);
  const fpLookRef = useRef({ yaw: 0, pitch: -0.12 });
  const freeCamPosRef = useRef(new THREE.Vector3(0, 8, 12));
  const freeCamLookRef = useRef({ yaw: 0, pitch: -0.35 });
  const appliedInitialPosWorldRef = useRef<string | null>(null);
  const prevHeroPosRef = useRef(new THREE.Vector3(0, 0, 2.5));
  const lastSpaceTapRef = useRef(0);
  const lastNearbyFriendIdRef = useRef<string | null>(null);
  const lastProximityCheckRef = useRef(0);
  const deepHotspotsRef = useRef<THREE.Object3D[]>([]);
  const dinoCycleRef = useRef(0.22);
  const driveDistAccumRef = useRef(0);
  const lastUnderwaterAudioRef = useRef(0);
  const lastDinoAudioRef = useRef(0);
  const lastFootstepAudioRef = useRef(0);
  const hoverOutlineRef = useRef<THREE.Mesh | null>(null);
  const moveGhostMarkerRef = useRef<THREE.Mesh | null>(null);
  const carriedObjectKeyRef = useRef<string | null>(null);
  const carryPropGroupRef = useRef<THREE.Group | null>(null);
  const clearInputsFnRef = useRef<(() => void) | null>(null);

  const findWorldObjectByKey = (objectId: string): THREE.Object3D | null => {
    const wg = worldGroupRef.current;
    if (!wg) return null;
    let found: THREE.Object3D | null = null;
    wg.traverse((ch) => {
      if (found) return;
      if (
        ch.userData.interactionKey === objectId ||
        ch.userData.buildingId === objectId ||
        ch.userData.settledAnimalId === objectId ||
        ch.userData.magicSpawnId === objectId
      ) {
        found = ch;
      }
    });
    return found;
  };

  const buildInspectableFromObject = (
    obj: THREE.Object3D,
    wId: WorldId,
  ): InspectableItem | null => {
    const kind = obj.userData.interactiveType as string | undefined;
    if (!kind || kind === 'ground' || kind === 'water') return null;
    const key =
      (obj.userData.interactionKey as string | undefined) ??
      (obj.userData.buildingId ? `bld:${obj.userData.buildingId}` : `${kind}_${obj.id}`);
    const animalKind = obj.userData.animalKind as string | undefined;
    const isDino =
      Boolean(obj.userData.isDinosaur) ||
      animalKind === 'dino' ||
      animalKind === 'trex' ||
      animalKind === 'triceratops' ||
      animalKind === 'brachiosaurus' ||
      animalKind === 'stegosaurus' ||
      animalKind === 'velociraptor' ||
      animalKind === 'ankylosaurus' ||
      animalKind === 'pteranodon';

    let category: InspectableCategory = 'prop';
    if (kind === 'salim' || kind === 'safina' || kind === 'villager' || kind === 'custom_avatar') {
      category = 'character';
    } else if (isDino) {
      category = 'dinosaur';
    } else if (kind === 'animal' || kind === 'settled_animal' || kind === 'insect') {
      category = 'animal';
    } else if (kind === 'vehicle' || kind === 'rocket') {
      category = 'vehicle';
    } else if (kind === 'block') {
      category = 'block';
    }

    const ruDefault =
      kind === 'salim'
        ? 'Салим'
        : kind === 'safina'
          ? 'Сафина'
          : kind === 'building'
            ? 'Постройка города'
            : kind === 'vehicle'
              ? 'Волшебный транспорт'
              : kind === 'robot'
                ? 'Робот-помощник'
                : 'Объект мира';
    const kzDefault =
      kind === 'salim'
        ? 'Салим'
        : kind === 'safina'
          ? 'Сафина'
          : kind === 'building'
            ? 'Қала ғимараты'
            : kind === 'vehicle'
              ? 'Сиқырлы көлік'
              : kind === 'robot'
                ? 'Көмекші робот'
                : 'Әлем нысаны';

    const nameRu = String(obj.userData.ruName || ruDefault);
    const nameKz = String(obj.userData.kzName || kzDefault);

    const descRu =
      category === 'character'
        ? 'Дружелюбный герой Волшебного Мира. Всегда готов помочь, поиграть и подсказать!'
        : category === 'dinosaur'
          ? 'Доисторический обитатель долины с фактурной чешуйчатой кожей. Следит взглядом за героем!'
          : category === 'animal'
            ? 'Живой питомец или лесной/морской друг. Любит заботу, ласку и угощения!'
            : category === 'vehicle'
              ? 'Интерактивная техника или транспорт: можно осмотреть, посигналить и прокатиться!'
              : kind === 'building'
                ? 'Здание из города: его можно переставить на другое место или убрать.'
                : 'Волшебный объект локации: можно взять в руки, переставить или убрать.';
    const descKz =
      category === 'character'
        ? 'Сиқырлы әлемнің мейірімді кейіпкері. Ойнауға және көмектесуге әрдайым дайын!'
        : category === 'dinosaur'
          ? 'Тарихқа дейінгі алқап тұрғыны. Батырға қарап басын бұрады!'
          : category === 'animal'
            ? 'Тірі дос және жануар. Сипалағанды және дәмді тағамды жақсы көреді!'
            : category === 'vehicle'
              ? 'Интерактивті көлік: тексеруге, дыбыс беруге және жүргізуге болады!'
              : kind === 'building'
                ? 'Қала ғимараты: басқа жерге жылжытуға немесе алып тастауға болады.'
                : 'Локация нысаны: қолға алуға, жылжытуға немесе алып тастауға болады.';

    const smallAnimal =
      animalKind === 'cat' ||
      animalKind === 'puppy' ||
      animalKind === 'rabbit' ||
      animalKind === 'bird' ||
      animalKind === 'fish' ||
      animalKind === 'hedgehog' ||
      animalKind === 'squirrel' ||
      kind === 'insect';

    const canPickUp =
      kind === 'magic_spawn' ||
      kind === 'settled_animal' ||
      kind === 'dino_egg' ||
      kind === 'patrol_item' ||
      kind === 'crane_crate' ||
      kind === 'flower' ||
      kind === 'bloom_flower' ||
      kind === 'treasure' ||
      kind === 'treasure_chest' ||
      kind === 'block' ||
      smallAnimal;

    const canMove = kind !== 'salim' && kind !== 'safina' && kind !== 'planet';
    const canRemove =
      kind !== 'salim' &&
      kind !== 'safina' &&
      kind !== 'construction_crane' &&
      kind !== 'police_station' &&
      kind !== 'planet';

    const sourceKind: InspectableItem['sourceKind'] =
      kind === 'building'
        ? 'building'
        : kind === 'settled_animal'
          ? 'settled_animal'
          : kind === 'magic_spawn'
            ? 'magic_spawn'
            : kind === 'salim' || kind === 'safina'
              ? 'hero'
              : 'world_entity';

    const sourceId = String(
      obj.userData.buildingId ??
        obj.userData.settledAnimalId ??
        obj.userData.magicSpawnId ??
        key,
    );

    return {
      id: key,
      worldId: wId,
      category,
      nameRu,
      nameKz,
      descRu,
      descKz,
      statusRu: canPickUp
        ? 'Готов к действию: можно взять, перенести или убрать'
        : canMove
          ? 'Можно осмотреть, перенести или убрать со сцены'
          : 'Активный персонаж сцены',
      statusKz: canPickUp
        ? 'Әрекетке дайын: алуға, жылжытуға немесе өшіруге болады'
        : canMove
          ? 'Тексеруге, жылжытуға немесе алып тастауға болады'
          : 'Сахнаның белсенді кейіпкері',
      stats: [
        {
          labelRu: 'Координаты',
          labelKz: 'Координаталар',
          value: `X ${obj.position.x.toFixed(1)} · Z ${obj.position.z.toFixed(1)}`,
        },
        {
          labelRu: 'Тип',
          labelKz: 'Түрі',
          value: animalKind ? animalKind.toUpperCase() : kind.replace(/_/g, ' '),
        },
      ],
      canPickUp,
      canMove,
      canRemove,
      position: [
        Number(obj.position.x.toFixed(2)),
        Number(obj.position.y.toFixed(2)),
        Number(obj.position.z.toFixed(2)),
      ],
      sourceKind,
      sourceId,
    };
  };

  // Crane, Police Patrol, and Fishing interactive state refs
  const craneStateRef = useRef({
    active: false,
    slewAngle: 0.4,
    trolleyRadius: 4.5,
    hookDrop: 3.2,
    heldCrateId: null as string | null,
  });
  const policeStateRef = useRef({
    active: false,
    sirenOn: false,
    carryingItemId: null as string | null,
  });
  const fishingBobberRef = useRef<THREE.Group | null>(null);
  const fishingStateRef = useRef<{
    phase: 'idle' | 'waiting' | 'bite';
    nearWater: boolean;
    biteTimerId: number | null;
    missTimerId: number | null;
  }>({
    phase: 'idle',
    nearWater: false,
    biteTimerId: null,
    missTimerId: null,
  });

  const performJump = () => {
    if (isDrivingRef.current) {
      isDrivingRef.current = false;
      activeDrivenRef.current = null;
      propsRef.current.onDrivingStateChange?.({ active: false });
      propsRef.current.onInteractEntity({
        type: 'drive_exit',
        ruName: 'Вышел из транспорта',
        kzName: 'Көліктен түсті',
      });
      return;
    }
    if (propsRef.current.isFlying) {
      return;
    }
    const jp = jumpPhysicsRef.current;
    if (jp.y <= 0.05 && jp.phase === 'idle') {
      jp.phase = 'crouch';
      jp.crouchTimer = 0.065;
      jp.squashY = 0.82;
      localSparkleUntilRef.current = Math.max(localSparkleUntilRef.current, Date.now() + 750);
    }
  };

  useImperativeHandle(viewportRef, () => ({
    captureSnapshot: () => {
      const renderer = rendererRef.current;
      const scene = sceneRef.current;
      const camera = cameraRef.current;
      if (!renderer || !scene || !camera) return null;
      renderer.render(scene, camera);
      try {
        return renderer.domElement.toDataURL('image/png');
      } catch {
        return null;
      }
    },
    jumpHero: performJump,
    resetHeroPosition: () => {
      const salim = salimRigRef.current;
      const safina = safinaRigRef.current;
      const wId = propsRef.current.worldId;
      const isVoxel = wId === 'block_workshop';
      const hc = propsRef.current.heroCustomization;
      const bothVisible = (hc?.showSalim ?? true) && (hc?.showSafina ?? true) &&
        (propsRef.current.playMode === 'together' || hc !== undefined);
      isDrivingRef.current = false;
      activeDrivenRef.current = null;
      clickTargetRef.current = null;
      jumpPhysicsRef.current = { y: 0, vy: 0, phase: 'idle', crouchTimer: 0, squashY: 1, dustAccum: 0 };
      if (salim && safina) {
        if (bothVisible) {
          const sy = isVoxel ? propsRef.current.voxelEngine.getSupportSurfaceY(1.0, 2.5, 48) : groundHeightAt(1.0, 2.5, wId);
          const sfY = isVoxel ? propsRef.current.voxelEngine.getSupportSurfaceY(-1.0, 2.5, 48) : groundHeightAt(-1.0, 2.5, wId);
          safina.root.position.set(-1.0, sfY, 2.5);
          salim.root.position.set(1.0, sy, 2.5);
        } else {
          const y0 = isVoxel ? propsRef.current.voxelEngine.getSupportSurfaceY(0, 2.5, 48) : groundHeightAt(0, 2.5, wId);
          salim.root.position.set(0, y0, 2.5);
          safina.root.position.set(0, y0, 2.5);
        }
        salim.root.rotation.set(0, 0, 0);
        safina.root.rotation.set(0, 0, 0);
        const activeR = getControlledRoot() ?? salim.root;
        prevHeroPosRef.current.copy(activeR.position);
        spawnJoyBurstFnRef.current?.(activeR.position.x, activeR.position.y + 1.1, activeR.position.z, 16);
      }
      cameraTransitionRef.current = true;
      window.setTimeout(() => {
        cameraTransitionRef.current = false;
      }, 900);
    },
    teleportHeroTo: (x: number, y: number, z: number) => {
      const salim = salimRigRef.current;
      const safina = safinaRigRef.current;
      isDrivingRef.current = false;
      activeDrivenRef.current = null;
      clickTargetRef.current = null;
      jumpPhysicsRef.current = { y: 0, vy: 0, phase: 'idle', crouchTimer: 0, squashY: 1, dustAccum: 0 };
      if (salim && safina) {
        const key = getControlledHeroKey();
        if (key === 'safina') {
          safina.root.position.set(x, y, z);
          salim.root.position.set(x + 1.4, y, z);
        } else {
          salim.root.position.set(x, y, z);
          safina.root.position.set(x - 1.4, y, z);
        }
        prevHeroPosRef.current.set(x, y, z);
        spawnJoyBurstFnRef.current?.(x, y + 1.2, z, 20);
      }
      cameraTransitionRef.current = true;
      window.setTimeout(() => {
        cameraTransitionRef.current = false;
      }, 750);
    },
    getHeroPosition: () => {
      const hero = getControlledRoot();
      if (!hero) return { x: 0, y: 0, z: 2.5 };
      return {
        x: Number(hero.position.x.toFixed(2)),
        y: Number(hero.position.y.toFixed(2)),
        z: Number(hero.position.z.toFixed(2)),
      };
    },
    zoomCamera: (delta: number) => {
      const camera = cameraRef.current;
      const controls = controlsRef.current;
      if (!camera) return;
      if (propsRef.current.cameraMode === 'free_fly') {
        camera.getWorldDirection(_camForward);
        freeCamPosRef.current.addScaledVector(_camForward, -delta * 2.2);
        freeCamPosRef.current.y = THREE.MathUtils.clamp(freeCamPosRef.current.y, -13, 50);
      } else if (controls) {
        _targetPos.copy(camera.position).sub(controls.target);
        const dist = _targetPos.length();
        const nextDist = THREE.MathUtils.clamp(dist + delta * 2.4, 4.5, 42);
        if (dist > 0.01) {
          _targetPos.multiplyScalar(nextDist / dist);
          camera.position.copy(controls.target).add(_targetPos);
        }
      }
    },
    returnCameraToHero: () => {
      const hero = getControlledRoot();
      const camera = cameraRef.current;
      const controls = controlsRef.current;
      if (!hero || !camera || !controls) return;
      controls.target.set(hero.position.x, hero.position.y + 1.15, hero.position.z);
      camera.position.set(hero.position.x, hero.position.y + 6.4, hero.position.z + 11.5);
      cameraTransitionRef.current = true;
      window.setTimeout(() => {
        cameraTransitionRef.current = false;
      }, 750);
    },
    triggerContextAction: () => {
      actionTriggerFnRef.current?.();
    },
    placeBlockAtHeroFront: () => {
      const key = getControlledHeroKey();
      const hero = getControlledRoot();
      if (!hero) return;
      const fx = hero.position.x + Math.sin(hero.rotation.y) * 1.6;
      const fz = hero.position.z + Math.cos(hero.rotation.y) * 1.6;
      const wx = Math.floor(fx);
      const wz = Math.floor(fz);
      const wy = Math.max(1, worldYToVoxelWy(hero.position.y + 0.1));
      propsRef.current.onPlaceVoxelAt(wx, wy, wz);
      triggerTransientAnim(key, key === 'safina' ? 'magic_staff' : 'hammer', 650);
      audioService.playBlockPlace();
      spawnJoyBurstFnRef.current?.(wx + 0.5, voxelWyToWorldMinY(wy) + 0.6, wz + 0.5, 10);
      localSparkleUntilRef.current = Date.now() + 650;
    },
    breakBlockAtHeroFront: () => {
      const key = getControlledHeroKey();
      const hero = getControlledRoot();
      if (!hero) return;
      const fx = hero.position.x + Math.sin(hero.rotation.y) * 1.6;
      const fz = hero.position.z + Math.cos(hero.rotation.y) * 1.6;
      const wx = Math.floor(fx);
      const wz = Math.floor(fz);
      const wyMid = Math.max(1, worldYToVoxelWy(hero.position.y + 0.5));
      const wyFloor = Math.max(1, worldYToVoxelWy(hero.position.y - 0.3));
      const targetWy = propsRef.current.voxelEngine.getVoxel(wx, wyMid, wz) !== 0 ? wyMid : wyFloor;
      propsRef.current.onBreakVoxelAt(wx, targetWy, wz);
      triggerTransientAnim(key, key === 'safina' ? 'magic_staff' : 'pickaxe', 650);
      audioService.playBlockBreak();
      spawnDustFnRef.current?.(wx + 0.5, voxelWyToWorldMinY(targetWy) + 0.6, wz + 0.5, 8, 1.0);
    },
    activateBackpackEffect: (toolId: BackpackToolId) => {
      localSparkleUntilRef.current = Date.now() + 1800;
      const key = getControlledHeroKey();
      const hero = getControlledRoot();
      if (hero) {
        spawnJoyBurstFnRef.current?.(hero.position.x, hero.position.y + 1.1, hero.position.z, 14);
      }
      if (toolId === 'jet_wings') {
        performJump();
      } else if (toolId === 'lumi_watering_can') {
        triggerTransientAnim('safina', 'plant', 1200);
        const wg = worldGroupRef.current;
        if (wg) {
          wg.traverse((child) => {
            if (child.userData.interactiveType === 'bloom_flower' && !child.userData.bloomed) {
              child.userData.bloomed = true;
              const petals = child.userData.petals as THREE.Mesh[] | undefined;
              if (petals) bloomedFlowersRef.current.push(petals);
            }
          });
        }
      } else if (toolId === 'golden_trowel') {
        triggerTransientAnim(key, key === 'safina' ? 'magic_staff' : 'hammer', 900);
      } else {
        triggerTransientAnim(key, 'joy', 900);
      }
    },
    triggerFriendReaction: (friendId: string, kind: 'feed' | 'pet' | 'celebrate') => {
      const key = getControlledHeroKey();
      triggerTransientAnim(key, kind === 'pet' ? 'pet' : 'joy', 1100);
      const refs = animRefsRef.current;
      if (!refs) return;
      const friend = refs.friends.find((f) => f.userData.friendId === friendId);
      if (!friend) return;
      friend.userData.excitedUntil = Date.now() + 2600;
      triggerBounce(friend);
      spawnJoyBurstFnRef.current?.(friend.position.x, friend.position.y + 1.55, friend.position.z, 20);
      localSparkleUntilRef.current = Math.max(localSparkleUntilRef.current, Date.now() + 1400);
      const bubble = friend.userData.bubbleSprite as THREE.Sprite | undefined;
      if (bubble) {
        updateFriendBubbleSprite(bubble, 'happy');
      }
    },
    triggerHeroAnimation: (hero: HeroKey, action: HeroAnimationAction, durationMs = 1500) => {
      triggerTransientAnim(hero, action, durationMs);
      if (action === 'magic_staff' || action === 'joy' || action === 'plant') {
        const rigRoot = hero === 'safina' ? safinaRigRef.current?.root : salimRigRef.current?.root;
        if (rigRoot) {
          spawnJoyBurstFnRef.current?.(rigRoot.position.x, rigRoot.position.y + 1.25, rigRoot.position.z, 18);
          localSparkleUntilRef.current = Math.max(localSparkleUntilRef.current, Date.now() + 1200);
        }
      }
    },
    craneGrabOrDrop: () => {
      const refs = animRefsRef.current;
      const cs = craneStateRef.current;
      if (!refs?.craneRig) return;
      refs.craneRig.hookGroup.getWorldPosition(_hookWorldPos);
      if (cs.heldCrateId) {
        const crateMeta = CONSTRUCTION_CARGO_CRATES.find((c) => c.id === cs.heldCrateId);
        const crateMesh = refs.craneCrates.find((m) => m.userData.crateId === cs.heldCrateId);
        if (crateMesh && crateMeta) {
          const distPad = Math.hypot(_hookWorldPos.x - crateMeta.padX, _hookWorldPos.z - crateMeta.padZ);
          if (distPad < 2.2) {
            crateMesh.position.set(crateMeta.padX, 0.08, crateMeta.padZ);
            crateMesh.userData.delivered = true;
            spawnJoyBurstFnRef.current?.(crateMeta.padX, 1.3, crateMeta.padZ, 24);
            audioService.playStarReward();
            propsRef.current.onCraneCrateDelivered?.(crateMeta.id);
          } else {
            crateMesh.position.set(_hookWorldPos.x, 0, _hookWorldPos.z);
            audioService.playBlockPlace();
          }
        }
        cs.heldCrateId = null;
        propsRef.current.onCraneStateChange?.({ active: cs.active, heldCrateId: null });
        return;
      }

      let bestCrate: THREE.Group | null = null;
      let bestDist = 2.4;
      refs.craneCrates.forEach((cm) => {
        if (cm.userData.delivered) return;
        const d = Math.hypot(_hookWorldPos.x - cm.position.x, _hookWorldPos.z - cm.position.z);
        if (d < bestDist && _hookWorldPos.y < 3.6) {
          bestDist = d;
          bestCrate = cm;
        }
      });
      if (bestCrate) {
        cs.heldCrateId = (bestCrate as THREE.Group).userData.crateId as string;
        audioService.playCraneWinch();
        propsRef.current.onCraneStateChange?.({ active: cs.active, heldCrateId: cs.heldCrateId });
      } else {
        audioService.playClick();
      }
    },
    craneExit: () => {
      craneStateRef.current.active = false;
      propsRef.current.onCraneStateChange?.({
        active: false,
        heldCrateId: craneStateRef.current.heldCrateId,
      });
    },
    craneNudge: (dSlew: number, dTrolley: number, dDrop: number) => {
      const cs = craneStateRef.current;
      cs.slewAngle += dSlew;
      cs.trolleyRadius = THREE.MathUtils.clamp(cs.trolleyRadius + dTrolley, 2.2, 8.0);
      cs.hookDrop = THREE.MathUtils.clamp(cs.hookDrop + dDrop, 0.8, 6.2);
      if (Math.abs(dSlew) + Math.abs(dTrolley) + Math.abs(dDrop) > 0) {
        audioService.playCraneWinch();
      }
    },
    togglePoliceSiren: () => {
      const ps = policeStateRef.current;
      ps.sirenOn = !ps.sirenOn;
      if (ps.sirenOn) audioService.playPoliceSiren();
      propsRef.current.onPoliceStateChange?.({ ...ps });
    },
    castOrReelFishing: () => {
      const fs = fishingStateRef.current;
      const bobber = fishingBobberRef.current;
      const hero = getControlledRoot() ?? salimRigRef.current?.root;
      if (!hero || !bobber) return;
      const wId = propsRef.current.worldId;
      const spot = FISHING_SPOTS.find(
        (s) => s.worldId === wId && Math.hypot(hero.position.x - s.x, hero.position.z - s.z) <= s.radius,
      );
      if (fs.phase === 'idle') {
        const tx = spot ? spot.bobberTargetX : hero.position.x + Math.sin(hero.rotation.y) * 2.2;
        const tz = spot ? spot.bobberTargetZ : hero.position.z + Math.cos(hero.rotation.y) * 2.2;
        const waterY = wId === 'family_city' ? 0.5 : wId === 'dino_valley' ? -0.14 : groundHeightAt(tx, tz, wId) + 0.14;
        bobber.position.set(tx, waterY, tz);
        bobber.visible = true;
        fs.phase = 'waiting';
        audioService.playFishingCast();
        triggerWaterRipple(tx, tz);
        triggerTransientAnim(getControlledHeroKey(), 'fish', 2400);
        propsRef.current.onFishingStateChange?.({ phase: 'waiting', nearWater: fs.nearWater });

        if (fs.biteTimerId) window.clearTimeout(fs.biteTimerId);
        if (fs.missTimerId) window.clearTimeout(fs.missTimerId);
        fs.biteTimerId = window.setTimeout(() => {
          if (fishingStateRef.current.phase !== 'waiting') return;
          fishingStateRef.current.phase = 'bite';
          audioService.playFishingBite();
          triggerWaterRipple(bobber.position.x, bobber.position.z);
          propsRef.current.onFishingStateChange?.({ phase: 'bite', nearWater: fishingStateRef.current.nearWater });
          fs.missTimerId = window.setTimeout(() => {
            if (fishingStateRef.current.phase === 'bite') {
              fishingStateRef.current.phase = 'idle';
              if (fishingBobberRef.current) fishingBobberRef.current.visible = false;
              propsRef.current.onFishingStateChange?.({ phase: 'idle', nearWater: fishingStateRef.current.nearWater });
            }
          }, 3200);
        }, 1450);
      } else if (fs.phase === 'bite') {
        if (fs.biteTimerId) window.clearTimeout(fs.biteTimerId);
        if (fs.missTimerId) window.clearTimeout(fs.missTimerId);
        fs.phase = 'idle';
        bobber.visible = false;
        audioService.playFishingCatch();
        spawnJoyBurstFnRef.current?.(hero.position.x, hero.position.y + 1.4, hero.position.z, 22);
        triggerTransientAnim(getControlledHeroKey(), 'joy', 1200);
        propsRef.current.onFishCaught?.();
        propsRef.current.onFishingStateChange?.({ phase: 'idle', nearWater: fs.nearWater });
      } else {
        if (fs.biteTimerId) window.clearTimeout(fs.biteTimerId);
        if (fs.missTimerId) window.clearTimeout(fs.missTimerId);
        fs.phase = 'idle';
        bobber.visible = false;
        propsRef.current.onFishingStateChange?.({ phase: 'idle', nearWater: fs.nearWater });
      }
    },
    refreshGardenPlotVisual: (plot: GardenPlotState) => {
      const gm = animRefsRef.current?.gardenMeshes.get(plot.id);
      if (gm) {
        syncGardenPlotVisual(gm, plot);
        triggerBounce(gm);
        spawnJoyBurstFnRef.current?.(gm.position.x, gm.position.y + 0.85, gm.position.z, 12);
      }
    },
    feedNearestAnimal: () => {
      const refs = animRefsRef.current;
      const hero = getControlledRoot();
      if (!refs || !hero) return false;
      let nearest: THREE.Group | null = null;
      let bestDist = 4.5;
      refs.animals.forEach((an) => {
        if (an.userData.animalKind === 'bird' || an.userData.animalKind === 'butterfly') return;
        const d = Math.hypot(hero.position.x - an.position.x, hero.position.z - an.position.z);
        if (d < bestDist) {
          bestDist = d;
          nearest = an;
        }
      });
      if (!nearest) return false;
      const target = nearest as THREE.Group;
      target.userData.eatingUntil = Date.now() + 2200;
      target.userData.excitedUntil = Date.now() + 2600;
      triggerBounce(target);
      triggerTransientAnim(getControlledHeroKey(), 'pet', 1000);
      spawnJoyBurstFnRef.current?.(target.position.x, target.position.y + 1.1, target.position.z, 16);
      audioService.playHappyPet();
      return true;
    },
    pickUpWorldObject: (objectId: string) => {
      const target = findWorldObjectByKey(objectId);
      const activeHero = getControlledRoot() ?? salimRigRef.current?.root;
      if (!activeHero) return false;
      carriedObjectKeyRef.current = objectId;
      if (target) {
        target.visible = false;
      }
      if (carryPropGroupRef.current) {
        carryPropGroupRef.current.visible = true;
        if (carryPropGroupRef.current.parent !== activeHero) {
          activeHero.add(carryPropGroupRef.current);
        }
      }
      triggerTransientAnim(getControlledHeroKey(), 'carry', 1400);
      audioService.playClick();
      spawnJoyBurstFnRef.current?.(activeHero.position.x, activeHero.position.y + 1.0, activeHero.position.z, 10);
      return true;
    },
    dropCarriedObject: () => {
      const hero = getControlledRoot() ?? salimRigRef.current?.root;
      const key = carriedObjectKeyRef.current;
      carriedObjectKeyRef.current = null;
      if (carryPropGroupRef.current) {
        carryPropGroupRef.current.visible = false;
      }
      if (!hero || !key) return;
      const dx = hero.position.x + Math.sin(hero.rotation.y) * 1.45;
      const dz = hero.position.z + Math.cos(hero.rotation.y) * 1.45;
      const dy = sampleTerrainWithBridge(dx, dz, propsRef.current.worldId, propsRef.current.activeWorldStage, hero.position.y);
      const target = findWorldObjectByKey(key);
      if (target) {
        target.visible = true;
        target.position.set(dx, dy, dz);
        target.userData.baseGroundY = dy;
        if (typeof target.userData.roamOriginX === 'number') target.userData.roamOriginX = dx;
        if (typeof target.userData.roamOriginZ === 'number') target.userData.roamOriginZ = dz;
        triggerBounce(target);
      }
      triggerTransientAnim(getControlledHeroKey(), 'place_block', 650);
      audioService.playBlockPlace();
      spawnJoyBurstFnRef.current?.(dx, dy + 0.8, dz, 12);
    },
    moveWorldObject: (objectId: string, pos: [number, number, number]) => {
      const target = findWorldObjectByKey(objectId);
      if (!target) return false;
      target.position.set(pos[0], pos[1], pos[2]);
      target.userData.baseGroundY = pos[1];
      if (typeof target.userData.roamOriginX === 'number') target.userData.roamOriginX = pos[0];
      if (typeof target.userData.roamOriginZ === 'number') target.userData.roamOriginZ = pos[2];
      triggerBounce(target);
      spawnJoyBurstFnRef.current?.(pos[0], pos[1] + 1.0, pos[2], 14);
      audioService.playBlockPlace();
      return true;
    },
    removeWorldObject: (objectId: string) => {
      const target = findWorldObjectByKey(objectId);
      if (!target) return false;
      target.visible = false;
      spawnDustFnRef.current?.(target.position.x, target.position.y + 0.5, target.position.z, 10, 1.2);
      audioService.playBlockBreak();
      return true;
    },
  }));

  useEffect(() => {
    if (hasModalOpen || isMainMenu) {
      clearInputsFnRef.current?.();
    }
  }, [hasModalOpen, isMainMenu]);

  useEffect(() => {
    const wg = worldGroupRef.current;
    if (!wg) return;
    const removedSet = new Set(removedObjectIds);
    wg.traverse((ch) => {
      const ik = ch.userData.interactionKey as string | undefined;
      if (!ik) return;
      if (removedSet.has(ik) || ik === carriedObjectKeyRef.current) {
        ch.visible = false;
      }
    });
  }, [removedObjectIds]);

  useEffect(() => {
    const prop = carryPropGroupRef.current;
    const activeHero = getControlledRoot();
    if (!prop) return;
    if (carriedItem && activeHero) {
      if (prop.parent !== activeHero) activeHero.add(prop);
      prop.visible = true;
    } else {
      prop.visible = false;
    }
  }, [carriedItem]);

  useEffect(() => {
    if (cameraMode === 'free_fly' && cameraRef.current) {
      freeCamPosRef.current.copy(cameraRef.current.position);
      cameraRef.current.getWorldDirection(_camForward);
      freeCamLookRef.current.yaw = Math.atan2(_camForward.x, _camForward.z);
      freeCamLookRef.current.pitch = THREE.MathUtils.clamp(
        Math.asin(THREE.MathUtils.clamp(_camForward.y, -0.95, 0.95)),
        -1.3,
        1.3,
      );
      cameraTransitionRef.current = false;
      return;
    }
    cameraTransitionRef.current = true;
    const tId = window.setTimeout(() => {
      cameraTransitionRef.current = false;
    }, 900);
    return () => window.clearTimeout(tId);
  }, [cameraMode, worldId]);

  useEffect(() => {
    if (celebrationBurst > 0) {
      localSparkleUntilRef.current = Date.now() + 2600;
      const hero = getControlledRoot();
      if (hero) {
        spawnJoyBurstFnRef.current?.(hero.position.x, hero.position.y + 1.4, hero.position.z, 26);
      }
    }
  }, [celebrationBurst]);

  useEffect(() => {
    if (!heroCustomization) return;
    if (safinaRigRef.current) {
      applySafinaCustomization(safinaRigRef.current, heroCustomization.safina);
    }
    if (salimRigRef.current) {
      applySalimCustomization(salimRigRef.current, heroCustomization.salim);
    }
  }, [heroCustomization]);

  const triggerBounce = (obj: THREE.Object3D) => {
    const existing = activeBouncesRef.current.find((b) => b.obj === obj);
    if (existing) {
      existing.age = 0;
      return;
    }
    activeBouncesRef.current.push({
      obj,
      baseScale: obj.scale.clone(),
      age: 0,
    });
  };

  const sampleTerrainWithBridge = (
    x: number,
    z: number,
    wId: WorldId,
    stage: number,
    currentFootY = 0,
  ): number => {
    if (wId === 'block_workshop' && !propsRef.current.isMainMenu) {
      return propsRef.current.voxelEngine.getSupportSurfaceY(x, z, currentFootY);
    }
    const base = groundHeightAt(x, z, wId);
    if (wId === 'dino_valley' && stage >= 4 && Math.abs(x - 0.5) < 1.8 && z < -2.3 && z > -8.1) {
      return Math.max(base, 0.28);
    }
    return base;
  };

  const rebuildWorld = () => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    const shadowTex = shadowTexRef.current;
    if (!scene || !renderer || !shadowTex) return;

    activeBouncesRef.current = [];
    fallingFruitsRef.current = [];
    openedChestsRef.current = [];
    bloomedFlowersRef.current = [];
    isDrivingRef.current = false;
    craneStateRef.current.active = false;
    craneStateRef.current.heldCrateId = null;
    policeStateRef.current = { active: false, sirenOn: false, carryingItemId: null };
    if (fishingStateRef.current.biteTimerId) window.clearTimeout(fishingStateRef.current.biteTimerId);
    if (fishingStateRef.current.missTimerId) window.clearTimeout(fishingStateRef.current.missTimerId);
    fishingStateRef.current.phase = 'idle';
    if (fishingBobberRef.current) fishingBobberRef.current.visible = false;
    propsRef.current.onCraneStateChange?.({ active: false, heldCrateId: null });
    propsRef.current.onPoliceStateChange?.({ active: false, sirenOn: false, carryingItemId: null });
    propsRef.current.onFishingStateChange?.({ phase: 'idle', nearWater: false });
    clearShaderUniformRefs();

    if (worldGroupRef.current) {
      scene.remove(worldGroupRef.current);
      worldGroupRef.current.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => {
              if (!mat.userData.sharedCached) mat.dispose();
            });
          } else if (!m.material.userData.sharedCached) {
            m.material.dispose();
          }
        } else if ((obj as THREE.Sprite).isSprite) {
          const sp = obj as THREE.Sprite;
          sp.material.map?.dispose();
          sp.material.dispose();
        }
      });
    }
    lastNearbyFriendIdRef.current = null;
    propsRef.current.onNearbyFriendChange?.(null);

    const anisotropy = renderer.capabilities.getMaxAnisotropy();
    const { group, refs, skyColor } = buildWorldEnvironment(
      worldId,
      buildings,
      selectedBuildingId,
      blocks,
      shadowTex,
      anisotropy,
      isMainMenu,
      weather,
      timeOfDay,
      season,
      customVehicles,
      magicSpawnedObjects,
      graphicsQuality,
      activeWorldStage,
      settledAnimals,
      blueprintGhostBlocks,
      propsRef.current.completedFriendIds,
      propsRef.current.gardenPlots,
      propsRef.current.policePatrolCompletedIds,
      propsRef.current.craneDeliveredCrateIds,
      autoFactoryOrder ?? { step: 0, paintColorHex: '#38BDF8' },
      propsRef.current.underwaterQuestIds,
      propsRef.current.dinoQuestIds,
      propsRef.current.constructionStage,
      propsRef.current.completedVehicleMissionIds,
    );

    refs.collectibles.forEach((c) => {
      if (collectedBonusIdsRef.current.has(c.id)) {
        c.collected = true;
        c.mesh.visible = false;
      }
    });

    const deepHotspots: THREE.Object3D[] = [];
    const removedSet = new Set(propsRef.current.removedObjectIds);
    let propIdx = 0;
    group.traverse((obj) => {
      const iType = obj.userData.interactiveType as string | undefined;
      if (iType && iType !== 'ground' && iType !== 'water') {
        if (!obj.userData.interactionKey) {
          if (iType === 'building' && obj.userData.buildingId) {
            obj.userData.interactionKey = `bld:${obj.userData.buildingId}`;
          } else if (iType === 'settled_animal' && obj.userData.settledAnimalId) {
            obj.userData.interactionKey = `pet:${obj.userData.settledAnimalId}`;
          } else if (iType === 'magic_spawn' && obj.userData.magicSpawnId) {
            obj.userData.interactionKey = `magic:${obj.userData.magicSpawnId}`;
          } else if (iType === 'dino_egg' && obj.userData.eggId) {
            obj.userData.interactionKey = `egg:${obj.userData.eggId}`;
          } else if (iType === 'patrol_item' && obj.userData.patrolItemId) {
            obj.userData.interactionKey = `patrol:${obj.userData.patrolItemId}`;
          } else if (iType === 'crane_crate' && obj.userData.crateId) {
            obj.userData.interactionKey = `crate:${obj.userData.crateId}`;
          } else {
            obj.userData.interactionKey = `prop:${worldId}:${iType}:${propIdx++}`;
          }
        }
        const keyStr = obj.userData.interactionKey as string;
        if (removedSet.has(keyStr) || keyStr === carriedObjectKeyRef.current) {
          obj.visible = false;
        }
      }
      if (iType === 'deep_quest_hotspot') {
        deepHotspots.push(obj);
      }
    });
    deepHotspotsRef.current = deepHotspots;
    propsRef.current.onDrivingStateChange?.({ active: false });

    scene.add(group);
    scene.background = new THREE.Color(skyColor);
    scene.fog = new THREE.FogExp2(skyColor, weather === 'rain' ? 0.019 : 0.0105);
    worldGroupRef.current = group;
    animRefsRef.current = refs;

    if (hemiLightRef.current && keyLightRef.current) {
      if (timeOfDay === 'night' || weather === 'aurora' || worldId === 'space') {
        hemiLightRef.current.intensity = 0.52;
        keyLightRef.current.color.setHex(0x93c5fd);
        keyLightRef.current.intensity = 1.0;
      } else if (timeOfDay === 'sunset' || timeOfDay === 'dawn') {
        hemiLightRef.current.intensity = 0.74;
        keyLightRef.current.color.setHex(0xfdba74);
        keyLightRef.current.intensity = 1.38;
      } else {
        hemiLightRef.current.intensity = 0.8;
        keyLightRef.current.color.setHex(0xfff4d6);
        keyLightRef.current.intensity = 1.62;
      }
    }

    const salim = salimRigRef.current;
    const safina = safinaRigRef.current;
    if (salim && safina) {
      if (isMainMenu) {
        // Safina stands on the left, Salim stands on the right — faithful to reference artwork
        safina.root.visible = true;
        salim.root.visible = true;
        const sfY = groundHeightAt(-0.88, 1.8, worldId);
        const sY = groundHeightAt(0.88, 1.8, worldId);
        safina.root.position.set(-0.88, sfY, 1.8);
        safina.root.rotation.set(0, 0.16, 0);
        salim.root.position.set(0.88, sY, 1.8);
        salim.root.rotation.set(0, -0.16, 0);
      } else {
        const showSalim = heroCustomization ? heroCustomization.showSalim : playMode === 'salim' || playMode === 'together';
        const showSafina = heroCustomization ? heroCustomization.showSafina : playMode === 'safina' || playMode === 'together';
        salim.root.visible = showSalim;
        safina.root.visible = showSafina;

        const isVoxel = worldId === 'block_workshop';
        const initPos = propsRef.current.initialHeroPos;
        const activeKey = getControlledHeroKey();
        if (isVoxel && initPos && appliedInitialPosWorldRef.current !== `${worldId}:${voxelEngine.seed}`) {
          appliedInitialPosWorldRef.current = `${worldId}:${voxelEngine.seed}`;
          const sy = Math.max(
            initPos.y,
            voxelEngine.getSupportSurfaceY(initPos.x, initPos.z, initPos.y + 1),
          );
          if (activeKey === 'safina') {
            safina.root.position.set(initPos.x, sy, initPos.z);
            salim.root.position.set(initPos.x + 1.4, sy, initPos.z);
          } else {
            salim.root.position.set(initPos.x, sy, initPos.z);
            safina.root.position.set(initPos.x - 1.4, sy, initPos.z);
          }
        } else if (showSalim && showSafina) {
          const sfY = isVoxel ? voxelEngine.getSupportSurfaceY(-1.0, 2.5, 48) : groundHeightAt(-1.0, 2.5, worldId);
          const sY = isVoxel ? voxelEngine.getSupportSurfaceY(1.0, 2.5, 48) : groundHeightAt(1.0, 2.5, worldId);
          safina.root.position.set(-1.0, sfY, 2.5);
          salim.root.position.set(1.0, sY, 2.5);
        } else {
          const y0 = isVoxel ? voxelEngine.getSupportSurfaceY(0, 2.5, 48) : groundHeightAt(0, 2.5, worldId);
          salim.root.position.set(0, y0, 2.5);
          safina.root.position.set(0, y0, 2.5);
        }
        const activeR = activeKey === 'safina' ? safina.root : salim.root;
        prevHeroPosRef.current.copy(activeR.position);
      }
      clickTargetRef.current = null;
      activeDrivenRef.current = null;
    }

    if (voxelGroupRef.current) {
      const showVoxels = !isMainMenu && worldId === 'block_workshop';
      voxelGroupRef.current.visible = showVoxels;
      if (showVoxels) {
        const hero = getControlledRoot();
        syncChunksFnRef.current?.(hero?.position.x ?? 0, hero?.position.z ?? 2.5);
      }
    }
  };

  useEffect(() => {
    rebuildWorld();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    worldId,
    buildings,
    selectedBuildingId,
    blocks,
    blueprintGhostBlocks,
    settledAnimals,
    isMainMenu,
    playMode,
    weather,
    timeOfDay,
    season,
    customVehicles,
    magicSpawnedObjects,
    graphicsQuality,
    activeWorldStage,
    autoFactoryOrder?.step,
    autoFactoryOrder?.paintColorHex,
    heroCustomization?.showSalim,
    heroCustomization?.showSafina,
    underwaterQuestIds,
    dinoQuestIds,
    constructionStage,
  ]);

  useEffect(() => {
    if (isMainMenu || worldId !== 'block_workshop') return;
    const hero = getControlledRoot();
    const dirty = dirtyChunksRef.current;
    const rebuildSet = new Set<string>(dirty);
    dirty.clear();
    syncChunksFnRef.current?.(hero?.position.x ?? 0, hero?.position.z ?? 2.5, rebuildSet.size > 0 ? rebuildSet : undefined);
  }, [voxelRevision, worldId, isMainMenu, playMode, dirtyChunksRef]);

  useEffect(() => {
    const renderer = rendererRef.current;
    const keyLight = keyLightRef.current;
    const controls = controlsRef.current;
    const allowShadows = !isSoftwareGlRef.current && shadowsEnabled && graphicsQuality !== 'low';
    if (renderer) {
      const cap = graphicsQuality === 'low' ? 0.85 : graphicsQuality === 'medium' ? 1.25 : 2;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
      renderer.shadowMap.enabled = allowShadows;
    }
    if (keyLight) {
      keyLight.castShadow = allowShadows;
    }
    if (controls) {
      controls.rotateSpeed = Math.max(0.45, Math.min(2.0, cameraSensitivity));
    }
  }, [graphicsQuality, shadowsEnabled, cameraSensitivity]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();
    isSoftwareGlRef.current = isSoftwareGl;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xc5ebfa);
    scene.fog = new THREE.FogExp2(0xc5ebfa, 0.0115);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 200);
    camera.position.set(0, 6.2, 13.5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x86efac, 0.8);
    scene.add(hemiLight);
    hemiLightRef.current = hemiLight;

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 1.62);
    keyLight.position.set(14, 22, 12);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -22;
    keyLight.shadow.camera.right = 22;
    keyLight.shadow.camera.top = 22;
    keyLight.shadow.camera.bottom = -22;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    const rimLight = new THREE.DirectionalLight(0xfef08a, 0.52);
    rimLight.position.set(-12, 11, -15);
    scene.add(rimLight);

    const shadowTex = createContactShadowTexture();
    shadowTexRef.current = shadowTex;

    const salim = createSalimHeroRig(shadowTex, propsRef.current.heroCustomization?.salim);
    const safina = createSafinaHeroRig(shadowTex, propsRef.current.heroCustomization?.safina);
    scene.add(safina.root, salim.root);
    salimRigRef.current = salim;
    safinaRigRef.current = safina;

    // Pooled multi-block 3D ghost preview + anchor marker + wireframe target outline
    const ghostGeo = new THREE.BoxGeometry(1.01, 1.01, 1.01);
    const ghostMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const ghostInstanced = new THREE.InstancedMesh(ghostGeo, ghostMat, 360);
    ghostInstanced.frustumCulled = false;
    ghostInstanced.count = 0;
    ghostInstanced.visible = false;
    scene.add(ghostInstanced);
    ghostInstancedRef.current = ghostInstanced;

    const anchorMarker = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 1.06, 1.06),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        wireframe: true,
        transparent: true,
        opacity: 0.92,
      }),
    );
    anchorMarker.visible = false;
    scene.add(anchorMarker);
    anchorMarkerRef.current = anchorMarker;

    const outlineEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02));
    const voxelOutline = new THREE.LineSegments(
      outlineEdges,
      new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.78 }),
    );
    voxelOutline.visible = false;
    scene.add(voxelOutline);
    voxelOutlineRef.current = voxelOutline;

    // Hover highlight ring + interactive move placement ghost marker + hero carry prop
    const hoverRingGeo = new THREE.RingGeometry(0.62, 0.84, 28);
    hoverRingGeo.rotateX(-Math.PI / 2);
    const hoverRingMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const hoverOutlineRing = new THREE.Mesh(hoverRingGeo, hoverRingMat);
    hoverOutlineRing.visible = false;
    scene.add(hoverOutlineRing);
    hoverOutlineRef.current = hoverOutlineRing;

    const moveGhostGeo = new THREE.RingGeometry(0.55, 0.92, 28);
    moveGhostGeo.rotateX(-Math.PI / 2);
    const moveGhostMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const moveGhostMarker = new THREE.Mesh(moveGhostGeo, moveGhostMat);
    moveGhostMarker.visible = false;
    scene.add(moveGhostMarker);
    moveGhostMarkerRef.current = moveGhostMarker;

    const carryGroup = new THREE.Group();
    const carryCrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.34, 0.38),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.1 }),
    );
    const carryRibbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.41, 0.08, 0.41),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 }),
    );
    carryGroup.add(carryCrate, carryRibbon);
    carryGroup.position.set(0, 0.92, 0.42);
    carryGroup.visible = false;
    salim.root.add(carryGroup);
    carryPropGroupRef.current = carryGroup;

    const voxelGroup = new THREE.Group();
    scene.add(voxelGroup);
    voxelGroupRef.current = voxelGroup;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const voxelOpaqueMat = createVoxelOpaqueMaterial(maxAniso);
    const voxelTranslucentMat = createVoxelTranslucentMaterial(maxAniso);

    syncChunksFnRef.current = (cxPos: number, czPos: number, dirtyKeys?: Set<string>) => {
      const p = propsRef.current;
      if (p.isMainMenu || p.worldId !== 'block_workshop') return;

      const heroCx = worldToChunkCoord(Math.floor(cxPos));
      const heroCz = worldToChunkCoord(Math.floor(czPos));
      const radius = p.graphicsQuality === 'low' ? 2 : 3;
      const loaded = loadedChunksRef.current;

      // Unload out-of-range chunks with +1 hysteresis
      for (const [k, pair] of loaded.entries()) {
        const cx = Number(pair.group.userData.cx);
        const cz = Number(pair.group.userData.cz);
        if (Math.max(Math.abs(cx - heroCx), Math.abs(cz - heroCz)) > radius + 1) {
          voxelGroup.remove(pair.group);
          disposeChunkMeshPair(pair);
          loaded.delete(k);
        }
      }

      const forceRebuildAll = dirtyKeys && dirtyKeys.has('__ALL__');
      for (let dz = -radius; dz <= radius; dz++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const cx = heroCx + dx;
          const cz = heroCz + dz;
          const key = chunkKey(cx, cz);
          const needsBuild = !loaded.has(key) || forceRebuildAll || Boolean(dirtyKeys?.has(key));
          if (!needsBuild) continue;

          const existing = loaded.get(key);
          if (existing) {
            voxelGroup.remove(existing.group);
            disposeChunkMeshPair(existing);
            loaded.delete(key);
          }

          const geoData = p.voxelEngine.buildChunkGeometryData(cx, cz);
          const pair = createChunkMeshPair(geoData, voxelOpaqueMat, voxelTranslucentMat, !isSoftwareGl);
          voxelGroup.add(pair.group);
          loaded.set(key, pair);
        }
      }
    };

    // Magic Lantern dynamic hero light + Compass floating directional pointer
    const lanternLight = new THREE.PointLight(0xfef08a, 0, 14);
    scene.add(lanternLight);
    lanternLightRef.current = lanternLight;

    const compassPointer = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.65, 8),
      new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x7c3aed,
        emissiveIntensity: 0.9,
      }),
    );
    compassPointer.rotation.x = Math.PI / 2;
    compassPointer.visible = false;
    scene.add(compassPointer);
    compassPointerRef.current = compassPointer;

    const fishingBobber = createFishingBobberMesh();
    scene.add(fishingBobber);
    fishingBobberRef.current = fishingBobber;

    const maxParticles = 95;
    const particleGeo = new THREE.OctahedronGeometry(0.11, 0);
    const particleMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
    });
    const particlesMesh = new THREE.InstancedMesh(particleGeo, particleMat, maxParticles);
    const particleOffsets = Array.from({ length: maxParticles }, (_, i) => ({
      x: ((i * 73) % 36) - 18,
      y: ((i * 41) % 14) + 1,
      z: ((i * 59) % 36) - 18,
      speed: 2 + (i % 5) * 0.7,
    }));
    scene.add(particlesMesh);

    // Pooled footstep/landing dust puffs (zero GC allocation per frame)
    const maxDust = 32;
    const dustGeo = new THREE.SphereGeometry(0.18, 8, 6);
    const dustMat = new THREE.MeshBasicMaterial({
      color: 0xfef9c3,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, maxDust);
    dustMesh.frustumCulled = false;
    const dustPool = Array.from({ length: maxDust }, () => ({
      active: false,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      age: 0,
      maxAge: 0.55,
    }));
    scene.add(dustMesh);

    spawnDustFnRef.current = (x: number, y: number, z: number, count = 1, spread = 0.7) => {
      let spawned = 0;
      for (let i = 0; i < maxDust && spawned < count; i++) {
        const d = dustPool[i];
        if (!d.active) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (0.4 + Math.random() * 0.9) * spread;
          d.active = true;
          d.x = x + (Math.random() - 0.5) * 0.3;
          d.y = y + 0.14;
          d.z = z + (Math.random() - 0.5) * 0.3;
          d.vx = Math.cos(angle) * speed;
          d.vy = 0.85 + Math.random() * 0.7;
          d.vz = Math.sin(angle) * speed;
          d.age = 0;
          d.maxAge = 0.48 + Math.random() * 0.18;
          spawned++;
        }
      }
    };

    // Pooled joy/star/confetti pop bursts on character clicks, pets & rewards
    const maxJoyBurst = 44;
    const joyGeo = new THREE.SphereGeometry(0.14, 8, 8);
    const joyMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const joyMesh = new THREE.InstancedMesh(joyGeo, joyMat, maxJoyBurst);
    joyMesh.frustumCulled = false;
    const joyPalette = [
      new THREE.Color(0xfacc15),
      new THREE.Color(0xf472b6),
      new THREE.Color(0x38bdf8),
      new THREE.Color(0x34d399),
      new THREE.Color(0xfb7185),
    ];
    for (let i = 0; i < maxJoyBurst; i++) {
      joyMesh.setColorAt(i, joyPalette[i % joyPalette.length]);
    }
    if (joyMesh.instanceColor) joyMesh.instanceColor.needsUpdate = true;
    const joyPool = Array.from({ length: maxJoyBurst }, () => ({
      active: false,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      age: 0,
      maxAge: 0.95,
    }));
    scene.add(joyMesh);

    spawnJoyBurstFnRef.current = (x: number, y: number, z: number, count = 14) => {
      let spawned = 0;
      for (let i = 0; i < maxJoyBurst && spawned < count; i++) {
        const b = joyPool[i];
        if (!b.active) {
          const angle = (spawned / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.5;
          const speed = 1.6 + Math.random() * 2.1;
          b.active = true;
          b.x = x;
          b.y = y;
          b.z = z;
          b.vx = Math.cos(angle) * speed;
          b.vy = 2.9 + Math.random() * 2.4;
          b.vz = Math.sin(angle) * speed;
          b.age = 0;
          b.maxAge = 0.78 + Math.random() * 0.35;
          spawned++;
        }
      }
    };

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 5;
    controls.maxDistance = 38;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.target.set(0, 1.2, 0);
    controlsRef.current = controls;

    controls.addEventListener('start', () => {
      cameraTransitionRef.current = false;
    });

    rebuildWorld();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleRichObjectInteraction = (
      obj: THREE.Object3D,
      hitPoint?: THREE.Vector3,
      openInspectorDirectly = false,
    ) => {
      const kind = obj.userData.interactiveType as string;
      const inspectItem = buildInspectableFromObject(obj, propsRef.current.worldId);
      if (inspectItem) {
        propsRef.current.onInspectCandidate?.(inspectItem, openInspectorDirectly);
        if (openInspectorDirectly) {
          triggerBounce(obj);
          return true;
        }
      }
      triggerBounce(obj);

      if (kind === 'fruit_tree') {
        // Spawn a falling apple from canopy!
        const wg = worldGroupRef.current;
        if (wg) {
          const fruit = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 10, 10),
            new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.25 }),
          );
          fruit.position.set(
            obj.position.x + (Math.random() - 0.5) * 1.1,
            obj.position.y + 2.4,
            obj.position.z + 0.8,
          );
          fruit.castShadow = true;
          wg.add(fruit);
          fallingFruitsRef.current.push({
            mesh: fruit,
            vy: 1.5,
            groundY: groundHeightAt(fruit.position.x, fruit.position.z, propsRef.current.worldId) + 0.22,
            age: 0,
          });
        }
        propsRef.current.onInteractEntity({
          type: 'fruit_tree',
          ruName: obj.userData.ruName ?? 'Яблоня',
          kzName: obj.userData.kzName ?? 'Алма ағашы',
        });
        return true;
      }

      if (kind === 'bloom_flower') {
        const petals = obj.userData.petals as THREE.Mesh[] | undefined;
        if (petals && !obj.userData.bloomed) {
          obj.userData.bloomed = true;
          bloomedFlowersRef.current.push(petals);
          localSparkleUntilRef.current = Date.now() + 1400;
        }
        propsRef.current.onInteractEntity({
          type: 'flower',
          ruName: 'Расцвёл цветок!',
          kzName: 'Гүл ашылды!',
        });
        return true;
      }

      if (kind === 'treasure_chest') {
        const lid = obj.userData.chestLid as THREE.Object3D | undefined;
        if (lid && !obj.userData.opened) {
          obj.userData.opened = true;
          openedChestsRef.current.push(lid);
          localSparkleUntilRef.current = Date.now() + 2200;
        }
        propsRef.current.onInteractEntity({
          type: 'treasure',
          ruName: obj.userData.ruName,
          kzName: obj.userData.kzName,
        });
        return true;
      }

      if (kind === 'water') {
        if (hitPoint) {
          triggerWaterRipple(hitPoint.x, hitPoint.z);
        } else {
          const hero = getControlledRoot() ?? salim.root;
          triggerWaterRipple(hero.position.x, hero.position.z);
        }
        propsRef.current.onInteractEntity({
          type: 'water',
          ruName: 'Волшебная вода',
          kzName: 'Сиқырлы су',
        });
        return true;
      }

      if (kind === 'quest_hotspot') {
        localSparkleUntilRef.current = Date.now() + 2400;
        const heroKey = getControlledHeroKey();
        triggerTransientAnim(heroKey, heroKey === 'safina' ? 'magic_staff' : 'joy', 1200);
        propsRef.current.onInteractEntity({
          type: 'quest_hotspot',
          id: obj.userData.hotspotId,
          stageIndex: obj.userData.stageIndex,
          ruName: obj.userData.ruName,
          kzName: obj.userData.kzName,
        });
        return true;
      }

      if (kind === 'construction_crane') {
        craneStateRef.current.active = !craneStateRef.current.active;
        audioService.playCraneWinch();
        propsRef.current.onCraneStateChange?.({
          active: craneStateRef.current.active,
          heldCrateId: craneStateRef.current.heldCrateId,
        });
        propsRef.current.onInteractEntity({
          type: 'construction_crane',
          ruName: obj.userData.ruName,
          kzName: obj.userData.kzName,
        });
        return true;
      }

      if (kind === 'garden_plot') {
        propsRef.current.onInteractEntity({
          type: 'garden_plot',
          id: obj.userData.plotId,
          ruName: obj.userData.ruName,
          kzName: obj.userData.kzName,
        });
        return true;
      }

      if (kind === 'fishing_spot') {
        propsRef.current.onInteractEntity({
          type: 'fishing_spot',
          ruName: obj.userData.ruName,
          kzName: obj.userData.kzName,
        });
        return true;
      }

      if (kind === 'patrol_item' && obj.userData.patrolItemId) {
        if (!policeStateRef.current.carryingItemId) {
          policeStateRef.current.carryingItemId = obj.userData.patrolItemId as string;
          obj.visible = false;
          audioService.playHappyPet();
          spawnJoyBurstFnRef.current?.(obj.position.x, 1.0, obj.position.z, 14);
          propsRef.current.onPoliceStateChange?.({ ...policeStateRef.current });
          propsRef.current.onInteractEntity({
            type: 'patrol_pickup',
            id: obj.userData.patrolItemId,
            ruName: obj.userData.ruName,
            kzName: obj.userData.kzName,
          });
        }
        return true;
      }

      if (kind === 'police_station') {
        if (policeStateRef.current.carryingItemId) {
          const itemId = policeStateRef.current.carryingItemId;
          policeStateRef.current.carryingItemId = null;
          audioService.playPoliceSiren();
          spawnJoyBurstFnRef.current?.(obj.position.x, 1.5, obj.position.z, 22);
          propsRef.current.onPoliceStateChange?.({ ...policeStateRef.current });
          propsRef.current.onPatrolItemDelivered?.(itemId);
        } else {
          propsRef.current.onInteractEntity({
            type: 'police_station',
            ruName: obj.userData.ruName,
            kzName: obj.userData.kzName,
          });
        }
        return true;
      }

      if (kind === 'deep_quest_hotspot' && obj.userData.deepQuestId && obj.userData.deepWorld) {
        if (!obj.visible) return true;
        obj.visible = false;
        localSparkleUntilRef.current = Date.now() + 2400;
        const deepW = obj.userData.deepWorld as 'underwater' | 'dino_valley';
        if (deepW === 'underwater') audioService.playSonarPing();
        else audioService.playDinoRoar();
        spawnJoyBurstFnRef.current?.(obj.position.x, obj.position.y + 1.4, obj.position.z, 22);
        const heroKey = getControlledHeroKey();
        triggerTransientAnim(heroKey, heroKey === 'safina' ? 'magic_staff' : 'joy', 1200);
        propsRef.current.onDeepQuestComplete?.(deepW, obj.userData.deepQuestId as string);
        return true;
      }

      if (kind === 'construction_site') {
        const heroKey = getControlledHeroKey();
        triggerTransientAnim(heroKey, 'build', 1100);
        audioService.playConcretePour();
        audioService.playCraneLift();
        spawnDustFnRef.current?.(obj.position.x, obj.position.y + 0.6, obj.position.z, 12, 1.8);
        spawnJoyBurstFnRef.current?.(obj.position.x, obj.position.y + 1.8, obj.position.z, 18);
        propsRef.current.onConstructionAdvance?.();
        return true;
      }

      if (obj.userData.drivable) {
        if (isDrivingRef.current && activeDrivenRef.current === obj) {
          isDrivingRef.current = false;
          activeDrivenRef.current = null;
          if (obj.userData.isPoliceCar) {
            policeStateRef.current.active = false;
            policeStateRef.current.sirenOn = false;
            propsRef.current.onPoliceStateChange?.({ ...policeStateRef.current });
          }
          propsRef.current.onDrivingStateChange?.({ active: false });
        } else {
          isDrivingRef.current = true;
          activeDrivenRef.current = obj;
          obj.userData.workUntil = Date.now() + 2400;
          const vChassis = (obj.userData.vehicleChassis ?? obj.userData.vehicleKind) as string | undefined;
          if (vChassis === 'sub') {
            audioService.playSonarPing();
          } else if (vChassis === 'excavator' || vChassis === 'mixer' || vChassis === 'dump_truck' || vChassis === 'bulldozer') {
            audioService.playConcretePour();
            spawnDustFnRef.current?.(obj.position.x, obj.position.y + 0.4, obj.position.z, 10, 1.5);
          } else {
            audioService.playEngineHum();
          }
          if (obj.userData.isPoliceCar) {
            policeStateRef.current.active = true;
            policeStateRef.current.sirenOn = true;
            audioService.playPoliceSiren();
            propsRef.current.onPoliceStateChange?.({ ...policeStateRef.current });
          }
          propsRef.current.onDrivingStateChange?.({ active: true, vehicleChassis: vChassis });
        }
        propsRef.current.onInteractEntity({
          type: isDrivingRef.current ? 'drive_enter' : 'drive_exit',
          vehicleKind: (obj.userData.vehicleChassis ?? obj.userData.vehicleKind) as string | undefined,
          ruName: isDrivingRef.current
            ? obj.userData.vehicleKind === 'horse'
              ? 'Верхом на коне! Жми WASD или джойстик!'
              : obj.userData.vehicleKind === 'magic_carpet'
                ? 'Полёт на ковре-лодке! Жми WASD!'
                : obj.userData.vehicleChassis === 'sub'
                  ? 'За штурвалом батискафа! Прожектор освещает глубину!'
                  : obj.userData.isPoliceCar
                    ? 'Патрульный выезд! Собери потерянные вещи!'
                    : 'За рулём! Жми WASD или джойстик!'
            : 'Спешился',
          kzName: isDrivingRef.current ? 'Батырмамен жүргіз!' : 'Түсті',
        });
        return true;
      }

      if (kind === 'robot') {
        obj.userData.taskUntil = Date.now() + 2600;
        triggerTransientAnim(getControlledHeroKey(), 'wave', 900);
        audioService.playRobotBeep();
        spawnJoyBurstFnRef.current?.(obj.position.x, obj.position.y + 1.35, obj.position.z, 14);
        propsRef.current.onInteractEntity({
          type: 'robot',
          robotRole: obj.userData.robotRole as string | undefined,
          ruName: obj.userData.ruName,
          kzName: obj.userData.kzName,
        });
        return true;
      }

      if (kind === 'insect') {
        triggerTransientAnim(getControlledHeroKey(), 'pet', 850);
        audioService.playHappyPet();
        spawnJoyBurstFnRef.current?.(obj.position.x, obj.position.y + 0.9, obj.position.z, 12);
        propsRef.current.onInteractEntity({
          type: 'insect',
          insectSpecies: obj.userData.insectSpecies as string | undefined,
          ruName: obj.userData.ruName,
          kzName: obj.userData.kzName,
        });
        return true;
      }

      if (kind === 'factory_station') {
        triggerTransientAnim(getControlledHeroKey(), 'build', 900);
        audioService.playHydraulicMove();
        spawnJoyBurstFnRef.current?.(obj.position.x, obj.position.y + 1.1, obj.position.z, 16);
        propsRef.current.onInteractEntity({
          type: 'factory_station',
          stationStep: obj.userData.stationStep as number | undefined,
          ruName: obj.userData.ruName,
          kzName: obj.userData.kzName,
        });
        return true;
      }

      if (kind === 'vet_station') {
        triggerTransientAnim(getControlledHeroKey(), 'pet', 900);
        audioService.playHappyPet();
        spawnJoyBurstFnRef.current?.(obj.position.x, obj.position.y + 1.1, obj.position.z, 14);
        propsRef.current.onInteractEntity({
          type: 'vet_station',
          ruName: obj.userData.ruName,
          kzName: obj.userData.kzName,
        });
        return true;
      }

      if (
        kind === 'salim' ||
        kind === 'safina' ||
        kind === 'robosaur' ||
        kind === 'lumi' ||
        kind === 'villager' ||
        kind === 'animal' ||
        kind === 'settled_animal' ||
        kind === 'dino_egg' ||
        kind === 'flower' ||
        kind === 'treasure' ||
        kind === 'planet' ||
        kind === 'rocket' ||
        kind === 'vehicle' ||
        kind === 'magic_spawn' ||
        kind === 'custom_avatar'
      ) {
        if (kind === 'safina') {
          triggerTransientAnim('safina', 'magic_staff', 1300);
        } else if (kind === 'salim') {
          triggerTransientAnim('salim', 'wave', 1200);
        } else if (kind === 'flower') {
          triggerTransientAnim(getControlledHeroKey(), 'plant', 900);
        } else if (kind === 'vehicle') {
          obj.userData.workUntil = Date.now() + 2400;
          audioService.playHydraulicMove();
        } else if (kind === 'animal' || kind === 'settled_animal' || kind === 'villager') {
          triggerTransientAnim(getControlledHeroKey(), 'pet', 900);
          excitedUntilRef.current = Date.now() + 2000;
          obj.userData.excitedUntil = Date.now() + 2000;
          if (obj.userData.friendId) {
            lastNearbyFriendIdRef.current = obj.userData.friendId;
            propsRef.current.onNearbyFriendChange?.({
              friendId: obj.userData.friendId,
              spec: obj.userData.friendSpec,
              ruName: obj.userData.ruName ?? '',
              kzName: obj.userData.kzName ?? '',
              entityType: kind,
              source: 'click',
            });
          }
        }
        spawnJoyBurstFnRef.current?.(obj.position.x, obj.position.y + 1.15, obj.position.z, 12);
        propsRef.current.onInteractEntity({
          type: kind,
          vehicleKind: obj.userData.vehicleKind as string | undefined,
          ruName: obj.userData.ruName,
          kzName: obj.userData.kzName,
          id: obj.userData.friendId ?? obj.userData.settledAnimalId ?? obj.userData.eggId,
        });
        return true;
      }
      return false;
    };

    // Context action button / KeyE: find nearest interactive object within 4.6m!
    actionTriggerFnRef.current = () => {
      if (propsRef.current.isMainMenu) return;
      if (isDrivingRef.current) {
        isDrivingRef.current = false;
        activeDrivenRef.current = null;
        propsRef.current.onDrivingStateChange?.({ active: false });
        propsRef.current.onInteractEntity({
          type: 'drive_exit',
          ruName: 'Вышел из машины',
          kzName: 'Көліктен түсті',
        });
        return;
      }
      const wg = worldGroupRef.current;
      if (!wg) return;
      const hero = getControlledRoot() ?? salim.root;
      let nearestObj: THREE.Object3D | null = null;
      let nearestDist = 4.6;

      wg.traverse((child) => {
        if (!child.userData.interactiveType || child.userData.interactiveType === 'ground') return;
        const d = Math.hypot(
          child.position.x - hero.position.x,
          child.position.z - hero.position.z,
        );
        if (d < nearestDist) {
          nearestDist = d;
          nearestObj = child;
        }
      });

      if (nearestObj) {
        handleRichObjectInteraction(nearestObj);
      } else {
        // Playful local character gesture/magic pulse
        const activeKey = getControlledHeroKey();
        triggerTransientAnim(activeKey, activeKey === 'safina' ? 'magic_staff' : 'joy', 1200);
        localSparkleUntilRef.current = Date.now() + 1200;
        propsRef.current.onInteractEntity({
          type: activeKey,
        });
      }
    };

    const keys: Record<string, boolean> = {};
    let fpDragging = false;
    let draggedBuildingId: string | null = null;

    const clearAllInputs = () => {
      Object.keys(keys).forEach((k) => {
        keys[k] = false;
      });
      moveVectorRef.current.x = 0;
      moveVectorRef.current.z = 0;
      verticalFlyInputRef.current = 0;
      fpDragging = false;
      draggedBuildingId = null;
      controls.enabled = true;
      if (hoverOutlineRef.current) hoverOutlineRef.current.visible = false;
      renderer.domElement.style.cursor = 'default';
    };
    clearInputsFnRef.current = clearAllInputs;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (propsRef.current.movingInspectItem) {
          e.preventDefault();
          propsRef.current.onCancelWorldMove?.();
          return;
        }
      }
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      const p = propsRef.current;
      if (p.isMainMenu || p.hasModalOpen) return;
      keys[e.code] = true;

      if (e.code === 'Space') {
        e.preventDefault();
        if (craneStateRef.current.active) return;
        if (!isDrivingRef.current) {
          const now = Date.now();
          if (now - lastSpaceTapRef.current < 280) {
            p.onToggleFlying();
            lastSpaceTapRef.current = 0;
            return;
          }
          lastSpaceTapRef.current = now;
        }
        performJump();
      } else if (e.code === 'KeyF' && !craneStateRef.current.active && !isDrivingRef.current) {
        p.onToggleFlying();
      } else if (e.code === 'KeyR') {
        p.onRotateKey?.();
      } else if (e.code === 'KeyE') {
        if (craneStateRef.current.active) {
          const refs = animRefsRef.current;
          const cs = craneStateRef.current;
          if (refs?.craneRig) {
            refs.craneRig.hookGroup.getWorldPosition(_hookWorldPos);
            if (cs.heldCrateId) {
              const crateMeta = CONSTRUCTION_CARGO_CRATES.find((c) => c.id === cs.heldCrateId);
              const crateMesh = refs.craneCrates.find((m) => m.userData.crateId === cs.heldCrateId);
              if (crateMesh && crateMeta) {
                const distPad = Math.hypot(_hookWorldPos.x - crateMeta.padX, _hookWorldPos.z - crateMeta.padZ);
                if (distPad < 2.2) {
                  crateMesh.position.set(crateMeta.padX, 0.08, crateMeta.padZ);
                  crateMesh.userData.delivered = true;
                  spawnJoyBurstFnRef.current?.(crateMeta.padX, 1.3, crateMeta.padZ, 24);
                  audioService.playStarReward();
                  p.onCraneCrateDelivered?.(crateMeta.id);
                } else {
                  crateMesh.position.set(_hookWorldPos.x, 0, _hookWorldPos.z);
                  audioService.playBlockPlace();
                }
              }
              cs.heldCrateId = null;
              p.onCraneStateChange?.({ active: cs.active, heldCrateId: null });
            } else {
              let bestCrate: THREE.Group | null = null;
              let bestDist = 2.4;
              refs.craneCrates.forEach((cm) => {
                if (cm.userData.delivered) return;
                const d = Math.hypot(_hookWorldPos.x - cm.position.x, _hookWorldPos.z - cm.position.z);
                if (d < bestDist && _hookWorldPos.y < 3.6) {
                  bestDist = d;
                  bestCrate = cm;
                }
              });
              if (bestCrate) {
                cs.heldCrateId = (bestCrate as THREE.Group).userData.crateId as string;
                audioService.playCraneWinch();
                p.onCraneStateChange?.({ active: cs.active, heldCrateId: cs.heldCrateId });
              }
            }
          }
          return;
        }
        actionTriggerFnRef.current?.();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    const onVisibilityChange = () => {
      if (document.hidden) clearAllInputs();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearAllInputs);
    document.addEventListener('visibilitychange', onVisibilityChange);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastFpPointer = { x: 0, y: 0 };

    const onContextMenu = (e: MouseEvent) => {
      if (propsRef.current.worldId === 'block_workshop' && !propsRef.current.isMainMenu) {
        e.preventDefault();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastFpPointer = { x: e.clientX, y: e.clientY };
      if (
        (propsRef.current.cameraMode === 'first_person' || propsRef.current.cameraMode === 'free_fly') &&
        !propsRef.current.isMainMenu &&
        e.button === 0
      ) {
        fpDragging = true;
      }
      if (propsRef.current.cameraMode === 'top_down' && !propsRef.current.isMainMenu && e.button === 0) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(scene.children, true);
        for (const hit of hits) {
          let obj: THREE.Object3D | null = hit.object;
          while (obj && !obj.userData.interactiveType) obj = obj.parent;
          if (obj?.userData.interactiveType === 'building' && obj.userData.buildingId) {
            draggedBuildingId = obj.userData.buildingId;
            controls.enabled = false;
            propsRef.current.onSelectBuilding(draggedBuildingId);
            break;
          }
        }
      }
    };

    const collectStarItem = (starId: string) => {
      const refs = animRefsRef.current;
      const found = refs?.collectibles.find((c) => c.id === starId);
      if (!found || found.collected) return;
      found.collected = true;
      found.collectAnim = 0.001;
      collectedBonusIdsRef.current.add(starId);
      localSparkleUntilRef.current = Date.now() + 1800;
      propsRef.current.onInteractEntity({ type: 'bonus_star', id: starId });
    };

    let lastHoverRaycast = 0;
    const onPointerMove = (e: PointerEvent) => {
      const p = propsRef.current;
      if (fpDragging && (p.cameraMode === 'first_person' || p.cameraMode === 'free_fly') && !p.isMainMenu && !p.hasModalOpen) {
        const dx = e.clientX - lastFpPointer.x;
        const dy = e.clientY - lastFpPointer.y;
        lastFpPointer = { x: e.clientX, y: e.clientY };
        const sens = p.cameraSensitivity ?? 1.0;
        const lookState = p.cameraMode === 'free_fly' ? freeCamLookRef.current : fpLookRef.current;
        lookState.yaw -= dx * 0.0055 * sens;
        lookState.pitch = THREE.MathUtils.clamp(lookState.pitch - dy * 0.0055 * sens, -1.25, 1.25);
      }

      const now = Date.now();
      if (now - lastHoverRaycast < 45) return;
      lastHoverRaycast = now;

      if (p.isMainMenu || p.hasModalOpen) {
        if (hoverOutlineRef.current) hoverOutlineRef.current.visible = false;
        if (moveGhostMarkerRef.current) moveGhostMarkerRef.current.visible = false;
        if (ghostInstancedRef.current) ghostInstancedRef.current.visible = false;
        if (voxelOutlineRef.current) voxelOutlineRef.current.visible = false;
        renderer.domElement.style.cursor = 'default';
        return;
      }

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      // Interactive Move-Mode Ghost Placement Ring
      if (p.movingInspectItem && moveGhostMarkerRef.current) {
        if (raycaster.ray.intersectPlane(_dragPlane, _dragIntersect)) {
          const gx = THREE.MathUtils.clamp(_dragIntersect.x, -42, 42);
          const gz = THREE.MathUtils.clamp(_dragIntersect.z, -42, 42);
          const gy = sampleTerrainWithBridge(gx, gz, p.worldId, p.activeWorldStage, 0);
          moveGhostMarkerRef.current.position.set(gx, gy + 0.06, gz);
          moveGhostMarkerRef.current.visible = true;
          renderer.domElement.style.cursor = 'crosshair';
        }
        if (hoverOutlineRef.current) hoverOutlineRef.current.visible = false;
        return;
      }
      if (moveGhostMarkerRef.current) moveGhostMarkerRef.current.visible = false;

      // Cross-world interactive object hover highlight ring
      if (p.worldId !== 'block_workshop') {
        if (ghostInstancedRef.current) ghostInstancedRef.current.visible = false;
        if (voxelOutlineRef.current) voxelOutlineRef.current.visible = false;
        if (lastGhostCountRef.current !== 0) {
          lastGhostCountRef.current = 0;
          p.onGhostPreviewCountChange?.(0);
        }
        const wg = worldGroupRef.current;
        if (wg && hoverOutlineRef.current) {
          const hits = raycaster.intersectObjects(wg.children, true);
          let hoveredObj: THREE.Object3D | null = null;
          for (const h of hits) {
            let candidate: THREE.Object3D | null = h.object;
            while (candidate && !candidate.userData.interactiveType) candidate = candidate.parent;
            if (candidate && candidate.visible && candidate.userData.interactiveType !== 'ground' && candidate.userData.interactiveType !== 'water') {
              hoveredObj = candidate;
              break;
            }
          }
          if (hoveredObj) {
            hoverOutlineRef.current.position.set(hoveredObj.position.x, hoveredObj.position.y + 0.05, hoveredObj.position.z);
            hoverOutlineRef.current.visible = true;
            renderer.domElement.style.cursor = 'pointer';
          } else {
            hoverOutlineRef.current.visible = false;
            renderer.domElement.style.cursor = 'default';
          }
        }
        return;
      }
      if (hoverOutlineRef.current) hoverOutlineRef.current.visible = false;
      renderer.domElement.style.cursor = 'default';

      const gp = ghostInstancedRef.current;
      const vo = voxelOutlineRef.current;
      if (!gp || !vo) return;

      const hits = raycaster.intersectObjects(voxelGroup.children, true);
      const hit = hits[0];
      const hitFace = hit?.face;
      if (hit && hitFace) {
        _normalMat.getNormalMatrix(hit.object.matrixWorld);
        _normalWorld.copy(hitFace.normal).applyMatrix3(_normalMat).normalize();
        const { breakCoord, placeCoord } = resolveVoxelHitCoordinates(hit.point, _normalWorld);

        vo.position.set(
          breakCoord.x + 0.5,
          voxelWyToWorldMinY(breakCoord.y) + 0.5,
          breakCoord.z + 0.5,
        );
        (vo.material as THREE.LineBasicMaterial).color.setHex(
          p.voxelToolMode === 'break' || p.voxelToolMode === 'demolish_area' ? 0xe11d48 : 0x0f172a,
        );
        vo.visible = true;

        const hero = getControlledRoot() ?? salim.root;
        let previewCoords: Array<{ x: number; y: number; z: number }> = [];
        let previewHex = getVoxelMeta(p.activeVoxelId)?.colorHex ?? '#38BDF8';

        if (p.voxelToolMode === 'place' && placeCoord.y >= 1 && placeCoord.y < CHUNK_HEIGHT) {
          const effStamp = p.voxelStampMode === '1x1' && p.equippedToolId === 'golden_trowel'
            ? 'wall3x1'
            : p.voxelStampMode;
          previewCoords = computeStampCoords(
            placeCoord.x,
            placeCoord.y,
            placeCoord.z,
            effStamp,
            hero.rotation.y + p.stampRotationOffset,
          );
        } else if (p.voxelToolMode === 'line') {
          previewCoords = p.pendingAnchor
            ? computeLineCoords(p.pendingAnchor, placeCoord)
            : [placeCoord];
        } else if (p.voxelToolMode === 'wall') {
          previewCoords = p.pendingAnchor
            ? computeWallCoords(p.pendingAnchor, placeCoord, 4)
            : computeWallCoords(placeCoord, placeCoord, 4);
        } else if (p.voxelToolMode === 'stairs') {
          previewCoords = p.pendingAnchor
            ? computeStairsCoords(p.pendingAnchor, placeCoord)
            : [placeCoord];
        } else if (p.voxelToolMode === 'fill') {
          previewCoords = p.pendingAnchor
            ? computeBoxCoords(p.pendingAnchor, placeCoord, 360).coords
            : [placeCoord];
        } else if (p.voxelToolMode === 'demolish_area') {
          previewHex = '#EF4444';
          previewCoords = p.pendingAnchor
            ? computeBoxCoords(p.pendingAnchor, breakCoord, 360).coords
            : [breakCoord];
        } else if (p.voxelToolMode === 'copy') {
          previewHex = '#A855F7';
          previewCoords = p.pendingAnchor
            ? computeBoxCoords(p.pendingAnchor, breakCoord, 360).coords
            : [breakCoord];
        } else if (p.voxelToolMode === 'paste' && p.copyPattern.length > 0) {
          previewHex = '#A855F7';
          previewCoords = applyPastePattern(placeCoord, p.copyPattern);
        }

        const count = Math.min(360, previewCoords.length);
        if (lastGhostCountRef.current !== count) {
          lastGhostCountRef.current = count;
          p.onGhostPreviewCountChange?.(count);
        }
        if (count > 0) {
          (gp.material as THREE.MeshBasicMaterial).color.set(previewHex);
          for (let i = 0; i < count; i++) {
            const pc = previewCoords[i];
            _dummy.position.set(pc.x + 0.5, voxelWyToWorldMinY(pc.y) + 0.5, pc.z + 0.5);
            _dummy.scale.setScalar(1);
            _dummy.updateMatrix();
            gp.setMatrixAt(i, _dummy.matrix);
          }
          gp.count = count;
          gp.instanceMatrix.needsUpdate = true;
          gp.visible = true;
        } else {
          gp.visible = false;
        }
        return;
      }
      gp.visible = false;
      vo.visible = false;
      if (lastGhostCountRef.current !== 0) {
        lastGhostCountRef.current = 0;
        p.onGhostPreviewCountChange?.(0);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      fpDragging = false;
      if (draggedBuildingId) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        if (raycaster.ray.intersectPlane(_dragPlane, _dragIntersect)) {
          const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
          if (dist > 10) {
            const nx = Math.round(THREE.MathUtils.clamp(_dragIntersect.x, -18, 18));
            const nz = Math.round(THREE.MathUtils.clamp(_dragIntersect.z, -18, 18));
            propsRef.current.onMoveBuilding(draggedBuildingId, nx, nz);
          }
        }
        draggedBuildingId = null;
        controls.enabled = true;
        return;
      }

      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 8) return;

      const p = propsRef.current;
      if (p.hasModalOpen) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      // Interactive Move-Mode Ground Placement Completion
      if (p.movingInspectItem && !p.isMainMenu && e.button === 0) {
        if (raycaster.ray.intersectPlane(_dragPlane, _dragIntersect)) {
          const nx = Number(THREE.MathUtils.clamp(_dragIntersect.x, -42, 42).toFixed(1));
          const nz = Number(THREE.MathUtils.clamp(_dragIntersect.z, -42, 42).toFixed(1));
          const ny = Number(sampleTerrainWithBridge(nx, nz, p.worldId, p.activeWorldStage, 0).toFixed(2));
          p.onCompleteWorldMove?.(p.movingInspectItem.id, [nx, ny, nz]);
          if (moveGhostMarkerRef.current) moveGhostMarkerRef.current.visible = false;
          renderer.domElement.style.cursor = 'default';
          return;
        }
      }

      if (p.worldId === 'block_workshop' && !p.isMainMenu) {
        const vHits = raycaster.intersectObjects(voxelGroup.children, true);
        const vHit = vHits[0];
        const wgHits = worldGroupRef.current
          ? raycaster.intersectObjects(worldGroupRef.current.children, true)
          : [];
        const wgEntityHit = wgHits.find((h) => {
          let obj: THREE.Object3D | null = h.object;
          while (obj && !obj.userData.interactiveType) obj = obj.parent;
          return Boolean(obj && obj.userData.interactiveType !== 'ground');
        });

        // Prefer living entities (animals, rideable horse, magic carpet, stars) when closer or no voxel hit
        if (wgEntityHit && (!vHit || wgEntityHit.distance <= vHit.distance + 0.15)) {
          let obj: THREE.Object3D | null = wgEntityHit.object;
          while (obj && !obj.userData.interactiveType) obj = obj.parent;
          if (obj) {
            if (obj.userData.interactiveType === 'bonus_star' && obj.userData.starId) {
              collectStarItem(obj.userData.starId);
              return;
            }
            if (handleRichObjectInteraction(obj, wgEntityHit.point)) {
              return;
            }
          }
        }

        const hitFace = vHit?.face;
        if (vHit && hitFace) {
          _normalMat.getNormalMatrix(vHit.object.matrixWorld);
          _normalWorld.copy(hitFace.normal).applyMatrix3(_normalMat).normalize();
          const { breakCoord, placeCoord } = resolveVoxelHitCoordinates(vHit.point, _normalWorld);
          const hitVoxelId = p.voxelEngine.getVoxel(breakCoord.x, breakCoord.y, breakCoord.z);
          const heroKey = getControlledHeroKey();
          const hero = getControlledRoot() ?? salim.root;
          const heroCoord = {
            x: Math.floor(hero.position.x),
            y: worldYToVoxelWy(hero.position.y + 0.1),
            z: Math.floor(hero.position.z),
          };

          if (p.onVoxelToolClick) {
            p.onVoxelToolClick({
              breakCoord,
              placeCoord,
              hitVoxelId,
              heroYaw: hero.rotation.y + p.stampRotationOffset,
              heroCoord,
              isRightClick: e.button === 2,
            });
            if (e.button === 2 || p.voxelToolMode === 'break') {
              triggerTransientAnim(heroKey, heroKey === 'safina' ? 'magic_staff' : 'pickaxe', 580);
              spawnDustFnRef.current?.(
                breakCoord.x + 0.5,
                voxelWyToWorldMinY(breakCoord.y) + 0.5,
                breakCoord.z + 0.5,
                8,
                1.0,
              );
            } else {
              triggerTransientAnim(heroKey, heroKey === 'safina' ? 'magic_staff' : 'hammer', 580);
              spawnJoyBurstFnRef.current?.(
                placeCoord.x + 0.5,
                voxelWyToWorldMinY(placeCoord.y) + 0.6,
                placeCoord.z + 0.5,
                8,
              );
            }
            return;
          }

          // Fallback direct handlers if onVoxelToolClick is omitted
          if (e.button === 2 || p.voxelToolMode === 'break') {
            if (hitVoxelId !== 0 && breakCoord.y >= 1) {
              p.onBreakVoxelAt(breakCoord.x, breakCoord.y, breakCoord.z);
              audioService.playBlockBreak();
              spawnDustFnRef.current?.(
                breakCoord.x + 0.5,
                voxelWyToWorldMinY(breakCoord.y) + 0.5,
                breakCoord.z + 0.5,
                8,
                1.0,
              );
            }
            return;
          }

          if (p.voxelToolMode === 'eyedropper') {
            if (hitVoxelId !== 0) {
              p.onPickVoxelId(hitVoxelId);
              audioService.playClick();
            }
            return;
          }

          const overlapsHero =
            isVoxelSolid(p.activeVoxelId) &&
            placeCoord.x === heroCoord.x &&
            placeCoord.z === heroCoord.z &&
            (placeCoord.y === heroCoord.y || placeCoord.y === heroCoord.y + 1);

          if (!overlapsHero && placeCoord.y >= 1 && placeCoord.y < CHUNK_HEIGHT) {
            p.onPlaceVoxelAt(placeCoord.x, placeCoord.y, placeCoord.z);
            audioService.playBlockPlace();
            spawnJoyBurstFnRef.current?.(
              placeCoord.x + 0.5,
              voxelWyToWorldMinY(placeCoord.y) + 0.6,
              placeCoord.z + 0.5,
              8,
            );
          }
          return;
        }
      }

      const hits = raycaster.intersectObjects(scene.children, true);
      if (hits.length === 0) return;

      for (const hit of hits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj && !obj.userData.interactiveType) {
          obj = obj.parent;
        }
        if (!obj) continue;

        const kind = obj.userData.interactiveType as string;
        if (kind === 'bonus_star' && obj.userData.starId) {
          collectStarItem(obj.userData.starId);
          return;
        }
        if (kind === 'building') {
          triggerBounce(obj);
          const inspectBld = buildInspectableFromObject(obj, p.worldId);
          if (inspectBld) {
            p.onInspectCandidate?.(inspectBld, e.shiftKey || e.button === 2);
          }
          p.onSelectBuilding(obj.userData.buildingId ?? null);
          return;
        }
        if (handleRichObjectInteraction(obj, hit.point, e.shiftKey || e.button === 2)) {
          return;
        }
        if (kind === 'ground' && !p.isMainMenu) {
          clickTargetRef.current = new THREE.Vector3(
            THREE.MathUtils.clamp(hit.point.x, -64, 64),
            0,
            THREE.MathUtils.clamp(hit.point.z, -64, 64),
          );
          p.onSelectBuilding(null);
          p.onInspectCandidate?.(null, false);
          return;
        }
      }
    };

    const onPointerCancel = () => {
      fpDragging = false;
      draggedBuildingId = null;
      controls.enabled = true;
    };

    const onWheel = (e: WheelEvent) => {
      const p = propsRef.current;
      if (
        !p.isMainMenu &&
        p.worldId === 'block_workshop' &&
        (p.cameraMode === 'first_person' || e.shiftKey) &&
        Math.abs(e.deltaY) > 2
      ) {
        e.preventDefault();
        p.onHotbarWheelDelta?.(e.deltaY > 0 ? 1 : -1);
      }
    };

    renderer.domElement.addEventListener('contextmenu', onContextMenu);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('pointerup', onPointerCancel);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth || window.visualViewport?.width || window.innerWidth);
      const h = Math.max(1, container.clientHeight || window.visualViewport?.height || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const orientationTimers: number[] = [];
    const onOrientationChange = () => {
      onResize();
      orientationTimers.push(window.setTimeout(onResize, 120));
      orientationTimers.push(window.setTimeout(onResize, 320));
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onOrientationChange);
    window.visualViewport?.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      const p = propsRef.current;

      // Update swaying grass blades & PBR water wave shaders
      updateShaderUniforms(elapsed, dt);

      let inputX = p.hasModalOpen ? 0 : moveVectorRef.current.x;
      let inputZ = p.hasModalOpen ? 0 : moveVectorRef.current.z;
      if (!p.hasModalOpen) {
        if (keys['KeyW'] || keys['ArrowUp']) inputZ -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) inputZ += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) inputX -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) inputX += 1;
      }

      const activeKey = getControlledHeroKey();
      const activeHero = activeKey === 'safina' ? safina.root : salim.root;
      const hc = p.heroCustomization;
      const showSalim = hc ? hc.showSalim : p.playMode === 'salim' || p.playMode === 'together';
      const showSafina = hc ? hc.showSafina : p.playMode === 'safina' || p.playMode === 'together';
      const companionHero =
        activeKey === 'safina'
          ? showSalim
            ? salim.root
            : null
          : showSafina
            ? safina.root
            : null;
      const refs = animRefsRef.current;

      // Vertical jump integration with anticipation crouch -> air stretch -> landing squash
      const jp = jumpPhysicsRef.current;
      if (jp.phase === 'crouch') {
        jp.crouchTimer -= dt;
        jp.squashY = THREE.MathUtils.damp(jp.squashY, 0.8, 22, dt);
        if (jp.crouchTimer <= 0) {
          const hasJetWings = p.equippedToolId === 'jet_wings';
          jp.phase = 'air';
          jp.vy = hasJetWings ? 10.6 : 7.6;
          jp.squashY = 1.18;
          audioService.playJump();
          spawnDustFnRef.current?.(activeHero.position.x, activeHero.position.y, activeHero.position.z, 5, 0.8);
        }
      } else if (jp.phase === 'air' || jp.y > 0 || jp.vy > 0) {
        const grav = p.equippedToolId === 'jet_wings' && jp.vy < 0 ? 8.2 : 19.5;
        jp.y += jp.vy * dt;
        jp.vy -= grav * dt;
        jp.squashY = THREE.MathUtils.damp(jp.squashY, jp.vy > 0 ? 1.12 : 0.95, 10, dt);
        if (jp.y <= 0) {
          jp.y = 0;
          jp.vy = 0;
          jp.phase = 'idle';
          jp.squashY = 0.78;
          triggerTransientAnim(activeKey, 'land', 260);
          triggerBounce(activeHero);
          audioService.playLand();
          spawnDustFnRef.current?.(activeHero.position.x, activeHero.position.y, activeHero.position.z, 7, 1.15);
        }
      } else {
        jp.squashY = THREE.MathUtils.damp(jp.squashY, 1, 13, dt);
      }

      // Update Backpack Tool effects: Lantern Light & Compass Pointer
      if (lanternLightRef.current) {
        const lanternOn = !p.isMainMenu && p.equippedToolId === 'magic_lantern';
        lanternLightRef.current.intensity = lanternOn ? 3.2 : 0;
        lanternLightRef.current.position.set(
          activeHero.position.x,
          activeHero.position.y + 1.85,
          activeHero.position.z,
        );
      }
      if (compassPointerRef.current) {
        const compassOn = !p.isMainMenu && p.equippedToolId === 'explorer_key_compass';
        let targetObj: THREE.Object3D | null = null;
        if (compassOn && refs) {
          const uncollected = refs.collectibles.find((c) => !c.collected);
          if (uncollected) targetObj = uncollected.mesh;
          else if (refs.questHotspots[0]) targetObj = refs.questHotspots[0].mesh;
        }
        if (compassOn && targetObj) {
          compassPointerRef.current.visible = true;
          compassPointerRef.current.position.set(
            activeHero.position.x,
            activeHero.position.y + 2.7 + Math.sin(elapsed * 4) * 0.12,
            activeHero.position.z,
          );
          compassPointerRef.current.lookAt(
            targetObj.position.x,
            activeHero.position.y + 2.7,
            targetObj.position.z,
          );
          compassPointerRef.current.rotateX(Math.PI / 2);
        } else {
          compassPointerRef.current.visible = false;
        }
      }
      if (ghostInstancedRef.current && p.worldId !== 'block_workshop') {
        ghostInstancedRef.current.visible = false;
      }
      if (anchorMarkerRef.current) {
        if (!p.isMainMenu && p.worldId === 'block_workshop' && p.pendingAnchor) {
          anchorMarkerRef.current.visible = true;
          anchorMarkerRef.current.position.set(
            p.pendingAnchor.x + 0.5,
            voxelWyToWorldMinY(p.pendingAnchor.y) + 0.5,
            p.pendingAnchor.z + 0.5,
          );
          anchorMarkerRef.current.rotation.y = elapsed * 1.4;
        } else {
          anchorMarkerRef.current.visible = false;
        }
      }
      if (voxelOutlineRef.current && p.worldId !== 'block_workshop') {
        voxelOutlineRef.current.visible = false;
      }

      const isVoxelMode = !p.isMainMenu && p.worldId === 'block_workshop';
      const isFreeFlyCam = !p.isMainMenu && p.cameraMode === 'free_fly';
      const inputMag = Math.hypot(inputX, inputZ);
      const isSprinting = Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || inputMag > 0.88);
      let isMoving = false;
      if (!p.isMainMenu) {
        const driveVehicle = isDrivingRef.current
          ? (activeDrivenRef.current ?? refs?.drivableVehicle)
          : undefined;
        const controlledEntity = driveVehicle ?? activeHero;
        const moveSpeed = driveVehicle
          ? 9.6
          : p.isFlying
            ? 10.6
            : isSprinting
              ? 7.4
              : 5.4;

        if ((driveVehicle && activeDrivenRef.current === refs?.drivableVehicle) || p.cameraMode === 'first_person') {
          activeHero.visible = false;
          if (companionHero) {
            companionHero.visible = p.cameraMode !== 'first_person';
          }
        } else {
          salim.root.visible = showSalim;
          safina.root.visible = showSafina;
        }

        if (isFreeFlyCam) {
          // Move camera independently while keeping hero safely grounded
          camera.getWorldDirection(_camForward);
          _camForward.y = 0;
          if (_camForward.lengthSq() < 0.0001) _camForward.set(0, 0, -1);
          _camForward.normalize();
          _camRight.set(-_camForward.z, 0, _camForward.x);
          freeCamPosRef.current
            .addScaledVector(_camRight, inputX * dt * 13)
            .addScaledVector(_camForward, -inputZ * dt * 13);
          let flyCamY = verticalFlyInputRef.current;
          if (keys['Space']) flyCamY += 1;
          if (keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyQ']) flyCamY -= 1;
          freeCamPosRef.current.y = THREE.MathUtils.clamp(
            freeCamPosRef.current.y + flyCamY * dt * 10,
            -13,
            50,
          );
        } else if (!p.isMainMenu && craneStateRef.current.active && refs?.craneRig) {
          // Crane Operator Controls: A/D slew, W/S trolley radius, Space/Shift hook height
          const cs = craneStateRef.current;
          cs.slewAngle -= inputX * dt * 1.15;
          cs.trolleyRadius = THREE.MathUtils.clamp(cs.trolleyRadius - inputZ * dt * 3.4, 2.2, 8.0);
          let hookDir = verticalFlyInputRef.current;
          if (keys['Space']) hookDir -= 1;
          if (keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyQ']) hookDir += 1;
          cs.hookDrop = THREE.MathUtils.clamp(cs.hookDrop + hookDir * dt * 3.6, 0.8, 6.2);
          activeHero.position.set(CONSTRUCTION_CRANE_ORIGIN.x + 1.8, 0, CONSTRUCTION_CRANE_ORIGIN.z + 1.8);
          activeHero.lookAt(CONSTRUCTION_CRANE_ORIGIN.x, 0, CONSTRUCTION_CRANE_ORIGIN.z);
        } else if (Math.abs(inputX) > 0.05 || Math.abs(inputZ) > 0.05) {
          clickTargetRef.current = null;
          if (p.cameraMode !== 'top_down') {
            // Camera-relative horizontal movement for intuitive desktop & mobile 3D steering
            camera.getWorldDirection(_camForward);
            _camForward.y = 0;
            if (_camForward.lengthSq() < 0.0001) _camForward.set(0, 0, -1);
            _camForward.normalize();
            _camRight.set(-_camForward.z, 0, _camForward.x);
            _moveDir
              .set(0, 0, 0)
              .addScaledVector(_camRight, inputX)
              .addScaledVector(_camForward, -inputZ)
              .normalize();
          } else {
            _moveDir.set(inputX, 0, inputZ).normalize();
          }

          const bound = isVoxelMode ? 512 : 64;
          const nextX = THREE.MathUtils.clamp(
            controlledEntity.position.x + _moveDir.x * dt * moveSpeed,
            -bound,
            bound,
          );
          const nextZ = THREE.MathUtils.clamp(
            controlledEntity.position.z + _moveDir.z * dt * moveSpeed,
            -bound,
            bound,
          );

          if (isVoxelMode && !p.isFlying && driveVehicle?.userData.vehicleKind !== 'magic_carpet') {
            const supportX = p.voxelEngine.getSupportSurfaceY(nextX, controlledEntity.position.z, controlledEntity.position.y);
            const blockedX = p.voxelEngine.isCylinderBlocked(nextX, supportX, controlledEntity.position.z);
            if (!blockedX) controlledEntity.position.x = nextX;

            const supportZ = p.voxelEngine.getSupportSurfaceY(controlledEntity.position.x, nextZ, controlledEntity.position.y);
            const blockedZ = p.voxelEngine.isCylinderBlocked(controlledEntity.position.x, supportZ, nextZ);
            if (!blockedZ) controlledEntity.position.z = nextZ;
          } else {
            const obs = refs?.obstacles ?? [];
            const colR = driveVehicle ? 0.85 : 0.44;
            const isBlockedAt = (tx: number, tz: number) =>
              obs.some((o) => Math.hypot(tx - o.x, tz - o.z) < o.radius + colR);
            if (!isBlockedAt(nextX, controlledEntity.position.z)) {
              controlledEntity.position.x = nextX;
            }
            if (!isBlockedAt(controlledEntity.position.x, nextZ)) {
              controlledEntity.position.z = nextZ;
            }
          }

          controlledEntity.rotation.y = Math.atan2(_moveDir.x, _moveDir.z);
          isMoving = true;
        } else if (clickTargetRef.current) {
          _targetPos.copy(clickTargetRef.current).sub(controlledEntity.position);
          _targetPos.y = 0;
          if (_targetPos.length() > 0.25) {
            _targetPos.normalize();
            const stepX = controlledEntity.position.x + _targetPos.x * dt * moveSpeed;
            const stepZ = controlledEntity.position.z + _targetPos.z * dt * moveSpeed;
            const obs = refs?.obstacles ?? [];
            const colR = driveVehicle ? 0.85 : 0.44;
            const isBlockedAt = (tx: number, tz: number) =>
              obs.some((o) => Math.hypot(tx - o.x, tz - o.z) < o.radius + colR);
            if (!isBlockedAt(stepX, controlledEntity.position.z)) {
              controlledEntity.position.x = stepX;
            }
            if (!isBlockedAt(controlledEntity.position.x, stepZ)) {
              controlledEntity.position.z = stepZ;
            }
            controlledEntity.rotation.y = Math.atan2(_targetPos.x, _targetPos.z);
            isMoving = true;
          } else {
            clickTargetRef.current = null;
          }
        } else if (p.isSpeaking && !driveVehicle) {
          const toCamX = camera.position.x - activeHero.position.x;
          const toCamZ = camera.position.z - activeHero.position.z;
          const lookAngle = Math.atan2(toCamX, toCamZ);
          activeHero.rotation.y = THREE.MathUtils.damp(activeHero.rotation.y, lookAngle, 5, dt);
        }

        // Sync driving / flight / voxel ground height
        if (driveVehicle) {
          if (driveVehicle.userData.vehicleKind === 'magic_carpet') {
            const baseFloor = sampleTerrainWithBridge(
              driveVehicle.position.x,
              driveVehicle.position.z,
              p.worldId,
              p.activeWorldStage,
              driveVehicle.position.y,
            );
            let carpetDir = verticalFlyInputRef.current;
            if (keys['Space']) carpetDir += 1;
            if (keys['ShiftLeft'] || keys['ShiftRight'] || keys['KeyQ']) carpetDir -= 1;
            driveVehicle.position.y = THREE.MathUtils.clamp(
              Math.max(baseFloor + 0.28, driveVehicle.position.y + carpetDir * dt * 7.5),
              -14,
              46,
            );
            activeHero.position.set(
              driveVehicle.position.x,
              driveVehicle.position.y + 0.16,
              driveVehicle.position.z,
            );
            activeHero.rotation.y = driveVehicle.rotation.y;
          } else {
            driveVehicle.position.y = sampleTerrainWithBridge(
              driveVehicle.position.x,
              driveVehicle.position.z,
              p.worldId,
              p.activeWorldStage,
              driveVehicle.position.y,
            );
            activeHero.position.set(
              driveVehicle.position.x,
              driveVehicle.position.y + (driveVehicle.userData.vehicleKind === 'horse' ? 0.55 : 0),
              driveVehicle.position.z,
            );
            activeHero.rotation.y = driveVehicle.rotation.y;
            const wheels = driveVehicle.userData.wheels as THREE.Object3D[] | undefined;
            if (wheels && isMoving) {
              wheels.forEach((w) => {
                w.rotation.x += dt * 11;
              });
            }
          }
        } else if (p.isFlying && !isFreeFlyCam) {
          let flyDir = verticalFlyInputRef.current;
          if (keys['Space']) flyDir += 1;
          if (
            keys['ShiftLeft'] ||
            keys['ShiftRight'] ||
            keys['KeyQ'] ||
            keys['KeyC'] ||
            keys['ControlLeft'] ||
            keys['ControlRight']
          ) {
            flyDir -= 1;
          }
          const floorY = isVoxelMode
            ? p.voxelEngine.getSupportSurfaceY(activeHero.position.x, activeHero.position.z, activeHero.position.y)
            : sampleTerrainWithBridge(
                activeHero.position.x,
                activeHero.position.z,
                p.worldId,
                p.activeWorldStage,
                activeHero.position.y,
              );
          const nextY = THREE.MathUtils.clamp(activeHero.position.y + flyDir * dt * 8.5, Math.max(-14.5, floorY), 47);
          if (flyDir < 0 && nextY <= floorY + 0.05) {
            activeHero.position.y = floorY;
          } else {
            activeHero.position.y = nextY;
          }
          jp.y = 0;
          jp.vy = 0;
          jp.phase = 'idle';
        } else {
          const targetGroundY = sampleTerrainWithBridge(
            activeHero.position.x,
            activeHero.position.z,
            p.worldId,
            p.activeWorldStage,
            activeHero.position.y,
          );
          if (activeHero.position.y > targetGroundY + 0.08) {
            activeHero.position.y = Math.max(targetGroundY, activeHero.position.y - dt * 12.5);
          } else {
            activeHero.position.y = THREE.MathUtils.damp(activeHero.position.y, targetGroundY, 16, dt);
          }
          if (isMoving && jp.y <= 0.05) {
            jp.dustAccum += dt;
            if (jp.dustAccum >= 0.16) {
              jp.dustAccum = 0;
              spawnDustFnRef.current?.(activeHero.position.x, activeHero.position.y, activeHero.position.z, 1, 0.45);
            }
            const nowAudio = Date.now();
            if (p.worldId !== 'underwater' && nowAudio - lastFootstepAudioRef.current > 360) {
              lastFootstepAudioRef.current = nowAudio;
              audioService.playFootstep(p.worldId === 'dino_valley' ? 'sand' : p.worldId === 'family_city' || p.worldId === 'construction_city' ? 'stone' : 'grass');
            }
          }
        }

        // Accumulate vehicle mission distance ticks while driving
        if (driveVehicle && isMoving) {
          driveDistAccumRef.current += moveSpeed * dt;
          if (driveDistAccumRef.current >= 2.2) {
            const traveled = driveDistAccumRef.current;
            driveDistAccumRef.current = 0;
            const chassisKey = String(driveVehicle.userData.vehicleChassis ?? driveVehicle.userData.vehicleKind ?? 'car');
            p.onVehicleDriveTick?.(chassisKey, traveled);
          }
        }

        // Keep shadow camera centered around hero across expanded 3x outdoor worlds & voxel world
        if (isVoxelMode) {
          const streamX = isFreeFlyCam ? freeCamPosRef.current.x : activeHero.position.x;
          const streamZ = isFreeFlyCam ? freeCamPosRef.current.z : activeHero.position.z;
          syncChunksFnRef.current?.(streamX, streamZ);
          if (worldGroupRef.current) {
            worldGroupRef.current.children.forEach((ch) => {
              if (ch.userData.isSkyFollower) {
                ch.position.x = streamX + (ch.type === 'Mesh' && (ch as THREE.Mesh).geometry.type === 'SphereGeometry' && (ch as THREE.Mesh).position.y > 10 ? 28 : 0);
                ch.position.z = streamZ + (ch.type === 'Mesh' && (ch as THREE.Mesh).geometry.type === 'SphereGeometry' && (ch as THREE.Mesh).position.y > 10 ? -42 : 0);
              }
            });
          }
          keyLight.position.set(streamX + 14, 28, streamZ + 12);
          keyLight.target.position.set(streamX, activeHero.position.y, streamZ);
          keyLight.target.updateMatrixWorld();
        } else if (p.worldId !== 'dino_valley' || !p.dinoCycleAuto) {
          keyLight.position.set(activeHero.position.x + 14, 24, activeHero.position.z + 12);
          keyLight.target.position.set(activeHero.position.x, activeHero.position.y, activeHero.position.z);
          keyLight.target.updateMatrixWorld();
        }

        let companionMoving = false;
        if (companionHero) {
          const sideSign = activeKey === 'safina' ? 1.85 : -1.85;
          const offsetX = activeHero.position.x + sideSign;
          const offsetZ = activeHero.position.z + 0.75;
          const distToTarget = Math.hypot(
            offsetX - companionHero.position.x,
            offsetZ - companionHero.position.z,
          );
          companionMoving = distToTarget > 0.28;
          companionHero.position.x = THREE.MathUtils.damp(companionHero.position.x, offsetX, 3.8, dt);
          companionHero.position.z = THREE.MathUtils.damp(companionHero.position.z, offsetZ, 3.8, dt);
          companionHero.position.y = sampleTerrainWithBridge(
            companionHero.position.x,
            companionHero.position.z,
            p.worldId,
            p.activeWorldStage,
            companionHero.position.y,
          );
          companionHero.rotation.y = THREE.MathUtils.damp(
            companionHero.rotation.y,
            activeHero.rotation.y,
            6,
            dt,
          );
        }

        // Proximity pickup for collectible Bonus Stars, Drive Checkpoints & Nearby Friends
        if (refs) {
          refs.collectibles.forEach((c) => {
            if (!c.collected) {
              const dist = Math.hypot(
                activeHero.position.x - c.mesh.position.x,
                activeHero.position.z - c.mesh.position.z,
              );
              if (dist < 1.55) {
                collectStarItem(c.id);
              }
            } else if (c.collectAnim > 0 && c.collectAnim < 1) {
              c.collectAnim += dt * 2.4;
              c.mesh.position.y += dt * 2.6;
              c.mesh.rotation.y += dt * 14;
              c.mesh.scale.setScalar(Math.max(0.01, 1 - c.collectAnim * 0.9));
              if (c.collectAnim >= 1) {
                c.collectAnim = 0;
                c.mesh.visible = false;
              }
            }
          });

          // Drive / Run checkpoint gates
          refs.checkpoints.forEach((cp) => {
            if (cp.passed) return;
            const checkX = driveVehicle ? driveVehicle.position.x : activeHero.position.x;
            const checkZ = driveVehicle ? driveVehicle.position.z : activeHero.position.z;
            if (Math.hypot(checkX - cp.x, checkZ - cp.z) < 2.4) {
              cp.passed = true;
              const mat = cp.ring.material as THREE.MeshStandardMaterial;
              mat.color.setHex(0x10b981);
              mat.emissive.setHex(0x10b981);
              mat.emissiveIntensity = 1.4;
              spawnJoyBurstFnRef.current?.(cp.x, 1.5, cp.z, 18);
              localSparkleUntilRef.current = Math.max(localSparkleUntilRef.current, Date.now() + 1200);
              propsRef.current.onCheckpointReached?.(cp.id);
            }
          });

          // Nearest friendly villager/animal proximity check (throttled every ~140ms)
          const nowMs = Date.now();
          if (nowMs - lastProximityCheckRef.current > 140) {
            lastProximityCheckRef.current = nowMs;
            let closestFriend: THREE.Group | null = null;
            let bestDist = 3.8;
            for (const f of refs.friends) {
              const dist = Math.hypot(
                activeHero.position.x - f.position.x,
                activeHero.position.z - f.position.z,
              );
              if (dist < bestDist) {
                bestDist = dist;
                closestFriend = f;
              }
            }
            const nextId = (closestFriend?.userData.friendId as string | undefined) ?? null;
            if (nextId !== lastNearbyFriendIdRef.current) {
              lastNearbyFriendIdRef.current = nextId;
              if (closestFriend && nextId) {
                const eType =
                  (closestFriend.userData.interactiveType as
                    | 'villager'
                    | 'animal'
                    | 'settled_animal'
                    | undefined) ?? 'animal';
                propsRef.current.onNearbyFriendChange?.({
                  friendId: nextId,
                  spec: closestFriend.userData.friendSpec,
                  ruName: closestFriend.userData.ruName ?? '',
                  kzName: closestFriend.userData.kzName ?? '',
                  entityType: eType,
                  source: 'proximity',
                });
              } else {
                propsRef.current.onNearbyFriendChange?.(null);
              }
            }
          }

          // Interactive Crane Rig visuals + held cargo tracking
          if (refs.craneRig) {
            const cs = craneStateRef.current;
            updateCraneRigVisuals(
              refs.craneRig,
              cs.slewAngle,
              cs.trolleyRadius,
              cs.hookDrop,
              Boolean(cs.heldCrateId),
              elapsed,
            );
            if (cs.heldCrateId) {
              const crateMesh = refs.craneCrates.find((m) => m.userData.crateId === cs.heldCrateId);
              if (crateMesh) {
                refs.craneRig.hookGroup.getWorldPosition(_hookWorldPos);
                crateMesh.position.set(_hookWorldPos.x, Math.max(0.05, _hookWorldPos.y - 1.1), _hookWorldPos.z);
              }
            }
          }

          // Police car flashing emergency lights + Patrol pickup/delivery proximity
          if (refs.policeCar) {
            const lights = refs.policeCar.userData.sirenLights as
              | { redMat: THREE.MeshStandardMaterial; blueMat: THREE.MeshStandardMaterial }
              | undefined;
            if (lights) {
              const sirenFlash = policeStateRef.current.sirenOn;
              const phase = Math.floor(elapsed * 8) % 2 === 0;
              lights.redMat.emissiveIntensity = sirenFlash ? (phase ? 2.4 : 0.25) : 0.45;
              lights.blueMat.emissiveIntensity = sirenFlash ? (!phase ? 2.4 : 0.25) : 0.45;
            }
            const checkerX = driveVehicle ? driveVehicle.position.x : activeHero.position.x;
            const checkerZ = driveVehicle ? driveVehicle.position.z : activeHero.position.z;
            if (!policeStateRef.current.carryingItemId) {
              refs.patrolItems.forEach((pm) => {
                if (!pm.visible) return;
                if (Math.hypot(checkerX - pm.position.x, checkerZ - pm.position.z) < 2.0) {
                  policeStateRef.current.carryingItemId = pm.userData.patrolItemId as string;
                  pm.visible = false;
                  audioService.playHappyPet();
                  spawnJoyBurstFnRef.current?.(pm.position.x, 1.0, pm.position.z, 14);
                  p.onPoliceStateChange?.({ ...policeStateRef.current });
                }
              });
            } else {
              const distPost = Math.hypot(
                checkerX - POLICE_STATION_DROP_POS.x,
                checkerZ - POLICE_STATION_DROP_POS.z,
              );
              if (distPost < 3.0) {
                const deliveredId = policeStateRef.current.carryingItemId;
                policeStateRef.current.carryingItemId = null;
                audioService.playPoliceSiren();
                spawnJoyBurstFnRef.current?.(POLICE_STATION_DROP_POS.x, 1.5, POLICE_STATION_DROP_POS.z, 22);
                p.onPoliceStateChange?.({ ...policeStateRef.current });
                p.onPatrolItemDelivered?.(deliveredId);
              }
            }
          }

          // Near-water fishing zone proximity + bobber animation
          const spot = FISHING_SPOTS.find(
            (s) =>
              s.worldId === p.worldId &&
              Math.hypot(activeHero.position.x - s.x, activeHero.position.z - s.z) <= s.radius,
          );
          const nearNow = Boolean(spot);
          if (nearNow !== fishingStateRef.current.nearWater) {
            fishingStateRef.current.nearWater = nearNow;
            p.onFishingStateChange?.({
              phase: fishingStateRef.current.phase,
              nearWater: nearNow,
            });
          }
          if (fishingBobberRef.current && fishingBobberRef.current.visible) {
            const bobYOffset =
              fishingStateRef.current.phase === 'bite'
                ? Math.sin(elapsed * 22) * 0.14 - 0.08
                : Math.sin(elapsed * 3.5) * 0.04;
            fishingBobberRef.current.position.y += bobYOffset * dt * 8;
            const rip = fishingBobberRef.current.userData.ripple as THREE.Mesh | undefined;
            if (rip) {
              const s = 1 + (Math.sin(elapsed * (fishingStateRef.current.phase === 'bite' ? 14 : 4)) + 1) * 0.35;
              rip.scale.setScalar(s);
            }
          }

          // Deep Underwater Atmosphere, Bioluminescence, Helper-Fish & Shark Stealth AI
          if (p.worldId === 'underwater') {
            const depthT = THREE.MathUtils.clamp((-activeHero.position.z - 4) / 36, 0, 1);
            const fog = scene.fog as THREE.FogExp2 | null;
            if (fog) {
              const rCol = THREE.MathUtils.lerp(0.055, 0.015, depthT);
              const gCol = THREE.MathUtils.lerp(0.64, 0.12, depthT);
              const bCol = THREE.MathUtils.lerp(0.91, 0.25, depthT);
              fog.color.setRGB(rCol, gCol, bCol);
              fog.density = 0.011 + depthT * 0.018;
              if (scene.background instanceof THREE.Color) {
                scene.background.setRGB(rCol, gCol, bCol);
              }
            }
            hemiLight.intensity = 0.85 - depthT * 0.56;
            keyLight.intensity = 1.4 - depthT * 0.92;
            refs.bioluminescentMats.forEach((bm) => {
              bm.emissiveIntensity = 0.35 + depthT * 1.45 + Math.sin(elapsed * 2.5) * 0.12;
            });
            const subLit = isDrivingRef.current && activeDrivenRef.current?.userData.vehicleChassis === 'sub';
            if (refs.subSpotlight) {
              refs.subSpotlight.intensity = subLit ? 6.0 : 1.2 + depthT * 2.2;
            }
            if (refs.helperFish) {
              const tx = activeHero.position.x + 1.4;
              const tz = activeHero.position.z - 0.5;
              const ty = activeHero.position.y + 1.2 + Math.sin(elapsed * 2.4) * 0.22;
              refs.helperFish.position.x = THREE.MathUtils.damp(refs.helperFish.position.x, tx, 4, dt);
              refs.helperFish.position.z = THREE.MathUtils.damp(refs.helperFish.position.z, tz, 4, dt);
              refs.helperFish.position.y = THREE.MathUtils.damp(refs.helperFish.position.y, ty, 4, dt);
              refs.helperFish.rotation.y = activeHero.rotation.y;
            }
            const heroHiddenInKelp = refs.kelpHidingSpots.some(
              (ks) => Math.hypot(activeHero.position.x - ks.x, activeHero.position.z - ks.z) < ks.radius,
            );
            refs.sharks.forEach((sh) => {
              const distH = Math.hypot(activeHero.position.x - sh.position.x, activeHero.position.z - sh.position.z);
              const attractRange = subLit ? 18 : 11;
              if (!heroHiddenInKelp && distH < attractRange && distH > 2.6) {
                const dx = (activeHero.position.x - sh.position.x) / distH;
                const dz = (activeHero.position.z - sh.position.z) / distH;
                sh.position.x += dx * dt * (subLit ? 3.2 : 2.1);
                sh.position.z += dz * dt * (subLit ? 3.2 : 2.1);
                sh.rotation.y = Math.atan2(dx, dz);
                sh.userData.excitedUntil = Date.now() + 600;
              } else {
                const ox = (sh.userData.patrolOriginX as number | undefined) ?? sh.position.x;
                const oz = (sh.userData.patrolOriginZ as number | undefined) ?? sh.position.z;
                const phase = (sh.userData.patrolPhase as number | undefined) ?? 0;
                const px = ox + Math.cos(elapsed * 0.45 + phase) * 6.5;
                const pz = oz + Math.sin(elapsed * 0.45 + phase) * 5.0;
                const dx = px - sh.position.x;
                const dz = pz - sh.position.z;
                if (Math.hypot(dx, dz) > 0.05) {
                  sh.rotation.y = Math.atan2(dx, dz);
                }
                sh.position.x = THREE.MathUtils.damp(sh.position.x, px, 2.4, dt);
                sh.position.z = THREE.MathUtils.damp(sh.position.z, pz, 2.4, dt);
              }
            });
            const nowUw = Date.now();
            if (isMoving && nowUw - lastUnderwaterAudioRef.current > 1800) {
              lastUnderwaterAudioRef.current = nowUw;
              audioService.playUnderwaterBubble();
              audioService.playOceanAmbienceStep();
            }
          }

          // Dino Valley Live Continuous Day/Night Cycle & Ambient Safari Audio
          if (p.worldId === 'dino_valley') {
            if (p.dinoCycleAuto) {
              dinoCycleRef.current = (dinoCycleRef.current + dt * 0.042) % 1;
              const theta = dinoCycleRef.current * Math.PI * 2;
              const sunElev = Math.sin(theta);
              const nightT = THREE.MathUtils.clamp(-sunElev * 1.35, 0, 1);
              const duskT = THREE.MathUtils.clamp(1 - Math.abs(sunElev) * 2.8, 0, 1);
              const dayR = 0.77; const dayG = 0.92; const dayB = 0.98;
              const duskR = 0.98; const duskG = 0.62; const duskB = 0.36;
              const nightR = 0.06; const nightG = 0.09; const nightB = 0.22;
              const rSky = THREE.MathUtils.lerp(THREE.MathUtils.lerp(dayR, duskR, duskT), nightR, nightT);
              const gSky = THREE.MathUtils.lerp(THREE.MathUtils.lerp(dayG, duskG, duskT), nightG, nightT);
              const bSky = THREE.MathUtils.lerp(THREE.MathUtils.lerp(dayB, duskB, duskT), nightB, nightT);
              if (scene.background instanceof THREE.Color) {
                scene.background.setRGB(rSky, gSky, bSky);
              }
              if (scene.fog instanceof THREE.FogExp2) {
                scene.fog.color.setRGB(rSky, gSky, bSky);
                scene.fog.density = 0.0105 + nightT * 0.008;
              }
              keyLight.position.set(
                activeHero.position.x + Math.cos(theta) * 24,
                Math.max(4, 14 + sunElev * 14),
                activeHero.position.z + 12,
              );
              keyLight.target.position.set(activeHero.position.x, activeHero.position.y, activeHero.position.z);
              keyLight.target.updateMatrixWorld();
              keyLight.intensity = 1.6 - nightT * 1.18;
              keyLight.color.setRGB(1.0 - nightT * 0.42, 0.95 - duskT * 0.22 - nightT * 0.22, 0.84 + nightT * 0.16);
              hemiLight.intensity = 0.8 - nightT * 0.5;
              refs.biocrystalMats.forEach((cm) => {
                cm.emissiveIntensity = 0.55 + nightT * 2.1 + Math.sin(elapsed * 3) * 0.15;
              });
            }
            const nowDino = Date.now();
            if (isMoving && nowDino - lastDinoAudioRef.current > 3600) {
              const closePredator = refs.animals.find(
                (an) =>
                  (an.userData.animalKind === 'trex' || an.userData.animalKind === 'velociraptor' || an.userData.animalKind === 'triceratops') &&
                  Math.hypot(activeHero.position.x - an.position.x, activeHero.position.z - an.position.z) < 5.5,
              );
              if (closePredator) {
                lastDinoAudioRef.current = nowDino;
                audioService.playDinoRoar();
              } else {
                lastDinoAudioRef.current = nowDino;
                audioService.playTwigSnap();
              }
            }
          }

          // Deep Exploration Quest proximity auto-collection
          for (const hq of deepHotspotsRef.current) {
            if (!hq.visible) continue;
            const checkX = driveVehicle ? driveVehicle.position.x : activeHero.position.x;
            const checkZ = driveVehicle ? driveVehicle.position.z : activeHero.position.z;
            if (Math.hypot(checkX - hq.position.x, checkZ - hq.position.z) < 2.2) {
              hq.visible = false;
              const deepW = hq.userData.deepWorld as 'underwater' | 'dino_valley';
              const qId = hq.userData.deepQuestId as string;
              if (deepW === 'underwater') audioService.playSonarPing();
              else audioService.playDinoRoar();
              spawnJoyBurstFnRef.current?.(hq.position.x, hq.position.y + 1.4, hq.position.z, 22);
              p.onDeepQuestComplete?.(deepW, qId);
            }
          }
        }
      }

      // Squash & stretch spring animation for ordinary world objects
      for (let i = activeBouncesRef.current.length - 1; i >= 0; i--) {
        const bt = activeBouncesRef.current[i];
        bt.age += dt;
        if (bt.age > 0.55) {
          bt.obj.scale.copy(bt.baseScale);
          activeBouncesRef.current.splice(i, 1);
        } else {
          const wave = Math.sin(bt.age * Math.PI * 3.6) * (1 - bt.age / 0.55) * 0.18;
          bt.obj.scale.set(
            bt.baseScale.x * (1 - wave * 0.6),
            bt.baseScale.y * (1 + wave),
            bt.baseScale.z * (1 - wave * 0.6),
          );
        }
      }

      // Animate falling fruits with ground bounce
      for (let i = fallingFruitsRef.current.length - 1; i >= 0; i--) {
        const ff = fallingFruitsRef.current[i];
        ff.age += dt;
        ff.vy -= 14 * dt;
        ff.mesh.position.y += ff.vy * dt;
        if (ff.mesh.position.y <= ff.groundY) {
          ff.mesh.position.y = ff.groundY;
          ff.vy = Math.abs(ff.vy) > 1.2 ? -ff.vy * 0.45 : 0;
        }
        if (ff.age > 6.5) {
          ff.mesh.scale.setScalar(Math.max(0.01, ff.mesh.scale.x - dt * 2));
          if (ff.mesh.scale.x <= 0.05) {
            ff.mesh.parent?.remove(ff.mesh);
            ff.mesh.geometry.dispose();
            (ff.mesh.material as THREE.Material).dispose();
            fallingFruitsRef.current.splice(i, 1);
          }
        }
      }

      // Animate opening chest lids & blooming petals
      openedChestsRef.current.forEach((lid) => {
        lid.rotation.x = THREE.MathUtils.damp(lid.rotation.x, -1.7, 7, dt);
      });
      bloomedFlowersRef.current.forEach((petals) => {
        petals.forEach((petal) => {
          petal.rotation.z = THREE.MathUtils.damp(petal.rotation.z, 0.08, 7, dt);
        });
      });

      const nowTs = Date.now();
      const mapLegacySalimAction = (): HeroAnimationAction => {
        const tSalim = heroTransientAnimRef.current.salim;
        if (tSalim.until > nowTs) return tSalim.action;
        if (p.salimAnimAction && p.salimAnimAction !== 'idle') return p.salimAnimAction;
        const legAct = p.robosaurState.action;
        if (legAct === 'dance') return 'dance';
        if (legAct === 'cheer' || legAct === 'laugh') return 'joy';
        if (legAct === 'explain') return 'think';
        if (legAct === 'jump') return 'jump';
        if (p.carriedItem && activeKey === 'salim') return 'carry';
        if (p.isMainMenu) return 'carry';
        return 'idle';
      };

      const mapLegacySafinaAction = (): HeroAnimationAction => {
        const tSafina = heroTransientAnimRef.current.safina;
        if (tSafina.until > nowTs) return tSafina.action;
        if (p.safinaAnimAction && p.safinaAnimAction !== 'idle') return p.safinaAnimAction;
        if (p.carriedItem && activeKey === 'safina') return 'carry';
        const legAct = p.lumiState.action;
        if (legAct === 'magic') return 'magic_staff';
        if (legAct === 'dance' || legAct === 'sing') return 'dance';
        if (legAct === 'wave') return 'wave';
        if (legAct === 'explain') return 'think';
        return 'idle';
      };

      const salimIsControlled = activeKey === 'salim';
      const safinaIsControlled = activeKey === 'safina';
      const companionMovedRecently =
        companionHero !== null &&
        Math.hypot(
          companionHero.position.x - (activeHero.position.x + (activeKey === 'safina' ? 1.85 : -1.85)),
          companionHero.position.z - (activeHero.position.z + 0.75),
        ) > 0.35;

      const isSwimmingNow = !p.isMainMenu && p.worldId === 'underwater' && !isDrivingRef.current;

      updateSalimHeroAnimation(salim, elapsed, dt, {
        action: isDrivingRef.current && salimIsControlled ? 'drive' : isSwimmingNow ? 'swim' : mapLegacySalimAction(),
        isMoving: salimIsControlled ? isMoving : !p.isMainMenu && companionMovedRecently,
        isRunning: salimIsControlled ? isMoving && isSprinting : isSprinting && companionMovedRecently,
        isSpeaking: p.isSpeaking && p.playMode !== 'safina',
        emotion: p.heroEmotion,
        jumpAirY: salimIsControlled ? jp.y : 0,
        squashY: salimIsControlled ? jp.squashY : 1,
        isSeated: isDrivingRef.current && salimIsControlled,
        isFlying: salimIsControlled && p.isFlying,
        isSwimming: isSwimmingNow,
      });

      updateSafinaHeroAnimation(safina, elapsed, dt, {
        action: isDrivingRef.current && safinaIsControlled ? 'drive' : isSwimmingNow ? 'swim' : mapLegacySafinaAction(),
        isMoving: safinaIsControlled ? isMoving : !p.isMainMenu && companionMovedRecently,
        isRunning: safinaIsControlled ? isMoving && isSprinting : isSprinting && companionMovedRecently,
        isSpeaking: p.isSpeaking && p.playMode !== 'salim',
        emotion: p.heroEmotion,
        jumpAirY: safinaIsControlled ? jp.y : 0,
        squashY: safinaIsControlled ? jp.squashY : 1,
        isSeated: isDrivingRef.current && safinaIsControlled,
        isFlying: safinaIsControlled && p.isFlying,
        isSwimming: isSwimmingNow,
        staffGlowBoost: localSparkleUntilRef.current > nowTs ? 1.4 : 0,
      });

      // Weather / Magic / Star Collection Particles
      const burstActive = localSparkleUntilRef.current > Date.now();
      const showWeather =
        p.particlesEnabled &&
        (p.weather === 'rain' ||
          p.weather === 'snow' ||
          p.weather === 'aurora' ||
          burstActive ||
          p.worldId === 'magic_kingdom');
      const activeCount = !showWeather
        ? 0
        : p.graphicsQuality === 'low'
          ? 25
          : p.graphicsQuality === 'medium'
            ? 55
            : maxParticles;
      particlesMesh.visible = activeCount > 0;
      particlesMesh.count = activeCount;
      if (activeCount > 0) {
        if (burstActive) {
          particleMat.color.setHex(Math.floor(elapsed * 5) % 2 === 0 ? 0xfacc15 : 0xf472b6);
        } else if (p.weather === 'rain') {
          particleMat.color.setHex(0x38bdf8);
        } else if (p.weather === 'snow') {
          particleMat.color.setHex(0xffffff);
        } else {
          particleMat.color.setHex(0xfef08a);
        }

        for (let i = 0; i < activeCount; i++) {
          const pt = particleOffsets[i];
          const fall = burstActive
            ? (pt.y + elapsed * pt.speed * 1.4) % 14
            : 14 - ((elapsed * pt.speed + pt.y) % 14);
          _dummy.position.set(
            pt.x + Math.sin(elapsed + i) * 0.4,
            fall,
            pt.z + Math.cos(elapsed + i) * 0.4,
          );
          _dummy.scale.set(
            p.weather === 'rain' ? 0.35 : 1,
            p.weather === 'rain' ? 2.4 : 1,
            p.weather === 'rain' ? 0.35 : 1,
          );
          _dummy.updateMatrix();
          particlesMesh.setMatrixAt(i, _dummy.matrix);
        }
        particlesMesh.instanceMatrix.needsUpdate = true;
      }

      // Update running/landing dust pool
      let visibleDust = 0;
      for (let i = 0; i < maxDust; i++) {
        const d = dustPool[i];
        if (!d.active) continue;
        d.age += dt;
        if (d.age >= d.maxAge) {
          d.active = false;
          continue;
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        const progress = d.age / d.maxAge;
        const scale = (1 - progress) * (0.7 + progress * 0.75);
        _dummy.position.set(d.x, d.y, d.z);
        _dummy.scale.setScalar(Math.max(0.01, scale));
        _dummy.updateMatrix();
        dustMesh.setMatrixAt(visibleDust++, _dummy.matrix);
      }
      dustMesh.count = visibleDust;
      dustMesh.visible = visibleDust > 0;
      if (visibleDust > 0) dustMesh.instanceMatrix.needsUpdate = true;

      // Update joyful star/confetti click burst pool
      let visibleJoy = 0;
      for (let i = 0; i < maxJoyBurst; i++) {
        const b = joyPool[i];
        if (!b.active) continue;
        b.age += dt;
        if (b.age >= b.maxAge) {
          b.active = false;
          continue;
        }
        b.vy -= 7.2 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        const life = 1 - b.age / b.maxAge;
        _dummy.position.set(b.x, b.y, b.z);
        _dummy.scale.setScalar(Math.max(0.01, life * 1.15));
        _dummy.updateMatrix();
        joyMesh.setMatrixAt(visibleJoy++, _dummy.matrix);
      }
      joyMesh.count = visibleJoy;
      joyMesh.visible = visibleJoy > 0;
      if (visibleJoy > 0) joyMesh.instanceMatrix.needsUpdate = true;

      if (refs) {
        refs.clouds.forEach((c, idx) => {
          c.position.x += dt * (0.4 + idx * 0.08);
          if (c.position.x > 34) c.position.x = -34;
        });
        refs.orbiters.forEach((o) => {
          if (o.mesh === refs.drivableVehicle && isDrivingRef.current) return;
          const angle = elapsed * o.speed + o.phase;
          o.mesh.position.set(Math.cos(angle) * o.radius, o.y, Math.sin(angle) * o.radius);
          o.mesh.rotation.y = -angle;
        });
        refs.bobbers.forEach((b) => {
          if (b.mesh === activeDrivenRef.current && isDrivingRef.current) return;
          b.mesh.position.y = b.baseY + Math.sin(elapsed * b.speed + b.phase) * b.amp;
        });
        refs.rotators.forEach((r) => {
          r.mesh.rotation.y += dt * r.speed;
        });
        refs.pendulums.forEach((pd) => {
          pd.mesh.rotation.x = Math.sin(elapsed * pd.speed + pd.phase) * pd.amp;
        });
        refs.swayers.forEach((sw) => {
          sw.mesh.rotation.z = Math.sin(elapsed * sw.speed + sw.phase) * sw.amp;
          sw.mesh.rotation.x = Math.cos(elapsed * sw.speed * 0.7 + sw.phase) * (sw.amp * 0.45);
        });
        const excitedAnimals = excitedUntilRef.current > Date.now();
        const activeHeroPos = activeHero.position;
        const centerAvoidRadius =
          p.worldId === 'family_city' || p.worldId === 'construction_city' ? 2.6 : 0;
        refs.animals.forEach((an) => {
          if (an === activeDrivenRef.current && isDrivingRef.current) return;
          if (an.userData.isCurrentlyDriven) an.userData.isCurrentlyDriven = false;
          updateAnimalAnimation(
            an,
            elapsed,
            dt,
            excitedAnimals,
            p.isMainMenu ? undefined : activeHeroPos,
            centerAvoidRadius,
          );
          if (isVoxelMode && an.userData.animalKind !== 'bird' && an.userData.animalKind !== 'fish') {
            an.position.y = p.voxelEngine.getSupportSurfaceY(an.position.x, an.position.z, an.position.y);
          }
        });
        refs.villagers.forEach((v) => {
          updateVillagerAnimation(v, elapsed, dt, false);
          if (isVoxelMode) {
            v.position.y = p.voxelEngine.getSupportSurfaceY(v.position.x, v.position.z, v.position.y);
          }
        });
        refs.robots.forEach((r) => {
          updateRobotAnimation(r, elapsed, dt);
        });
        refs.vehicles.forEach((v) => {
          updateVehicleSubAnimations(v, elapsed, dt);
        });
      }

      // Smooth 4-mode camera: Free-Fly, First-Person, Top-Down, and Chase-Orbit Third-Person!
      const dxHero = activeHero.position.x - prevHeroPosRef.current.x;
      const dyHero = activeHero.position.y - prevHeroPosRef.current.y;
      const dzHero = activeHero.position.z - prevHeroPosRef.current.z;
      prevHeroPosRef.current.copy(activeHero.position);

      if (!p.isMainMenu && p.cameraMode === 'free_fly') {
        controls.enabled = false;
        camera.position.copy(freeCamPosRef.current);
        const lookX = camera.position.x + Math.sin(freeCamLookRef.current.yaw) * Math.cos(freeCamLookRef.current.pitch) * 6;
        const lookY = camera.position.y + Math.sin(freeCamLookRef.current.pitch) * 6;
        const lookZ = camera.position.z + Math.cos(freeCamLookRef.current.yaw) * Math.cos(freeCamLookRef.current.pitch) * 6;
        camera.lookAt(lookX, lookY, lookZ);
      } else if (!p.isMainMenu && p.cameraMode === 'first_person') {
        controls.enabled = false;
        const drivingTarget = isDrivingRef.current ? activeDrivenRef.current : null;
        if (drivingTarget) {
          // 1st-person cockpit driver camera inside vehicle looking through front windshield
          const yaw = drivingTarget.rotation.y + fpLookRef.current.yaw * 0.35;
          const eyeY = drivingTarget.position.y + 1.38;
          const camX = drivingTarget.position.x + Math.sin(drivingTarget.rotation.y) * 0.42;
          const camZ = drivingTarget.position.z + Math.cos(drivingTarget.rotation.y) * 0.42;
          camera.position.set(camX, eyeY, camZ);
          camera.lookAt(
            camX + Math.sin(yaw) * 8,
            eyeY + Math.sin(fpLookRef.current.pitch) * 3,
            camZ + Math.cos(yaw) * 8,
          );
        } else {
          const eyeY = activeHero.position.y + 1.55 + jp.y;
          camera.position.set(activeHero.position.x, eyeY, activeHero.position.z);
          const lookX = activeHero.position.x + Math.sin(fpLookRef.current.yaw) * Math.cos(fpLookRef.current.pitch) * 6;
          const lookY = eyeY + Math.sin(fpLookRef.current.pitch) * 6;
          const lookZ = activeHero.position.z + Math.cos(fpLookRef.current.yaw) * Math.cos(fpLookRef.current.pitch) * 6;
          camera.lookAt(lookX, lookY, lookZ);
        }
      } else if (!p.isMainMenu && p.cameraMode === 'top_down') {
        controls.enabled = true;
        const tx = p.worldId === 'block_workshop' ? activeHero.position.x : 0;
        const tz = p.worldId === 'block_workshop' ? activeHero.position.z : 0;
        controls.target.x = THREE.MathUtils.damp(controls.target.x, tx, 4, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, tz, 4, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, activeHero.position.y + 0.5, 4, dt);
        if (p.worldId === 'block_workshop') {
          camera.position.x += dxHero;
          camera.position.z += dzHero;
        }
        if (cameraTransitionRef.current) {
          _camGoal.set(tx, activeHero.position.y + 22, tz + 14);
          camera.position.lerp(_camGoal, 1 - Math.exp(-5 * dt));
        }
        controls.update();
      } else if (!p.isMainMenu) {
        controls.enabled = true;
        if (p.worldId === 'block_workshop') {
          camera.position.x += dxHero;
          camera.position.y += dyHero;
          camera.position.z += dzHero;
        }
        controls.target.x = THREE.MathUtils.damp(controls.target.x, activeHero.position.x, 7, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, activeHero.position.z, 7, dt);
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          activeHero.position.y + jp.y + (p.isSpeaking ? 1.55 : 1.25),
          7,
          dt,
        );
        if (cameraTransitionRef.current) {
          _camGoal.set(
            activeHero.position.x,
            activeHero.position.y + 6.4,
            activeHero.position.z + 11.5,
          );
          camera.position.lerp(_camGoal, 1 - Math.exp(-5 * dt));
        }
        controls.update();
      } else {
        controls.enabled = true;
        controls.target.x = THREE.MathUtils.damp(controls.target.x, 0, 4, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, 0, 4, dt);
        controls.update();
      }

      // Keep camera safely above terrain/voxels so it never clips inside solid blocks!
      if (p.cameraMode !== 'first_person') {
        const minCamY =
          (!p.isMainMenu && p.worldId === 'block_workshop'
            ? p.voxelEngine.getSupportSurfaceY(camera.position.x, camera.position.z, camera.position.y)
            : groundHeightAt(camera.position.x, camera.position.z, p.worldId)) + 1.05;
        if (camera.position.y < minCamY) {
          camera.position.y = minCamY;
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (fishingStateRef.current.biteTimerId) window.clearTimeout(fishingStateRef.current.biteTimerId);
      if (fishingStateRef.current.missTimerId) window.clearTimeout(fishingStateRef.current.missTimerId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearAllInputs);
      window.removeEventListener('pointerup', onPointerCancel);
      orientationTimers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrientationChange);
      window.visualViewport?.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      clearShaderUniformRefs();
      for (const pair of loadedChunksRef.current.values()) {
        disposeChunkMeshPair(pair);
      }
      loadedChunksRef.current.clear();
      const disposeGroupMeshes = (root: THREE.Object3D | null) => {
        if (!root) return;
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry.dispose();
            if (Array.isArray(m.material)) {
              m.material.forEach((mt) => {
                if (!mt.userData.sharedCached) mt.dispose();
              });
            } else if (!m.material.userData.sharedCached) {
              m.material.dispose();
            }
          } else if ((obj as THREE.Sprite).isSprite) {
            const sp = obj as THREE.Sprite;
            sp.material.map?.dispose();
            sp.material.dispose();
          }
        });
      };
      disposeGroupMeshes(worldGroupRef.current);
      disposeGroupMeshes(salim.root);
      disposeGroupMeshes(safina.root);
      disposeGroupMeshes(fishingBobber);
      disposeGroupMeshes(carryGroup);
      if (scene.environment) {
        scene.environment.dispose();
        scene.environment = null;
      }
      hoverOutlineRing.geometry.dispose();
      (hoverOutlineRing.material as THREE.Material).dispose();
      moveGhostMarker.geometry.dispose();
      (moveGhostMarker.material as THREE.Material).dispose();
      ghostGeo.dispose();
      ghostMat.dispose();
      anchorMarker.geometry.dispose();
      (anchorMarker.material as THREE.Material).dispose();
      outlineEdges.dispose();
      (voxelOutline.material as THREE.Material).dispose();
      compassPointer.geometry.dispose();
      (compassPointer.material as THREE.Material).dispose();
      voxelOpaqueMat.dispose();
      voxelTranslucentMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      joyGeo.dispose();
      joyMat.dispose();
      controls.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />
      {contextLost && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-sky-100 text-slate-800 p-6 text-center">
          <div className="max-w-md rounded-3xl bg-white p-6 shadow-xl border-2 border-sky-200">
            <h2 className="text-xl font-extrabold mb-2">3D-сцена перезагружается</h2>
            <p className="text-sm text-slate-600">
              Восстанавливаем графический контекст для продолжения игры...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
