import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  AUTO_FACTORY_STEPS,
  computeSmartPlaySuggestion,
  getChildRank,
  INSECT_SPECIES,
  ORIGINAL_CHARACTERS,
  SAFINA_RANKS,
  SALIM_RANKS,
  STORY_CAMPAIGN_CHAPTERS,
  VEHICLE_CATALOG,
  WORLD_EVENTS,
} from '../data/campaignAndCharacters.ts';
import { UI_TEXT, WORLDS_LIST } from '../data/localization.ts';
import {
  ADVENTURE_QUESTS,
  BLOCK_TEMPLATES,
  DINO_ENCYCLOPEDIA,
  INITIAL_CITY_BUILDINGS,
  LEARNING_CARDS,
} from '../data/worldsData.ts';
import {
  ARCHITECT_BLUEPRINTS,
  BACKPACK_TOOLS,
  BLOCK_CATALOG_ITEMS,
  BLOCK_CATEGORIES,
  SETTLEABLE_ANIMALS,
} from '../data/blockWorldCatalog.ts';
import {
  DEFAULT_VOXEL_HOTBAR,
  mapLegacyBlockToVoxel,
  VOXEL_BLOCKS,
} from '../data/voxelCatalog.ts';
import {
  canCraftRecipe,
  CRAFTING_RECIPES,
  getHarvestYieldCount,
  HARVEST_TOOLS_META,
} from '../data/craftingRecipes.ts';
import {
  CHUNK_HEIGHT,
  CHUNK_SIZE,
  getBiomeAt,
  resolveVoxelHitCoordinates,
  STARTER_SURFACE_WY,
  VoxelWorldEngine,
} from '../three/voxelEngine.ts';
import {
  applyPastePattern,
  computeBoxCoords,
  computeLineCoords,
  computeStairsCoords,
  computeStampCoords,
  computeWallCoords,
  extractCopyPattern,
  rotatePatternCW,
} from '../three/voxelTools.ts';
import {
  FOOD_TREATS,
  getFriendsForWorld,
  getFriendSpecById,
  getRequestBubbleIcon,
  WORLD_FRIENDS,
} from '../data/friendRequests.ts';
import {
  createDefaultState,
  exportLocalStateJson,
  importLocalStateJson,
  loadLocalState,
} from '../services/storageService.ts';
import {
  CITY_PATROL_ITEMS,
  CONSTRUCTION_CARGO_CRATES,
  FISH_SPECIES,
  GARDEN_CROPS,
  HOUSE_INTERIOR_THEMES,
  pickRandomFish,
} from '../data/gardenAndFishing.ts';
import { getWorldRoute, StageObjectiveType } from '../data/worldLevels.ts';
import {
  CONSTRUCTION_SIM_STEPS,
  DINO_VALLEY_QUESTS,
  UNDERWATER_QUESTS,
  VEHICLE_MISSIONS,
} from '../data/deepExplorationQuests.ts';
import { groundHeightAt } from '../three/terrain.ts';
import * as proceduralTex from '../three/proceduralTextures.ts';
import { DIRTY_DOZEN_CASES } from '../../firestore.rules.test.ts';

// 1. Verify all 17 worlds (Family City + 16 interactive worlds) have Russian & Kazakh names
assert.equal(WORLDS_LIST.length, 17, 'Expected Family City + 16 interactive worlds (17 total)');
for (const w of WORLDS_LIST) {
  assert.ok(w.ru.length > 0 && w.kz.length > 0, `Missing RU/KZ for world ${w.id}`);
}

// 2. Verify UI dictionary parity between RU and KZ (strict 1:1)
for (const key of Object.keys(UI_TEXT.ru)) {
  assert.ok(UI_TEXT.kz[key], `Missing Kazakh translation for UI key: ${key}`);
}
for (const key of Object.keys(UI_TEXT.kz)) {
  assert.ok(UI_TEXT.ru[key], `Missing Russian translation for UI key: ${key}`);
}

// 3. Verify 12 Original Characters (6 Salim + 6 Safina) with RU/KZ names and offline replies
assert.equal(ORIGINAL_CHARACTERS.length, 12, 'Expected 12 original AI characters');
const seenCharIds = new Set<string>();
for (const c of ORIGINAL_CHARACTERS) {
  assert.ok(!seenCharIds.has(c.id), `Duplicate character id ${c.id}`);
  seenCharIds.add(c.id);
  assert.ok(c.nameRu.length > 0 && c.nameKz.length > 0, `Missing RU/KZ name for ${c.id}`);
  assert.ok(c.offlineRepliesRu.length >= 2 && c.offlineRepliesKz.length >= 2, `Missing offline replies for ${c.id}`);
}

// 4. Verify 12-Chapter Story Campaign & Chapter 4 multi-step construction arc
assert.equal(STORY_CAMPAIGN_CHAPTERS.length, 12, 'Expected 12 story campaign chapters');
for (let idx = 0; idx < STORY_CAMPAIGN_CHAPTERS.length; idx++) {
  const ch = STORY_CAMPAIGN_CHAPTERS[idx];
  assert.equal(ch.id, idx + 1, `Chapter sequence mismatch at index ${idx}`);
  assert.ok(ch.missions.length >= 1, `Chapter ${ch.id} should have at least 1 actionable mission`);
}
const chapter4 = STORY_CAMPAIGN_CHAPTERS.find((c) => c.id === 4);
assert.ok(chapter4 && chapter4.missions.length === 3, 'Chapter 4 should include 3-step construction arc');

// 5. Verify 15 Vehicle types, 8 Insect species, 5 World Events & 6 Non-Competitive Ranks each
assert.equal(VEHICLE_CATALOG.length, 15, 'Expected 15 vehicle types in Vehicle Factory');
assert.equal(INSECT_SPECIES.length, 8, 'Expected 8 insect species in Nature & Insects world');
assert.equal(WORLD_EVENTS.length, 5, 'Expected 5 world events');
assert.equal(SALIM_RANKS.length, 6, 'Expected 6 Salim ranks');
assert.equal(SAFINA_RANKS.length, 6, 'Expected 6 Safina ranks');
assert.equal(getChildRank('salim', 55).level, 4, 'Salim at 55 stars should be rank 4');
assert.equal(getChildRank('safina', 15).level, 2, 'Safina at 15 stars should be rank 2');

// 6. Verify Smart Play AI suggestion helper
const defaults = createDefaultState();
const salimSuggestion = computeSmartPlaySuggestion('salim', defaults.profiles.salim, 'ru');
const safinaSuggestion = computeSmartPlaySuggestion('safina', defaults.profiles.safina, 'kz');
assert.ok(salimSuggestion.titleRu.length > 0 && salimSuggestion.targetWorld.length > 0);
assert.ok(safinaSuggestion.titleKz.length > 0 && safinaSuggestion.targetWorld.length > 0);

// 7. Verify 10 Block Workshop templates & starter data
assert.equal(BLOCK_TEMPLATES.length, 10, 'Expected 10 block templates');
for (const tpl of BLOCK_TEMPLATES) {
  assert.ok(tpl.blocks.length >= 4, `Template ${tpl.id} should have at least 4 blocks`);
}
assert.equal(AUTO_FACTORY_STEPS.length, 12, 'Expected 12 auto factory conveyor steps');
assert.equal(DINO_ENCYCLOPEDIA.length, 7, 'Expected 7 dinosaurs in Dino Encyclopedia');
assert.ok(LEARNING_CARDS.length >= 24, 'Expected >= 24 bilingual learning cards');
assert.ok(INITIAL_CITY_BUILDINGS.length >= 7, 'Expected >= 7 starter Family City buildings');
assert.ok(ADVENTURE_QUESTS.length >= 5, 'Expected >= 5 adventure quests');

// 8. Verify Dirty Dozen security spec & Firestore rules coverage
assert.equal(DIRTY_DOZEN_CASES.length, 12, 'Expected 12 Dirty Dozen cases');
const blueprint = JSON.parse(fs.readFileSync('firebase-blueprint.json', 'utf8'));
const rulesText = fs.readFileSync('firestore.rules', 'utf8');
assert.ok(rulesText.includes('match /families/{familyId}'), 'Missing families match block');
for (const sub of ['children', 'cityBuildings', 'blockBuilds', 'familyRooms']) {
  assert.ok(rulesText.includes(`match /${sub}/`), `Missing subcollection rule for ${sub}`);
  assert.ok(
    Object.keys(blueprint.firestore).some((p) => p.includes(`/${sub}/`)),
    `Missing blueprint path for ${sub}`,
  );
}

assert.ok(defaults.worldLevelProgress && defaults.worldLevelProgress.salim && defaults.worldLevelProgress.safina, 'Missing worldLevelProgress defaults');
assert.ok(defaults.worldStageStepProgress && defaults.worldStageStepProgress.salim && defaults.worldStageStepProgress.safina, 'Missing worldStageStepProgress defaults');
assert.ok(Array.isArray(defaults.completedFriendRequests), 'Missing completedFriendRequests defaults');

const validObjectiveTypes = new Set<StageObjectiveType>([
  'feed_friend',
  'pet_friend',
  'build_object',
  'drive_checkpoint',
  'collect_star',
  'explore_action',
]);

for (const w of WORLDS_LIST) {
  const stages = getWorldRoute(w.id);
  assert.equal(stages.length, 5, `World ${w.id} should have 5 sequential stages`);
  for (const st of stages) {
    assert.ok(st.titleRu.length > 0 && st.titleKz.length > 0, `Stage ${st.index} in ${w.id} missing RU/KZ`);
    assert.ok(validObjectiveTypes.has(st.objectiveType), `Invalid objectiveType ${st.objectiveType} in ${w.id}`);
    assert.ok(st.targetCount >= 1, `Invalid targetCount ${st.targetCount} in ${w.id}`);
  }
}

// 9. Verify Block World Catalog, Blueprints, Backpack Tools & Settled Animals
assert.equal(BLOCK_CATEGORIES.length, 6, 'Expected 6 block categories');
assert.equal(BLOCK_CATALOG_ITEMS.length, 24, 'Expected 24 block catalog entries');
for (const item of BLOCK_CATALOG_ITEMS) {
  assert.ok(item.ru.length > 0 && item.kz.length > 0, `Missing RU/KZ on block catalog item ${item.id}`);
}
assert.equal(ARCHITECT_BLUEPRINTS.length, 6, 'Expected 6 3D architectural blueprints');
for (const bp of ARCHITECT_BLUEPRINTS) {
  assert.ok(bp.blocks.length >= 5, `Blueprint ${bp.id} should have >= 5 blocks`);
  assert.ok(bp.ru.length > 0 && bp.kz.length > 0, `Missing RU/KZ on blueprint ${bp.id}`);
}
assert.equal(BACKPACK_TOOLS.length, 5, 'Expected 5 magic backpack tools');
assert.equal(SETTLEABLE_ANIMALS.length, 9, 'Expected 9 settleable animal species');
assert.ok(defaults.backpackItems.salim.length >= 4 && defaults.backpackItems.safina.length >= 4);
assert.ok(defaults.settledAnimals.length >= 2, 'Expected starter settled animals in default state');
assert.ok(defaults.unlockedArcadeModes.length >= 3, 'Expected 3 unlocked arcade mini-game genres');

// 10. Verify Real 3D Voxel Engine, Biomes, Bedrock Protection, Multi-Step Undo/Redo & Storage
assert.equal(VOXEL_BLOCKS.length, 36, 'Expected 36 voxel block types');
assert.equal(CHUNK_HEIGHT, 64, 'Expected chunk height 64');
assert.equal(STARTER_SURFACE_WY, 15, 'Expected starter plaza surface wy=15');
assert.equal(DEFAULT_VOXEL_HOTBAR.length, 9, 'Expected 9 default hotbar slots');
assert.equal(defaults.voxelWorld.hotbar.length, 9, 'Expected 9 voxel hotbar slots in default storage');
assert.equal(defaults.voxelWorld.sandboxMode, 'creative');
assert.deepEqual(defaults.voxelWorld.heroPos, { x: 0, y: 0, z: 2.5 });

const engineA = new VoxelWorldEngine(2026);
const engineB = new VoxelWorldEngine(2026);
assert.equal(
  engineA.getVoxel(0, STARTER_SURFACE_WY, 0),
  engineB.getVoxel(0, STARTER_SURFACE_WY, 0),
  'Procedural terrain must be deterministic for identical seed',
);
assert.equal(
  engineA.getSupportSurfaceY(0.5, 2.5, 1.0),
  0,
  'Starter meadow plaza top should sit cleanly at worldY = 0',
);
assert.equal(getBiomeAt(0, 0, 2026), 'plaza');

// Verify starter plaza interactive props exist deterministically
assert.equal(engineA.getVoxel(4, STARTER_SURFACE_WY + 1, 3), 35, 'Starter workbench should exist at plaza');
assert.equal(engineA.getVoxel(5, STARTER_SURFACE_WY + 1, 3), 36, 'Starter furnace should exist at plaza');
assert.equal(engineA.getVoxel(-4, STARTER_SURFACE_WY + 1, -4), 34, 'Starter portal should exist at plaza');

// Bedrock protection (wy = 0 cannot be broken)
const bedrockAttempt = engineA.applyEditBatch([{ x: 0, y: 0, z: 0, next: 0 }], true);
assert.equal(bedrockAttempt.applied.length, 0, 'Bedrock wy=0 must be indestructible');
assert.equal(engineA.getVoxel(0, 0, 0), 3, 'Bedrock stone remains intact');

// Place & multi-step Undo / Redo at wy = 16, 17
const place1 = engineA.applyEditBatch([{ x: 1, y: 16, z: 2, next: 7 }], true);
assert.equal(place1.applied.length, 1);
assert.ok(place1.dirtyChunks.includes('0,0'));
assert.equal(engineA.getVoxel(1, 16, 2), 7);
assert.equal(engineA.deltas['1,16,2'], 7);

const place2 = engineA.applyEditBatch([
  { x: 1, y: 17, z: 2, next: 8 },
  { x: 2, y: 16, z: 2, next: 13 },
], true);
assert.equal(place2.applied.length, 2);
assert.equal(engineA.getVoxel(1, 17, 2), 8);
assert.equal(engineA.canUndo(), true);

engineA.undo();
assert.equal(engineA.getVoxel(1, 17, 2), 0, 'Undo should revert batched placement');
assert.equal(engineA.getVoxel(2, 16, 2), 0, 'Undo should revert entire batch');
assert.equal(engineA.getVoxel(1, 16, 2), 7, 'Earlier placement remains until second undo');
assert.equal(engineA.canRedo(), true);

engineA.redo();
assert.equal(engineA.getVoxel(1, 17, 2), 8, 'Redo should restore reverted batch');
assert.equal(engineA.getVoxel(2, 16, 2), 13);

// Chunk meshing & neighbor culling efficiency check
const chunkGeom = engineA.buildChunkGeometryData(0, 0);
assert.ok(chunkGeom.opaque.vertexCount > 0 && chunkGeom.opaque.indexCount > 0, 'Starter chunk must emit visible opaque geometry');
const maxUnculledQuadsInColumn = CHUNK_SIZE * CHUNK_SIZE * 16 * 6;
assert.ok(
  chunkGeom.opaque.indexCount / 6 < maxUnculledQuadsInColumn,
  'Neighbor culling must significantly reduce emitted quads vs unculled cubes',
);

// Face-normal raycast hit coordinate resolution
const hitRes = resolveVoxelHitCoordinates({ x: 3.5, y: 0.0, z: 2.5 }, { x: 0, y: 1, z: 0 });
assert.deepEqual(hitRes.breakCoord, { x: 3, y: STARTER_SURFACE_WY, z: 2 });
assert.deepEqual(hitRes.placeCoord, { x: 3, y: STARTER_SURFACE_WY + 1, z: 2 });

// Blueprint mapping check
assert.equal(
  mapLegacyBlockToVoxel({ x: 0, y: 0, z: 0, rotationY: 0, colorHex: '#FACC15', shape: 'lantern', materialKind: 'glass' }),
  13,
);

// 11. Verify Multi-Block Tools (Stamps, Line, Wall, Stairs, Box, Copy/Rotate/Paste) & Crafting Recipes
assert.equal(computeStampCoords(0, 16, 0, '1x1', 0).length, 1);
assert.equal(computeStampCoords(0, 16, 0, 'wall3x1', 0).length, 3);
assert.equal(computeStampCoords(0, 16, 0, 'row5', 0).length, 5);
assert.equal(computeStampCoords(0, 16, 0, 'col1x3', 0).length, 3);
assert.equal(computeStampCoords(0, 16, 0, 'area3x3', 0).length, 9);

const linePts = computeLineCoords({ x: 0, y: 16, z: 0 }, { x: 4, y: 16, z: 0 });
assert.equal(linePts.length, 5);
const wallPts = computeWallCoords({ x: 0, y: 16, z: 0 }, { x: 2, y: 16, z: 0 }, 4);
assert.equal(wallPts.length, 12);
const stairsPts = computeStairsCoords({ x: 0, y: 16, z: 0 }, { x: 3, y: 16, z: 0 });
assert.equal(stairsPts.length, 4);
assert.equal(stairsPts[3].y, 19);
const boxRes = computeBoxCoords({ x: 0, y: 16, z: 0 }, { x: 1, y: 17, z: 1 });
assert.equal(boxRes.coords.length, 8);
assert.equal(boxRes.clamped, false);

const extracted = extractCopyPattern(engineA, { x: 1, y: 16, z: 2 }, { x: 2, y: 17, z: 2 });
assert.equal(extracted.length, 3);
const rotated = rotatePatternCW(extracted);
assert.equal(rotated.length, 3);
const pasted = applyPastePattern({ x: 6, y: 16, z: 6 }, rotated);
assert.equal(pasted.length, 3);

assert.equal(HARVEST_TOOLS_META.length, 8, 'Expected 8 harvest tools');
assert.equal(CRAFTING_RECIPES.length, 21, 'Expected 21 crafting recipes');
assert.equal(canCraftRecipe(CRAFTING_RECIPES[0], { 4: 1 }), true);
assert.equal(canCraftRecipe(CRAFTING_RECIPES[0], { 4: 0 }), false);
assert.ok(getHarvestYieldCount('magic_pickaxe', 'pickaxe') > getHarvestYieldCount('hand', 'pickaxe'));

// 12. Verify Interactive World Friends, Food Treats, Icons & Backward-Compatible Storage Hydration
assert.equal(FOOD_TREATS.length, 4, 'Expected 4 food treats');
for (const food of FOOD_TREATS) {
  assert.ok(food.ru.length > 0 && food.kz.length > 0 && food.emoji.length > 0);
}
assert.ok(WORLD_FRIENDS.length >= 16, 'Expected at least 16 interactive world friends');
const seenFriendIds = new Set<string>();
for (const friend of WORLD_FRIENDS) {
  assert.ok(!seenFriendIds.has(friend.id), `Duplicate friend id ${friend.id}`);
  seenFriendIds.add(friend.id);
  assert.ok(friend.ruName.length > 0 && friend.kzName.length > 0);
  assert.ok(friend.requestRu.length > 0 && friend.requestKz.length > 0);
  assert.ok(friend.happyRu.length > 0 && friend.happyKz.length > 0);
  assert.ok(getFriendSpecById(friend.id)?.id === friend.id);
  assert.ok(getRequestBubbleIcon(friend.requestKind).length > 0);
}
assert.ok(getFriendsForWorld('family_city').length >= 3);
assert.ok(getFriendsForWorld('dino_valley').length >= 2);
assert.ok(getFriendsForWorld('vehicle_factory').length >= 1);

// Verify loadLocalState gracefully hydrates legacy saves without new fields
const memStore = new Map<string, string>();
memStore.set(
  'salim_safina_magic_world_v1',
  JSON.stringify({
    version: 2,
    worldLevelProgress: { salim: { family_city: 2 }, safina: {} },
  }),
);
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => memStore.get(k) ?? null,
  setItem: (k: string, v: string) => {
    memStore.set(k, v);
  },
  removeItem: (k: string) => {
    memStore.delete(k);
  },
  clear: () => memStore.clear(),
  key: () => null,
  get length() {
    return memStore.size;
  },
} as Storage;

const hydrated = loadLocalState();
assert.equal(hydrated.worldLevelProgress.salim.family_city, 2);
assert.deepEqual(hydrated.worldStageStepProgress.salim, {});
assert.deepEqual(hydrated.worldStageStepProgress.safina, {});
assert.deepEqual(hydrated.completedFriendRequests, []);

// 13. Verify Salim & Safina 3D Hero Customization defaults & legacy hydration
assert.equal(defaults.heroCustomization.showSalim, true);
assert.equal(defaults.heroCustomization.showSafina, true);
assert.equal(defaults.heroCustomization.safina.showStaff, true);
assert.equal(defaults.heroCustomization.safina.showBag, true);
assert.equal(defaults.heroCustomization.safina.showFlowerOrnaments, true);
assert.equal(defaults.heroCustomization.safina.topColorHex, '#F5C428');
assert.equal(defaults.heroCustomization.safina.skirtColorHex, '#F97316');
assert.equal(defaults.heroCustomization.salim.showVest, true);
assert.equal(defaults.heroCustomization.salim.showToolBelt, true);
assert.equal(defaults.heroCustomization.salim.showKneePads, true);
assert.equal(defaults.heroCustomization.salim.shirtColorHex, '#F7F3EA');
assert.equal(defaults.heroCustomization.salim.vestColorHex, '#7D4E2D');
assert.equal(defaults.heroCustomization.salim.heldTool, 'auto');
assert.equal(hydrated.heroCustomization.safina.topColorHex, '#F5C428');
assert.equal(hydrated.heroCustomization.salim.vestColorHex, '#7D4E2D');
assert.ok(UI_TEXT.ru.salimHeroRole && UI_TEXT.kz.salimHeroRole);
assert.ok(UI_TEXT.ru.safinaHeroRole && UI_TEXT.kz.safinaHeroRole);

// 14. Verify Voxel door_block (29) open/close passable toggle + JSON export/import migration + new activity data
engineA.applyEditBatch([{ x: 3, y: 16, z: 3, next: 29 }], true);
assert.equal(engineA.isPointInsideSolid(3.5, 0.5, 3.5), true, 'Closed door_block must be solid');
assert.equal(engineA.toggleDoor(3, 16, 3).opened, true, 'toggleDoor opens door');
assert.equal(engineA.isDoorOpen(3, 16, 3), true);
assert.equal(engineA.isPointInsideSolid(3.5, 0.5, 3.5), false, 'Opened door_block must be passable');
assert.equal(engineA.toggleDoor(3, 16, 3).opened, false, 'toggleDoor closes door');
assert.equal(engineA.isPointInsideSolid(3.5, 0.5, 3.5), true, 'Re-closed door_block must be solid');

assert.equal(GARDEN_CROPS.length, 4);
assert.equal(FISH_SPECIES.length, 6);
assert.equal(CITY_PATROL_ITEMS.length, 3);
assert.equal(CONSTRUCTION_CARGO_CRATES.length, 3);
assert.equal(HOUSE_INTERIOR_THEMES.length, 4);
const sampleFish = pickRandomFish();
assert.ok(sampleFish.meta.id && sampleFish.sizeCm >= sampleFish.meta.minSizeCm);

assert.equal(defaults.settings.hudOpacity, 0.84);
assert.equal(defaults.settings.hintsEnabled, true);
assert.equal(defaults.autoFactoryOrder.stepIndex, 0);
assert.equal(hydrated.settings.shadowsEnabled, true);
assert.equal(hydrated.settings.particlesEnabled, true);
assert.equal(hydrated.settings.hudOpacity, 0.84);
assert.equal(hydrated.settings.hintsEnabled, true);
assert.equal(hydrated.autoFactoryOrder.stepIndex, 0);
assert.equal(hydrated.gardenPlots.length, defaults.gardenPlots.length);
const exportedJson = exportLocalStateJson(defaults);
const reimported = importLocalStateJson(exportedJson);
assert.ok(reimported && reimported.profiles.salim.displayName === defaults.profiles.salim.displayName);

// 15. Verify Deep Exploration Quests, Construction Sim, 60 Vehicle Missions, Terrain & Hydration
assert.equal(UNDERWATER_QUESTS.length, 10, 'Expected 10 Underwater story quests');
assert.equal(DINO_VALLEY_QUESTS.length, 12, 'Expected 12 Dino Valley story quests');
assert.equal(CONSTRUCTION_SIM_STEPS.length, 4, 'Expected 4 Construction Simulator stages');
assert.equal(VEHICLE_MISSIONS.length, 60, 'Expected 60 Special Vehicle Missions');

for (const q of [...UNDERWATER_QUESTS, ...DINO_VALLEY_QUESTS]) {
  assert.ok(q.ruTitle.length > 0 && q.kzTitle.length > 0, `Missing RU/KZ title on ${q.id}`);
  assert.ok(q.ruDialogue.length > 0 && q.kzDialogue.length > 0, `Missing RU/KZ dialogue on ${q.id}`);
}
for (const vm of VEHICLE_MISSIONS) {
  assert.ok(vm.ruTitle.length > 0 && vm.kzTitle.length > 0, `Missing RU/KZ title on ${vm.id}`);
  assert.ok(vm.ruBrief.length > 0 && vm.kzBrief.length > 0, `Missing RU/KZ brief on ${vm.id}`);
}

assert.equal(groundHeightAt(0, 0, 'family_city'), 0, 'Starter plaza at (0,0) must sit at y=0');
assert.equal(defaults.constructionStage, 0);
assert.equal(defaults.dinoCycleAuto, true);
assert.deepEqual(defaults.underwaterQuestIds, []);
assert.deepEqual(defaults.dinoQuestIds, []);
assert.deepEqual(defaults.completedVehicleMissionIds, []);
assert.equal(hydrated.constructionStage, 0);
assert.equal(hydrated.dinoCycleAuto, true);
assert.deepEqual(hydrated.underwaterQuestIds, []);
assert.deepEqual(hydrated.dinoQuestIds, []);
assert.deepEqual(hydrated.completedVehicleMissionIds, []);

// 16. Verify Object Interaction localization keys, removedWorldObjectIds hydration & PBR texture exports
const requiredInteractionKeys = [
  'inspectBtn',
  'pickUpBtn',
  'dropHereBtn',
  'moveObjBtn',
  'removeObjBtn',
  'movingPrompt',
  'carriedLabel',
  'categoryCharacter',
  'categoryDinosaur',
  'categoryAnimal',
  'categoryBlock',
  'categoryVehicle',
  'categoryProp',
  'inspectorVoiceBtn',
  'objectRemovedMsg',
  'objectMovedMsg',
  'objectPickedUpMsg',
  'objectDroppedMsg',
] as const;
for (const key of requiredInteractionKeys) {
  assert.ok(UI_TEXT.ru[key] && UI_TEXT.ru[key].length > 0, `Missing RU key ${key}`);
  assert.ok(UI_TEXT.kz[key] && UI_TEXT.kz[key].length > 0, `Missing KZ key ${key}`);
}

assert.deepEqual(defaults.removedWorldObjectIds, {});
assert.deepEqual(hydrated.removedWorldObjectIds, {});

assert.equal(typeof proceduralTex.getProceduralTextureCacheSize, 'function');
assert.equal(typeof proceduralTex.disposeProceduralTextureCache, 'function');
assert.equal(typeof proceduralTex.createDinoScaleBumpTexture, 'function');
assert.equal(typeof proceduralTex.createDinoScaleRoughnessTexture, 'function');
assert.equal(typeof proceduralTex.createBarkBumpTexture, 'function');
assert.equal(typeof proceduralTex.createWoodRoughnessTexture, 'function');
assert.equal(typeof proceduralTex.createWoodPlankBumpTexture, 'function');
assert.equal(typeof proceduralTex.createStoneRoughnessTexture, 'function');
assert.equal(typeof proceduralTex.createBrickBumpTexture, 'function');
assert.equal(typeof proceduralTex.createBrickRoughnessTexture, 'function');
assert.equal(typeof proceduralTex.createBrushedMetalBumpTexture, 'function');
assert.equal(typeof proceduralTex.createBrushedMetalRoughnessTexture, 'function');
assert.equal(proceduralTex.getProceduralTextureCacheSize(), 0);
proceduralTex.disposeProceduralTextureCache();

// 17. Verify Mobile Controls, Flight, Vehicle, Postcard & Voice Settings defaults + keys
const requiredMobileVoiceKeys = [
  'talkBtn',
  'postcardBtn',
  'postcardTitle',
  'postcardTakePhoto',
  'voiceToneLabel',
  'voiceToneWarm',
  'voiceToneBright',
  'voiceToneCalm',
  'voiceSelectLabel',
  'voiceAutoLabel',
  'voiceTestBtn',
  'mobileStyleLabel',
  'mobileStyleDpad',
  'mobileStyleStick',
  'flyUpBtn',
  'flyDownBtn',
  'gasBtn',
  'brakeBtn',
  'steerLeftBtn',
  'steerRightBtn',
] as const;
for (const key of requiredMobileVoiceKeys) {
  assert.ok(UI_TEXT.ru[key] && UI_TEXT.ru[key].length > 0, `Missing RU key ${key}`);
  assert.ok(UI_TEXT.kz[key] && UI_TEXT.kz[key].length > 0, `Missing KZ key ${key}`);
}
assert.equal(defaults.settings.voiceTone, 'warm');
assert.equal(defaults.settings.mobileControlStyle, 'dpad_joystick');
assert.equal(hydrated.settings.voiceTone, 'warm');
assert.equal(hydrated.settings.mobileControlStyle, 'dpad_joystick');

console.log('ALL SALIM & SAFINA MAGIC WORLD TESTS PASSED!');

