export type Language = 'ru' | 'kz';
export type ChildKey = 'salim' | 'safina';
export type PlayMode = 'salim' | 'safina' | 'together';
export type GraphicsQuality = 'low' | 'medium' | 'high';
export type CameraMode = 'third_person' | 'first_person' | 'top_down' | 'free_fly';

export type WeatherType = 'sunny' | 'rain' | 'snow' | 'rainbow' | 'aurora';
export type TimeOfDay = 'day' | 'sunset' | 'night' | 'dawn';
export type SeasonType = 'spring' | 'summer' | 'autumn' | 'winter';

export type WorldId =
  | 'family_city'
  | 'dino_valley'
  | 'magic_kingdom'
  | 'construction_city'
  | 'block_workshop'
  | 'puzzles'
  | 'underwater'
  | 'space'
  | 'farm'
  | 'transport'
  | 'creative'
  | 'science'
  | 'adventures'
  | 'insects_nature'
  | 'vet_clinic'
  | 'vehicle_factory'
  | 'robot_workshop';

export type BuildingType =
  | 'salim_house'
  | 'safina_house'
  | 'castle'
  | 'tower'
  | 'bridge'
  | 'shop'
  | 'playground'
  | 'school'
  | 'hospital'
  | 'park'
  | 'stadium'
  | 'garage'
  | 'airport'
  | 'zoo'
  | 'train_station'
  | 'road_tile'
  | 'lake_feature';

export interface PlacedBuilding {
  id: string;
  buildingType: BuildingType;
  worldId: 'family_city' | 'construction_city';
  label: string;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  colorHex: string;
  scale: number;
  createdBy: PlayMode;
  updatedAt: number;
}

export interface CityBlueprint {
  id: string;
  name: string;
  buildings: PlacedBuilding[];
  createdAt: number;
}

export type BlockShape =
  | 'brick1x1'
  | 'brick2x1'
  | 'slope'
  | 'cylinder'
  | 'arch'
  | 'cone'
  | 'battlement'
  | 'column'
  | 'stairs'
  | 'window_lit'
  | 'lantern'
  | 'door_gate'
  | 'roof_tile'
  | 'bridge_plank'
  | 'fence'
  | 'flower_bed'
  | 'pet_bed'
  | 'chest_decor';

export type BlockMaterialKind = 'plastic' | 'brick' | 'wood' | 'stone' | 'gold' | 'glass' | 'grass';
export type BlockStampMode = '1x1' | 'wall3x1' | 'row5' | 'col1x3' | 'area3x3';

export interface BlockItem {
  id: string;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  colorHex: string;
  shape: BlockShape;
  materialKind?: BlockMaterialKind;
  isGlowing?: boolean;
}

export interface SavedBlockBuild {
  id: string;
  title: string;
  templateId: string;
  blocks: BlockItem[];
  createdBy: PlayMode;
  updatedAt: number;
}

export type VoxelTypeId =
  | 0 // air
  | 1 // grass
  | 2 // dirt
  | 3 // stone
  | 4 // oak_log
  | 5 // oak_leaves
  | 6 // planks
  | 7 // brick
  | 8 // roof_tile
  | 9 // sand
  | 10 // water
  | 11 // glass
  | 12 // gold
  | 13 // lantern
  | 14 // snow
  | 15 // pastel_pink
  | 16 // pastel_blue
  | 17 // crystal
  | 18 // cobblestone
  | 19 // wool_yellow
  | 20 // flower_block
  | 21 // clay
  | 22 // coal_ore
  | 23 // iron_ore
  | 24 // diamond_ore
  | 25 // marble
  | 26 // stained_glass
  | 27 // pillar_stone
  | 28 // stairs_wood
  | 29 // door_block
  | 30 // rainbow_block
  | 31 // star_block
  | 32 // heart_block
  | 33 // smiley_block
  | 34 // portal_block
  | 35 // workbench_block
  | 36; // furnace_block

export type VoxelToolMode =
  | 'place'
  | 'break'
  | 'eyedropper'
  | 'line'
  | 'wall'
  | 'stairs'
  | 'fill'
  | 'copy'
  | 'paste'
  | 'demolish_area';

export type SandboxGameMode = 'creative' | 'explorer' | 'adventure';

export type HarvestToolId =
  | 'hand'
  | 'wooden_pickaxe'
  | 'stone_pickaxe'
  | 'iron_pickaxe'
  | 'gold_pickaxe'
  | 'magic_pickaxe'
  | 'axe'
  | 'shovel';

export interface VoxelPatternBlock {
  dx: number;
  dy: number;
  dz: number;
  id: VoxelTypeId;
}

export interface VoxelDeltaChange {
  x: number;
  y: number;
  z: number;
  prev: VoxelTypeId;
  next: VoxelTypeId;
}

export interface SavedVoxelWorldSlot {
  id: string;
  name: string;
  seed: number;
  deltas: Record<string, VoxelTypeId>;
  editedCount: number;
  sandboxMode?: SandboxGameMode;
  heroPos?: { x: number; y: number; z: number };
  updatedAt: number;
}

export interface VoxelWorldState {
  activeWorldName: string;
  seed: number;
  sandboxMode: SandboxGameMode;
  heroPos: { x: number; y: number; z: number };
  deltas: Record<string, VoxelTypeId>;
  hotbar: VoxelTypeId[];
  selectedSlot: number;
  collectedCounts: Record<number, number>;
  unlockedHarvestTools: HarvestToolId[];
  activeHarvestTool: HarvestToolId;
  savedSlots: SavedVoxelWorldSlot[];
  lastUpdatedAt: number;
}

export type BackpackToolId =
  | 'magic_lantern'
  | 'jet_wings'
  | 'golden_trowel'
  | 'lumi_watering_can'
  | 'explorer_key_compass';

export type SettledAnimalKind =
  | 'dino'
  | 'unicorn'
  | 'puppy'
  | 'cat'
  | 'sheep'
  | 'horse'
  | 'rabbit'
  | 'bird'
  | 'fish';

export interface SettledAnimal {
  id: string;
  kind: SettledAnimalKind;
  name: string;
  worldId: WorldId;
  x: number;
  z: number;
  colorHex?: string;
  happiness: number;
  createdAt: number;
}

// Vehicle & Transformer Workshop types
export type VehicleChassisType =
  | 'excavator'
  | 'tower_crane'
  | 'bulldozer'
  | 'dump_truck'
  | 'fire_truck'
  | 'ambulance'
  | 'police_car'
  | 'tow_truck'
  | 'tractor'
  | 'mixer'
  | 'bus'
  | 'train'
  | 'plane'
  | 'helicopter'
  | 'race_car';

export type TransformerForm = 'robot' | 'car' | 'builder' | 'dino' | 'plane';

export type RobotRoleId =
  | 'helper'
  | 'builder'
  | 'welder'
  | 'loader'
  | 'firefighter'
  | 'explorer'
  | 'delivery'
  | 'friend'
  | 'robo_pet';

export type InsectSpeciesId =
  | 'butterfly'
  | 'bee'
  | 'ladybug'
  | 'ant'
  | 'dragonfly'
  | 'beetle'
  | 'caterpillar'
  | 'firefly'
  | 'snail'
  | 'grasshopper';

export interface AutoFactoryOrderState {
  stepIndex: number;
  chassis: VehicleChassisType;
  colorHex: string;
  accentHex: string;
  builtCount: number;
}

export interface CustomVehicleModel {
  id: string;
  name: string;
  chassis: VehicleChassisType;
  cabinStyle: 'standard' | 'armored' | 'aero' | 'classic';
  mobility: 'wheels' | 'tracks' | 'wings' | 'rails';
  toolAttachment: 'bucket' | 'crane_hook' | 'water_cannon' | 'cargo_bed' | 'wings';
  colorHex: string;
  accentHex: string;
  createdAt: number;
}

export interface CustomRobotConfig {
  id: string;
  name: string;
  headStyle: 'visor' | 'dino_crest' | 'radar' | 'crown';
  bodyColor: string;
  accentColor: string;
  mobility: 'legs' | 'wheels' | 'tracks';
  tool: 'wrench' | 'magnet' | 'scanner' | 'wing_pack';
  currentForm: TransformerForm;
}

// Custom 3D Hero / Avatar Creator & Photo-to-Avatar
export type HeroSpecies = 'boy' | 'girl' | 'robot' | 'dino' | 'cat_hero' | 'fairy' | 'astronaut' | 'engineer';

export interface CustomAvatarConfig {
  id: string;
  ownerChild: ChildKey;
  name: string;
  species: HeroSpecies;
  skinOrBodyColor: string;
  hairStyle: 'short' | 'buns' | 'curly' | 'helmet' | 'crest';
  hairColor: string;
  outfitStyle: 'explorer' | 'fairy_dress' | 'astronaut' | 'engineer' | 'princess';
  outfitColor: string;
  accessory: 'none' | 'glasses' | 'crown' | 'wings' | 'cape' | 'visor';
  voicePreset: 'cheerful' | 'gentle' | 'robotic' | 'curious';
  voicePitch: number;
  voiceSpeed: number;
  fromPhotoConsent?: boolean;
  createdAt: number;
}

// Spawned 3D entities created from drawings or image recognition
export type SpawnableMagicCategory =
  | 'butterfly'
  | 'fish'
  | 'flower'
  | 'cat'
  | 'car'
  | 'house'
  | 'dino'
  | 'robot';

export interface MagicSpawnedObject {
  id: string;
  category: SpawnableMagicCategory;
  worldId: WorldId;
  title: string;
  colorHex: string;
  x: number;
  z: number;
  createdAt: number;
}

export interface MagicBookEntry {
  id: string;
  type: 'photo' | 'drawing' | 'discovery' | 'building' | 'achievement';
  title: string;
  worldId: WorldId;
  childKey: PlayMode;
  dataUrl?: string;
  note: string;
  createdAt: number;
}

export interface CustomUserWorld {
  id: string;
  name: string;
  baseWorldId: WorldId;
  weather: WeatherType;
  timeOfDay: TimeOfDay;
  season: SeasonType;
  createdAt: number;
}

export interface CharacterMemoryItem {
  id: string;
  characterId: string;
  summary: string;
  timestamp: number;
}

export interface StoryCampaignProgress {
  activeChapterId: number;
  activeMissionIndex: number;
  activeStepIndex: number;
  completedChapters: number[];
  completedMissionIds: string[];
  pausedWorldId: WorldId;
  pausedPosition: { x: number; z: number };
  lastPlayedAt: number;
}

export interface ChildProfile {
  childKey: ChildKey;
  displayName: string;
  age: number;
  stars: number;
  unlockedWorlds: WorldId[];
  learnedWords: string[];
  completedPuzzles: number;
  completedQuests: string[];
  unlockedItems: string[];
  equippedPet: string;
  equippedOutfit: string;
  activeAvatarId: string;
  activityCounts: {
    building: number;
    vehicles: number;
    animals: number;
    drawing: number;
    logic: number;
    nature: number;
  };
}

export type GardenCropId = 'carrot' | 'strawberry' | 'pumpkin' | 'sunflower';

export interface GardenPlotState {
  id: string;
  worldId: WorldId;
  x: number;
  z: number;
  cropId: GardenCropId | null;
  stage: 0 | 1 | 2 | 3; // 0: tilled soil, 1: sprout, 2: growing, 3: ripe
  wateredCount: number;
  updatedAt: number;
}

export type FishSpeciesId =
  | 'goldfish'
  | 'rainbow_carp'
  | 'star_trout'
  | 'pearl_clownfish'
  | 'moon_koi'
  | 'coral_angel';

export interface FishingCatchRecord {
  speciesId: FishSpeciesId;
  count: number;
  bestSizeCm: number;
  lastCaughtAt: number;
}

export type HarvestInventory = Record<GardenCropId, number>;

export type HouseInteriorThemeId = 'warm_cream' | 'sky_blue' | 'peach_sunset' | 'mint_forest';
export type HouseInteriorFurnitureId = 'desk' | 'bookshelf' | 'toy_chest' | 'aquarium' | 'plant_pot';

export interface HouseInteriorConfig {
  houseKey: 'salim_house' | 'safina_house';
  wallTheme: HouseInteriorThemeId;
  rugColorHex: string;
  bedColorHex: string;
  furniture: HouseInteriorFurnitureId[];
  hungPhotoId: string | null;
  petInside: boolean;
  updatedAt: number;
}

export interface CraneActivityState {
  active: boolean;
  slewAngle: number;
  trolleyRadius: number;
  hookDrop: number;
  heldCrateId: string | null;
  deliveredCount: number;
}

export interface PolicePatrolState {
  active: boolean;
  sirenOn: boolean;
  carryingItemId: string | null;
  recoveredItemIds: string[];
}

export interface FamilySettings {
  activeLanguage: Language;
  parentPin: string;
  sessionLimitSalimMin: number;
  sessionLimitSafinaMin: number;
  voiceEnabled: boolean;
  micEnabled: boolean;
  cameraAndPhotoEnabled: boolean;
  aiMemoryEnabled: boolean;
  aiDifficulty: 'gentle' | 'balanced' | 'curious';
  graphicsQuality: GraphicsQuality;
  shadowsEnabled: boolean;
  particlesEnabled: boolean;
  voiceSpeed: number;
  voiceTone?: 'warm' | 'bright' | 'calm';
  voiceURI?: string;
  cameraSensitivity: number;
  volume: number;
  musicVolume: number;
  sfxVolume: number;
  touchSensitivity: number;
  safinaLargeButtons: boolean;
  mobileControlStyle?: 'dpad_joystick' | 'joystick_only';
  hudOpacity: number;
  hintsEnabled: boolean;
  allowedWorlds: WorldId[];
  activeRoomCode: string | null;
}

export type HeroKey = 'salim' | 'safina';

export type HeroAnimationAction =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'land'
  | 'joy'
  | 'dance'
  | 'wave'
  | 'magic_staff'
  | 'pet'
  | 'plant'
  | 'fish'
  | 'build'
  | 'interact'
  | 'think'
  | 'hammer'
  | 'pickaxe'
  | 'place_block'
  | 'break_block'
  | 'crane'
  | 'drive'
  | 'swim'
  | 'carry';

export type SalimToolChoice = 'auto' | 'hammer' | 'pickaxe' | 'mini_house' | 'none';
export type HeroExtraAccessory = 'none' | 'crown' | 'glasses' | 'wings' | 'cape' | 'visor' | 'helmet';

export interface HeroCustomizationState {
  activeControlledHero: HeroKey;
  showSalim: boolean;
  showSafina: boolean;
  safina: {
    showStaff: boolean;
    showBag: boolean;
    showFlowerOrnaments: boolean;
    topColorHex: string;
    skirtColorHex: string;
    extraAccessory: HeroExtraAccessory;
  };
  salim: {
    showVest: boolean;
    showToolBelt: boolean;
    showKneePads: boolean;
    heldTool: SalimToolChoice;
    shirtColorHex: string;
    vestColorHex: string;
    extraAccessory: HeroExtraAccessory;
  };
}

export interface RobosaurState {
  isRobotForm: boolean;
  transformerForm: TransformerForm;
  action: 'idle' | 'walk' | 'jump' | 'dance' | 'cheer' | 'laugh' | 'explain' | 'sleep';
}

export interface LumiState {
  action: 'idle' | 'walk' | 'wave' | 'dance' | 'sing' | 'magic' | 'explain' | 'sleep';
}

export interface AIActionResult {
  replyText: string;
  characterId?: string;
  emotion?: 'happy' | 'curious' | 'proud' | 'gentle' | 'surprised' | 'thinking' | 'sad';
  actionType:
    | 'none'
    | 'open_world'
    | 'transform_robosaur'
    | 'dance'
    | 'spawn_animal'
    | 'pick_color'
    | 'start_build'
    | 'show_hint'
    | 'celebrate'
    | 'weather_change';
  actionTarget: string;
  filtered?: boolean;
}

export type InspectableCategory =
  | 'character'
  | 'dinosaur'
  | 'animal'
  | 'block'
  | 'vehicle'
  | 'prop';

export interface InspectableItem {
  id: string;
  worldId: WorldId;
  category: InspectableCategory;
  nameRu: string;
  nameKz: string;
  descRu: string;
  descKz: string;
  statusRu: string;
  statusKz: string;
  stats: Array<{ labelRu: string; labelKz: string; value: string }>;
  canPickUp: boolean;
  canMove: boolean;
  canRemove: boolean;
  position: [number, number, number];
  sourceKind: 'building' | 'settled_animal' | 'magic_spawn' | 'world_entity' | 'voxel_block' | 'hero';
  sourceId?: string;
  voxelCoord?: { x: number; y: number; z: number };
}

export interface WorldInteractionController {
  inspect: (item: InspectableItem) => void;
  pickUp: (itemId: string) => boolean;
  moveTo: (itemId: string, pos: [number, number, number]) => boolean;
  removeItem: (itemId: string) => boolean;
  dropCarried: () => void;
  cancelMove: () => void;
}

