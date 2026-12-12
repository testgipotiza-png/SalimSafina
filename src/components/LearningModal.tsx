import React, { useState } from 'react';
import { CheckCircle2, Gamepad2, Sparkles, Volume2, X } from 'lucide-react';
import { t } from '../data/localization';
import { LEARNING_CARDS, LearningCard } from '../data/worldsData';
import { audioService } from '../services/audioService';
import { Language } from '../types/game';
import { CartoonCharacterPortrait } from './CartoonCharacterPortrait';

const CATEGORIES: { id: LearningCard['category']; ru: string; kz: string }[] = [
  { id: 'colors', ru: 'Цвета', kz: 'Түстер' },
  { id: 'shapes', ru: 'Фигуры', kz: 'Пішіндер' },
  { id: 'numbers', ru: 'Цифры', kz: 'Сандар' },
  { id: 'letters', ru: 'Буквы', kz: 'Әріптер' },
  { id: 'animals', ru: 'Животные', kz: 'Жануарлар' },
  { id: 'nature', ru: 'Природа', kz: 'Табиғат' },
  { id: 'transport', ru: 'Транспорт', kz: 'Көлік' },
];

interface LearningMiniRound {
  id: string;
  ruPrompt: string;
  kzPrompt: string;
  visual: string;
  options: { id: string; ru: string; kz: string; color?: string }[];
  answerId: string;
}

const LEARNING_MINI_ROUNDS: LearningMiniRound[] = [
  {
    id: 'count_apples',
    ruPrompt: 'Сколько яблок на полянке? Посчитаем вместе!',
    kzPrompt: 'Алаңда неше алма бар? Бірге санайық!',
    visual: '🍎  🍎  🍎',
    options: [
      { id: '2', ru: '2 (Два)', kz: '2 (Екі)' },
      { id: '3', ru: '3 (Три)', kz: '3 (Үш)' },
      { id: '5', ru: '5 (Пять)', kz: '5 (Бес)' },
    ],
    answerId: '3',
  },
  {
    id: 'color_match',
    ruPrompt: 'Какого цвета спелое солнышко и одуванчик?',
    kzPrompt: 'Күн мен бақбақтың түсі қандай?',
    visual: '☀️  🌼',
    options: [
      { id: 'blue', ru: 'Синий', kz: 'Көк', color: '#3B82F6' },
      { id: 'yellow', ru: 'Жёлтый', kz: 'Сары', color: '#FACC15' },
      { id: 'green', ru: 'Зелёный', kz: 'Жасыл', color: '#22C55E' },
    ],
    answerId: 'yellow',
  },
  {
    id: 'big_small',
    ruPrompt: 'Кто больше — слонёнок или пчёлка?',
    kzPrompt: 'Қайсысы үлкен — піл баласы ма, ара ма?',
    visual: '🐘   🆚   🐝',
    options: [
      { id: 'elephant', ru: '🐘 Слонёнок большой', kz: '🐘 Піл үлкен' },
      { id: 'bee', ru: '🐝 Пчёлка большая', kz: '🐝 Ара үлкен' },
    ],
    answerId: 'elephant',
  },
  {
    id: 'shape_sun',
    ruPrompt: 'На какую фигуру похоже колесо у машинки?',
    kzPrompt: 'Машинаның дөңгелегі қай пішінге ұқсайды?',
    visual: '🛞  ⭕',
    options: [
      { id: 'circle', ru: 'Круг', kz: 'Шеңбер' },
      { id: 'triangle', ru: 'Треугольник', kz: 'Үшбұрыш' },
      { id: 'square', ru: 'Квадрат', kz: 'Шаршы' },
    ],
    answerId: 'circle',
  },
  {
    id: 'first_letter',
    ruPrompt: 'С какой буквы начинается слово «Арбуз / Алма»?',
    kzPrompt: '«Алма» сөзі қай әріптен басталады?',
    visual: '🍉  🍏',
    options: [
      { id: 'A', ru: 'Буква А', kz: 'А әрпі' },
      { id: 'M', ru: 'Буква М', kz: 'М әрпі' },
      { id: 'K', ru: 'Буква К', kz: 'К әрпі' },
    ],
    answerId: 'A',
  },
];

interface LearningModalProps {
  lang: Language;
  isSafina: boolean;
  learnedWords: string[];
  onLearnWord: (cardId: string) => void;
  onRewardStar?: (count: number, reason: string) => void;
  onClose: () => void;
}

export const LearningModal: React.FC<LearningModalProps> = ({
  lang,
  isSafina,
  learnedWords,
  onLearnWord,
  onRewardStar,
  onClose,
}) => {
  const [tab, setTab] = useState<'cards' | 'games'>('games');
  const [cat, setCat] = useState<LearningCard['category']>('colors');
  const [spokencard, setSpokenCard] = useState<string | null>(null);
  const [roundIdx, setRoundIdx] = useState(0);
  const [roundSolved, setRoundSolved] = useState(false);

  const cards = LEARNING_CARDS.filter((c) => c.category === cat);
  const activeRound = LEARNING_MINI_ROUNDS[roundIdx];

  const handleCardPress = (card: LearningCard) => {
    audioService.speakBilingual(card.ru, card.kz, lang);
    setSpokenCard(card.id);
    onLearnWord(card.id);
    window.setTimeout(() => setSpokenCard(null), 1300);
  };

  const handlePickGameOption = (opt: LearningMiniRound['options'][number]) => {
    if (opt.id === activeRound.answerId) {
      audioService.playStarReward();
      audioService.speakBilingual(opt.ru, opt.kz, lang);
      setRoundSolved(true);
      onRewardStar?.(2, 'learning_game');
      window.setTimeout(() => {
        setRoundSolved(false);
        setRoundIdx((i) => (i + 1) % LEARNING_MINI_ROUNDS.length);
      }, 1100);
    } else {
      audioService.playClick();
      audioService.speak(
        lang === 'kz' ? 'Тағы байқап көр, досым!' : 'Попробуй ещё разок, у тебя получится!',
        lang,
      );
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="cartoon-card w-full max-w-3xl bg-[#FFFDF8]/95 border-sky-300/90 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-sky-100 bg-sky-50">
          <div className="flex items-center gap-3">
            <CartoonCharacterPortrait
              characterId={isSafina ? 'tosha' : 'bip'}
              emotion={spokencard || roundSolved ? 'proud' : 'happy'}
              isSpeaking={Boolean(spokencard) || roundSolved}
              size="sm"
            />
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                {lang === 'kz' ? 'Қос тілді оқыту (RU / KZ)' : 'Учимся на двух языках (RU / KZ)'}
              </h2>
              <p className="text-xs font-extrabold text-sky-700">
                {lang === 'kz'
                  ? `Меңгерілген сөздер: ${learnedWords.length}`
                  : `Изучено слов: ${learnedWords.length}`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-2xl bg-white border-2 border-sky-200 flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 px-6 pt-3 pb-2 bg-white border-b border-sky-100">
          <button
            onClick={() => setTab('games')}
            className={`cartoon-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm font-extrabold cursor-pointer ${
              tab === 'games'
                ? 'bg-sky-600 border-b-sky-800 text-white'
                : 'bg-slate-100 border-b-slate-300 text-slate-700'
            }`}
          >
            <Gamepad2 className="w-4 h-4" />
            {t(lang, 'learnGamesTab')}
          </button>
          <button
            onClick={() => setTab('cards')}
            className={`cartoon-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm font-extrabold cursor-pointer ${
              tab === 'cards'
                ? 'bg-sky-600 border-b-sky-800 text-white'
                : 'bg-slate-100 border-b-slate-300 text-slate-700'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            {t(lang, 'learnFlashcardsTab')}
          </button>
        </div>

        {tab === 'games' ? (
          <div className="p-6 overflow-y-auto flex flex-col items-center gap-5">
            <div className="flex gap-1.5">
              {LEARNING_MINI_ROUNDS.map((r, i) => (
                <button
                  key={r.id}
                  onClick={() => {
                    setRoundIdx(i);
                    setRoundSolved(false);
                  }}
                  className={`w-8 h-8 rounded-full text-xs font-black cursor-pointer ${
                    i === roundIdx ? 'bg-sky-600 text-white shadow' : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <div className="w-full max-w-xl rounded-3xl bg-sky-50/80 border-2 border-sky-200 p-5 text-center flex flex-col items-center gap-3">
              <div className="text-4xl sm:text-5xl tracking-wide py-2">{activeRound.visual}</div>
              <p className="font-display text-lg font-extrabold text-slate-900">
                {lang === 'kz' ? activeRound.kzPrompt : activeRound.ruPrompt}
              </p>
              <button
                onClick={() =>
                  audioService.speak(lang === 'kz' ? activeRound.kzPrompt : activeRound.ruPrompt, lang)
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-xs font-bold text-sky-700 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                {lang === 'kz' ? 'Сұрақты тыңдау' : 'Прослушать вопрос'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-xl">
              {activeRound.options.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handlePickGameOption(opt)}
                  className={`cartoon-btn rounded-3xl border-2 border-b-4 border-sky-200 border-b-sky-400 bg-white hover:bg-sky-50 font-extrabold text-slate-900 flex items-center justify-center gap-2 cursor-pointer ${
                    isSafina ? 'py-5 px-4 text-base' : 'py-4 px-3 text-sm'
                  }`}
                >
                  {opt.color && (
                    <span className="w-5 h-5 rounded-full border border-slate-300 shrink-0" style={{ backgroundColor: opt.color }} />
                  )}
                  <span>{lang === 'kz' ? opt.kz : opt.ru}</span>
                </button>
              ))}
            </div>

            {roundSolved && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-extrabold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <Sparkles className="w-4 h-4 text-amber-500" />
                {lang === 'kz' ? 'Жарайсың! +2 жұлдыз!' : 'Умница! +2 звезды!'}
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 px-6 py-3 overflow-x-auto border-b border-sky-100 bg-white">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    audioService.playClick();
                    setCat(c.id);
                  }}
                  className={`cartoon-btn px-3.5 py-2 rounded-2xl text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
                    cat === c.id
                      ? 'bg-sky-500 border-b-sky-700 text-white'
                      : 'bg-slate-100 border-b-slate-300 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {lang === 'kz' ? c.kz : c.ru}
                </button>
              ))}
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto">
              {cards.map((card) => {
                const isLearned = learnedWords.includes(card.id);
                return (
                  <button
                    key={card.id}
                    onClick={() => handleCardPress(card)}
                    className={`cartoon-btn flex items-center gap-4 rounded-3xl border-2 border-b-4 text-left cursor-pointer ${
                      isSafina ? 'p-5' : 'p-4'
                    } ${
                      isLearned
                        ? 'border-emerald-300 border-b-emerald-500 bg-emerald-50/70'
                        : 'border-slate-200 border-b-slate-300 bg-white hover:border-sky-300'
                    }`}
                  >
                    <div
                      className="w-16 h-16 rounded-2xl border-2 border-white flex items-center justify-center text-3xl font-black text-white shrink-0 shadow-md"
                      style={{ backgroundColor: card.colorHex }}
                    >
                      {card.symbol}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-display text-lg font-extrabold text-slate-900 truncate">
                        {card.ru}
                      </div>
                      <div className="text-base font-extrabold text-sky-700 truncate">
                        {card.kz}
                      </div>
                    </div>
                    <Volume2 className="w-6 h-6 text-sky-600 shrink-0" />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
