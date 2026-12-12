import React, { useState } from 'react';
import {
  Award,
  Bug,
  CheckCircle2,
  Droplets,
  HeartPulse,
  Moon,
  Search,
  Sparkles,
  Stethoscope,
  Thermometer,
  Utensils,
  X,
} from 'lucide-react';
import { INSECT_SPECIES } from '../data/campaignAndCharacters';
import { t } from '../data/localization';
import { audioService } from '../services/audioService';
import { Language } from '../types/game';

interface VetAndInsectsModalProps {
  lang: Language;
  isSafina: boolean;
  initialTab: 'vet' | 'insects';
  vetHealedIds: string[];
  observedInsectIds: string[];
  onMarkVetHealed: (petId: string) => void;
  onMarkInsectObserved: (speciesId: string) => void;
  onRewardStar: (count: number, reason: string) => void;
  onCompleteStepHint?: (actionKey: 'care_pet' | 'interact_entity') => void;
  onClose: () => void;
}

const VET_PETS = [
  { id: 'cat', ru: 'Котёнок Мурка', kz: 'Мурка мысық', color: '#FB923C' },
  { id: 'puppy', ru: 'Щенок Дружок', kz: 'Дос күшік', color: '#D97706' },
  { id: 'rabbit', ru: 'Кролик Пушок', kz: 'Ақ қоян', color: '#F472B6' },
  { id: 'hamster', ru: 'Хомячок Хома', kz: 'Аламан Хома', color: '#FACC15' },
];

const CORE_SIX_STEP_IDS = ['inspect', 'stethoscope', 'temp', 'water', 'feed', 'bandage'];

const FIREFLY_SPOTS = [
  { id: 'ff1', x: 18, y: 26, ru: 'Колокольчик', kz: 'Қоңыраугүл' },
  { id: 'ff2', x: 48, y: 20, ru: 'Ромашка', kz: 'Түймедақ' },
  { id: 'ff3', x: 78, y: 32, ru: 'Клевер', kz: 'Беде' },
  { id: 'ff4', x: 30, y: 66, ru: 'Тюльпан', kz: 'Қызғалдақ' },
  { id: 'ff5', x: 68, y: 68, ru: 'Одуванчик', kz: 'Бақбақ' },
];

export const VetAndInsectsModal: React.FC<VetAndInsectsModalProps> = ({
  lang,
  isSafina,
  initialTab,
  vetHealedIds,
  observedInsectIds,
  onMarkVetHealed,
  onMarkInsectObserved,
  onRewardStar,
  onCompleteStepHint,
  onClose,
}) => {
  const [tab, setTab] = useState<'vet' | 'insects'>(initialTab);
  const [selectedPet, setSelectedPet] = useState(VET_PETS[0]);
  const [petHappiness, setPetHappiness] = useState(60);
  const [completedCare, setCompletedCare] = useState<string[]>([]);
  const [vetMessage, setVetMessage] = useState<string | null>(null);

  // Insects state
  const [magnifySpeciesId, setMagnifySpeciesId] = useState(INSECT_SPECIES[0].id);
  const [metamorphosisStage, setMetamorphosisStage] = useState<0 | 1 | 2>(0);
  const [litFireflies, setLitFireflies] = useState<string[]>([]);

  const careActions = [
    { id: 'inspect', step: 1, ru: '1. Осмотреть', kz: '1. Қарау', icon: Search },
    { id: 'stethoscope', step: 2, ru: '2. Стетоскоп', kz: '2. Стетоскоп', icon: Stethoscope },
    { id: 'temp', step: 3, ru: '3. Температура', kz: '3. Қызу өлшеу', icon: Thermometer },
    { id: 'water', step: 4, ru: '4. Водичка', kz: '4. Су беру', icon: Droplets },
    { id: 'feed', step: 5, ru: '5. Вкусняшка', kz: '5. Тамақ беру', icon: Utensils },
    { id: 'bandage', step: 6, ru: '6. Повязка', kz: '6. Таңғыш', icon: HeartPulse },
    { id: 'bath', step: 7, ru: 'Искупать', kz: 'Шомылдыру', icon: Sparkles },
    { id: 'sleep', step: 8, ru: 'Отдых', kz: 'Тынығу', icon: Moon },
  ];

  const coreDoneCount = CORE_SIX_STEP_IDS.filter((id) => completedCare.includes(id)).length;
  const isPetAlreadyHealed = vetHealedIds.includes(selectedPet.id);

  const handleCareAction = (act: (typeof careActions)[number]) => {
    audioService.playAnimalSound(selectedPet.id === 'puppy' ? 'puppy' : 'cat');
    const nextCare = completedCare.includes(act.id) ? completedCare : [...completedCare, act.id];
    setCompletedCare(nextCare);
    setPetHappiness((h) => Math.min(100, h + 12));
    const msg =
      lang === 'kz'
        ? `${selectedPet.kz} қуанып тұр! (${act.kz})`
        : `${selectedPet.ru} улыбается! (${act.ru})`;
    setVetMessage(msg);
    audioService.speak(msg, lang);

    const nextCoreCount = CORE_SIX_STEP_IDS.filter((id) => nextCare.includes(id)).length;
    if (nextCoreCount >= 3) {
      onCompleteStepHint?.('care_pet');
    }
    if (nextCoreCount === 6 && !isPetAlreadyHealed) {
      audioService.playStarReward();
      onMarkVetHealed(selectedPet.id);
      onRewardStar(3, 'vet_healed');
    } else {
      onRewardStar(1, 'animals');
    }
  };

  const activeInsect = INSECT_SPECIES.find((i) => i.id === magnifySpeciesId) ?? INSECT_SPECIES[0];

  const handleLightFirefly = (spotId: string) => {
    if (litFireflies.includes(spotId)) return;
    audioService.playMagicSparkle();
    const next = [...litFireflies, spotId];
    setLitFireflies(next);
    if (next.length === FIREFLY_SPOTS.length) {
      audioService.playStarReward();
      onRewardStar(2, 'firefly_glow');
      onCompleteStepHint?.('interact_entity');
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="w-full max-w-4xl rounded-3xl bg-[#FFFDF8]/95 shadow-2xl border-2 border-teal-200/90 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-teal-50 border-b border-teal-100">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {tab === 'vet'
                ? lang === 'kz'
                  ? 'Дәрігер Боняның ветклиникасы'
                  : 'Ветеринарная клиника доктора Бони'
                : lang === 'kz'
                  ? 'Жәндіктер мен табиғат әлемі'
                  : 'Мир насекомых и живой природы'}
            </h2>
            <p className="text-xs font-bold text-teal-700">
              {tab === 'vet'
                ? `${t(lang, 'vetHealedCountLabel')}: ${vetHealedIds.length} / ${VET_PETS.length}`
                : `${t(lang, 'insectObservationTitle')}: ${observedInsectIds.length} / ${INSECT_SPECIES.length}`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-2 px-6 pt-4">
          <button
            onClick={() => setTab('vet')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
              tab === 'vet' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            {lang === 'kz' ? 'Ветклиника' : 'Ветклиника'}
          </button>
          <button
            onClick={() => setTab('insects')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
              tab === 'insects' ? 'bg-lime-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Bug className="w-4 h-4" />
            {lang === 'kz' ? 'Жәндіктер бағы' : 'Сад насекомых'}
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex flex-col gap-5">
          {tab === 'vet' ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {VET_PETS.map((p) => {
                  const healed = vetHealedIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      onClick={() => {
                        audioService.playAnimalSound(p.id);
                        setSelectedPet(p);
                        setCompletedCare([]);
                        setPetHappiness(healed ? 100 : 60);
                        setVetMessage(null);
                      }}
                      className={`relative p-3 rounded-2xl border-2 text-center cursor-pointer transition-all ${
                        selectedPet.id === p.id
                          ? 'border-teal-500 bg-teal-50 font-extrabold shadow'
                          : 'border-slate-200 bg-white font-bold hover:border-teal-200'
                      }`}
                    >
                      {healed && (
                        <Award className="w-4 h-4 text-emerald-600 absolute top-2 right-2" />
                      )}
                      <div
                        className="w-10 h-10 rounded-full mx-auto mb-1.5"
                        style={{ backgroundColor: p.color }}
                      />
                      <div className={isSafina ? 'text-base' : 'text-sm'}>
                        {lang === 'kz' ? p.kz : p.ru}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900">
                      {lang === 'kz' ? selectedPet.kz : selectedPet.ru}
                    </span>
                    <span className="text-xs font-extrabold px-2 py-0.5 rounded-lg bg-teal-100 text-teal-900">
                      {t(lang, 'vetSixStepTitle')}: {coreDoneCount}/6
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 font-semibold mt-0.5">
                    {vetMessage ??
                      (lang === 'kz'
                        ? 'Ойыншық жануарды 6 қадаммен емде!'
                        : 'Пройди 6 добрых шагов лечения для диплома!')}
                  </div>
                </div>
                <div className="w-full sm:w-40">
                  <div className="text-xs font-extrabold text-teal-700 text-right mb-1">
                    {lang === 'kz' ? 'Қуаныш' : 'Здоровье'}: {petHappiness}%
                  </div>
                  <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-teal-500 transition-all duration-300"
                      style={{ width: `${petHappiness}%` }}
                    />
                  </div>
                </div>
              </div>

              {(coreDoneCount === 6 || isPetAlreadyHealed) && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-300 px-4 py-3 flex items-center gap-2 text-sm font-extrabold text-emerald-900">
                  <Award className="w-5 h-5 text-emerald-600 shrink-0" />
                  {lang === 'kz'
                    ? `${selectedPet.kz} толық сауығып кетті! Жарайсың!`
                    : `${selectedPet.ru} полностью здоров и счастлив! Диплом доброго доктора!`}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {careActions.map((act) => {
                  const Icon = act.icon;
                  const done = completedCare.includes(act.id);
                  return (
                    <button
                      key={act.id}
                      onClick={() => handleCareAction(act)}
                      className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 text-center cursor-pointer transition-all ${
                        isSafina ? 'p-4 text-sm font-extrabold' : 'p-3 text-xs font-bold'
                      } ${
                        done
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-teal-300'
                      }`}
                    >
                      <Icon className="w-6 h-6 text-teal-600" />
                      <span>{lang === 'kz' ? act.kz : act.ru}</span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-2.5">
                  {INSECT_SPECIES.map((ins) => {
                    const observed = observedInsectIds.includes(ins.id);
                    return (
                      <button
                        key={ins.id}
                        onClick={() => {
                          audioService.playClick();
                          setMagnifySpeciesId(ins.id);
                          onMarkInsectObserved(ins.id);
                          audioService.speakBilingual(ins.ru, ins.kz, lang);
                        }}
                        className={`p-3 rounded-2xl border text-left cursor-pointer flex items-center justify-between gap-2 ${
                          magnifySpeciesId === ins.id
                            ? 'bg-lime-50 border-lime-500 font-extrabold shadow-sm'
                            : 'bg-white border-slate-200 font-bold'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-4 h-4 rounded-full shrink-0"
                            style={{ backgroundColor: ins.colorHex }}
                          />
                          <span className="text-sm truncate">{lang === 'kz' ? ins.kz : ins.ru}</span>
                        </div>
                        {observed && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Firefly Glow Mini-Game */}
                <div className="rounded-2xl border-2 border-indigo-200 bg-slate-900 p-4 flex flex-col gap-2.5 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-amber-300">
                      ✨ {t(lang, 'fireflyGlowTitle')} ({litFireflies.length}/{FIREFLY_SPOTS.length})
                    </span>
                    {litFireflies.length === FIREFLY_SPOTS.length && (
                      <button
                        onClick={() => setLitFireflies([])}
                        className="text-[11px] font-bold text-sky-300 underline cursor-pointer"
                      >
                        {t(lang, 'restartStage')}
                      </button>
                    )}
                  </div>
                  <div className="relative h-28 rounded-xl bg-gradient-to-b from-indigo-950 to-emerald-950 border border-indigo-800 overflow-hidden">
                    {FIREFLY_SPOTS.map((sp) => {
                      const lit = litFireflies.includes(sp.id);
                      return (
                        <button
                          key={sp.id}
                          onClick={() => handleLightFirefly(sp.id)}
                          style={{ left: `${sp.x}%`, top: `${sp.y}%` }}
                          className={`-translate-x-1/2 -translate-y-1/2 absolute px-2 py-1 rounded-full text-xs font-black cursor-pointer transition-all ${
                            lit
                              ? 'bg-amber-300 text-slate-950 shadow-[0_0_14px_rgba(253,224,71,0.95)] scale-110'
                              : 'bg-slate-700/80 text-slate-300 hover:bg-amber-200/40'
                          }`}
                          aria-label={lang === 'kz' ? sp.kz : sp.ru}
                        >
                          {lit ? '🌟' : '🌸'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="rounded-2xl border-2 border-lime-200 bg-lime-50/40 p-4 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-lime-900 font-extrabold text-sm">
                    <Search className="w-4 h-4" />
                    {t(lang, 'insectObservationTitle')}
                  </div>
                  <div className="flex items-center gap-4 py-2">
                    <div
                      className="w-16 h-16 rounded-full border-4 border-white shadow-lg shrink-0 flex items-center justify-center text-white font-black text-xl"
                      style={{ backgroundColor: activeInsect.colorHex }}
                    >
                      🔍
                    </div>
                    <div>
                      <div className="font-extrabold text-lg text-slate-900">
                        {lang === 'kz' ? activeInsect.kz : activeInsect.ru}
                      </div>
                      <p className="text-xs text-slate-600">
                        {lang === 'kz' ? activeInsect.factKz : activeInsect.factRu}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-pink-200 bg-pink-50/40 p-4 flex flex-col gap-3">
                  <div className="font-extrabold text-sm text-pink-950">
                    {lang === 'kz'
                      ? 'Жұлдызқұрттың көбелекке айналуы'
                      : 'Чудо превращения гусеницы в бабочку'}
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 bg-white rounded-xl p-3 border border-pink-100">
                    <span className={metamorphosisStage === 0 ? 'text-emerald-600' : ''}>
                      1. {lang === 'kz' ? 'Жұлдызқұрт' : 'Гусеница'}
                    </span>
                    <span>→</span>
                    <span className={metamorphosisStage === 1 ? 'text-amber-600' : ''}>
                      2. {lang === 'kz' ? 'Піллә' : 'Кокон'}
                    </span>
                    <span>→</span>
                    <span className={metamorphosisStage === 2 ? 'text-pink-600' : ''}>
                      3. {lang === 'kz' ? 'Көбелек' : 'Бабочка!'}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      audioService.playMagicSparkle();
                      const next = ((metamorphosisStage + 1) % 3) as 0 | 1 | 2;
                      setMetamorphosisStage(next);
                      if (next === 2) {
                        onCompleteStepHint?.('interact_entity');
                        onRewardStar(2, 'nature_butterfly');
                      }
                    }}
                    className="py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-white font-extrabold text-xs cursor-pointer"
                  >
                    {lang === 'kz' ? 'Келесі кезеңді бақылау' : 'Наблюдать превращение'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
