import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  LogOut,
  MessageSquare,
  Radio,
  Send,
  ShieldCheck,
  Tablet,
  Users,
} from 'lucide-react';
import type { DebriefingReport } from '../../domain/debriefing/debriefingEngine';
import {
  authenticateTeacherPin,
  checkTeacherSession,
  fetchLiveSnapshot,
  fetchRecognitionRecords,
  isDemoMode,
  logoutTeacherSession,
  sendTeacherFeedback,
  subscribeLiveStream,
  type LiveAttempt,
  type LiveSnapshot,
  type RecognitionRecord,
} from '../../application/backendClient';
import {
  clearTeacherToken,
  loadTeacherToken,
  saveTeacherToken,
} from '../../application/storage';
import { summarizeAnamnesis } from '../../domain/dialogue/anamnesisScoring';
import { summarizeFindingRecords } from '../../domain/dialogue/findingRecognition';

interface TeacherDashboardPageProps {
  reports: DebriefingReport[];
  onOpenReport: (report: DebriefingReport) => void;
  onStartGuardia: () => void;
}

export function TeacherDashboardPage({
  reports,
  onOpenReport,
  onStartGuardia,
}: TeacherDashboardPageProps) {
  const [teacherToken, setTeacherToken] = useState<string>(() => loadTeacherToken());
  const [authStatus, setAuthStatus] = useState<'checking' | 'authenticated' | 'locked'>(() =>
    isDemoMode ? 'authenticated' : loadTeacherToken() ? 'checking' : 'locked',
  );
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [submittingPin, setSubmittingPin] = useState(false);

  const [liveSnapshot, setLiveSnapshot] = useState<LiveSnapshot | null>(null);
  const [liveConnected, setLiveConnected] = useState(false);
  const [onlyAlerts, setOnlyAlerts] = useState(false);
  const [selectedAttemptId, setSelectedAttemptId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [gradeInput, setGradeInput] = useState<string>('');
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [recognitionRecords, setRecognitionRecords] = useState<RecognitionRecord[]>([]);

  useEffect(() => {
    if (isDemoMode) {
      setAuthStatus('authenticated');
      return;
    }
    if (!teacherToken) {
      setAuthStatus('locked');
      return;
    }
    let cancelled = false;
    setAuthStatus('checking');
    void checkTeacherSession(teacherToken).then((valid) => {
      if (cancelled) return;
      if (valid) {
        setAuthStatus('authenticated');
      } else {
        clearTeacherToken();
        setTeacherToken('');
        setAuthStatus('locked');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [teacherToken]);

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) return;
    setSubmittingPin(true);
    setAuthError('');
    const result = await authenticateTeacherPin(pinInput.trim());
    setSubmittingPin(false);
    if (!result.ok || !result.token) {
      setAuthError(result.error || 'PIN docente incorrecto.');
      return;
    }
    saveTeacherToken(result.token);
    setTeacherToken(result.token);
    setPinInput('');
    setAuthStatus('authenticated');
  };

  const handleTeacherLogout = () => {
    void logoutTeacherSession(teacherToken);
    clearTeacherToken();
    setTeacherToken('');
    setLiveSnapshot(null);
    setRecognitionRecords([]);
    setAuthStatus('locked');
  };

  const refreshRecognition = () => {
    if (authStatus !== 'authenticated') return;
    void fetchRecognitionRecords(teacherToken).then((records) => {
      if (records) setRecognitionRecords(records);
    });
  };

  useEffect(() => {
    if (authStatus !== 'authenticated') return;
    refreshRecognition();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authStatus, teacherToken]);

  const recognitionSummary = useMemo(
    () =>
      summarizeAnamnesis(
        recognitionRecords.map((r) => ({
          coveragePercent: r.coveragePercent,
          distractors: r.distractors,
          missedLabels: r.missedLabels,
        })),
      ),
    [recognitionRecords],
  );

  const findingSummary = useMemo(
    () => summarizeFindingRecords(recognitionRecords),
    [recognitionRecords],
  );

  useEffect(() => {
    if (authStatus !== 'authenticated') return;
    void fetchLiveSnapshot(teacherToken).then((snap) => {
      if (snap) setLiveSnapshot(snap);
    });
    const unsubscribe = subscribeLiveStream(
      (snap) => setLiveSnapshot(snap),
      (connected) => setLiveConnected(connected),
      teacherToken,
    );
    return unsubscribe;
  }, [authStatus, teacherToken]);

  const visibleAttempts = useMemo<LiveAttempt[]>(() => {
    const list = liveSnapshot?.attempts ?? [];
    return onlyAlerts ? list.filter((a) => a.trafficLight !== 'green') : list;
  }, [liveSnapshot, onlyAlerts]);

  const selectedAttempt = useMemo<LiveAttempt | null>(() => {
    if (!selectedAttemptId || !liveSnapshot) return null;
    return liveSnapshot.attempts.find((a) => a.attemptId === selectedAttemptId) ?? null;
  }, [selectedAttemptId, liveSnapshot]);

  const handleSelectAttempt = (att: LiveAttempt) => {
    setSelectedAttemptId(att.attemptId);
    setNoteInput(att.teacherNote ?? '');
    setGradeInput(att.teacherGrade ? String(att.teacherGrade) : '');
  };

  const handleSaveFeedback = async () => {
    if (!selectedAttempt) return;
    setSavingFeedback(true);
    const updated = await sendTeacherFeedback(
      {
        attemptId: selectedAttempt.attemptId,
        note: noteInput.trim(),
        grade: gradeInput ? Number(gradeInput) : null,
      },
      teacherToken,
    );
    if (updated) setLiveSnapshot(updated);
    setSavingFeedback(false);
  };
  const stats = useMemo(() => {
    const total = reports.length;
    if (total === 0) {
      return {
        total: 0,
        avgScore: 0,
        passRate: 0,
        belowThreshold: [] as DebriefingReport[],
        topOmissions: [] as { item: string; count: number; pct: number }[],
      };
    }

    const sum = reports.reduce((acc, r) => acc + r.overallScore, 0);
    const passed = reports.filter((r) => r.passed).length;
    const belowThreshold = reports.filter((r) => !r.passed);

    const omissionMap = new Map<string, number>();
    for (const r of reports) {
      for (const m of r.criticalActionsMissed) {
        omissionMap.set(m.label, (omissionMap.get(m.label) ?? 0) + 1);
      }
    }

    const topOmissions = Array.from(omissionMap.entries())
      .map(([item, count]) => ({
        item,
        count,
        pct: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return {
      total,
      avgScore: Math.round(sum / total),
      passRate: Math.round((passed / total) * 100),
      belowThreshold,
      topOmissions,
    };
  }, [reports]);

  if (authStatus !== 'authenticated') {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg items-center justify-center px-4 pt-24 pb-20">
        <section className="upms-vip-card w-full p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center border border-[#c5a059]/60 bg-[#c5a059]/15 text-[#e2c275]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#e2c275] uppercase">
                ACCESO RESTRINGIDO · UPMS CDE
              </p>
              <h1 className="font-display text-3xl text-white">Panel Docente</h1>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#a1b2a8]">
            Ingrese el PIN docente de sala para consultar analíticas de cohorte, exportar actas ANEAES y enviar devoluciones en tiempo real.
          </p>

          {authStatus === 'checking' ? (
            <p className="mt-6 font-mono-tech text-xs text-[#e2c275]">
              Verificando sesión docente...
            </p>
          ) : (
            <form onSubmit={handlePinSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="teacher-pin-input"
                  className="mb-1.5 block font-mono-tech text-[11px] tracking-wider text-[#e2c275] uppercase"
                >
                  PIN Docente
                </label>
                <input
                  id="teacher-pin-input"
                  type="password"
                  autoComplete="current-password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Ingrese PIN institucional"
                  className="w-full border border-white/20 bg-[#07170e] px-3.5 py-2.5 font-mono-tech text-sm text-white outline-none focus:border-[#c5a059]"
                />
              </div>

              {authError && (
                <p className="border border-[#ff5a64]/60 bg-[#ff2e3b]/15 px-3 py-2 text-xs text-[#ffb3b8]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={submittingPin || !pinInput.trim()}
                className="btn-editorial btn-editorial-gold w-full justify-center disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                {submittingPin ? 'Verificando...' : 'Desbloquear Tablero Docente'}
              </button>
            </form>
          )}
        </section>
      </main>
    );
  }

  const csvExportHref = teacherToken
    ? `/api/analytics/csv?token=${encodeURIComponent(teacherToken)}`
    : '/api/analytics/csv';

  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-4 pt-24 pb-20 sm:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-block border border-[#c5a059]/60 bg-[#c5a059]/15 px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.18em] text-[#e2c275] uppercase">
            PANEL DOCENTE EN VIVO · EVIDENCIA ANEAES / UPMS
          </span>
          {isDemoMode && (
            <span className="ml-2 inline-block border border-amber-400/70 bg-amber-950/60 px-2.5 py-1 font-mono-tech text-[10px] font-bold tracking-[0.18em] text-amber-300 uppercase">
              DATOS DE DEMOSTRACIÓN · NO SON RESULTADOS REALES
            </span>
          )}
          <h1 className="font-display mt-3 text-4xl text-white sm:text-5xl">
            Tablero de Cohorte y Brechas Clínicas
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#a1b2a8]">
            Consolidado automático de prácticas ejecutadas, mapa de omisiones críticas y alertas tempranas por debajo del 60% institucional.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={csvExportHref}
            download="upms-simulacion-cohorte.csv"
            className="btn-editorial btn-editorial-gold !py-2.5 !text-[11px]"
          >
            <Download className="h-3.5 w-3.5" /> Exportar CSV (ANEAES)
          </a>
          <button
            type="button"
            onClick={onStartGuardia}
            className="btn-editorial btn-editorial-red !py-2.5 !text-[11px]"
          >
            Abrir Estación Modo Guardia
          </button>
          {!isDemoMode && (
            <button
              type="button"
              onClick={handleTeacherLogout}
              className="btn-editorial !py-2.5 !text-[11px]"
              title="Bloquear panel docente"
            >
              <LogOut className="h-3.5 w-3.5" /> Bloquear
            </button>
          )}
        </div>
      </div>

      {/* TORRE DE CONTROL EN VIVO (PC & Tablet Aula) */}
      <section className="mb-8 border border-[#c5a059]/45 bg-[#07170e]/95 p-5 shadow-xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold tracking-wider uppercase ${
                  liveConnected
                    ? 'border-emerald-400/60 bg-emerald-950/60 text-emerald-300'
                    : 'border-amber-400/50 bg-amber-950/40 text-amber-200'
                }`}
              >
                <Radio className={`h-3 w-3 ${liveConnected ? 'animate-pulse' : ''}`} />
                {isDemoMode ? 'MODO DEMO · SIN SERVIDOR' : liveConnected ? 'EN VIVO · SSE SQLITE' : 'RECONECTANDO...'}
              </span>
              <span className="inline-flex items-center gap-1 border border-white/15 bg-black/40 px-2 py-0.5 font-mono-tech text-[10px] text-[#a1b2a8] uppercase">
                <Tablet className="h-3 w-3 text-[#c5a059]" /> Modo Tablet / Aula
              </span>
            </div>
            <h2 className="font-display mt-2 text-2xl text-white">
              Torre de Control Clínica en Tiempo Real
            </h2>
            <p className="mt-1 text-xs text-[#a1b2a8]">
              Monitoreo instantáneo de respuestas, distractores, Glasgow y diagnósticos para intervenir puesto por puesto.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-2 font-mono-tech text-[11px]">
              <span className="border border-emerald-400/40 bg-emerald-950/40 px-2.5 py-1.5 text-emerald-300">
                Activos: <strong>{liveSnapshot?.summary.activeCount ?? 0}</strong>
              </span>
              <span className="border border-[#ff5a64]/50 bg-[#ff2e3b]/15 px-2.5 py-1.5 text-[#ff8e96]">
                Alertas: <strong>{liveSnapshot?.summary.dangerCount ?? 0}</strong>
              </span>
              <span className="border border-white/20 bg-black/40 px-2.5 py-1.5 text-white">
                Finalizados: <strong>{liveSnapshot?.summary.completedCount ?? 0}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOnlyAlerts((v) => !v)}
              className={`cursor-pointer border px-3 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider uppercase transition-colors ${
                onlyAlerts
                  ? 'border-[#ff5a64] bg-[#ff2e3b]/25 text-[#ffb3b8]'
                  : 'border-white/25 bg-[#0d2e1c] text-[#e2c275] hover:border-[#c5a059]'
              }`}
            >
              {onlyAlerts ? 'Mostrando Solo Alertas' : 'Filtrar Solo Alertas'}
            </button>
          </div>
        </div>

        {/* Radar de Brechas del Aula */}
        {liveSnapshot && liveSnapshot.classroomAlerts.length > 0 && (
          <div className="mb-4 border border-amber-400/35 bg-amber-950/25 p-3">
            <p className="mb-2 font-mono-tech text-[10px] font-bold tracking-wider text-amber-300 uppercase">
              Radar de Deficiencias Repetidas en el Aula
            </p>
            <div className="flex flex-wrap gap-2">
              {liveSnapshot.classroomAlerts.map((al) => (
                <span
                  key={al.label}
                  className="inline-flex items-center gap-1.5 border border-amber-400/40 bg-black/50 px-2.5 py-1 text-xs text-amber-100"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                  {al.label}
                  <strong className="font-mono-tech text-amber-300">×{al.count}</strong>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="kiosk-stack grid gap-4 xl:grid-cols-12">
          {/* Semáforo Grid */}
          <div className={selectedAttempt ? 'kiosk-col-full xl:col-span-7' : 'kiosk-col-full xl:col-span-12'}>
            {visibleAttempts.length === 0 ? (
              <div className="border border-dashed border-white/15 bg-black/30 p-6 text-center text-sm text-[#a1b2a8]">
                Aún no hay alumnos transmitiendo en vivo. Apenas un estudiante abra el Módulo 1, 2 o 3 y haga su primera interacción, aparecerá aquí automáticamente.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {visibleAttempts.map((att) => {
                  const borderStyle =
                    att.trafficLight === 'red'
                      ? 'border-[#ff5a64] bg-[#2a1015]/85'
                      : att.trafficLight === 'amber'
                        ? 'border-amber-400/70 bg-amber-950/35'
                        : 'border-emerald-400/45 bg-[#0d2e1c]/60';
                  const badgeStyle =
                    att.trafficLight === 'red'
                      ? 'bg-[#ff2e3b]/25 text-[#ffb3b8]'
                      : att.trafficLight === 'amber'
                        ? 'bg-amber-400/20 text-amber-200'
                        : 'bg-emerald-400/20 text-emerald-200';
                  const selected = selectedAttempt?.attemptId === att.attemptId;

                  return (
                    <button
                      key={att.attemptId}
                      type="button"
                      onClick={() => handleSelectAttempt(att)}
                      className={`cursor-pointer border p-3.5 text-left transition-all hover:brightness-110 ${borderStyle} ${
                        selected ? 'ring-2 ring-[#e2c275]' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-white">{att.studentName}</p>
                          <p className="font-mono-tech text-[10px] text-[#a1b2a8]">
                            U{att.unitNumber} · {att.patientName} · {att.currentStep}
                          </p>
                        </div>
                        <span className={`px-2 py-0.5 font-mono-tech text-[10px] font-bold uppercase ${badgeStyle}`}>
                          {att.trafficLight === 'red'
                            ? 'Intervenir'
                            : att.trafficLight === 'amber'
                              ? 'Revisar'
                              : att.status === 'completed'
                                ? 'Listo'
                                : 'En curso'}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-1.5 font-mono-tech text-[10px]">
                        <div className="bg-black/40 px-2 py-1 text-emerald-200">
                          Claves {att.criticalDone}/{att.criticalTotal}
                        </div>
                        <div
                          className={`px-2 py-1 ${
                            att.distractorsCount > 0
                              ? 'bg-amber-950/70 text-amber-200'
                              : 'bg-black/40 text-[#a1b2a8]'
                          }`}
                        >
                          Distr. {att.distractorsCount}
                        </div>
                        <div className="bg-black/40 px-2 py-1 text-cyan-200">
                          GCS {att.glasgowTotal ?? '—'}
                        </div>
                      </div>

                      {att.dxLabel && (
                        <p
                          className={`mt-2 truncate text-[11px] font-medium ${
                            att.dxCorrect ? 'text-emerald-300' : 'text-[#ff8e96]'
                          }`}
                        >
                          {att.dxCorrect ? '✓' : '✕'} Dx: {att.dxLabel}
                        </p>
                      )}
                      {att.teacherGrade && (
                        <p className="mt-1 font-mono-tech text-[10px] text-[#e2c275]">
                          Nota docente: {att.teacherGrade}/5
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Panel Lateral de Intervención y Corrección */}
          {selectedAttempt && (
            <div className="kiosk-col-full border border-[#c5a059]/55 bg-[#041009] p-4 xl:col-span-5">
              <div className="mb-3 flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
                <div>
                  <p className="font-mono-tech text-[10px] tracking-wider text-[#e2c275] uppercase">
                    Seguimiento en Vivo · U{selectedAttempt.unitNumber}
                  </p>
                  <h3 className="text-lg font-bold text-white">{selectedAttempt.studentName}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAttemptId(null)}
                  className="border border-white/20 px-2 py-0.5 font-mono-tech text-[10px] text-[#a1b2a8] hover:text-white"
                >
                  Cerrar
                </button>
              </div>

              <div className="mb-3 max-h-52 space-y-1.5 overflow-y-auto pr-1">
                {selectedAttempt.events.map((ev) => (
                  <div
                    key={ev.id}
                    className={`border-l-2 bg-black/45 px-2.5 py-1.5 text-xs ${
                      ev.severity === 'danger'
                        ? 'border-l-[#ff5a64] text-red-100'
                        : ev.severity === 'warn'
                          ? 'border-l-amber-400 text-amber-100'
                          : ev.severity === 'ok'
                            ? 'border-l-emerald-400 text-emerald-100'
                            : 'border-l-cyan-400 text-slate-200'
                    }`}
                  >
                    <p className="font-semibold">{ev.label}</p>
                    {ev.detail && <p className="mt-0.5 text-[11px] text-[#a1b2a8]">{ev.detail}</p>}
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-white/10 pt-3">
                <p className="flex items-center gap-1.5 font-mono-tech text-[10px] font-bold tracking-wider text-[#e2c275] uppercase">
                  <MessageSquare className="h-3.5 w-3.5" /> Corrección y Nota de Proceso
                </p>
                <textarea
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  rows={2}
                  placeholder="Observación clínica para el alumno (ej. reforzar seguridad eléctrica antes de acercarse)..."
                  className="w-full border border-white/20 bg-black/60 p-2 text-xs text-white placeholder-[#7a8f82] focus:border-[#c5a059] focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={gradeInput}
                    onChange={(e) => setGradeInput(e.target.value)}
                    className="border border-white/20 bg-black/60 px-2.5 py-1.5 font-mono-tech text-xs text-white focus:border-[#c5a059] focus:outline-none"
                  >
                    <option value="">Nota proceso (1–5)</option>
                    <option value="5">5 · Excelente</option>
                    <option value="4">4 · Muy Bueno</option>
                    <option value="3">3 · Bueno</option>
                    <option value="2">2 · Aceptable</option>
                    <option value="1">1 · Refuerzo</option>
                  </select>
                  <button
                    type="button"
                    disabled={savingFeedback}
                    onClick={() => void handleSaveFeedback()}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 border border-[#c5a059] bg-[#c5a059] px-3 py-1.5 font-mono-tech text-xs font-bold text-[#07170e] uppercase hover:bg-[#e2c275] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" /> {savingFeedback ? 'Guardando...' : 'Guardar Devolución'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="upms-vip-card p-5">
          <div className="flex items-center justify-between text-[#c5a059]">
            <span className="font-mono-tech text-[10px] tracking-widest uppercase">
              ACTAS REGISTRADAS
            </span>
            <Users className="h-4 w-4" />
          </div>
          <p className="font-display mt-3 text-4xl text-white">{stats.total}</p>
          <p className="mt-1 font-mono-tech text-[10px] text-[#a1b2a8]">
            SESIONES EVALUADAS (LOCAL / TRUENAS)
          </p>
        </div>

        <div className="upms-vip-card p-5">
          <div className="flex items-center justify-between text-[#e2c275]">
            <span className="font-mono-tech text-[10px] tracking-widest uppercase">
              PROMEDIO COHORTE
            </span>
            <BarChart3 className="h-4 w-4" />
          </div>
          <p className="font-display mt-3 text-4xl text-[#e2c275]">{stats.avgScore}%</p>
          <p className="mt-1 font-mono-tech text-[10px] text-[#a1b2a8]">
            UMBRAL APROBACIÓN UPMS: 60%
          </p>
        </div>

        <div className="upms-vip-card p-5">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="font-mono-tech text-[10px] tracking-widest uppercase">
              TASA DE APROBACIÓN
            </span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="font-display mt-3 text-4xl text-emerald-300">{stats.passRate}%</p>
          <p className="mt-1 font-mono-tech text-[10px] text-[#a1b2a8]">
            ESCALA OFICIAL 1 A 5
          </p>
        </div>

        <div className="upms-vip-card p-5">
          <div className="flex items-center justify-between text-[#ff5a64]">
            <span className="font-mono-tech text-[10px] tracking-widest uppercase">
              ALERTA TEMPRANA (&lt;60%)
            </span>
            <AlertTriangle className="h-4 w-4" />
          </div>
          <p className="font-display mt-3 text-4xl text-[#ff5a64]">
            {stats.belowThreshold.length}
          </p>
          <p className="mt-1 font-mono-tech text-[10px] text-[#a1b2a8]">
            REQUIEREN REFUERZO FSRS DIRIGIDO
          </p>
        </div>
      </div>

      {/* Reconocimiento clínico (anamnesis) — Decisión D1 */}
      <section className="upms-vip-card mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-[#c5a059]">
              Reconocimiento clínico · Anamnesis
            </p>
            <h2 className="font-display mt-1 text-lg text-white">
              Qué información obtiene el curso del paciente
            </h2>
          </div>
          <button
            type="button"
            onClick={refreshRecognition}
            className="inline-flex min-h-[34px] items-center gap-1.5 border border-white/20 bg-[#07170e] px-2.5 py-1.5 font-mono-tech text-[10px] uppercase text-[#a1b2a8] hover:border-[#c5a059] hover:text-white"
          >
            <Radio className="h-3.5 w-3.5" /> Actualizar
          </button>
        </div>

        {recognitionSummary.totalAttempts === 0 ? (
          <p className="mt-3 font-body text-sm text-[#a1b2a8]">
            Todavía no hay cierres de anamnesis registrados. Se generan cuando el estudiante
            finaliza la entrevista en la unidad MED303.
          </p>
        ) : (
          <>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="border border-white/10 bg-[#07170e] p-3">
                <p className="font-mono-tech text-[9px] uppercase tracking-wider text-[#a1b2a8]">
                  Cobertura promedio
                </p>
                <p className="font-display text-3xl text-[#e2c275]">
                  {recognitionSummary.averageCoverage}%
                </p>
              </div>
              <div className="border border-white/10 bg-[#07170e] p-3">
                <p className="font-mono-tech text-[9px] uppercase tracking-wider text-[#a1b2a8]">
                  Preguntas irrelevantes
                </p>
                <p className="font-display text-3xl text-white">
                  {recognitionSummary.averageDistractors}
                </p>
              </div>
              <div className="border border-white/10 bg-[#07170e] p-3">
                <p className="font-mono-tech text-[9px] uppercase tracking-wider text-[#a1b2a8]">
                  Informes registrados
                </p>
                <p className="font-display text-3xl text-white">
                  {recognitionSummary.totalAttempts}
                </p>
              </div>
            </div>

            {recognitionSummary.topMissed.length > 0 && (
              <div className="mt-4">
                <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#ff8a92]">
                  Brechas más frecuentes del curso
                </p>
                <ul className="mt-2 space-y-1.5">
                  {recognitionSummary.topMissed.map((gap) => (
                    <li key={gap.label} className="flex items-center gap-2">
                      <span className="w-9 shrink-0 font-mono-tech text-[10px] text-[#ff8a92]">
                        {gap.count}×
                      </span>
                      <span className="flex-1 font-body text-[12.5px] leading-snug text-[#d8e2db]">
                        {gap.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {findingSummary.totalAttempts > 0 && (
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#c5a059]">
                  Hallazgos reconocidos (M2)
                </p>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  <div className="border border-white/10 bg-[#07170e] p-3">
                    <p className="font-mono-tech text-[9px] uppercase tracking-wider text-[#a1b2a8]">
                      Recuperación de clave
                    </p>
                    <p className="font-display text-3xl text-[#e2c275]">
                      {findingSummary.recallPercent}%
                    </p>
                  </div>
                  <div className="border border-white/10 bg-[#07170e] p-3">
                    <p className="font-mono-tech text-[9px] uppercase tracking-wider text-[#a1b2a8]">
                      Puntaje promedio
                    </p>
                    <p className="font-display text-3xl text-white">
                      {findingSummary.averageScore}
                      <span className="text-sm text-[#a1b2a8]">/100</span>
                    </p>
                  </div>
                  <div className="border border-white/10 bg-[#07170e] p-3">
                    <p className="font-mono-tech text-[9px] uppercase tracking-wider text-[#a1b2a8]">
                      Falsos positivos
                    </p>
                    <p className="font-display text-3xl text-[#ff8a92]">
                      {findingSummary.totalFalsePositives}
                    </p>
                  </div>
                </div>
                {findingSummary.topFalsePositives.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {findingSummary.topFalsePositives.map((item) => (
                      <li
                        key={item.label}
                        className="font-body text-[11.5px] leading-snug text-[#a1b2a8]"
                      >
                        <span className="text-[#ff8a92]">{item.count}×</span> {item.label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {stats.total === 0 ? (
        <div className="upms-vip-card mt-6 p-10 text-center">
          <Award className="mx-auto h-10 w-10 text-[#c5a059]" />
          <h2 className="font-heading mt-3 text-xl font-bold text-white">
            Aún no hay prácticas cerradas en esta estación
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs text-[#a1b2a8]">
            Completá un escenario en Sala Roja o MARCH y cerrá el Debriefing para alimentar automáticamente las métricas del tablero docente.
          </p>
        </div>
      ) : (
        <div className="kiosk-stack mt-6 grid gap-6 xl:grid-cols-12">
          {/* Course Gaps Heatmap */}
          <section className="kiosk-col-full upms-vip-card p-6 xl:col-span-5">
            <h2 className="font-editorial text-sm font-bold tracking-[0.16em] text-[#e2c275]">
              MAPA DE BRECHAS DEL CURSO (OMISIONES)
            </h2>
            {stats.topOmissions.length === 0 ? (
              <p className="mt-4 text-xs text-emerald-300">
                Sin omisiones críticas registradas en las prácticas actuales.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {stats.topOmissions.map((gap) => (
                  <div key={gap.item} className="space-y-1">
                    <div className="flex justify-between gap-2 text-xs">
                      <span className="text-white">{gap.item}</span>
                      <span className="font-mono-tech text-[#ff5a64]">
                        {gap.pct}% ({gap.count})
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden bg-white/10">
                      <div
                        className="h-full bg-[#ff2e3b]"
                        style={{ width: `${gap.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Student Reports Table */}
          <section className="kiosk-col-full upms-vip-card p-6 xl:col-span-7">
            <h2 className="font-editorial text-sm font-bold tracking-[0.16em] text-white">
              HISTORIAL DE ESTUDIANTES Y ACTAS INACSL
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-white/15 font-mono-tech text-[10px] text-[#c5a059] uppercase">
                    <th className="py-2 pr-3">Acta</th>
                    <th className="py-2 pr-3">Escenario</th>
                    <th className="py-2 pr-3">Nota UPMS</th>
                    <th className="py-2">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {reports.map((r) => (
                    <tr key={r.actaCode}>
                      <td className="py-2.5 pr-3 font-mono-tech text-[11px] text-[#e2c275]">
                        {r.actaCode}
                      </td>
                      <td className="py-2.5 pr-3 text-white">{r.scenarioTitle}</td>
                      <td className="py-2.5 pr-3 font-mono-tech">
                        <span
                          className={
                            r.passed ? 'text-emerald-300' : 'text-[#ff5a64]'
                          }
                        >
                          {r.overallScore}% · Nota {r.upmsGrade.numeric}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() => onOpenReport(r)}
                          className="inline-flex items-center gap-1 border border-[#c5a059]/50 px-2.5 py-1 font-mono-tech text-[10px] text-[#e2c275] hover:bg-[#c5a059] hover:text-[#07170e]"
                        >
                          <FileText className="h-3 w-3" /> Ver Acta
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
