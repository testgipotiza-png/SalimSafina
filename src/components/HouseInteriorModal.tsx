import React from 'react';
import { Home, Image, PawPrint, Sparkles, X } from 'lucide-react';
import {
  HOUSE_FURNITURE_CATALOG,
  HOUSE_INTERIOR_THEMES,
} from '../data/gardenAndFishing';
import { t } from '../data/localization';
import { audioService } from '../services/audioService';
import {
  HouseInteriorConfig,
  HouseInteriorFurnitureId,
  HouseInteriorThemeId,
  Language,
  MagicBookEntry,
} from '../types/game';

interface HouseInteriorModalProps {
  open: boolean;
  lang: Language;
  houseKey: 'salim_house' | 'safina_house';
  heroName: string;
  config: HouseInteriorConfig;
  magicBook: MagicBookEntry[];
  onChangeConfig: (next: HouseInteriorConfig) => void;
  onClose: () => void;
}

const RUG_COLORS = ['#38BDF8', '#F472B6', '#FACC15', '#34D399', '#A78BFA', '#FB923C'];
const BED_COLORS = ['#2563EB', '#EC4899', '#10B981', '#F59E0B', '#7C3AED', '#EF4444'];

export const HouseInteriorModal: React.FC<HouseInteriorModalProps> = ({
  open,
  lang,
  houseKey,
  heroName,
  config,
  magicBook,
  onChangeConfig,
  onClose,
}) => {
  if (!open) return null;

  const activeTheme =
    HOUSE_INTERIOR_THEMES.find((th) => th.id === config.wallTheme) ?? HOUSE_INTERIOR_THEMES[0];
  const hungEntry = magicBook.find((m) => m.id === config.hungPhotoId) ?? null;
  const pictureEntries = magicBook.filter((m) => m.dataUrl).slice(0, 6);

  const patch = (partial: Partial<HouseInteriorConfig>) => {
    audioService.playClick();
    onChangeConfig({
      ...config,
      ...partial,
      updatedAt: Date.now(),
    });
  };

  const toggleFurniture = (fid: HouseInteriorFurnitureId) => {
    const exists = config.furniture.includes(fid);
    const next = exists
      ? config.furniture.filter((x) => x !== fid)
      : [...config.furniture, fid];
    patch({ furniture: next });
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="w-full max-w-4xl rounded-3xl bg-[#FFFDF8]/92 border-4 border-amber-200/90 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-amber-500 text-white">
          <div className="flex items-center gap-2.5">
            <Home className="w-5 h-5" />
            <h2 className="text-lg font-black">
              {t(lang, 'houseInteriorTitle')}: {heroName}
            </h2>
          </div>
          <button
            onClick={() => {
              audioService.playClick();
              onClose();
            }}
            className="min-h-[44px] min-w-[44px] rounded-full bg-amber-600 hover:bg-amber-700 flex items-center justify-center text-white cursor-pointer"
            aria-label={t(lang, 'close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Illustrated Interactive Room Preview */}
          <div
            className="rounded-3xl border-4 overflow-hidden flex flex-col justify-between min-h-[280px] relative shadow-inner"
            style={{
              backgroundColor: activeTheme.wallBg,
              borderColor: activeTheme.trimBg,
            }}
          >
            {/* Ceiling trim + Window + Wall Photo Frame */}
            <div className="p-4 flex items-start justify-between gap-3">
              <div className="w-24 h-20 rounded-2xl bg-sky-200 border-4 border-white shadow flex items-center justify-center text-2xl">
                ☀️
              </div>

              {/* Hung MagicBook Painting */}
              <div className="w-32 h-24 rounded-2xl bg-white border-4 border-amber-400 shadow-md flex flex-col items-center justify-center overflow-hidden p-1">
                {hungEntry?.dataUrl ? (
                  <img
                    src={hungEntry.dataUrl}
                    alt={hungEntry.title}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <div className="text-center px-1">
                    <Sparkles className="w-5 h-5 text-amber-500 mx-auto" />
                    <span className="text-[10px] font-bold text-slate-600 line-clamp-2">
                      {hungEntry?.title ?? 'Salim & Safina'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Middle props row */}
            <div className="px-5 flex items-end justify-between gap-2 pb-2">
              {/* Cute Bed */}
              <div className="w-28 rounded-2xl p-2 bg-white border-2 border-slate-300 shadow">
                <div
                  className="h-7 rounded-xl border border-black/10"
                  style={{ backgroundColor: config.bedColorHex }}
                />
                <div className="mt-1 h-2.5 w-10 rounded-full bg-amber-100 border border-amber-300" />
              </div>

              {/* Hero & Pet inside */}
              <div className="flex items-end gap-2 text-4xl select-none">
                <span>{houseKey === 'safina_house' ? '👧🏽✨' : '👦🏽🔨'}</span>
                {config.petInside && (
                  <span>{houseKey === 'safina_house' ? '🦄' : '🦕'}</span>
                )}
              </div>

              {/* Active furniture icons */}
              <div className="flex flex-wrap gap-1.5 justify-end max-w-[140px]">
                {config.furniture.map((fid) => {
                  const meta = HOUSE_FURNITURE_CATALOG.find((f) => f.id === fid);
                  if (!meta) return null;
                  return (
                    <span
                      key={fid}
                      className="w-10 h-10 rounded-xl bg-white/95 border border-amber-300 shadow flex items-center justify-center text-xl"
                      title={lang === 'kz' ? meta.kz : meta.ru}
                    >
                      {meta.emoji}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Warm wooden floor + Rug */}
            <div
              className="h-14 w-full flex items-center justify-center border-t-4 border-black/10"
              style={{ backgroundColor: activeTheme.floorBg }}
            >
              <div
                className="w-48 h-7 rounded-full border-2 border-white/70 shadow"
                style={{ backgroundColor: config.rugColorHex }}
              />
            </div>
          </div>

          {/* Room Controls */}
          <div className="flex flex-col gap-3">
            <div>
              <div className="text-xs font-black text-slate-700 mb-1.5">
                {t(lang, 'wallThemeLabel')}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {HOUSE_INTERIOR_THEMES.map((th) => (
                  <button
                    key={th.id}
                    onClick={() => patch({ wallTheme: th.id as HouseInteriorThemeId })}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border-2 text-xs font-extrabold flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                      config.wallTheme === th.id
                        ? 'border-amber-500 bg-amber-50 text-amber-950'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: th.trimBg }}
                    />
                    <span className="truncate">{lang === 'kz' ? th.kz : th.ru}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs font-black text-slate-700 mb-1.5">
                  {t(lang, 'rugColorLabel')}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {RUG_COLORS.map((hex) => (
                    <button
                      key={hex}
                      onClick={() => patch({ rugColorHex: hex })}
                      className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                        config.rugColorHex === hex ? 'border-slate-900 scale-110' : 'border-white shadow'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Rug ${hex}`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-black text-slate-700 mb-1.5">
                  {t(lang, 'bedColorLabel')}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BED_COLORS.map((hex) => (
                    <button
                      key={hex}
                      onClick={() => patch({ bedColorHex: hex })}
                      className={`w-8 h-8 rounded-full border-2 cursor-pointer ${
                        config.bedColorHex === hex ? 'border-slate-900 scale-110' : 'border-white shadow'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Bed ${hex}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-black text-slate-700 mb-1.5">
                {t(lang, 'furnitureLabel')}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {HOUSE_FURNITURE_CATALOG.map((item) => {
                  const active = config.furniture.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      onClick={() => toggleFurniture(item.id)}
                      className={`min-h-[44px] px-3 py-1.5 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <span>{item.emoji}</span>
                      <span>{lang === 'kz' ? item.kz : item.ru}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                onClick={() => patch({ petInside: !config.petInside })}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  config.petInside
                    ? 'bg-amber-100 border-amber-400 text-amber-950'
                    : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <PawPrint className="w-4 h-4" />
                {t(lang, 'petInsideLabel')}: {config.petInside ? '✓' : '—'}
              </button>

              {pictureEntries.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  <Image className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="text-[11px] font-bold text-slate-600 whitespace-nowrap">
                    {t(lang, 'photoFrameLabel')}:
                  </span>
                  {pictureEntries.map((entry) => (
                    <button
                      key={entry.id}
                      onClick={() => patch({ hungPhotoId: entry.id })}
                      className={`w-10 h-10 rounded-lg border-2 overflow-hidden shrink-0 cursor-pointer ${
                        config.hungPhotoId === entry.id ? 'border-amber-500' : 'border-slate-200'
                      }`}
                      title={entry.title}
                    >
                      <img src={entry.dataUrl} alt={entry.title} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
