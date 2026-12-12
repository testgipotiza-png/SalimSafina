import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Gamepad2, Heart, Music, Sparkles, Star, Trophy, X } from 'lucide-react';
import { audioService } from '../services/audioService';
import { Language } from '../types/game';

interface MiniGamesArcadeModalProps {
  isOpen: boolean;
  lang: Language;
  isSafina: boolean;
  onRewardStars: (count: number, reason: string) => void;
  onUnlockExplorerTool: () => void;
  onReportMistake: (mistakeNote: string) => void;
  onClose: () => void;
}

type ArcadeTab = 'town_strategy' | 'firefly_catch' | 'star_ramp';
type TownTile = 'empty' | 'river' | 'pet' | 'castle' | 'bridge' | 'lantern' | 'garden' | 'house';

interface FireflyOrb {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  noteOffset: number;
  color: string;
}

const INITIAL_TOWN_GRID: TownTile[] = [
  'empty', 'empty', 'river', 'empty',
  'pet',   'empty', 'river', 'empty',
  'empty', 'empty', 'river', 'castle',
  'empty', 'empty', 'river', 'empty',
];

const FIREFLY_COLORS = ['#FACC15', '#38BDF8', '#EC4899', '#34D399', '#A78BFA'];

export const MiniGamesArcadeModal: React.FC<MiniGamesArcadeModalProps> = ({
  isOpen,
  lang,
  isSafina,
  onRewardStars,
  onUnlockExplorerTool,
  onReportMistake,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<ArcadeTab>('town_strategy');

  // --- Game 1: Kids Town Strategy ---
  const [townGrid, setTownGrid] = useState<TownTile[]>(INITIAL_TOWN_GRID);
  const [selectedBrush, setSelectedBrush] = useState<'bridge' | 'lantern' | 'garden' | 'house'>('bridge');
  const [townMsg, setTownMsg] = useState<string>('');
  const [townWon, setTownWon] = useState(false);

  // --- Game 2: Firefly & Melody Catcher ---
  const [orbs, setOrbs] = useState<FireflyOrb[]>([]);
  const [catchScore, setCatchScore] = useState(0);
  const [catchWon, setCatchWon] = useState(false);
  const orbIdRef = useRef(1);
  const catchGoal = isSafina ? 5 : 8;

  // --- Game 3: Star Ramp Runner ---
  const [runnerLane, setRunnerLane] = useState<0 | 1 | 2>(1);
  const [runnerJumping, setRunnerJumping] = useState(false);
  const [rampDistance, setRampDistance] = useState(0);
  const [rampStars, setRampStars] = useState(0);
  const [rampObstacles, setRampObstacles] = useState<
    Array<{ id: number; lane: 0 | 1 | 2; progress: number; kind: 'star' | 'puddle' }>
  >([]);
  const [rampActive, setRampActive] = useState(false);
  const [rampWon, setRampWon] = useState(false);
  const rampIdRef = useRef(1);

  const townStats = useMemo(() => {
    const bridges = townGrid.filter((t) => t === 'bridge').length;
    const lanterns = townGrid.filter((t) => t === 'lantern').length;
    const gardens = townGrid.filter((t) => t === 'garden').length;
    const houses = townGrid.filter((t) => t === 'house').length;
    const hasConnectedBridge =
      townGrid[2] === 'bridge' || townGrid[6] === 'bridge' || townGrid[10] === 'bridge' || townGrid[14] === 'bridge';
    return { bridges, lanterns, gardens, houses, hasConnectedBridge };
  }, [townGrid]);

  // Firefly physics loop
  useEffect(() => {
    if (!isOpen || activeTab !== 'firefly_catch' || catchWon) return;

    const spawnOrb = (): FireflyOrb => ({
      id: orbIdRef.current++,
      x: 12 + Math.random() * 76,
      y: 16 + Math.random() * 68,
      vx: (Math.random() - 0.5) * (isSafina ? 0.9 : 1.9),
      vy: (Math.random() - 0.5) * (isSafina ? 0.9 : 1.7),
      noteOffset: [0, 2, 4, 5, 7, 9, 11, 12][Math.floor(Math.random() * 8)],
      color: FIREFLY_COLORS[Math.floor(Math.random() * FIREFLY_COLORS.length)],
    });

    setOrbs(Array.from({ length: isSafina ? 4 : 5 }, spawnOrb));

    const timer = window.setInterval(() => {
      setOrbs((prev) =>
        prev.map((o) => {
          let nx = o.x + o.vx;
          let ny = o.y + o.vy;
          let nvx = o.vx;
          let nvy = o.vy;
          if (nx < 8 || nx > 92) {
            nvx = -nvx;
            nx = Math.max(8, Math.min(92, nx));
          }
          if (ny < 12 || ny > 88) {
            nvy = -nvy;
            ny = Math.max(12, Math.min(88, ny));
          }
          return { ...o, x: nx, y: ny, vx: nvx, vy: nvy };
        }),
      );
    }, 45);

    return () => window.clearInterval(timer);
  }, [isOpen, activeTab, catchWon, isSafina]);

  // Star Ramp Runner loop
  useEffect(() => {
    if (!isOpen || activeTab !== 'star_ramp' || !rampActive || rampWon) return;
    const speed = isSafina ? 3.2 : 4.8;
    const tick = window.setInterval(() => {
      setRampDistance((d) => {
        const next = d + 2;
        if (next >= 100) {
          setRampWon(true);
          setRampActive(false);
          audioService.playFireworks();
          onRewardStars(4, 'arcade');
          onUnlockExplorerTool();
          return 100;
        }
        return next;
      });

      setRampObstacles((prev) => {
        const moved = prev
          .map((item) => ({ ...item, progress: item.progress + speed }))
          .filter((item) => item.progress <= 104);

        const spawnChance = isSafina ? 0.22 : 0.34;
        if (moved.length < 4 && Math.random() < spawnChance) {
          const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
          const kind = Math.random() < 0.65 ? 'star' : 'puddle';
          moved.push({
            id: rampIdRef.current++,
            lane,
            progress: 0,
            kind,
          });
        }
        return moved;
      });
    }, 110);

    return () => window.clearInterval(tick);
  }, [isOpen, activeTab, rampActive, rampWon, isSafina, onRewardStars, onUnlockExplorerTool]);

  // Star Ramp Collision Check
  useEffect(() => {
    if (!rampActive || rampWon) return;
    const hitItems = rampObstacles.filter((o) => o.progress >= 78 && o.progress <= 92 && o.lane === runnerLane);
    if (hitItems.length === 0) return;

    setRampObstacles((prev) => prev.filter((o) => !hitItems.some((h) => h.id === o.id)));
    hitItems.forEach((hit) => {
      if (hit.kind === 'star') {
        audioService.playStarReward();
        setRampStars((s) => s + 1);
      } else if (!runnerJumping) {
        audioService.playWaterRipple();
        onReportMistake(
          lang === 'kz'
            ? 'Кішкентай бала су шалшығына секіріп кетті — көңілді шашырады!'
            : 'Ой, плюхнулись в весёлую лужу на трассе — нужно прыгнуть повыше!',
        );
      }
    });
  }, [rampObstacles, runnerLane, runnerJumping, rampActive, rampWon, lang, onReportMistake]);

  // Keyboard support for Star Ramp
  useEffect(() => {
    if (!isOpen || activeTab !== 'star_ramp') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        setRunnerLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : l));
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        setRunnerLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : l));
      } else if (e.key === 'ArrowUp' || e.key === ' ') {
        setRunnerJumping(true);
        window.setTimeout(() => setRunnerJumping(false), 550);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  const handleTownTileClick = (idx: number) => {
    if (townWon) return;
    const current = townGrid[idx];
    if (current === 'pet' || current === 'castle') return;

    if (current === 'river' && selectedBrush !== 'bridge') {
      audioService.playWaterRipple();
      const note =
        lang === 'kz'
          ? 'Өзен үстіне тек көпір салуға болады! 🌉'
          : 'Ой! На реку можно поставить только мостик — попробуй выбрать «Мост»!';
      setTownMsg(note);
      onReportMistake(note);
      return;
    }

    if (current !== 'river' && selectedBrush === 'bridge') {
      audioService.playClick();
      const note =
        lang === 'kz'
          ? 'Көпірді көгілдір өзеннің үстіне қой!'
          : 'Мостик пригодится прямо на голубой реке, чтобы перейти к замку!';
      setTownMsg(note);
      onReportMistake(note);
      return;
    }

    audioService.playClick();
    const next = [...townGrid];
    next[idx] = selectedBrush;
    setTownGrid(next);
    setTownMsg('');

    const hasBridge = next[2] === 'bridge' || next[6] === 'bridge' || next[10] === 'bridge' || next[14] === 'bridge';
    const hasLantern = next.includes('lantern');
    const hasCozy = next.includes('garden') || next.includes('house');
    if (hasBridge && hasLantern && hasCozy) {
      setTownWon(true);
      audioService.playFireworks();
      onRewardStars(4, 'arcade');
      onUnlockExplorerTool();
    }
  };

  const handleCatchOrb = (orb: FireflyOrb) => {
    if (catchWon) return;
    audioService.playPianoNote(orb.noteOffset);
    const nextScore = catchScore + 1;
    setCatchScore(nextScore);
    setOrbs((prev) =>
      prev.map((o) =>
        o.id === orb.id
          ? {
              ...o,
              id: orbIdRef.current++,
              x: 15 + Math.random() * 70,
              y: 18 + Math.random() * 64,
              color: FIREFLY_COLORS[Math.floor(Math.random() * FIREFLY_COLORS.length)],
            }
          : o,
      ),
    );
    if (nextScore >= catchGoal) {
      setCatchWon(true);
      audioService.playStarReward();
      onRewardStars(3, 'arcade');
      onUnlockExplorerTool();
    }
  };

  const triggerRunnerJump = () => {
    if (runnerJumping) return;
    audioService.playClick();
    setRunnerJumping(true);
    window.setTimeout(() => setRunnerJumping(false), 620);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/32 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FFFDF8]/92 rounded-3xl shadow-2xl border-2 border-amber-200/90 p-5 sm:p-6 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                {lang === 'kz' ? 'Сиқырлы мини-ойындар' : 'Игротека: Стратегия и Аркады'}
              </h2>
              <p className="text-xs text-slate-600">
                {lang === 'kz'
                  ? 'Жеңіс үшін жұлдыздар мен зерттеуші компасын ал!'
                  : 'Получай звёзды и открой «Ключ и Компас» в Волшебном рюкзаке!'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Genre Switcher Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('town_strategy')}
            className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
              activeTab === 'town_strategy'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            🏰 {lang === 'kz' ? 'Қалашықты жайластыр' : 'Обустрой городок (Стратегия)'}
          </button>
          <button
            onClick={() => setActiveTab('firefly_catch')}
            className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
              activeTab === 'firefly_catch'
                ? 'bg-violet-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            ✨ {lang === 'kz' ? 'Жарқырауық ноталар' : 'Поймай светлячков и ноты'}
          </button>
          <button
            onClick={() => setActiveTab('star_ramp')}
            className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
              activeTab === 'star_ramp'
                ? 'bg-sky-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            🚀 {lang === 'kz' ? 'Жұлдызды трамплин' : 'Звёздный трамплин (Аркада)'}
          </button>
        </div>

        {/* 1. TOWN STRATEGY */}
        {activeTab === 'town_strategy' && (
          <div className="flex flex-col gap-3 bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-800">
                {lang === 'kz'
                  ? 'Мақсат: Өзен үстіне көпір, шам және гүлзар/үй салып, күшікті сарайға жеткіз!'
                  : 'Задача: Построй мост через реку, поставь фонарь и уютный домик/сад для пути к замку!'}
              </p>
              <button
                onClick={() => {
                  setTownGrid(INITIAL_TOWN_GRID);
                  setTownWon(false);
                  setTownMsg('');
                }}
                className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                {lang === 'kz' ? 'Қайта бастау' : 'Сбросить'}
              </button>
            </div>

            {/* Brush Palette */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'bridge', ru: '🌉 Мост (на реку)', kz: '🌉 Көпір (өзенге)' },
                  { id: 'lantern', ru: '🏮 Фонарик', kz: '🏮 Шам' },
                  { id: 'garden', ru: '🌷 Клумба', kz: '🌷 Гүлзар' },
                  { id: 'house', ru: '🏠 Домик', kz: '🏠 Үйшік' },
                ] as const
              ).map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => setSelectedBrush(tool.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                    selectedBrush === tool.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {lang === 'kz' ? tool.kz : tool.ru}
                </button>
              ))}
            </div>

            {/* 4x4 Strategy Grid */}
            <div className="grid grid-cols-4 gap-2 max-w-md mx-auto w-full">
              {townGrid.map((tile, idx) => {
                const bg =
                  tile === 'river'
                    ? 'bg-sky-400 border-sky-500 text-white'
                    : tile === 'bridge'
                      ? 'bg-amber-600 border-amber-700 text-white'
                      : tile === 'pet'
                        ? 'bg-amber-100 border-amber-400 text-slate-900'
                        : tile === 'castle'
                          ? 'bg-purple-100 border-purple-400 text-purple-900'
                          : tile === 'lantern'
                            ? 'bg-yellow-100 border-yellow-400 text-amber-900'
                            : tile === 'garden'
                              ? 'bg-emerald-200 border-emerald-400 text-emerald-950'
                              : tile === 'house'
                                ? 'bg-rose-100 border-rose-300 text-rose-950'
                                : 'bg-white border-emerald-200 hover:bg-emerald-100/60';
                const icon =
                  tile === 'pet'
                    ? '🐶'
                    : tile === 'castle'
                      ? '🏰'
                      : tile === 'river'
                        ? '🌊'
                        : tile === 'bridge'
                          ? '🌉'
                          : tile === 'lantern'
                            ? '🏮'
                            : tile === 'garden'
                              ? '🌷'
                              : tile === 'house'
                                ? '🏠'
                                : '+';
                return (
                  <button
                    key={idx}
                    onClick={() => handleTownTileClick(idx)}
                    className={`h-16 rounded-2xl border-2 font-black text-xl flex items-center justify-center cursor-pointer transition-transform active:scale-95 ${bg}`}
                  >
                    {icon}
                  </button>
                );
              })}
            </div>

            {townMsg && (
              <div className="rounded-xl bg-amber-100 border border-amber-300 px-3 py-2 text-xs font-bold text-amber-950">
                {townMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600">
              <span>
                {townStats.hasConnectedBridge ? '✅ Мост готов' : '⬜ Нужен мост на реку'} ·{' '}
                {townStats.lanterns > 0 ? '✅ Свет есть' : '⬜ Нужен фонарь'} ·{' '}
                {townStats.gardens + townStats.houses > 0 ? '✅ Уют есть' : '⬜ Домик или клумба'}
              </span>
              {townWon && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-600 text-white font-black">
                  <Trophy className="w-4 h-4" />
                  {lang === 'kz' ? 'Городок салынды! +4 ★' : 'Городок обустроен! +4 ★'}
                </span>
              )}
            </div>
          </div>
        )}

        {/* 2. FIREFLY & MELODY CATCHER */}
        {activeTab === 'firefly_catch' && (
          <div className="flex flex-col gap-3 bg-indigo-950 text-white rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold">
                <Music className="w-4 h-4 text-amber-300" />
                <span>
                  {lang === 'kz'
                    ? `Ұсталған ноталар: ${catchScore} / ${catchGoal}`
                    : `Поймано нот-светлячков: ${catchScore} / ${catchGoal}`}
                </span>
              </div>
              {catchWon && (
                <button
                  onClick={() => {
                    setCatchScore(0);
                    setCatchWon(false);
                  }}
                  className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 text-xs font-black cursor-pointer"
                >
                  {lang === 'kz' ? 'Тағы ойнау' : 'Сыграть ещё'}
                </button>
              )}
            </div>

            <div className="relative h-64 rounded-2xl bg-gradient-to-b from-indigo-900 to-slate-900 border border-indigo-700 overflow-hidden">
              {catchWon ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center p-4">
                  <Sparkles className="w-10 h-10 text-amber-300" />
                  <p className="text-lg font-extrabold">
                    {lang === 'kz' ? 'Сиқырлы әуен жиналды! +3 ★' : 'Волшебная мелодия собрана! +3 ★'}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs text-amber-200 font-bold">
                    <Compass className="w-4 h-4" />
                    {lang === 'kz' ? 'Компас рюкзакқа қосылды!' : 'Ключ и Компас открыт в рюкзаке!'}
                  </span>
                </div>
              ) : (
                orbs.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => handleCatchOrb(o)}
                    style={{
                      left: `${o.x}%`,
                      top: `${o.y}%`,
                      backgroundColor: o.color,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_20px_rgba(255,255,255,0.65)] border-2 border-white flex items-center justify-center font-black text-slate-950 cursor-pointer transition-transform active:scale-125 ${
                      isSafina ? 'w-14 h-14 text-xl' : 'w-11 h-11 text-base'
                    }`}
                  >
                    ♪
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* 3. STAR RAMP RUNNER */}
        {activeTab === 'star_ramp' && (
          <div className="flex flex-col gap-3 bg-sky-50 border border-sky-200 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 text-sm font-extrabold text-slate-800">
                <span>🛣️ {rampDistance}%</span>
                <span className="inline-flex items-center gap-1 text-amber-600">
                  <Star className="w-4 h-4 fill-amber-400" />
                  {rampStars}
                </span>
              </div>
              {!rampActive && (
                <button
                  onClick={() => {
                    setRampDistance(0);
                    setRampStars(0);
                    setRampObstacles([]);
                    setRampWon(false);
                    setRampActive(true);
                  }}
                  className="px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black cursor-pointer"
                >
                  {rampWon
                    ? lang === 'kz'
                      ? 'Тағы жарысу'
                      : 'Ещё заезд'
                    : lang === 'kz'
                      ? 'Бастау!'
                      : 'Поехали!'}
                </button>
              )}
            </div>

            {/* 3-Lane Track */}
            <div className="relative h-60 rounded-2xl bg-gradient-to-b from-sky-200 via-emerald-100 to-emerald-200 border-2 border-sky-300 overflow-hidden grid grid-cols-3">
              {[0, 1, 2].map((laneIdx) => (
                <div key={laneIdx} className="border-r last:border-r-0 border-white/60 relative" />
              ))}

              {/* Obstacles & Stars */}
              {rampObstacles.map((o) => (
                <div
                  key={o.id}
                  style={{
                    left: `${o.lane * 33.33 + 16.66}%`,
                    top: `${o.progress}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl pointer-events-none"
                >
                  {o.kind === 'star' ? '⭐' : '💧'}
                </div>
              ))}

              {/* Hero Kart */}
              <div
                style={{
                  left: `${runnerLane * 33.33 + 16.66}%`,
                  bottom: runnerJumping ? '30%' : '10%',
                }}
                className="absolute -translate-x-1/2 transition-all duration-150 text-3xl select-none"
              >
                {runnerJumping ? '🦘' : '🏎️'}
              </div>

              {rampWon && (
                <div className="absolute inset-0 bg-slate-900/65 text-white flex flex-col items-center justify-center gap-2 text-center p-4">
                  <Heart className="w-10 h-10 text-amber-300 fill-amber-300" />
                  <p className="text-lg font-extrabold">
                    {lang === 'kz' ? 'Финишке жеттік! +4 ★' : 'Ура, финиш у замка! +4 ★'}
                  </p>
                </div>
              )}
            </div>

            {/* Big Touch Steering Controls */}
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setRunnerLane((l) => (l > 0 ? ((l - 1) as 0 | 1 | 2) : l))}
                className="px-5 py-3 rounded-2xl bg-white border-2 border-slate-200 font-black text-slate-800 cursor-pointer active:scale-95"
              >
                ⬅️ {lang === 'kz' ? 'Солға' : 'Влево'}
              </button>
              <button
                onClick={triggerRunnerJump}
                className="px-6 py-3 rounded-2xl bg-emerald-500 border-b-4 border-emerald-700 font-black text-white cursor-pointer active:translate-y-0.5"
              >
                🦘 {lang === 'kz' ? 'Секір!' : 'Прыжок!'}
              </button>
              <button
                onClick={() => setRunnerLane((l) => (l < 2 ? ((l + 1) as 0 | 1 | 2) : l))}
                className="px-5 py-3 rounded-2xl bg-white border-2 border-slate-200 font-black text-slate-800 cursor-pointer active:scale-95"
              >
                {lang === 'kz' ? 'Оңға' : 'Вправо'} ➡️
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
