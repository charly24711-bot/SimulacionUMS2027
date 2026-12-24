import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Brain,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileSearch,
  HelpCircle,
  MessageSquare,
  MousePointerClick,
  Pause,
  Play,
  Sparkles,
  Stethoscope,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DoctorGuideAvatar } from './DoctorGuideAvatar';

export type GuideModuleContext =
  | 'patient-encounter'
  | 'sala-roja'
  | 'march'
  | 'med303'
  | 'guardia'
  | 'general';

interface ModuleInteractionGuideModalProps {
  open: boolean;
  context: GuideModuleContext;
  moduleLabel?: string;
  onClose: () => void;
}

interface GuideStep {
  id: string;
  num: string;
  title: string;
  actionSummary: string;
  noSpoilerTip: string;
  audioUrl: string;
  demoType: 'dialogue' | 'auscultation' | 'glasgow' | 'studies' | 'diagnosis' | 'monitor' | 'sequence';
}

const PATIENT_ENCOUNTER_STEPS: GuideStep[] = [
  {
    id: 'g-dialogue',
    num: '01',
    title: 'Anamnesis por Voz e IA',
    actionSummary:
      'Elegí una pregunta en la pestaña "1. Diálogo". El médico tratante la formula en voz alta y el paciente responde en video en tiempo real.',
    noSpoilerTip:
      'Atención: algunas preguntas del banco son distractores de baja prioridad. Priorizá según la urgencia del cuadro.',
    audioUrl: '/assets/audio/guide_step_01.mp3',
    demoType: 'dialogue',
  },
  {
    id: 'g-physical',
    num: '02',
    title: 'Auscultación y Examen Físico',
    actionSummary:
      'Pasá a la pestaña "2. Físico" y tocá cada foco anatómico para escuchar sonidos reales en tus auriculares y registrar el hallazgo.',
    noSpoilerTip:
      'Explorá los focos relevantes antes de sacar conclusiones; el sistema registra cada zona examinada.',
    audioUrl: '/assets/audio/guide_step_02.mp3',
    demoType: 'auscultation',
  },
  {
    id: 'g-glasgow',
    num: '03',
    title: 'Escala de Glasgow y Linterna Pupilar',
    actionSummary:
      'En "3. Glasgow", ejecutá primero los estímulos (Ocular, Verbal, Motor) y probá la linterna pupilar sobre los ojos para observar la respuesta.',
    noSpoilerTip:
      'Observá la reacción del paciente antes de fijar tu puntuación O-V-M y el estado pupilar.',
    audioUrl: '/assets/audio/guide_step_03.mp3',
    demoType: 'glasgow',
  },
  {
    id: 'g-studies',
    num: '04',
    title: 'Estudios Complementarios',
    actionSummary:
      'En "4. Estudios", solicitá los exámenes pertinentes (ECG, Rx o laboratorio). Cada resultado aparece en la línea clínica.',
    noSpoilerTip:
      'Pedí solo los estudios que aporten valor clínico en el contexto de emergencia.',
    audioUrl: '/assets/audio/guide_step_04.mp3',
    demoType: 'studies',
  },
  {
    id: 'g-dx',
    num: '05',
    title: 'Diagnóstico Presuntivo y Cierre',
    actionSummary:
      'En "5. Dx", seleccioná tu hipótesis diagnóstica principal y confirmala para pasar al manejo en Sala Roja / MARCH.',
    noSpoilerTip:
      'Combiná lo que escuchaste en la entrevista, el examen físico y los estudios para decidir.',
    audioUrl: '/assets/audio/guide_step_05.mp3',
    demoType: 'diagnosis',
  },
];

const SIMULATOR_STEPS: GuideStep[] = [
  {
    id: 's-monitor',
    num: '01',
    title: 'Lectura del Monitor Multiparamétrico',
    actionSummary:
      'Observá la tendencia en vivo de FC, PA, SpO₂, FR y el trazado ECG. Los signos cambian segundo a segundo según el estado clínico.',
    noSpoilerTip:
      'No mires un solo número aislado: evaluá la tendencia hemodinámica completa.',
    audioUrl: '/assets/audio/guide_sim_01.mp3',
    demoType: 'monitor',
  },
  {
    id: 's-sequence',
    num: '02',
    title: 'Orden de Intervenciones Críticas',
    actionSummary:
      'Tocá las conductas del panel de intervenciones en secuencia clínica lógica. Algunas maniobras requieren haber resuelto un paso previo.',
    noSpoilerTip:
      'Una acción correcta en el momento equivocado puede penalizarse como prematura; respetá prioridades ABCDE / MARCH.',
    audioUrl: '/assets/audio/guide_sim_02.mp3',
    demoType: 'sequence',
  },
  {
    id: 's-debrief',
    num: '03',
    title: 'Auditoría INACSL y Refuerzo FSRS',
    actionSummary:
      'Al estabilizar o finalizar el escenario, abrí el Debriefing para revisar tu línea de tiempo cronológica y tu Acta UPMS.',
    noSpoilerTip:
      'Los errores cometidos generan tarjetas de repaso automático para reforzar el concepto.',
    audioUrl: '/assets/audio/guide_sim_03.mp3',
    demoType: 'diagnosis',
  },
];

function AnimatedDemoStage({ demoType }: { demoType: GuideStep['demoType'] }) {
  return (
    <div className="relative flex h-48 w-full flex-col justify-between overflow-hidden border border-[#c5a059]/40 bg-[#040d08] p-4">
      {/* Subtle clinical grid */}
      <div className="clinical-dot-grid pointer-events-none absolute inset-0 opacity-50" />

      {/* Top Mock Bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-2 font-mono-tech text-[10px] text-[#a1b2a8]">
        <span className="inline-flex items-center gap-1.5 text-[#e2c275]">
          <Sparkles className="h-3 w-3" /> SIMULACIÓN DE EJEMPLO (SIN DATOS DEL CASO)
        </span>
        <span className="border border-emerald-400/40 bg-emerald-950/50 px-2 py-0.5 text-[9px] text-emerald-300">
          DEMO INTERACTIVA
        </span>
      </div>

      {/* Animated Visual Metaphor */}
      <div className="relative z-10 flex flex-1 items-center justify-center py-2">
        {demoType === 'dialogue' && (
          <div className="flex w-full max-w-md flex-col gap-2">
            <div className="flex items-center justify-between border border-[#c5a059]/60 bg-[#0e3520] px-3 py-2 text-xs text-white shadow">
              <span className="flex items-center gap-2">
                <MessageSquare className="h-3.5 w-3.5 text-[#e2c275]" />
                <span>“Pregunta clínica de ejemplo...”</span>
              </span>
              <MousePointerClick className="guide-pointer-bob h-4 w-4 text-[#e2c275]" />
            </div>
            <div className="ml-6 border border-[#ff5a64]/50 bg-[#211319] px-3 py-2 text-xs text-[#ffb3b8]">
              Paciente responde en video y voz → aparece hallazgo clínico.
            </div>
          </div>
        )}

        {demoType === 'auscultation' && (
          <div className="flex w-full max-w-md items-center justify-around gap-4">
            <div className="relative flex h-24 w-36 items-center justify-center border border-white/15 bg-[#07170e]">
              <span className="font-mono-tech text-[9px] text-[#a1b2a8] uppercase">
                Tórax / Focos
              </span>
              <span className="absolute top-5 left-7 h-3 w-3 animate-ping rounded-full bg-[#e2c275]/70" />
              <span className="absolute top-5 left-7 h-3 w-3 rounded-full bg-[#e2c275]" />
              <span className="absolute top-12 right-8 h-3 w-3 rounded-full border border-white/40 bg-black/60" />
              <Stethoscope className="guide-stethoscope-glide absolute h-6 w-6 text-emerald-300 drop-shadow" />
            </div>
            <div className="space-y-1.5 text-left font-mono-tech text-[10px]">
              <p className="text-emerald-300">1. Tocá un foco</p>
              <p className="text-[#e2c275]">2. Escuchá el audio real</p>
              <p className="text-[#a1b2a8]">3. Leé el hallazgo</p>
            </div>
          </div>
        )}

        {demoType === 'glasgow' && (
          <div className="flex w-full max-w-md items-center justify-between gap-4">
            <div className="flex flex-1 flex-col gap-1.5">
              <div className="flex items-center justify-between border border-[#c5a059]/60 bg-[#0d2e1c] px-2.5 py-1.5 font-mono-tech text-[10px] text-[#e2c275]">
                <span>Estímulo O / V / M</span>
                <MousePointerClick className="guide-pointer-bob h-3.5 w-3.5" />
              </div>
              <div className="border border-cyan-400/40 bg-cyan-950/40 px-2.5 py-1.5 font-mono-tech text-[10px] text-cyan-200">
                Linterna pupilar → observar reflejo
              </div>
            </div>
            <div className="flex h-20 w-24 flex-col items-center justify-center border border-white/15 bg-black/60 font-mono-tech">
              <Brain className="mb-1 h-5 w-5 text-[#e2c275]" />
              <span className="text-[10px] text-[#a1b2a8]">GCS O·V·M</span>
              <span className="text-xs font-bold text-white">TU PUNTAJE</span>
            </div>
          </div>
        )}

        {demoType === 'studies' && (
          <div className="flex w-full max-w-md items-center justify-between gap-3">
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center justify-between border border-cyan-400/50 bg-[#0d1f2b] px-3 py-1.5 font-mono-tech text-[10px] text-cyan-200">
                <span className="flex items-center gap-1.5">
                  <FileSearch className="h-3.5 w-3.5" /> Solicitar Estudio (Ej: ECG / Rx)
                </span>
                <MousePointerClick className="guide-pointer-bob h-3.5 w-3.5" />
              </div>
              <div className="h-1.5 w-full overflow-hidden bg-white/10">
                <div className="guide-progress-scan h-full bg-cyan-400" />
              </div>
              <p className="font-mono-tech text-[10px] text-[#a1b2a8]">
                El informe clínico se suma automáticamente a tu historial.
              </p>
            </div>
          </div>
        )}

        {demoType === 'diagnosis' && (
          <div className="flex w-full max-w-md items-center justify-between gap-3 border border-[#c5a059]/50 bg-[#0d2e1c]/80 px-4 py-3">
            <div className="space-y-1">
              <p className="font-mono-tech text-[10px] font-bold text-[#e2c275] uppercase">
                Cierre del Razonamiento
              </p>
              <p className="text-xs text-white">
                Elegí tu hipótesis diagnóstica → Confirmar → Pasar a acción o Debriefing.
              </p>
            </div>
            <ClipboardCheck className="guide-pointer-bob h-7 w-7 shrink-0 text-emerald-300" />
          </div>
        )}

        {demoType === 'monitor' && (
          <div className="flex w-full max-w-md flex-col gap-2">
            <div className="flex items-center justify-between border border-emerald-500/40 bg-black px-3 py-2 font-mono-tech text-xs">
              <span className="flex items-center gap-2 text-emerald-400">
                <Activity className="h-4 w-4 animate-pulse" /> ECG · SpO₂ · PA
              </span>
              <span className="text-[#e2c275]">TENDENCIA EN VIVO</span>
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono-tech text-[10px]">
              <div className="border border-white/15 bg-[#07170e] p-1.5 text-center text-emerald-300">
                FC (lpm)
              </div>
              <div className="border border-white/15 bg-[#07170e] p-1.5 text-center text-amber-200">
                PA (mmHg)
              </div>
              <div className="border border-white/15 bg-[#07170e] p-1.5 text-center text-cyan-200">
                SpO₂ (%)
              </div>
            </div>
          </div>
        )}

        {demoType === 'sequence' && (
          <div className="flex w-full max-w-md flex-col gap-1.5 font-mono-tech text-[10px]">
            <div className="flex items-center justify-between border border-emerald-400/50 bg-emerald-950/40 px-3 py-1.5 text-emerald-200">
              <span>Paso A: Prioridad Inmediata</span>
              <span>✓</span>
            </div>
            <div className="flex items-center justify-between border border-[#c5a059]/60 bg-[#0d2e1c] px-3 py-1.5 text-[#e2c275]">
              <span>Paso B: Conducta Dependiente</span>
              <MousePointerClick className="guide-pointer-bob h-3.5 w-3.5" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ModuleInteractionGuideModal({
  open,
  context,
  moduleLabel,
  onClose,
}: ModuleInteractionGuideModalProps) {
  const steps =
    context === 'sala-roja' || context === 'march' ? SIMULATOR_STEPS : PATIENT_ENCOUNTER_STEPS;

  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const autoPlayRef = useRef(autoPlay);
  autoPlayRef.current = autoPlay;

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  const stopVoice = () => {
    clearAdvanceTimer();
    if (audioRef.current) {
      audioRef.current.onplay = null;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsSpeaking(false);
  };

  useEffect(() => {
    if (!open) {
      stopVoice();
      return;
    }
    setStepIdx(0);
    setAutoPlay(true);
    return () => stopVoice();
  }, [open, context]);

  // When muted, advance on a comfortable reading timer if autoPlay is on.
  useEffect(() => {
    if (!open || !autoPlay || voiceOn) return;
    const id = window.setTimeout(() => {
      setStepIdx((prev) => (prev + 1 < steps.length ? prev + 1 : prev));
    }, 9000);
    return () => window.clearTimeout(id);
  }, [open, autoPlay, voiceOn, stepIdx, steps.length]);

  useEffect(() => {
    if (!open || !voiceOn) {
      stopVoice();
      return;
    }
    const step = steps[stepIdx % steps.length];
    stopVoice();
    window.dispatchEvent(new CustomEvent('upms:stop-doctor-guide'));
    const audio = new Audio(step.audioUrl);
    audioRef.current = audio;

    const scheduleNextIfAuto = () => {
      if (!autoPlayRef.current) return;
      clearAdvanceTimer();
      advanceTimerRef.current = window.setTimeout(() => {
        if (!autoPlayRef.current) return;
        setStepIdx((prev) => (prev + 1 < steps.length ? prev + 1 : prev));
      }, 900);
    };

    audio.onplay = () => setIsSpeaking(true);
    audio.onended = () => {
      setIsSpeaking(false);
      scheduleNextIfAuto();
    };
    audio.onerror = () => {
      setIsSpeaking(false);
      if (autoPlayRef.current) {
        clearAdvanceTimer();
        advanceTimerRef.current = window.setTimeout(() => {
          setStepIdx((prev) => (prev + 1 < steps.length ? prev + 1 : prev));
        }, 9000);
      }
    };
    void audio.play().catch(() => {
      setIsSpeaking(false);
    });
    return () => stopVoice();
  }, [open, voiceOn, stepIdx, steps]);

  if (!open) return null;

  const current = steps[stepIdx % steps.length];

  return (
    <div
      className="no-print fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Guía animada de interacción en cabina"
    >
      <div className="animate-panel-enter w-full max-w-xl border border-[#c5a059]/70 bg-[#07170e] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/12 bg-[#0d2e1c] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 shrink-0 text-[#e2c275]" />
            <div>
              <p className="font-mono-tech text-[10px] font-bold tracking-[0.16em] text-[#e2c275] uppercase">
                GUÍA ANIMADA DE USO · SIN SPOILERS
              </p>
              <h3 className="font-heading text-sm font-bold text-white sm:text-base">
                {moduleLabel ?? 'Cómo interactuar en este módulo'}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setVoiceOn((v) => !v)}
              title={voiceOn ? 'Silenciar Doctor Guía' : 'Activar voz del Doctor Guía'}
              className="inline-flex min-h-[36px] items-center gap-1 border border-white/20 bg-[#07170e] px-2.5 py-1 font-mono-tech text-[10px] text-[#e2c275] uppercase hover:border-[#c5a059]"
            >
              {voiceOn ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#a1b2a8]" />
              )}
              <span className="hidden sm:inline">{voiceOn ? 'Voz' : 'Mudo'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className="inline-flex min-h-[36px] items-center gap-1 border border-white/20 bg-[#07170e] px-2.5 py-1 font-mono-tech text-[10px] text-[#e2c275] uppercase hover:border-[#c5a059]"
            >
              {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {autoPlay ? 'Pausa' : 'Auto'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar guía"
              className="flex h-9 w-9 items-center justify-center border border-white/25 text-white hover:border-[#c5a059]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Step Pills */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 bg-[#0a2115] px-5 py-2.5">
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setStepIdx(idx);
              }}
              className={`min-h-[34px] border px-3 py-1 font-mono-tech text-[10px] font-bold uppercase transition-colors ${
                idx === stepIdx
                  ? 'border-[#c5a059] bg-[#c5a059] text-[#07170e]'
                  : 'border-white/15 bg-[#07170e] text-[#a1b2a8] hover:text-white'
              }`}
            >
              Paso {s.num}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          <AnimatedDemoStage key={current.id} demoType={current.demoType} />

          <div className="flex items-start gap-3.5 border border-[#c5a059]/35 bg-[#040d08] p-3.5">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#e2c275]/80 bg-[#07170e]">
              <DoctorGuideAvatar isSpeaking={isSpeaking} />
            </div>
            <div className="space-y-1.5">
              <p className="font-mono-tech text-[11px] font-bold tracking-wider text-[#e2c275] uppercase">
                Doctor Guía · Paso {current.num}: {current.title}
              </p>
              <p className="text-sm leading-relaxed text-white">{current.actionSummary}</p>
              <p className="border-l-2 border-[#c5a059] bg-[#0d2e1c]/60 px-3 py-1.5 text-xs text-[#a1b2a8]">
                <strong className="text-[#e2c275]">Criterio clínico:</strong> {current.noSpoilerTip}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-3 border-t border-white/12 bg-[#0d2e1c]/70 px-5 py-3">
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setStepIdx((prev) => (prev - 1 + steps.length) % steps.length);
            }}
            className="inline-flex min-h-[42px] items-center gap-1.5 border border-white/25 bg-[#07170e] px-4 py-2 font-mono-tech text-xs text-white hover:border-[#c5a059]"
          >
            <ChevronLeft className="h-4 w-4" /> Anterior
          </button>

          <span className="font-mono-tech text-[11px] text-[#a1b2a8]">
            {stepIdx + 1} / {steps.length}
          </span>

          {stepIdx === steps.length - 1 ? (
            <button
              type="button"
              onClick={onClose}
              className="btn-editorial btn-editorial-gold min-h-[42px]"
            >
              Entendido, empezar
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setStepIdx((prev) => (prev + 1) % steps.length);
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#c5a059] bg-[#c5a059] px-4 py-2 font-mono-tech text-xs font-bold text-[#07170e] hover:bg-[#e2c275]"
            >
              Siguiente <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
