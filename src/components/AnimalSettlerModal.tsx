import React, { useState } from 'react';
import { Heart, MessageCircle, Plus, Sparkles, X } from 'lucide-react';
import { SETTLEABLE_ANIMALS } from '../data/blockWorldCatalog';
import { Language, SettledAnimal, SettledAnimalKind, WorldId } from '../types/game';

interface AnimalSettlerModalProps {
  isOpen: boolean;
  lang: Language;
  activeWorldId: WorldId;
  settledAnimalsInWorld: SettledAnimal[];
  onClose: () => void;
  onSpawnAnimal: (kind: SettledAnimalKind, customName: string) => void;
  onCareAnimal: (animal: SettledAnimal) => void;
  onSpeakToAnimal: (animal: SettledAnimal, hint: string) => void;
  onRemoveAnimal: (id: string) => void;
}

export const AnimalSettlerModal: React.FC<AnimalSettlerModalProps> = ({
  isOpen,
  lang,
  settledAnimalsInWorld,
  onClose,
  onSpawnAnimal,
  onCareAnimal,
  onSpeakToAnimal,
  onRemoveAnimal,
}) => {
  const [selectedKind, setSelectedKind] = useState<SettledAnimalKind>('puppy');
  const [customName, setCustomName] = useState('');

  if (!isOpen) return null;

  const selectedMeta = SETTLEABLE_ANIMALS.find((a) => a.kind === selectedKind) ?? SETTLEABLE_ANIMALS[0];

  const handleSpawn = () => {
    const fallbackName = lang === 'kz' ? selectedMeta.kz : selectedMeta.ru;
    onSpawnAnimal(selectedKind, customName.trim() || fallbackName);
    setCustomName('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/32 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-[#FFFDF8]/92 rounded-3xl shadow-2xl border-2 border-emerald-200/90 p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {lang === 'kz' ? 'Әлемге достарды қоныстандыру' : 'Заселить животных и друзей в мир'}
            </h2>
            <p className="text-sm text-slate-600">
              {lang === 'kz'
                ? 'Таңдаған досың сенің жаныңда қыдырып, құрылысқа кеңес береді.'
                : 'Выбранный друг появится рядом с тобой, будет гулять по миру и подсказывать идеи.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
            aria-label={lang === 'kz' ? 'Жабу' : 'Закрыть'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Choose animal species */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {SETTLEABLE_ANIMALS.map((animal) => {
            const active = selectedKind === animal.kind;
            return (
              <button
                key={animal.kind}
                onClick={() => setSelectedKind(animal.kind)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-1 ${
                  active
                    ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full border border-black/15"
                  style={{ backgroundColor: animal.colorHex }}
                />
                <span className="text-sm font-extrabold text-slate-900">
                  {lang === 'kz' ? animal.kz : animal.ru}
                </span>
              </button>
            );
          })}
        </div>

        {/* Name & Spawn */}
        <div className="flex flex-col sm:flex-row gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-3">
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder={
              lang === 'kz'
                ? `Аты (мысалы: ${selectedMeta.kz})`
                : `Имя питомца (например: ${selectedMeta.ru})`
            }
            className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          <button
            onClick={handleSpawn}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {lang === 'kz' ? 'Әлемге қосу' : 'Заселить в мир'}
          </button>
        </div>

        {/* Living animals currently in this world */}
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-extrabold text-slate-700">
            {lang === 'kz'
              ? `Осы әлемдегі достар (${settledAnimalsInWorld.length})`
              : `Друзья в этом мире (${settledAnimalsInWorld.length})`}
          </h3>
          {settledAnimalsInWorld.length === 0 ? (
            <p className="text-sm text-slate-500 py-3">
              {lang === 'kz'
                ? 'Әзірше достар жоқ — жоғарыдан біреуін қоныстандыр!'
                : 'Пока никого нет — выбери питомца выше и нажми «Заселить в мир»!'}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {settledAnimalsInWorld.map((animal) => {
                const meta = SETTLEABLE_ANIMALS.find((m) => m.kind === animal.kind) ?? SETTLEABLE_ANIMALS[0];
                const hint = lang === 'kz' ? meta.hintKz : meta.hintRu;
                return (
                  <div
                    key={animal.id}
                    className="p-3 rounded-2xl border border-slate-200 bg-white flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                        <span className="font-extrabold text-slate-900">{animal.name}</span>
                        <span className="text-xs text-slate-500">
                          · {lang === 'kz' ? meta.kz : meta.ru}
                        </span>
                      </div>
                      <button
                        onClick={() => onRemoveAnimal(animal.id)}
                        className="text-xs text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        {lang === 'kz' ? 'Шығару' : 'Убрать'}
                      </button>
                    </div>
                    <p className="text-xs text-slate-600">{hint}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => onCareAnimal(animal)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        {lang === 'kz' ? meta.treatKz : meta.treatRu}
                      </button>
                      <button
                        onClick={() => onSpeakToAnimal(animal, hint)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {lang === 'kz' ? 'Сөйлесу' : 'Поговорить'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
