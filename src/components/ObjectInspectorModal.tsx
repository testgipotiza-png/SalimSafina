import React from 'react';
import {
  Box,
  Footprints,
  Hand,
  Move,
  PawPrint,
  Sparkles,
  Trash2,
  Truck,
  User,
  Volume2,
  X,
} from 'lucide-react';
import { t } from '../data/localization';
import { InspectableCategory, InspectableItem, Language } from '../types/game';

interface ObjectInspectorModalProps {
  item: InspectableItem | null;
  lang: Language;
  isCarried: boolean;
  onSpeak: (text: string) => void;
  onPickUp: (itemId: string) => void;
  onDropCarried: () => void;
  onStartMove: (item: InspectableItem) => void;
  onRemove: (itemId: string) => void;
  onClose: () => void;
}

function getCategoryMeta(category: InspectableCategory, lang: Language) {
  switch (category) {
    case 'character':
      return {
        label: t(lang, 'categoryCharacter'),
        Icon: User,
        accentClass: 'bg-sky-500/25 text-sky-200 border-sky-400/40',
        iconColor: 'text-sky-300',
      };
    case 'dinosaur':
      return {
        label: t(lang, 'categoryDinosaur'),
        Icon: Footprints,
        accentClass: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
        iconColor: 'text-emerald-300',
      };
    case 'animal':
      return {
        label: t(lang, 'categoryAnimal'),
        Icon: PawPrint,
        accentClass: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
        iconColor: 'text-amber-300',
      };
    case 'block':
      return {
        label: t(lang, 'categoryBlock'),
        Icon: Box,
        accentClass: 'bg-blue-500/25 text-blue-200 border-blue-400/40',
        iconColor: 'text-blue-300',
      };
    case 'vehicle':
      return {
        label: t(lang, 'categoryVehicle'),
        Icon: Truck,
        accentClass: 'bg-orange-500/25 text-orange-200 border-orange-400/40',
        iconColor: 'text-orange-300',
      };
    default:
      return {
        label: t(lang, 'categoryProp'),
        Icon: Sparkles,
        accentClass: 'bg-fuchsia-500/25 text-fuchsia-200 border-fuchsia-400/40',
        iconColor: 'text-fuchsia-300',
      };
  }
}

export const ObjectInspectorModal: React.FC<ObjectInspectorModalProps> = ({
  item,
  lang,
  isCarried,
  onSpeak,
  onPickUp,
  onDropCarried,
  onStartMove,
  onRemove,
  onClose,
}) => {
  if (!item) return null;

  const meta = getCategoryMeta(item.category, lang);
  const CategoryIcon = meta.Icon;
  const title = lang === 'kz' ? item.nameKz : item.nameRu;
  const desc = lang === 'kz' ? item.descKz : item.descRu;
  const status = lang === 'kz' ? item.statusKz : item.statusRu;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-slate-950/35 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full max-w-md rounded-3xl p-4 sm:p-5 text-slate-50"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-12 w-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <CategoryIcon className={`w-6 h-6 live-icon ${meta.iconColor}`} />
            </div>
            <div className="min-w-0">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold ${meta.accentClass}`}
              >
                {meta.label}
              </span>
              <h2 className="mt-1 text-lg sm:text-xl font-black text-white truncate">{title}</h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onSpeak(`${title}. ${desc}`)}
              className="h-11 w-11 rounded-2xl bg-sky-500/85 hover:bg-sky-500 text-white flex items-center justify-center cursor-pointer"
              aria-label={t(lang, 'inspectorVoiceBtn')}
              title={t(lang, 'inspectorVoiceBtn')}
            >
              <Volume2 className="w-5 h-5 live-icon" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-11 w-11 rounded-2xl bg-white/10 hover:bg-white/20 text-slate-100 flex items-center justify-center cursor-pointer"
              aria-label={t(lang, 'close')}
            >
              <X className="w-5 h-5 live-icon" />
            </button>
          </div>
        </div>

        <p className="mt-3 text-sm text-slate-200 leading-relaxed font-semibold">{desc}</p>

        <div className="mt-3 rounded-2xl bg-white/10 border border-white/15 px-3 py-2 text-xs font-bold text-amber-200">
          {status}
        </div>

        {item.stats.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {item.stats.map((st, idx) => (
              <div
                key={`${st.labelRu}-${idx}`}
                className="rounded-2xl bg-white/8 border border-white/12 px-3 py-2"
              >
                <div className="text-[11px] font-bold text-slate-300">
                  {lang === 'kz' ? st.labelKz : st.labelRu}
                </div>
                <div className="text-sm font-black text-white mt-0.5 truncate">{st.value}</div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {item.canPickUp && (
            <button
              type="button"
              onClick={() => {
                if (isCarried) onDropCarried();
                else onPickUp(item.id);
              }}
              className="min-h-[44px] flex-1 px-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Hand className="w-4 h-4 live-icon" />
              <span>{isCarried ? t(lang, 'dropHereBtn') : t(lang, 'pickUpBtn')}</span>
            </button>
          )}

          {item.canMove && (
            <button
              type="button"
              onClick={() => onStartMove(item)}
              className="min-h-[44px] flex-1 px-3.5 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Move className="w-4 h-4 live-icon" />
              <span>{t(lang, 'moveObjBtn')}</span>
            </button>
          )}

          {item.canRemove && (
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              className="min-h-[44px] px-3.5 rounded-2xl bg-rose-500/90 hover:bg-rose-500 text-white font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-4 h-4 live-icon" />
              <span>{t(lang, 'removeObjBtn')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
