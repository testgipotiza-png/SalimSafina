import React from 'react';
import { Backpack, Compass, Droplets, Flame, Hammer, Lock, Wind } from 'lucide-react';
import { BACKPACK_TOOLS } from '../data/blockWorldCatalog';
import { BackpackToolId, Language } from '../types/game';

interface BackpackDockProps {
  lang: Language;
  isSafina: boolean;
  unlockedTools: BackpackToolId[];
  equippedToolId: BackpackToolId | null;
  stars: number;
  onSelectTool: (toolId: BackpackToolId) => void;
  onActivateToolPower: (toolId: BackpackToolId) => void;
}

function getToolIcon(id: BackpackToolId) {
  switch (id) {
    case 'magic_lantern':
      return Flame;
    case 'jet_wings':
      return Wind;
    case 'golden_trowel':
      return Hammer;
    case 'lumi_watering_can':
      return Droplets;
    case 'explorer_key_compass':
      return Compass;
  }
}

export const BackpackDock: React.FC<BackpackDockProps> = ({
  lang,
  isSafina,
  unlockedTools,
  equippedToolId,
  stars,
  onSelectTool,
  onActivateToolPower,
}) => {
  return (
    <div className="glass-panel pointer-events-auto inline-flex items-center gap-1.5 rounded-2xl px-2.5 py-1.5">
      <div className="flex items-center gap-1.5 pr-2 border-r border-white/18 text-slate-100">
        <Backpack className="w-4 h-4 text-amber-300 live-icon" />
        {!isSafina && (
          <span className="text-[11px] font-bold whitespace-nowrap text-slate-100">
            {lang === 'kz' ? 'Рюкзак' : 'Рюкзак'}
          </span>
        )}
      </div>
      {BACKPACK_TOOLS.map((tool) => {
        const Icon = getToolIcon(tool.id);
        const isUnlocked = unlockedTools.includes(tool.id) || stars >= tool.unlockStars;
        const isEquipped = equippedToolId === tool.id;
        return (
          <button
            key={tool.id}
            onClick={() => {
              if (!isUnlocked) return;
              if (isEquipped) {
                onActivateToolPower(tool.id);
              } else {
                onSelectTool(tool.id);
              }
            }}
            title={`${lang === 'kz' ? tool.kz : tool.ru} — ${lang === 'kz' ? tool.descKz : tool.descRu}`}
            className={`relative min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-bold transition-transform cursor-pointer whitespace-nowrap ${
              !isUnlocked
                ? 'bg-white/5 text-slate-400 border border-white/10 cursor-not-allowed'
                : isEquipped
                  ? 'bg-amber-400 text-slate-950 shadow-md scale-105'
                  : 'bg-white/12 hover:bg-white/20 text-slate-50 border border-white/18'
            }`}
          >
            <Icon
              className="w-4 h-4 shrink-0 live-icon"
              style={{ color: !isUnlocked ? '#94a3b8' : isEquipped ? '#0f172a' : tool.accentHex }}
            />
            {!isSafina && (
              <span className="hidden md:inline max-w-[110px] truncate">
                {lang === 'kz' ? tool.kz : tool.ru}
              </span>
            )}
            {!isUnlocked && <Lock className="w-3 h-3 text-slate-400 shrink-0" />}
          </button>
        );
      })}
    </div>
  );
};
