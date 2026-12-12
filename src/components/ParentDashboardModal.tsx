import React, { useState } from 'react';
import {
  Brain,
  Cloud,
  Download,
  Lock,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { t, WORLDS_LIST } from '../data/localization';
import {
  auth,
  signInParentWithGoogle,
  signOutParent,
} from '../services/firebaseClient';
import { LocalGameState } from '../services/storageService';
import { GraphicsQuality, Language, WorldId } from '../types/game';

interface ParentDashboardModalProps {
  state: LocalGameState;
  user: User | null;
  onUpdateState: (updater: (prev: LocalGameState) => LocalGameState) => void;
  onSyncToCloud: () => Promise<void>;
  onRestoreFromCloud: () => Promise<void>;
  onDeleteAllData: () => void;
  onResetSessionTimer: () => void;
  onClose: () => void;
}

export const ParentDashboardModal: React.FC<ParentDashboardModalProps> = ({
  state,
  user,
  onUpdateState,
  onSyncToCloud,
  onRestoreFromCloud,
  onDeleteAllData,
  onResetSessionTimer,
  onClose,
}) => {
  const lang = state.settings.activeLanguage;
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<string | null>(null);
  const [roomInput, setRoomInput] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [pinDraft, setPinDraft] = useState(state.settings.parentPin);
  const [pinSavedNotice, setPinSavedNotice] = useState(false);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === state.settings.parentPin) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setCloudStatus(null);
      await signInParentWithGoogle();
      setCloudStatus(lang === 'kz' ? 'Аккаунт қосылды!' : 'Родительский аккаунт подключён!');
    } catch (err) {
      setCloudStatus(err instanceof Error ? err.message : 'Sign-in cancelled');
    }
  };

  const handleCreateRoom = async () => {
    try {
      const res = await fetch('/api/family-room/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activeWorld: 'family_city' }),
      });
      const data = await res.json();
      if (data.inviteCode) {
        onUpdateState((prev) => ({
          ...prev,
          settings: { ...prev.settings, activeRoomCode: data.inviteCode },
        }));
      }
    } catch {
      setCloudStatus('Ошибка создания комнаты');
    }
  };

  const handleJoinRoom = async () => {
    if (!roomInput.trim()) return;
    try {
      const res = await fetch('/api/family-room/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inviteCode: roomInput.trim() }),
      });
      if (!res.ok) {
        setCloudStatus('Комната не найдена');
        return;
      }
      const data = await res.json();
      onUpdateState((prev) => ({
        ...prev,
        settings: { ...prev.settings, activeRoomCode: data.inviteCode },
      }));
      setCloudStatus(`Подключено к семейной комнате ${data.inviteCode}`);
    } catch {
      setCloudStatus('Ошибка подключения');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `salim-safina-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleWorld = (id: WorldId) => {
    onUpdateState((prev) => {
      const exists = prev.settings.allowedWorlds.includes(id);
      const next = exists
        ? prev.settings.allowedWorlds.filter((w) => w !== id)
        : [...prev.settings.allowedWorlds, id];
      return {
        ...prev,
        settings: {
          ...prev.settings,
          allowedWorlds: next.length > 0 ? next : ['family_city'],
        },
      };
    });
  };

  if (!unlocked) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/32 p-4">
        <form
          onSubmit={handlePinSubmit}
          className="w-full max-w-sm rounded-3xl bg-[#FFFDF8]/94 p-6 shadow-2xl border border-slate-200 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-900 font-extrabold text-lg">
              <Lock className="w-5 h-5 text-amber-600" />
              {t(lang, 'parentLockTitle')}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-500">{t(lang, 'parentPinHint')}</p>
          <input
            type="password"
            inputMode="numeric"
            maxLength={8}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="••••"
            className="h-12 rounded-xl border border-slate-300 px-4 text-center text-xl tracking-widest font-bold"
            autoFocus
          />
          {pinError && (
            <p className="text-xs font-bold text-rose-600 text-center">
              {lang === 'kz' ? 'PIN-код қате' : 'Неверный PIN-код'}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-xl bg-slate-100 font-bold text-slate-700 cursor-pointer"
            >
              {t(lang, 'cancel')}
            </button>
            <button
              type="submit"
              className="flex-1 h-11 rounded-xl bg-slate-900 font-bold text-white cursor-pointer"
            >
              {t(lang, 'unlock')}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="w-full max-w-5xl rounded-3xl bg-[#FFFDF8]/94 shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-extrabold">Центр управления Волшебным Миром (Для родителей)</h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Child Profiles & Progress */}
          <div className="rounded-2xl border border-slate-200 p-4 flex flex-col gap-3">
            <h3 className="font-extrabold text-slate-900">Профили детей и прогресс</h3>
            {(['salim', 'safina'] as const).map((k) => {
              const p = state.profiles[k];
              const camp = state.campaign[k];
              return (
                <div key={k} className="rounded-xl bg-slate-50 p-3 flex flex-col gap-1.5 border border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={p.displayName}
                      onChange={(e) =>
                        onUpdateState((prev) => ({
                          ...prev,
                          profiles: {
                            ...prev.profiles,
                            [k]: { ...prev.profiles[k], displayName: e.target.value },
                          },
                        }))
                      }
                      className="font-bold text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-sm w-36"
                    />
                    <span className="text-xs font-bold text-slate-500 tabular-nums">
                      {p.stars} ★ · Глав: {camp.completedChapters.length}/12 · Слов: {p.learnedWords.length}
                    </span>
                  </div>
                </div>
              );
            })}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="text-xs font-bold text-slate-600 flex flex-col gap-1">
                Сессия Салима (мин)
                <input
                  type="number"
                  min={5}
                  max={120}
                  value={state.settings.sessionLimitSalimMin}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, sessionLimitSalimMin: Number(e.target.value) || 30 },
                    }))
                  }
                  className="h-9 rounded-lg border border-slate-200 px-2.5 text-sm font-bold"
                />
              </label>
              <label className="text-xs font-bold text-slate-600 flex flex-col gap-1">
                Сессия Сафины (мин)
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={state.settings.sessionLimitSafinaMin}
                  onChange={(e) =>
                    onUpdateState((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, sessionLimitSafinaMin: Number(e.target.value) || 15 },
                    }))
                  }
                  className="h-9 rounded-lg border border-slate-200 px-2.5 text-sm font-bold"
                />
              </label>
            </div>
            <button
              onClick={onResetSessionTimer}
              className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold cursor-pointer"
            >
              Продлить / сбросить таймер текущей сессии
            </button>
          </div>

          {/* Language, Audio Categories, Permissions & Graphics */}
          <div className="rounded-2xl border border-slate-200 p-4 flex flex-col gap-2.5">
            <h3 className="font-extrabold text-slate-900">Звук, AI, камера и графика</h3>

            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Основной язык</span>
              <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                {(['ru', 'kz'] as Language[]).map((l) => (
                  <button
                    key={l}
                    onClick={() =>
                      onUpdateState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, activeLanguage: l },
                      }))
                    }
                    className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      lang === l ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600'
                    }`}
                  >
                    {l === 'ru' ? 'Русский' : 'Қазақша'}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Общая громкость ({Math.round(state.settings.volume * 100)}%)</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={state.settings.volume}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, volume: Number(e.target.value) },
                  }))
                }
                className="w-36"
              />
            </label>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Музыка миров ({Math.round(state.settings.musicVolume * 100)}%)</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={state.settings.musicVolume}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, musicVolume: Number(e.target.value) },
                  }))
                }
                className="w-36"
              />
            </label>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Озвучка персонажей</span>
              <input
                type="checkbox"
                checked={state.settings.voiceEnabled}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, voiceEnabled: e.target.checked },
                  }))
                }
              />
            </label>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Микрофон для голосовых команд</span>
              <input
                type="checkbox"
                checked={state.settings.micEnabled}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, micEnabled: e.target.checked },
                  }))
                }
              />
            </label>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Фото для стиля аватара (только с согласия)</span>
              <input
                type="checkbox"
                checked={state.settings.cameraAndPhotoEnabled}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, cameraAndPhotoEnabled: e.target.checked },
                  }))
                }
              />
            </label>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Память контекста друзей AI</span>
              <input
                type="checkbox"
                checked={state.settings.aiMemoryEnabled}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, aiMemoryEnabled: e.target.checked },
                  }))
                }
              />
            </label>

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Профиль 3D-графики</span>
              <select
                value={state.settings.graphicsQuality}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: {
                      ...prev.settings,
                      graphicsQuality: e.target.value as GraphicsQuality,
                    },
                  }))
                }
                className="h-9 rounded-lg border border-slate-200 px-2 text-xs font-bold"
              >
                <option value="low">Low (мобильный эконом)</option>
                <option value="medium">Medium</option>
                <option value="high">High (максимальный)</option>
              </select>
            </div>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>{t(lang, 'settingsShadows')}</span>
              <input
                type="checkbox"
                checked={state.settings.shadowsEnabled}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, shadowsEnabled: e.target.checked },
                  }))
                }
              />
            </label>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>{t(lang, 'settingsParticles')}</span>
              <input
                type="checkbox"
                checked={state.settings.particlesEnabled}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, particlesEnabled: e.target.checked },
                  }))
                }
              />
            </label>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>
                {t(lang, 'settingsSfxVol')} ({Math.round(state.settings.sfxVolume * 100)}%)
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={state.settings.sfxVolume}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, sfxVolume: Number(e.target.value) },
                  }))
                }
                className="w-36"
              />
            </label>

            <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>
                {t(lang, 'settingsCameraSens')} ({state.settings.cameraSensitivity.toFixed(1)}×)
              </span>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.1}
                value={state.settings.cameraSensitivity}
                onChange={(e) =>
                  onUpdateState((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, cameraSensitivity: Number(e.target.value) },
                  }))
                }
                className="w-36"
              />
            </label>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
                <span>Новый PIN-код</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    value={pinDraft}
                    onChange={(e) => {
                      setPinDraft(e.target.value.replace(/[^0-9]/g, ''));
                      setPinSavedNotice(false);
                    }}
                    className="h-9 w-24 rounded-lg border border-slate-200 px-2 text-center text-xs font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const cleaned = pinDraft.trim();
                      if (cleaned.length < 4) return;
                      onUpdateState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, parentPin: cleaned },
                      }));
                      setPinSavedNotice(true);
                    }}
                    className="min-h-[36px] px-2.5 rounded-lg bg-slate-900 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t(lang, 'save')}
                  </button>
                </div>
              </div>
              {pinSavedNotice && (
                <p className="text-[11px] font-bold text-emerald-700 text-right">
                  {t(lang, 'pinChangedMsg')}
                </p>
              )}
            </div>
          </div>

          {/* Cloud Sync & Closed Family Room */}
          <div className="rounded-2xl border border-slate-200 p-4 flex flex-col gap-3">
            <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
              <Cloud className="w-4 h-4 text-sky-600" />
              Облачное сохранение, бэкап и семья
            </h3>

            {user ? (
              <div className="flex flex-col gap-2">
                <div className="text-xs font-bold text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2">
                  Вход выполнен: {user.email}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await onSyncToCloud();
                      setCloudStatus('Сохранено в облако!');
                    }}
                    className="flex-1 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Сохранить в облако
                  </button>
                  <button
                    onClick={async () => {
                      await onRestoreFromCloud();
                      setCloudStatus('Восстановлено из облака!');
                    }}
                    className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Загрузить из облака
                  </button>
                  <button
                    onClick={() => signOutParent()}
                    className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
                  >
                    Выйти
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={handleGoogleSignIn}
                className="py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold cursor-pointer"
              >
                Подключить облако (Google вход для родителя)
              </button>
            )}

            <div className="border-t border-slate-100 pt-3 flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-600" />
                Закрытая семейная комната (без посторонних)
              </span>
              {state.settings.activeRoomCode ? (
                <div className="flex items-center justify-between bg-indigo-50 rounded-xl px-3 py-2">
                  <span className="text-sm font-extrabold text-indigo-900">
                    Код приглашения: {state.settings.activeRoomCode}
                  </span>
                  <button
                    onClick={() =>
                      onUpdateState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, activeRoomCode: null },
                      }))
                    }
                    className="text-xs font-bold text-rose-600 cursor-pointer"
                  >
                    Закрыть
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleCreateRoom}
                    className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    Создать
                  </button>
                  <input
                    type="text"
                    value={roomInput}
                    onChange={(e) => setRoomInput(e.target.value)}
                    placeholder="Код..."
                    className="flex-1 h-9 rounded-xl border border-slate-200 px-2.5 text-xs font-bold uppercase"
                  />
                  <button
                    onClick={handleJoinRoom}
                    className="px-3 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Войти
                  </button>
                </div>
              )}
            </div>

            {cloudStatus && (
              <p className="text-xs font-bold text-sky-700">{cloudStatus}</p>
            )}

            <div className="border-t border-slate-100 pt-3 flex gap-2">
              <button
                onClick={handleExportJson}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Экспорт JSON
              </button>
              {confirmReset ? (
                <button
                  onClick={() => {
                    onDeleteAllData();
                    setConfirmReset(false);
                  }}
                  className="flex-1 min-h-[44px] py-2 px-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                >
                  {t(lang, 'resetDoubleConfirm')}
                </button>
              ) : (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Удалить всё
                </button>
              )}
            </div>
          </div>

          {/* Allowed Worlds + AI Memory Inspector */}
          <div className="rounded-2xl border border-slate-200 p-4 flex flex-col gap-3">
            <h3 className="font-extrabold text-slate-900">Доступные миры и память AI</h3>
            <div className="grid grid-cols-2 gap-1 max-h-36 overflow-y-auto pr-1">
              {WORLDS_LIST.map((w) => {
                const checked = state.settings.allowedWorlds.includes(w.id);
                return (
                  <label
                    key={w.id}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 p-1 rounded hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleWorld(w.id)}
                    />
                    <span className="truncate">{w.ru}</span>
                  </label>
                );
              })}
            </div>

            <div className="border-t border-slate-100 pt-2 flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1">
                  <Brain className="w-3.5 h-3.5 text-violet-600" />
                  Память диалогов ({state.characterMemories.length})
                </span>
                {state.characterMemories.length > 0 && (
                  <button
                    onClick={() =>
                      onUpdateState((prev) => ({ ...prev, characterMemories: [] }))
                    }
                    className="text-[11px] font-bold text-rose-600 cursor-pointer"
                  >
                    Очистить память
                  </button>
                )}
              </div>
              <div className="max-h-24 overflow-y-auto flex flex-col gap-1">
                {state.characterMemories.length === 0 ? (
                  <p className="text-[11px] text-slate-400">История общения пуста.</p>
                ) : (
                  state.characterMemories.slice(-6).map((m) => (
                    <div
                      key={m.id}
                      className="text-[11px] bg-slate-50 rounded-lg px-2 py-1 flex items-center justify-between gap-2"
                    >
                      <span className="truncate text-slate-600">
                        <b>{m.characterId}:</b> {m.summary}
                      </span>
                      <button
                        onClick={() =>
                          onUpdateState((prev) => ({
                            ...prev,
                            characterMemories: prev.characterMemories.filter((x) => x.id !== m.id),
                          }))
                        }
                        className="text-rose-500 font-bold cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
