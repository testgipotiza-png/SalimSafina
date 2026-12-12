import React from 'react';
import { ArrowRight, RotateCcw, Star, Trophy, X } from 'lucide-react';
import { WORLDS_LIST } from '../data/localization';
import { Language, WorldId } from '../types/game';

interface WorldVictoryModalProps {
  open: boolean;
  lang: Language;
  worldId: WorldId;
  earnedStars: number;
  hasNextWorld: boolean;
  nextWorldId?: WorldId;
  onNextLevel: () => void;
  onPlayAgain: () => void;
  onClose: () => void;
}

export const WorldVictoryModal: React.FC<WorldVictoryModalProps> = ({
  open,
  lang,
  worldId,
  earnedStars,
  hasNextWorld,
  nextWorldId,
  onNextLevel,
  onPlayAgain,
  onClose,
}) => {
  if (!open) return null;

  const worldMeta = WORLDS_LIST.find((w) => w.id === worldId);
  const worldTitle = worldMeta ? (lang === 'ru' ? worldMeta.ru : worldMeta.kz) : worldId;
  const nextMeta = nextWorldId ? WORLDS_LIST.find((w) => w.id === nextWorldId) : undefined;
  const nextTitle = nextMeta ? (lang === 'ru' ? nextMeta.ru : nextMeta.kz) : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="relative w-full max-w-lg rounded-3xl border-4 border-amber-300/90 bg-gradient-to-b from-amber-50/92 via-white/92 to-emerald-50/92 p-6 text-center shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 hover:bg-slate-200"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg">
          <Trophy className="h-11 w-11" />
        </div>

        <h2 className="text-2xl font-black text-slate-900 sm:text-3xl">
          {lang === 'ru' ? 'Уровень пройден!' : 'Деңгей аяқталды!'}
        </h2>
        <p className="mt-1 text-base font-extrabold text-emerald-700">{worldTitle}</p>

        <p className="mt-2 text-sm font-semibold text-slate-600">
          {lang === 'ru'
            ? 'Все 5 этапов выполнены! Друзья и зверята очень рады!'
            : 'Барлық 5 кезең орындалды! Достар мен жануарлар өте қуанышты!'}
        </p>

        <div className="mx-auto my-5 flex w-fit items-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-100 px-5 py-2.5 text-lg font-black text-amber-900 shadow-sm">
          <Star className="h-6 w-6 fill-amber-400 text-amber-600" />
          <span>
            +{earnedStars} {lang === 'ru' ? 'звёзд получено!' : 'жұлдыз жиналды!'}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {hasNextWorld && (
            <button
              type="button"
              onClick={onNextLevel}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-3 text-base font-black text-white shadow-lg hover:brightness-105 active:scale-95"
            >
              <span>
                {lang === 'ru' ? 'Следующий уровень' : 'Келесі деңгей'}
                {nextTitle ? `: ${nextTitle}` : ''}
              </span>
              <ArrowRight className="h-5 w-5" />
            </button>
          )}
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-white px-5 py-3 text-base font-black text-slate-800 shadow hover:bg-amber-50 active:scale-95"
          >
            <RotateCcw className="h-5 w-5" />
            <span>{lang === 'ru' ? 'Играть снова' : 'Қайта ойнау'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
