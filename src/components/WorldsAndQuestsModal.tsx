import React, { useState } from 'react';
import { CheckCircle2, Compass, Globe2, X } from 'lucide-react';
import { WORLDS_LIST } from '../data/localization';
import { ADVENTURE_QUESTS } from '../data/worldsData';
import { Language, WorldId } from '../types/game';

interface WorldsAndQuestsModalProps {
  lang: Language;
  isSafina: boolean;
  currentWorld: WorldId;
  allowedWorlds: WorldId[];
  completedQuests: string[];
  initialTab?: 'worlds' | 'quests';
  onSelectWorld: (worldId: WorldId) => void;
  onClose: () => void;
}

export const WorldsAndQuestsModal: React.FC<WorldsAndQuestsModalProps> = ({
  lang,
  isSafina,
  currentWorld,
  allowedWorlds,
  completedQuests,
  initialTab = 'worlds',
  onSelectWorld,
  onClose,
}) => {
  const [tab, setTab] = useState<'worlds' | 'quests'>(initialTab);
  const visibleWorlds = WORLDS_LIST.filter((w) => allowedWorlds.includes(w.id));

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="w-full max-w-4xl rounded-3xl bg-[#FFFDF8]/92 shadow-2xl border-2 border-amber-200/90 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-amber-50 border-b border-amber-100">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setTab('worlds')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-extrabold cursor-pointer ${
                tab === 'worlds' ? 'bg-amber-500 text-white' : 'bg-white text-slate-700'
              }`}
            >
              <Globe2 className="w-4 h-4" />
              {lang === 'kz'
                ? `Барлық әлемдер (${WORLDS_LIST.length})`
                : `Все миры (${WORLDS_LIST.length})`}
            </button>
            <button
              onClick={() => setTab('quests')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-extrabold cursor-pointer ${
                tab === 'quests' ? 'bg-rose-500 text-white' : 'bg-white text-slate-700'
              }`}
            >
              <Compass className="w-4 h-4" />
              {lang === 'kz' ? 'Оқиға тапсырмалары' : 'Приключения'}
            </button>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {tab === 'worlds' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {visibleWorlds.map((w) => {
                const active = w.id === currentWorld;
                return (
                  <button
                    key={w.id}
                    onClick={() => {
                      onSelectWorld(w.id);
                      onClose();
                    }}
                    className={`rounded-2xl border-2 text-left transition-all cursor-pointer p-4 flex flex-col gap-1.5 ${
                      active
                        ? 'border-amber-500 bg-amber-50/70'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="w-4 h-4 rounded-full shrink-0"
                        style={{ backgroundColor: w.accentHex }}
                      />
                      <span className="text-xs font-bold text-slate-400">
                        {active ? (lang === 'kz' ? 'Осында' : 'Сейчас здесь') : ''}
                      </span>
                    </div>
                    <h3 className={`font-extrabold text-slate-900 ${isSafina ? 'text-lg' : 'text-base'}`}>
                      {lang === 'kz' ? w.kz : w.ru}
                    </h3>
                    {!isSafina && (
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {lang === 'kz' ? w.subtitleKz : w.subtitleRu}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {ADVENTURE_QUESTS.map((q) => {
                const done = completedQuests.includes(q.id);
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border-2 p-4 flex items-center justify-between gap-4 ${
                      done ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                        {done && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                        {lang === 'kz' ? q.titleKz : q.titleRu}
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">
                        {lang === 'kz' ? q.descKz : q.descRu}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        onSelectWorld(q.worldId);
                        onClose();
                      }}
                      className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {lang === 'kz' ? `Ойнау (+${q.rewardStars} ★)` : `Вперёд (+${q.rewardStars} ★)`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
