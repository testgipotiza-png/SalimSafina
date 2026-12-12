import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Construction,
  MapPin,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Truck,
  X,
} from 'lucide-react';
import {
  CONSTRUCTION_SIM_STEPS,
  DINO_VALLEY_QUESTS,
  UNDERWATER_QUESTS,
  VEHICLE_MISSIONS,
} from '../data/deepExplorationQuests';
import { t, WORLDS_LIST } from '../data/localization';
import { Language, WorldId } from '../types/game';

export type MissionTrackerTab = 'expedition' | 'construction' | 'vehicles';

interface MissionTrackerModalProps {
  open: boolean;
  lang: Language;
  worldId: WorldId;
  initialTab?: MissionTrackerTab;
  underwaterQuestIds: string[];
  dinoQuestIds: string[];
  constructionStage: number;
  completedVehicleMissionIds: string[];
  activeVehicleChassis?: string;
  activeVehicleMissionId: string | null;
  vehicleDriveMeters: Record<string, number>;
  dinoCycleAuto: boolean;
  playerStars: number;
  onSelectTab?: (tab: MissionTrackerTab) => void;
  onTeleportToSpot: (targetWorld: WorldId, x: number, z: number) => void;
  onAdvanceConstruction: () => void;
  onResetConstruction: () => void;
  onSelectVehicleMission: (missionId: string) => void;
  onToggleDinoCycle: () => void;
  onClose: () => void;
}

export function getMissionTargetMeters(index: number): number {
  return 40 + ((index - 1) % 4) * 20;
}

export const MissionTrackerModal: React.FC<MissionTrackerModalProps> = ({
  open,
  lang,
  worldId,
  initialTab,
  underwaterQuestIds,
  dinoQuestIds,
  constructionStage,
  completedVehicleMissionIds,
  activeVehicleChassis,
  activeVehicleMissionId,
  vehicleDriveMeters,
  dinoCycleAuto,
  playerStars,
  onTeleportToSpot,
  onAdvanceConstruction,
  onResetConstruction,
  onSelectVehicleMission,
  onToggleDinoCycle,
  onClose,
}) => {
  const defaultTab: MissionTrackerTab =
    initialTab ??
    (worldId === 'construction_city'
      ? 'construction'
      : worldId === 'vehicle_factory' || worldId === 'transport'
        ? 'vehicles'
        : 'expedition');

  const [tab, setTab] = useState<MissionTrackerTab>(defaultTab);
  const [expeditionWorld, setExpeditionWorld] = useState<'underwater' | 'dino_valley'>(
    worldId === 'dino_valley' ? 'dino_valley' : 'underwater',
  );
  const [vehicleFilter, setVehicleFilter] = useState<'all' | 'world' | 'driven'>('all');

  const filteredVehicleMissions = useMemo(() => {
    if (vehicleFilter === 'driven' && activeVehicleChassis) {
      return VEHICLE_MISSIONS.filter((m) => m.vehicleType === activeVehicleChassis);
    }
    if (vehicleFilter === 'world') {
      const worldMatches = VEHICLE_MISSIONS.filter((m) => m.worldId === worldId);
      return worldMatches.length > 0 ? worldMatches : VEHICLE_MISSIONS;
    }
    return VEHICLE_MISSIONS;
  }, [vehicleFilter, activeVehicleChassis, worldId]);

  if (!open) return null;

  const activeQuests = expeditionWorld === 'underwater' ? UNDERWATER_QUESTS : DINO_VALLEY_QUESTS;
  const completedSet = new Set(
    expeditionWorld === 'underwater' ? underwaterQuestIds : dinoQuestIds,
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-3 sm:p-5">
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl backdrop-blur-md bg-[#FFFDF8]/88 border-[3px] border-white/75 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200/70 bg-white/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-xl font-black text-slate-900 truncate">
                {tab === 'expedition'
                  ? t(lang, 'deepQuestsTitle')
                  : tab === 'construction'
                    ? t(lang, 'constructionSimTitle')
                    : t(lang, 'vehicleMissionsTitle')}
              </h2>
              <p className="text-xs font-bold text-slate-600 truncate">
                {lang === 'kz'
                  ? `Су асты: ${underwaterQuestIds.length}/10 · Дино: ${dinoQuestIds.length}/12 · Құрылыс: ${constructionStage}/4 · Техника: ${completedVehicleMissionIds.length}/60`
                  : `Океан: ${underwaterQuestIds.length}/10 · Дино: ${dinoQuestIds.length}/12 · Стройка: ${constructionStage}/4 · Техника: ${completedVehicleMissionIds.length}/60`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-10 w-10 rounded-2xl bg-white/80 hover:bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0 cursor-pointer"
            aria-label={t(lang, 'close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-6 py-2.5 bg-white/30 border-b border-slate-200/60 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setTab('expedition')}
            className={`min-h-[40px] px-3.5 rounded-2xl text-xs sm:text-sm font-black inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition ${
              tab === 'expedition'
                ? 'bg-sky-600 text-white shadow'
                : 'bg-white/75 hover:bg-white text-slate-800 border border-slate-200/80'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>{t(lang, 'deepQuestsBtn')}</span>
            <span className="px-1.5 py-0.5 rounded-lg bg-black/15 text-[11px] tabular-nums">
              {underwaterQuestIds.length + dinoQuestIds.length}/22
            </span>
          </button>

          <button
            onClick={() => setTab('construction')}
            className={`min-h-[40px] px-3.5 rounded-2xl text-xs sm:text-sm font-black inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition ${
              tab === 'construction'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'bg-white/75 hover:bg-white text-slate-800 border border-slate-200/80'
            }`}
          >
            <Construction className="w-4 h-4" />
            <span>{t(lang, 'constructionSimTitle')}</span>
            <span className="px-1.5 py-0.5 rounded-lg bg-black/10 text-[11px] tabular-nums">
              {constructionStage}/4
            </span>
          </button>

          <button
            onClick={() => setTab('vehicles')}
            className={`min-h-[40px] px-3.5 rounded-2xl text-xs sm:text-sm font-black inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition ${
              tab === 'vehicles'
                ? 'bg-emerald-600 text-white shadow'
                : 'bg-white/75 hover:bg-white text-slate-800 border border-slate-200/80'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>{t(lang, 'vehicleMissionsBtn')}</span>
            <span className="px-1.5 py-0.5 rounded-lg bg-black/15 text-[11px] tabular-nums">
              {completedVehicleMissionIds.length}/60
            </span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {tab === 'expedition' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setExpeditionWorld('underwater')}
                    className={`min-h-[40px] px-3.5 rounded-2xl text-xs font-black cursor-pointer ${
                      expeditionWorld === 'underwater'
                        ? 'bg-cyan-600 text-white shadow'
                        : 'bg-white/75 text-slate-800 border border-slate-200'
                    }`}
                  >
                    🌊 {lang === 'kz' ? 'Су асты әлемі' : 'Подводный мир'} ({underwaterQuestIds.length}/10)
                  </button>
                  <button
                    onClick={() => setExpeditionWorld('dino_valley')}
                    className={`min-h-[40px] px-3.5 rounded-2xl text-xs font-black cursor-pointer ${
                      expeditionWorld === 'dino_valley'
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-white/75 text-slate-800 border border-slate-200'
                    }`}
                  >
                    🦕 {lang === 'kz' ? 'Динозаврлар алқабы' : 'Долина динозавров'} ({dinoQuestIds.length}/12)
                  </button>
                </div>

                {expeditionWorld === 'dino_valley' && (
                  <button
                    onClick={onToggleDinoCycle}
                    className={`min-h-[40px] px-3 rounded-2xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer border ${
                      dinoCycleAuto
                        ? 'bg-indigo-600 text-white border-indigo-400'
                        : 'bg-white/80 text-slate-800 border-slate-200'
                    }`}
                  >
                    {dinoCycleAuto ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-500" />}
                    <span>
                      {t(lang, 'cycleAutoLabel')}: {dinoCycleAuto ? 'ON' : 'OFF'}
                    </span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {activeQuests.map((q) => {
                  const done = completedSet.has(q.id);
                  return (
                    <div
                      key={q.id}
                      className={`rounded-2xl p-3 border-2 flex flex-col justify-between gap-2 transition ${
                        done
                          ? 'bg-emerald-50/80 border-emerald-300/90'
                          : 'bg-white/75 border-slate-200/85'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="text-2xl leading-none shrink-0 mt-0.5">
                          {q.badgeEmoji}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-slate-900 leading-snug">
                              {q.order}. {lang === 'kz' ? q.kzTitle : q.ruTitle}
                            </span>
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <span className="text-[11px] font-black text-amber-700 whitespace-nowrap">
                                +{q.rewardStars} ★
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-semibold text-slate-600 mt-1 leading-snug">
                            {lang === 'kz' ? q.kzHint : q.ruHint}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        {q.prefersNight ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-100 text-indigo-900 text-[10px] font-black">
                            <Moon className="w-3 h-3" />
                            {lang === 'kz' ? 'Түнде жарқырайды' : 'Сияет ночью'}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-500">
                            ({q.x}, {q.z})
                          </span>
                        )}

                        <button
                          onClick={() => {
                            onTeleportToSpot(q.worldId, q.x, q.z);
                            onClose();
                          }}
                          className="min-h-[34px] px-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          {lang === 'kz' ? 'Орынға бару' : 'К точке'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'construction' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-amber-50/85 border-2 border-amber-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-black text-amber-950">
                    {constructionStage >= 4
                      ? `🏡 ${t(lang, 'constructionDoneLabel')}`
                      : `${t(lang, 'constructionSimTitle')} (${constructionStage}/4)`}
                  </div>
                  <div className="mt-1.5 w-52 h-2.5 rounded-full bg-amber-200/80 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
                      style={{ width: `${Math.min(100, (constructionStage / 4) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {constructionStage < 4 ? (
                    <button
                      onClick={onAdvanceConstruction}
                      className="min-h-[42px] px-4 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center gap-1.5 shadow cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      {t(lang, 'constructionAdvanceBtn')}
                    </button>
                  ) : (
                    <button
                      onClick={onResetConstruction}
                      className="min-h-[42px] px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm inline-flex items-center gap-1.5 shadow cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      {t(lang, 'constructionResetBtn')}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      onTeleportToSpot('construction_city', 12, -10);
                      onClose();
                    }}
                    className="min-h-[42px] px-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-black text-xs inline-flex items-center gap-1 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4" />
                    {lang === 'kz' ? 'Алаңға' : 'На стройку'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CONSTRUCTION_SIM_STEPS.map((step) => {
                  const isDone = constructionStage > step.stage;
                  const isCurrent = constructionStage === step.stage;
                  return (
                    <div
                      key={step.id}
                      className={`rounded-2xl p-3.5 border-2 flex flex-col gap-2 ${
                        isDone
                          ? 'bg-emerald-50/85 border-emerald-300'
                          : isCurrent
                            ? 'bg-amber-50/90 border-amber-400 shadow-md'
                            : 'bg-white/70 border-slate-200/80 opacity-85'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-2xl">{step.badgeEmoji}</span>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-900/10 text-[11px] font-black text-slate-700 uppercase">
                          {step.vehicleRequired}
                        </span>
                      </div>
                      <h3 className="text-sm font-black text-slate-900">
                        {lang === 'kz' ? step.kzTitle : step.ruTitle}
                      </h3>
                      <p className="text-xs font-semibold text-slate-600">
                        {lang === 'kz' ? step.kzHint : step.ruHint}
                      </p>
                      <div className="flex items-center justify-between text-xs font-black pt-1">
                        <span className="text-amber-700">+{step.rewardStars} ★</span>
                        {isDone && (
                          <span className="text-emerald-700 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            {lang === 'kz' ? 'Орындалды' : 'Готово'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'vehicles' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => setVehicleFilter('all')}
                    className={`min-h-[36px] px-3 rounded-xl text-xs font-black cursor-pointer ${
                      vehicleFilter === 'all'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white/80 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {lang === 'kz' ? 'Барлығы (60)' : 'Все (60)'}
                  </button>
                  <button
                    onClick={() => setVehicleFilter('world')}
                    className={`min-h-[36px] px-3 rounded-xl text-xs font-black cursor-pointer ${
                      vehicleFilter === 'world'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white/80 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {lang === 'kz' ? 'Осы әлемде' : 'Для этого мира'}
                  </button>
                  {activeVehicleChassis && (
                    <button
                      onClick={() => setVehicleFilter('driven')}
                      className={`min-h-[36px] px-3 rounded-xl text-xs font-black cursor-pointer ${
                        vehicleFilter === 'driven'
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-amber-50 text-amber-900 border border-amber-300'
                      }`}
                    >
                      🚗 {activeVehicleChassis}
                    </button>
                  )}
                </div>
                <span className="text-xs font-bold text-slate-600">
                  {lang === 'kz'
                    ? 'Көлікке отырып жүрсең — миссия автоматты орындалады!'
                    : 'Сядь в нужную технику и проедь маршрут — миссия засчитается сама!'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {filteredVehicleMissions.map((m) => {
                  const done = completedVehicleMissionIds.includes(m.id);
                  const locked = playerStars < m.unlockStars;
                  const isActive = activeVehicleMissionId === m.id;
                  const targetMeters = getMissionTargetMeters(m.index);
                  const drivenMeters = Math.min(
                    targetMeters,
                    Math.round(vehicleDriveMeters[m.vehicleType] ?? 0),
                  );
                  const worldMeta = WORLDS_LIST.find((w) => w.id === m.worldId);
                  return (
                    <div
                      key={m.id}
                      className={`rounded-2xl p-3 border-2 flex flex-col justify-between gap-2 ${
                        done
                          ? 'bg-emerald-50/85 border-emerald-300'
                          : isActive
                            ? 'bg-sky-50/90 border-sky-400 shadow'
                            : locked
                              ? 'bg-slate-100/80 border-slate-200 opacity-75'
                              : 'bg-white/75 border-slate-200/85'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="text-2xl leading-none shrink-0">{m.badgeEmoji}</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-black text-slate-900 truncate">
                              #{m.index} {lang === 'kz' ? m.kzTitle : m.ruTitle}
                            </span>
                            <span className="text-[11px] font-black text-amber-700 whitespace-nowrap">
                              +{m.rewardStars} ★
                            </span>
                          </div>
                          <p className="text-[11px] font-semibold text-slate-600 mt-0.5 leading-snug">
                            {lang === 'kz' ? m.kzBrief : m.ruBrief}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                        <span className="font-bold text-slate-600 truncate">
                          {worldMeta ? (lang === 'kz' ? worldMeta.kz : worldMeta.ru) : m.worldId} ·{' '}
                          {done ? `${targetMeters}/${targetMeters}м` : `${drivenMeters}/${targetMeters}м`}
                        </span>

                        {done ? (
                          <span className="inline-flex items-center gap-1 font-black text-emerald-700">
                            <CheckCircle2 className="w-4 h-4" />
                            {lang === 'kz' ? 'Орындалды' : 'Выполнено'}
                          </span>
                        ) : locked ? (
                          <span className="font-black text-slate-500">
                            🔒 {m.unlockStars} ★
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              onSelectVehicleMission(m.id);
                              onTeleportToSpot(m.worldId, 0, 2);
                              onClose();
                            }}
                            className="min-h-[32px] px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer whitespace-nowrap"
                          >
                            {lang === 'kz' ? 'Орындау' : 'В рейс'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
