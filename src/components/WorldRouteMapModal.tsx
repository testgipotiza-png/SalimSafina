import React from 'react';
import { CheckCircle2, Compass, Lock, Sparkles, Star, Volume2, X } from 'lucide-react';
import { getStageText, getWorldRoute } from '../data/worldLevels';
import { WORLDS_LIST } from '../data/localization';
import { Language, WorldId } from '../types/game';

interface WorldRouteMapModalProps {
  open: boolean;
  lang: Language;
  worldId: WorldId;
  completedStageIndex: number; // 0..5
  currentStageProgress?: number;
  isSafinaMode: boolean;
  onClose: () => void;
  onSpeakHint: (text: string) => void;
  onCompleteCurrentStage: () => void;
}

export const WorldRouteMapModal: React.FC<WorldRouteMapModalProps> = ({
  open,
  lang,
  worldId,
  completedStageIndex,
  currentStageProgress = 0,
  isSafinaMode,
  onClose,
  onSpeakHint,
  onCompleteCurrentStage,
}) => {
  if (!open) return null;

  const stages = getWorldRoute(worldId);
  const worldMeta = WORLDS_LIST.find((w) => w.id === worldId);
  const worldTitle = worldMeta ? (lang === 'ru' ? worldMeta.ru : worldMeta.kz) : worldId;
  const clampedStage = Math.max(0, Math.min(5, completedStageIndex));
  const isAllDone = clampedStage >= 5;
  const activeStage = stages[Math.min(4, clampedStage)];
  const activeCopy = getStageText(activeStage, lang);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-4 border-amber-300/90 bg-gradient-to-b from-amber-50/92 to-white/92 p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-amber-200 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-2xl shadow-md">
              {activeStage.badgeIcon}
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">
                {lang === 'ru' ? 'Карта приключений' : 'Саяхат картасы'} — {worldTitle}
              </h2>
              <p className="text-xs font-bold text-amber-700">
                {lang === 'ru'
                  ? `Пройдено этапов: ${clampedStage} из 5`
                  : `Өткен кезеңдер: 5-тен ${clampedStage}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 hover:bg-slate-200"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Visual 5-Stage Path */}
        <div className="my-5 grid gap-3">
          {stages.map((stage, idx) => {
            const copy = getStageText(stage, lang);
            const isDone = idx < clampedStage;
            const isCurrent = idx === clampedStage;
            const isLocked = idx > clampedStage;
            const progCount = isCurrent
              ? Math.min(stage.targetCount, Math.max(0, currentStageProgress))
              : 0;

            return (
              <div
                key={stage.index}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3 transition-all ${
                  isDone
                    ? 'border-emerald-300 bg-emerald-50'
                    : isCurrent
                      ? 'border-amber-400 bg-amber-50 shadow-md'
                      : 'border-slate-200 bg-slate-50 opacity-70'
                }`}
              >
                <div
                  className={`flex shrink-0 items-center justify-center rounded-2xl text-2xl font-black shadow-sm ${
                    isSafinaMode ? 'h-14 w-14' : 'h-12 w-12'
                  } ${
                    isDone
                      ? 'bg-emerald-500 text-white'
                      : isCurrent
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-7 w-7" />
                  ) : isLocked ? (
                    <Lock className="h-5 w-5" />
                  ) : (
                    <span>{stage.badgeIcon}</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      {lang === 'ru' ? `Этап ${idx + 1}` : `${idx + 1}-кезең`}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-200/70 px-2 py-0.5 text-xs font-black text-amber-900">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-600" />+{stage.rewardStars}
                    </span>
                    {isCurrent && stage.targetCount > 1 && (
                      <span className="rounded-lg bg-sky-100 px-2 py-0.5 text-xs font-black text-sky-800">
                        {progCount}/{stage.targetCount}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-black text-slate-900">{copy.title}</h3>
                  {!isSafinaMode && (
                    <p className="text-xs font-semibold text-slate-600">{copy.hint}</p>
                  )}
                </div>

                {isCurrent && (
                  <button
                    type="button"
                    onClick={() => onSpeakHint(copy.voice)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-500 text-white shadow hover:bg-sky-600"
                    title={lang === 'ru' ? 'Подсказка голосом' : 'Дауыстық көмек'}
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-amber-200 pt-4">
          {!isAllDone ? (
            <>
              <button
                type="button"
                onClick={() => onSpeakHint(activeCopy.voice)}
                className="flex min-h-[44px] items-center gap-2 rounded-2xl bg-sky-500 px-4 py-2.5 text-sm font-black text-white shadow hover:bg-sky-600"
              >
                <Volume2 className="h-5 w-5" />
                {lang === 'ru' ? 'Помоги, Луми!' : 'Луми, көмектес!'}
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-2.5 text-sm font-black text-white shadow hover:bg-emerald-600"
                >
                  <Compass className="h-5 w-5" />
                  {lang === 'ru' ? 'К цели в 3D!' : '3D мақсатқа бару!'}
                </button>
                <button
                  type="button"
                  onClick={onCompleteCurrentStage}
                  className="flex min-h-[44px] items-center gap-2 rounded-2xl bg-amber-400 px-4 py-2.5 text-sm font-black text-slate-950 shadow hover:bg-amber-500"
                >
                  <Sparkles className="h-5 w-5" />
                  {lang === 'ru' ? 'Засчитать этап' : 'Кезеңді аяқтау'}
                </button>
              </div>
            </>
          ) : (
            <div className="flex w-full items-center justify-between gap-3 rounded-2xl bg-emerald-100 p-3">
              <span className="text-base font-black text-emerald-900">
                🎉{' '}
                {lang === 'ru'
                  ? 'Все 5 этапов пройдены! Мир сияет!'
                  : 'Барлық 5 кезең аяқталды! Әлем жарқырады!'}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-black text-white"
              >
                {lang === 'ru' ? 'Играть дальше' : 'Ойнауды жалғастыру'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
