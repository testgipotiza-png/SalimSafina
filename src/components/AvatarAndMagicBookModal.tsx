import React, { useState } from 'react';
import {
  BookHeart,
  Camera,
  Eye,
  EyeOff,
  Globe,
  Hammer,
  ImagePlus,
  Pickaxe,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserPlus,
  Wand2,
  X,
} from 'lucide-react';
import { WORLDS_LIST } from '../data/localization';
import { audioService } from '../services/audioService';
import { CartoonEmotion } from '../three/characterFactory';
import {
  ChildKey,
  CustomAvatarConfig,
  CustomUserWorld,
  HeroAnimationAction,
  HeroCustomizationState,
  HeroExtraAccessory,
  HeroKey,
  HeroSpecies,
  Language,
  MagicBookEntry,
  SalimToolChoice,
  SeasonType,
  TimeOfDay,
  WeatherType,
  WorldId,
} from '../types/game';
import { CartoonCharacterPortrait } from './CartoonCharacterPortrait';

interface AvatarAndMagicBookModalProps {
  lang: Language;
  initialTab: 'avatar' | 'magic_book' | 'my_worlds';
  activeChild: ChildKey;
  cameraAndPhotoEnabled: boolean;
  avatars: CustomAvatarConfig[];
  activeAvatarId: string;
  heroCustomization: HeroCustomizationState;
  heroEmotion: CartoonEmotion;
  magicBook: MagicBookEntry[];
  customWorlds: CustomUserWorld[];
  currentWorldId: WorldId;
  onUpdateHeroCustomization: (patch: Partial<HeroCustomizationState>) => void;
  onSelectEmotion: (emotion: CartoonEmotion) => void;
  onTriggerHeroAnim: (hero: HeroKey, action: HeroAnimationAction) => void;
  onSaveAvatar: (avatar: CustomAvatarConfig, activate: boolean) => void;
  onSelectActiveAvatar: (avatarId: string) => void;
  onCapture3DPhoto: () => void;
  onDeleteMagicBookEntry: (id: string) => void;
  onCreateCustomWorld: (w: CustomUserWorld) => void;
  onLoadCustomWorld: (w: CustomUserWorld) => void;
  onClose: () => void;
}

const SPECIES_LIST: { id: HeroSpecies; ru: string; kz: string }[] = [
  { id: 'boy', ru: 'Салим (мальчик)', kz: 'Салим (ұл бала)' },
  { id: 'girl', ru: 'Сафина (девочка)', kz: 'Сафина (қыз бала)' },
];

const EMOTION_OPTIONS: { id: CartoonEmotion; ru: string; kz: string; icon: string }[] = [
  { id: 'happy', ru: 'Радость', kz: 'Қуаныш', icon: '😊' },
  { id: 'proud', ru: 'Гордость', kz: 'Мақтаныш', icon: '🌟' },
  { id: 'curious', ru: 'Любопытство', kz: 'Қызығу', icon: '🧐' },
  { id: 'gentle', ru: 'Нежность', kz: 'Мейірім', icon: '💛' },
  { id: 'surprised', ru: 'Удивление', kz: 'Таңдану', icon: '😮' },
  { id: 'thinking', ru: 'Задумчивость', kz: 'Ойлану', icon: '🤔' },
  { id: 'sad', ru: 'Грусть', kz: 'Мұң', icon: '🥺' },
];

const SALIM_TOOL_OPTIONS: { id: SalimToolChoice; ru: string; kz: string }[] = [
  { id: 'auto', ru: 'Авто по миру', kz: 'Әлемге сай авто' },
  { id: 'mini_house', ru: 'Домик-макет', kz: 'Үй макеті' },
  { id: 'hammer', ru: 'Молоток', kz: 'Балға' },
  { id: 'pickaxe', ru: 'Кирка', kz: 'Қайла' },
  { id: 'none', ru: 'Свободные руки', kz: 'Бос қолдар' },
];

const EXTRA_ACCESSORIES: { id: HeroExtraAccessory; ru: string; kz: string }[] = [
  { id: 'none', ru: 'Классический образ', kz: 'Негізгі бейне' },
  { id: 'crown', ru: 'Корона', kz: 'Тәж' },
  { id: 'glasses', ru: 'Очки', kz: 'Көзілдірік' },
  { id: 'wings', ru: 'Крылышки', kz: 'Қанаттар' },
  { id: 'cape', ru: 'Плащ', kz: 'Жамылғы' },
  { id: 'visor', ru: 'Визор', kz: 'Визор' },
  { id: 'helmet', ru: 'Шлем', kz: 'Дулыға' },
];

export const AvatarAndMagicBookModal: React.FC<AvatarAndMagicBookModalProps> = ({
  lang,
  initialTab,
  activeChild,
  cameraAndPhotoEnabled,
  avatars,
  activeAvatarId,
  heroCustomization,
  heroEmotion,
  magicBook,
  customWorlds,
  currentWorldId,
  onUpdateHeroCustomization,
  onSelectEmotion,
  onTriggerHeroAnim,
  onSaveAvatar,
  onSelectActiveAvatar,
  onCapture3DPhoto,
  onDeleteMagicBookEntry,
  onCreateCustomWorld,
  onLoadCustomWorld,
  onClose,
}) => {
  const [tab, setTab] = useState<'avatar' | 'magic_book' | 'my_worlds'>(initialTab);
  const currentActive = avatars.find((a) => a.id === activeAvatarId) ?? avatars[0];

  const [name, setName] = useState(currentActive?.name ?? (activeChild === 'safina' ? 'Сафина' : 'Салим'));
  const [species, setSpecies] = useState<HeroSpecies>(currentActive?.species ?? (activeChild === 'safina' ? 'girl' : 'boy'));
  const [hairStyle, setHairStyle] = useState<CustomAvatarConfig['hairStyle']>(currentActive?.hairStyle ?? 'short');
  const [hairColor, setHairColor] = useState(currentActive?.hairColor ?? '#3B281E');
  const [outfitStyle, setOutfitStyle] = useState<CustomAvatarConfig['outfitStyle']>(currentActive?.outfitStyle ?? 'explorer');
  const [outfitColor, setOutfitColor] = useState(currentActive?.outfitColor ?? '#0284C7');
  const [accessory, setAccessory] = useState<CustomAvatarConfig['accessory']>(currentActive?.accessory ?? 'visor');
  const [voicePreset, setVoicePreset] = useState<CustomAvatarConfig['voicePreset']>(currentActive?.voicePreset ?? 'cheerful');
  const [photoStatus, setPhotoStatus] = useState<string | null>(null);
  const [analyzingPhoto, setAnalyzingPhoto] = useState(false);

  // Custom World Creator state
  const [worldName, setWorldName] = useState(lang === 'kz' ? 'Менің сиқырлы әлемім' : 'Мой волшебный остров');
  const [baseWorldId, setBaseWorldId] = useState<WorldId>(currentWorldId);
  const [weather, setWeather] = useState<WeatherType>('rainbow');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [season, setSeason] = useState<SeasonType>('spring');

  const handleSaveHero = () => {
    audioService.playStarReward();
    const newAv: CustomAvatarConfig = {
      id: `av_${Date.now()}`,
      ownerChild: activeChild,
      name: name.trim() || 'Герой',
      species,
      skinOrBodyColor: '#FDE0C2',
      hairStyle,
      hairColor,
      outfitStyle,
      outfitColor,
      accessory,
      voicePreset,
      voicePitch: voicePreset === 'gentle' ? 1.24 : voicePreset === 'robotic' ? 0.92 : 1.08,
      voiceSpeed: 0.95,
      createdAt: Date.now(),
    };
    onSaveAvatar(newAv, true);
    setPhotoStatus(lang === 'kz' ? 'Кейіпкер стилі сақталды!' : 'Настройки стиля сохранены!');
  };

  const handlePhotoUploadForAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !cameraAndPhotoEnabled) return;
    setAnalyzingPhoto(true);
    setPhotoStatus(null);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        try {
          const res = await fetch('/api/recognize-media', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mode: 'avatar_style', imageDataUrl: dataUrl, language: lang }),
          });
          const data = await res.json();
          if (data.outfitColor) setOutfitColor(data.outfitColor);
          if (data.hairColor) setHairColor(data.hairColor);
          if (data.accessory) setAccessory(data.accessory);
          if (data.hairStyle) setHairStyle(data.hairStyle);
          setPhotoStatus(
            lang === 'kz'
              ? 'Фото стильге айналдырылды (түпнұсқа сақталмайды)!'
              : 'Стиль аватара подобран! Исходное фото нигде не сохраняется.',
          );
          audioService.playMagicSparkle();
        } catch {
          setPhotoStatus('Локальный стиль применён (сервер недоступен)');
        } finally {
          setAnalyzingPhoto(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setAnalyzingPhoto(false);
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="w-full max-w-4xl rounded-3xl bg-[#FFFDF8]/92 shadow-2xl border-2 border-amber-200/90 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-amber-50 border-b border-amber-100">
          <h2 className="text-xl font-extrabold text-slate-900">
            {tab === 'avatar'
              ? lang === 'kz'
                ? 'Салим мен Сафинаны баптау'
                : 'Салим и Сафина — настройка 3D-героев'
              : tab === 'magic_book'
                ? lang === 'kz'
                  ? 'Сиқырлы кітап және фотоальбом'
                  : 'Волшебная книга и фоторежим'
                : lang === 'kz'
                  ? 'Менің жеке әлемдерім'
                  : 'Создатель собственных миров'}
          </h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-2 px-6 pt-4 overflow-x-auto">
          <button
            onClick={() => setTab('avatar')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer ${
              tab === 'avatar' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            {lang === 'kz' ? 'Салим және Сафина' : 'Салим и Сафина'}
          </button>
          <button
            onClick={() => setTab('magic_book')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer ${
              tab === 'magic_book' ? 'bg-pink-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <BookHeart className="w-4 h-4" />
            {lang === 'kz' ? 'Сиқырлы кітап' : 'Волшебная книга'} ({magicBook.length})
          </button>
          <button
            onClick={() => setTab('my_worlds')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer ${
              tab === 'my_worlds' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Globe className="w-4 h-4" />
            {lang === 'kz' ? 'Менің әлемдерім' : 'Мои миры'} ({customWorlds.length})
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex flex-col gap-5">
          {tab === 'avatar' && (
            <>
              {/* Top Hero Switcher + Visibility + Emotion Bar */}
              <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/50 p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-extrabold uppercase tracking-wide text-amber-900">
                      {lang === 'kz' ? 'Басқарылатын кейіпкер:' : 'Активный герой:'}
                    </span>
                    <button
                      onClick={() => {
                        audioService.playClick();
                        onUpdateHeroCustomization({ activeControlledHero: 'safina', showSafina: true });
                      }}
                      className={`min-h-[44px] px-3.5 py-2 rounded-2xl text-xs font-extrabold border-2 flex items-center gap-2 cursor-pointer ${
                        heroCustomization.activeControlledHero === 'safina'
                          ? 'bg-orange-500 text-white border-orange-600 shadow'
                          : 'bg-white text-slate-800 border-slate-200'
                      }`}
                    >
                      <CartoonCharacterPortrait characterId="safina" emotion={heroEmotion} size="sm" />
                      {lang === 'kz' ? 'Сафина' : 'Сафина'}
                    </button>
                    <button
                      onClick={() => {
                        audioService.playClick();
                        onUpdateHeroCustomization({ activeControlledHero: 'salim', showSalim: true });
                      }}
                      className={`min-h-[44px] px-3.5 py-2 rounded-2xl text-xs font-extrabold border-2 flex items-center gap-2 cursor-pointer ${
                        heroCustomization.activeControlledHero === 'salim'
                          ? 'bg-amber-700 text-white border-amber-800 shadow'
                          : 'bg-white text-slate-800 border-slate-200'
                      }`}
                    >
                      <CartoonCharacterPortrait characterId="salim" emotion={heroEmotion} size="sm" />
                      {lang === 'kz' ? 'Салим' : 'Салим'}
                    </button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => {
                        audioService.playClick();
                        const nextSaf = !heroCustomization.showSafina;
                        if (!nextSaf && !heroCustomization.showSalim) return;
                        onUpdateHeroCustomization({ showSafina: nextSaf });
                      }}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1.5 cursor-pointer ${
                        heroCustomization.showSafina
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {heroCustomization.showSafina ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {lang === 'kz' ? 'Сафина көрінеді' : 'Сафина в мире'}
                    </button>
                    <button
                      onClick={() => {
                        audioService.playClick();
                        const nextSal = !heroCustomization.showSalim;
                        if (!nextSal && !heroCustomization.showSafina) return;
                        onUpdateHeroCustomization({ showSalim: nextSal });
                      }}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1.5 cursor-pointer ${
                        heroCustomization.showSalim
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {heroCustomization.showSalim ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {lang === 'kz' ? 'Салим көрінеді' : 'Салим в мире'}
                    </button>
                  </div>
                </div>

                {/* Live Emotions Row */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-extrabold text-slate-700 mr-1">
                    {lang === 'kz' ? 'Көңіл-күй:' : 'Эмоция:'}
                  </span>
                  {EMOTION_OPTIONS.map((em) => (
                    <button
                      key={em.id}
                      onClick={() => {
                        audioService.playClick();
                        onSelectEmotion(em.id);
                      }}
                      className={`min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        heroEmotion === em.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-100'
                      }`}
                    >
                      {em.icon} {lang === 'kz' ? em.kz : em.ru}
                    </button>
                  ))}
                </div>
              </div>

              {/* Two-Column Hero Customization Cards: Safina (left) & Salim (right) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* SAFINA */}
                <div className="rounded-2xl border-2 border-orange-200 bg-orange-50/40 p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <CartoonCharacterPortrait characterId="safina" emotion={heroEmotion} size="sm" />
                      <div>
                        <div className="font-extrabold text-sm text-slate-900">
                          {lang === 'kz' ? 'Сафина (сол жақта)' : 'Сафина'}
                        </div>
                        <div className="text-[11px] font-bold text-orange-700">
                          {lang === 'kz' ? 'Сиқырлы таяқша және сөмке' : 'Волшебный посох и осенняя юбка'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions for Safina */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      onClick={() => {
                        audioService.playMagicSparkle();
                        onTriggerHeroAnim('safina', 'magic_staff');
                      }}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      {lang === 'kz' ? 'Таяқша сиқыры' : 'Сияние посоха'}
                    </button>
                    <button
                      onClick={() => {
                        audioService.playMagicSparkle();
                        onTriggerHeroAnim('safina', 'plant');
                      }}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold cursor-pointer"
                    >
                      🌱 {lang === 'kz' ? 'Отырғызу' : 'Посадить'}
                    </button>
                    <button
                      onClick={() => {
                        audioService.playClick();
                        onTriggerHeroAnim('safina', 'dance');
                      }}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-xs font-extrabold cursor-pointer"
                    >
                      💃 {lang === 'kz' ? 'Би' : 'Танец'}
                    </button>
                    <button
                      onClick={() => {
                        audioService.playClick();
                        onTriggerHeroAnim('safina', 'wave');
                      }}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white border border-orange-200 text-slate-800 text-xs font-extrabold cursor-pointer"
                    >
                      👋 {lang === 'kz' ? 'Сәлем' : 'Помахать'}
                    </button>
                  </div>

                  {/* Safina toggles */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() =>
                        onUpdateHeroCustomization({
                          safina: { ...heroCustomization.safina, showStaff: !heroCustomization.safina.showStaff },
                        })
                      }
                      className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        heroCustomization.safina.showStaff
                          ? 'bg-amber-400 text-slate-950 border-amber-500'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      🪄 {lang === 'kz' ? 'Сиқырлы таяқша' : 'Посох с листом'}
                    </button>
                    <button
                      onClick={() =>
                        onUpdateHeroCustomization({
                          safina: { ...heroCustomization.safina, showBag: !heroCustomization.safina.showBag },
                        })
                      }
                      className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        heroCustomization.safina.showBag
                          ? 'bg-amber-400 text-slate-950 border-amber-500'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      👜 {lang === 'kz' ? 'Шарлы сөмке' : 'Сумочка с шаром'}
                    </button>
                    <button
                      onClick={() =>
                        onUpdateHeroCustomization({
                          safina: {
                            ...heroCustomization.safina,
                            showFlowerOrnaments: !heroCustomization.safina.showFlowerOrnaments,
                          },
                        })
                      }
                      className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        heroCustomization.safina.showFlowerOrnaments
                          ? 'bg-amber-400 text-slate-950 border-amber-500'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      🏵️ {lang === 'kz' ? 'Шаш гүлдері' : 'Цветы в косичках'}
                    </button>
                  </div>

                  {/* Safina color swatches */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-[11px] font-extrabold text-slate-600 mb-1">
                        {lang === 'kz' ? 'Кофта түсі' : 'Цвет туники'}
                      </div>
                      <div className="flex gap-1.5 flex-wrap">
                        {['#F5C428', '#EC4899', '#38BDF8', '#A855F7', '#10B981'].map((c) => (
                          <button
                            key={c}
                            onClick={() =>
                              onUpdateHeroCustomization({
                                safina: { ...heroCustomization.safina, topColorHex: c },
                              })
                            }
                            className={`w-7 h-7 rounded-full border-2 border-white shadow cursor-pointer ${
                              heroCustomization.safina.topColorHex === c ? 'ring-2 ring-slate-900 scale-110' : ''
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-extrabold text-slate-600 mb-1">
                        {lang === 'kz' ? 'Белдемше түсі' : 'Цвет юбки'}
                      </div>
                      <div className="flex gap-1.5 flex-wrap">
                        {['#F97316', '#F43F5E', '#FACC15', '#8B5CF6', '#14B8A6'].map((c) => (
                          <button
                            key={c}
                            onClick={() =>
                              onUpdateHeroCustomization({
                                safina: { ...heroCustomization.safina, skirtColorHex: c },
                              })
                            }
                            className={`w-7 h-7 rounded-full border-2 border-white shadow cursor-pointer ${
                              heroCustomization.safina.skirtColorHex === c ? 'ring-2 ring-slate-900 scale-110' : ''
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-extrabold text-slate-600 mb-1">
                      {lang === 'kz' ? 'Қосымша аксессуар' : 'Доп. аксессуар Сафины'}
                    </div>
                    <select
                      value={heroCustomization.safina.extraAccessory}
                      onChange={(e) =>
                        onUpdateHeroCustomization({
                          safina: {
                            ...heroCustomization.safina,
                            extraAccessory: e.target.value as HeroExtraAccessory,
                          },
                        })
                      }
                      className="w-full h-10 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold"
                    >
                      {EXTRA_ACCESSORIES.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {lang === 'kz' ? acc.kz : acc.ru}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* SALIM */}
                <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/40 p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <CartoonCharacterPortrait characterId="salim" emotion={heroEmotion} size="sm" />
                      <div>
                        <div className="font-extrabold text-sm text-slate-900">
                          {lang === 'kz' ? 'Салим (оң жақта)' : 'Салим'}
                        </div>
                        <div className="text-[11px] font-bold text-amber-800">
                          {lang === 'kz' ? 'Шебер жилеті, белбеу және үй макеті' : 'Жилет мастера, инструменты и макет дома'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions for Salim */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      onClick={() => {
                        audioService.playCraftSuccess();
                        onTriggerHeroAnim('salim', 'hammer');
                      }}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Hammer className="w-3.5 h-3.5" />
                      {lang === 'kz' ? 'Балға' : 'Молоток'}
                    </button>
                    <button
                      onClick={() => {
                        audioService.playMiningHit();
                        onTriggerHeroAnim('salim', 'pickaxe');
                      }}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pickaxe className="w-3.5 h-3.5" />
                      {lang === 'kz' ? 'Қайла' : 'Кирка'}
                    </button>
                    <button
                      onClick={() => {
                        audioService.playMagicSparkle();
                        onTriggerHeroAnim('salim', 'carry');
                      }}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
                    >
                      🏡 {lang === 'kz' ? 'Үй макеті' : 'Макет дома'}
                    </button>
                    <button
                      onClick={() => {
                        audioService.playClick();
                        onTriggerHeroAnim('salim', 'think');
                      }}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-slate-800 text-xs font-extrabold cursor-pointer"
                    >
                      🤔 {lang === 'kz' ? 'Ойлану' : 'Думать'}
                    </button>
                  </div>

                  {/* Salim toggles */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() =>
                        onUpdateHeroCustomization({
                          salim: { ...heroCustomization.salim, showVest: !heroCustomization.salim.showVest },
                        })
                      }
                      className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        heroCustomization.salim.showVest
                          ? 'bg-amber-400 text-slate-950 border-amber-500'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      🦺 {lang === 'kz' ? 'Жилет' : 'Жилет'}
                    </button>
                    <button
                      onClick={() =>
                        onUpdateHeroCustomization({
                          salim: { ...heroCustomization.salim, showToolBelt: !heroCustomization.salim.showToolBelt },
                        })
                      }
                      className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        heroCustomization.salim.showToolBelt
                          ? 'bg-amber-400 text-slate-950 border-amber-500'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      🧰 {lang === 'kz' ? 'Құрал белбеуі' : 'Пояс мастера'}
                    </button>
                    <button
                      onClick={() =>
                        onUpdateHeroCustomization({
                          salim: { ...heroCustomization.salim, showKneePads: !heroCustomization.salim.showKneePads },
                        })
                      }
                      className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        heroCustomization.salim.showKneePads
                          ? 'bg-amber-400 text-slate-950 border-amber-500'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      🛡️ {lang === 'kz' ? 'Тізеқап' : 'Наколенники'}
                    </button>
                  </div>

                  {/* Salim held item selector */}
                  <div>
                    <div className="text-[11px] font-extrabold text-slate-600 mb-1">
                      {lang === 'kz' ? 'Қолдағы зат' : 'Предмет в руках Салима'}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {SALIM_TOOL_OPTIONS.map((tool) => (
                        <button
                          key={tool.id}
                          onClick={() =>
                            onUpdateHeroCustomization({
                              salim: { ...heroCustomization.salim, heldTool: tool.id },
                            })
                          }
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                            heroCustomization.salim.heldTool === tool.id
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {lang === 'kz' ? tool.kz : tool.ru}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Salim color swatches */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="text-[11px] font-extrabold text-slate-600 mb-1">
                        {lang === 'kz' ? 'Көйлек түсі' : 'Цвет рубашки'}
                      </div>
                      <div className="flex gap-1.5 flex-wrap">
                        {['#F7F3EA', '#E0F2FE', '#FEF3C7', '#DCFCE7', '#F3E8FF'].map((c) => (
                          <button
                            key={c}
                            onClick={() =>
                              onUpdateHeroCustomization({
                                salim: { ...heroCustomization.salim, shirtColorHex: c },
                              })
                            }
                            className={`w-7 h-7 rounded-full border-2 border-slate-300 shadow cursor-pointer ${
                              heroCustomization.salim.shirtColorHex === c ? 'ring-2 ring-slate-900 scale-110' : ''
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-extrabold text-slate-600 mb-1">
                        {lang === 'kz' ? 'Жилет түсі' : 'Цвет жилета'}
                      </div>
                      <div className="flex gap-1.5 flex-wrap">
                        {['#7D4E2D', '#0284C7', '#334155', '#B45309', '#166534'].map((c) => (
                          <button
                            key={c}
                            onClick={() =>
                              onUpdateHeroCustomization({
                                salim: { ...heroCustomization.salim, vestColorHex: c },
                              })
                            }
                            className={`w-7 h-7 rounded-full border-2 border-white shadow cursor-pointer ${
                              heroCustomization.salim.vestColorHex === c ? 'ring-2 ring-slate-900 scale-110' : ''
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-extrabold text-slate-600 mb-1">
                      {lang === 'kz' ? 'Қосымша аксессуар' : 'Доп. аксессуар Салима'}
                    </div>
                    <select
                      value={heroCustomization.salim.extraAccessory}
                      onChange={(e) =>
                        onUpdateHeroCustomization({
                          salim: {
                            ...heroCustomization.salim,
                            extraAccessory: e.target.value as HeroExtraAccessory,
                          },
                        })
                      }
                      className="w-full h-10 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold"
                    >
                      {EXTRA_ACCESSORIES.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {lang === 'kz' ? acc.kz : acc.ru}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Legacy Preset / Photo Style Studio (preserved inside collapsible panel) */}
              <details className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <summary className="text-xs font-extrabold text-slate-700 cursor-pointer select-none">
                  {lang === 'kz'
                    ? 'Қосымша профиль стильдері мен фото-баптау'
                    : 'Дополнительные профили голоса и стиль по фото'}
                </summary>
                <div className="mt-3 flex flex-col gap-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-3">
                      <label className="text-xs font-extrabold text-slate-600 flex flex-col gap-1">
                        {lang === 'kz' ? 'Кейіпкер аты' : 'Имя профиля'}
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold"
                        />
                      </label>

                      <div className="grid grid-cols-2 gap-1.5">
                        {SPECIES_LIST.map((sp) => (
                          <button
                            key={sp.id}
                            onClick={() => setSpecies(sp.id)}
                            className={`py-2 px-2 rounded-xl text-xs font-bold border cursor-pointer ${
                              species === sp.id ? 'bg-violet-600 text-white border-violet-700' : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            {lang === 'kz' ? sp.kz : sp.ru}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={hairStyle}
                          onChange={(e) => setHairStyle(e.target.value as CustomAvatarConfig['hairStyle'])}
                          className="w-full h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold"
                        >
                          <option value="short">Короткая</option>
                          <option value="buns">Пучки</option>
                          <option value="curly">Волнистая</option>
                          <option value="helmet">Скафандр</option>
                          <option value="crest">Гребень</option>
                        </select>
                        <select
                          value={accessory}
                          onChange={(e) => setAccessory(e.target.value as CustomAvatarConfig['accessory'])}
                          className="w-full h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold"
                        >
                          <option value="none">Без аксессуара</option>
                          <option value="crown">Корона</option>
                          <option value="visor">Визор</option>
                          <option value="glasses">Очки</option>
                          <option value="wings">Крылья</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3">
                      <div className="flex gap-2 flex-wrap">
                        {['#0284C7', '#EC4899', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'].map((c) => (
                          <button
                            key={c}
                            onClick={() => setOutfitColor(c)}
                            className={`w-8 h-8 rounded-full border-2 border-white shadow cursor-pointer ${
                              outfitColor === c ? 'ring-2 ring-slate-900 scale-110' : ''
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={outfitStyle}
                          onChange={(e) => setOutfitStyle(e.target.value as CustomAvatarConfig['outfitStyle'])}
                          className="w-full h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold"
                        >
                          <option value="explorer">Исследователь</option>
                          <option value="fairy_dress">Волшебное платье</option>
                          <option value="astronaut">Космонавт</option>
                          <option value="engineer">Инженер</option>
                          <option value="princess">Королевский</option>
                        </select>
                        <select
                          value={voicePreset}
                          onChange={(e) => setVoicePreset(e.target.value as CustomAvatarConfig['voicePreset'])}
                          className="w-full h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold"
                        >
                          <option value="cheerful">Весёлый</option>
                          <option value="gentle">Нежный</option>
                          <option value="curious">Любознательный</option>
                          <option value="robotic">Робот</option>
                        </select>
                      </div>

                      <div className="rounded-2xl border border-violet-200 bg-violet-50/60 p-3 flex flex-col gap-2">
                        <div className="text-xs font-extrabold text-violet-950 flex items-center gap-1.5">
                          <ImagePlus className="w-4 h-4" />
                          My Magic Avatar (по фото с разрешения родителя)
                        </div>
                        {cameraAndPhotoEnabled ? (
                          <label className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white border border-violet-300 text-xs font-bold text-violet-800 cursor-pointer hover:bg-violet-100">
                            <Camera className="w-4 h-4" />
                            {analyzingPhoto ? 'Подбираем цвета стиля...' : 'Выбрать фото для стиля аватара'}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handlePhotoUploadForAvatar}
                              className="hidden"
                            />
                          </label>
                        ) : (
                          <div className="text-[11px] font-semibold text-amber-800 flex items-center gap-1.5">
                            <ShieldAlert className="w-4 h-4 shrink-0" />
                            Включите «Фото для аватара» в Родительской панели, чтобы использовать эту функцию.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {photoStatus && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-bold text-emerald-800">
                      {photoStatus}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex gap-2 flex-wrap">
                      {avatars.map((av) => (
                        <button
                          key={av.id}
                          onClick={() => onSelectActiveAvatar(av.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                            av.id === activeAvatarId
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {av.name}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={handleSaveHero}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-sm cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      {lang === 'kz' ? 'Сақтау' : 'Сохранить стиль'}
                    </button>
                  </div>
                </div>
              </details>
            </>
          )}

          {tab === 'magic_book' && (
            <>
              <div className="flex items-center justify-between bg-pink-50 border border-pink-100 rounded-2xl p-4">
                <div>
                  <div className="font-extrabold text-slate-900 text-sm">
                    {lang === 'kz' ? '3D Фоторежим' : 'Семейный 3D-фотоаппарат'}
                  </div>
                  <div className="text-xs text-slate-600">
                    {lang === 'kz'
                      ? 'Қазіргі 3D сахнаны сиқырлы кітапқа сақтау'
                      : 'Сделайте снимок героев и построек — он сохранится в Волшебной книге!'}
                  </div>
                </div>
                <button
                  onClick={() => {
                    audioService.playStarReward();
                    onCapture3DPhoto();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-sm cursor-pointer shrink-0"
                >
                  <Camera className="w-4 h-4" />
                  {lang === 'kz' ? 'Суретке түсіру' : 'Сделать фото'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {magicBook.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-slate-200 overflow-hidden bg-white flex flex-col"
                  >
                    {entry.dataUrl ? (
                      <img src={entry.dataUrl} alt={entry.title} className="w-full h-36 object-cover bg-slate-100" />
                    ) : (
                      <div className="w-full h-24 bg-gradient-to-br from-sky-100 to-pink-100 flex items-center justify-center">
                        <Sparkles className="w-7 h-7 text-pink-500" />
                      </div>
                    )}
                    <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="font-extrabold text-xs text-slate-900">{entry.title}</div>
                        <div className="text-[11px] text-slate-500">{entry.note}</div>
                      </div>
                      <button
                        onClick={() => onDeleteMagicBookEntry(entry.id)}
                        className="self-end inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        {lang === 'kz' ? 'Өшіру' : 'Удалить'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'my_worlds' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 flex flex-col gap-3">
                <div className="font-extrabold text-sm text-emerald-950">
                  {lang === 'kz' ? 'Жаңа әлем құру' : 'Создать свой волшебный мир'}
                </div>
                <input
                  type="text"
                  value={worldName}
                  onChange={(e) => setWorldName(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={baseWorldId}
                    onChange={(e) => setBaseWorldId(e.target.value as WorldId)}
                    className="h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold"
                  >
                    {WORLDS_LIST.map((w) => (
                      <option key={w.id} value={w.id}>
                        {lang === 'kz' ? w.kz : w.ru}
                      </option>
                    ))}
                  </select>
                  <select
                    value={weather}
                    onChange={(e) => setWeather(e.target.value as WeatherType)}
                    className="h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold"
                  >
                    <option value="sunny">Солнечно</option>
                    <option value="rainbow">Радуга</option>
                    <option value="rain">Добрый дождик</option>
                    <option value="snow">Снежок</option>
                    <option value="aurora">Северное сияние</option>
                  </select>
                  <select
                    value={timeOfDay}
                    onChange={(e) => setTimeOfDay(e.target.value as TimeOfDay)}
                    className="h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold"
                  >
                    <option value="day">День</option>
                    <option value="dawn">Рассвет</option>
                    <option value="sunset">Закат</option>
                    <option value="night">Ночь с фонарями</option>
                  </select>
                  <select
                    value={season}
                    onChange={(e) => setSeason(e.target.value as SeasonType)}
                    className="h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold"
                  >
                    <option value="spring">Весна</option>
                    <option value="summer">Лето</option>
                    <option value="autumn">Осень</option>
                    <option value="winter">Зима</option>
                  </select>
                </div>
                <button
                  onClick={() => {
                    audioService.playStarReward();
                    const created: CustomUserWorld = {
                      id: `cw_${Date.now()}`,
                      name: worldName.trim() || 'Мой мир',
                      baseWorldId,
                      weather,
                      timeOfDay,
                      season,
                      createdAt: Date.now(),
                    };
                    onCreateCustomWorld(created);
                    onLoadCustomWorld(created);
                    onClose();
                  }}
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm cursor-pointer"
                >
                  {lang === 'kz' ? 'Сақтау және ашу' : 'Сохранить и отправиться в свой мир'}
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <div className="text-xs font-extrabold text-slate-500">
                  {lang === 'kz' ? 'Сақталған әлемдер' : 'Сохранённые пользовательские миры'}
                </div>
                {customWorlds.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                    Создайте первый собственный мир слева!
                  </div>
                ) : (
                  customWorlds.map((cw) => (
                    <button
                      key={cw.id}
                      onClick={() => {
                        onLoadCustomWorld(cw);
                        onClose();
                      }}
                      className="p-3 rounded-2xl border border-slate-200 hover:border-emerald-400 text-left cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <div className="font-extrabold text-sm text-slate-900">{cw.name}</div>
                        <div className="text-xs text-slate-500">
                          {cw.weather} · {cw.timeOfDay} · {cw.season}
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold">
                        Открыть
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
