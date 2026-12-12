import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Home,
  PartyPopper,
  Play,
  Save,
  Sliders,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  computeSmartPlaySuggestion,
  getChildRank,
  STORY_CAMPAIGN_CHAPTERS,
  WORLD_EVENTS,
} from '../data/campaignAndCharacters';
import { t } from '../data/localization';
import { audioService } from '../services/audioService';
import {
  ChildKey,
  ChildProfile,
  Language,
  StoryCampaignProgress,
  WorldId,
} from '../types/game';

interface StoryCampaignAndPauseModalProps {
  lang: Language;
  mode: 'campaign' | 'pause';
  childKey: ChildKey;
  profile: ChildProfile;
  campaign: StoryCampaignProgress;
  onSelectChapterWorld: (chapterId: number, worldId: WorldId) => void;
  onTriggerWorldEvent: (eventId: string, worldId: WorldId) => void;
  onSaveAndExit: () => void;
  onOpenWorlds: () => void;
  onOpenHeroCreator: () => void;
  onToggleMusic: () => void;
  onToggleLanguage: () => void;
  onOpenSettings: () => void;
  onReturnMainCity: () => void;
  onClose: () => void;
}

export const StoryCampaignAndPauseModal: React.FC<StoryCampaignAndPauseModalProps> = ({
  lang,
  mode,
  childKey,
  profile,
  campaign,
  onSelectChapterWorld,
  onTriggerWorldEvent,
  onSaveAndExit,
  onOpenWorlds,
  onOpenHeroCreator,
  onToggleMusic,
  onToggleLanguage,
  onOpenSettings,
  onReturnMainCity,
  onClose,
}) => {
  const [tab, setTab] = useState<'story' | 'events' | 'pause'>(mode === 'pause' ? 'pause' : 'story');
  const rank = getChildRank(childKey, profile.stars);
  const smartTip = computeSmartPlaySuggestion(childKey, profile, lang);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="w-full max-w-4xl rounded-3xl bg-[#FFFDF8]/92 shadow-2xl border-2 border-rose-200/90 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-rose-50 border-b border-rose-100">
          <h2 className="text-xl font-extrabold text-slate-900">
            {tab === 'pause'
              ? t(lang, 'pauseMenu')
              : tab === 'events'
                ? lang === 'kz'
                  ? 'Әлемдер мерекесі'
                  : 'Праздники и события вселенной'
                : lang === 'kz'
                  ? 'Оқиға: «Ғалам құпиясы» (12 тарау)'
                  : 'Сюжет: «Тайна Волшебной Вселенной» (12 глав)'}
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-2 px-6 pt-4">
          {mode === 'pause' && (
            <button
              onClick={() => setTab('pause')}
              className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
                tab === 'pause' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {t(lang, 'pauseMenu')}
            </button>
          )}
          <button
            onClick={() => setTab('story')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
              tab === 'story' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Compass className="w-4 h-4" />
            {lang === 'kz' ? '12 тарау' : 'Кампания (12 глав)'}
          </button>
          <button
            onClick={() => setTab('events')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
              tab === 'events' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <PartyPopper className="w-4 h-4" />
            {t(lang, 'eventsLabel')}
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex flex-col gap-5">
          {tab === 'pause' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={onClose}
                className="p-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base flex items-center gap-3 cursor-pointer"
              >
                <Play className="w-5 h-5" />
                {t(lang, 'resumeGame')}
              </button>
              <button
                onClick={onSaveAndExit}
                className="p-4 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-base flex items-center gap-3 cursor-pointer"
              >
                <Save className="w-5 h-5" />
                {t(lang, 'saveAndExit')}
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenWorlds();
                }}
                className="p-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-sm flex items-center gap-3 cursor-pointer"
              >
                <Compass className="w-5 h-5 text-emerald-600" />
                {t(lang, 'worlds')}
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenHeroCreator();
                }}
                className="p-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-sm flex items-center gap-3 cursor-pointer"
              >
                <Sparkles className="w-5 h-5 text-violet-600" />
                {t(lang, 'heroCreator')}
              </button>
              <button
                onClick={onToggleMusic}
                className="p-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-sm flex items-center gap-3 cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-amber-600" />
                {lang === 'kz' ? 'Музыканы қосу/өшіру' : 'Музыка мира: Вкл/Выкл'}
              </button>
              <button
                onClick={onToggleLanguage}
                className="p-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-sm flex items-center gap-3 cursor-pointer"
              >
                <Award className="w-5 h-5 text-sky-600" />
                {lang === 'kz' ? 'Тіл: Қазақша -> Русский' : 'Язык: Русский -> Қазақша'}
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="sm:col-span-2 p-4 rounded-2xl bg-sky-50 border border-sky-200 hover:bg-sky-100 text-sky-950 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sliders className="w-5 h-5 text-sky-600" />
                {t(lang, 'settingsTitle')}
              </button>
              <button
                onClick={() => {
                  onReturnMainCity();
                  onClose();
                }}
                className="sm:col-span-2 p-4 rounded-2xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-950 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-5 h-5" />
                {lang === 'kz' ? 'Басты отбасылық қалаға оралу' : 'Вернуться в главный Семейный город'}
              </button>
            </div>
          )}

          {tab === 'story' && (
            <>
              {/* Child Rank & Smart Play AI Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-center gap-3">
                  <Award className="w-8 h-8 text-amber-600 shrink-0" />
                  <div>
                    <div className="text-xs font-extrabold text-amber-800">
                      {profile.displayName} · Уровень {rank.level}
                    </div>
                    <div className="font-extrabold text-base text-slate-900">
                      {lang === 'kz' ? rank.kz : rank.ru}
                    </div>
                    <div className="text-xs text-slate-600">
                      {lang === 'kz' ? rank.unlockKz : rank.unlockRu}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onSelectChapterWorld(campaign.activeChapterId, smartTip.targetWorld);
                    onClose();
                  }}
                  className="rounded-2xl bg-sky-50 border border-sky-200 hover:bg-sky-100 p-4 text-left flex items-center gap-3 cursor-pointer"
                >
                  <Sparkles className="w-8 h-8 text-sky-600 shrink-0" />
                  <div>
                    <div className="text-xs font-extrabold text-sky-800">Smart Play AI</div>
                    <div className="text-sm font-bold text-slate-900 leading-snug">
                      {lang === 'kz' ? smartTip.titleKz : smartTip.titleRu}
                    </div>
                  </div>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {STORY_CAMPAIGN_CHAPTERS.map((ch) => {
                  const isDone = campaign.completedChapters.includes(ch.id);
                  const isCurrent = campaign.activeChapterId === ch.id;
                  return (
                    <div
                      key={ch.id}
                      className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                        isDone
                          ? 'bg-emerald-50/70 border-emerald-300'
                          : isCurrent
                            ? 'bg-rose-50/70 border-rose-300'
                            : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-extrabold text-sm text-slate-900">
                            {lang === 'kz' ? ch.titleKz : ch.titleRu}
                          </h3>
                          {isDone && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-600">
                          {lang === 'kz' ? ch.introKz : ch.introRu}
                        </p>
                        <div className="flex flex-col gap-1 pt-1">
                          {ch.missions.map((m) => {
                            const mDone = campaign.completedMissionIds.includes(m.id);
                            return (
                              <div
                                key={m.id}
                                className={`text-xs font-semibold flex items-center gap-1.5 ${
                                  mDone ? 'text-emerald-700 line-through' : 'text-slate-700'
                                }`}
                              >
                                <span className="w-2 h-2 rounded-full bg-rose-400 shrink-0" />
                                {lang === 'kz' ? m.titleKz : m.titleRu}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <span className="text-xs font-bold text-amber-600">
                          +{ch.rewardStars} ★ · {lang === 'kz' ? ch.rewardTitleKz : ch.rewardTitleRu}
                        </span>
                        <button
                          onClick={() => {
                            audioService.playClick();
                            onSelectChapterWorld(ch.id, ch.worldId);
                            onClose();
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
                        >
                          {lang === 'kz' ? 'Бастау' : 'Играть главу'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'events' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WORLD_EVENTS.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 font-extrabold text-slate-900">
                      <Flame className="w-4 h-4 text-amber-500" />
                      {lang === 'kz' ? ev.kz : ev.ru}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {lang === 'kz' ? ev.descKz : ev.descRu}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      audioService.playFireworks();
                      onTriggerWorldEvent(ev.id, ev.worldId);
                      onClose();
                    }}
                    className="py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold cursor-pointer"
                  >
                    {lang === 'kz' ? 'Мерекені бастау!' : 'Запустить праздник!'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
