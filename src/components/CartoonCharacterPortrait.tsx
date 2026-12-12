import React, { useEffect, useState } from 'react';
import { CartoonEmotion } from '../three/characterFactory';

interface CartoonCharacterPortraitProps {
  characterId: string;
  emotion?: CartoonEmotion;
  isSpeaking?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

interface PortraitPalette {
  bgFrom: string;
  bgTo: string;
  skin: string;
  outfit: string;
  hair: string;
  accent: string;
}

const PALETTES: Record<string, PortraitPalette> = {
  max: { bgFrom: '#E0F2FE', bgTo: '#BAE6FD', skin: '#FFD9BA', outfit: '#0284C7', hair: '#4A2C1D', accent: '#FACC15' },
  rex: { bgFrom: '#D1FAE5', bgTo: '#A7F3D0', skin: '#34D399', outfit: '#38BDF8', hair: '#FACC15', accent: '#FDE047' },
  tim: { bgFrom: '#FFEDD5', bgTo: '#FED7AA', skin: '#FFD9BA', outfit: '#F97316', hair: '#5C3A21', accent: '#FACC15' },
  bip: { bgFrom: '#E0E7FF', bgTo: '#C7D2FE', skin: '#818CF8', outfit: '#4F46E5', hair: '#38BDF8', accent: '#FDE047' },
  kosmo: { bgFrom: '#DBEAFE', bgTo: '#BFDBFE', skin: '#F8FAFC', outfit: '#3B82F6', hair: '#1E293B', accent: '#F59E0B' },
  niki: { bgFrom: '#E0F2FE', bgTo: '#E9D5FF', skin: '#FFD9BA', outfit: '#0EA5E9', hair: '#7C3AED', accent: '#38BDF8' },
  lili: { bgFrom: '#FCE7F3', bgTo: '#FBCFE8', skin: '#FFE0C8', outfit: '#EC4899', hair: '#6D3B28', accent: '#FDE047' },
  murka: { bgFrom: '#FFEDD5', bgTo: '#FEF3C7', skin: '#FDBA74', outfit: '#FB923C', hair: '#EA580C', accent: '#F472B6' },
  bibi: { bgFrom: '#F3E8FF', bgTo: '#FCE7F3', skin: '#FFE2D0', outfit: '#A855F7', hair: '#6B21A8', accent: '#F472B6' },
  bonya: { bgFrom: '#CCFBF1', bgTo: '#99F6E4', skin: '#FFE0C8', outfit: '#14B8A6', hair: '#5C3A21', accent: '#FFFFFF' },
  lumi: { bgFrom: '#FDF2F8', bgTo: '#FCE7F3', skin: '#FFE4D6', outfit: '#F472B6', hair: '#F59E0B', accent: '#FBBF24' },
  tosha: { bgFrom: '#DBEAFE', bgTo: '#E0F2FE', skin: '#93C5FD', outfit: '#60A5FA', hair: '#3B82F6', accent: '#F9A8D4' },
  safina: { bgFrom: '#FEF3C7', bgTo: '#FFEDD5', skin: '#FFD9C2', outfit: '#F5C428', hair: '#3B2318', accent: '#F97316' },
  salim: { bgFrom: '#FFEDD5', bgTo: '#E0F2FE', skin: '#FFD5BC', outfit: '#7D4E2D', hair: '#3B2318', accent: '#F7F3EA' },
};

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-20 h-20 sm:w-24 sm:h-24',
};

export const CartoonCharacterPortrait: React.FC<CartoonCharacterPortraitProps> = ({
  characterId,
  emotion = 'happy',
  isSpeaking = false,
  size = 'md',
  className = '',
}) => {
  const [blinking, setBlinking] = useState(false);
  const [talkPhase, setTalkPhase] = useState(0);

  // Regular gentle blink timer
  useEffect(() => {
    let blinkTimeout: number | undefined;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkTimeout = window.setTimeout(() => setBlinking(false), 140);
    }, 3400 + (characterId.charCodeAt(0) % 5) * 300);

    return () => {
      window.clearInterval(interval);
      if (blinkTimeout) window.clearTimeout(blinkTimeout);
    };
  }, [characterId]);

  // Smooth mouth movement while speaking
  useEffect(() => {
    if (!isSpeaking) {
      setTalkPhase(0);
      return;
    }
    const timer = window.setInterval(() => {
      setTalkPhase((prev) => (prev + 1) % 3);
    }, 135);
    return () => window.clearInterval(timer);
  }, [isSpeaking]);

  const pal = PALETTES[characterId] ?? PALETTES.max;
  const gradId = `portrait-bg-${characterId}-${size}`;
  const skinGradId = `portrait-skin-${characterId}-${size}`;

  const renderAccessoryBack = () => {
    if (characterId === 'bibi' || characterId === 'lumi') {
      return (
        <g opacity={0.92}>
          <ellipse cx="26" cy="58" rx="16" ry="11" transform="rotate(-24 26 58)" fill={pal.accent} stroke="#FFFFFF" strokeWidth="2" />
          <ellipse cx="74" cy="58" rx="16" ry="11" transform="rotate(24 74 58)" fill={pal.accent} stroke="#FFFFFF" strokeWidth="2" />
        </g>
      );
    }
    if (characterId === 'tosha') {
      return (
        <g>
          <ellipse cx="18" cy="54" rx="15" ry="21" transform="rotate(-12 18 54)" fill={pal.outfit} stroke="#2563EB" strokeWidth="2.5" />
          <ellipse cx="19" cy="55" rx="9" ry="13" transform="rotate(-12 19 55)" fill={pal.accent} opacity="0.7" />
          <ellipse cx="82" cy="54" rx="15" ry="21" transform="rotate(12 82 54)" fill={pal.outfit} stroke="#2563EB" strokeWidth="2.5" />
          <ellipse cx="81" cy="55" rx="9" ry="13" transform="rotate(12 81 55)" fill={pal.accent} opacity="0.7" />
        </g>
      );
    }
    return null;
  };

  const renderHeadwearAndHair = () => {
    switch (characterId) {
      case 'rex':
        return (
          <g>
            {/* Soft rounded scalloped dino crests */}
            <path d="M43,23 Q50,9 57,23 Z" fill="#FACC15" stroke="#EAB308" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M32,27 Q37,16 44,25 Z" fill="#FDE047" stroke="#EAB308" strokeWidth="1.5" strokeLinejoin="round" />
            {/* Sleek translucent forehead explorer band above brows */}
            <rect x="30" y="28" width="40" height="7" rx="3.5" fill="#7DD3FC" opacity="0.72" stroke="#0284C7" strokeWidth="1.2" />
          </g>
        );
      case 'tim':
        return (
          <g>
            <path d="M22,40 C22,20 78,20 78,40 Z" fill="#F97316" stroke="#9A3412" strokeWidth="2.5" />
            <rect x="18" y="37" width="64" height="7" rx="3.5" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
            <circle cx="50" cy="29" r="5.5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
          </g>
        );
      case 'max':
        return (
          <g>
            <path d="M24,41 C25,21 75,21 76,41 Z" fill="#0284C7" stroke="#075985" strokeWidth="2.5" />
            <path d="M24,39 L78,36 L74,43 L24,43 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
          </g>
        );
      case 'bip':
        return (
          <g>
            <line x1="50" y1="24" x2="50" y2="11" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="50" cy="10" r="5" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
            <rect x="20" y="45" width="7" height="15" rx="3.5" fill="#38BDF8" stroke="#1E40AF" strokeWidth="2" />
            <rect x="73" y="45" width="7" height="15" rx="3.5" fill="#38BDF8" stroke="#1E40AF" strokeWidth="2" />
          </g>
        );
      case 'kosmo':
        return (
          <g>
            <circle cx="50" cy="50" r="31" fill="none" stroke="#E2E8F0" strokeWidth="5" />
            <path d="M26,42 C32,26 68,26 74,42" fill="none" stroke="#93C5FD" strokeWidth="3" opacity="0.7" />
            <circle cx="77" cy="27" r="4" fill="#F59E0B" />
          </g>
        );
      case 'niki':
        return (
          <g>
            <path d="M24,42 C25,20 74,18 76,42 C64,33 36,33 24,42 Z" fill={pal.hair} />
            {/* Smart round glasses */}
            <circle cx="39" cy="50" r="8.5" fill="none" stroke="#1E293B" strokeWidth="2.3" />
            <circle cx="61" cy="50" r="8.5" fill="none" stroke="#1E293B" strokeWidth="2.3" />
            <line x1="47.5" y1="50" x2="52.5" y2="50" stroke="#1E293B" strokeWidth="2.3" />
          </g>
        );
      case 'lili':
        return (
          <g>
            <circle cx="23" cy="30" r="10" fill={pal.hair} stroke="#4A2518" strokeWidth="2" />
            <circle cx="77" cy="30" r="10" fill={pal.hair} stroke="#4A2518" strokeWidth="2" />
            <path d="M24,42 C26,22 74,22 76,42 C63,32 37,32 24,42 Z" fill={pal.hair} />
            <circle cx="29" cy="32" r="4" fill="#FDE047" />
            <circle cx="71" cy="32" r="4" fill="#FDE047" />
          </g>
        );
      case 'murka':
        return (
          <g>
            <path d="M24,42 Q20,17 42,30 Z" fill={pal.skin} stroke="#EA580C" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M27,37 Q25,24 37,31 Z" fill="#F9A8D4" />
            <path d="M76,42 Q80,17 58,30 Z" fill={pal.skin} stroke="#EA580C" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M73,37 Q75,24 63,31 Z" fill="#F9A8D4" />
          </g>
        );
      case 'bibi':
        return (
          <g>
            <path d="M40,26 Q33,12 27,16" fill="none" stroke="#6B21A8" strokeWidth="3" strokeLinecap="round" />
            <circle cx="26" cy="15" r="4" fill="#F472B6" />
            <path d="M60,26 Q67,12 73,16" fill="none" stroke="#6B21A8" strokeWidth="3" strokeLinecap="round" />
            <circle cx="74" cy="15" r="4" fill="#F472B6" />
            <path d="M25,41 C28,23 72,23 75,41 C62,33 38,33 25,41 Z" fill={pal.hair} />
          </g>
        );
      case 'bonya':
        return (
          <g>
            <path d="M25,40 C26,22 74,22 75,40 C62,33 38,33 25,40 Z" fill={pal.hair} />
            <rect x="35" y="18" width="30" height="12" rx="4" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2" />
            <path d="M50,21 V27 M47,24 H53" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'lumi':
        return (
          <g>
            <circle cx="24" cy="29" r="9.5" fill={pal.hair} stroke="#D97706" strokeWidth="1.6" />
            <circle cx="76" cy="29" r="9.5" fill={pal.hair} stroke="#D97706" strokeWidth="1.6" />
            <path d="M24,42 C26,22 74,22 76,42 C63,32 37,32 24,42 Z" fill={pal.hair} />
            <path d="M39,24 Q43,12 50,19 Q57,12 61,24 Z" fill="#FDE047" stroke="#D97706" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="50" cy="19" r="3" fill="#F472B6" />
          </g>
        );
      case 'tosha':
        return (
          <g>
            <path d="M45,56 Q44,69 54,67" fill="none" stroke="#3B82F6" strokeWidth="7" strokeLinecap="round" />
            <circle cx="55" cy="67" r="3" fill="#93C5FD" />
          </g>
        );
      case 'safina':
        return (
          <g>
            {/* Fuller wavy side pigtails */}
            <path d="M22,36 C9,44 10,64 18,72 C24,65 26,52 25,40 Z" fill={pal.hair} stroke="#23140D" strokeWidth="1.4" />
            <path d="M78,36 C91,44 90,64 82,72 C76,65 74,52 75,40 Z" fill={pal.hair} stroke="#23140D" strokeWidth="1.4" />
            {/* Gold earrings */}
            <circle cx="23.5" cy="56" r="2.1" fill="#FACC15" stroke="#B45309" strokeWidth="0.9" />
            <circle cx="76.5" cy="56" r="2.1" fill="#FACC15" stroke="#B45309" strokeWidth="0.9" />
            {/* Center-parted dark brown hair & gentle wisps */}
            <path d="M24,42 C25,21 75,21 76,42 C66,31 54,30 50,34 C46,30 34,31 24,42 Z" fill={pal.hair} />
            <path d="M46,31 Q49,38 45,42 M54,31 Q51,38 55,42" fill="none" stroke={pal.hair} strokeWidth="2" strokeLinecap="round" />
            {/* Twin bright-orange chrysanthemum flower pom-poms */}
            <circle cx="24" cy="29" r="8" fill="#F97316" stroke="#C2410C" strokeWidth="1.6" />
            <circle cx="24" cy="29" r="3.4" fill="#FACC15" />
            <circle cx="76" cy="29" r="8" fill="#F97316" stroke="#C2410C" strokeWidth="1.6" />
            <circle cx="76" cy="29" r="3.4" fill="#FACC15" />
          </g>
        );
      case 'salim':
        return (
          <g>
            {/* Layered short dark-brown boy hair & bangs */}
            <path d="M23,43 C23,19 77,19 77,43 C70,34 61,32 54,35 L50,31 L45,35 C38,32 30,34 23,43 Z" fill={pal.hair} />
            <path d="M36,27 L41,34 L48,26 L55,34 L62,27" fill="none" stroke="#5A3A28" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderEyebrows = () => {
    const browColor = characterId === 'rex' ? '#14532D' : characterId === 'bip' ? '#1E1B4B' : '#3E2723';
    if (emotion === 'curious') {
      return (
        <g stroke={browColor} strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path d="M32,42 Q38,37 44,41" />
          <path d="M56,43 Q62,42 68,44" />
        </g>
      );
    }
    if (emotion === 'surprised') {
      return (
        <g stroke={browColor} strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path d="M32,39 Q38,34 44,39" />
          <path d="M56,39 Q62,34 68,39" />
        </g>
      );
    }
    if (emotion === 'thinking') {
      return (
        <g stroke={browColor} strokeWidth="2.6" strokeLinecap="round" fill="none">
          <path d="M32,43 L44,42" />
          <path d="M56,40 Q62,36 68,40" />
        </g>
      );
    }
    if (emotion === 'sad') {
      return (
        <g stroke={browColor} strokeWidth="2.5" strokeLinecap="round" fill="none">
          <path d="M32,44 L44,40" />
          <path d="M56,40 L68,44" />
        </g>
      );
    }
    // happy / proud / gentle
    const lift = emotion === 'proud' ? -2 : 0;
    return (
      <g stroke={browColor} strokeWidth="2.6" strokeLinecap="round" fill="none">
        <path d={`M32,${42 + lift} Q38,${38 + lift} 44,${42 + lift}`} />
        <path d={`M56,${42 + lift} Q62,${38 + lift} 68,${42 + lift}`} />
      </g>
    );
  };

  const renderEyes = () => {
    if (blinking) {
      return (
        <g stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path d="M33,50 Q38,54 44,50" />
          <path d="M56,50 Q62,54 67,50" />
        </g>
      );
    }

    const pupilDx = emotion === 'thinking' ? 1.8 : 0;
    const pupilDy = emotion === 'curious' ? -0.8 : 0;
    const eyeRadius = emotion === 'surprised' ? 6.4 : 5.6;

    return (
      <g>
        {/* Sclera */}
        <circle cx="38.5" cy="49.5" r={eyeRadius + 1.4} fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.1" />
        <circle cx="61.5" cy="49.5" r={eyeRadius + 1.4} fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.1" />
        {/* Iris & Pupil */}
        <circle cx={38.5 + pupilDx} cy={49.5 + pupilDy} r={eyeRadius - 0.8} fill="#1E293B" />
        <circle cx={61.5 + pupilDx} cy={49.5 + pupilDy} r={eyeRadius - 0.8} fill="#1E293B" />
        {/* Dual Pixar-style catchlights */}
        <circle cx={36.6 + pupilDx} cy={47.4 + pupilDy} r="2.0" fill="#FFFFFF" />
        <circle cx={59.6 + pupilDx} cy={47.4 + pupilDy} r="2.0" fill="#FFFFFF" />
        <circle cx={40.4 + pupilDx} cy={51.3 + pupilDy} r="1.0" fill="#FFFFFF" opacity="0.9" />
        <circle cx={63.4 + pupilDx} cy={51.3 + pupilDy} r="1.0" fill="#FFFFFF" opacity="0.9" />
      </g>
    );
  };

  const renderMouth = () => {
    if (characterId === 'tosha') {
      return null; // Tosha smiles softly beneath trunk
    }

    if (isSpeaking && talkPhase !== 0) {
      const rx = talkPhase === 1 ? 6 : 4.5;
      const ry = talkPhase === 1 ? 4.8 : 3.2;
      return (
        <g>
          <ellipse cx="50" cy="64.5" rx={rx} ry={ry} fill="#9F1239" stroke="#4C0519" strokeWidth="1.5" />
          <ellipse cx="50" cy="66.5" rx={rx * 0.65} ry={ry * 0.4} fill="#FB7185" />
        </g>
      );
    }

    if (emotion === 'surprised') {
      return <ellipse cx="50" cy="64.5" rx="4" ry="4.8" fill="#9F1239" stroke="#4C0519" strokeWidth="1.5" />;
    }
    if (emotion === 'curious') {
      return <path d="M44,63 Q50,66.5 55,62.5" fill="none" stroke="#4C0519" strokeWidth="2.5" strokeLinecap="round" />;
    }
    if (emotion === 'thinking') {
      return <path d="M44,64 Q50,62 56,64" fill="none" stroke="#4C0519" strokeWidth="2.4" strokeLinecap="round" />;
    }
    if (emotion === 'sad') {
      return <path d="M43,66 Q50,61 57,66" fill="none" stroke="#4C0519" strokeWidth="2.4" strokeLinecap="round" />;
    }
    if (emotion === 'proud') {
      return (
        <path
          d="M40,61 Q50,71 60,61 Z"
          fill="#FFFFFF"
          stroke="#4C0519"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      );
    }
    // happy / gentle
    return <path d="M41,61.5 Q50,69.5 59,61.5" fill="none" stroke="#4C0519" strokeWidth="2.8" strokeLinecap="round" />;
  };

  const headTilt =
    isSpeaking && talkPhase === 1
      ? 'translateY(-1.5px) rotate(-2deg)'
      : emotion === 'curious'
        ? 'rotate(5deg)'
        : emotion === 'proud'
          ? 'translateY(-1px) rotate(-2deg)'
          : 'none';

  return (
    <div
      className={`relative rounded-3xl border-[3px] border-white shadow-[0_6px_0_rgba(15,23,42,0.12)] overflow-hidden shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full animate-soft-breathe">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.bgFrom} />
            <stop offset="100%" stopColor={pal.bgTo} />
          </linearGradient>
          <radialGradient id={skinGradId} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="45%" stopColor={pal.skin} stopOpacity="1" />
            <stop offset="100%" stopColor={pal.skin} stopOpacity="1" />
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#${gradId})`} />

        {/* Soft glowing sparkle for proud/happy states */}
        {(emotion === 'proud' || emotion === 'happy') && (
          <path d="M84,16 L86,21 L91,23 L86,25 L84,30 L82,25 L77,23 L82,21 Z" fill="#FACC15" opacity="0.88" />
        )}

        {/* Shoulders / outfit */}
        <path d="M22,100 C24,78 76,78 78,100 Z" fill={pal.outfit} stroke="#FFFFFF" strokeWidth="2.5" />
        {characterId === 'salim' ? (
          <g>
            {/* Cream shirt V, dark bow tie, vest straps & autumn maple leaf pin */}
            <path d="M37,79 L50,96 L63,79 Z" fill="#F7F3EA" />
            <rect x="33" y="83" width="4" height="15" rx="1.5" fill="#4B2A14" />
            <rect x="63" y="83" width="4" height="15" rx="1.5" fill="#4B2A14" />
            <circle cx="33" cy="87" r="2.8" fill="#EA580C" stroke="#FACC15" strokeWidth="0.9" />
            <polygon points="43,80 50,84 43,88" fill="#1E222A" />
            <polygon points="57,80 50,84 57,88" fill="#1E222A" />
            <circle cx="50" cy="84" r="2.2" fill="#111827" />
          </g>
        ) : characterId === 'safina' ? (
          <g>
            {/* Embroidered neckline, crossbody satchel strap & frog clasp */}
            <path d="M38,80 Q50,88 62,80" fill="none" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="34" y1="81" x2="64" y2="99" stroke="#7C4824" strokeWidth="4.2" strokeLinecap="round" />
            <line x1="46" y1="90" x2="54" y2="90" stroke="#7C4824" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="50" cy="90" r="1.4" fill="#FACC15" />
          </g>
        ) : (
          <path d="M39,80 Q50,87 61,80" fill="none" stroke={pal.accent} strokeWidth="4" strokeLinecap="round" />
        )}

        <g
          style={{
            transform: headTilt,
            transformOrigin: '50px 55px',
            transition: 'transform 180ms ease-out',
          }}
        >
          {renderAccessoryBack()}

          {/* Head circle with warm 3D-like shading */}
          <circle
            cx="50"
            cy="52"
            r="26"
            fill={pal.skin}
            stroke={characterId === 'bip' ? '#312E81' : '#FFFFFF'}
            strokeWidth="2.4"
          />
          <circle cx="50" cy="52" r="25" fill={`url(#${skinGradId})`} opacity="0.7" />
          <ellipse cx="42" cy="36" rx="9" ry="3.5" fill="#FFFFFF" opacity="0.28" transform="rotate(-12 42 36)" />

          {/* Soft rosy cheeks */}
          <ellipse cx="32" cy="58" rx="4.8" ry="3" fill="#FB7185" opacity="0.45" />
          <ellipse cx="68" cy="58" rx="4.8" ry="3" fill="#FB7185" opacity="0.45" />

          {/* Cat whiskers for Murka */}
          {characterId === 'murka' && (
            <g stroke="#9A3412" strokeWidth="1.5" strokeLinecap="round" opacity="0.7">
              <line x1="21" y1="54" x2="30" y2="56" />
              <line x1="20" y1="59" x2="30" y2="59" />
              <line x1="79" y1="54" x2="70" y2="56" />
              <line x1="80" y1="59" x2="70" y2="59" />
              <ellipse cx="50" cy="56.5" rx="2.8" ry="2" fill="#F472B6" stroke="none" />
            </g>
          )}

          {renderEyebrows()}
          {renderEyes()}
          {renderMouth()}
          {renderHeadwearAndHair()}
        </g>
      </svg>
    </div>
  );
};
