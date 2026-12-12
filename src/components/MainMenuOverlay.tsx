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
  return (
    <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
      <header className="flex items-center justify-between gap-4 pointer-events-auto">
        <div className="rounded-3xl backdrop-blur-md bg-[#FFFDF8]/75 border-2 border-amber-300/85 shadow-[0_6px_0_rgba(217,119,6,0.20)] px-5 py-2.5 flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
          <h1 className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
            {t(lang, 'brandTitle')}
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-2xl backdrop-blur-md bg-[#FFFDF8]/75 border-2 border-sky-200/85 shadow-[0_4px_0_rgba(14,116,144,0.14)]">
            <button
              onClick={() => onChangeLanguage('ru')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'ru' ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-700 hover:bg-sky-50'
              }`}
            >
              RU
            </button>
            <button
              onClick={() => onChangeLanguage('kz')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'kz' ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-700 hover:bg-sky-50'
              }`}
            >
              KZ
            </button>
          </div>

          <button
            onClick={onOpenParents}
            className="cartoon-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border-b-4 border-slate-950 text-white text-xs sm:text-sm font-extrabold shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            {t(lang, 'forParents')}
          </button>
        </div>
      </header>

      <div className="w-full max-w-5xl mx-auto pointer-events-auto flex flex-col gap-3">
        {hasSavedSession && (
          <button
            onClick={onContinueAdventure}
            className="cartoon-btn w-full rounded-3xl bg-emerald-500/92 hover:bg-emerald-400 text-white py-3.5 px-6 shadow-xl border-[3px] border-emerald-300 border-b-[5px] border-b-emerald-700 flex items-center justify-center gap-3 font-display font-extrabold text-base sm:text-lg cursor-pointer"
          >
            <Play className="w-5 h-5 fill-white" />
            {t(lang, 'continueAdventure')}
          </button>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => onStartPlay('salim', 'family_city')}
            className="cartoon-btn rounded-3xl bg-amber-600/92 hover:bg-amber-500 text-white p-3.5 sm:p-4 shadow-xl border-[3px] border-amber-300 border-b-[6px] border-b-amber-800 flex items-center gap-3 cursor-pointer"
          >
            <CartoonCharacterPortrait characterId="salim" emotion="happy" size="md" />
            <div className="text-left min-w-0">
              <div className="font-display text-base sm:text-lg font-extrabold leading-tight truncate">
                {lang === 'kz' ? `${salimName}мен ойнау` : `Играть за ${salimName}а`}
              </div>
              <div className="text-xs text-amber-50 font-bold mt-0.5">
                {t(lang, 'salimHeroRole')} · 5–6 {lang === 'kz' ? 'жас' : 'лет'}
              </div>
            </div>
          </button>

          <button
            onClick={() => onStartPlay('safina', 'magic_kingdom')}
            className="cartoon-btn rounded-3xl bg-orange-500/92 hover:bg-orange-400 text-white p-3.5 sm:p-4 shadow-xl border-[3px] border-orange-300 border-b-[6px] border-b-orange-700 flex items-center gap-3 cursor-pointer"
          >
            <CartoonCharacterPortrait characterId="safina" emotion="happy" size="md" />
            <div className="text-left min-w-0">
              <div className="font-display text-base sm:text-lg font-extrabold leading-tight truncate">
                {lang === 'kz' ? `${safinaName}мен ойнау` : `Играть за ${safinaName}у`}
              </div>
              <div className="text-xs text-orange-50 font-bold mt-0.5">
                {t(lang, 'safinaHeroRole')} · 2 {lang === 'kz' ? 'жас' : 'года'}
              </div>
            </div>
          </button>

          <button
            onClick={() => onStartPlay('together', 'family_city')}
            className="cartoon-btn rounded-3xl bg-amber-400/92 hover:bg-amber-300 text-slate-900 p-3.5 sm:p-4 shadow-xl border-[3px] border-amber-200 border-b-[6px] border-b-amber-600 flex items-center gap-3 cursor-pointer"
          >
            <div className="w-16 h-16 rounded-2xl bg-amber-100 border-2 border-white flex items-center justify-center shrink-0 shadow-sm relative overflow-hidden">
              <HeartHandshake className="w-8 h-8 text-amber-600" />
            </div>
            <div className="text-left min-w-0">
              <div className="font-display text-base sm:text-lg font-extrabold leading-tight truncate">
                {t(lang, 'playTogether')}
              </div>
              <div className="text-xs text-amber-950 font-bold mt-0.5">
                {safinaName} + {salimName}
              </div>
            </div>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <button
            onClick={() => onStartPlay('together', 'family_city')}
            className="cartoon-btn rounded-2xl backdrop-blur-md bg-[#FFFDF8]/75 hover:bg-[#FFFDF8]/92 text-slate-900 border-2 border-emerald-200/90 border-b-4 border-b-emerald-400 shadow-lg py-3 px-3 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Globe2 className="w-4 h-4 text-emerald-600 shrink-0" />
            {t(lang, 'myWorld')}
          </button>

          <button
            onClick={() => onStartPlay('salim', 'adventures', 'quests')}
            className="cartoon-btn rounded-2xl backdrop-blur-md bg-[#FFFDF8]/75 hover:bg-[#FFFDF8]/92 text-slate-900 border-2 border-rose-200/90 border-b-4 border-b-rose-400 shadow-lg py-3 px-3 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-rose-600 shrink-0" />
            {t(lang, 'adventures')}
          </button>

          <button
            onClick={() => onStartPlay('together', 'family_city', 'avatar')}
            className="cartoon-btn rounded-2xl backdrop-blur-md bg-[#FFFDF8]/75 hover:bg-[#FFFDF8]/92 text-slate-900 border-2 border-violet-200/90 border-b-4 border-b-violet-400 shadow-lg py-3 px-3 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4 text-violet-600 shrink-0" />
            {t(lang, 'heroCreator')}
          </button>

          <button
            onClick={() => onStartPlay('together', 'creative', 'creative')}
            className="cartoon-btn rounded-2xl backdrop-blur-md bg-[#FFFDF8]/75 hover:bg-[#FFFDF8]/92 text-slate-900 border-2 border-fuchsia-200/90 border-b-4 border-b-fuchsia-400 shadow-lg py-3 px-3 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Palette className="w-4 h-4 text-fuchsia-600 shrink-0" />
            {t(lang, 'creativity')}
          </button>

          <button
            onClick={() => onStartPlay('together', 'puzzles', 'learn')}
            className="cartoon-btn rounded-2xl backdrop-blur-md bg-[#FFFDF8]/75 hover:bg-[#FFFDF8]/92 text-slate-900 border-2 border-sky-200/90 border-b-4 border-b-sky-400 shadow-lg py-3 px-3 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap col-span-2 sm:col-span-1"
          >
            <GraduationCap className="w-4 h-4 text-sky-600 shrink-0" />
            {t(lang, 'learn')}
          </button>
        </div>
      </div>
    </div>
  );
};
