import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Volume2, X } from 'lucide-react';
import { DINO_ENCYCLOPEDIA } from '../data/worldsData';
import { audioService } from '../services/audioService';
import { Language } from '../types/game';
import { CartoonCharacterPortrait } from './CartoonCharacterPortrait';

interface DinoEncyclopediaModalProps {
  lang: Language;
  onRewardStar: (count: number, reason: string) => void;
  onClose: () => void;
}

const DINO_QUIZ = [
  {
    qRu: 'У какого динозавра три рога и большой воротник?',
    qKz: 'Қай динозаврдың үш мүйізі мен үлкен жағасы бар?',
    answerId: 'triceratops',
    options: ['tyrannosaurus', 'triceratops', 'pteranodon'],
  },
  {
    qRu: 'Какой динозавр носит прочный панцирь и булаву на хвосте?',
    qKz: 'Қай динозаврдың сауыты мен құйрығында шоқпары бар?',
    answerId: 'ankylosaurus',
    options: ['ankylosaurus', 'brachiosaurus', 'velociraptor'],
  },
  {
    qRu: 'Кто самый высокий и достаёт листья с верхушек деревьев?',
    qKz: 'Ең биік әрі ағаштың басынан жапырақ жейтін қай динозавр?',
    answerId: 'brachiosaurus',
    options: ['stegosaurus', 'brachiosaurus', 'tyrannosaurus'],
  },
];

function renderCartoonDinoSvg(dinoId: string, colorHex: string) {
  return (
    <svg viewBox="0 0 100 100" className="w-20 h-20 rounded-2xl border-2 border-white shadow-md bg-emerald-100 shrink-0">
      <rect width="100" height="100" fill="#ECFDF5" />
      <ellipse cx="52" cy="84" rx="28" ry="6" fill="#A7F3D0" />
      {/* Tail & Body */}
      <path d="M18,68 Q34,54 50,58 Q66,60 66,76 L26,76 Z" fill={colorHex} stroke="#064E3B" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Tail Club for Ankylosaurus */}
      {dinoId === 'ankylosaurus' && (
        <>
          <circle cx="16" cy="68" r="6.5" fill="#FDE047" stroke="#064E3B" strokeWidth="2" />
          <path d="M32,57 L36,48 L42,57 L48,47 L54,58 L60,49 L64,59" fill="#F59E0B" stroke="#064E3B" strokeWidth="1.5" />
        </>
      )}
      {/* Legs */}
      <rect x="38" y="70" width="9" height="14" rx="4" fill={colorHex} stroke="#064E3B" strokeWidth="2" />
      <rect x="54" y="70" width="9" height="14" rx="4" fill={colorHex} stroke="#064E3B" strokeWidth="2" />
      {/* Neck & Head */}
      {dinoId === 'brachiosaurus' ? (
        <path d="M56,62 Q62,36 66,26 Q78,24 80,32 Q74,38 66,38" fill={colorHex} stroke="#064E3B" strokeWidth="2.5" strokeLinejoin="round" />
      ) : dinoId === 'velociraptor' ? (
        <>
          <path d="M54,58 L66,42 L83,45 L72,53 Z" fill={colorHex} stroke="#064E3B" strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="58,39 66,31 68,41" fill="#F97316" stroke="#064E3B" strokeWidth="1.5" />
        </>
      ) : (
        <circle cx="67" cy="45" r="14" fill={colorHex} stroke="#064E3B" strokeWidth="2.5" />
      )}
      {/* Horns or plates */}
      {dinoId === 'triceratops' && (
        <>
          <polygon points="68,36 82,28 73,41" fill="#FDE047" stroke="#064E3B" strokeWidth="1.8" />
          <path d="M52,33 Q58,25 64,34" fill={colorHex} stroke="#064E3B" strokeWidth="2.5" />
        </>
      )}
      {dinoId === 'stegosaurus' && (
        <>
          <polygon points="34,55 39,43 45,54" fill="#FBBF24" stroke="#064E3B" strokeWidth="1.5" />
          <polygon points="45,54 51,42 57,54" fill="#F59E0B" stroke="#064E3B" strokeWidth="1.5" />
        </>
      )}
      {dinoId === 'pteranodon' && (
        <path d="M28,46 Q46,24 62,48 Q46,44 28,46 Z" fill="#38BDF8" stroke="#064E3B" strokeWidth="2" />
      )}
      {/* Cute cartoon eye */}
      <circle
        cx={dinoId === 'brachiosaurus' ? 71 : dinoId === 'velociraptor' ? 72 : 71}
        cy={dinoId === 'brachiosaurus' ? 29 : dinoId === 'velociraptor' ? 45 : 42}
        r="3.8"
        fill="#FFFFFF"
      />
      <circle
        cx={dinoId === 'brachiosaurus' ? 72 : dinoId === 'velociraptor' ? 73 : 72}
        cy={dinoId === 'brachiosaurus' ? 29 : dinoId === 'velociraptor' ? 45 : 42}
        r="2.2"
        fill="#0F172A"
      />
      <circle
        cx={dinoId === 'brachiosaurus' ? 71.2 : dinoId === 'velociraptor' ? 72.2 : 71.2}
        cy={dinoId === 'brachiosaurus' ? 28.2 : dinoId === 'velociraptor' ? 44.2 : 41.2}
        r="0.9"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export const DinoEncyclopediaModal: React.FC<DinoEncyclopediaModalProps> = ({
  lang,
  onRewardStar,
  onClose,
}) => {
  const [activeId, setActiveId] = useState(DINO_ENCYCLOPEDIA[0].id);
  const [speaking, setSpeaking] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSolved, setQuizSolved] = useState(false);

  const dino = DINO_ENCYCLOPEDIA.find((d) => d.id === activeId) ?? DINO_ENCYCLOPEDIA[0];
  const currentQ = DINO_QUIZ[quizIdx];

  const handleSpeak = () => {
    const text =
      lang === 'kz'
        ? `${dino.nameKz}. ${dino.factKz}`
        : `${dino.nameRu}. ${dino.factRu}`;
    setSpeaking(true);
    audioService.speak(text, lang, 0.94, 1.0, (s) => setSpeaking(s));
    onRewardStar(1, 'dino_fact');
  };

  const handleAnswerQuiz = (optionId: string) => {
    if (optionId === currentQ.answerId) {
      audioService.playStarReward();
      setQuizSolved(true);
      onRewardStar(2, 'dino_quiz');
      window.setTimeout(() => {
        setQuizSolved(false);
        setQuizIdx((i) => (i + 1) % DINO_QUIZ.length);
      }, 1100);
    } else {
      audioService.playClick();
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/32 p-4">
      <div className="cartoon-card w-full max-w-2xl bg-[#FFFDF8]/95 border-emerald-300/90 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-emerald-50 border-b-2 border-emerald-100">
          <div className="flex items-center gap-3">
            <CartoonCharacterPortrait characterId="rex" emotion={speaking || quizSolved ? 'proud' : 'happy'} isSpeaking={speaking} size="sm" />
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              {lang === 'kz' ? 'Динозаврлар энциклопедиясы' : 'Энциклопедия динозавров (7 видов)'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-2xl bg-white border-2 border-emerald-200 flex items-center justify-center text-slate-600 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 px-6 pt-3">
          <button
            onClick={() => setQuizOpen(false)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
              !quizOpen ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {lang === 'kz' ? 'Энциклопедия' : 'Энциклопедия'}
          </button>
          <button
            onClick={() => setQuizOpen(true)}
            className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
              quizOpen ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {lang === 'kz' ? 'Викторина (+2 ★)' : 'Викторина (+2 ★)'}
          </button>
        </div>

        {quizOpen ? (
          <div className="p-6 flex flex-col gap-4 items-center text-center">
            <p className="font-display text-lg font-extrabold text-slate-900 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 w-full">
              {lang === 'kz' ? currentQ.qKz : currentQ.qRu}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
              {currentQ.options.map((oid) => {
                const optDino = DINO_ENCYCLOPEDIA.find((d) => d.id === oid);
                if (!optDino) return null;
                return (
                  <button
                    key={oid}
                    onClick={() => handleAnswerQuiz(oid)}
                    className="cartoon-btn p-3 rounded-2xl bg-white hover:bg-emerald-50 border-2 border-emerald-200 flex flex-col items-center gap-2 cursor-pointer"
                  >
                    {renderCartoonDinoSvg(optDino.id, optDino.colorHex)}
                    <span className="text-xs font-extrabold text-slate-900">
                      {lang === 'kz' ? optDino.nameKz : optDino.nameRu}
                    </span>
                  </button>
                );
              })}
            </div>
            {quizSolved && (
              <div className="inline-flex items-center gap-2 text-emerald-700 font-extrabold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                {lang === 'kz' ? 'Дұрыс! +2 ★' : 'Верно! +2 ★'}
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="flex gap-2 px-6 pt-3 overflow-x-auto">
              {DINO_ENCYCLOPEDIA.map((d) => (
                <button
                  key={d.id}
                  onClick={() => {
                    setActiveId(d.id);
                    audioService.playAnimalSound('dino');
                  }}
                  className={`cartoon-btn px-3.5 py-2 rounded-2xl text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
                    d.id === dino.id
                      ? 'bg-emerald-500 border-b-emerald-700 text-white'
                      : 'bg-slate-100 border-b-slate-300 text-slate-700'
                  }`}
                >
                  {lang === 'kz' ? d.nameKz : d.nameRu}
                </button>
              ))}
            </div>

            <div className="p-6 flex flex-col gap-4 overflow-y-auto">
              <div className="flex items-center gap-4">
                {renderCartoonDinoSvg(dino.id, dino.colorHex)}
                <div>
                  <h3 className="font-display text-2xl font-extrabold text-slate-900">
                    {dino.nameRu} · {dino.nameKz}
                  </h3>
                  <p className="text-sm font-extrabold text-emerald-700 mt-0.5">
                    {lang === 'kz' ? dino.dietKz : dino.dietRu} · {dino.sizeLabel}
                  </p>
                </div>
              </div>

              <p className="text-base font-semibold text-slate-700 leading-relaxed bg-emerald-50/60 rounded-2xl p-4 border-2 border-emerald-100">
                {lang === 'kz' ? dino.factKz : dino.factRu}
              </p>

              <button
                onClick={handleSpeak}
                className="cartoon-btn inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 border-b-4 border-b-emerald-700 text-white font-extrabold cursor-pointer"
              >
                <Volume2 className="w-5 h-5" />
                {lang === 'kz' ? 'Дауыстап оқу (+1 жұлдыз)' : 'Озвучить факт (+1 звезда)'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
