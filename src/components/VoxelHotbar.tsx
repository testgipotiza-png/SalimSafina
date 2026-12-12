import React, { useState } from 'react';
import {
  Anvil,
  Backpack,
  Box,
  ClipboardCopy,
  ClipboardPaste,
  Columns3,
  CopyX,
  Eraser,
  Feather,
  FolderOpen,
  Hammer,
  Layers,
  Minus,
  Pickaxe,
  Pipette,
  Redo2,
  RotateCw,
  Save,
  Sparkles,
  TrendingUp,
  Undo2,
  Wand2,
} from 'lucide-react';
import { ARCHITECT_BLUEPRINTS } from '../data/blockWorldCatalog';
import { getHarvestToolMeta } from '../data/craftingRecipes';
import { t } from '../data/localization';
import { getVoxelMeta } from '../data/voxelCatalog';
import { BLOCK_TEMPLATES } from '../data/worldsData';
import {
  BlockStampMode,
  HarvestToolId,
  Language,
  SandboxGameMode,
  VoxelToolMode,
  VoxelTypeId,
} from '../types/game';

interface VoxelHotbarProps {
  lang: Language;
  isSafina: boolean;
  worldName: string;
  sandboxMode: SandboxGameMode;
  activeHarvestTool: HarvestToolId;
  hotbar: VoxelTypeId[];
  selectedSlot: number;
  collectedCounts: Record<number, number>;
  toolMode: VoxelToolMode;
  stampMode: BlockStampMode;
  isFlying: boolean;
  canUndo: boolean;
  canRedo: boolean;
  copyPatternCount: number;
  pendingAnchor: { x: number; y: number; z: number } | null;
  activeBlueprintId: string | null;
  blueprintProgressCount: number;
  blueprintTotalCount: number;
  ghostPreviewCount?: number;
  onSelectSlot: (slotIndex: number) => void;
  onSelectToolMode: (mode: VoxelToolMode) => void;
  onSelectStampMode: (stamp: BlockStampMode) => void;
  onChangeSandboxMode: (mode: SandboxGameMode) => void;
  onRotateCopyPattern: () => void;
  onRotateStamp?: () => void;
  onClearAnchor: () => void;
  onToggleFlying: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onOpenInventory: (tab?: 'blocks' | 'craft' | 'tools' | 'worlds') => void;
  onSelectBlueprintGhost: (bpId: string | null) => void;
  onInstantBuildBlueprint: (bpId: string) => void;
  onLoadTemplate: (templateId: string) => void;
}

const STAMP_OPTIONS: Array<{ id: BlockStampMode; label: string }> = [
  { id: '1x1', label: '1×1' },
  { id: 'wall3x1', label: '3×1' },
  { id: 'row5', label: '5×1' },
  { id: 'col1x3', label: '1×3' },
  { id: 'area3x3', label: '3×3' },
];

export const VoxelHotbar: React.FC<VoxelHotbarProps> = ({
  lang,
  isSafina,
  worldName,
  sandboxMode,
  activeHarvestTool,
  hotbar,
  selectedSlot,
  collectedCounts,
  toolMode,
  stampMode,
  isFlying,
  canUndo,
  canRedo,
  copyPatternCount,
  pendingAnchor,
  activeBlueprintId,
  blueprintProgressCount,
  blueprintTotalCount,
  ghostPreviewCount = 0,
  onSelectSlot,
  onSelectToolMode,
  onSelectStampMode,
  onChangeSandboxMode,
  onRotateCopyPattern,
  onRotateStamp,
  onClearAnchor,
  onToggleFlying,
  onUndo,
  onRedo,
  onOpenInventory,
  onSelectBlueprintGhost,
  onInstantBuildBlueprint,
  onLoadTemplate,
}) => {
  const [showBlueprints, setShowBlueprints] = useState(false);
  const harvestToolMeta = getHarvestToolMeta(activeHarvestTool);

  const cycleSandboxMode = () => {
    const order: SandboxGameMode[] = ['creative', 'explorer', 'adventure'];
    const next = order[(order.indexOf(sandboxMode) + 1) % order.length];
    onChangeSandboxMode(next);
  };

  const sandboxLabel =
    sandboxMode === 'creative'
      ? lang === 'kz'
        ? 'Шығармашылық ∞'
        : 'Творчество ∞'
      : sandboxMode === 'explorer'
        ? lang === 'kz'
          ? 'Зерттеуші'
          : 'Исследователь'
        : lang === 'kz'
          ? 'Шытырман'
          : 'Приключение';

  return (
    <div className="w-full flex flex-col gap-2 text-slate-50">
      {/* Row 1: Primary & Pro Building Tools, Stamps, Undo/Redo, Craft, Tools, Inventory, World Save */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <button
          onClick={() => onSelectToolMode('place')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
            toolMode === 'place'
              ? 'bg-blue-500 text-white border-blue-700'
              : 'bg-white/12 text-slate-100 border-white/18 hover:bg-white/20'
          }`}
        >
          <Hammer className="w-3.5 h-3.5 live-icon" />
          {lang === 'kz' ? 'Қою' : 'Ставить'}
        </button>

        <button
          onClick={() => onSelectToolMode('break')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
            toolMode === 'break'
              ? 'bg-rose-500 text-white border-rose-700'
              : 'bg-rose-500/20 text-rose-200 border-rose-400/35 hover:bg-rose-500/35'
          }`}
        >
          <Eraser className="w-3.5 h-3.5 live-icon" />
          {lang === 'kz' ? 'Бұзу' : 'Ломать'}
        </button>

        <button
          onClick={() => onSelectToolMode('eyedropper')}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
            toolMode === 'eyedropper'
              ? 'bg-cyan-500 text-slate-950 border-cyan-700'
              : 'bg-white/12 text-slate-100 border-white/18 hover:bg-white/20'
          }`}
        >
          <Pipette className="w-3.5 h-3.5 live-icon" />
          {!isSafina && (lang === 'kz' ? 'Тамшуыр' : 'Пипетка')}
        </button>

        {!isSafina && (
          <>
            <button
              onClick={() => onSelectToolMode('line')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
                toolMode === 'line'
                  ? 'bg-indigo-500 text-white border-indigo-700'
                  : 'bg-white/12 text-slate-100 border-white/18 hover:bg-white/20'
              }`}
              title={lang === 'kz' ? 'Сызық (2 нүкте)' : 'Линия (2 клика)'}
            >
              <Minus className="w-3.5 h-3.5 live-icon" />
              {lang === 'kz' ? 'Сызық' : 'Линия'}
            </button>

            <button
              onClick={() => onSelectToolMode('wall')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
                toolMode === 'wall'
                  ? 'bg-indigo-500 text-white border-indigo-700'
                  : 'bg-white/12 text-slate-100 border-white/18 hover:bg-white/20'
              }`}
              title={lang === 'kz' ? 'Қабырға (2 нүкте)' : 'Стена 4 блока (2 клика)'}
            >
              <Columns3 className="w-3.5 h-3.5 live-icon" />
              {lang === 'kz' ? 'Қабырға' : 'Стена'}
            </button>

            <button
              onClick={() => onSelectToolMode('stairs')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
                toolMode === 'stairs'
                  ? 'bg-indigo-500 text-white border-indigo-700'
                  : 'bg-white/12 text-slate-100 border-white/18 hover:bg-white/20'
              }`}
              title={lang === 'kz' ? 'Баспалдақ (2 нүкте)' : 'Лестница (2 клика)'}
            >
              <TrendingUp className="w-3.5 h-3.5 live-icon" />
              {lang === 'kz' ? 'Баспалдақ' : 'Лестница'}
            </button>

            <button
              onClick={() => onSelectToolMode('fill')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
                toolMode === 'fill'
                  ? 'bg-indigo-500 text-white border-indigo-700'
                  : 'bg-white/12 text-slate-100 border-white/18 hover:bg-white/20'
              }`}
              title={lang === 'kz' ? 'Толтыру (2 нүкте)' : 'Заливка области (2 клика)'}
            >
              <Box className="w-3.5 h-3.5 live-icon" />
              {lang === 'kz' ? 'Толтыру' : 'Заливка'}
            </button>

            <button
              onClick={() => onSelectToolMode('copy')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
                toolMode === 'copy'
                  ? 'bg-teal-500 text-slate-950 border-teal-700'
                  : 'bg-teal-500/20 text-teal-100 border-teal-400/35 hover:bg-teal-500/35'
              }`}
              title={lang === 'kz' ? 'Көшіру (2 нүкте)' : 'Копировать постройку (2 клика)'}
            >
              <ClipboardCopy className="w-3.5 h-3.5 live-icon" />
              {lang === 'kz' ? 'Көшіру' : 'Копия'}
            </button>

            <button
              onClick={() => onSelectToolMode('paste')}
              disabled={copyPatternCount === 0}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors disabled:opacity-40 ${
                toolMode === 'paste'
                  ? 'bg-teal-500 text-slate-950 border-teal-700'
                  : 'bg-teal-500/20 text-teal-100 border-teal-400/35 hover:bg-teal-500/35'
              }`}
              title={lang === 'kz' ? 'Қою (көшірілген)' : 'Вставить постройку'}
            >
              <ClipboardPaste className="w-3.5 h-3.5 live-icon" />
              {lang === 'kz' ? 'Орналастыру' : 'Вставить'}
              {copyPatternCount > 0 ? ` (${copyPatternCount})` : ''}
            </button>

            {copyPatternCount > 0 && (
              <button
                onClick={onRotateCopyPattern}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-amber-400/25 hover:bg-amber-400/40 text-amber-100 border-b-2 border-amber-300/40 text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                title={lang === 'kz' ? '90° бұру' : 'Повернуть на 90°'}
              >
                <RotateCw className="w-3.5 h-3.5 live-icon" />
                90°
              </button>
            )}

            <button
              onClick={() => onSelectToolMode('demolish_area')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
                toolMode === 'demolish_area'
                  ? 'bg-rose-600 text-white border-rose-800'
                  : 'bg-rose-500/20 text-rose-200 border-rose-400/35 hover:bg-rose-500/35'
              }`}
              title={lang === 'kz' ? 'Аймақты бұзу (2 нүкте)' : 'Снести область (2 клика)'}
            >
              <CopyX className="w-3.5 h-3.5 live-icon" />
              {lang === 'kz' ? 'Снос' : 'Снос'}
            </button>
          </>
        )}

        <button
          onClick={onToggleFlying}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
            isFlying
              ? 'bg-sky-500 text-white border-sky-700'
              : 'bg-sky-400/20 text-sky-100 border-sky-300/35 hover:bg-sky-400/35'
          }`}
          title="F / 2×Space"
        >
          <Feather className="w-3.5 h-3.5 live-icon" />
          {lang === 'kz' ? 'Ұшу' : 'Полёт'}
        </button>

        {!isSafina && (
          <div className="flex items-center gap-1 pl-1.5 border-l border-white/18 shrink-0">
            {STAMP_OPTIONS.map((sm) => (
              <button
                key={sm.id}
                onClick={() => onSelectStampMode(sm.id)}
                className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-extrabold whitespace-nowrap cursor-pointer ${
                  stampMode === sm.id
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-white/12 text-slate-100 hover:bg-white/22'
                }`}
              >
                {sm.label}
              </button>
            ))}
            <button
              onClick={onRotateStamp ?? onRotateCopyPattern}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-amber-400/25 hover:bg-amber-400/40 text-amber-100 text-[11px] font-extrabold whitespace-nowrap cursor-pointer"
              title={t(lang, 'rotateHint')}
            >
              <RotateCw className="w-3 h-3 live-icon" />
              {t(lang, 'rotateHint')}
            </button>
            {ghostPreviewCount > 1 && (
              <span className="px-2 py-1 rounded-lg bg-sky-400/25 text-sky-100 text-[11px] font-black whitespace-nowrap">
                {t(lang, 'ghostCountLabel')}: {ghostPreviewCount}
              </span>
            )}
          </div>
        )}

        <div className="h-5 w-px bg-white/18 mx-0.5 shrink-0" />

        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 disabled:opacity-40 text-xs font-extrabold text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Undo voxel action"
          title="Ctrl+Z"
        >
          <Undo2 className="w-3.5 h-3.5 live-icon" />
          <span className="hidden md:inline">{lang === 'kz' ? 'Болдырмау' : 'Назад'}</span>
        </button>

        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 disabled:opacity-40 text-xs font-extrabold text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Redo voxel action"
          title="Ctrl+Y"
        >
          <Redo2 className="w-3.5 h-3.5 live-icon" />
        </button>

        <button
          onClick={() => setShowBlueprints((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
            showBlueprints || activeBlueprintId
              ? 'bg-indigo-500 text-white'
              : 'bg-indigo-400/20 text-indigo-100 border border-indigo-300/35 hover:bg-indigo-400/35'
          }`}
        >
          <Layers className="w-3.5 h-3.5 live-icon" />
          {lang === 'kz' ? 'Сызбалар' : 'Чертежи'}
        </button>

        {!isSafina && (
          <>
            <button
              onClick={() => onOpenInventory('craft')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white border-b-2 border-orange-700 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Anvil className="w-3.5 h-3.5 live-icon" />
              {lang === 'kz' ? 'Құрастыру' : 'Крафт'}
            </button>

            <button
              onClick={() => onOpenInventory('tools')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/16 hover:bg-white/24 text-amber-200 border border-white/20 text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
              title={lang === 'kz' ? harvestToolMeta.kz : harvestToolMeta.ru}
            >
              <Pickaxe className="w-3.5 h-3.5 text-amber-300 live-icon" />
              <span className="max-w-[85px] truncate">
                {lang === 'kz' ? harvestToolMeta.kz.split(' ')[0] : harvestToolMeta.ru.split(' ')[0]}
              </span>
            </button>

            <button
              onClick={cycleSandboxMode}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer border ${
                sandboxMode === 'creative'
                  ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400/40 hover:bg-emerald-500/35'
                  : sandboxMode === 'explorer'
                    ? 'bg-sky-500/25 text-sky-100 border-sky-400/40 hover:bg-sky-500/35'
                    : 'bg-violet-500/25 text-violet-100 border-violet-400/40 hover:bg-violet-500/35'
              }`}
              title={lang === 'kz' ? 'Ойын режимін ауыстыру' : 'Сменить режим песочницы'}
            >
              <Sparkles className="w-3.5 h-3.5 live-icon" />
              {sandboxLabel}
            </button>
          </>
        )}

        <button
          onClick={() => onOpenInventory('blocks')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 border-b-2 border-amber-600 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer"
          title="B / I"
        >
          <Backpack className="w-3.5 h-3.5 live-icon" />
          {lang === 'kz' ? 'Инвентарь' : 'Инвентарь'}
        </button>

        <button
          onClick={() => onOpenInventory('worlds')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-b-2 border-emerald-700 text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5 live-icon" />
          <FolderOpen className="w-3.5 h-3.5 hidden sm:inline live-icon" />
          <span className="max-w-[100px] truncate">{worldName}</span>
        </button>
      </div>

      {/* Pending 2-point Anchor Banner */}
      {pendingAnchor && (
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-sky-500/25 border border-sky-300/45 text-xs font-extrabold text-sky-100">
          <span>
            {lang === 'kz'
              ? `1-нүкте орнатылды (${pendingAnchor.x}, ${pendingAnchor.y}, ${pendingAnchor.z}). Аяқтау үшін 2-нүктені басыңыз!`
              : `Точка 1 выбрана (${pendingAnchor.x}, ${pendingAnchor.y}, ${pendingAnchor.z}). Нажмите точку 2 на блоке или отмена:`}
          </span>
          <button
            onClick={onClearAnchor}
            className="px-2.5 py-1 rounded-lg bg-white/15 border border-white/25 text-white hover:bg-white/25 cursor-pointer whitespace-nowrap"
          >
            {lang === 'kz' ? 'Болдырмау' : 'Сбросить'}
          </button>
        </div>
      )}

      {/* Optional Blueprints & Quick Templates strip */}
      {showBlueprints && (
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {ARCHITECT_BLUEPRINTS.map((bp) => {
            const isSelected = activeBlueprintId === bp.id;
            return (
              <div
                key={bp.id}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border shrink-0 ${
                  isSelected ? 'bg-indigo-500/30 border-indigo-300' : 'bg-white/10 border-white/18'
                }`}
              >
                <button
                  onClick={() => onSelectBlueprintGhost(isSelected ? null : bp.id)}
                  className="text-xs font-bold text-slate-50 whitespace-nowrap cursor-pointer"
                >
                  {lang === 'kz' ? bp.kz : bp.ru}
                  {isSelected && blueprintTotalCount > 0
                    ? ` (${blueprintProgressCount}/${blueprintTotalCount})`
                    : ''}
                </button>
                <button
                  onClick={() => onInstantBuildBlueprint(bp.id)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-bold whitespace-nowrap cursor-pointer"
                >
                  <Wand2 className="w-3 h-3 live-icon" />
                  {lang === 'kz' ? 'Салу' : 'Построить'}
                </button>
              </div>
            );
          })}
          {BLOCK_TEMPLATES.slice(0, 4).map((tpl) => (
            <button
              key={tpl.id}
              onClick={() => onLoadTemplate(tpl.id)}
              className="px-2.5 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/40 text-amber-100 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'kz' ? tpl.kz : tpl.ru}
            </button>
          ))}
        </div>
      )}

      {/* Row 2: 9-Slot Voxel Hotbar */}
      <div className="grid grid-cols-9 gap-1.5">
        {hotbar.slice(0, 9).map((voxelId, idx) => {
          const meta = getVoxelMeta(voxelId);
          const selected = selectedSlot === idx;
          const ownedCount = collectedCounts[voxelId] ?? 0;
          const outOfStock = sandboxMode !== 'creative' && ownedCount <= 0;

          return (
            <button
              key={`${idx}-${voxelId}`}
              onClick={() => onSelectSlot(idx)}
              className={`relative rounded-2xl p-1.5 flex flex-col items-center justify-center border-2 transition-all cursor-pointer ${
                isSafina ? 'min-h-[60px]' : 'min-h-[54px]'
              } ${
                selected
                  ? 'bg-sky-400/25 border-amber-300 ring-2 ring-amber-400 -translate-y-0.5 shadow-md'
                  : outOfStock
                    ? 'bg-white/5 border-white/12 opacity-65 hover:border-sky-300/60'
                    : 'bg-white/10 border-white/20 hover:border-sky-300/70'
              }`}
              title={meta ? (lang === 'kz' ? meta.kz : meta.ru) : ''}
            >
              <span className="absolute top-1 left-1.5 text-[10px] font-black text-slate-300 leading-none">
                {idx + 1}
              </span>
              <span
                className={`absolute top-1 right-1 text-[10px] font-black px-1 rounded leading-tight ${
                  sandboxMode === 'creative'
                    ? 'text-emerald-200 bg-emerald-500/30'
                    : ownedCount > 0
                      ? 'text-sky-100 bg-sky-500/30'
                      : 'text-rose-200 bg-rose-500/30'
                }`}
              >
                {sandboxMode === 'creative' ? '∞' : ownedCount}
              </span>
              <div
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg border-2 border-white/25 shadow-inner relative overflow-hidden"
                style={{ backgroundColor: meta?.colorHex ?? '#CBD5E1' }}
              >
                {meta?.topColorHex && (
                  <div
                    className="absolute inset-x-0 top-0 h-2.5 border-b border-black/15"
                    style={{ backgroundColor: meta.topColorHex }}
                  />
                )}
                {meta?.isGlowing && <div className="absolute inset-1.5 rounded bg-white/45" />}
                {meta?.isTransparent && (
                  <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent" />
                )}
              </div>
              <span className="mt-0.5 text-[10px] font-extrabold text-slate-100 truncate max-w-full leading-tight">
                {meta ? (lang === 'kz' ? meta.kz : meta.ru).split(' ')[0] : '—'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
