import React, { useEffect, useState } from 'react';
import { ChevronUp, Hammer, Heart, MessageCircle, Sparkles, Volume2, X } from 'lucide-react';
import { FOOD_TREATS, FoodTreatId, getRequestBubbleIcon } from '../data/friendRequests';
import { t } from '../data/localization';
import { NearbyFriendInfo } from './WorldViewport3D';
import { Language } from '../types/game';

interface NearbyFriendPanelProps {
  friend: NearbyFriendInfo | null;
  lang: Language;
  isSafina: boolean;
  isCompleted: boolean;
  expandTrigger?: number;
  onFeed: (friendId: string, foodId: FoodTreatId) => void;
  onPet: (friendId: string) => void;
  onBuildRequest: (friend: NearbyFriendInfo) => void;
  onSpeak: (text: string) => void;
  onDismiss: () => void;
}

export const NearbyFriendPanel: React.FC<NearbyFriendPanelProps> = ({
  friend,
  lang,
  isSafina,
  isCompleted,
  expandTrigger = 0,
  onFeed,
  onPet,
  onBuildRequest,
  onSpeak,
  onDismiss,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [talkIndex, setTalkIndex] = useState(0);
  const [spokenLine, setSpokenLine] = useState<string | null>(null);

  // Walking close to a new friend shows ONLY a small compact corner/edge chip;
  // tapping the friend directly in 3D expands the full interaction card.
  useEffect(() => {
    if (!friend) {
      setExpanded(false);
      setSpokenLine(null);
      return;
    }
    setExpanded(friend.source === 'click');
    setSpokenLine(null);
    setTalkIndex(0);
  }, [friend?.friendId, friend?.source, expandTrigger]);

  if (!friend) return null;

  const spec = friend.spec;
  const displayName = lang === 'ru' ? friend.ruName : friend.kzName;
  const requestText = spec
    ? lang === 'ru'
      ? isCompleted
        ? spec.happyRu
        : spec.requestRu
      : isCompleted
        ? spec.happyKz
        : spec.requestKz
    : lang === 'ru'
      ? 'Привет! Погладь меня или угости вкусняшкой!'
      : 'Сәлем! Мені сипала немесе дәмді тәтті берші!';

  const handleTalk = () => {
    const dialogueLines =
      lang === 'kz'
        ? [
            `${displayName}: Сәлем, достар! Мен сендермен бірге саяхаттауға қуаныштымын!`,
            `${displayName}: ${requestText}`,
            `${displayName}: Қараңдаршы, айнала қандай әдемі! Ойынды жалғастырайық!`,
          ]
        : [
            `${displayName}: Привет! Я так рад видеть Салима и Сафину!`,
            `${displayName}: ${requestText}`,
            `${displayName}: Давай вместе исследовать мир и искать волшебные звёздочки!`,
          ];
    const line = dialogueLines[talkIndex % dialogueLines.length];
    setTalkIndex((n) => n + 1);
    setSpokenLine(line);
    onSpeak(line);
  };

  const hasBuildAction = Boolean(
    spec &&
      (spec.requestKind === 'build_house' ||
        spec.requestKind === 'build_castle' ||
        spec.requestKind === 'build_tower' ||
        spec.requestKind === 'build_bridge' ||
        spec.requestKind === 'build_car' ||
        spec.requestKind === 'find_stars'),
  );

  const badgeIcon = spec
    ? isCompleted
      ? '🌟'
      : getRequestBubbleIcon(spec.requestKind)
    : '🐾';

  if (!expanded) {
    return (
      <div className="pointer-events-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className={`glass-panel flex min-h-[46px] items-center gap-2 rounded-2xl px-3.5 py-2 transition active:scale-95 cursor-pointer ${
            isCompleted ? 'border-emerald-300/50 text-emerald-100' : 'border-amber-300/45 text-slate-50'
          }`}
        >
          <span className="text-xl leading-none shrink-0 live-icon">{badgeIcon}</span>
          <span className="max-w-[140px] truncate text-xs sm:text-sm font-black text-white">
            {displayName}
          </span>
          <span className="rounded-lg bg-amber-400 px-2 py-0.5 text-[11px] font-black text-slate-950 whitespace-nowrap">
            {lang === 'ru' ? 'Открыть' : 'Ашу'}
          </span>
          <ChevronUp className="h-4 w-4 text-amber-200 shrink-0 live-icon" />
        </button>

        <button
          type="button"
          onClick={onDismiss}
          className="glass-panel flex h-11 w-11 items-center justify-center rounded-2xl text-slate-100 hover:brightness-110 active:scale-95 cursor-pointer"
          aria-label="Close"
        >
          <X className="h-4 w-4 live-icon" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`glass-panel pointer-events-auto z-30 w-[calc(100%-1rem)] max-w-md rounded-3xl ${
        isCompleted ? 'border-emerald-300/50' : 'border-amber-300/45'
      } p-3.5`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={`flex shrink-0 items-center justify-center rounded-2xl bg-white/12 border border-white/18 text-2xl shadow-sm ${
              isSafina ? 'h-12 w-12 text-3xl' : 'h-11 w-11 text-2xl'
            }`}
          >
            {badgeIcon}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-black text-white sm:text-base">
              {displayName}
            </h3>
            <p className="text-xs font-semibold leading-snug text-slate-200">
              {spokenLine ?? requestText}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSpeak(spokenLine ?? requestText)}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500 text-white shadow hover:bg-sky-400 active:scale-95 cursor-pointer"
            aria-label="Speak"
          >
            <Volume2 className="h-5 w-5 live-icon" />
          </button>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12 text-slate-100 hover:bg-white/22 active:scale-95 cursor-pointer"
            aria-label="Collapse"
          >
            <X className="h-5 w-5 live-icon" />
          </button>
        </div>
      </div>

      {/* Primary Pet + Talk + Food Treats + Build Action */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleTalk}
          className={`flex min-h-[46px] items-center gap-1.5 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 px-3.5 font-black text-white shadow-md hover:brightness-105 active:scale-95 cursor-pointer whitespace-nowrap ${
            isSafina ? 'text-base py-2.5' : 'text-xs py-2'
          }`}
        >
          <MessageCircle className="h-4 w-4 live-icon" />
          {t(lang, 'talkBtn')}
        </button>

        <button
          type="button"
          onClick={() => onPet(friend.friendId)}
          className={`flex min-h-[46px] items-center gap-1.5 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 px-3.5 font-black text-white shadow-md hover:brightness-105 active:scale-95 cursor-pointer whitespace-nowrap ${
            isSafina ? 'text-base py-2.5' : 'text-xs py-2'
          }`}
        >
          <Heart className="h-4 w-4 fill-white live-icon" />
          {lang === 'ru' ? 'Погладить' : 'Сипалау'}
        </button>

        {FOOD_TREATS.map((food) => {
          const isFav = spec?.favoriteFood === food.id;
          return (
            <button
              key={food.id}
              type="button"
              onClick={() => onFeed(friend.friendId, food.id)}
              className={`flex min-h-[44px] items-center gap-1 rounded-2xl border px-2.5 font-extrabold shadow-sm transition hover:brightness-110 active:scale-95 cursor-pointer whitespace-nowrap bg-white/12 border-white/22 text-slate-50 ${
                isFav ? 'ring-2 ring-amber-400' : ''
              } ${isSafina ? 'text-sm py-2' : 'text-xs py-1.5'}`}
            >
              <span className="text-lg live-icon">{food.emoji}</span>
              {!isSafina && <span>{lang === 'ru' ? food.ru : food.kz}</span>}
            </button>
          );
        })}

        {hasBuildAction && (
          <button
            type="button"
            onClick={() => onBuildRequest(friend)}
            className={`flex min-h-[46px] items-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-3.5 font-black text-slate-950 shadow-md hover:brightness-105 active:scale-95 cursor-pointer whitespace-nowrap ${
              isSafina ? 'text-base py-2.5' : 'text-xs py-2'
            }`}
          >
            {spec?.requestKind === 'find_stars' ? (
              <Sparkles className="h-4 w-4 live-icon" />
            ) : (
              <Hammer className="h-4 w-4 live-icon" />
            )}
            {lang === 'ru'
              ? spec?.requestKind === 'find_stars'
                ? 'Выполнить'
                : 'Построить по просьбе'
              : spec?.requestKind === 'find_stars'
                ? 'Орындау'
                : 'Сұрау бойынша салу'}
          </button>
        )}
      </div>
    </div>
  );
};
