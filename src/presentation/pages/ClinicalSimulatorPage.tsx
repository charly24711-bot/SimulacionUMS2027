import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SALA_ROJA_SCENARIOS } from '../../data/scenarios/salaRojaScenarios';
import { MARCH_SCENARIOS } from '../../data/scenarios/marchScenarios';
import {
  applyIntervention,
  createSimulationSession,
  tickSimulation,
  type ClinicalScenario,
  type SimulationSession,
} from '../../domain/simulation/scenarioRunner';
import {
  formatElapsed,
  generateDebriefingReport,
  type DebriefingReport,
} from '../../domain/debriefing/debriefingEngine';
import { VitalMonitorCanvas } from '../components/VitalMonitorCanvas';

interface ClinicalSimulatorPageProps {
  mode: 'sala-roja' | 'march';
  initialScenarioId?: string;
  studentName: string;
  onCompleteDebriefing: (report: DebriefingReport) => void;
}

const MARCH_STAGES: { code: 'M' | 'A' | 'R' | 'C' | 'H'; label: string }[] = [
  { code: 'M', label: 'Hemorragia Masiva (X)' },
  { code: 'A', label: 'Vía Aérea + Cervical' },
  { code: 'R', label: 'Respiración / Tórax' },
  { code: 'C', label: 'Circulación / Shock' },
  { code: 'H', label: 'Hipotermia / Cabeza' },
];

export function ClinicalSimulatorPage({
  mode,
  initialScenarioId,
  studentName,
  onCompleteDebriefing,
}: ClinicalSimulatorPageProps) {
  const scenarios: ClinicalScenario[] =
    mode === 'march' ? MARCH_SCENARIOS : SALA_ROJA_SCENARIOS;

  const [selectedId, setSelectedId] = useState<string>(
    initialScenarioId && scenarios.some((s) => s.id === initialScenarioId)
      ? initialScenarioId
      : scenarios[0].id,
  );

  const scenario = useMemo(
    () => scenarios.find((s) => s.id === selectedId) ?? scenarios[0],
    [scenarios, selectedId],
  );

  const [session, setSession] = useState<SimulationSession>(() =>
    createSimulationSession(scenario),
  );
  const [paused, setPaused] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);

  // Reset when switching mode or scenario
  useEffect(() => {
    setSession(createSimulationSession(scenario));
    setPaused(false);
  }, [scenario]);

  // Real-time physiological engine tick (1 Hz)
  useEffect(() => {
    if (paused || session.status !== 'running') return;
    const id = window.setInterval(() => {
      setSession((prev) => tickSimulation(prev, scenario, 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [paused, session.status, scenario]);

  const handleAction = (interventionId: string) => {
    setSession((prev) => applyIntervention(prev, interventionId, scenario));
  };

  const handleFinishAndDebrief = () => {
    const finalSession: SimulationSession =
      session.status === 'running'
        ? { ...session, status: 'ended', outcomeMessage: 'Simulación cerrada manualmente para evaluación.' }
        : session;
    const report = generateDebriefingReport(finalSession, scenario, studentName);
    onCompleteDebriefing(report);
  };

  const v = session.physiology.vitals;
  const alertLevel = session.physiology.criticalAlert;
  const criticalTotal = scenario.interventions.filter((i) => i.isCritical).length;

  return (
    <main className="sala-roja-grid min-h-screen px-4 pt-24 pb-24 sm:px-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Top Bar & Scenario Switcher */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#ff2e3b]/30 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-[#ff2e3b] px-2 py-0.5 font-mono-tech text-[10px] font-bold tracking-[0.18em] text-white uppercase">
                {mode === 'march' ? 'SIMULADOR MARCH / XABCDE' : 'SALA ROJA EN VIVO'}
              </span>
              <span className="font-mono-tech text-xs text-[#c5a059]">
                {scenario.courseCode} · {scenario.unitRef}
              </span>
            </div>
            <h1 className="font-display mt-2 text-4xl text-white sm:text-5xl">
              {scenario.title}
            </h1>
            <p className="mt-1 text-xs text-[#a1b2a8]">{scenario.guidelineRef}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {scenarios.length > 1 &&
              scenarios.map((sc, idx) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedId(sc.id)}
                  className={`border px-3 py-2 font-editorial text-xs font-bold tracking-[0.14em] transition-colors ${
                    sc.id === scenario.id
                      ? 'border-[#ff2e3b] bg-[#ff2e3b]/20 text-white'
                      : 'border-white/20 bg-[#07170e] text-[#a1b2a8] hover:text-white'
                  }`}
                >
                  CASO 0{idx + 1}
                </button>
              ))}
          </div>
        </div>

        {/* MARCH Visual Progress Strip */}
        {mode === 'march' && (
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {MARCH_STAGES.map((st) => {
              const stageActions = scenario.interventions.filter(
                (i) => i.marchStage === st.code && i.isCritical,
              );
              const done =
                stageActions.length > 0 &&
                stageActions.every((a) => session.achievedCriticalIds.includes(a.id));
              return (
                <div
                  key={st.code}
                  className={`border px-3 py-2.5 ${
                    done
                      ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                      : 'border-white/15 bg-[#07170e]/90 text-[#a1b2a8]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl text-white">{st.code}</span>
                    {done && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                  </div>
                  <p className="mt-0.5 font-mono-tech text-[10px] uppercase">{st.label}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Main Clinical Grid */}
        <div className="kiosk-stack mt-6 grid gap-6 xl:grid-cols-12">
          {/* LEFT / TOP: LIVE MONITOR + PATIENT BRIEF */}
          <div className="kiosk-col-full space-y-4 xl:col-span-7">
            {/* Monitor Status Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border border-white/15 bg-[#040a07] px-4 py-3">
              <div className="flex items-center gap-3">
                <span
                  className={`h-3 w-3 rounded-full ${
                    alertLevel === 'arrest' || alertLevel === 'critical'
                      ? 'bg-[#ff2e3b] animate-ping'
                      : alertLevel === 'warning'
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                  }`}
                />
                <span className="font-mono-tech text-xs font-bold tracking-[0.16em] text-white uppercase">
                  ESTADO:{' '}
                  {session.status === 'stabilized'
                    ? 'ESTABILIZADO'
                    : alertLevel === 'arrest'
                      ? 'PARO / CRÍTICO'
                      : alertLevel === 'critical'
                        ? 'INESTABLE CRÍTICO'
                        : alertLevel === 'warning'
                          ? 'ALERTA HEMODINÁMICA'
                          : 'ESTABLE'}
                </span>
              </div>

              <div className="flex items-center gap-2 font-mono-tech text-xs">
                <span className="border border-white/15 bg-black px-2.5 py-1 text-[#e2c275]">
                  {formatElapsed(session.physiology.elapsedSec)} /{' '}
                  {formatElapsed(scenario.durationLimitSec)}
                </span>
                <button
                  type="button"
                  onClick={() => setAudioEnabled((a) => !a)}
                  className="border border-white/20 p-1.5 text-white hover:border-[#c5a059]"
                  title={audioEnabled ? 'Silenciar monitor' : 'Activar sonido ECG'}
                >
                  {audioEnabled ? <Volume2 className="h-4 w-4 text-emerald-400" /> : <VolumeX className="h-4 w-4 text-[#a1b2a8]" />}
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="border border-white/20 p-1.5 text-white hover:border-[#c5a059]"
                  title={paused ? 'Reanudar reloj' : 'Pausar reloj'}
                >
                  {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(createSimulationSession(scenario));
                    setPaused(false);
                  }}
                  className="border border-white/20 p-1.5 text-white hover:border-[#c5a059]"
                  title="Reiniciar escenario"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Live Canvas ECG + Pleth (keeps sweeping live while running or stabilized) */}
            <VitalMonitorCanvas
              vitals={v}
              alertLevel={alertLevel}
              running={!paused && (session.status === 'running' || session.status === 'stabilized')}
              audioEnabled={audioEnabled}
            />

            {/* Numeric Multiparameter Tiles */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
              <div className="border border-emerald-500/30 bg-[#040a07] p-3">
                <p className="font-mono-tech text-[10px] text-emerald-400">FC (lpm)</p>
                <p className={`font-mono-tech mt-1 text-3xl font-bold ${v.hr === 0 || v.hr > 125 ? 'text-[#ff2e3b]' : 'text-emerald-400'}`}>
                  {v.hr}
                </p>
              </div>
              <div className="border border-amber-400/30 bg-[#040a07] p-3">
                <p className="font-mono-tech text-[10px] text-amber-300">PA (mmHg)</p>
                <p className={`font-mono-tech mt-1 text-xl font-bold ${v.sbp < 90 ? 'text-[#ff2e3b]' : 'text-amber-300'}`}>
                  {v.sbp}/{v.dbp}
                </p>
                <p className="font-mono-tech text-[10px] text-[#a1b2a8]">PAM {v.map}</p>
              </div>
              <div className="border border-cyan-400/30 bg-[#040a07] p-3">
                <p className="font-mono-tech text-[10px] text-cyan-300">SpO₂ (%)</p>
                <p className={`font-mono-tech mt-1 text-3xl font-bold ${v.spo2 < 90 ? 'text-[#ff2e3b]' : 'text-cyan-300'}`}>
                  {v.spo2}
                </p>
              </div>
              <div className="border border-white/15 bg-[#040a07] p-3">
                <p className="font-mono-tech text-[10px] text-[#a1b2a8]">FR / EtCO₂</p>
                <p className="font-mono-tech mt-1 text-xl font-bold text-white">
                  {v.rr} <span className="text-xs text-[#a1b2a8]">rpm</span>
                </p>
                <p className="font-mono-tech text-[10px] text-amber-200">EtCO₂ {v.etco2}</p>
              </div>
              <div className="border border-white/15 bg-[#040a07] p-3">
                <p className="font-mono-tech text-[10px] text-[#a1b2a8]">Índ. Shock</p>
                <p className={`font-mono-tech mt-1 text-2xl font-bold ${v.shockIndex >= 1.2 ? 'text-[#ff2e3b]' : v.shockIndex >= 0.9 ? 'text-amber-300' : 'text-emerald-300'}`}>
                  {v.shockIndex.toFixed(2)}
                </p>
                <p className="font-mono-tech text-[10px] text-[#a1b2a8]">Ll.Cap {v.capillaryRefillSec}s</p>
              </div>
              <div className="border border-white/15 bg-[#040a07] p-3">
                <p className="font-mono-tech text-[10px] text-[#a1b2a8]">Glasgow</p>
                <p className="font-mono-tech mt-1 text-3xl font-bold text-white">{v.gcs}</p>
                <p className="font-mono-tech text-[10px] text-[#ff5a64]">
                  {session.physiology.bleedingRateMlPerMin > 0
                    ? `-${session.physiology.bloodLossMl} mL`
                    : 'Sin sangrado'}
                </p>
              </div>
            </div>

            {/* Patient Clinical Context */}
            <div className="upms-vip-card p-5">
              <p className="font-mono-tech text-[10px] tracking-[0.2em] text-[#c5a059] uppercase">
                PRESENTACIÓN DEL PACIENTE
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#eef4f6]">
                {scenario.patientSummary}
              </p>
              {scenario.kineticMechanism && (
                <p className="mt-2 border-l-2 border-[#ff2e3b] pl-3 text-xs text-amber-200">
                  <strong>Mecanismo cinético:</strong> {scenario.kineticMechanism}
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2 font-mono-tech text-[10px]">
                {session.physiology.bleedingRateMlPerMin > 0 && (
                  <span className="bg-[#ff2e3b]/20 px-2 py-1 text-[#ff5a64]">
                    SANGRADO ACTIVO: {session.physiology.bleedingRateMlPerMin} mL/min
                  </span>
                )}
                {!session.physiology.airwayPatent && (
                  <span className="bg-[#ff2e3b]/20 px-2 py-1 text-[#ff5a64]">
                    VÍA AÉREA COMPROMETIDA
                  </span>
                )}
                {session.physiology.tensionPneumothorax && (
                  <span className="bg-[#ff2e3b]/20 px-2 py-1 text-[#ff5a64]">
                    NEUMOTÓRAX A TENSIÓN ACTIVO
                  </span>
                )}
                {session.physiology.anaphylaxisActive && (
                  <span className="bg-[#ff2e3b]/20 px-2 py-1 text-[#ff5a64]">
                    ANAFILAXIA ACTIVA
                  </span>
                )}
                {session.physiology.cprActive && (
                  <span className="bg-emerald-500/20 px-2 py-1 text-emerald-300">
                    RCP DE ALTA CALIDAD ACTIVA
                  </span>
                )}
              </div>
            </div>

            {/* Outcome Banner */}
            {session.status !== 'running' && (
              <div
                className={`flex flex-wrap items-center justify-between gap-4 border p-5 ${
                  session.status === 'stabilized'
                    ? 'border-emerald-400 bg-emerald-950/70'
                    : 'border-[#ff2e3b] bg-red-950/70'
                }`}
              >
                <div>
                  <p className="font-editorial text-lg font-bold tracking-[0.16em] text-white">
                    {session.status === 'stabilized'
                      ? 'PACIENTE ESTABILIZADO'
                      : 'SIMULACIÓN FINALIZADA'}
                  </p>
                  <p className="mt-1 text-xs text-white/90">{session.outcomeMessage}</p>
                </div>
                <button
                  type="button"
                  onClick={handleFinishAndDebrief}
                  className="btn-editorial btn-editorial-gold"
                >
                  <ClipboardCheck className="h-4 w-4" /> Ver Debriefing INACSL & Acta PDF
                </button>
              </div>
            )}
          </div>

          {/* RIGHT / BOTTOM: CLINICAL INTERVENTION DOCK + LIVE AUDIT LOG */}
          <div className="kiosk-col-full space-y-4 xl:col-span-5">
            <div className="border border-white/15 bg-[#07170e]/95 p-5">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p className="font-editorial text-base font-bold tracking-[0.16em] text-white">
                    CONDUCTAS E INTERVENCIONES
                  </p>
                  <p className="font-mono-tech text-[10px] text-[#a1b2a8]">
                    ACCIONES CRÍTICAS LOGRADAS: {session.achievedCriticalIds.length} / {criticalTotal}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleFinishAndDebrief}
                  className="btn-editorial btn-editorial-gold !py-2 !px-3 !text-[10px]"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" /> Debriefing
                </button>
              </div>

              <div className="space-y-3">
                {scenario.interventions.map((action) => {
                  const done = session.completedIds.includes(action.id);
                  return (
                    <button
                      key={action.id}
                      type="button"
                      disabled={session.status === 'failed' || session.status === 'ended' || done}
                      onClick={() => handleAction(action.id)}
                      className={`group flex min-h-[52px] w-full items-start justify-between gap-3 border p-4 text-left transition-all ${
                        done
                          ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-200'
                          : 'border-white/15 bg-[#0d2e1c]/60 text-white hover:border-[#c5a059] hover:bg-[#0d2e1c]'
                      } disabled:cursor-not-allowed disabled:opacity-55`}
                    >
                      <div>
                        <p className="text-sm font-semibold">{action.label}</p>
                        <p className="mt-0.5 text-xs text-[#a1b2a8]">{action.description}</p>
                      </div>
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                      ) : (
                        <Activity className="mt-0.5 h-4 w-4 shrink-0 text-[#c5a059] opacity-70 group-hover:opacity-100" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Real-Time Decision Audit Feed */}
            <div className="border border-white/12 bg-[#040a07] p-5">
              <p className="font-mono-tech text-[10px] tracking-[0.2em] text-[#c5a059] uppercase">
                REGISTRO CRONOLÓGICO DE DECISIONES ({session.timeline.length})
              </p>
              <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
                {session.timeline.length === 0 ? (
                  <p className="font-mono-tech text-xs text-[#a1b2a8]">
                    Seleccione una conducta clínica para iniciar el registro de auditoría INACSL.
                  </p>
                ) : (
                  [...session.timeline].reverse().map((evt) => {
                    const isError = evt.verdict === 'harmful' || evt.verdict === 'premature';
                    return (
                      <div
                        key={evt.id}
                        className={`border-l-2 bg-black/50 p-2.5 text-xs ${
                          isError
                            ? 'border-[#ff2e3b] text-red-100'
                            : 'border-emerald-400 text-emerald-100'
                        }`}
                      >
                        <div className="flex items-center justify-between font-mono-tech text-[10px]">
                          <span className="font-bold">
                            [{formatElapsed(evt.elapsedSec)}] {evt.label}
                          </span>
                          {isError ? (
                            <AlertTriangle className="h-3.5 w-3.5 text-[#ff2e3b]" />
                          ) : (
                            <ShieldAlert className="h-3.5 w-3.5 text-emerald-400" />
                          )}
                        </div>
                        <p className="mt-1 opacity-90">{evt.feedback}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
