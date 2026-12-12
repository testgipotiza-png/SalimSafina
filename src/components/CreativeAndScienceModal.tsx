import React, { useEffect, useRef, useState } from 'react';
import {
  Droplets,
  FlipHorizontal2,
  Magnet,
  Music,
  Paintbrush,
  Sparkles,
  Sun,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { audioService } from '../services/audioService';
import { Language, SpawnableMagicCategory } from '../types/game';
import { CartoonCharacterPortrait } from './CartoonCharacterPortrait';

interface CreativeAndScienceModalProps {
  lang: Language;
  initialTab: 'music' | 'draw' | 'science';
  onSpawnDrawing3D: (
    category: SpawnableMagicCategory,
    title: string,
    colorHex: string,
    previewDataUrl?: string,
  ) => void;
  onRewardStar: (count: number, reason: string) => void;
  onClose: () => void;
}

const PIANO_NOTES = [
  { label: 'До', semitone: 0, color: '#EF4444' },
  { label: 'Ре', semitone: 2, color: '#F97316' },
  { label: 'Ми', semitone: 4, color: '#FACC15' },
  { label: 'Фа', semitone: 5, color: '#22C55E' },
  { label: 'Соль', semitone: 7, color: '#06B6D4' },
  { label: 'Ля', semitone: 9, color: '#3B82F6' },
  { label: 'Си', semitone: 11, color: '#8B5CF6' },
  { label: 'До+', semitone: 12, color: '#EC4899' },
];

const MAGIC_CATEGORIES: { id: SpawnableMagicCategory; ru: string; kz: string }[] = [
  { id: 'butterfly', ru: 'Бабочка', kz: 'Көбелек' },
  { id: 'flower', ru: 'Цветок', kz: 'Гүл' },
  { id: 'fish', ru: 'Рыбка', kz: 'Балық' },
  { id: 'cat', ru: 'Котёнок', kz: 'Мысық' },
  { id: 'car', ru: 'Машинка', kz: 'Көлік' },
  { id: 'house', ru: 'Домик', kz: 'Үйшік' },
  { id: 'dino', ru: 'Динозаврик', kz: 'Динозавр' },
  { id: 'robot', ru: 'Робот', kz: 'Робот' },
];

type StampBrush = 'brush' | 'star' | 'heart' | 'flower' | 'butterfly';
type ColoringTemplate = 'blank' | 'house' | 'dino' | 'butterfly';

export const CreativeAndScienceModal: React.FC<CreativeAndScienceModalProps> = ({
  lang,
  initialTab,
  onSpawnDrawing3D,
  onRewardStar,
  onClose,
}) => {
  const [tab, setTab] = useState<'music' | 'draw' | 'science'>(initialTab);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState('#EF4444');
  const [stampBrush, setStampBrush] = useState<StampBrush>('brush');
  const [mirrorSymmetry, setMirrorSymmetry] = useState(false);
  const [coloringTemplate, setColoringTemplate] = useState<ColoringTemplate>('blank');
  const [magicCategory, setMagicCategory] = useState<SpawnableMagicCategory>('butterfly');
  const [magicStatus, setMagicStatus] = useState<string | null>(null);
  const [recognizing, setRecognizing] = useState(false);

  // Science lab state
  const [plantWater, setPlantWater] = useState(2);
  const [plantSun, setPlantSun] = useState(2);
  const [magnetActive, setMagnetActive] = useState(false);
  const [prismActive, setPrismActive] = useState(false);

  const renderTemplateOutline = (tpl: ColoringTemplate) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (tpl === 'blank') return;

    ctx.save();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (tpl === 'house') {
      ctx.strokeRect(190, 115, 180, 110);
      ctx.beginPath();
      ctx.moveTo(170, 115);
      ctx.lineTo(280, 35);
      ctx.lineTo(390, 115);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeRect(255, 155, 50, 70);
      ctx.strokeRect(208, 140, 34, 34);
    } else if (tpl === 'dino') {
      ctx.beginPath();
      ctx.ellipse(270, 165, 65, 42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(348, 86, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeRect(230, 198, 22, 34);
      ctx.strokeRect(288, 198, 22, 34);
      ctx.beginPath();
      ctx.moveTo(205, 165);
      ctx.lineTo(140, 186);
      ctx.lineTo(212, 186);
      ctx.stroke();
    } else if (tpl === 'butterfly') {
      ctx.beginPath();
      ctx.ellipse(280, 132, 12, 56, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(215, 102, 56, 36, -0.35, 0, Math.PI * 2);
      ctx.ellipse(345, 102, 56, 36, 0.35, 0, Math.PI * 2);
      ctx.ellipse(225, 168, 42, 28, 0.3, 0, Math.PI * 2);
      ctx.ellipse(335, 168, 42, 28, -0.3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  };

  useEffect(() => {
    if (tab !== 'draw') return;
    renderTemplateOutline(coloringTemplate);
  }, [tab, coloringTemplate]);

  const paintStamp = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.fillStyle = brushColor;
    if (stampBrush === 'brush') {
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    const glyph =
      stampBrush === 'star'
        ? '★'
        : stampBrush === 'heart'
          ? '♥'
          : stampBrush === 'flower'
            ? '✿'
            : '🦋';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, x, y);
  };

  const drawAt = (e: React.PointerEvent<HTMLCanvasElement>, isDown = false) => {
    if (!drawingRef.current && !isDown) return;
    if (stampBrush !== 'brush' && !isDown) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    paintStamp(ctx, x, y);
    if (mirrorSymmetry) {
      paintStamp(ctx, canvas.width - x, y);
    }
  };

  const clearCanvas = () => {
    setColoringTemplate('blank');
    renderTemplateOutline('blank');
  };

  const handleBringDrawingToLife = async () => {
    const canvas = canvasRef.current;
    const dataUrl = canvas?.toDataURL('image/png');
    setRecognizing(true);
    setMagicStatus(null);
    let chosenCategory: SpawnableMagicCategory = magicCategory;

    try {
      if (dataUrl) {
        const res = await fetch('/api/recognize-media', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'drawing_to_world',
            imageDataUrl: dataUrl,
            hintCategory: magicCategory,
            language: lang,
          }),
        });
        if (res.ok) {
          const parsed = await res.json();
          if (parsed.category) chosenCategory = parsed.category;
        }
      }
    } catch {
      // Fallback safely offline
    } finally {
      setRecognizing(false);
    }

    const meta = MAGIC_CATEGORIES.find((m) => m.id === chosenCategory) ?? MAGIC_CATEGORIES[0];
    const title = lang === 'kz' ? meta.kz : meta.ru;
    audioService.playMagicSparkle();
    onSpawnDrawing3D(chosenCategory, title, brushColor, dataUrl);
    onRewardStar(2, 'drawing');
    setMagicStatus(
      lang === 'kz'
        ? `Сиқыр! «${title}» 3D-әлемде тірілді!`
        : `Волшебство! Объект «${title}» появился в 3D-мире!`,
    );
  };

  const plantStage = Math.min(5, Math.floor((plantWater + plantSun) / 2));

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="cartoon-card w-full max-w-3xl bg-[#FFFDF8]/95 border-fuchsia-300/90 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-fuchsia-50 border-b-2 border-fuchsia-100">
          <div className="flex items-center gap-3">
            <CartoonCharacterPortrait
              characterId={tab === 'science' ? 'niki' : 'lili'}
              emotion={magicStatus || prismActive || magnetActive ? 'proud' : 'happy'}
              size="sm"
            />
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              {tab === 'science'
                ? lang === 'kz'
                  ? 'Кішкентай ғалым зертханасы'
                  : 'Лаборатория маленького учёного'
                : lang === 'kz'
                  ? 'Шығармашылық және сиқырлы сурет'
                  : 'Творчество и оживление рисунков'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-2xl bg-white border-2 border-fuchsia-200 flex items-center justify-center text-slate-600 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-2 px-6 pt-4">
          <button
            onClick={() => setTab('music')}
            className={`cartoon-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm font-extrabold cursor-pointer ${
              tab === 'music'
                ? 'bg-fuchsia-500 border-b-fuchsia-700 text-white'
                : 'bg-slate-100 border-b-slate-300 text-slate-700'
            }`}
          >
            <Music className="w-4 h-4" />
            {lang === 'kz' ? 'Музыка' : 'Музыка'}
          </button>
          <button
            onClick={() => setTab('draw')}
            className={`cartoon-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm font-extrabold cursor-pointer ${
              tab === 'draw'
                ? 'bg-fuchsia-500 border-b-fuchsia-700 text-white'
                : 'bg-slate-100 border-b-slate-300 text-slate-700'
            }`}
          >
            <Paintbrush className="w-4 h-4" />
            {lang === 'kz' ? 'Сурет салу және 3D' : 'Рисование в 3D'}
          </button>
          <button
            onClick={() => setTab('science')}
            className={`cartoon-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm font-extrabold cursor-pointer ${
              tab === 'science'
                ? 'bg-sky-500 border-b-sky-700 text-white'
                : 'bg-slate-100 border-b-slate-300 text-slate-700'
            }`}
          >
            <Magnet className="w-4 h-4" />
            {lang === 'kz' ? 'Тәжірибелер' : 'Опыты'}
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {tab === 'music' && (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {PIANO_NOTES.map((n) => (
                  <button
                    key={n.label}
                    onClick={() => audioService.playPianoNote(n.semitone)}
                    className="cartoon-btn h-32 rounded-3xl text-white font-extrabold text-base flex items-end justify-center pb-3 shadow-md border-b-4 border-b-black/25 cursor-pointer"
                    style={{ backgroundColor: n.color }}
                  >
                    {n.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => audioService.playDrum('kick')}
                  className="cartoon-btn py-4 rounded-2xl bg-amber-500 border-b-4 border-b-amber-700 text-white font-extrabold cursor-pointer"
                >
                  {lang === 'kz' ? 'Үлкен дабыл' : 'Бас-барабан'}
                </button>
                <button
                  onClick={() => audioService.playDrum('snare')}
                  className="cartoon-btn py-4 rounded-2xl bg-sky-500 border-b-4 border-b-sky-700 text-white font-extrabold cursor-pointer"
                >
                  {lang === 'kz' ? 'Дабыл' : 'Барабан'}
                </button>
                <button
                  onClick={() => {
                    audioService.playMagicSparkle();
                    onRewardStar(1, 'music');
                  }}
                  className="cartoon-btn py-4 rounded-2xl bg-fuchsia-500 border-b-4 border-b-fuchsia-700 text-white font-extrabold cursor-pointer"
                >
                  {lang === 'kz' ? 'Сақтау (+1 ★)' : 'Мелодия готова (+1 ★)'}
                </button>
              </div>
            </div>
          )}

          {tab === 'draw' && (
            <div className="flex flex-col items-center gap-3">
              {/* Colors + Stamps + Symmetry */}
              <div className="flex items-center gap-2 flex-wrap justify-center">
                {['#EF4444', '#F59E0B', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899', '#0F172A'].map(
                  (col) => (
                    <button
                      key={col}
                      onClick={() => setBrushColor(col)}
                      className={`w-8 h-8 rounded-full border-2 border-white shadow cursor-pointer ${
                        brushColor === col ? 'ring-2 ring-slate-900 scale-110' : ''
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  ),
                )}
                {([
                  { id: 'brush', label: '🖌️' },
                  { id: 'star', label: '⭐' },
                  { id: 'heart', label: '❤️' },
                  { id: 'flower', label: '🌸' },
                  { id: 'butterfly', label: '🦋' },
                ] as { id: StampBrush; label: string }[]).map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setStampBrush(st.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border ${
                      stampBrush === st.id
                        ? 'bg-fuchsia-600 text-white border-fuchsia-700'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
                <button
                  onClick={() => setMirrorSymmetry((v) => !v)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer border ${
                    mirrorSymmetry
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                  {lang === 'kz' ? 'Симметрия' : 'Симметрия'}
                </button>
                <button
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {lang === 'kz' ? 'Тазарту' : 'Очистить'}
                </button>
              </div>

              {/* Coloring book templates */}
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                {([
                  { id: 'blank', ru: 'Чистый лист', kz: 'Ақ парақ' },
                  { id: 'house', ru: 'Раскраска: Домик', kz: 'Бояу: Үйшік' },
                  { id: 'dino', ru: 'Раскраска: Дино', kz: 'Бояу: Дино' },
                  { id: 'butterfly', ru: 'Раскраска: Бабочка', kz: 'Бояу: Көбелек' },
                ] as { id: ColoringTemplate; ru: string; kz: string }[]).map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => {
                      audioService.playClick();
                      setColoringTemplate(tpl.id);
                      if (tpl.id !== 'blank') {
                        setMagicCategory(tpl.id);
                      }
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer border ${
                      coloringTemplate === tpl.id
                        ? 'bg-amber-100 text-amber-950 border-amber-300'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {lang === 'kz' ? tpl.kz : tpl.ru}
                  </button>
                ))}
              </div>

              <canvas
                ref={canvasRef}
                width={560}
                height={260}
                onPointerDown={(e) => {
                  drawingRef.current = true;
                  drawAt(e, true);
                }}
                onPointerMove={(e) => drawAt(e, false)}
                onPointerUp={() => {
                  drawingRef.current = false;
                }}
                onPointerLeave={() => {
                  drawingRef.current = false;
                }}
                className="w-full max-w-[560px] rounded-2xl border-2 border-slate-200 touch-none cursor-crosshair bg-white"
              />

              <div className="w-full max-w-[560px] flex flex-col gap-2 bg-fuchsia-50 border border-fuchsia-200 rounded-2xl p-3">
                <div className="text-xs font-extrabold text-fuchsia-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-fuchsia-600" />
                  {lang === 'kz'
                    ? 'Нені салдың? Суретті 3D-әлемде тірілт!'
                    : 'Что ты нарисовал? Выбери и оживи рисунок в 3D-мире!'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MAGIC_CATEGORIES.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMagicCategory(m.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        magicCategory === m.id
                          ? 'bg-fuchsia-600 text-white'
                          : 'bg-white text-slate-700 border border-fuchsia-200'
                      }`}
                    >
                      {lang === 'kz' ? m.kz : m.ru}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleBringDrawingToLife}
                  disabled={recognizing}
                  className="inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm cursor-pointer"
                >
                  <Wand2 className="w-4 h-4" />
                  {recognizing
                    ? '...'
                    : lang === 'kz'
                      ? '3D-әлемде тірілту (+2 ★)'
                      : 'Оживить рисунок в 3D-мире (+2 ★)'}
                </button>
                {magicStatus && (
                  <div className="text-xs font-extrabold text-emerald-700 text-center">
                    {magicStatus}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'science' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 flex flex-col items-center gap-3 text-center">
                <h3 className="font-extrabold text-slate-800">
                  {lang === 'kz' ? 'Өсімдік өсіру' : 'Вырасти росток'}
                </h3>
                <div className="h-24 flex items-end justify-center">
                  <div
                    className="w-8 rounded-t-full bg-emerald-500 transition-all duration-300"
                    style={{ height: `${20 + plantStage * 14}px` }}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      audioService.playClick();
                      setPlantWater((w) => Math.min(5, w + 1));
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer"
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    {lang === 'kz' ? 'Су' : 'Вода'}
                  </button>
                  <button
                    onClick={() => {
                      audioService.playMagicSparkle();
                      setPlantSun((s) => Math.min(5, s + 1));
                      onRewardStar(1, 'science');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold cursor-pointer"
                  >
                    <Sun className="w-3.5 h-3.5" />
                    {lang === 'kz' ? 'Күн' : 'Солнце'}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-4 flex flex-col items-center justify-between gap-3 text-center">
                <h3 className="font-extrabold text-slate-800">
                  {lang === 'kz' ? 'Сиқырлы магнит' : 'Магнит и скрепки'}
                </h3>
                <div className="flex items-center gap-4 h-24">
                  <Magnet className="w-10 h-10 text-rose-600" />
                  <div
                    className={`w-6 h-6 rounded bg-slate-500 transition-transform duration-300 ${
                      magnetActive ? '-translate-x-5' : 'translate-x-4'
                    }`}
                  />
                </div>
                <button
                  onClick={() => {
                    audioService.playClick();
                    setMagnetActive((v) => !v);
                    onRewardStar(1, 'science_magnet');
                  }}
                  className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer"
                >
                  {magnetActive
                    ? lang === 'kz'
                      ? 'Өшіру'
                      : 'Отпустить'
                    : lang === 'kz'
                      ? 'Тарту!'
                      : 'Притянуть!'}
                </button>
              </div>

              <div className="rounded-2xl border border-violet-200 bg-violet-50/50 p-4 flex flex-col items-center justify-between gap-3 text-center">
                <h3 className="font-extrabold text-slate-800">
                  {lang === 'kz' ? 'Жарық және кемпірқосақ' : 'Свет и радуга'}
                </h3>
                <div className="h-24 w-full rounded-xl bg-slate-900 flex items-center justify-center overflow-hidden px-3">
                  {prismActive ? (
                    <div className="w-full h-6 rounded bg-gradient-to-r from-red-500 via-yellow-400 to-violet-500" />
                  ) : (
                    <div className="w-full h-1.5 bg-white" />
                  )}
                </div>
                <button
                  onClick={() => {
                    audioService.playMagicSparkle();
                    setPrismActive((v) => !v);
                    onRewardStar(1, 'science_prism');
                  }}
                  className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold cursor-pointer"
                >
                  {lang === 'kz' ? 'Призманы қосу' : 'Включить призму'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
