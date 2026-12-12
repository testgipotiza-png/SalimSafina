import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';

interface MobileFloatingJoystickProps {
  controlStyle?: 'dpad_joystick' | 'joystick_only';
  isSafina?: boolean;
  isDriving?: boolean;
  disabled?: boolean;
  onVectorChange: (dx: number, dz: number) => void;
}

export const MobileFloatingJoystick: React.FC<MobileFloatingJoystickProps> = ({
  controlStyle = 'dpad_joystick',
  isSafina = false,
  isDriving = false,
  disabled = false,
  onVectorChange,
}) => {
  const activePointerId = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number } | null>(null);
  const activeKeyDirs = useRef<Set<'up' | 'down' | 'left' | 'right'>>(new Set());
  const [pressedDir, setPressedDir] = useState<'up' | 'down' | 'left' | 'right' | null>(null);
  const [stickUi, setStickUi] = useState<{
    ox: number;
    oy: number;
    kx: number;
    ky: number;
  } | null>(null);

  const MAX_RADIUS = 44;

  const emitDpadVector = () => {
    const dirs = activeKeyDirs.current;
    const dx = (dirs.has('right') ? 1 : 0) - (dirs.has('left') ? 1 : 0);
    const dz = (dirs.has('down') ? 1 : 0) - (dirs.has('up') ? 1 : 0);
    if (dx !== 0 && dz !== 0) {
      const inv = Math.SQRT1_2;
      onVectorChange(dx * inv, dz * inv);
    } else {
      onVectorChange(dx, dz);
    }
  };

  const resetAll = () => {
    activePointerId.current = null;
    originRef.current = null;
    activeKeyDirs.current.clear();
    setPressedDir(null);
    setStickUi(null);
    onVectorChange(0, 0);
  };

  useEffect(() => {
    if (disabled) {
      resetAll();
    }
  }, [disabled]);

  useEffect(() => {
    const handleClear = () => resetAll();
    window.addEventListener('blur', handleClear);
    window.addEventListener('orientationchange', handleClear);
    return () => {
      window.removeEventListener('blur', handleClear);
      window.removeEventListener('orientationchange', handleClear);
    };
  }, []);

  if (disabled) return null;

  const updateStick = (clientX: number, clientY: number) => {
    const origin = originRef.current;
    if (!origin) return;
    const rawDx = clientX - origin.x;
    const rawDy = clientY - origin.y;
    const dist = Math.hypot(rawDx, rawDy);
    const clamped = Math.min(dist, MAX_RADIUS);
    const angle = Math.atan2(rawDy, rawDx);
    const kx = origin.x + Math.cos(angle) * clamped;
    const ky = origin.y + Math.sin(angle) * clamped;
    setStickUi({ ox: origin.x, oy: origin.y, kx, ky });

    const norm = clamped / MAX_RADIUS;
    if (norm < 0.12) {
      onVectorChange(0, 0);
    } else {
      onVectorChange(Math.cos(angle) * norm, Math.sin(angle) * norm);
    }
  };

  const resetStick = () => {
    activePointerId.current = null;
    originRef.current = null;
    setStickUi(null);
    if (activeKeyDirs.current.size > 0) {
      emitDpadVector();
    } else {
      onVectorChange(0, 0);
    }
  };

  const bindDirButton = (dir: 'up' | 'down' | 'left' | 'right') => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore if pointer capture unavailable
      }
      activeKeyDirs.current.add(dir);
      setPressedDir(dir);
      emitDpadVector();
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      activeKeyDirs.current.delete(dir);
      setPressedDir(null);
      emitDpadVector();
    },
    onPointerCancel: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      activeKeyDirs.current.delete(dir);
      setPressedDir(null);
      emitDpadVector();
    },
    onLostPointerCapture: () => {
      activeKeyDirs.current.delete(dir);
      setPressedDir(null);
      emitDpadVector();
    },
  });

  const btnSize = isSafina ? 'w-12 h-12' : 'w-11 h-11';
  const dpadBtnClass = (dir: 'up' | 'down' | 'left' | 'right') =>
    `${btnSize} rounded-2xl backdrop-blur-md border transition-transform flex items-center justify-center touch-none select-none cursor-pointer ${
      pressedDir === dir || activeKeyDirs.current.has(dir)
        ? isDriving
          ? 'bg-amber-400/80 border-amber-200 text-slate-950 scale-95 shadow-lg'
          : 'bg-sky-400/80 border-sky-200 text-slate-950 scale-95 shadow-lg'
        : 'bg-slate-900/42 border-white/25 text-white hover:bg-slate-800/55 shadow-md active:scale-95'
    }`;

  return (
    <div
      className="fixed bottom-safe left-safe w-[44vw] max-w-[230px] h-[30dvh] max-h-[210px] z-20 touch-none select-none flex items-end justify-start"
      aria-label="Virtual movement controls"
      onPointerDown={(e) => {
        if (activePointerId.current !== null) return;
        e.stopPropagation();
        activePointerId.current = e.pointerId;
        originRef.current = { x: e.clientX, y: e.clientY };
        setStickUi({ ox: e.clientX, oy: e.clientY, kx: e.clientX, ky: e.clientY });
        try {
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }}
      onPointerMove={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        e.stopPropagation();
        updateStick(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        e.stopPropagation();
        resetStick();
      }}
      onPointerCancel={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        resetStick();
      }}
    >
      {/* Translucent ergonomic D-pad cluster when dpad_joystick is selected */}
      {controlStyle === 'dpad_joystick' && !stickUi && (
        <div
          className={`grid grid-cols-3 gap-1 p-1.5 rounded-3xl backdrop-blur-md bg-slate-950/24 border border-white/18 shadow-lg ${
            isSafina ? 'scale-105 origin-bottom-left' : ''
          }`}
        >
          <div />
          <button
            type="button"
            aria-label={isDriving ? 'Forward / Gas' : 'Move Up'}
            className={dpadBtnClass('up')}
            {...bindDirButton('up')}
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div />

          <button
            type="button"
            aria-label={isDriving ? 'Steer Left' : 'Move Left'}
            className={dpadBtnClass('left')}
            {...bindDirButton('left')}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div
            className={`${btnSize} rounded-2xl border border-dashed border-white/25 bg-white/10 flex items-center justify-center pointer-events-none`}
          >
            <div className="w-3.5 h-3.5 rounded-full bg-white/75 shadow-inner" />
          </div>
          <button
            type="button"
            aria-label={isDriving ? 'Steer Right' : 'Move Right'}
            className={dpadBtnClass('right')}
            {...bindDirButton('right')}
          >
            <ArrowRight className="w-5 h-5" />
          </button>

          <div />
          <button
            type="button"
            aria-label={isDriving ? 'Reverse / Brake' : 'Move Down'}
            className={dpadBtnClass('down')}
            {...bindDirButton('down')}
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <div />
        </div>
      )}

      {/* Subtle idle ring when joystick_only is selected */}
      {controlStyle === 'joystick_only' && !stickUi && (
        <div className="ml-2 mb-2 w-20 h-20 rounded-full border-2 border-dashed border-white/55 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center pointer-events-none">
          <div className="w-8 h-8 rounded-full bg-white/85 shadow-md" />
        </div>
      )}

      {/* Active floating joystick ring rendered right where thumb touched */}
      {stickUi && (
        <>
          <div
            className="fixed w-24 h-24 rounded-full border-2 border-white/85 bg-slate-900/35 backdrop-blur-sm pointer-events-none -translate-x-1/2 -translate-y-1/2"
            style={{ left: stickUi.ox, top: stickUi.oy }}
          />
          <div
            className="fixed w-11 h-11 rounded-full bg-white border-2 border-sky-400 shadow-lg pointer-events-none -translate-x-1/2 -translate-y-1/2"
            style={{ left: stickUi.kx, top: stickUi.ky }}
          />
        </>
      )}
    </div>
  );
};
