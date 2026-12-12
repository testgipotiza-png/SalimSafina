import React from 'react';
import {
  Compass,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Palette,
  Play,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { t } from '../data/localization';
import { Language, PlayMode, WorldId } from '../types/game';
import { CartoonCharacterPortrait } from './CartoonCharacterPortrait';

interface MainMenuOverlayProps {
  lang: Language;
  salimName: string;
  safinaName: string;
  hasSavedSession: boolean;
  onChangeLanguage: (lang: Language) => void;
  onContinueAdventure: () => void;
  onStartPlay: (
    mode: PlayMode,
    targetWorld?: WorldId,
    openModal?: 'quests' | 'creative' | 'learn' | 'avatar',
  ) => void;
  onOpenParents: () => void;
}

function toAccusativeRu(name: string): string {
  const clean = name.trim();
  if (!clean) return clean;
  const lower = clean.toLowerCase();
  if (lower.endsWith('а')) return `${clean.slice(0, -1)}у`;
  if (lower.endsWith('я')) return `${clean.slice(0, -1)}ю`;
  if (/[ьиоеуыэю]$/.test(lower)) return clean;
  return `${clean}а`;
}

export const MainMenuOverlay: React.FC<MainMenuOverlayProps> = ({
  lang,
  salimName,
  safinaName,
  hasSavedSession,
  onChangeLanguage,
  onContinueAdventure,
  onStartPlay,
  onOpenParents,
}) => {
  const salimAccusative = toAccusativeRu(salimName);
  const safinaAccusative = toAccusativeRu(safinaName);

  return (
    <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between">
      {/* Subtle atmospheric top & bottom scrims keep 3D heroes bright and crisp in center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-slate-950/45 via-slate-950/15 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-72 sm:h-64 bg-gradient-to-t from-slate-950/60 via-slate-950/25 to-transparent"
      />

      {/* Top Navigation & Brand Header */}
      <header className="relative z-10 flex items-center justify-between gap-2.5 sm:gap-4 pt-safe px-safe pointer-events-auto">
        <div className="rounded-3xl backdrop-blur-md bg-slate-950/45 border border-amber-300/45 shadow-xl px-3.5 sm:px-5 py-2 flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 flex items-center justify-center shrink-0 shadow-md">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-slate-950" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-xl font-extrabold tracking-tight text-white truncate">
              {t(lang, 'brandTitle')}
            </h1>
            <p className="hidden sm:block text-[11px] font-bold text-amber-100/90 truncate">
              {t(lang, 'tagline')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-2xl backdrop-blur-md bg-slate-950/45 border border-white/25 shadow-lg">
            <button
              type="button"
              onClick={() => onChangeLanguage('ru')}
              className={`min-h-[36px] px-2.5 sm:px-3 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                lang === 'ru'
                  ? 'bg-sky-400 text-slate-950 shadow-sm'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              RU
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('kz')}
              className={`min-h-[36px] px-2.5 sm:px-3 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                lang === 'kz'
                  ? 'bg-sky-400 text-slate-950 shadow-sm'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              KZ
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenParents}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-2xl backdrop-blur-md bg-slate-900/70 hover:bg-slate-800/85 border border-white/25 text-white text-xs sm:text-sm font-extrabold shadow-lg whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition-transform"
          >
            <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="hidden xs:inline sm:inline">{t(lang, 'forParents')}</span>
          </button>
        </div>
      </header>

      {/* Bottom Interactive Dock — scrollable safely on ultra-short mobile landscape screens */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-safe pb-safe max-h-[68dvh] overflow-y-auto pointer-events-auto flex flex-col gap-2.5">
        {hasSavedSession && (
          <button
            type="button"
            onClick={onContinueAdventure}
            className="w-full min-h-[48px] rounded-2xl sm:rounded-3xl backdrop-blur-md bg-gradient-to-r from-emerald-500/92 via-teal-500/92 to-emerald-500/92 hover:brightness-105 text-white py-2.5 sm:py-3 px-5 shadow-xl border border-emerald-200/60 flex items-center justify-center gap-2.5 font-display font-extrabold text-sm sm:text-lg cursor-pointer active:scale-[0.99] transition-all"
          >
            <Play className="w-5 h-5 fill-white shrink-0" />
            <span className="whitespace-nowrap">{t(lang, 'continueAdventure')}</span>
          </button>
        )}

        {/* Hero Selection Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onStartPlay('salim', 'family_city')}
            className="rounded-2xl sm:rounded-3xl backdrop-blur-md bg-gradient-to-br from-amber-600/85 to-amber-800/85 hover:brightness-110 text-white p-2.5 sm:p-3.5 shadow-xl border border-amber-200/45 flex items-center gap-3 cursor-pointer active:scale-[0.98] transition-all"
          >
            <CartoonCharacterPortrait characterId="salim" emotion="happy" size="sm" />
            <div className="text-left min-w-0">
              <div className="font-display text-sm sm:text-lg font-extrabold leading-tight truncate">
                {lang === 'kz' ? `${salimName}мен ойнау` : `Играть за ${salimAccusative}`}
              </div>
              <div className="text-[11px] sm:text-xs text-amber-100 font-bold mt-0.5 truncate">
                {t(lang, 'salimHeroRole')} · 5–6 {lang === 'kz' ? 'жас' : 'лет'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onStartPlay('safina', 'magic_kingdom')}
            className="rounded-2xl sm:rounded-3xl backdrop-blur-md bg-gradient-to-br from-orange-500/85 to-rose-600/85 hover:brightness-110 text-white p-2.5 sm:p-3.5 shadow-xl border border-orange-200/45 flex items-center gap-3 cursor-pointer active:scale-[0.98] transition-all"
          >
            <CartoonCharacterPortrait characterId="safina" emotion="happy" size="sm" />
            <div className="text-left min-w-0">
              <div className="font-display text-sm sm:text-lg font-extrabold leading-tight truncate">
                {lang === 'kz' ? `${safinaName}мен ойнау` : `Играть за ${safinaAccusative}`}
              </div>
              <div className="text-[11px] sm:text-xs text-orange-100 font-bold mt-0.5 truncate">
                {t(lang, 'safinaHeroRole')} · 2 {lang === 'kz' ? 'жас' : 'года'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onStartPlay('together', 'family_city')}
            className="rounded-2xl sm:rounded-3xl backdrop-blur-md bg-gradient-to-br from-amber-300/90 to-yellow-400/90 hover:brightness-105 text-slate-950 p-2.5 sm:p-3.5 shadow-xl border border-white/60 flex items-center gap-3 cursor-pointer active:scale-[0.98] transition-all"
          >
            <div className="w-12 h-12 rounded-2xl bg-white/80 border border-amber-200 flex items-center justify-center shrink-0 shadow-sm">
              <HeartHandshake className="w-6 h-6 text-amber-600" />
            </div>
            <div className="text-left min-w-0">
              <div className="font-display text-sm sm:text-lg font-extrabold leading-tight truncate">
                {t(lang, 'playTogether')}
              </div>
              <div className="text-[11px] sm:text-xs text-amber-950/85 font-bold mt-0.5 truncate">
                {safinaName} + {salimName}
              </div>
            </div>
          </button>
        </div>

        {/* Quick Entry World & Studio Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <button
            type="button"
            onClick={() => onStartPlay('together', 'family_city')}
            className="min-h-[44px] rounded-2xl backdrop-blur-md bg-slate-900/55 hover:bg-slate-800/75 text-white border border-emerald-300/40 shadow-lg py-2 px-3 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 transition-all"
          >
            <Globe2 className="w-4 h-4 text-emerald-300 shrink-0" />
            <span className="truncate">{t(lang, 'myWorld')}</span>
          </button>

          <button
            type="button"
            onClick={() => onStartPlay('salim', 'adventures', 'quests')}
            className="min-h-[44px] rounded-2xl backdrop-blur-md bg-slate-900/55 hover:bg-slate-800/75 text-white border border-rose-300/40 shadow-lg py-2 px-3 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 transition-all"
          >
            <Compass className="w-4 h-4 text-rose-300 shrink-0" />
            <span className="truncate">{t(lang, 'adventures')}</span>
          </button>

          <button
            type="button"
            onClick={() => onStartPlay('together', 'family_city', 'avatar')}
            className="min-h-[44px] rounded-2xl backdrop-blur-md bg-slate-900/55 hover:bg-slate-800/75 text-white border border-violet-300/40 shadow-lg py-2 px-3 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 transition-all"
          >
            <UserPlus className="w-4 h-4 text-violet-300 shrink-0" />
            <span className="truncate">{t(lang, 'heroCreator')}</span>
          </button>

          <button
            type="button"
            onClick={() => onStartPlay('together', 'creative', 'creative')}
            className="min-h-[44px] rounded-2xl backdrop-blur-md bg-slate-900/55 hover:bg-slate-800/75 text-white border border-fuchsia-300/40 shadow-lg py-2 px-3 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 transition-all"
          >
            <Palette className="w-4 h-4 text-fuchsia-300 shrink-0" />
            <span className="truncate">{t(lang, 'creativity')}</span>
          </button>

          <button
            type="button"
            onClick={() => onStartPlay('together', 'puzzles', 'learn')}
            className="min-h-[44px] rounded-2xl backdrop-blur-md bg-slate-900/55 hover:bg-slate-800/75 text-white border border-sky-300/40 shadow-lg py-2 px-3 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap col-span-2 sm:col-span-1 active:scale-95 transition-all"
          >
            <GraduationCap className="w-4 h-4 text-sky-300 shrink-0" />
            <span className="truncate">{t(lang, 'learn')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
