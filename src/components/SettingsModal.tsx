import React, { useRef, useState } from 'react';
import {
  Camera,
  Download,
  Gamepad2,
  Info,
  Mic,
  Play,
  Sliders,
  Smartphone,
  Sparkles,
  Sun,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { t } from '../data/localization';
import { audioService } from '../services/audioService';
import { exportLocalStateJson, importLocalStateJson, LocalGameState } from '../services/storageService';
import { GraphicsQuality } from '../types/game';

interface SettingsModalProps {
  open: boolean;
  state: LocalGameState;
  onUpdateState: (updater: (prev: LocalGameState) => LocalGameState) => void;
  onImportState: (nextState: LocalGameState) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  state,
  onUpdateState,
  onImportState,
  onClose,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  if (!open) return null;

  const lang = state.settings.activeLanguage;
  const s = state.settings;

  const handleExportJson = () => {
    audioService.playClick();
    const json = exportLocalStateJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `salim-safina-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = importLocalStateJson(text);
      if (restored) {
        audioService.playStarReward();
        onImportState(restored);
        setImportStatus({ ok: true, msg: t(lang, 'importSaveOk') });
      } else {
        setImportStatus({ ok: false, msg: t(lang, 'importSaveErr') });
      }
    } catch {
      setImportStatus({ ok: false, msg: t(lang, 'importSaveErr') });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-[#FFFDF8]/92 border-4 border-sky-200/90 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-sky-600 text-white">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5" />
            <h2 className="text-lg font-black">{t(lang, 'settingsTitle')}</h2>
          </div>
          <button
            onClick={() => {
              audioService.playClick();
              onClose();
            }}
            className="min-h-[44px] min-w-[44px] rounded-full bg-sky-700 hover:bg-sky-800 flex items-center justify-center text-white cursor-pointer"
            aria-label={t(lang, 'close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Graphics & Camera */}
          <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 flex flex-col gap-3">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-500" />
              {t(lang, 'settingsGraphics')}
            </h3>

            <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                <button
                  key={q}
                  onClick={() => {
                    audioService.playClick();
                    onUpdateState((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, graphicsQuality: q },
                    }));
                  }}
                  className={`flex-1 min-h-[44px] rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
                    s.graphicsQuality === q
                      ? 'bg-sky-600 text-white shadow'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  {q === 'low'
                    ? lang === 'kz'
                      ? 'Эконом'
                      : 'Эконом'
                    : q === 'medium'
                      ? lang === 'kz'
                        ? 'Орташа'
                        : 'Среднее'
                      : lang === 'kz'
                        ? 'Жоғары'
                        : 'Высокое'}
                </button>
              ))}
            </div>

            <label className="min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <span className="text-xs font-bold text-slate-800">{t(lang, 'settingsShadows')}</span>
              <input
                type="checkbox"
                checked={s.shadowsEnabled}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, shadowsEnabled: e.target.checked },
                  }))
                }
                className="w-5 h-5 accent-sky-600"
              />
            </label>

            <label className="min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                {t(lang, 'settingsParticles')}
              </span>
              <input
                type="checkbox"
                checked={s.particlesEnabled}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, particlesEnabled: e.target.checked },
                  }))
                }
                className="w-5 h-5 accent-sky-600"
              />
            </label>

            <label className="flex flex-col gap-1.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span className="flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-sky-600" />
                  {t(lang, 'settingsCameraSens')}
                </span>
                <span className="tabular-nums text-sky-700">{s.cameraSensitivity.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.1}
                value={s.cameraSensitivity}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, cameraSensitivity: Number(e.target.value) },
                  }))
                }
                className="w-full accent-sky-600"
              />
            </label>

            <label className="flex flex-col gap-1.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span>{t(lang, 'hudOpacityLabel')}</span>
                <span className="tabular-nums text-sky-700">{Math.round((s.hudOpacity ?? 0.84) * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.45}
                max={0.98}
                step={0.02}
                value={s.hudOpacity ?? 0.84}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, hudOpacity: Number(e.target.value) },
                  }))
                }
                className="w-full accent-sky-600"
              />
            </label>

            <label className="min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <span className="text-xs font-bold text-slate-800">{t(lang, 'hintsLabel')}</span>
              <input
                type="checkbox"
                checked={s.hintsEnabled ?? true}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, hintsEnabled: e.target.checked },
                  }))
                }
                className="w-5 h-5 accent-sky-600"
              />
            </label>
          </div>

          {/* Audio & Voice */}
          <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 flex flex-col gap-3">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-emerald-600" />
              {t(lang, 'settingsAudio')}
            </h3>

            <label className="flex flex-col gap-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between text-xs font-bold text-slate-800">
                <span>{t(lang, 'settingsMasterVol')}</span>
                <span className="tabular-nums text-emerald-700">{Math.round(s.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={s.volume}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, volume: Number(e.target.value) },
                  }))
                }
                className="w-full accent-emerald-600"
              />
            </label>

            <label className="flex flex-col gap-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between text-xs font-bold text-slate-800">
                <span>{t(lang, 'settingsMusicVol')}</span>
                <span className="tabular-nums text-emerald-700">{Math.round(s.musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={s.musicVolume}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, musicVolume: Number(e.target.value) },
                  }))
                }
                className="w-full accent-emerald-600"
              />
            </label>

            <label className="flex flex-col gap-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between text-xs font-bold text-slate-800">
                <span>{t(lang, 'settingsSfxVol')}</span>
                <span className="tabular-nums text-emerald-700">{Math.round(s.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={s.sfxVolume}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, sfxVolume: Number(e.target.value) },
                  }))
                }
                className="w-full accent-emerald-600"
              />
            </label>

            <label className="flex flex-col gap-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between text-xs font-bold text-slate-800">
                <span>{t(lang, 'settingsVoiceSpeed')}</span>
                <span className="tabular-nums text-emerald-700">{s.voiceSpeed.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={0.75}
                max={1.25}
                step={0.05}
                value={s.voiceSpeed}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, voiceSpeed: Number(e.target.value) },
                  }))
                }
                className="w-full accent-emerald-600"
              />
            </label>

            <div className="flex flex-col gap-1.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 text-emerald-600" />
                {t(lang, 'voiceToneLabel')}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['warm', 'bright', 'calm'] as const).map((tone) => (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => {
                      audioService.playClick();
                      onUpdateState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, voiceTone: tone },
                      }));
                    }}
                    className={`min-h-[40px] rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                      (s.voiceTone ?? 'warm') === tone
                        ? 'bg-emerald-600 text-white shadow'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    {tone === 'warm'
                      ? t(lang, 'voiceToneWarm')
                      : tone === 'bright'
                        ? t(lang, 'voiceToneBright')
                        : t(lang, 'voiceToneCalm')}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-bold text-slate-800">{t(lang, 'voiceSelectLabel')}</span>
              <div className="flex items-center gap-2">
                <select
                  value={s.voiceURI ?? ''}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, voiceURI: e.target.value },
                    }))
                  }
                  className="flex-1 min-w-0 min-h-[42px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-800"
                >
                  <option value="">{t(lang, 'voiceAutoLabel')}</option>
                  {audioService.getAvailableVoices(lang).map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => audioService.testVoiceSample(lang)}
                  className="min-h-[42px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  {t(lang, 'voiceTestBtn')}
                </button>
              </div>
            </div>
          </div>

          {/* Controls Guide & Mobile Style */}
          <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 flex flex-col gap-3">
            <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-violet-600" />
              {t(lang, 'settingsControls')}
            </h3>

            <div className="flex flex-col gap-1.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-violet-600" />
                {t(lang, 'mobileStyleLabel')}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(['dpad_joystick', 'joystick_only'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => {
                      audioService.playClick();
                      onUpdateState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, mobileControlStyle: style },
                      }));
                    }}
                    className={`min-h-[40px] rounded-xl text-xs font-extrabold whitespace-nowrap px-2 cursor-pointer transition-colors ${
                      (s.mobileControlStyle ?? 'dpad_joystick') === style
                        ? 'bg-violet-600 text-white shadow'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-violet-50'
                    }`}
                  >
                    {style === 'dpad_joystick'
                      ? t(lang, 'mobileStyleDpad')
                      : t(lang, 'mobileStyleStick')}
                  </button>
                ))}
              </div>
            </div>

            <ul className="text-xs font-semibold text-slate-700 flex flex-col gap-1.5 leading-snug">
              <li>
                <b>WASD / ↑↓←→:</b>{' '}
                {lang === 'kz' ? 'Жүру, көлік және кранды басқару' : 'Движение героя, машины и крана'}
              </li>
              <li>
                <b>Space / Shift:</b>{' '}
                {lang === 'kz' ? 'Секіру · Ұшу (жоғары/төмен)' : 'Прыжок · Полёт и кран (вверх/вниз)'}
              </li>
              <li>
                <b>F / 🪶:</b>{' '}
                {lang === 'kz' ? 'Барлық әлемде еркін ұшу' : 'Полёт в любом мире (двойной пробел или кнопка)'}
              </li>
              <li>
                <b>E / R / B:</b>{' '}
                {lang === 'kz' ? 'Әрекет, бұру, рюкзак' : 'Действие, поворот (R), рюкзак (B)'}
              </li>
              <li>
                <b>📱 Touch:</b>{' '}
                {lang === 'kz'
                  ? 'Сол жақта бағыттар мен джойстик, оң жақта секіру, ұшу, көлік және ашықхат'
                  : 'Слева стрелки и джойстик, справа прыжок, полёт, авто и открытка'}
              </li>
            </ul>
          </div>

          {/* JSON Backup + Version/Licenses */}
          <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-2">
              <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
                <Download className="w-4 h-4 text-amber-600" />
                {t(lang, 'settingsBackup')}
              </h3>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={handleExportJson}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  {t(lang, 'exportSaveBtn')}
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-950 font-extrabold text-xs whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  {t(lang, 'importSaveBtn')}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileImport}
                  className="hidden"
                />
              </div>
              {importStatus && (
                <p
                  className={`text-xs font-extrabold ${
                    importStatus.ok ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {importStatus.msg}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-start gap-2">
              <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-black text-slate-800">{t(lang, 'licensesTitle')}</div>
                <p className="text-[11px] font-semibold text-slate-600 leading-relaxed mt-0.5">
                  {t(lang, 'licensesText')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
