import { useState } from 'react';
import {
  Activity,
  FileSearch,
  Maximize2,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import type { DiagnosticStudySpec, PatientSceneSpec } from '../../domain/dialogue/patientDialogue';

interface DiagnosticStudyViewerProps {
  study: DiagnosticStudySpec;
  scene: PatientSceneSpec;
}

function renderStudyVisual(study: DiagnosticStudySpec, scene: PatientSceneSpec) {
  const tag = study.tag.toUpperCase();
  const idLower = study.id.toLowerCase();

  // 1. ECG 12 Derivaciones (Live SVG Waveform)
  if (tag === 'CARDIO' || idLower.includes('ecg')) {
    const isTachy = scene.heartRate >= 100;
    return (
      <div className="space-y-2 border border-emerald-500/35 bg-[#030a06] p-3">
        <div className="flex items-center justify-between font-mono-tech text-[10px] text-emerald-300">
          <span>DERIVACIÓN II · 25 mm/s · 10 mm/mV</span>
          <span className={isTachy ? 'font-bold text-amber-300' : 'text-emerald-300'}>
            FC {scene.heartRate} LPM
          </span>
        </div>
        <svg viewBox="0 0 420 90" className="h-24 w-full bg-[#020805]" aria-label="Tira de ECG">
          {/* Millimeter Grid */}
          <defs>
            <pattern id="ecgGrid" width="14" height="14" patternUnits="userSpaceOnUse">
              <path d="M 14 0 L 0 0 0 14" fill="none" stroke="rgba(16,185,129,0.14)" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="420" height="90" fill="url(#ecgGrid)" />
          <path
            d={
              isTachy
                ? 'M0,50 L18,50 L24,44 L30,50 L36,50 L39,55 L43,16 L47,64 L51,50 L62,50 L68,42 L74,50 L92,50 L98,44 L104,50 L110,50 L113,55 L117,16 L121,64 L125,50 L136,50 L142,42 L148,50 L166,50 L172,44 L178,50 L184,50 L187,55 L191,16 L195,64 L199,50 L210,50 L216,42 L222,50 L240,50 L246,44 L252,50 L258,50 L261,55 L265,16 L269,64 L273,50 L284,50 L290,42 L296,50 L314,50 L320,44 L326,50 L332,50 L335,55 L339,16 L343,64 L347,50 L358,50 L364,42 L370,50 L420,50'
                : 'M0,50 L30,50 L38,44 L46,50 L54,50 L58,55 L63,16 L68,64 L73,50 L88,50 L96,42 L106,50 L150,50 L158,44 L166,50 L174,50 L178,55 L183,16 L188,64 L193,50 L208,50 L216,42 L226,50 L270,50 L278,44 L286,50 L294,50 L298,55 L303,16 L308,64 L313,50 L328,50 L336,42 L346,50 L420,50'
            }
            fill="none"
            stroke="#34d399"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  // 2. Eco-FAST Ultrasound Cone (Realistic Image + Clinical Frame)
  if (tag === 'ECO' || idLower.includes('fast')) {
    return (
      <div className="space-y-2 border border-cyan-400/35 bg-[#03070b] p-3">
        <div className="flex items-center justify-between font-mono-tech text-[10px] text-cyan-200">
          <span>ECO-FAST · VENTANA HEPATORRENAL (MORISON)</span>
          <span className="text-[#ff8e96]">ANECOICO (+)</span>
        </div>
        <div className="relative overflow-hidden border border-white/10 bg-black">
          <img
            src="/assets/images/study_eco_fast.jpg"
            alt="Ecografía FAST en espacio de Morison"
            className="h-40 w-full object-cover"
          />
          <span className="absolute right-2 bottom-2 border border-cyan-400/50 bg-black/80 px-2 py-0.5 font-mono-tech text-[9px] text-cyan-200">
            Líquido libre inter-hepatorrenal
          </span>
        </div>
      </div>
    );
  }

  // 3. Radiografía de Tórax (Realistic DICOM Film Image)
  if (tag === 'IMAGEN' || idLower.includes('rx')) {
    return (
      <div className="space-y-2 border border-slate-400/35 bg-[#05080d] p-3">
        <div className="flex items-center justify-between font-mono-tech text-[10px] text-slate-200">
          <span>RX TÓRAX AP PORTÁTIL · CAMPO PULMONAR</span>
          <span className="text-amber-300">APICAL / LATERAL DER.</span>
        </div>
        <div className="relative overflow-hidden border border-white/10 bg-black">
          <img
            src="/assets/images/study_rx_torax.jpg"
            alt="Radiografía portátil AP de tórax"
            className="h-44 w-full object-contain bg-black"
          />
          <span className="absolute right-2 bottom-2 border border-amber-400/50 bg-black/80 px-2 py-0.5 font-mono-tech text-[9px] text-amber-200">
            Hiperclaridad periférica derecha
          </span>
        </div>
      </div>
    );
  }

  // 4. Laboratorio (Valores estructurados)
  if (tag === 'LAB') {
    const isGas = idLower.includes('lab') || study.label.toLowerCase().includes('gasometr');
    const rows = isGas
      ? [
          { name: 'PaO₂', val: '61 mmHg', ref: '80–100', flag: 'BAJO' },
          { name: 'Lactato', val: '3.6 mmol/L', ref: '< 2.0', flag: 'ALTO' },
          { name: 'Hemoglobina', val: '9.8 g/dL', ref: '13.5–17.5', flag: 'BAJO' },
        ]
      : [
          { name: 'Glucemia Capilar (HGT)', val: study.result.match(/\d+\s*mg\/dL/)?.[0] ?? '104 mg/dL', ref: '70–110', flag: 'NORMAL' },
        ];
    return (
      <div className="border border-cyan-400/35 bg-[#041016] p-3 font-mono-tech text-[11px]">
        <div className="mb-2 flex justify-between border-b border-white/10 pb-1 text-[10px] text-cyan-200">
          <span>INFORME DE LABORATORIO</span>
          <span>MUESTRA PROCESADA</span>
        </div>
        <div className="space-y-1.5">
          {rows.map((r) => (
            <div key={r.name} className="flex items-center justify-between gap-2 border-b border-white/5 pb-1">
              <span className="text-slate-200">{r.name}</span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">{r.val}</span>
                <span className="text-[9px] text-[#a1b2a8]">(Ref: {r.ref})</span>
                <span
                  className={`px-1.5 py-0.5 text-[9px] font-bold ${
                    r.flag === 'NORMAL'
                      ? 'bg-emerald-950 text-emerald-300'
                      : 'bg-[#ff2e3b]/25 text-[#ff8e96]'
                  }`}
                >
                  {r.flag}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 5. Monitor / Triaje / Escena / Físico
  return (
    <div className="grid grid-cols-2 gap-2 border border-[#c5a059]/35 bg-[#05120b] p-3 font-mono-tech text-[11px]">
      <div className="border border-white/10 bg-black/50 p-2">
        <span className="text-[9px] text-[#a1b2a8]">FC / PA</span>
        <p className="font-bold text-emerald-300">
          {scene.heartRate} lpm · {scene.bpText}
        </p>
      </div>
      <div className="border border-white/10 bg-black/50 p-2">
        <span className="text-[9px] text-[#a1b2a8]">SpO₂ / FR</span>
        <p className="font-bold text-cyan-200">
          {scene.spo2}% · {scene.respiratoryRate} rpm
        </p>
      </div>
    </div>
  );
}

export function DiagnosticStudyViewer({ study, scene }: DiagnosticStudyViewerProps) {
  const [mirrorOpen, setMirrorOpen] = useState(false);

  return (
    <>
      <div className="border border-cyan-400/45 bg-[#081720] p-3">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileSearch className="h-4 w-4 text-cyan-300" />
            <div>
              <p className="font-mono-tech text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
                VISOR DE ESTUDIO · {study.tag}
              </p>
              <h4 className="text-xs font-bold text-white">{study.label}</h4>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMirrorOpen(true)}
            className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#c5a059]/60 bg-[#07170e] px-2.5 py-1 font-mono-tech text-[10px] font-bold text-[#e2c275] uppercase hover:bg-[#c5a059] hover:text-[#07170e]"
          >
            <Maximize2 className="h-3 w-3" /> Espejo / Ampliar
          </button>
        </div>

        {renderStudyVisual(study, scene)}

        <p className="mt-2.5 border-l-2 border-cyan-400 bg-black/40 px-3 py-2 text-xs leading-relaxed text-slate-100">
          {study.result}
        </p>
      </div>

      {/* Fullscreen Mirror / Classroom Projection Modal */}
      {mirrorOpen && (
        <div
          className="no-print fixed inset-0 z-[75] flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Espejo de estudio: ${study.label}`}
        >
          <div className="w-full max-w-2xl border border-cyan-400/60 bg-[#051017] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/12 bg-[#0b1f2b] px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <Activity className="h-5 w-5 text-cyan-300" />
                <div>
                  <p className="font-mono-tech text-[10px] font-bold tracking-wider text-cyan-300 uppercase">
                    ESPEJO DIAGNÓSTICO · {scene.patientName} ({scene.age} años)
                  </p>
                  <h3 className="font-heading text-base font-bold text-white">{study.label}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMirrorOpen(false)}
                aria-label="Cerrar espejo de estudio"
                className="flex h-9 w-9 items-center justify-center border border-white/25 text-white hover:border-[#c5a059]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              {renderStudyVisual(study, scene)}

              <div className="border border-cyan-400/35 bg-black/50 p-4">
                <p className="mb-1 flex items-center gap-1.5 font-mono-tech text-[10px] font-bold text-cyan-300 uppercase">
                  <Sparkles className="h-3.5 w-3.5" /> Lectura e Integración Clínica
                </p>
                <p className="text-sm leading-relaxed text-white">{study.result}</p>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] text-[#a1b2a8]">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#c5a059]" /> Vista espejo para cabina y proyección docente
                </span>
                <button
                  type="button"
                  onClick={() => setMirrorOpen(false)}
                  className="btn-editorial btn-editorial-gold min-h-[40px]"
                >
                  Volver al encuentro
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
