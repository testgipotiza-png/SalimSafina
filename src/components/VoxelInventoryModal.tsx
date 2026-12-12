import React, { useMemo, useState } from 'react';
import {
  Anvil,
  ArrowUpDown,
  Backpack,
  Check,
  Edit3,
  Globe2,
  Lock,
  Pickaxe,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  canCraftRecipe,
  CRAFTING_RECIPES,
  CraftingRecipe,
  HARVEST_TOOLS_META,
} from '../data/craftingRecipes';
import {
  getVoxelMeta,
  VOXEL_BLOCKS,
  VOXEL_CATEGORIES,
  VoxelCategoryId,
} from '../data/voxelCatalog';
import {
  HarvestToolId,
  Language,
  SandboxGameMode,
  SavedVoxelWorldSlot,
  VoxelTypeId,
} from '../types/game';

export type VoxelInventoryTab = 'blocks' | 'craft' | 'tools' | 'worlds';

interface VoxelInventoryModalProps {
  isOpen: boolean;
  initialTab?: VoxelInventoryTab;
  lang: Language;
  isSafina: boolean;
  sandboxMode: SandboxGameMode;
  hotbar: VoxelTypeId[];
  selectedSlot: number;
  collectedCounts: Record<number, number>;
  unlockedHarvestTools: HarvestToolId[];
  activeHarvestTool: HarvestToolId;
  activeWorldName: string;
  seed: number;
  editedCount: number;
  savedSlots: SavedVoxelWorldSlot[];
  onSelectSlot: (slotIndex: number) => void;
  onAssignVoxelToSlot: (slotIndex: number, voxelId: VoxelTypeId) => void;
  onCraftRecipe: (recipe: CraftingRecipe) => void;
  onSelectHarvestTool: (toolId: HarvestToolId) => void;
  onChangeSandboxMode: (mode: SandboxGameMode) => void;
  onRenameActiveWorld: (name: string) => void;
  onSaveWorldSlot: (name: string) => void;
  onLoadWorldSlot: (slot: SavedVoxelWorldSlot) => void;
  onDeleteWorldSlot: (slotId: string) => void;
  onCreateNewWorld: (name: string) => void;
  onClose: () => void;
}

export const VoxelInventoryModal: React.FC<VoxelInventoryModalProps> = ({
  isOpen,
  initialTab = 'blocks',
  lang,
  isSafina,
  sandboxMode,
  hotbar,
  selectedSlot,
  collectedCounts,
  unlockedHarvestTools,
  activeHarvestTool,
  activeWorldName,
  seed,
  editedCount,
  savedSlots,
  onSelectSlot,
  onAssignVoxelToSlot,
  onCraftRecipe,
  onSelectHarvestTool,
  onChangeSandboxMode,
  onRenameActiveWorld,
  onSaveWorldSlot,
  onLoadWorldSlot,
  onDeleteWorldSlot,
  onCreateNewWorld,
  onClose,
}) => {
  const [tab, setTab] = useState<VoxelInventoryTab>(initialTab);
  const [category, setCategory] = useState<VoxelCategoryId | 'all'>('all');
  const [sortBy, setSortBy] = useState<'category' | 'rarity' | 'count'>('category');
  const [search, setSearch] = useState('');
  const [worldNameInput, setWorldNameInput] = useState(activeWorldName);

  React.useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setWorldNameInput(activeWorldName);
    }
  }, [isOpen, initialTab, activeWorldName]);

  const filteredBlocks = useMemo(() => {
    const rarityOrder = { common: 0, rare: 1, magic: 2 };
    const list = VOXEL_BLOCKS.filter((b) => {
      if (category !== 'all' && b.category !== category) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return b.ru.toLowerCase().includes(q) || b.kz.toLowerCase().includes(q);
      }
      return true;
    });
    if (sortBy === 'rarity') {
      return [...list].sort((a, b) => rarityOrder[b.rarity] - rarityOrder[a.rarity]);
    }
    if (sortBy === 'count') {
      return [...list].sort((a, b) => (collectedCounts[b.id] ?? 0) - (collectedCounts[a.id] ?? 0));
    }
    return list;
  }, [category, search, sortBy, collectedCounts]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/32 p-3 sm:p-6">
      <div className="w-full max-w-4xl max-h-[90vh] rounded-[28px] bg-[#FFFDF8]/92 border-4 border-sky-200/90 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 bg-sky-50 border-b-2 border-sky-100">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              onClick={() => setTab('blocks')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                tab === 'blocks'
                  ? 'bg-sky-600 text-white shadow'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Backpack className="w-4 h-4" />
              {lang === 'kz' ? 'Блоктар' : 'Блоки'} ({VOXEL_BLOCKS.length})
            </button>

            {!isSafina && (
              <>
                <button
                  onClick={() => setTab('craft')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                    tab === 'craft'
                      ? 'bg-orange-500 text-white shadow'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Anvil className="w-4 h-4" />
                  {lang === 'kz' ? 'Құрастыру' : 'Крафт'} ({CRAFTING_RECIPES.length})
                </button>

                <button
                  onClick={() => setTab('tools')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                    tab === 'tools'
                      ? 'bg-slate-900 text-white shadow'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Pickaxe className="w-4 h-4" />
                  {lang === 'kz' ? 'Құралдар' : 'Инструменты'} ({unlockedHarvestTools.length}/
                  {HARVEST_TOOLS_META.length})
                </button>
              </>
            )}

            <button
              onClick={() => setTab('worlds')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                tab === 'worlds'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Globe2 className="w-4 h-4" />
              {lang === 'kz' ? 'Әлемдер' : 'Миры'} ({savedSlots.length})
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-2xl bg-white border border-slate-200 hover:bg-rose-50 text-slate-700 flex items-center justify-center shrink-0 cursor-pointer"
            aria-label={lang === 'kz' ? 'Жабу' : 'Закрыть'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'blocks' && (
            <div className="flex flex-col gap-4">
              {/* Category filter + sort + search */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => setCategory('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                      category === 'all'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {lang === 'kz' ? 'Барлығы' : 'Все блоки'}
                  </button>
                  {VOXEL_CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setCategory(c.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                        category === c.id
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {lang === 'kz' ? c.kz : c.ru}
                    </button>
                  ))}
                </div>

                {!isSafina && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        setSortBy((s) =>
                          s === 'category' ? 'rarity' : s === 'rarity' ? 'count' : 'category',
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold text-slate-700 cursor-pointer"
                    >
                      <ArrowUpDown className="w-3.5 h-3.5" />
                      {sortBy === 'category'
                        ? lang === 'kz'
                          ? 'Санат'
                          : 'Категория'
                        : sortBy === 'rarity'
                          ? lang === 'kz'
                            ? 'Сиректік'
                            : 'Редкость'
                          : lang === 'kz'
                            ? 'Қор'
                            : 'Запас'}
                    </button>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={lang === 'kz' ? 'Іздеу...' : 'Поиск блока...'}
                        className="pl-8 pr-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              <p className="text-xs font-bold text-slate-500">
                {lang === 'kz'
                  ? `Слотты таңдап (#${selectedSlot + 1}), блокты басыңыз:`
                  : `Нажмите на любой блок, чтобы положить его в выбранный слот #${selectedSlot + 1}:`}
              </p>

              {/* Blocks Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {filteredBlocks.map((b) => {
                  const isInSelected = hotbar[selectedSlot] === b.id;
                  const mined = collectedCounts[b.id] ?? 0;
                  return (
                    <button
                      key={b.id}
                      onClick={() => onAssignVoxelToSlot(selectedSlot, b.id)}
                      className={`p-3 rounded-2xl border-2 flex items-center gap-3 text-left transition-all cursor-pointer ${
                        isInSelected
                          ? 'bg-sky-50 border-sky-500 ring-2 ring-amber-400'
                          : 'bg-white border-slate-200 hover:border-sky-300 hover:bg-sky-50/40'
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-xl border-2 border-black/15 shrink-0 relative overflow-hidden shadow-inner"
                        style={{ backgroundColor: b.colorHex }}
                      >
                        {b.topColorHex && (
                          <div
                            className="absolute inset-x-0 top-0 h-3 border-b border-black/10"
                            style={{ backgroundColor: b.topColorHex }}
                          />
                        )}
                        {b.isGlowing && (
                          <Sparkles className="w-4 h-4 text-white absolute inset-0 m-auto drop-shadow" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-900 truncate">
                          {lang === 'kz' ? b.kz : b.ru}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 mt-0.5">
                          <span>{sandboxMode === 'creative' ? '∞' : mined}</span>
                          {b.rarity === 'magic' && (
                            <span className="px-1 py-0.5 rounded bg-fuchsia-100 text-fuchsia-700 text-[9px] font-black">
                              {lang === 'kz' ? 'Сиқыр' : 'Магия'}
                            </span>
                          )}
                          {b.rarity === 'rare' && (
                            <span className="px-1 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-black">
                              {lang === 'kz' ? 'Сирек' : 'Редкий'}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Mini Hotbar Target Picker */}
              <div className="pt-3 border-t-2 border-slate-100">
                <div className="text-xs font-extrabold text-slate-600 mb-2">
                  {lang === 'kz' ? 'Жылдам панель слоттары (1–9):' : 'Слоты быстрой панели (1–9):'}
                </div>
                <div className="grid grid-cols-9 gap-1.5">
                  {hotbar.slice(0, 9).map((vid, idx) => {
                    const meta = getVoxelMeta(vid);
                    const sel = idx === selectedSlot;
                    return (
                      <button
                        key={`mini-${idx}-${vid}`}
                        onClick={() => onSelectSlot(idx)}
                        className={`p-1.5 rounded-xl border-2 flex flex-col items-center cursor-pointer ${
                          sel
                            ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                            : 'bg-white border-slate-200 hover:border-sky-300'
                        }`}
                      >
                        <span className="text-[10px] font-black text-slate-400">{idx + 1}</span>
                        <div
                          className="w-6 h-6 rounded-md border border-black/15 mt-0.5"
                          style={{ backgroundColor: meta?.colorHex ?? '#CBD5E1' }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'craft' && (
            <div className="flex flex-col gap-3">
              <div className="p-3 rounded-2xl bg-orange-50 border border-orange-200 text-xs font-bold text-orange-950 flex flex-wrap items-center justify-between gap-2">
                <span>
                  {sandboxMode === 'creative'
                    ? lang === 'kz'
                      ? 'Шығармашылық режимде барлық рецепттерді тегін құрастыруға болады!'
                      : 'В режиме Творчества любой рецепт создаётся мгновенно (а в режиме Исследователя нужны добытые ресурсы)!'
                    : lang === 'kz'
                      ? 'Қажетті ресурстарды жинап, жаңа блоктар мен киркалар жаса!'
                      : 'Собирайте руду, дерево и глину, чтобы создавать кирки и волшебные блоки!'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CRAFTING_RECIPES.map((recipe) => {
                  const hasResources =
                    sandboxMode === 'creative' || canCraftRecipe(recipe, collectedCounts);
                  const alreadyUnlockedTool =
                    recipe.outputKind === 'tool' &&
                    recipe.outputToolId &&
                    unlockedHarvestTools.includes(recipe.outputToolId);
                  const outMeta =
                    recipe.outputKind === 'block' && recipe.outputVoxelId
                      ? getVoxelMeta(recipe.outputVoxelId)
                      : null;

                  const stationBadge =
                    recipe.station === 'hand'
                      ? lang === 'kz'
                        ? 'Қол'
                        : 'Вручную'
                      : recipe.station === 'workbench'
                        ? lang === 'kz'
                          ? 'Үстел'
                          : 'Верстак'
                        : lang === 'kz'
                          ? 'Пеш'
                          : 'Печь';

                  return (
                    <div
                      key={recipe.id}
                      className="p-3.5 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-11 h-11 rounded-xl border-2 border-black/15 shrink-0 flex items-center justify-center shadow-inner"
                          style={{
                            backgroundColor:
                              outMeta?.colorHex ??
                              (recipe.outputKind === 'tool' ? '#F59E0B' : '#CBD5E1'),
                          }}
                        >
                          {recipe.outputKind === 'tool' && (
                            <Pickaxe className="w-5 h-5 text-white drop-shadow" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs sm:text-sm font-black text-slate-900 truncate">
                              {lang === 'kz' ? recipe.kz : recipe.ru}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-extrabold shrink-0">
                              {stationBadge}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            {recipe.ingredients.map((ing) => {
                              const ingMeta = getVoxelMeta(ing.voxelId);
                              const owned = collectedCounts[ing.voxelId] ?? 0;
                              const enough = sandboxMode === 'creative' || owned >= ing.count;
                              return (
                                <span
                                  key={`${recipe.id}-${ing.voxelId}`}
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${
                                    enough
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                      : 'bg-rose-50 border-rose-200 text-rose-700'
                                  }`}
                                >
                                  <span
                                    className="w-2.5 h-2.5 rounded-sm border border-black/20"
                                    style={{ backgroundColor: ingMeta?.colorHex ?? '#94A3B8' }}
                                  />
                                  {(lang === 'kz' ? ingMeta?.kz : ingMeta?.ru)?.split(' ')[0]}{' '}
                                  {sandboxMode === 'creative'
                                    ? `×${ing.count}`
                                    : `${owned}/${ing.count}`}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => onCraftRecipe(recipe)}
                        disabled={!hasResources || Boolean(alreadyUnlockedTool)}
                        className={`px-3 py-2 rounded-xl text-xs font-black shrink-0 cursor-pointer transition-colors ${
                          alreadyUnlockedTool
                            ? 'bg-emerald-100 text-emerald-800 cursor-default'
                            : hasResources
                              ? 'bg-orange-500 hover:bg-orange-600 text-white border-b-2 border-orange-700'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {alreadyUnlockedTool
                          ? lang === 'kz'
                            ? 'Ашық'
                            : 'Есть'
                          : lang === 'kz'
                            ? 'Жасау'
                            : 'Создать'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'tools' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HARVEST_TOOLS_META.map((tool) => {
                const isUnlocked = unlockedHarvestTools.includes(tool.id);
                const isEquipped = activeHarvestTool === tool.id;
                return (
                  <div
                    key={tool.id}
                    className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3 ${
                      isEquipped
                        ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-300'
                        : isUnlocked
                          ? 'bg-white border-slate-200'
                          : 'bg-slate-50 border-slate-200 opacity-80'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-inner shrink-0 border border-black/15"
                        style={{ backgroundColor: tool.colorHex }}
                      >
                        {isUnlocked ? (
                          <Pickaxe className="w-5 h-5" />
                        ) : (
                          <Lock className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-black text-slate-900 truncate">
                          {lang === 'kz' ? tool.kz : tool.ru}
                        </div>
                        <div className="text-xs font-bold text-slate-600 mt-0.5">
                          {lang === 'kz' ? tool.descKz : tool.descRu}
                        </div>
                      </div>
                    </div>

                    {isUnlocked ? (
                      <button
                        onClick={() => onSelectHarvestTool(tool.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                          isEquipped
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                        }`}
                      >
                        {isEquipped && <Check className="w-3.5 h-3.5" />}
                        {isEquipped
                          ? lang === 'kz'
                            ? 'Таңдалды'
                            : 'В руках'
                          : lang === 'kz'
                            ? 'Алу'
                            : 'Взять'}
                      </button>
                    ) : (
                      <button
                        onClick={() => setTab('craft')}
                        className="px-3 py-2 rounded-xl bg-orange-100 hover:bg-orange-200 text-orange-900 text-xs font-extrabold shrink-0 cursor-pointer"
                      >
                        {lang === 'kz' ? 'Крафт' : 'Скрафтить'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'worlds' && (
            <div className="flex flex-col gap-4">
              {/* Sandbox Game Mode Switcher */}
              <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 flex flex-col gap-2">
                <div className="text-xs font-black text-sky-950">
                  {lang === 'kz' ? 'Құмсалғыш ойын режимі:' : 'Режим игры в 3D-песочнице:'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      {
                        id: 'creative' as SandboxGameMode,
                        ru: 'Творчество (∞ блоки)',
                        kz: 'Шығармашылық (∞)',
                        descRu: 'Неограниченные блоки, свободное строительство',
                        descKz: 'Шексіз блоктар, еркін құрылыс',
                      },
                      {
                        id: 'explorer' as SandboxGameMode,
                        ru: 'Исследователь (добыча)',
                        kz: 'Зерттеуші (ресурс)',
                        descRu: 'Добывай ресурсы киркой и крафти на верстаке',
                        descKz: 'Ресурс жинап, үстелде заттар жаса',
                      },
                      {
                        id: 'adventure' as SandboxGameMode,
                        ru: 'Приключение (квесты)',
                        kz: 'Шытырман (оқиға)',
                        descRu: 'Биомы, порталы, тайники и задания',
                        descKz: 'Биомдар, порталдар және тапсырмалар',
                      },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => onChangeSandboxMode(m.id)}
                      className={`p-3 rounded-xl border-2 text-left cursor-pointer transition-colors ${
                        sandboxMode === m.id
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      <div className="text-xs font-black">{lang === 'kz' ? m.kz : m.ru}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          sandboxMode === m.id ? 'text-sky-100' : 'text-slate-500'
                        }`}
                      >
                        {lang === 'kz' ? m.descKz : m.descRu}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Current Active World Status & Save Controls */}
              <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-200 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-black text-emerald-950">{activeWorldName}</div>
                    <div className="text-xs font-bold text-emerald-800">
                      Seed #{seed} · {lang === 'kz' ? 'Өзгертілген блоктар' : 'Изменено блоков'}:{' '}
                      {editedCount}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-white border border-emerald-200 text-[11px] font-extrabold text-emerald-700">
                    {lang === 'kz' ? 'Автосақтау қосулы' : 'Автосохранение активно'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={worldNameInput}
                    onChange={(e) => setWorldNameInput(e.target.value)}
                    placeholder={lang === 'kz' ? 'Әлем атауы...' : 'Название мира...'}
                    className="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-white border border-emerald-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                  <button
                    onClick={() => {
                      const trimmed = worldNameInput.trim();
                      if (trimmed) onRenameActiveWorld(trimmed);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-extrabold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    {lang === 'kz' ? 'Атын сақтау' : 'Переименовать'}
                  </button>
                  <button
                    onClick={() =>
                      onSaveWorldSlot(
                        worldNameInput.trim() ||
                          (lang === 'kz' ? 'Біздің сиқырлы әлем' : 'Наш волшебный мир'),
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black border-b-2 border-emerald-800 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {lang === 'kz' ? 'Слотқа сақтау' : 'Сохранить слот'}
                  </button>
                  <button
                    onClick={() =>
                      onCreateNewWorld(
                        lang === 'kz'
                          ? `Жаңа әлем #${savedSlots.length + 1}`
                          : `Новый мир #${savedSlots.length + 1}`,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black border-b-2 border-sky-800 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {lang === 'kz' ? 'Жаңа сид' : 'Новый мир (новый сид)'}
                  </button>
                </div>
              </div>

              {/* Saved World Slots */}
              <div className="flex flex-col gap-2">
                <div className="text-xs font-extrabold text-slate-600">
                  {lang === 'kz' ? 'Сақталған әлемдер:' : 'Сохранённые миры:'}
                </div>
                {savedSlots.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs font-bold text-slate-500">
                    {lang === 'kz'
                      ? 'Әзірге сақталған слоттар жоқ. Жоғарыда «Сақтау» түймесін басыңыз!'
                      : 'Сохранённых слотов пока нет. Нажмите «Сохранить слот» выше, чтобы создать копию!'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {savedSlots.map((slot) => (
                      <div
                        key={slot.id}
                        className="p-3.5 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-slate-900 truncate">
                            {slot.name}
                          </div>
                          <div className="text-[11px] font-bold text-slate-500">
                            Seed #{slot.seed} · {slot.editedCount}{' '}
                            {lang === 'kz' ? 'блок' : 'блоков'}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => onLoadWorldSlot(slot)}
                            className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold cursor-pointer"
                          >
                            {lang === 'kz' ? 'Ашу' : 'Загрузить'}
                          </button>
                          <button
                            onClick={() => onDeleteWorldSlot(slot.id)}
                            className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                            aria-label="Delete saved world"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
