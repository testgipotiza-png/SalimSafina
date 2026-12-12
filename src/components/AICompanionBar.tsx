import React, { useEffect, useRef, useState } from 'react';
import { Mic, Send, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { ORIGINAL_CHARACTERS } from '../data/campaignAndCharacters';
import { t } from '../data/localization';
import { audioService } from '../services/audioService';
import { CartoonEmotion } from '../three/characterFactory';
import {
  AIActionResult,
  CharacterMemoryItem,
  Language,
  PlayMode,
  WorldId,
} from '../types/game';
import { CartoonCharacterPortrait } from './CartoonCharacterPortrait';

interface AIGameContext {
  worldStage?: number;
  blocksCount?: number;
  settledAnimalsCount?: number;
  equippedToolId?: string | null;
  lastMistake?: string | null;
}

interface AICompanionBarProps {
  lang: Language;
  playMode: PlayMode;
  worldId: WorldId;
  childName: string;
  micEnabled: boolean;
  aiDifficulty: 'gentle' | 'balanced' | 'curious';
  memories: CharacterMemoryItem[];
  gameContext?: AIGameContext;
  onSaveMemory: (characterId: string, summary: string) => void;
  onSpeakingChange: (speaking: boolean) => void;
  onEmotionChange?: (emotion: CartoonEmotion) => void;
  onExecuteAction: (result: AIActionResult) => void;
  onClose: () => void;
}

const EMOTION_BADGE_LABELS: Record<CartoonEmotion, { ru: string; kz: string }> = {
  happy: { ru: 'Радость', kz: 'Қуаныш' },
  curious: { ru: 'Любопытство', kz: 'Қызығу' },
  proud: { ru: 'Гордость', kz: 'Мақтаныш' },
  gentle: { ru: 'Доброта', kz: 'Мейірім' },
  surprised: { ru: 'Удивление', kz: 'Таңдану' },
  thinking: { ru: 'Задумчивость', kz: 'Ойлану' },
  sad: { ru: 'Сочувствие', kz: 'Қамқорлық' },
};

export const AICompanionBar: React.FC<AICompanionBarProps> = ({
  lang,
  playMode,
  worldId,
  childName,
  micEnabled,
  aiDifficulty,
  memories,
  gameContext,
  onSaveMemory,
  onSpeakingChange,
  onEmotionChange,
  onExecuteAction,
  onClose,
}) => {
  const defaultCharId = playMode === 'safina' ? 'lumi' : 'rex';
  const [selectedCharId, setSelectedCharId] = useState(defaultCharId);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const [revealedChars, setRevealedChars] = useState(0);
  const [emotion, setEmotion] = useState<CartoonEmotion>('happy');
  const [isTalking, setIsTalking] = useState(false);
  const [mutedSpeech, setMutedSpeech] = useState(false);
  const lastReplyIdxRef = useRef<Record<string, number>>({});

  const visibleFriends =
    playMode === 'safina'
      ? ORIGINAL_CHARACTERS.filter((c) => c.owner === 'safina')
      : playMode === 'salim'
        ? ORIGINAL_CHARACTERS.filter((c) => c.owner === 'salim')
        : ORIGINAL_CHARACTERS;

  const activeChar =
    ORIGINAL_CHARACTERS.find((c) => c.id === selectedCharId) ?? ORIGINAL_CHARACTERS[0];

  const quickPrompts =
    playMode === 'safina'
      ? lang === 'kz'
        ? ['Сәлем!', 'Билейік!', 'Көбелек көрсет', 'Ән айтайық']
        : ['Привет, подружка!', 'Давай потанцуем!', 'Покажи цветочки', 'Споём песенку!']
      : lang === 'kz'
        ? ['Билейік!', 'Кран салайық!', 'Динозавр көрсет', 'Көмектесші']
        : ['Давай построим кран!', 'Превратись в робота!', 'Полетим в космос!', 'Давай потанцуем!'];

  // Greet automatically with warm character line when opening or switching characters
  useEffect(() => {
    const pool = lang === 'kz' ? activeChar.offlineRepliesKz : activeChar.offlineRepliesRu;
    const prev = lastReplyIdxRef.current[activeChar.id] ?? -1;
    const nextIdx = (prev + 1) % pool.length;
    lastReplyIdxRef.current[activeChar.id] = nextIdx;
    setReply(pool[nextIdx]);
    setRevealedChars(0);
    setEmotion('happy');
    onEmotionChange?.('happy');
  }, [activeChar.id, lang]);

  // Smooth progressive text reveal with subtle cartoon speech chimes
  useEffect(() => {
    if (!reply) return;
    if (revealedChars >= reply.length) {
      setIsTalking(false);
      onSpeakingChange(false);
      return;
    }

    setIsTalking(true);
    onSpeakingChange(true);

    const stepSize = 2;
    const timer = window.setTimeout(() => {
      const nextCount = Math.min(reply.length, revealedChars + stepSize);
      setRevealedChars(nextCount);
      if (!mutedSpeech && nextCount % 6 === 0 && nextCount < reply.length) {
        audioService.playDialogueBlip(activeChar.voicePitch);
      }
    }, 28);

    return () => window.clearTimeout(timer);
  }, [reply, revealedChars, mutedSpeech, activeChar.voicePitch, onSpeakingChange]);

  const applyEmotion = (next: CartoonEmotion) => {
    setEmotion(next);
    onEmotionChange?.(next);
  };

  const speakResponse = (text: string, nextEmotion: CartoonEmotion = 'happy') => {
    applyEmotion(nextEmotion);
    setReply(text);
    setRevealedChars(0);
    if (!mutedSpeech) {
      audioService.speak(text, lang, activeChar.voiceRate, activeChar.voicePitch, (spk) => {
        setIsTalking(spk);
        onSpeakingChange(spk);
      });
    }
  };

  const triggerVariedLocalReply = (nextEmotion: CartoonEmotion = 'happy') => {
    if (gameContext?.lastMistake) {
      const gentleCheer =
        lang === 'kz'
          ? `Ештеңе етпейді! "${gameContext.lastMistake}" — бұл да қызық оқиға, қайтадан көрейік!`
          : `Хи-хи, ничего страшного! Ошибки помогают строить ещё лучше — давай попробуем рядышком!`;
      speakResponse(gentleCheer, 'gentle');
      return;
    }
    if ((gameContext?.blocksCount ?? 0) >= 3 && Math.random() < 0.45) {
      const builderNote =
        lang === 'kz'
          ? `Уау, ${gameContext?.blocksCount} блок қойдың! Тамаша сарай шығып жатыр!`
          : `Ого, у тебя уже ${gameContext?.blocksCount} блоков! Получается настоящий сказочный город!`;
      speakResponse(builderNote, 'proud');
      return;
    }
    const pool = lang === 'kz' ? activeChar.offlineRepliesKz : activeChar.offlineRepliesRu;
    const prev = lastReplyIdxRef.current[activeChar.id] ?? 0;
    const nextIdx = (prev + 1) % pool.length;
    lastReplyIdxRef.current[activeChar.id] = nextIdx;
    speakResponse(pool[nextIdx], nextEmotion);
  };

  const sendPrompt = async (textToSend: string, hintEmotion: CartoonEmotion = 'curious') => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    applyEmotion('thinking');

    const charMemories = memories
      .filter((m) => m.characterId === activeChar.id)
      .slice(-3)
      .map((m) => m.summary);

    try {
      const res = await fetch('/api/ai-companion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childKey: playMode,
          characterId: activeChar.id,
          language: lang,
          worldId,
          prompt: trimmed,
          childName,
          difficulty: aiDifficulty,
          memoryContext: charMemories,
          gameContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        triggerVariedLocalReply(hintEmotion);
        return;
      }
      const nextEmotion: CartoonEmotion =
        data.emotion && ['happy', 'curious', 'proud', 'gentle', 'surprised', 'thinking', 'sad'].includes(data.emotion)
          ? data.emotion
          : hintEmotion;
      speakResponse(data.replyText, nextEmotion);
      onSaveMemory(activeChar.id, `${childName}: ${trimmed.slice(0, 60)}`);
      onExecuteAction(data);
      setInput('');
    } catch {
      triggerVariedLocalReply(hintEmotion);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceMic = () => {
    if (!micEnabled) return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      speakResponse(
        lang === 'kz'
          ? 'Батырманы басып сөйлесейік — мен бәрін естіп тұрмын!'
          : 'Нажми любую кнопку ниже или напиши — я с радостью отвечу!',
        'gentle',
      );
      return;
    }

    try {
      const rec = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      rec.lang = lang === 'kz' ? 'kk-KZ' : 'ru-RU';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setListening(true);
      applyEmotion('curious');
      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript;
        if (spoken) {
          setInput(spoken);
          sendPrompt(spoken, 'happy');
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const visibleReplyText = reply ? reply.slice(0, revealedChars) : '';
  const isRevealing = reply !== null && revealedChars < reply.length;

  return (
    <div className="fixed inset-x-0 bottom-24 z-25 flex justify-center px-3 sm:px-4 pointer-events-none">
      <div className="glass-panel w-full max-w-2xl rounded-[30px] p-3.5 sm:p-4 pointer-events-auto flex flex-col gap-3">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="w-3.5 h-3.5 rounded-full shrink-0 border-2 border-white shadow-sm"
              style={{ backgroundColor: activeChar.colorHex }}
            />
            <span className="font-display font-extrabold text-white text-sm sm:text-base">
              {lang === 'kz' ? `${activeChar.nameKz} · ${activeChar.roleKz}` : `${activeChar.nameRu} · ${activeChar.roleRu}`}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/45 text-amber-200 text-[11px] font-extrabold">
              {lang === 'kz' ? EMOTION_BADGE_LABELS[emotion].kz : EMOTION_BADGE_LABELS[emotion].ru}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                audioService.playClick();
                const nextMuted = !mutedSpeech;
                setMutedSpeech(nextMuted);
                if (nextMuted) {
                  audioService.stopSpeaking();
                  onSpeakingChange(false);
                }
              }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer border transition-transform active:translate-y-0.5 ${
                mutedSpeech
                  ? 'bg-rose-500/25 border-rose-300/40 text-rose-200'
                  : 'bg-sky-500/25 border-sky-300/40 text-sky-200'
              }`}
              title={lang === 'kz' ? 'Дауысты өшіру/қосу' : 'Включить или выключить голос'}
            >
              {mutedSpeech ? <VolumeX className="w-4 h-4 live-icon" /> : <Volume2 className="w-4 h-4 live-icon" />}
            </button>
            <button
              onClick={() => {
                audioService.stopSpeaking();
                onSpeakingChange(false);
                onClose();
              }}
              className="w-8 h-8 rounded-xl bg-white/12 hover:bg-white/22 border border-white/20 flex items-center justify-center text-slate-100 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4 live-icon" />
            </button>
          </div>
        </div>

        {/* Living Animated Character Portrait + Cartoon Speech Bubble */}
        <div className="flex items-center gap-3 sm:gap-4">
          <CartoonCharacterPortrait
            characterId={activeChar.id}
            emotion={emotion}
            isSpeaking={isTalking || isRevealing}
            size="lg"
          />

          <div
            onClick={() => {
              if (reply && isRevealing) {
                setRevealedChars(reply.length);
              } else {
                audioService.playClick();
                triggerVariedLocalReply('happy');
              }
            }}
            className="relative flex-1 rounded-2xl bg-white/10 border border-sky-300/35 px-4 py-3 cursor-pointer hover:bg-white/16 transition-colors"
            title={lang === 'kz' ? 'Мәтінді толық ашу немесе жалғастыру' : 'Нажми, чтобы дочитать сразу или услышать ещё'}
          >
            <p className="text-sm sm:text-base font-extrabold text-slate-50 leading-snug min-h-[2.6rem]">
              {visibleReplyText}
              {isRevealing && <span className="inline-block w-1.5 h-4 ml-1 bg-amber-300 rounded-full align-middle" />}
            </p>
            <div className="mt-1.5 flex items-center justify-between text-[11px] font-bold text-sky-200">
              <span>
                {isRevealing
                  ? lang === 'kz'
                    ? 'Басып толық оқы...'
                    : 'Нажми на облачко, чтобы открыть сразу...'
                  : lang === 'kz'
                    ? 'Тағы есту үшін облачконы бас!'
                    : 'Нажми на облачко, чтобы поболтать ещё!'}
              </span>
              <Sparkles className="w-3.5 h-3.5 text-amber-300 live-icon" />
            </div>
          </div>
        </div>

        {/* 2-way Interactive Reply Choices */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => {
              audioService.playClick();
              triggerVariedLocalReply('proud');
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 border-b-[3px] border-amber-600 text-slate-950 text-xs font-black cursor-pointer active:translate-y-0.5 whitespace-nowrap"
          >
            {lang === 'kz' ? 'Жалғастырайық!' : 'Продолжить приключение!'}
          </button>
          <button
            onClick={() => {
              audioService.playClick();
              sendPrompt(
                lang === 'kz' ? 'Сиқырлы құпия айтшы!' : 'Расскажи добрый секрет этого мира!',
                'surprised',
              );
            }}
            className="px-3 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 border-b-[3px] border-emerald-600 text-slate-950 text-xs font-black cursor-pointer active:translate-y-0.5 whitespace-nowrap"
          >
            {lang === 'kz' ? 'Құпия айт!' : 'Расскажи секрет!'}
          </button>
          <button
            onClick={() => {
              audioService.playClick();
              onExecuteAction({
                replyText: '',
                characterId: activeChar.id,
                emotion: 'happy',
                actionType: 'dance',
                actionTarget: '',
              });
              triggerVariedLocalReply('happy');
            }}
            className="px-3 py-1.5 rounded-xl bg-pink-500 hover:bg-pink-400 border-b-[3px] border-pink-700 text-white text-xs font-black cursor-pointer active:translate-y-0.5 whitespace-nowrap"
          >
            {lang === 'kz' ? 'Бірге билейік!' : 'Потанцуем!'}
          </button>
          <button
            onClick={() => {
              audioService.playClick();
              sendPrompt(
                lang === 'kz'
                  ? 'Рюкзактағы қай құралды қолдансам болады?'
                  : 'Какой инструмент из рюкзака лучше всего поможет здесь?',
                'curious',
              );
            }}
            className="px-3 py-1.5 rounded-xl bg-sky-400 hover:bg-sky-300 border-b-[3px] border-sky-600 text-slate-950 text-xs font-black cursor-pointer active:translate-y-0.5 whitespace-nowrap"
          >
            {lang === 'kz' ? 'Рюкзак кеңесі' : 'Совет рюкзака'}
          </button>
        </div>

        {/* 12 Original Friends Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {visibleFriends.map((ch) => (
            <button
              key={ch.id}
              onClick={() => {
                audioService.playClick();
                setSelectedCharId(ch.id);
              }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 border cursor-pointer flex items-center gap-1.5 transition-transform active:scale-95 ${
                activeChar.id === ch.id
                  ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-sm'
                  : 'bg-white/10 text-slate-100 border-white/18 hover:bg-white/20'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ch.colorHex }} />
              {lang === 'kz' ? ch.nameKz : ch.nameRu}
            </button>
          ))}
        </div>

        {/* Contextual Action Prompts */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {quickPrompts.map((qp) => (
            <button
              key={qp}
              onClick={() => sendPrompt(qp, 'happy')}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/18 text-slate-100 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {qp}
            </button>
          ))}
        </div>

        {playMode !== 'safina' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input, 'curious');
            }}
            className="flex items-center gap-2"
          >
            {micEnabled && (
              <button
                type="button"
                onClick={handleVoiceMic}
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 cursor-pointer border-b-[3px] ${
                  listening
                    ? 'bg-rose-500 border-rose-700 text-white'
                    : 'bg-sky-500/25 border-sky-400/40 text-sky-200 hover:bg-sky-500/35'
                }`}
                aria-label="Voice input"
              >
                <Mic className="w-5 h-5 live-icon" />
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? t(lang, 'listening') : t(lang, 'speakPrompt')}
              className="flex-1 h-11 rounded-xl border border-white/22 bg-white/10 px-3.5 text-sm font-bold text-white placeholder:text-slate-300 focus:outline-none focus:border-sky-400"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="h-11 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 border-b-[3px] border-sky-700 disabled:opacity-40 text-white font-black text-sm inline-flex items-center gap-1.5 cursor-pointer active:translate-y-0.5 whitespace-nowrap"
            >
              <Send className="w-4 h-4 live-icon" />
              {t(lang, 'send')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
