import { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  ClipboardList,
  Clock,
  Layers,
  RotateCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import {
  MED303_CASES,
  MED303_EXAM_QUESTIONS,
  MED303_FLASHCARDS,
  MED303_SYLLABUS,
  MED303_THEORY_UNITS,
} from '../../data/courses/med303Content';
import { getPatientSceneForUnit } from '../../data/scenes/patientScenes';
import {
  createDefaultCardState,
  scheduleCard,
  type FsrsDeckState,
  type FsrsRating,
} from '../../domain/study/fsrsEngine';
import { toUpmsGrade } from '../../domain/debriefing/debriefingEngine';
import type { AppRoute } from '../components/GlobalHeader';
import { PatientEncounterModal } from '../components/PatientEncounterModal';
import type { StudentProfile, StudentSex } from '../../application/storage';

export type Med303Tab = 'teoria' | 'casos' | 'flashcards' | 'evaluacion';

interface Med303WorkspaceProps {
  initialTab?: Med303Tab;
  initialSceneUnit?: number | null;
  fsrsDeck: FsrsDeckState;
  fsrsSyncStatus?: 'idle' | 'synced' | 'offline' | 'local-only';
  studentProfile: StudentProfile;
  onChangeStudentSex: (sex: StudentSex) => void;
  onOpenStudentModal: () => void;
  onUpdateFsrsDeck: (next: FsrsDeckState) => void;
  onEnqueueErrorCard: (cardId: string) => void;
  onNavigate: (route: AppRoute) => void;
  onLaunchScenario: (mode: 'sala-roja' | 'march', scenarioId: string) => void;
}

export function Med303Workspace({
  initialTab = 'teoria',
  initialSceneUnit = null,
  fsrsDeck,
  fsrsSyncStatus = 'local-only',
  studentProfile,
  onChangeStudentSex,
  onOpenStudentModal,
  onUpdateFsrsDeck,
  onEnqueueErrorCard,
  onNavigate,
  onLaunchScenario,
}: Med303WorkspaceProps) {
  const [tab, setTab] = useState<Med303Tab>(initialTab);
  const [activeSceneUnit, setActiveSceneUnit] = useState<number | null>(initialSceneUnit);
  const [caseAnswers, setCaseAnswers] = useState<Record<string, number>>({});
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Evaluation state
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  // Prioritize flashcards generated from Sala Roja / MARCH mistakes at the top
  const orderedFlashcards = useMemo(() => {
    return [...MED303_FLASHCARDS].sort((a, b) => {
      const aErr = fsrsDeck[a.id]?.source === 'simulation_error' ? 1 : 0;
      const bErr = fsrsDeck[b.id]?.source === 'simulation_error' ? 1 : 0;
      return bErr - aErr;
    });
  }, [fsrsDeck]);

  const currentCard = orderedFlashcards[cardIndex % orderedFlashcards.length];
  const currentCardState =
    fsrsDeck[currentCard.id] ?? createDefaultCardState(currentCard.id);

  const handleRateCard = (rating: FsrsRating) => {
    const updatedState = scheduleCard(currentCardState, rating, new Date());
    onUpdateFsrsDeck({
      ...fsrsDeck,
      [currentCard.id]: {
        ...updatedState,
        source: rating === 'again' ? currentCardState.source : 'curriculum',
      },
    });
    setFlipped(false);
    setCardIndex((prev) => (prev + 1) % orderedFlashcards.length);
  };

  const examScore = useMemo(() => {
    const correct = MED303_EXAM_QUESTIONS.filter(
      (q) => examAnswers[q.id] === q.correctIndex,
    ).length;
    const percent = Math.round((correct / MED303_EXAM_QUESTIONS.length) * 100);
    return { correct, total: MED303_EXAM_QUESTIONS.length, percent, grade: toUpmsGrade(percent) };
  }, [examAnswers]);

  return (
    <main className="mx-auto max-w-6xl px-4 pt-28 pb-24 sm:px-8">
      {/* Module Header */}
      <div className="border-b border-white/10 pb-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="border border-[#c5a059] bg-[#c5a059]/15 px-2.5 py-0.5 font-mono-tech text-xs font-bold text-[#e2c275]">
            {MED303_SYLLABUS.code}
          </span>
          <span className="font-mono-tech text-xs text-[#a1b2a8]">
            11 UNIDADES CLÍNICAS · AHA/ARC 2024 · ILCOR 2025 · ERC 2025 · ATLS
          </span>
        </div>
        <h1 className="font-display mt-3 text-5xl text-white sm:text-7xl">
          PRIMEROS AUXILIOS <span className="text-stroke-gold">Y SVB</span>
        </h1>
        <p className="mt-3 max-w-3xl text-sm text-[#a1b2a8]">
          Programa analítico oficial de la Universidad Privada María Serrana integrado con guías internacionales (AHA/ARC 2024 · ILCOR 2025 · ERC 2025 · ATLS · WAO) y conectado al motor de simulación clínica.
        </p>

        {/* 4 Deep-Linked Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: 'teoria' as Med303Tab, label: 'Teoría (11 Unidades)', icon: BookOpen },
            { id: 'casos' as Med303Tab, label: `Casos Clínicos (${MED303_CASES.length})`, icon: ClipboardList },
            { id: 'flashcards' as Med303Tab, label: `Flashcards FSRS (${MED303_FLASHCARDS.length})`, icon: Layers },
            { id: 'evaluacion' as Med303Tab, label: 'Evaluación UPMS (60%)', icon: Award },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`btn-editorial ${tab === t.id ? 'btn-editorial-gold' : ''}`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: TEORIA (11 OFFICIAL UPMS UNITS) */}
      {tab === 'teoria' && (
        <div className="mt-8 grid gap-5 xl:grid-cols-2">
          {MED303_THEORY_UNITS.map((unit) => {
            const scene = getPatientSceneForUnit(unit.unitNumber);
            return (
              <article
                key={unit.unitNumber}
                className="upms-vip-card flex flex-col justify-between overflow-hidden p-5 sm:p-6"
              >
                <div>
                  {scene.posterUrl && (
                    <button
                      type="button"
                      onClick={() => setActiveSceneUnit(unit.unitNumber)}
                      className="group relative mb-4 block aspect-video w-full overflow-hidden border border-[#c5a059]/35 bg-black text-left"
                    >
                      <img
                        src={scene.posterUrl}
                        alt={`Paciente ${scene.patientName} — Unidad ${unit.unitNumber}`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07170e]/90 via-[#07170e]/40 to-transparent px-3 py-2">
                        <p className="font-mono-tech text-[11px] font-bold tracking-wider text-[#e2c275] uppercase">
                          {scene.patientName} · {scene.age}a
                        </p>
                      </div>
                    </button>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-tech text-xs font-bold tracking-[0.18em] text-[#e2c275] uppercase">
                        UNIDAD {String(unit.unitNumber).padStart(2, '0')}
                      </span>
                      <span
                        title="Duración orientativa de práctica en cabina (no es tiempo límite)"
                        className="inline-flex items-center gap-1 border border-white/15 bg-black/35 px-2 py-0.5 font-mono-tech text-[10px] text-[#a1b2a8]"
                      >
                        <Clock className="h-3 w-3 text-[#c5a059]" />~{unit.estimatedMinutes} min
                      </span>
                    </div>
                    <span className="font-mono-tech text-[10px] text-[#a1b2a8]">
                      {unit.guidelineRef}
                    </span>
                  </div>
                  <h2 className="font-heading mt-2 text-lg font-bold text-white">{unit.title}</h2>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {unit.topics.map((topic) => (
                      <span
                        key={topic}
                        className="border border-white/12 bg-black/35 px-2 py-0.5 text-[11px] text-[#a1b2a8]"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>

                  <ul className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs leading-relaxed text-[#eef4f6]">
                    {unit.keyPearls.map((pearl, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-[#c5a059]">▪</span>
                        <span>{pearl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setActiveSceneUnit(unit.unitNumber)}
                    className="inline-flex items-center gap-1.5 border border-[#c5a059] bg-[#c5a059]/18 px-3 py-1.5 font-editorial text-xs font-bold tracking-[0.14em] text-[#e2c275] transition-colors hover:bg-[#c5a059] hover:text-[#07170e]"
                  >
                    <Box className="h-3.5 w-3.5" /> VER ESCENA DEL PACIENTE (IA)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        unit.simulatorLink === 'march'
                          ? 'march'
                          : unit.simulatorLink === 'triaje'
                            ? 'guardia'
                            : 'sala-roja',
                      )
                    }
                    className="inline-flex items-center gap-1.5 font-editorial text-xs font-bold tracking-[0.16em] text-[#ff5a64] hover:text-[#ff2e3b]"
                  >
                    {unit.simulatorLink === 'march' ? (
                      <>
                        <ShieldAlert className="h-3.5 w-3.5" /> PRACTICAR EN MARCH
                      </>
                    ) : unit.simulatorLink === 'triaje' ? (
                      <>
                        <Activity className="h-3.5 w-3.5" /> PRACTICAR EN TRIAJE
                      </>
                    ) : (
                      <>
                        <Activity className="h-3.5 w-3.5" /> PRACTICAR EN SALA ROJA
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 2: CASOS CLINICOS */}
      {tab === 'casos' && (
        <div className="mt-8 space-y-6">
          {MED303_CASES.map((c, idx) => {
            const chosen = caseAnswers[c.id];
            const answered = chosen !== undefined;
            const isCorrect = chosen === c.correctIndex;
            return (
              <section key={c.id} className="upms-vip-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tech text-xs text-[#e2c275]">
                    CASO {String(idx + 1).padStart(2, '0')} · UNIDAD {c.unitNumber}
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#a1b2a8]">{c.guideline}</span>
                </div>
                <h2 className="font-heading mt-2 text-xl font-bold text-white">{c.title}</h2>
                <p className="mt-2 border-l-2 border-[#c5a059] pl-3 text-sm leading-relaxed text-[#eef4f6]">
                  {c.vignette}
                </p>
                <p className="mt-4 text-sm font-semibold text-[#e2c275]">{c.question}</p>

                <div className="mt-3 grid gap-2.5">
                  {c.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    let cls = 'border-white/15 bg-[#07170e]/75 text-[#eef4f6] hover:border-[#c5a059]';
                    if (answered) {
                      if (optIdx === c.correctIndex) {
                        cls = 'border-emerald-400 bg-emerald-500/20 text-white';
                      } else if (selected) {
                        cls = 'border-[#ff2e3b] bg-[#ff2e3b]/20 text-white';
                      }
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={answered}
                        onClick={() => {
                          setCaseAnswers((prev) => ({ ...prev, [c.id]: optIdx }));
                          if (optIdx !== c.correctIndex) {
                            onEnqueueErrorCard(c.flashcardId);
                          }
                        }}
                        className={`border p-3.5 text-left text-sm transition-colors ${cls}`}
                      >
                        <span className="mr-2 font-mono-tech text-xs text-[#c5a059]">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div
                    className={`mt-4 border p-4 text-sm ${
                      isCorrect
                        ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-100'
                        : 'border-[#ff2e3b]/50 bg-red-950/40 text-red-100'
                    }`}
                  >
                    <p className="font-semibold">
                      {isCorrect
                        ? 'Correcto — Conducta clínica adecuada.'
                        : 'Incorrecto — Tarjeta FSRS enviada a tu mazo prioritario de repaso.'}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed opacity-90">{c.rationale}</p>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* TAB 3: FLASHCARDS FSRS */}
      {tab === 'flashcards' && (
        <div className="mx-auto mt-10 max-w-2xl">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border border-white/10 bg-black/30 px-3 py-2 font-mono-tech text-[11px]">
            {fsrsSyncStatus === 'synced' && studentProfile.cedula ? (
              <span className="text-emerald-300">
                ● Mazo FSRS sincronizado con servidor · CI {studentProfile.cedula}
              </span>
            ) : fsrsSyncStatus === 'offline' && studentProfile.cedula ? (
              <span className="text-amber-300">
                ● Guardado local (sin conexión al servidor) · CI {studentProfile.cedula}
              </span>
            ) : (
              <>
                <span className="text-[#a1b2a8]">
                  ● Guardado solo en este navegador · Registrá tu cédula para sincronizar con tu celular
                </span>
                <button
                  type="button"
                  onClick={onOpenStudentModal}
                  className="border border-[#c5a059]/60 px-2 py-0.5 text-[10px] font-bold text-[#e2c275] uppercase hover:bg-[#c5a059] hover:text-[#07170e]"
                >
                  Ingresar CI
                </button>
              </>
            )}
          </div>
          <div className="mb-4 flex items-center justify-between font-mono-tech text-xs text-[#a1b2a8]">
            <span>
              TARJETA {(cardIndex % orderedFlashcards.length) + 1} / {orderedFlashcards.length}
            </span>
            <span>
              REPASOS: {currentCardState.reps} · ESTABILIDAD: {currentCardState.stabilityDays}d
            </span>
          </div>

          <div
            onClick={() => setFlipped((v) => !v)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setFlipped((v) => !v);
            }}
            className="upms-vip-card flex min-h-[300px] cursor-pointer flex-col justify-between p-8 transition-transform hover:scale-[1.01]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="border border-[#c5a059]/45 px-2.5 py-0.5 font-mono-tech text-[11px] text-[#e2c275]">
                {currentCard.tag}
              </span>
              {currentCardState.source === 'simulation_error' && (
                <span className="bg-[#ff2e3b] px-2 py-0.5 font-mono-tech text-[10px] font-bold text-white uppercase">
                  PRIORITARIA · ERROR EN SIMULACIÓN
                </span>
              )}
            </div>

            <div className="my-6 text-center">
              <p className="font-mono-tech mb-2 text-[10px] tracking-[0.2em] text-[#a1b2a8] uppercase">
                {flipped ? 'RESPUESTA CLÍNICA' : 'PREGUNTA'}
              </p>
              <p className="font-heading text-xl leading-relaxed font-semibold text-white">
                {flipped ? currentCard.back : currentCard.front}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono-tech text-[10px] text-[#a1b2a8]">
              <span>{currentCard.guideline}</span>
              <span className="inline-flex items-center gap-1 text-[#e2c275]">
                <RotateCw className="h-3 w-3" /> Clic para voltear
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-4 gap-2">
            {(
              [
                { rating: 'again', label: 'Otra vez', sub: '15 min', cls: 'border-[#ff2e3b]/60 text-[#ff5a64] hover:bg-[#ff2e3b] hover:text-white' },
                { rating: 'hard', label: 'Difícil', sub: '+1.3x', cls: 'border-amber-400/50 text-amber-200 hover:bg-amber-400 hover:text-[#07170e]' },
                { rating: 'good', label: 'Bien', sub: '+2.5x', cls: 'border-emerald-400/50 text-emerald-300 hover:bg-emerald-500 hover:text-[#07170e]' },
                { rating: 'easy', label: 'Fácil', sub: '+3.6x', cls: 'border-[#c5a059] text-[#e2c275] hover:bg-[#c5a059] hover:text-[#07170e]' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.rating}
                type="button"
                onClick={() => handleRateCard(btn.rating)}
                className={`border bg-[#07170e] py-3 text-center transition-colors ${btn.cls}`}
              >
                <p className="font-editorial text-sm font-bold tracking-wider">{btn.label}</p>
                <p className="font-mono-tech text-[10px] opacity-80">{btn.sub}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: EVALUACION OFICIAL UPMS (60% PASS, 1-5 SCALE) */}
      {tab === 'evaluacion' && (
        <div className="mt-8 space-y-6">
          <div className="upms-vip-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="font-editorial text-base font-bold tracking-[0.14em] text-[#e2c275]">
                SIMULACRO DE EXAMEN · REGLAMENTO ACADÉMICO UPMS
              </p>
              <p className="text-xs text-[#a1b2a8]">
                Escala oficial: 0–59 (1 UNO) · 60–69 (2 DOS) · 70–79 (3 TRES) · 80–90 (4 CUATRO) · 91–100 (5 CINCO). Mínimo aprobatorio: 60%.
              </p>
            </div>
            {examSubmitted && (
              <div className="border border-[#c5a059] bg-[#07170e] px-4 py-2 text-right font-mono-tech">
                <p className="text-xl font-bold text-[#e2c275]">
                  {examScore.percent}% · NOTA {examScore.grade.numeric} ({examScore.grade.label})
                </p>
                <p className="text-[11px] text-[#a1b2a8]">
                  {examScore.correct}/{examScore.total} aciertos ·{' '}
                  {examScore.percent >= 60 ? 'APROBADO' : 'NO APROBADO'}
                </p>
              </div>
            )}
          </div>

          {MED303_EXAM_QUESTIONS.map((q, idx) => {
            const picked = examAnswers[q.id];
            return (
              <div key={q.id} className="border border-white/12 bg-[#0d2e1c]/40 p-5">
                <p className="font-mono-tech text-[11px] text-[#c5a059]">
                  PREGUNTA {idx + 1} · UNIDAD {q.unitNumber}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-white">{q.prompt}</p>
                <div className="mt-3 grid gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    let cls = 'border-white/12 bg-[#07170e]/80 text-[#eef4f6] hover:border-[#c5a059]';
                    if (!examSubmitted && isPicked) {
                      cls = 'border-[#c5a059] bg-[#c5a059]/20 text-white';
                    } else if (examSubmitted) {
                      if (optIdx === q.correctIndex) cls = 'border-emerald-400 bg-emerald-500/20 text-white';
                      else if (isPicked) cls = 'border-[#ff2e3b] bg-[#ff2e3b]/20 text-white';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={examSubmitted}
                        onClick={() => setExamAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`flex items-center justify-between border px-3.5 py-2.5 text-left text-sm ${cls}`}
                      >
                        <span>{opt}</span>
                        {examSubmitted && optIdx === q.correctIndex && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                        )}
                        {examSubmitted && isPicked && optIdx !== q.correctIndex && (
                          <XCircle className="h-4 w-4 text-[#ff5a64]" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {examSubmitted && (
                  <p className="mt-3 font-mono-tech text-xs text-[#a1b2a8]">
                    Fundamento: {q.explanation}
                  </p>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap gap-3">
            {!examSubmitted ? (
              <button
                type="button"
                onClick={() => setExamSubmitted(true)}
                className="btn-editorial btn-editorial-gold"
              >
                Finalizar y Calificar (Escala UPMS)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setExamAnswers({});
                  setExamSubmitted(false);
                }}
                className="btn-editorial"
              >
                Reiniciar Evaluación
              </button>
            )}
          </div>
        </div>
      )}
      {activeSceneUnit !== null && (
        <PatientEncounterModal
          scene={getPatientSceneForUnit(activeSceneUnit)}
          studentProfile={studentProfile}
          onChangeStudentSex={onChangeStudentSex}
          onOpenStudentModal={onOpenStudentModal}
          onClose={() => setActiveSceneUnit(null)}
          onLaunchSimulator={onLaunchScenario}
        />
      )}
    </main>
  );
}
