import { Stethoscope, Volume2 } from 'lucide-react';
import type { PhysicalExamPoint } from '../../domain/physiology/auscultationAudio';

interface StethoscopeBodyMapProps {
  examPoints: PhysicalExamPoint[];
  examinedIds: string[];
  auscultatingId: string | null;
  onAuscultate: (point: PhysicalExamPoint) => void;
}

const HOTSPOT_COORDS: Record<string, { x: number; y: number; short: string }> = {
  'exam-airway': { x: 120, y: 52, short: 'Laringe' },
  'exam-chest-r': { x: 96, y: 95, short: 'Tórax Der.' },
  'exam-chest-l': { x: 144, y: 95, short: 'Tórax Izq.' },
  'exam-heart': { x: 136, y: 120, short: 'Precordio' },
  'exam-pulse': { x: 188, y: 162, short: 'Pulso Rad.' },
};

export function StethoscopeBodyMap({
  examPoints,
  examinedIds,
  auscultatingId,
  onAuscultate,
}: StethoscopeBodyMapProps) {
  const activePoint =
    examPoints.find((p) => p.id === auscultatingId) ??
    examPoints.find((p) => examinedIds[examinedIds.length - 1] === p.id) ??
    null;

  return (
    <div className="space-y-3">
      {/* Top: Interactive Anatomical Torso / Neck / Limb Silhouette */}
      <div className="relative flex flex-col items-center justify-between border border-[#c5a059]/35 bg-[#040d08] p-3">
        <div className="flex w-full items-center justify-between font-mono-tech text-[10px] text-[#e2c275] uppercase">
          <span className="inline-flex items-center gap-1">
            <Stethoscope className="h-3.5 w-3.5" /> Focos Clínicos
          </span>
          <span className="text-[#a1b2a8]">
            {examinedIds.length}/{examPoints.length}
          </span>
        </div>

        <div className="relative my-1.5 w-full max-w-[260px] overflow-hidden border border-white/10 bg-[#040d08]">
          <img
            src="/assets/images/exam_torso_anatomy.jpg"
            alt="Anatomía clínica interactiva para auscultación"
            className="block h-48 w-full object-contain bg-[#040d08]"
          />

          {/* Interactive Hotspots overlaid on the realistic anatomical image */}
          <svg
            viewBox="0 0 240 210"
            className="absolute inset-0 h-full w-full"
            aria-label="Focos anatómicos interactivos para auscultación"
          >
            {examPoints.map((pt) => {
              const coord = HOTSPOT_COORDS[pt.id] ?? { x: 120, y: 110, short: pt.label };
              const isListening = auscultatingId === pt.id;
              const isDone = examinedIds.includes(pt.id);
              const fill = isListening
                ? '#ff2e3b'
                : isDone
                  ? pt.isAbnormal
                    ? '#f59e0b'
                    : '#34d399'
                  : '#e2c275';

              return (
                <g
                  key={pt.id}
                  onClick={() => onAuscultate(pt)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Auscultar ${pt.label}`}
                >
                  {(isListening || !isDone) && (
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r={isListening ? 14 : 11}
                      fill={fill}
                      opacity={isListening ? 0.42 : 0.22}
                      className={isListening ? 'animate-ping' : ''}
                    />
                  )}
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r={7.5}
                    fill="#07170e"
                    fillOpacity="0.82"
                    stroke={fill}
                    strokeWidth="2.4"
                  />
                  <circle cx={coord.x} cy={coord.y} r={3} fill={fill} />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Acoustic Waveform Bar */}
        <div className="flex w-full items-center justify-between gap-2 border-t border-white/10 pt-2">
          <div className="flex h-4 items-end gap-0.5">
            {[0.4, 0.85, 0.55, 1, 0.7, 0.9, 0.45, 0.8].map((h, i) => (
              <span
                key={i}
                className={`w-1 rounded-full transition-all ${
                  auscultatingId ? 'animate-pulse bg-[#ff5a64]' : 'bg-[#c5a059]/35'
                }`}
                style={{
                  height: auscultatingId ? `${Math.round(h * 16)}px` : '4px',
                  animationDelay: `${i * 90}ms`,
                }}
              />
            ))}
          </div>
          <span className="font-mono-tech text-[9px] text-[#a1b2a8] uppercase">
            {auscultatingId ? 'AUSCULTANDO AUDIO...' : 'TOCÁ UN FOCO'}
          </span>
        </div>
      </div>

      {/* Bottom: Accessible Touch Buttons + Active Finding (Zero Horizontal Clipping) */}
      <div className="flex flex-col gap-2.5">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {examPoints.map((pt) => {
            const examined = examinedIds.includes(pt.id);
            const listeningNow = auscultatingId === pt.id;
            return (
              <button
                key={pt.id}
                type="button"
                onClick={() => onAuscultate(pt)}
                className={`flex min-h-[42px] items-center justify-between gap-2.5 border px-3 py-2 text-left text-xs transition-colors ${
                  listeningNow
                    ? 'border-[#ff2e3b] bg-[#ff2e3b]/20 text-white'
                    : examined
                      ? pt.isAbnormal
                        ? 'border-amber-400/60 bg-amber-950/35 text-amber-200'
                        : 'border-emerald-400/50 bg-emerald-950/40 text-emerald-200'
                      : 'border-white/20 bg-[#07170e] text-white hover:border-[#c5a059] hover:text-[#e2c275]'
                }`}
              >
                <div>
                  <p className="font-semibold">{pt.label}</p>
                  <p className="font-mono-tech text-[10px] text-[#a1b2a8]">
                    {listeningNow ? 'REPRODUCIENDO SONIDO CLÍNICO...' : pt.zone}
                  </p>
                </div>
                <Volume2
                  className={`h-4 w-4 shrink-0 ${
                    listeningNow ? 'animate-pulse text-[#ff5a64]' : 'text-[#c5a059]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {activePoint && (
          <div
            className={`border px-3 py-2 text-xs ${
              activePoint.isAbnormal
                ? 'border-amber-400/50 bg-amber-950/35 text-amber-100'
                : 'border-emerald-400/45 bg-emerald-950/35 text-emerald-100'
            }`}
          >
            <span className="font-mono-tech text-[10px] font-bold uppercase">
              {activePoint.label}:{' '}
            </span>
            {activePoint.finding}
          </div>
        )}
      </div>
    </div>
  );
}
