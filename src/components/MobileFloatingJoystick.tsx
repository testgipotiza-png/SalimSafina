import React, { useRef, useState } from 'react';

interface MobileFloatingJoystickProps {
  onVectorChange: (dx: number, dz: number) => void;
}

export const MobileFloatingJoystick: React.FC<MobileFloatingJoystickProps> = ({
  onVectorChange,
}) => {
  const activePointerId = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number } | null>(null);
  const [stickUi, setStickUi] = useState<{
    ox: number;
    oy: number;
    kx: number;
    ky: number;
  } | null>(null);

  const MAX_RADIUS = 44;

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
    onVectorChange(0, 0);
  };

  return (
    <div
      className="fixed bottom-16 left-0 w-[40vw] max-w-[230px] h-[34vh] max-h-[240px] z-20 touch-none select-none"
      aria-label="Virtual movement joystick zone"
      onPointerDown={(e) => {
        if (activePointerId.current !== null) return;
        e.stopPropagation();
        activePointerId.current = e.pointerId;
        originRef.current = { x: e.clientX, y: e.clientY };
        setStickUi({ ox: e.clientX, oy: e.clientY, kx: e.clientX, ky: e.clientY });
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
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
      {/* Subtle touch-area hint ring when idle */}
      {!stickUi && (
        <div className="absolute bottom-4 left-4 w-16 h-16 rounded-full border-2 border-dashed border-white/60 bg-slate-900/20 flex items-center justify-center pointer-events-none">
          <div className="w-7 h-7 rounded-full bg-white/80 shadow" />
        </div>
      )}

      {/* Active floating joystick ring rendered right where thumb touched */}
      {stickUi && (
        <>
          <div
            className="fixed w-24 h-24 rounded-full border-2 border-white/85 bg-slate-900/25 pointer-events-none -translate-x-1/2 -translate-y-1/2"
            style={{ left: stickUi.ox, top: stickUi.oy }}
          />
          <div
            className="fixed w-11 h-11 rounded-full bg-white border-2 border-sky-500 shadow-lg pointer-events-none -translate-x-1/2 -translate-y-1/2"
            style={{ left: stickUi.kx, top: stickUi.ky }}
          />
        </>
      )}
    </div>
  );
};
