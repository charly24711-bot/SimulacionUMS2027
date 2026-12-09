import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  GraduationCap,
  HelpCircle,
  Home,
  ListChecks,
  Maximize2,
  MessageSquare,
  Minimize2,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppRoute } from './GlobalHeader';
import {
  ModuleInteractionGuideModal,
  type GuideModuleContext,
} from './ModuleInteractionGuideModal';

interface AssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, subTab?: string) => void;
  onNavigateMed303Flashcards: () => void;
  priorityCardCount: number;
  reportsCount: number;
  guideAutoVoice: boolean;
  onToggleGuideAutoVoice: () => void;
  isDoctorSpeaking: boolean;
  onSpeakRoute: (route: AppRoute) => void;
  onStopDoctorVoice: () => void;
}

type AssistantTab = 'inicio' | 'chat' | 'quiz' | 'guias';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  citation?: string;
}

interface LogicalStep {
  id: string;
  num: string;
  title: string;
  desc: string;
  route: AppRoute;
  subTab?: string;
  done: boolean;
  active: boolean;
}

interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIdx: number;
  rationale: string;
}

const KNOWLEDGE_BASE: { keywords: string[]; answer: string; citation: string }[] = [
  {
    keywords: ['rcp', 'compresion', 'paro', 'dea', 'desfibril'],
    answer:
      'En paro cardiorrespiratorio del adulto (AHA 2024 / ILCOR 2025): inicie compresiones torácicas de 100–120/min y 5–6 cm de profundidad con descompresión completa y pausas menores a 10 s. Solo la Fibrilación Ventricular (FV) y la TV sin pulso son ritmos desfibrilables.',
    citation: 'MED303 Unidad 5 · AHA 2024 / ILCOR 2025',
  },
  {
    keywords: ['hemorragia', 'torniquete', 'sangrado', 'bleed'],
    answer:
      'Ante hemorragia arterial exsanguinante en extremidad: aplique presión directa firme y coloque un torniquete 5–7 cm por encima de la herida (nunca sobre articulaciones) hasta detener el sangrado y el pulso distal. Registre siempre la hora exacta de aplicación.',
    citation: 'MED303 Unidad 4 · AHA/ARC 2024 · Stop the Bleed',
  },
  {
    keywords: ['march', 'xabcde', 'trauma', 'neumotorax'],
    answer:
      'La secuencia MARCH / XABCDE prioriza: X/M (Hemorragia Masiva exsanguinante), A (Vía Aérea con control cervical), R (Respiración — descartar neumotórax a tensión), C (Circulación y perfusión) y H (Hipotermia / Trauma craneal).',
    citation: 'MED303 Unidades 4, 6 y 11 · PHTLS 10ª ed. / ATLS',
  },
  {
    keywords: ['atragant', 'ovace', 'heimlich', 'obstruc'],
    answer:
      'En OVACE grave en adulto consciente (incapaz de toser o hablar): alternar 5 golpes interescapulares firmes con 5 compresiones abdominales (maniobra de Heimlich) hasta desobstruir o hasta pérdida de conciencia (pasar a RCP).',
    citation: 'MED303 Unidad 5 · ERC 2025 / AHA',
  },
  {
    keywords: ['shock', 'indice', 'presion', 'hipovolem'],
    answer:
      'El Índice de Shock se calcula como FC / Presión Arterial Sistólica. Normal: 0.5–0.7. Un valor ≥ 0.9 alerta hipoperfusión oculta y ≥ 1.2 indica shock crítico. Frene siempre el sangrado antes de expandir volumen.',
    citation: 'MED303 Unidad 6 · ATLS 10ª ed.',
  },
  {
    keywords: ['anafilaxia', 'adrenalina', 'alergia', 'picadura'],
    answer:
      'En anafilaxia severa, la adrenalina intramuscular (0.3–0.5 mg, solución 1:1000) en la cara anterolateral del muslo es la única primera línea. Los antihistamínicos y corticoides son solo coadyuvantes y nunca deben retrasarla.',
    citation: 'MED303 Unidad 9 · WAO 2024 / ERC 2025',
  },
  {
    keywords: ['nota', 'escala', 'aprob', 'evaluacion'],
    answer:
      'La evaluación clínica aplica el umbral mínimo del 60% y la escala oficial UPMS de 1 a 5: 0–59 (1 UNO), 60–69 (2 DOS), 70–79 (3 TRES), 80–90 (4 CUATRO) y 91–100 (5 CINCO).',
    citation: 'Evaluación Académica · Carrera de Medicina UPMS',
  },
];

const QUICK_PROMPTS = [
  '¿Cuándo se usa un torniquete?',
  '¿Qué significa la «X» del xABCDE?',
  '¿Cómo ayudo a alguien que se atraganta?',
  'Hazme una pregunta',
];

const QUIZ_BANK: QuizQuestion[] = [
  {
    id: 'qz-1',
    prompt: 'En Triaje START, un paciente no camina y presenta FR 34 rpm. ¿Qué prioridad corresponde?',
    options: ['VERDE (Diferible)', 'AMARILLO (Urgente)', 'ROJO (Inmediata)'],
    correctIdx: 2,
    rationale: 'FR > 30 rpm en protocolo START clasifica automáticamente como Prioridad ROJA.',
  },
  {
    id: 'qz-2',
    prompt: '¿Dónde debe colocarse el torniquete ante una hemorragia arterial femoral?',
    options: [
      'Directamente sobre la rodilla',
      '5–7 cm proximal a la herida, nunca sobre articulación',
      'Por debajo de la herida para reducir edema',
    ],
    correctIdx: 1,
    rationale: 'Siempre 5–7 cm por encima del sangrado ("high and tight" si no se ve claro), evitando articulaciones.',
  },
  {
    id: 'qz-3',
    prompt: '¿Cuál es el fármaco y vía de primera línea en anafilaxia severa con estridor?',
    options: [
      'Hidrocortisona IV lenta',
      'Clorfeniramina IM',
      'Adrenalina 0.3–0.5 mg IM (muslo anterolateral)',
    ],
    correctIdx: 2,
    rationale: 'La adrenalina IM es el único tratamiento salvavidas de primera línea; corticoides/antihistamínicos son coadyuvantes.',
  },
  {
    id: 'qz-4',
    prompt: 'Un paciente tiene FC 126 lpm y PAS 90 mmHg. ¿Cuál es su Índice de Shock?',
    options: ['0.71 (Normal)', '1.40 (Shock crítico)', '0.90 (Límite)'],
    correctIdx: 1,
    rationale: 'IS = FC / PAS = 126 / 90 = 1.40 (≥ 1.2 indica shock descompensado crítico).',
  },
];

const POCKET_GUIDES = [
  {
    title: 'START · Triaje Rápido',
    badge: 'UNIDAD 01',
    points: [
      '¿Camina? → SÍ = VERDE',
      '¿Respira? No tras abrir vía aérea = NEGRO',
      'FR > 30 o RC > 2s o no obedece órdenes = ROJO',
      'Resto sin criterios rojos = AMARILLO',
    ],
  },
  {
    title: 'MARCH / xABCDE Trauma',
    badge: 'ATLS · PHTLS',
    points: [
      'M / X: Hemorragia masiva (presión + torniquete)',
      'A: Vía aérea permeable + control cervical',
      'R: Respiración (descartar neumotórax a tensión)',
      'C: Circulación, accesos y control de shock',
      'H: Hipotermia y trauma craneal',
    ],
  },
  {
    title: 'RCP Adulto & DEA',
    badge: 'AHA / ILCOR 2025',
    points: [
      'Frecuencia: 100–120 compresiones/min',
      'Profundidad: 5–6 cm, descompresión completa',
      'Pausas < 10 segundos',
      'Solo FV y TV sin pulso son desfibrilables',
    ],
  },
  {
    title: 'Anafilaxia Severa',
    badge: 'WAO 2024',
    points: [
      '1ª línea: Adrenalina 1:1000 IM 0.3–0.5 mg',
      'Zona: cara anterolateral del muslo',
      'Repetir cada 5–15 min si persiste compromiso',
    ],
  },
];

export function AssistantDrawer({
  open,
  onClose,
  currentRoute,
  onNavigate,
  onNavigateMed303Flashcards,
  priorityCardCount,
  reportsCount,
  guideAutoVoice,
  onToggleGuideAutoVoice,
  isDoctorSpeaking,
  onSpeakRoute,
  onStopDoctorVoice,
}: AssistantDrawerProps) {
  const [tab, setTab] = useState<AssistantTab>('inicio');
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [expandedGuideIdx, setExpandedGuideIdx] = useState<number | null>(null);
  const [cprMetronomeOn, setCprMetronomeOn] = useState(false);
  const [interactionGuideOpen, setInteractionGuideOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hola, soy tu Doctor Asistente de Primeros Auxilios (MED303). Pregúntame un tema y te respondo con el material del curso, o pasa a QUIZ para practicar.',
      citation: 'Base Académica UPMS · 0 tokens',
    },
  ]);

  const steps: LogicalStep[] = [
    {
      id: 'step-med303',
      num: '01',
      title: 'Teoría, Anamnesis y Estetoscopio',
      desc: 'Revise la unidad en MED303, interrogue al paciente con el banco y ausculte los focos clínicos.',
      route: 'med303',
      subTab: 'teoria',
      done: currentRoute !== 'landing' || reportsCount > 0,
      active: currentRoute === 'landing' || currentRoute === 'med303',
    },
    {
      id: 'step-guardia',
      num: '02',
      title: 'Triaje Multi-Paciente (Modo Guardia)',
      desc: 'Clasifique 3 víctimas simultáneas bajo reloj START y priorice el código ROJO.',
      route: 'guardia',
      done: reportsCount > 0,
      active: currentRoute === 'guardia',
    },
    {
      id: 'step-march',
      num: '03',
      title: 'Secuencia de Trauma (MARCH / XABCDE)',
      desc: 'Ejecute el orden estricto de trauma sin omitir hemorragia masiva ni vía aérea.',
      route: 'march',
      done: reportsCount > 0,
      active: currentRoute === 'march',
    },
    {
      id: 'step-salaroja',
      num: '04',
      title: 'Estabilización en Sala Roja',
      desc: 'Controle el monitor multiparamétrico en vivo, dosis, vías y maniobras críticas.',
      route: 'sala-roja',
      done: reportsCount > 0,
      active: currentRoute === 'sala-roja',
    },
    {
      id: 'step-debriefing',
      num: '05',
      title: 'Debriefing INACSL y Acta PDF',
      desc: 'Analice sus omisiones, calificación UPMS (1–5) y genere el Acta verificable.',
      route: 'debriefing',
      done: reportsCount > 0,
      active: currentRoute === 'debriefing',
    },
    {
      id: 'step-fsrs',
      num: '06',
      title: 'Refuerzo Espaciado (Flashcards FSRS)',
      desc:
        priorityCardCount > 0
          ? `Tiene ${priorityCardCount} tarjetas prioritarias generadas por errores de simulación.`
          : 'Consolide el aprendizaje con repetición espaciada conectada a sus prácticas.',
      route: 'med303',
      subTab: 'flashcards',
      done: false,
      active: priorityCardCount > 0 && currentRoute === 'debriefing',
    },
  ];

  const nextStep: LogicalStep = (() => {
    if (currentRoute === 'landing') return steps[0];
    if (currentRoute === 'med303') return steps[1];
    if (currentRoute === 'guardia') return steps[2];
    if (currentRoute === 'march') return steps[3];
    if (currentRoute === 'sala-roja') return steps[4];
    if (currentRoute === 'debriefing' && priorityCardCount > 0) return steps[5];
    if (currentRoute === 'docente') return steps[4];
    return steps[0];
  })();

  const completedCount = steps.filter((s) => s.done).length;
  const progressPct = Math.round((completedCount / steps.length) * 100);

  const goStep = (step: LogicalStep) => {
    onClose();
    if (step.subTab === 'flashcards') {
      onNavigateMed303Flashcards();
    } else {
      onNavigate(step.route, step.subTab);
    }
  };

  const askQuestion = (raw: string) => {
    const q = raw.trim();
    if (!q) return;
    const normalized = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    if (normalized.includes('hazme una pregunta') || normalized === 'quiz') {
      setTab('quiz');
      return;
    }

    const matched = KNOWLEDGE_BASE.find((entry) =>
      entry.keywords.some((kw) => normalized.includes(kw)),
    );

    const reply: ChatMessage = matched
      ? {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: matched.answer,
          citation: matched.citation,
        }
      : {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: 'Para este tema podés consultar las guías de bolsillo en la pestaña GUÍAS o seguir el paso recomendado en INICIO.',
          citation: 'Portal MED303 · UPMS',
        };

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: q },
      reply,
    ]);
    setInput('');
  };

  const resetChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Hola, soy tu Doctor Asistente de Primeros Auxilios (MED303). Pregúntame un tema y te respondo con el material del curso, o pasa a QUIZ para practicar.',
        citation: 'Base Académica UPMS · 0 tokens',
      },
    ]);
    setInput('');
  };

  const currentQuiz = QUIZ_BANK[quizIdx];

  // Live 110 BPM Web Audio CPR metronome
  const toggleCprMetronome = () => {
    setCprMetronomeOn((prev) => {
      const next = !prev;
      if (next) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const playClick = () => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.frequency.value = 880;
            g.gain.setValueAtTime(0.25, ctx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.065);
          };
          playClick();
          const intervalId = window.setInterval(playClick, Math.round(60000 / 110));
          (window as unknown as { __cprMetronome?: { id: number; ctx: AudioContext } }).__cprMetronome = {
            id: intervalId,
            ctx,
          };
        }
      } else {
        const ref = (window as unknown as { __cprMetronome?: { id: number; ctx: AudioContext } })
          .__cprMetronome;
        if (ref) {
          window.clearInterval(ref.id);
          void ref.ctx.close();
        }
      }
      return next;
    });
  };

  if (!open) return null;

  return (
    <div className="no-print pointer-events-none fixed inset-0 z-50 flex items-end justify-end p-3 sm:p-5">
      <aside
        className={`pointer-events-auto flex flex-col overflow-hidden rounded-2xl border border-[#c5a059]/45 bg-[#07150e]/95 shadow-[0_24px_60px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-all duration-300 ${
          expanded ? 'h-[86vh] w-full max-w-xl' : 'h-[580px] max-h-[84vh] w-full max-w-[400px]'
        }`}
      >
        {/* Top Assistant Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-[#0d2e1c] to-[#07150e] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src="/assets/images/doctor_3d_guide.jpg"
                alt="Doctor Asistente 3D UPMS"
                className={`h-11 w-11 rounded-full border-2 object-cover object-top ${
                  isDoctorSpeaking ? 'border-emerald-400' : 'border-[#c5a059]'
                }`}
              />
              <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-[#07150e] bg-emerald-400" />
            </div>
            <div>
              <h2 className="font-display text-base leading-none tracking-wide text-white">
                ASISTENTE UPMS
              </h2>
              <p className="mt-1 flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.14em] text-[#e2c275] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {isDoctorSpeaking ? 'EXPLICANDO EN VOZ...' : `EN LÍNEA · ${progressPct}%`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleGuideAutoVoice}
              title={guideAutoVoice ? 'Silenciar voz automática' : 'Activar voz automática'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#e2c275] hover:border-[#c5a059]"
            >
              {guideAutoVoice ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 text-[#a1b2a8]" />}
            </button>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              title={expanded ? 'Contraer ventana' : 'Expandir ventana'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:border-[#c5a059]"
            >
              {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar asistente"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:border-[#ff2e3b] hover:text-[#ff5a64]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 4 Navigation Tabs: INICIO | CHAT | QUIZ | GUÍAS */}
        <div className="grid grid-cols-4 border-b border-white/10 bg-[#05100a]">
          {(
            [
              { id: 'inicio', label: 'INICIO', icon: Home },
              { id: 'chat', label: 'CHAT', icon: MessageSquare },
              { id: 'quiz', label: 'QUIZ', icon: GraduationCap },
              { id: 'guias', label: 'GUÍAS', icon: ListChecks },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex cursor-pointer items-center justify-center gap-1.5 border-b-2 py-2.5 font-mono-tech text-[10px] tracking-[0.12em] uppercase transition-colors ${
                  active
                    ? 'border-[#ff2e3b] bg-white/[0.04] text-white'
                    : 'border-transparent text-[#a1b2a8] hover:text-white'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#ff5a64]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: INICIO (Logical 6-Step Route + Audio Briefing) */}
        {tab === 'inicio' && (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0d2e1c]/60 px-4 py-2">
              <span className="font-mono-tech text-[10px] text-[#e2c275] uppercase">
                PASO {nextStep.num} / 06 · SIGUIENTE
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInteractionGuideOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#c5a059]/60 bg-[#07150e] px-2.5 py-1 font-mono-tech text-[10px] text-[#e2c275] uppercase hover:bg-[#c5a059] hover:text-[#07150e]"
                >
                  <HelpCircle className="h-3 w-3" /> Ejemplo animado
                </button>
                {isDoctorSpeaking ? (
                  <button
                    type="button"
                    onClick={onStopDoctorVoice}
                    className="inline-flex items-center gap-1 rounded-md border border-[#ff2e3b]/60 bg-[#ff2e3b]/15 px-2.5 py-1 font-mono-tech text-[10px] text-[#ff5a64] uppercase"
                  >
                    <VolumeX className="h-3 w-3" /> Detener
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSpeakRoute(currentRoute)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#c5a059]/60 bg-[#07150e] px-2.5 py-1 font-mono-tech text-[10px] text-[#e2c275] uppercase hover:bg-[#c5a059] hover:text-[#07150e]"
                  >
                    <Volume2 className="h-3 w-3" /> Escuchar módulo
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-3.5">
              {steps.map((step) => {
                const isNext = step.id === nextStep.id;
                return (
                  <div
                    key={step.id}
                    className={`flex items-start gap-2 rounded-xl border p-2.5 transition-all ${
                      isNext
                        ? 'border-[#e2c275] bg-[#c5a059]/12'
                        : step.active
                          ? 'border-emerald-400/50 bg-[#0d2e1c]/60'
                          : 'border-white/10 bg-black/30 hover:border-[#c5a059]/45'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => goStep(step)}
                      className="flex flex-1 cursor-pointer items-start gap-2.5 text-left"
                    >
                      <div className="mt-0.5 shrink-0">
                        {step.done ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : step.route === 'sala-roja' ? (
                          <Activity className="h-4 w-4 text-[#ff5a64]" />
                        ) : step.route === 'march' || step.route === 'guardia' ? (
                          <ShieldAlert className="h-4 w-4 text-amber-300" />
                        ) : step.route === 'debriefing' ? (
                          <FileText className="h-4 w-4 text-[#e2c275]" />
                        ) : (
                          <Sparkles className="h-4 w-4 text-[#c5a059]" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tech text-[10px] text-[#c5a059]">
                            PASO {step.num}
                            {step.active ? ' · ESTÁS AQUÍ' : isNext ? ' · SIGUIENTE' : ''}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#a1b2a8]" />
                        </div>
                        <p className="text-xs font-semibold text-white">{step.title}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#a1b2a8]">{step.desc}</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSpeakRoute(step.route)}
                      title={`Escuchar Paso ${step.num}`}
                      className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-[#07150e] text-[#e2c275] hover:border-[#c5a059]"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-white/10 p-3 space-y-2">
              <button
                type="button"
                onClick={toggleCprMetronome}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2 text-left text-xs transition-colors ${
                  cprMetronomeOn
                    ? 'border-[#ff2e3b] bg-[#ff2e3b]/20 text-white'
                    : 'border-white/15 bg-white/[0.03] text-[#d4e0d8] hover:border-[#c5a059]'
                }`}
              >
                <span className="flex items-center gap-2 font-semibold">
                  <Activity className={`h-4 w-4 ${cprMetronomeOn ? 'animate-pulse text-[#ff5a64]' : 'text-[#ff5a64]'}`} />
                  RITMO DE RCP (110 LPM)
                </span>
                <span className="font-mono-tech text-[10px] text-[#e2c275]">
                  {cprMetronomeOn ? 'SONANDO · DETENER' : 'METRÓNOMO'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => goStep(nextStep)}
                className="btn-editorial btn-editorial-gold w-full !py-2 !text-[11px]"
              >
                <span>Continuar al Paso {nextStep.num}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: CHAT (Local Zero-Token MED303 Course Assistant) */}
        {tab === 'chat' && (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl border p-3 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'ml-8 border-[#c5a059]/40 bg-[#0d2e1c] text-white'
                      : 'mr-3 border-white/12 bg-white/[0.03] text-[#eef4f6]'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.id === 'welcome' && (
                    <div className="mt-3 flex flex-col items-start gap-1.5">
                      {QUICK_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => askQuestion(prompt)}
                          className="cursor-pointer rounded-full border border-[#ff2e3b]/45 bg-[#ff2e3b]/10 px-3 py-1 text-left text-[11px] text-[#f8d7da] transition-colors hover:border-[#ff5a64] hover:bg-[#ff2e3b]/20 hover:text-white"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}
                  {m.citation && m.id !== 'welcome' && (
                    <p className="mt-2 font-mono-tech text-[9px] tracking-wider text-[#c5a059] uppercase">
                      Ref: {m.citation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 bg-[#05100a] p-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  askQuestion(input);
                }}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={resetChat}
                  title="Reiniciar chat"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#a1b2a8] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Escribe tu duda..."
                  className="flex-1 rounded-full border border-white/18 bg-[#07150e] px-3.5 py-2 text-xs text-white placeholder-[#a1b2a8] focus:border-[#c5a059] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Enviar consulta"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#b91c28] text-white hover:bg-[#ff2e3b]"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: QUIZ (Interactive Self-Check) */}
        {tab === 'quiz' && (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto p-4">
            <div>
              <div className="flex items-center justify-between font-mono-tech text-[10px] text-[#c5a059] uppercase">
                <span>PREGUNTA {quizIdx + 1} DE {QUIZ_BANK.length}</span>
                <span>ACIERTOS: {quizScore}</span>
              </div>
              <p className="mt-3 text-sm font-semibold leading-snug text-white">
                {currentQuiz.prompt}
              </p>

              <div className="mt-4 space-y-2">
                {currentQuiz.options.map((opt, i) => {
                  const answered = quizPicked !== null;
                  const isCorrect = i === currentQuiz.correctIdx;
                  const isSelected = quizPicked === i;
                  const letters = ['A', 'B', 'C', 'D'];
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setQuizPicked(i);
                        if (isCorrect) setQuizScore((s) => s + 1);
                      }}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-left text-xs transition-colors ${
                        answered
                          ? isCorrect
                            ? 'border-emerald-400 bg-emerald-950/50 text-emerald-200'
                            : isSelected
                              ? 'border-[#ff2e3b] bg-[#ff2e3b]/20 text-red-200'
                              : 'border-white/10 bg-black/25 text-[#a1b2a8]'
                          : 'border-white/18 bg-white/[0.03] text-white hover:border-[#c5a059]'
                      }`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#ff2e3b]/40 bg-[#ff2e3b]/15 font-mono-tech text-[10px] font-bold text-[#ff5a64]">
                        {letters[i] ?? i + 1}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {quizPicked !== null && (
                <div className="mt-4 rounded-xl border border-[#c5a059]/40 bg-[#0d2e1c]/70 p-3 text-xs text-[#e2c275]">
                  <strong className="block font-mono-tech text-[10px] uppercase">
                    Fundamento Clínico:
                  </strong>
                  <p className="mt-1 text-white/90">{currentQuiz.rationale}</p>
                </div>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              {quizIdx < QUIZ_BANK.length - 1 ? (
                <button
                  type="button"
                  disabled={quizPicked === null}
                  onClick={() => {
                    setQuizIdx((i) => i + 1);
                    setQuizPicked(null);
                  }}
                  className="btn-editorial btn-editorial-gold w-full !py-2 !text-[11px] disabled:opacity-40"
                >
                  Siguiente Pregunta <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setQuizIdx(0);
                    setQuizPicked(null);
                    setQuizScore(0);
                  }}
                  className="btn-editorial btn-editorial-gold w-full !py-2 !text-[11px]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reiniciar Quiz ({quizScore}/{QUIZ_BANK.length})
                </button>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: GUÍAS (Expandable Step-by-Step Clinical Protocols) */}
        {tab === 'guias' && (
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#ff5a64] uppercase">
              ACTUACIONES PASO A PASO
            </p>
            {POCKET_GUIDES.map((guide, idx) => {
              const isOpen = expandedGuideIdx === idx;
              return (
                <div
                  key={guide.title}
                  className="rounded-xl border border-white/12 bg-white/[0.03] transition-colors hover:border-[#c5a059]/45"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedGuideIdx(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-display text-2xl text-white/30">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <h3 className="font-heading text-xs font-bold text-white uppercase">
                          {guide.title}
                        </h3>
                        <p className="mt-0.5 font-mono-tech text-[9px] text-[#a1b2a8]">
                          {guide.badge}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono-tech text-[10px] text-[#ff5a64]">
                      {guide.points.length} PASOS {isOpen ? '▾' : '›'}
                    </span>
                  </button>
                  {isOpen && (
                    <ul className="space-y-1.5 border-t border-white/10 px-4 py-3 text-[11px] text-[#d4e0d8]">
                      {guide.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-1.5">
                          <BookOpen className="mt-0.5 h-3 w-3 shrink-0 text-[#c5a059]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <p className="border-t border-white/8 bg-[#05100a] px-3 py-1.5 text-center font-mono-tech text-[9px] text-[#a1b2a8]">
          Material educativo UPMS · En emergencias reales llame al servicio de urgencias.
        </p>
      </aside>

      <ModuleInteractionGuideModal
        open={interactionGuideOpen}
        context={
          (currentRoute === 'sala-roja' || currentRoute === 'march'
            ? currentRoute
            : currentRoute === 'med303' || currentRoute === 'guardia'
              ? currentRoute
              : 'general') as GuideModuleContext
        }
        onClose={() => setInteractionGuideOpen(false)}
      />
    </div>
  );
}
