import React, { useState } from 'react';
import { Bot, CheckCircle2, Play, Save, Sparkles, Truck, Wrench, X } from 'lucide-react';
import {
  AUTO_FACTORY_STEPS,
  EXTENDED_VEHICLE_CATALOG,
  VEHICLE_CATALOG,
} from '../data/campaignAndCharacters';
import { t } from '../data/localization';
import { audioService } from '../services/audioService';
import {
  AutoFactoryOrderState,
  CustomRobotConfig,
  CustomVehicleModel,
  Language,
  TransformerForm,
} from '../types/game';

interface VehicleAndRobotWorkshopModalProps {
  lang: Language;
  initialTab: 'vehicles' | 'robots';
  savedVehicles: CustomVehicleModel[];
  robotConfig: CustomRobotConfig;
  autoFactoryOrder: AutoFactoryOrderState;
  robotTasks: Record<string, string>;
  onSaveVehicle: (vehicle: CustomVehicleModel) => void;
  onUpdateFactoryOrder: (patch: Partial<AutoFactoryOrderState>) => void;
  onCompleteFactoryVehicle: (vehicle: CustomVehicleModel) => void;
  onUpdateRobot: (robot: CustomRobotConfig) => void;
  onAssignRobotTask: (robotId: string, task: string) => void;
  onTriggerTransformForm: (form: TransformerForm) => void;
  onRewardStar: (count: number, reason: string) => void;
  onCompleteStepHint?: (actionKey: 'assemble_vehicle') => void;
  onClose: () => void;
}

const VEHICLE_COLORS = ['#F59E0B', '#EF4444', '#2563EB', '#10B981', '#EC4899', '#06B6D4', '#F8FAFC'];

const WORKSHOP_ROBOTS = [
  { id: 'bip', ru: 'Робот-помощник Бип', kz: 'Көмекші робот Бип', color: '#38BDF8' },
  { id: 'welder', ru: 'Робот-сварщик Искра', kz: 'Дәнекерлеуші робот', color: '#F97316' },
  { id: 'loader', ru: 'Робот-грузчик Крепыш', kz: 'Тиегіш робот', color: '#FACC15' },
  { id: 'robo_pet', ru: 'Робо-щенок Спарк', kz: 'Робо-күшік Спарк', color: '#A855F7' },
];

export const VehicleAndRobotWorkshopModal: React.FC<VehicleAndRobotWorkshopModalProps> = ({
  lang,
  initialTab,
  savedVehicles,
  robotConfig,
  autoFactoryOrder,
  robotTasks,
  onSaveVehicle,
  onUpdateFactoryOrder,
  onCompleteFactoryVehicle,
  onUpdateRobot,
  onAssignRobotTask,
  onTriggerTransformForm,
  onRewardStar,
  onCompleteStepHint,
  onClose,
}) => {
  const [tab, setTab] = useState<'vehicles' | 'robots'>(initialTab);
  const [cabinStyle, setCabinStyle] = useState<CustomVehicleModel['cabinStyle']>('standard');
  const [mobility, setMobility] = useState<CustomVehicleModel['mobility']>('wheels');
  const [toolAttachment, setToolAttachment] = useState<CustomVehicleModel['toolAttachment']>('bucket');
  const [testActionLog, setTestActionLog] = useState<string | null>(null);

  const chassis = autoFactoryOrder.chassis ?? VEHICLE_CATALOG[0].type;
  const colorHex = autoFactoryOrder.colorHex ?? '#F59E0B';
  const stepIndex = Math.max(0, Math.min(AUTO_FACTORY_STEPS.length - 1, autoFactoryOrder.stepIndex ?? 0));
  const activeStep = AUTO_FACTORY_STEPS[stepIndex];
  const activeCatalogMeta = VEHICLE_CATALOG.find((v) => v.type === chassis) ?? VEHICLE_CATALOG[0];

  const handleAdvanceConveyorStep = () => {
    if (stepIndex === 8) {
      audioService.playSprayPaint();
    } else if (stepIndex === 9 || stepIndex === 6) {
      audioService.playHydraulicMove();
    } else if (stepIndex === 11) {
      audioService.playEngineHum();
    } else {
      audioService.playHammerHit();
    }
    const nextIdx = Math.min(AUTO_FACTORY_STEPS.length - 1, stepIndex + 1);
    onUpdateFactoryOrder({ stepIndex: nextIdx });
    const nextStepMeta = AUTO_FACTORY_STEPS[nextIdx];
    const label = lang === 'kz' ? nextStepMeta.kz : nextStepMeta.ru;
    setTestActionLog(label);
    onRewardStar(1, 'vehicle_step');
    onCompleteStepHint?.('assemble_vehicle');
  };

  const handleFinishConveyorVehicle = () => {
    audioService.playEngineHum();
    audioService.playStarReward();
    const model: CustomVehicleModel = {
      id: `veh_${Date.now()}`,
      name: `${lang === 'kz' ? activeCatalogMeta.kz : activeCatalogMeta.ru} #${savedVehicles.length + 1}`,
      chassis,
      cabinStyle,
      mobility,
      toolAttachment,
      colorHex,
      accentHex: autoFactoryOrder.accentHex || '#1E293B',
      createdAt: Date.now(),
    };
    onCompleteFactoryVehicle(model);
    onCompleteStepHint?.('assemble_vehicle');
    setTestActionLog(
      lang === 'kz'
        ? `${model.name} конвейерден сәтті шықты! (+5 ★)`
        : `${model.name} сошёл с конвейера и готов к тест-драйву! (+5 ★)`,
    );
  };

  const handleTestVehicle = () => {
    audioService.playVehicleHorn();
    audioService.playEngineHum();
    const msg = lang === 'kz' ? activeCatalogMeta.actionKz : activeCatalogMeta.actionRu;
    setTestActionLog(`${lang === 'kz' ? activeCatalogMeta.kz : activeCatalogMeta.ru}: ${msg}!`);
    audioService.speak(msg, lang);
    onCompleteStepHint?.('assemble_vehicle');
    onRewardStar(2, 'vehicle_test');
  };

  const handleSaveNewVehicle = () => {
    audioService.playStarReward();
    const model: CustomVehicleModel = {
      id: `veh_${Date.now()}`,
      name: `${lang === 'kz' ? activeCatalogMeta.kz : activeCatalogMeta.ru} #${savedVehicles.length + 1}`,
      chassis,
      cabinStyle,
      mobility,
      toolAttachment,
      colorHex,
      accentHex: '#1E293B',
      createdAt: Date.now(),
    };
    onSaveVehicle(model);
    onCompleteStepHint?.('assemble_vehicle');
    setTestActionLog(lang === 'kz' ? 'Көлік 3D-қалаға сақталды!' : 'Машина собрана и отправлена на 3D-трек!');
  };

  const transformForms: { id: TransformerForm; ru: string; kz: string }[] = [
    { id: 'robot', ru: 'Шагающий робот', kz: 'Аяқты робот' },
    { id: 'car', ru: 'Автомобиль', kz: 'Автокөлік' },
    { id: 'builder', ru: 'Строительная машина', kz: 'Құрылыс көлігі' },
    { id: 'dino', ru: 'Динозавр', kz: 'Динозавр' },
    { id: 'plane', ru: 'Самолёт', kz: 'Ұшақ' },
  ];

  const robotTaskButtons = [
    { id: 'follow', label: t(lang, 'robotTaskFollow') },
    { id: 'repair', label: t(lang, 'robotTaskRepair') },
    { id: 'load', label: t(lang, 'robotTaskLoad') },
    { id: 'dance', label: t(lang, 'robotTaskDance') },
  ];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="w-full max-w-4xl rounded-3xl bg-[#FFFDF8]/95 shadow-2xl border-2 border-orange-200/90 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-orange-50 border-b border-orange-100">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {tab === 'vehicles'
                ? t(lang, 'factoryConveyorTitle')
                : t(lang, 'robotWorkshopTitle')}
            </h2>
            {tab === 'vehicles' && (
              <p className="text-xs font-bold text-orange-700">
                {t(lang, 'factoryBuiltCountLabel')}: {autoFactoryOrder.builtCount ?? 0}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-2 px-6 pt-4">
          <button
            onClick={() => setTab('vehicles')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
              tab === 'vehicles' ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Truck className="w-4 h-4" />
            {lang === 'kz' ? 'Автозауыт конвейері' : 'Конвейер автозавода'}
          </button>
          <button
            onClick={() => setTab('robots')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
              tab === 'robots' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Bot className="w-4 h-4" />
            {lang === 'kz' ? 'Робот шеберханасы' : 'Мастерская роботов'}
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex flex-col gap-5">
          {tab === 'vehicles' ? (
            <>
              {/* 12-Step Conveyor Pipeline Card */}
              <div className="rounded-2xl border-2 border-orange-200 bg-gradient-to-br from-orange-50/90 to-amber-50/70 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{activeStep.emoji}</span>
                    <div>
                      <div className="text-sm font-extrabold text-slate-900">
                        {lang === 'kz' ? activeStep.kz : activeStep.ru}
                      </div>
                      <div className="text-xs font-semibold text-orange-800">
                        {lang === 'kz' ? activeStep.partKz : activeStep.partRu}
                      </div>
                    </div>
                  </div>
                  <div className="px-3 py-1 rounded-xl bg-white border border-orange-200 text-xs font-black text-orange-700 tabular-nums">
                    {stepIndex + 1} / {AUTO_FACTORY_STEPS.length}
                  </div>
                </div>

                {/* Progress bar + clickable 12 steps */}
                <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                  {AUTO_FACTORY_STEPS.map((st) => {
                    const completed = st.stepIndex < stepIndex;
                    const current = st.stepIndex === stepIndex;
                    return (
                      <button
                        key={st.id}
                        onClick={() => {
                          audioService.playClick();
                          onUpdateFactoryOrder({ stepIndex: st.stepIndex });
                        }}
                        title={lang === 'kz' ? st.kz : st.ru}
                        className={`h-9 rounded-xl border text-xs font-extrabold flex items-center justify-center cursor-pointer transition-all ${
                          current
                            ? 'bg-orange-600 text-white border-orange-700 scale-105 shadow'
                            : completed
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-white text-slate-500 border-slate-200'
                        }`}
                      >
                        {st.emoji}
                      </button>
                    );
                  })}
                </div>

                {/* Live Cartoon SVG Assembly Preview */}
                <div className="flex flex-col sm:flex-row items-center gap-4 bg-white rounded-2xl border border-orange-100 p-3">
                  <svg viewBox="0 0 220 90" className="w-52 h-24 shrink-0 rounded-xl bg-sky-50 border border-sky-100">
                    <rect x="0" y="72" width="220" height="18" fill="#CBD5E1" />
                    {/* Lift platform when checking on lift */}
                    {stepIndex >= 9 && <rect x="45" y="64" width="130" height="8" rx="2" fill="#F97316" />}
                    {/* Frame */}
                    {stepIndex >= 2 && <rect x="44" y="54" width="132" height="10" rx="3" fill="#334155" />}
                    {/* Body shell */}
                    {stepIndex >= 3 && (
                      <rect
                        x="42"
                        y="32"
                        width="136"
                        height="24"
                        rx="7"
                        fill={stepIndex >= 8 ? colorHex : '#94A3B8'}
                        stroke="#1E293B"
                        strokeWidth="2"
                      />
                    )}
                    {/* Cabin */}
                    {stepIndex >= 6 && (
                      <path
                        d="M74 32 L92 14 H142 L156 32 Z"
                        fill={stepIndex >= 8 ? colorHex : '#CBD5E1'}
                        stroke="#1E293B"
                        strokeWidth="2"
                      />
                    )}
                    {/* Windows & Headlights */}
                    {stepIndex >= 7 && (
                      <>
                        <polygon points="94,17 136,17 146,29 82,29" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.5" />
                        <circle cx="174" cy="44" r="4" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.2" />
                      </>
                    )}
                    {/* Engine spark */}
                    {stepIndex >= 5 && <circle cx="58" cy="43" r="4" fill="#38BDF8" />}
                    {/* Wheels */}
                    {stepIndex >= 4 && (
                      <>
                        <circle cx="72" cy="64" r="11" fill="#1E293B" />
                        <circle cx="72" cy="64" r="5" fill="#E2E8F0" />
                        <circle cx="148" cy="64" r="11" fill="#1E293B" />
                        <circle cx="148" cy="64" r="5" fill="#E2E8F0" />
                      </>
                    )}
                    {/* Sparkles when polished / ready */}
                    {stepIndex >= 10 && (
                      <>
                        <circle cx="48" cy="20" r="3" fill="#FACC15" />
                        <circle cx="172" cy="18" r="3.5" fill="#FACC15" />
                      </>
                    )}
                  </svg>

                  <div className="flex flex-wrap gap-2 flex-1 justify-center sm:justify-start">
                    {stepIndex < AUTO_FACTORY_STEPS.length - 1 ? (
                      <button
                        onClick={handleAdvanceConveyorStep}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-sm cursor-pointer shadow"
                      >
                        <Sparkles className="w-4 h-4" />
                        {t(lang, 'factoryNextStepBtn')} (+1 ★)
                      </button>
                    ) : (
                      <button
                        onClick={handleFinishConveyorVehicle}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm cursor-pointer shadow"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {t(lang, 'factoryFinishBtn')} (+5 ★)
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-extrabold uppercase text-slate-400 mb-2">
                  1. {lang === 'kz' ? 'Техника түрін таңда' : 'Выбери тип техники (15 видов + городские авто)'}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {VEHICLE_CATALOG.map((v) => (
                    <button
                      key={v.type}
                      onClick={() => {
                        audioService.playClick();
                        onUpdateFactoryOrder({ chassis: v.type, colorHex: v.defaultColor });
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        chassis === v.type
                          ? 'bg-orange-50 border-orange-500 text-orange-900 font-extrabold shadow-sm'
                          : 'bg-white border-slate-200 text-slate-700 font-semibold hover:border-orange-200'
                      }`}
                    >
                      <div className="w-4 h-4 rounded-full mb-1" style={{ backgroundColor: v.defaultColor }} />
                      <div className="text-xs leading-tight">{lang === 'kz' ? v.kz : v.ru}</div>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {EXTENDED_VEHICLE_CATALOG.map((ev) => (
                    <button
                      key={ev.kind}
                      onClick={() => {
                        audioService.playClick();
                        onUpdateFactoryOrder({ chassis: ev.chassis, colorHex: ev.colorHex });
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs font-bold text-amber-950 cursor-pointer flex items-center gap-1.5"
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ev.colorHex }} />
                      {lang === 'kz' ? ev.kz : ev.ru}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-slate-200 p-3.5 flex flex-col gap-2">
                  <div className="text-xs font-extrabold text-slate-500">
                    2. {lang === 'kz' ? 'Кабина және жүріс бөлігі' : 'Кабина и ходовая часть'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['wheels', 'tracks', 'wings', 'rails'] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => setMobility(m)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          mobility === m ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {m === 'wheels'
                          ? 'Колёса'
                          : m === 'tracks'
                            ? 'Гусеницы'
                            : m === 'wings'
                              ? 'Крылья'
                              : 'Рельсы'}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(['standard', 'armored', 'aero', 'classic'] as const).map((c) => (
                      <button
                        key={c}
                        onClick={() => setCabinStyle(c)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          cabinStyle === c ? 'bg-orange-100 text-orange-900' : 'bg-slate-50 text-slate-600'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-3.5 flex flex-col gap-2">
                  <div className="text-xs font-extrabold text-slate-500">
                    3. {lang === 'kz' ? 'Қосымша жабдық' : 'Рабочий механизм'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['bucket', 'crane_hook', 'water_cannon', 'cargo_bed', 'wings'] as const).map((tool) => (
                      <button
                        key={tool}
                        onClick={() => setToolAttachment(tool)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          toolAttachment === tool ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {tool === 'bucket'
                          ? 'Ковш'
                          : tool === 'crane_hook'
                            ? 'Стрела и крюк'
                            : tool === 'water_cannon'
                              ? 'Водяная струя'
                              : tool === 'cargo_bed'
                                ? 'Кузов'
                                : 'Крылья'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 p-3.5 flex flex-col gap-2">
                  <div className="text-xs font-extrabold text-slate-500">
                    4. {lang === 'kz' ? 'Түсі' : 'Покраска кузова'}
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {VEHICLE_COLORS.map((col) => (
                      <button
                        key={col}
                        onClick={() => {
                          audioService.playSprayPaint();
                          onUpdateFactoryOrder({ colorHex: col });
                        }}
                        className={`w-8 h-8 rounded-full border-2 border-white shadow cursor-pointer ${
                          colorHex === col ? 'ring-2 ring-slate-900 scale-110' : ''
                        }`}
                        style={{ backgroundColor: col }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {testActionLog && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  {testActionLog}
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleTestVehicle}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  {lang === 'kz' ? 'Жұмысты тексеру (+2 ★)' : 'Тест работы механизма (+2 ★)'}
                </button>
                <button
                  onClick={handleSaveNewVehicle}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-sm cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {lang === 'kz' ? '3D-қалаға сақтау' : 'Сохранить модель на 3D-трек'}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 p-4 flex flex-col gap-3">
                  <div className="text-xs font-extrabold text-slate-500">
                    {lang === 'kz' ? 'Робот бөлшектері' : 'Сборка деталей робота'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['visor', 'dino_crest', 'radar', 'crown'] as const).map((h) => (
                      <button
                        key={h}
                        onClick={() => onUpdateRobot({ ...robotConfig, headStyle: h })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                          robotConfig.headStyle === h ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        Голова: {h}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(['wrench', 'magnet', 'scanner', 'wing_pack'] as const).map((tool) => (
                      <button
                        key={tool}
                        onClick={() => onUpdateRobot({ ...robotConfig, tool })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                          robotConfig.tool === tool ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Wrench className="w-3 h-3 inline mr-1" />
                        {tool}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 flex flex-col gap-3">
                  <div className="text-xs font-extrabold text-indigo-900">
                    {lang === 'kz' ? '5 түрге 3D-трансформация' : 'Живая 3D-трансформация в 5 форм'}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {transformForms.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => {
                          audioService.playTransform();
                          onUpdateRobot({ ...robotConfig, currentForm: f.id });
                          onTriggerTransformForm(f.id);
                          onCompleteStepHint?.('assemble_vehicle');
                          onRewardStar(1, 'robot_transform');
                        }}
                        className={`p-2.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-all ${
                          robotConfig.currentForm === f.id
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow'
                            : 'bg-white text-slate-800 border-indigo-200 hover:bg-indigo-100'
                        }`}
                      >
                        {lang === 'kz' ? f.kz : f.ru}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Helper Robots Command Center */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col gap-3">
                <div className="text-sm font-extrabold text-slate-900">
                  {lang === 'kz' ? 'Роботтарға тапсырма беру' : 'Командный центр роботов-помощников'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {WORKSHOP_ROBOTS.map((rb) => {
                    const activeTask = robotTasks[rb.id] ?? 'follow';
                    return (
                      <div key={rb.id} className="rounded-2xl bg-white border border-slate-200 p-3 flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: rb.color }} />
                          <span className="text-xs font-extrabold text-slate-900">
                            {lang === 'kz' ? rb.kz : rb.ru}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {robotTaskButtons.map((tb) => (
                            <button
                              key={tb.id}
                              onClick={() => {
                                audioService.playRobotBeep();
                                onAssignRobotTask(rb.id, tb.id);
                                onRewardStar(1, 'robot_task');
                              }}
                              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer ${
                                activeTask === tb.id
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-slate-100 text-slate-700 hover:bg-indigo-50'
                              }`}
                            >
                              {tb.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
