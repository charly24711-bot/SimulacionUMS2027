import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  FileText,
  Layers,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import type { AppRoute } from '../components/GlobalHeader';
import type { StudentProfile } from '../../application/storage';
import { getPatientSceneForUnit } from '../../data/scenes/patientScenes';

interface EditorialLandingProps {
  onNavigate: (route: AppRoute, subTab?: string) => void;
  onLaunchScenario: (mode: 'sala-roja' | 'march', scenarioId: string) => void;
  onLaunchUnitScene?: (unitNumber: number) => void;
  studentProfile?: StudentProfile;
  onOpenStudentModal?: () => void;
  reportsCount?: number;
  priorityCardCount?: number;
}

const FEATURED_UNITS = [
  {
    unitNumber: 1,
    code: 'MÓDULO 01',
    patient: 'Mateo Rojas (32 años)',
    focus: 'Shock Hipovolémico y Control de Hemorragias',
    tools: 'Anamnesis IA · Estetoscopio · Glasgow · Estudios',
    badge: 'VIDEO + VOZ IA ACTIVO',
  },
  {
    unitNumber: 2,
    code: 'MÓDULO 02',
    patient: 'Lucas Benítez (24 años)',
    focus: 'Trauma Torácico y Mecánica Ventilatoria',
    tools: 'Anamnesis IA · Auscultación Bilateral · Rx/ECG',
    badge: 'VIDEO + VOZ IA ACTIVO',
  },
  {
    unitNumber: 3,
    code: 'MÓDULO 03',
    patient: 'Sofía Méndez (28 años)',
    focus: 'Evaluación Neurológica, Glasgow y Reflejo Pupilar',
    tools: 'Anamnesis IA · Linterna Pupilar · Escala GCS',
    badge: 'VIDEO + VOZ IA ACTIVO',
  },
  {
    unitNumber: 4,
    code: 'MÓDULO 04',
    patient: 'Diego Villalba (26 años)',
    focus: 'Acercamiento: OVACE y Control de Hemorragias',
    tools: 'Anamnesis · Índice de Shock · Torniquete · Conducta',
    badge: 'VIDEO Q1 + VOZ ACTIVO',
  },
];

export function EditorialLanding({
  onNavigate,
  onLaunchScenario,
  onLaunchUnitScene,
  studentProfile,
  onOpenStudentModal,
  reportsCount = 0,
  priorityCardCount = 0,
}: EditorialLandingProps) {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-24 pb-20 sm:px-8">
      {/* Compact Session & Quick-Start Bar */}
      <section className="upms-vip-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="font-mono-tech text-[11px] font-bold tracking-[0.2em] text-[#c5a059] uppercase">
              CENTRO DE SIMULACIÓN CLÍNICA · UPMS MEDICINA CDE
            </p>
            <h1 className="font-display mt-2 text-4xl leading-none text-white sm:text-5xl">
              SELECTOR DE <span className="text-stroke-gold">MÓDULOS Y ESTACIONES</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#a1b2a8]">
              Elegí directamente el módulo clínico, simulador de emergencia o herramienta de estudio para iniciar tu recorrido.
            </p>
          </div>

          {onOpenStudentModal && studentProfile && (
            <button
              type="button"
              onClick={onOpenStudentModal}
              className="flex min-h-[48px] items-center gap-3 border border-[#c5a059]/55 bg-[#07170e] px-4 py-2.5 text-left transition-colors hover:border-[#e2c275]"
            >
              <UserCheck className="h-5 w-5 shrink-0 text-[#c5a059]" />
              <div>
                <p className="font-mono-tech text-[10px] tracking-wider text-[#a1b2a8] uppercase">
                  SESIÓN ACTIVA · VOZ {studentProfile.sex === 'F' ? 'FEMENINA' : 'MASCULINA'}
                </p>
                <p className="text-sm font-semibold text-white">{studentProfile.name}</p>
              </div>
            </button>
          )}
        </div>

        {/* Direct Quick Actions with Generous Spacing */}
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onLaunchScenario('sala-roja', 'sr-shock-hemorragico')}
            className="btn-editorial btn-editorial-red min-h-[46px]"
          >
            <Activity className="h-4 w-4" />
            Entrar a Sala Roja
          </button>
          <button
            type="button"
            onClick={() => onLaunchScenario('march', 'march-moto-trauma')}
            className="btn-editorial min-h-[46px] !border-[#ff5a64]/50"
          >
            <ShieldAlert className="h-4 w-4 text-[#ff5a64]" />
            Simulador MARCH / XABCDE
          </button>
          <button
            type="button"
            onClick={() => onNavigate('med303', 'teoria')}
            className="btn-editorial btn-editorial-gold min-h-[46px]"
          >
            <BookOpen className="h-4 w-4" />
            Ver 11 Unidades MED303
          </button>
        </div>
      </section>

      {/* Primary Section: Modules 1–3 with AI Video Patient */}
      <section className="mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#e2c275] uppercase">
              PACIENTES INTERACTIVOS CON VIDEO E IA
            </p>
            <h2 className="font-heading text-xl font-bold text-white">
              Módulos Clínicos Disponibles (Unidades 01 – 04)
            </h2>
          </div>
          <span className="border border-emerald-400/40 bg-emerald-950/50 px-3 py-1 font-mono-tech text-[10px] font-bold text-emerald-300 uppercase">
            4 MÓDULOS EN CABINA
          </span>
        </div>

        <div className="kiosk-stack grid gap-5 xl:grid-cols-2">
          {FEATURED_UNITS.map((item) => {
            const scene = getPatientSceneForUnit(item.unitNumber);
            return (
              <article
                key={item.unitNumber}
                className="upms-vip-card flex flex-col justify-between overflow-hidden p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="border border-[#c5a059]/60 bg-[#c5a059]/15 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#e2c275]">
                      {item.code}
                    </span>
                    <span className="font-mono-tech text-[10px] text-emerald-300">
                      {item.badge}
                    </span>
                  </div>

                  {scene.posterUrl && (
                    <div className="mt-3 aspect-video w-full overflow-hidden border border-white/10 bg-black">
                      <img
                        src={scene.posterUrl}
                        alt={item.patient}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <h3 className="font-heading mt-3 text-lg font-bold text-white">
                    {item.patient}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#e2c275]">{item.focus}</p>
                  <p className="mt-2 font-mono-tech text-[11px] text-[#a1b2a8]">
                    {item.tools}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchUnitScene
                        ? onLaunchUnitScene(item.unitNumber)
                        : onNavigate('med303', 'teoria')
                    }
                    className="btn-editorial btn-editorial-gold min-h-[46px] flex-1"
                  >
                    <Stethoscope className="h-4 w-4" />
                    Abrir Paciente
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Secondary Section: All Other System Modules (Direct Navigation, Zero Scrolling) */}
      <section className="mt-8">
        <p className="mb-4 font-mono-tech text-[11px] tracking-[0.18em] text-[#c5a059] uppercase">
          RECORRIDO COMPLETO DEL SISTEMA
        </p>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigate('med303', 'casos')}
            className="upms-vip-card flex min-h-[96px] items-center justify-between gap-4 p-5 text-left transition-colors hover:border-[#e2c275]"
          >
            <div>
              <p className="font-mono-tech text-[10px] text-[#e2c275] uppercase">MED303 · PRÁCTICA</p>
              <p className="font-heading mt-1 text-base font-bold text-white">Casos Clínicos</p>
              <p className="mt-0.5 text-xs text-[#a1b2a8]">Viñetas de guardia y razonamiento</p>
            </div>
            <ClipboardCheck className="h-6 w-6 shrink-0 text-[#c5a059]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('med303', 'flashcards')}
            className="upms-vip-card flex min-h-[96px] items-center justify-between gap-4 p-5 text-left transition-colors hover:border-[#e2c275]"
          >
            <div>
              <p className="font-mono-tech text-[10px] text-[#e2c275] uppercase">
                REPETICIÓN ESPACIADA {priorityCardCount > 0 ? `· ${priorityCardCount} PRIORITARIAS` : ''}
              </p>
              <p className="font-heading mt-1 text-base font-bold text-white">Flashcards FSRS</p>
              <p className="mt-0.5 text-xs text-[#a1b2a8]">Refuerzo directo de errores en simulación</p>
            </div>
            <Layers className="h-6 w-6 shrink-0 text-[#c5a059]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('med303', 'evaluacion')}
            className="upms-vip-card flex min-h-[96px] items-center justify-between gap-4 p-5 text-left transition-colors hover:border-[#e2c275]"
          >
            <div>
              <p className="font-mono-tech text-[10px] text-[#e2c275] uppercase">ESCALA UPMS 1–5</p>
              <p className="font-heading mt-1 text-base font-bold text-white">Evaluación Oficial</p>
              <p className="mt-0.5 text-xs text-[#a1b2a8]">Examen integrador con umbral 60%</p>
            </div>
            <Award className="h-6 w-6 shrink-0 text-[#c5a059]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('guardia')}
            className="upms-vip-card flex min-h-[96px] items-center justify-between gap-4 p-5 text-left transition-colors hover:border-[#ff5a64]"
          >
            <div>
              <p className="font-mono-tech text-[10px] text-[#ff5a64] uppercase">TRIAJE START / MANCHESTER</p>
              <p className="font-heading mt-1 text-base font-bold text-white">Modo Guardia</p>
              <p className="mt-0.5 text-xs text-[#a1b2a8]">Priorización simultánea de pacientes</p>
            </div>
            <Sparkles className="h-6 w-6 shrink-0 text-[#ff5a64]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('debriefing')}
            className="upms-vip-card flex min-h-[96px] items-center justify-between gap-4 p-5 text-left transition-colors hover:border-[#e2c275]"
          >
            <div>
              <p className="font-mono-tech text-[10px] text-[#e2c275] uppercase">
                INACSL / PEARLS ({reportsCount})
              </p>
              <p className="font-heading mt-1 text-base font-bold text-white">Actas y Debriefing</p>
              <p className="mt-0.5 text-xs text-[#a1b2a8]">Línea de tiempo y Acta PDF UPMS</p>
            </div>
            <FileText className="h-6 w-6 shrink-0 text-[#c5a059]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('docente')}
            className="upms-vip-card flex min-h-[96px] items-center justify-between gap-4 p-5 text-left transition-colors hover:border-[#e2c275]"
          >
            <div>
              <p className="font-mono-tech text-[10px] text-[#e2c275] uppercase">MONITOREO EN VIVO</p>
              <p className="font-heading mt-1 text-base font-bold text-white">Tablero Docente</p>
              <p className="mt-0.5 text-xs text-[#a1b2a8]">Seguimiento en tiempo real de cabina</p>
            </div>
            <ArrowRight className="h-6 w-6 shrink-0 text-[#c5a059]" />
          </button>
        </div>
      </section>
    </main>
  );
}
