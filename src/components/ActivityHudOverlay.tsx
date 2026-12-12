import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Construction,
  Droplets,
  Fish,
  Magnet,
  ShieldAlert,
  Sprout,
  X,
} from 'lucide-react';
import {
  CITY_PATROL_ITEMS,
  CONSTRUCTION_CARGO_CRATES,
  FISH_SPECIES,
  GARDEN_CROPS,
} from '../data/gardenAndFishing';
import { t } from '../data/localization';
import {
  FishSpeciesId,
  FishingCatchRecord,
  GardenCropId,
  GardenPlotState,
  HarvestInventory,
  Language,
} from '../types/game';

interface ActivityHudOverlayProps {
  lang: Language;
  craneState: { active: boolean; heldCrateId: string | null };
  craneDeliveredCrateIds: string[];
  policeState: { active: boolean; sirenOn: boolean; carryingItemId: string | null };
  policePatrolCompletedIds: string[];
  activeGardenPlot: GardenPlotState | null;
  selectedCropId: GardenCropId;
  harvestInventory: HarvestInventory;
  fishingState: { phase: 'idle' | 'waiting' | 'bite'; nearWater: boolean };
  fishingCollection: Partial<Record<FishSpeciesId, FishingCatchRecord>>;
  onSelectCrop: (cropId: GardenCropId) => void;
  onPlantPlot: (plotId: string, cropId: GardenCropId) => void;
  onWaterPlot: (plotId: string) => void;
  onHarvestPlot: (plotId: string) => void;
  onFeedHarvestToAnimal: (cropId: GardenCropId) => void;
  onCloseGardenPlot: () => void;
  onCraneNudge: (dSlew: number, dTrolley: number, dDrop: number) => void;
  onCraneGrabOrDrop: () => void;
  onCraneExit: () => void;
  onTogglePoliceSiren: () => void;
  onCastOrReelFishing: () => void;
}

export const ActivityHudOverlay: React.FC<ActivityHudOverlayProps> = ({
  lang,
  craneState,
  craneDeliveredCrateIds,
  policeState,
  policePatrolCompletedIds,
  activeGardenPlot,
  selectedCropId,
  harvestInventory,
  fishingState,
  fishingCollection,
  onSelectCrop,
  onPlantPlot,
  onWaterPlot,
  onHarvestPlot,
  onFeedHarvestToAnimal,
  onCloseGardenPlot,
  onCraneNudge,
  onCraneGrabOrDrop,
  onCraneExit,
  onTogglePoliceSiren,
  onCastOrReelFishing,
}) => {
  const caughtSpeciesCount = Object.keys(fishingCollection).length;
  const totalHarvestCount = Object.values(harvestInventory).reduce((s, n) => s + n, 0);

  return (
    <div className="fixed top-[max(4.5rem,calc(env(safe-area-inset-top)+3.75rem))] right-safe z-20 flex flex-col items-end gap-2 pointer-events-none max-w-[270px] sm:max-w-[320px] max-h-[46dvh] overflow-y-auto pr-0.5">
      {/* Tower Crane Controls Card */}
      {craneState.active && (
        <div className="glass-panel pointer-events-auto w-full rounded-2xl border-amber-300/45 p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-black text-amber-200">
              <Construction className="w-4 h-4 text-amber-300 live-icon" />
              <span>
                {t(lang, 'craneModeTitle')} ({craneDeliveredCrateIds.length}/{CONSTRUCTION_CARGO_CRATES.length})
              </span>
            </div>
            <button
              onClick={onCraneExit}
              className="min-h-[44px] px-2.5 rounded-xl bg-white/12 hover:bg-white/22 border border-white/20 text-xs font-extrabold text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(lang, 'craneExitBtn')}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => onCraneNudge(0.28, 0, 0)}
              className="min-h-[44px] rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/35 text-amber-100 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 live-icon" /> A
            </button>
            <button
              onClick={() => onCraneNudge(0, 0.8, 0)}
              className="min-h-[44px] rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/35 text-amber-100 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowUp className="w-4 h-4 live-icon" /> W
            </button>
            <button
              onClick={() => onCraneNudge(-0.28, 0, 0)}
              className="min-h-[44px] rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/35 text-amber-100 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              D <ArrowRight className="w-4 h-4 live-icon" />
            </button>
            <button
              onClick={() => onCraneNudge(0, 0, -0.7)}
              className="min-h-[44px] rounded-xl bg-sky-400/20 hover:bg-sky-400/35 border border-sky-300/35 text-sky-100 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5 live-icon" /> ↑
            </button>
            <button
              onClick={() => onCraneNudge(0, -0.8, 0)}
              className="min-h-[44px] rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/35 text-amber-100 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowDown className="w-4 h-4 live-icon" /> S
            </button>
            <button
              onClick={() => onCraneNudge(0, 0, 0.7)}
              className="min-h-[44px] rounded-xl bg-sky-400/20 hover:bg-sky-400/35 border border-sky-300/35 text-sky-100 font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5 live-icon" /> ↓
            </button>
          </div>

          <button
            onClick={onCraneGrabOrDrop}
            className="min-h-[44px] w-full rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Magnet className="w-4 h-4 live-icon" />
            {t(lang, 'craneGrabDropBtn')} (E)
          </button>
        </div>
      )}

      {/* Police Car Patrol Card */}
      {policeState.active && (
        <div className="glass-panel pointer-events-auto w-full rounded-2xl border-sky-400/45 p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-black text-slate-50">
              <ShieldAlert className="w-4 h-4 text-rose-400 live-icon" />
              <span>
                {t(lang, 'policePatrolTitle')} ({policePatrolCompletedIds.length}/{CITY_PATROL_ITEMS.length})
              </span>
            </div>
            <button
              onClick={onTogglePoliceSiren}
              className={`min-h-[44px] px-3 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
                policeState.sirenOn
                  ? 'bg-rose-500 text-white'
                  : 'bg-white/12 hover:bg-white/22 text-slate-100 border border-white/20'
              }`}
            >
              🚨 {t(lang, 'policeSirenBtn')}
            </button>
          </div>
          <p className="text-[11px] font-bold text-slate-200 leading-snug">
            {policeState.carryingItemId
              ? lang === 'kz'
                ? 'Зат көлікте! Полиция бекетіне (көк белгі) жеткіз!'
                : 'Находка в машине! Отвези на пост полиции!'
              : t(lang, 'policePatrolHint')}
          </p>
        </div>
      )}

      {/* Garden Farming Card */}
      {activeGardenPlot && (
        <div className="glass-panel pointer-events-auto w-full rounded-2xl border-emerald-400/45 p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-black text-emerald-200">
              <Sprout className="w-4 h-4 text-emerald-300 live-icon" />
              <span>{t(lang, 'gardenTitle')}</span>
            </div>
            <button
              onClick={onCloseGardenPlot}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-100 cursor-pointer"
              aria-label={t(lang, 'close')}
            >
              <X className="w-4 h-4 live-icon" />
            </button>
          </div>

          {activeGardenPlot.stage === 0 ? (
            <>
              <div className="grid grid-cols-2 gap-1.5">
                {GARDEN_CROPS.map((crop) => (
                  <button
                    key={crop.id}
                    onClick={() => onSelectCrop(crop.id)}
                    className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      selectedCropId === crop.id
                        ? 'bg-emerald-500/30 border-emerald-300 text-emerald-100'
                        : 'bg-white/10 border-white/18 text-slate-100 hover:bg-white/18'
                    }`}
                  >
                    <span>{crop.emoji}</span>
                    <span className="truncate">{lang === 'kz' ? crop.kz : crop.ru}</span>
                  </button>
                ))}
              </div>
              <button
                onClick={() => onPlantPlot(activeGardenPlot.id, selectedCropId)}
                className="min-h-[44px] w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs whitespace-nowrap cursor-pointer"
              >
                🌱 {t(lang, 'plantCropBtn')}
              </button>
            </>
          ) : activeGardenPlot.stage < 3 ? (
            <button
              onClick={() => onWaterPlot(activeGardenPlot.id)}
              className="min-h-[44px] w-full rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-black text-xs inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Droplets className="w-4 h-4 live-icon" />
              {t(lang, 'waterCropBtn')} ({activeGardenPlot.stage}/3)
            </button>
          ) : (
            <button
              onClick={() => onHarvestPlot(activeGardenPlot.id)}
              className="min-h-[44px] w-full rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs whitespace-nowrap cursor-pointer"
            >
              🧺 {t(lang, 'harvestCropBtn')}
            </button>
          )}

          {totalHarvestCount > 0 && (
            <div className="pt-1.5 border-t border-white/15 flex flex-wrap gap-1.5">
              {GARDEN_CROPS.filter((c) => (harvestInventory[c.id] ?? 0) > 0).map((c) => (
                <button
                  key={c.id}
                  onClick={() => onFeedHarvestToAnimal(c.id)}
                  className="min-h-[44px] px-2.5 py-1 rounded-xl bg-amber-400/20 border border-amber-300/40 text-[11px] font-extrabold text-amber-100 whitespace-nowrap shrink-0 cursor-pointer"
                  title={t(lang, 'feedCropBtn')}
                >
                  {c.emoji} ×{harvestInventory[c.id]} · 🐾
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Fishing Controls Pill */}
      {(fishingState.nearWater || fishingState.phase !== 'idle') && (
        <div className="glass-panel pointer-events-auto rounded-2xl border-cyan-400/45 p-2.5 flex items-center gap-2">
          <button
            onClick={onCastOrReelFishing}
            className={`min-h-[44px] px-3.5 py-2 rounded-xl font-black text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              fishingState.phase === 'bite'
                ? 'bg-rose-500 hover:bg-rose-400 text-white'
                : fishingState.phase === 'waiting'
                  ? 'bg-sky-400/25 text-sky-100 border border-sky-300/40'
                  : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
            }`}
          >
            <Fish className="w-4 h-4 live-icon" />
            {fishingState.phase === 'bite'
              ? t(lang, 'reelFishBtn')
              : fishingState.phase === 'waiting'
                ? t(lang, 'fishingWaiting')
                : t(lang, 'castRodBtn')}
          </button>
          <span className="text-xs font-extrabold text-cyan-200 whitespace-nowrap pr-1">
            🐟 {caughtSpeciesCount}/{FISH_SPECIES.length}
          </span>
        </div>
      )}
    </div>
  );
};
