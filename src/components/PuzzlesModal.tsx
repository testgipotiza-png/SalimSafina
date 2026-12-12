import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, X } from 'lucide-react';
import { t } from '../data/localization';
import { audioService } from '../services/audioService';
import { CartoonEmotion } from '../three/characterFactory';
import { Language } from '../types/game';
import { CartoonCharacterPortrait } from './CartoonCharacterPortrait';

interface PuzzlesModalProps {
  lang: Language;
  isSafina: boolean;
  onRewardStar: (count: number, reason: string) => void;
  onClose: () => void;
}

const SAFINA_SHAPES = [
  { id: 'circle', color: '#EF4444', border: '#B91C1C', ru: 'Красный круг', kz: 'Қызыл шеңбер' },
  { id: 'square', color: '#3B82F6', border: '#1D4ED8', ru: 'Синий квадрат', kz: 'Көк шаршы' },
  { id: 'star', color: '#F59E0B', border: '#B45309', ru: 'Жёлтая звезда', kz: 'Сары жұлдыз' },
  { id: 'triangle', color: '#10B981', border: '#047857', ru: 'Зелёный треугольник', kz: 'Жасыл үшбұрыш' },
];

const SALIM_SEQUENCE_PUZZLES = [
  {
    promptRu: 'Продолжи ряд фигур: ★  ●  ★  ●  ...',
    promptKz: 'Қатарды жалғастыр: ★  ●  ★  ●  ...',
    options: ['★', '▲', '■'],
    answer: '★',
  },
  {
    promptRu: 'Сколько лап у двух весёлых котиков? (4 + 4)',
    promptKz: 'Екі көңілді мысықтың неше аяғы бар? (4 + 4)',
    options: ['6', '8', '10'],
    answer: '8',
  },
  {
    promptRu: 'Найди лишнее: Яблоко, Груша, Ракета, Банан',
    promptKz: 'Артығын тап: Алма, Алмұрт, Зымыран, Банан',
    options: ['Яблоко / Алма', 'Ракета / Зымыран', 'Банан'],
    answer: 'Ракета / Зымыран',
  },
];

interface AssemblyPuzzleItem {
  id: 'house' | 'excavator' | 'puppy' | 'trex';
  ru: string;
  kz: string;
  parts: { id: string; ru: string; kz: string; color: string }[];
}

const ASSEMBLY_PUZZLES: AssemblyPuzzleItem[] = [
  {
    id: 'house',
    ru: 'Домик',
    kz: 'Үйшік',
    parts: [
      { id: 'walls', ru: 'Стены', kz: 'Қабырға', color: '#FDE68A' },
      { id: 'roof', ru: 'Крыша', kz: 'Шатыр', color: '#EF4444' },
      { id: 'door', ru: 'Дверь', kz: 'Есік', color: '#B45309' },
      { id: 'window', ru: 'Окошко', kz: 'Терезе', color: '#38BDF8' },
    ],
  },
  {
    id: 'excavator',
    ru: 'Экскаватор',
    kz: 'Экскаватор',
    parts: [
      { id: 'tracks', ru: 'Гусеницы', kz: 'Шынжыр табан', color: '#334155' },
      { id: 'cab', ru: 'Кабина', kz: 'Кабина', color: '#F59E0B' },
      { id: 'boom', ru: 'Стрела', kz: 'Жебесі', color: '#D97706' },
      { id: 'bucket', ru: 'Ковш', kz: 'Шөміш', color: '#64748B' },
    ],
  },
  {
    id: 'puppy',
    ru: 'Щенок',
    kz: 'Күшік',
    parts: [
      { id: 'body', ru: 'Туловище', kz: 'Денесі', color: '#D97706' },
      { id: 'head', ru: 'Голова', kz: 'Басы', color: '#F59E0B' },
      { id: 'ears', ru: 'Ушки', kz: 'Құлақтары', color: '#92400E' },
      { id: 'tail', ru: 'Хвостик', kz: 'Құйрығы', color: '#FBBF24' },
    ],
  },
  {
    id: 'trex',
    ru: 'Динозаврик',
    kz: 'Динозавр',
    parts: [
      { id: 'legs', ru: 'Лапы', kz: 'Аяқтары', color: '#16A34A' },
      { id: 'torso', ru: 'Спинка', kz: 'Арқасы', color: '#22C55E' },
      { id: 'head', ru: 'Голова', kz: 'Басы', color: '#4ADE80' },
      { id: 'tail', ru: 'Хвост', kz: 'Құйрығы', color: '#15803D' },
    ],
  },
];

function renderGlossyShape(id: string, color: string, border: string, sizeClass = 'w-14 h-14') {
  return (
    <svg viewBox="0 0 80 80" className={sizeClass}>
      {id === 'circle' && (
        <>
          <circle cx="40" cy="42" r="28" fill={border} />
          <circle cx="40" cy="39" r="28" fill={color} stroke="#FFFFFF" strokeWidth="3" />
          <ellipse cx="32" cy="26" rx="9" ry="5" transform="rotate(-24 32 26)" fill="#FFFFFF" opacity="0.45" />
        </>
      )}
      {id === 'square' && (
        <>
          <rect x="13" y="16" width="54" height="54" rx="14" fill={border} />
          <rect x="13" y="12" width="54" height="54" rx="14" fill={color} stroke="#FFFFFF" strokeWidth="3" />
          <rect x="20" y="18" width="24" height="8" rx="4" fill="#FFFFFF" opacity="0.4" />
        </>
      )}
      {id === 'star' && (
        <>
          <polygon
            points="40,12 48,30 68,32 53,45 57,65 40,55 23,65 27,45 12,32 32,30"
            fill={border}
            transform="translate(0,4)"
          />
          <polygon
            points="40,10 48,28 68,30 53,43 57,63 40,53 23,63 27,43 12,30 32,28"
            fill={color}
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="34" cy="28" r="4" fill="#FFFFFF" opacity="0.5" />
        </>
      )}
      {id === 'triangle' && (
        <>
          <polygon points="40,14 68,66 12,66" fill={border} transform="translate(0,3)" strokeLinejoin="round" />
          <polygon
            points="40,12 68,64 12,64"
            fill={color}
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <line x1="32" y1="30" x2="24" y2="48" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
        </>
      )}
    </svg>
  );
}

export const PuzzlesModal: React.FC<PuzzlesModalProps> = ({
  lang,
  isSafina,
  onRewardStar,
  onClose,
}) => {
  const [mode, setMode] = useState<'match' | 'assembly' | 'mosaic' | 'logic'>(isSafina ? 'assembly' : 'assembly');
  const [targetIdx, setTargetIdx] = useState(0);
  const [solvedMatch, setSolvedMatch] = useState(false);

  // Assembly Puzzle state
  const [assemblyIdx, setAssemblyIdx] = useState(0);
  const [placedParts, setPlacedParts] = useState<string[]>([]);

  const gridSize = isSafina ? 4 : 9;
  const targetColors = useMemo(
    () =>
      isSafina
        ? ['#EF4444', '#3B82F6', '#F59E0B', '#10B981']
        : ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316', '#22C55E'],
    [isSafina],
  );
  const [mosaicGrid, setMosaicGrid] = useState<string[]>(() => Array(gridSize).fill('#E2E8F0'));
  const [selectedBrush, setSelectedBrush] = useState('#EF4444');
  const [logicIdx, setLogicIdx] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [guideEmotion, setGuideEmotion] = useState<CartoonEmotion>('curious');

  const currentTarget = SAFINA_SHAPES[targetIdx];
  const currentLogic = SALIM_SEQUENCE_PUZZLES[logicIdx];
  const activeAssembly = ASSEMBLY_PUZZLES[assemblyIdx];

  const handlePlaceAssemblyPart = (partId: string) => {
    if (placedParts.includes(partId)) return;
    audioService.playBlockPlace();
    const next = [...placedParts, partId];
    setPlacedParts(next);
    if (next.length === activeAssembly.parts.length) {
      audioService.playStarReward();
      setGuideEmotion('proud');
      onRewardStar(3, 'assembly_puzzle');
      setFeedback(
        lang === 'kz'
          ? `${activeAssembly.kz} толық жиналды! (+3 ★)`
          : `${activeAssembly.ru} собран! (+3 ★)`,
      );
    } else {
      setGuideEmotion('happy');
    }
  };

  const handleShapePick = (id: string) => {
    if (id === currentTarget.id) {
      audioService.playStarReward();
      setSolvedMatch(true);
      setGuideEmotion('proud');
      onRewardStar(2, 'puzzle');
      setTimeout(() => {
        setSolvedMatch(false);
        setGuideEmotion('curious');
        setTargetIdx((prev) => (prev + 1) % SAFINA_SHAPES.length);
      }, 950);
    } else {
      audioService.playClick();
      setGuideEmotion('gentle');
    }
  };

  const handleMosaicCell = (idx: number) => {
    audioService.playClick();
    const next = [...mosaicGrid];
    next[idx] = selectedBrush;
    setMosaicGrid(next);

    if (next.every((c, i) => c === targetColors[i])) {
      audioService.playStarReward();
      setGuideEmotion('proud');
      onRewardStar(3, 'puzzle');
      setFeedback(lang === 'kz' ? 'Тамаша! Мозаика дайын!' : 'Ура! Мозаика собрана!');
    }
  };

  const handleLogicPick = (opt: string) => {
    if (opt === currentLogic.answer) {
      audioService.playStarReward();
      setGuideEmotion('proud');
      onRewardStar(3, 'puzzle');
      setFeedback(lang === 'kz' ? 'Дұрыс! Жарайсың!' : 'Правильно! Молодец!');
      setTimeout(() => {
        setFeedback(null);
        setGuideEmotion('curious');
        setLogicIdx((i) => (i + 1) % SALIM_SEQUENCE_PUZZLES.length);
      }, 1050);
    } else {
      audioService.playClick();
      setGuideEmotion('thinking');
      setFeedback(lang === 'kz' ? 'Тағы байқап көр!' : 'Попробуй ещё раз! Подумаем вместе!');
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="cartoon-card w-full max-w-2xl bg-[#FFFDF8]/95 border-violet-300/90 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b-2 border-violet-100 bg-violet-50">
          <div className="flex items-center gap-3">
            <CartoonCharacterPortrait
              characterId={isSafina ? 'lumi' : 'bip'}
              emotion={guideEmotion}
              isSpeaking={Boolean(feedback) || solvedMatch}
              size="sm"
            />
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                {lang === 'kz' ? 'Пазлдар мен мозаика' : 'Пазлы и мозаики'}
              </h2>
              <p className="text-xs font-bold text-violet-700">
                {isSafina
                  ? lang === 'kz'
                    ? 'Люмимен пішін жина!'
                    : 'Играй с фигурками вместе с Люми!'
                  : lang === 'kz'
                    ? 'Бип роботымен логиканы аш!'
                    : 'Решай задачки с роботом Бипом!'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-2xl bg-white border-2 border-violet-200 flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 px-6 pt-4 overflow-x-auto">
          <button
            onClick={() => {
              setFeedback(null);
              setMode('assembly');
            }}
            className={`cartoon-btn px-4 py-2 rounded-2xl text-sm font-extrabold cursor-pointer whitespace-nowrap ${
              mode === 'assembly'
                ? 'bg-violet-500 border-b-violet-700 text-white'
                : 'bg-slate-100 border-b-slate-300 text-slate-700'
            }`}
          >
            {t(lang, 'puzzleAssemblyTab')}
          </button>
          <button
            onClick={() => {
              setFeedback(null);
              setMode('match');
            }}
            className={`cartoon-btn px-4 py-2 rounded-2xl text-sm font-extrabold cursor-pointer whitespace-nowrap ${
              mode === 'match'
                ? 'bg-violet-500 border-b-violet-700 text-white'
                : 'bg-slate-100 border-b-slate-300 text-slate-700'
            }`}
          >
            {lang === 'kz' ? 'Пішін табу' : 'Найди фигуру'}
          </button>
          <button
            onClick={() => {
              setFeedback(null);
              setMode('mosaic');
            }}
            className={`cartoon-btn px-4 py-2 rounded-2xl text-sm font-extrabold cursor-pointer whitespace-nowrap ${
              mode === 'mosaic'
                ? 'bg-violet-500 border-b-violet-700 text-white'
                : 'bg-slate-100 border-b-slate-300 text-slate-700'
            }`}
          >
            {lang === 'kz' ? 'Мозаика' : 'Мозаика'}
          </button>
          {!isSafina && (
            <button
              onClick={() => {
                setFeedback(null);
                setMode('logic');
              }}
              className={`cartoon-btn px-4 py-2 rounded-2xl text-sm font-extrabold cursor-pointer whitespace-nowrap ${
                mode === 'logic'
                  ? 'bg-violet-500 border-b-violet-700 text-white'
                  : 'bg-slate-100 border-b-slate-300 text-slate-700'
              }`}
            >
              {lang === 'kz' ? 'Логика' : 'Логика'}
            </button>
          )}
        </div>

        <div className="p-6 overflow-y-auto">
          {mode === 'assembly' && (
            <div className="flex flex-col items-center gap-4">
              <div className="flex gap-2 flex-wrap justify-center">
                {ASSEMBLY_PUZZLES.map((ap, i) => (
                  <button
                    key={ap.id}
                    onClick={() => {
                      audioService.playClick();
                      setAssemblyIdx(i);
                      setPlacedParts([]);
                      setFeedback(null);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border ${
                      assemblyIdx === i
                        ? 'bg-violet-600 text-white border-violet-700'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {lang === 'kz' ? ap.kz : ap.ru}
                  </button>
                ))}
              </div>

              <div className="w-full max-w-md rounded-3xl bg-violet-50/70 border-2 border-violet-200 p-4 flex flex-col items-center gap-3">
                <svg viewBox="0 0 180 120" className="w-48 h-32 rounded-2xl bg-white border border-violet-100 shadow-inner">
                  {activeAssembly.id === 'house' && (
                    <>
                      <rect x="45" y="55" width="90" height="50" rx="4" fill={placedParts.includes('walls') ? '#FDE68A' : '#F1F5F9'} stroke="#64748B" strokeDasharray={placedParts.includes('walls') ? undefined : '4 3'} strokeWidth="2.5" />
                      <polygon points="35,55 90,18 145,55" fill={placedParts.includes('roof') ? '#EF4444' : '#F1F5F9'} stroke="#64748B" strokeDasharray={placedParts.includes('roof') ? undefined : '4 3'} strokeWidth="2.5" />
                      <rect x="78" y="72" width="24" height="33" rx="3" fill={placedParts.includes('door') ? '#B45309' : '#E2E8F0'} stroke="#475569" strokeWidth="2" />
                      <rect x="54" y="68" width="16" height="16" rx="2" fill={placedParts.includes('window') ? '#38BDF8' : '#E2E8F0'} stroke="#475569" strokeWidth="2" />
                    </>
                  )}
                  {activeAssembly.id === 'excavator' && (
                    <>
                      <rect x="35" y="84" width="84" height="18" rx="9" fill={placedParts.includes('tracks') ? '#334155' : '#E2E8F0'} stroke="#475569" strokeWidth="2" />
                      <rect x="48" y="48" width="54" height="36" rx="6" fill={placedParts.includes('cab') ? '#F59E0B' : '#F1F5F9'} stroke="#475569" strokeWidth="2" />
                      <path d="M98,60 L132,32 L148,54" fill="none" stroke={placedParts.includes('boom') ? '#D97706' : '#CBD5E1'} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M142,54 L162,64 L148,78 Z" fill={placedParts.includes('bucket') ? '#64748B' : '#E2E8F0'} stroke="#334155" strokeWidth="2" />
                    </>
                  )}
                  {activeAssembly.id === 'puppy' && (
                    <>
                      <ellipse cx="86" cy="78" rx="34" ry="20" fill={placedParts.includes('body') ? '#D97706' : '#F1F5F9'} stroke="#64748B" strokeWidth="2.5" />
                      <circle cx="118" cy="48" r="20" fill={placedParts.includes('head') ? '#F59E0B' : '#F1F5F9'} stroke="#64748B" strokeWidth="2.5" />
                      <ellipse cx="105" cy="46" rx="6" ry="13" fill={placedParts.includes('ears') ? '#92400E' : '#E2E8F0'} />
                      <ellipse cx="131" cy="46" rx="6" ry="13" fill={placedParts.includes('ears') ? '#92400E' : '#E2E8F0'} />
                      <path d="M52,70 Q36,52 46,44" fill="none" stroke={placedParts.includes('tail') ? '#FBBF24' : '#CBD5E1'} strokeWidth="8" strokeLinecap="round" />
                    </>
                  )}
                  {activeAssembly.id === 'trex' && (
                    <>
                      <rect x="66" y="82" width="14" height="24" rx="5" fill={placedParts.includes('legs') ? '#16A34A' : '#E2E8F0'} />
                      <rect x="92" y="82" width="14" height="24" rx="5" fill={placedParts.includes('legs') ? '#16A34A' : '#E2E8F0'} />
                      <ellipse cx="86" cy="64" rx="28" ry="22" fill={placedParts.includes('torso') ? '#22C55E' : '#F1F5F9'} stroke="#166534" strokeWidth="2" />
                      <rect x="98" y="24" width="38" height="26" rx="10" fill={placedParts.includes('head') ? '#4ADE80' : '#F1F5F9'} stroke="#166534" strokeWidth="2" />
                      <polygon points="60,58 24,68 58,76" fill={placedParts.includes('tail') ? '#15803D' : '#E2E8F0'} />
                    </>
                  )}
                </svg>

                <div className="grid grid-cols-2 gap-2 w-full">
                  {activeAssembly.parts.map((pt) => {
                    const placed = placedParts.includes(pt.id);
                    return (
                      <button
                        key={pt.id}
                        onClick={() => handlePlaceAssemblyPart(pt.id)}
                        disabled={placed}
                        className={`cartoon-btn px-3 py-2.5 rounded-2xl border-2 text-xs font-extrabold flex items-center gap-2 cursor-pointer ${
                          placed
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                            : 'bg-white border-violet-200 hover:border-violet-400 text-slate-800'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full shrink-0 border border-slate-300" style={{ backgroundColor: pt.color }} />
                        <span>{lang === 'kz' ? pt.kz : pt.ru}</span>
                        {placed && <CheckCircle2 className="w-4 h-4 text-emerald-600 ml-auto" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {feedback && (
                <div className="flex items-center gap-2 text-emerald-700 font-extrabold text-sm">
                  <Sparkles className="w-4 h-4" />
                  {feedback}
                </div>
              )}
            </div>
          )}

          {mode === 'match' && (
            <div className="flex flex-col items-center gap-5">
              <div className="text-center flex flex-col items-center">
                <p className="text-sm font-extrabold text-slate-500 mb-2">
                  {lang === 'kz' ? 'Дәл осындай пішінді бас:' : 'Нажми на такую же фигуру:'}
                </p>
                <div className="p-3 rounded-3xl bg-violet-50 border-2 border-violet-200 shadow-inner">
                  {renderGlossyShape(currentTarget.id, currentTarget.color, currentTarget.border, 'w-20 h-20')}
                </div>
                <p className="font-display text-lg font-extrabold text-slate-800 mt-2">
                  {lang === 'kz' ? currentTarget.kz : currentTarget.ru}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                {SAFINA_SHAPES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleShapePick(s.id)}
                    className="cartoon-btn h-24 rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-300 hover:border-violet-400 bg-white flex items-center justify-center shadow-sm cursor-pointer"
                    aria-label={lang === 'kz' ? s.kz : s.ru}
                  >
                    {renderGlossyShape(s.id, s.color, s.border, 'w-14 h-14')}
                  </button>
                ))}
              </div>

              {solvedMatch && (
                <div className="flex items-center gap-2 text-emerald-600 font-extrabold text-lg">
                  <CheckCircle2 className="w-6 h-6" />
                  {lang === 'kz' ? 'Керемет! +2 жұлдыз!' : 'Молодец! +2 звезды!'}
                </div>
              )}
            </div>
          )}

          {mode === 'mosaic' && (
            <div className="flex flex-col md:flex-row items-center gap-8 justify-center">
              <div className="flex flex-col items-center">
                <span className="text-xs font-extrabold text-slate-500 mb-2">
                  {lang === 'kz' ? 'Үлгі' : 'Образец'}
                </span>
                <div
                  className="grid gap-1.5 p-2.5 rounded-2xl bg-violet-50 border-2 border-violet-200"
                  style={{ gridTemplateColumns: `repeat(${isSafina ? 2 : 3}, minmax(0, 1fr))` }}
                >
                  {targetColors.map((col, idx) => (
                    <div
                      key={idx}
                      className="w-10 h-10 rounded-xl border-2 border-white shadow-sm"
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-center gap-3">
                <div
                  className="grid gap-2 p-3 rounded-3xl bg-slate-100 border-2 border-slate-200 shadow-inner"
                  style={{ gridTemplateColumns: `repeat(${isSafina ? 2 : 3}, minmax(0, 1fr))` }}
                >
                  {mosaicGrid.map((col, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleMosaicCell(idx)}
                      className="cartoon-btn w-16 h-16 rounded-2xl border-2 border-white border-b-4 border-b-slate-300 shadow-sm cursor-pointer"
                      style={{ backgroundColor: col }}
                      aria-label={`Mosaic tile ${idx + 1}`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2 flex-wrap justify-center">
                  {Array.from(new Set(targetColors)).map((col) => (
                    <button
                      key={col}
                      onClick={() => setSelectedBrush(col)}
                      className={`w-10 h-10 rounded-full cursor-pointer border-[3px] border-white shadow-md transition-transform ${
                        selectedBrush === col ? 'ring-3 ring-slate-900 scale-110' : ''
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  ))}
                  <button
                    onClick={() => {
                      setMosaicGrid(Array(gridSize).fill('#E2E8F0'));
                      setFeedback(null);
                      setGuideEmotion('curious');
                    }}
                    className="p-2.5 rounded-xl bg-slate-100 border-2 border-slate-200 text-slate-700 hover:bg-slate-200 cursor-pointer"
                    aria-label="Reset mosaic"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                {feedback && (
                  <p className="text-sm font-extrabold text-emerald-600 flex items-center gap-1">
                    <Sparkles className="w-4 h-4" /> {feedback}
                  </p>
                )}
              </div>
            </div>
          )}

          {mode === 'logic' && !isSafina && (
            <div className="flex flex-col items-center gap-5 py-4">
              <p className="font-display text-xl font-extrabold text-slate-800 text-center bg-violet-50 border-2 border-violet-200 rounded-2xl px-5 py-3">
                {lang === 'kz' ? currentLogic.promptKz : currentLogic.promptRu}
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                {currentLogic.options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleLogicPick(opt)}
                    className="cartoon-btn px-6 py-4 rounded-2xl bg-white hover:bg-violet-50 border-2 border-violet-300 border-b-4 border-b-violet-500 text-lg font-extrabold text-violet-900 cursor-pointer shadow-sm"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {feedback && <p className="text-base font-extrabold text-emerald-600">{feedback}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
