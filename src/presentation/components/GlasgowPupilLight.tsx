import { useState } from 'react';
import { Flashlight } from 'lucide-react';
import type { PupilReactionSpec } from '../../domain/clinical/glasgowScale';

interface GlasgowPupilLightProps {
  reaction: PupilReactionSpec;
  onExamined?: () => void;
}

export function GlasgowPupilLight({ reaction, onExamined }: GlasgowPupilLightProps) {
  const [litEye, setLitEye] = useState<'none' | 'right' | 'left'>('none');

  const isLightOn = litEye !== 'none';
  // Direct + consensual light reflex animation
  const rightMm = isLightOn && reaction.reactsRight ? reaction.rightMmLight : reaction.rightMmRest;
  const leftMm = isLightOn && reaction.reactsLeft ? reaction.leftMmLight : reaction.leftMmRest;

  // Map 1.5–7.5 mm to SVG pupil radius (5–21 px inside a 26 px iris)
  const mmToRadius = (mm: number) => Math.max(4, Math.min(22, mm * 3.1));

  const triggerLight = (eye: 'right' | 'left') => {
    setLitEye((prev) => (prev === eye ? 'none' : eye));
    onExamined?.();
  };

  return (
    <div className="border border-[#c5a059]/35 bg-[#05110a] p-2.5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono-tech text-[10px] tracking-wider text-[#c5a059] uppercase">
          Linterna Pupilar Interactiva (Reflejo Fotomotor + Consensual)
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => triggerLight('right')}
            className={`inline-flex items-center gap-1 border px-2 py-1 font-mono-tech text-[10px] uppercase transition-colors ${
              litEye === 'right'
                ? 'border-amber-300 bg-amber-400/25 text-amber-200'
                : 'border-white/20 bg-[#0d2e1c] text-white hover:border-[#c5a059]'
            }`}
          >
            <Flashlight className="h-3 w-3" />
            Luz OD
          </button>
          <button
            type="button"
            onClick={() => triggerLight('left')}
            className={`inline-flex items-center gap-1 border px-2 py-1 font-mono-tech text-[10px] uppercase transition-colors ${
              litEye === 'left'
                ? 'border-amber-300 bg-amber-400/25 text-amber-200'
                : 'border-white/20 bg-[#0d2e1c] text-white hover:border-[#c5a059]'
            }`}
          >
            <Flashlight className="h-3 w-3" />
            Luz OI
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[
          { key: 'right' as const, label: 'OD (Derecho)', mm: rightMm, lit: litEye === 'right' },
          { key: 'left' as const, label: 'OI (Izquierdo)', mm: leftMm, lit: litEye === 'left' },
        ].map((eye) => {
          const r = mmToRadius(eye.mm);
          return (
            <button
              key={eye.key}
              type="button"
              onClick={() => triggerLight(eye.key)}
              className={`group relative flex flex-col items-center border py-2 transition-colors ${
                eye.lit
                  ? 'border-amber-300/70 bg-amber-950/20'
                  : 'border-white/10 bg-[#07170e] hover:border-[#c5a059]/40'
              }`}
            >
              <svg viewBox="0 0 120 68" className="h-14 w-28">
                {/* Sclera */}
                <path
                  d="M 8 34 Q 60 2 112 34 Q 60 66 8 34 Z"
                  fill="#e7ecea"
                  stroke="#1b3c2b"
                  strokeWidth="2"
                />
                {/* Iris */}
                <circle cx="60" cy="34" r="24" fill="#4f3b2b" stroke="#2c1f16" strokeWidth="1.5" />
                <circle cx="60" cy="34" r="20" fill="#684d37" opacity="0.65" />
                {/* Animated Pupil */}
                <circle
                  cx="60"
                  cy="34"
                  r={r}
                  fill="#060807"
                  style={{ transition: 'r 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
                {/* Specular highlight / Penlight beam */}
                <circle cx="53" cy="27" r={eye.lit ? 5 : 2.5} fill="#ffffff" opacity={eye.lit ? 0.92 : 0.7} />
                {eye.lit && (
                  <circle cx="60" cy="34" r="26" fill="#fef08a" opacity="0.22" />
                )}
              </svg>
              <div className="mt-1 flex items-center gap-2 font-mono-tech text-[10px]">
                <span className="text-[#a1b2a8]">{eye.label}</span>
                <span className="font-bold text-[#e2c275]">{eye.mm.toFixed(1)} mm</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
