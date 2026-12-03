import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Footprints,
  HeartPulse,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  evaluateGuardiaTriage,
  GUARDIA_WAVES,
  type GuardiaEvaluation,
  type StartPriority,
} from '../../domain/simulation/triageGuardiaEngine';

interface TriageGuardiaPageProps {
  onLaunchScenario: (mode: 'sala-roja' | 'march', scenarioId: string) => void;
}

const PRIORITY_STYLES: Record<StartPriority, string> = {
  ROJO: 'border-[#ff2e3b] bg-[#ff2e3b]/25 text-[#ff5a64]',
  AMARILLO: 'border-amber-400 bg-amber-500/20 text-amber-300',
  VERDE: 'border-emerald-400 bg-emerald-500/20 text-emerald-300',
  NEGRO: 'border-zinc-400 bg-zinc-700/40 text-zinc-200',
};

export function TriageGuardiaPage({ onLaunchScenario }: TriageGuardiaPageProps) {
  const wave = GUARDIA_WAVES[0];
  const [remainingSec, setRemainingSec] = useState(wave.timeLimitSec);
  const [assignedTags, setAssignedTags] = useState<Record<string, StartPriority | undefined>>({});
  const [firstPatientId, setFirstPatientId] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<GuardiaEvaluation | null>(null);

  const elapsed = wave.timeLimitSec - remainingSec;
  // Red patient deteriorates live as seconds pass without resolution
  const redSpo2Drop = evaluation ? 0 : Math.min(12, Math.floor(elapsed / 8));
  const redHrRise = evaluation ? 0 : Math.min(20, Math.floor(elapsed / 6) * 2);

  useEffect(() => {
    if (evaluation || remainingSec <= 0) return;
    const timer = window.setInterval(() => {
      setRemainingSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [evaluation, remainingSec]);

  useEffect(() => {
    if (remainingSec === 0 && !evaluation) {
      setEvaluation(evaluateGuardiaTriage(wave, assignedTags, firstPatientId, 0));
    }
  }, [remainingSec, evaluation, wave, assignedTags, firstPatientId]);

  const handleSubmit = () => {
    setEvaluation(evaluateGuardiaTriage(wave, assignedTags, firstPatientId, remainingSec));
  };

  const handleReset = () => {
    setRemainingSec(wave.timeLimitSec);
    setAssignedTags({});
    setFirstPatientId(null);
    setEvaluation(null);
  };

  const allTagged = wave.patients.every((p) => Boolean(assignedTags[p.id]));

  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-4 pt-24 pb-20 sm:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-2 border border-[#ff2e3b]/60 bg-[#ff2e3b]/15 px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.18em] text-[#ff5a64] uppercase">
            <AlertTriangle className="h-3.5 w-3.5" /> MODO GUARDIA · TRIAJE MULTI-PACIENTE START
          </span>
          <h1 className="font-display mt-3 text-4xl text-white sm:text-5xl">
            {wave.title}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-[#a1b2a8]">{wave.context}</p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2 border px-4 py-2.5 font-mono-tech text-lg font-bold ${
              remainingSec <= 25
                ? 'border-[#ff2e3b] bg-[#7a000a]/60 text-white'
                : 'border-[#c5a059]/60 bg-[#0d2e1c] text-[#e2c275]'
            }`}
          >
            <Clock className="h-5 w-5" />
            <span>{String(remainingSec).padStart(2, '0')} s</span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="btn-editorial !px-3.5 !py-2.5 !text-[11px]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
          </button>
        </div>
      </div>

      {/* 3 Simultaneous Patients Grid */}
      <div className="grid gap-5 lg:grid-cols-3">
        {wave.patients.map((p) => {
          const liveSpo2 = p.expectedPriority === 'ROJO' ? Math.max(70, p.spo2 - redSpo2Drop) : p.spo2;
          const liveHr = p.expectedPriority === 'ROJO' ? p.heartRate + redHrRise : p.heartRate;
          const picked = assignedTags[p.id];
          const isFirst = firstPatientId === p.id;

          return (
            <article
              key={p.id}
              className={`upms-vip-card flex flex-col justify-between p-6 ${
                isFirst ? 'border-[#ff2e3b] shadow-[0_0_28px_rgba(255,46,59,0.22)]' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-xl font-bold text-white">
                    {p.name} <span className="text-sm font-normal text-[#a1b2a8]">({p.age}a)</span>
                  </h2>
                  {picked && (
                    <span
                      className={`border px-2 py-0.5 font-mono-tech text-[10px] font-bold ${PRIORITY_STYLES[picked]}`}
                    >
                      {picked}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#d4e0d8]">{p.summary}</p>

                {/* Live Vitals Box */}
                <div className="mt-4 grid grid-cols-2 gap-2 border border-white/10 bg-[#07170e]/90 p-3 font-mono-tech text-[11px]">
                  <div className="flex items-center gap-1.5 text-[#a1b2a8]">
                    <Footprints className="h-3.5 w-3.5 text-[#c5a059]" />
                    <span>Camina: <strong className="text-white">{p.canWalk ? 'SÍ' : 'NO'}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#a1b2a8]">
                    <Activity className="h-3.5 w-3.5 text-[#ff5a64]" />
                    <span>FR: <strong className={p.respiratoryRate > 30 ? 'text-[#ff5a64]' : 'text-white'}>{p.respiratoryRate} rpm</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#a1b2a8]">
                    <HeartPulse className="h-3.5 w-3.5 text-emerald-400" />
                    <span>FC: <strong className="text-white">{liveHr}</strong> · PA {p.bp}</span>
                  </div>
                  <div className="text-[#a1b2a8]">
                    SpO₂: <strong className={liveSpo2 < 90 ? 'text-[#ff5a64]' : 'text-cyan-300'}>{liveSpo2}%</strong> · RC {p.capillaryRefillSec}s
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
                <div>
                  <p className="mb-1.5 font-mono-tech text-[10px] tracking-wider text-[#a1b2a8] uppercase">
                    1. Asignar Tarjeta START:
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['ROJO', 'AMARILLO', 'VERDE', 'NEGRO'] as StartPriority[]).map((prio) => (
                      <button
                        key={prio}
                        type="button"
                        disabled={Boolean(evaluation)}
                        onClick={() =>
                          setAssignedTags((prev) => ({ ...prev, [p.id]: prio }))
                        }
                        className={`cursor-pointer border py-1.5 font-mono-tech text-[10px] font-bold transition-all ${
                          picked === prio
                            ? PRIORITY_STYLES[prio]
                            : 'border-white/15 bg-[#07170e] text-[#a1b2a8] hover:border-white/35 hover:text-white'
                        }`}
                      >
                        {prio}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={Boolean(evaluation)}
                  onClick={() => setFirstPatientId(p.id)}
                  className={`w-full cursor-pointer border py-2 font-mono-tech text-[10px] tracking-wider uppercase transition-all ${
                    isFirst
                      ? 'border-[#ff2e3b] bg-[#ff2e3b] font-bold text-white'
                      : 'border-white/20 bg-[#07170e] text-[#e2c275] hover:border-[#c5a059]'
                  }`}
                >
                  {isFirst ? '★ Ingresa 1º a Sala Roja' : '2. Elegir como 1ª prioridad'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Action / Evaluation Bar */}
      {!evaluation ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-[#c5a059]/35 bg-[#0d2e1c]/80 p-5">
          <p className="font-mono-tech text-xs text-[#a1b2a8]">
            Clasifique a los 3 pacientes y seleccione quién ingresa primero antes de que venza el reloj.
          </p>
          <button
            type="button"
            disabled={!allTagged || !firstPatientId}
            onClick={handleSubmit}
            className="btn-editorial btn-editorial-red disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ShieldAlert className="h-4 w-4" /> Confirmar Triaje de Guardia
          </button>
        </div>
      ) : (
        <section className="upms-vip-card mt-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <CheckCircle2
                className={`h-8 w-8 ${
                  evaluation.scorePercent >= 60 ? 'text-emerald-400' : 'text-[#ff5a64]'
                }`}
              />
              <div>
                <p className="font-mono-tech text-[10px] tracking-[0.2em] text-[#c5a059] uppercase">
                  DEBRIEFING DE GUARDIA · ESTÁNDAR START
                </p>
                <h3 className="font-heading text-2xl font-bold text-white">
                  Puntaje: {evaluation.scorePercent}% ({evaluation.correctTags}/{evaluation.totalPatients} tarjetas correctas)
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onLaunchScenario('sala-roja', 'sr-shock-hemorragico')}
              className="btn-editorial btn-editorial-red"
            >
              Atender Paciente ROJO en Sala Roja
            </button>
          </div>
          <ul className="mt-4 space-y-2 font-mono-tech text-xs text-[#d4e0d8]">
            {evaluation.feedback.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
