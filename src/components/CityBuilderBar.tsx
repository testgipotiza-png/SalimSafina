import React, { useState } from 'react';
import {
  Copy,
  Home,
  Palette,
  Plus,
  Redo2,
  RotateCw,
  Save,
  Trash2,
  Undo2,
} from 'lucide-react';
import { t } from '../data/localization';
import {
  BuildingType,
  CityBlueprint,
  Language,
  PlacedBuilding,
} from '../types/game';

const BUILDING_CATALOG: { type: BuildingType; ru: string; kz: string }[] = [
  { type: 'salim_house', ru: 'Дом', kz: 'Үй' },
  { type: 'castle', ru: 'Замок', kz: 'Сарай' },
  { type: 'tower', ru: 'Башня', kz: 'Мұнара' },
  { type: 'bridge', ru: 'Мост', kz: 'Көпір' },
  { type: 'road_tile', ru: 'Дорога', kz: 'Жол' },
  { type: 'lake_feature', ru: 'Озеро', kz: 'Көл' },
  { type: 'train_station', ru: 'Вокзал', kz: 'Вокзал' },
  { type: 'park', ru: 'Парк', kz: 'Саябақ' },
  { type: 'zoo', ru: 'Зоопарк', kz: 'Хайуанаттар бағы' },
  { type: 'school', ru: 'Школа', kz: 'Мектеп' },
  { type: 'playground', ru: 'Площадка', kz: 'Ойын алаңы' },
  { type: 'shop', ru: 'Магазин', kz: 'Дүкен' },
  { type: 'hospital', ru: 'Больница', kz: 'Аурухана' },
  { type: 'garage', ru: 'Гараж', kz: 'Гараж' },
  { type: 'airport', ru: 'Аэропорт', kz: 'Әуежай' },
];

const PALETTE = ['#3B82F6', '#EC4899', '#F59E0B', '#10B981', '#8B5CF6', '#EF4444'];

interface CityBuilderBarProps {
  lang: Language;
  isSafina: boolean;
  selectedBuilding: PlacedBuilding | null;
  canUndo: boolean;
  canRedo: boolean;
  blueprints: CityBlueprint[];
  onAddBuilding: (type: BuildingType, label: string, colorHex: string) => void;
  onUpdateBuilding: (id: string, patch: Partial<PlacedBuilding>) => void;
  onCloneBuilding: (b: PlacedBuilding) => void;
  onDeleteBuilding: (id: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onSaveBlueprint: () => void;
  onLoadBlueprint: (bp: CityBlueprint) => void;
  onEnterHouse?: (houseKey: 'salim_house' | 'safina_house') => void;
}

export const CityBuilderBar: React.FC<CityBuilderBarProps> = ({
  lang,
  isSafina,
  selectedBuilding,
  canUndo,
  canRedo,
  blueprints,
  onAddBuilding,
  onUpdateBuilding,
  onCloneBuilding,
  onDeleteBuilding,
  onUndo,
  onRedo,
  onSaveBlueprint,
  onLoadBlueprint,
  onEnterHouse,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [activeColor, setActiveColor] = useState(PALETTE[0]);

  const items = isSafina ? BUILDING_CATALOG.slice(0, 6) : BUILDING_CATALOG;

  return (
    <div className="w-full flex flex-col gap-2 text-slate-50">
      {selectedBuilding ? (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-400/18 border border-amber-300/40 rounded-xl px-3 py-2">
          <span className="text-sm font-bold text-amber-100 truncate max-w-[200px]">
            {selectedBuilding.label}
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {PALETTE.map((hex) => (
              <button
                key={hex}
                onClick={() => onUpdateBuilding(selectedBuilding.id, { colorHex: hex })}
                className="w-7 h-7 rounded-full border-2 border-white shadow-sm cursor-pointer transition-transform hover:scale-110"
                style={{ backgroundColor: hex }}
                aria-label={`Color ${hex}`}
              />
            ))}
            {(selectedBuilding.buildingType === 'salim_house' ||
              selectedBuilding.buildingType === 'safina_house') &&
              onEnterHouse && (
                <button
                  onClick={() =>
                    onEnterHouse(
                      selectedBuilding.buildingType === 'safina_house'
                        ? 'safina_house'
                        : 'salim_house',
                    )
                  }
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5 live-icon" />
                  {t(lang, 'enterHouseBtn')}
                </button>
              )}
            <button
              onClick={() =>
                onUpdateBuilding(selectedBuilding.id, {
                  rotationY: selectedBuilding.rotationY + Math.PI / 4,
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/12 border border-white/20 text-xs font-bold text-slate-100 hover:bg-white/20 whitespace-nowrap cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5 live-icon" />
              {lang === 'kz' ? 'Бұру' : 'Повернуть'}
            </button>
            <button
              onClick={() => onCloneBuilding(selectedBuilding)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/12 border border-white/20 text-xs font-bold text-slate-100 hover:bg-white/20 whitespace-nowrap cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 live-icon" />
              {lang === 'kz' ? 'Көшіру' : 'Копия'}
            </button>
            <button
              onClick={() =>
                onUpdateBuilding(selectedBuilding.id, {
                  scale: selectedBuilding.scale > 1.3 ? 1 : Number((selectedBuilding.scale + 0.2).toFixed(1)),
                })
              }
              className="px-2.5 py-1.5 rounded-lg bg-white/12 border border-white/20 text-xs font-bold text-slate-100 hover:bg-white/20 whitespace-nowrap cursor-pointer"
            >
              {lang === 'kz' ? 'Өлшем' : 'Размер'}
            </button>
            {confirmDeleteId === selectedBuilding.id ? (
              <button
                onClick={() => {
                  onDeleteBuilding(selectedBuilding.id);
                  setConfirmDeleteId(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                {lang === 'kz' ? 'Растау: Өшіру' : 'Точно удалить?'}
              </button>
            ) : (
              <button
                onClick={() => setConfirmDeleteId(selectedBuilding.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-rose-200 border border-rose-400/35 text-xs font-bold hover:bg-rose-500/35 whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 live-icon" />
                {lang === 'kz' ? 'Өшіру' : 'Удалить'}
              </button>
            )}
          </div>
        </div>
      ) : null}

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <div className="flex items-center gap-1 shrink-0 pr-2 border-r border-white/18">
          <Palette className="w-4 h-4 text-amber-300 mr-1 live-icon" />
          {PALETTE.map((hex) => (
            <button
              key={hex}
              onClick={() => setActiveColor(hex)}
              className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                activeColor === hex ? 'ring-2 ring-amber-300 scale-110' : ''
              }`}
              style={{ backgroundColor: hex }}
              aria-label={`Select color ${hex}`}
            />
          ))}
        </div>

        {items.map((item) => (
          <button
            key={item.type}
            onClick={() =>
              onAddBuilding(
                item.type,
                lang === 'kz' ? item.kz : item.ru,
                activeColor,
              )
            }
            className={`inline-flex items-center gap-1.5 rounded-xl bg-sky-400/20 hover:bg-sky-400/35 text-sky-100 border border-sky-300/35 font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isSafina ? 'px-4 py-3 text-base' : 'px-3 py-2 text-xs'
            }`}
          >
            <Plus className="w-4 h-4 text-sky-300 live-icon" />
            {lang === 'kz' ? item.kz : item.ru}
          </button>
        ))}

        {canUndo && (
          <button
            onClick={onUndo}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/12 hover:bg-white/22 text-slate-100 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Undo2 className="w-4 h-4 live-icon" />
            {lang === 'kz' ? 'Қайтару' : 'Назад'}
          </button>
        )}
        {canRedo && (
          <button
            onClick={onRedo}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/12 hover:bg-white/22 text-slate-100 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Redo2 className="w-4 h-4 live-icon" />
          </button>
        )}
        {!isSafina && (
          <button
            onClick={onSaveBlueprint}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 live-icon" />
            {lang === 'kz' ? 'Сызба' : 'Чертёж'}
          </button>
        )}
        {blueprints.slice(-2).map((bp) => (
          <button
            key={bp.id}
            onClick={() => onLoadBlueprint(bp)}
            className="px-2.5 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/35 text-amber-100 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            {bp.name}
          </button>
        ))}
      </div>
    </div>
  );
};
