import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FileText,
  Printer,
  XCircle,
} from 'lucide-react';
import {
  formatElapsed,
  type DebriefingReport,
} from '../../domain/debriefing/debriefingEngine';

interface DebriefingPageProps {
  reports: DebriefingReport[];
  activeReport: DebriefingReport | null;
  studentName: string;
  onChangeStudentName: (name: string) => void;
  onSelectReport: (report: DebriefingReport) => void;
  onPushErrorsToFsrs: (cardIds: string[]) => void;
  onStartSimulation: () => void;
}

function computeActaVerificationCode(report: DebriefingReport, student: string): string {
  const payload = `${report.actaCode}|${student}|${report.scenarioTitle}|${report.overallScore}|${report.generatedAtIso}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ ch, 0x85ebca6b) >>> 0;
  }
  return `UPMS-ANEAES-${h1.toString(16).toUpperCase().padStart(8, '0')}-${h2.toString(16).toUpperCase().padStart(8, '0')}`;
}

export function DebriefingPage({
  reports,
  activeReport,
  studentName,
  onChangeStudentName,
  onSelectReport,
  onPushErrorsToFsrs,
  onStartSimulation,
}: DebriefingPageProps) {
  const [pushed, setPushed] = useState(false);
  const report = activeReport ?? reports[0] ?? null;

  if (!report) {
    return (
      <main className="mx-auto max-w-4xl px-4 pt-32 pb-24 text-center sm:px-8">
        <FileText className="mx-auto h-12 w-12 text-[#c5a059]" />
        <h1 className="font-display mt-4 text-5xl text-white">ACTAS INACSL / PEARLS</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm text-[#a1b2a8]">
          Todavía no completó ninguna práctica en Sala Roja o Simulador MARCH. Finalice un escenario para generar su Acta de Debriefing oficial con escala UPMS (1 a 5) y exportación PDF.
        </p>
        <button
          type="button"
          onClick={onStartSimulation}
          className="btn-editorial btn-editorial-red mt-8"
        >
          Ir a Sala Roja Ahora
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1600px] px-4 pt-24 pb-20 sm:px-8">
      {/* Toolbar (hidden on print) */}
      <div className="no-print mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="font-mono-tech text-xs tracking-[0.2em] text-[#c5a059] uppercase">
            ESTÁNDAR INACSL · DEBRIEFING ESTRUCTURADO PEARLS
          </p>
          <h1 className="font-display mt-1 text-4xl text-white sm:text-5xl">
            ACTA DE SIMULACIÓN UPMS
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={studentName}
            onChange={(e) => onChangeStudentName(e.target.value)}
            placeholder="Nombre y Apellido para el Acta"
            className="border border-white/20 bg-[#0d2e1c] px-3 py-2 text-xs text-white placeholder-[#a1b2a8] focus:border-[#c5a059] focus:outline-none"
          />
          {report.recommendedFlashcardIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onPushErrorsToFsrs(report.recommendedFlashcardIds);
                setPushed(true);
              }}
              className="btn-editorial btn-editorial-red !py-2 !px-3.5 !text-[11px]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {pushed
                ? 'Enviado a Flashcards FSRS'
                : `Enviar ${report.recommendedFlashcardIds.length} brechas a FSRS`}
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-editorial btn-editorial-gold !py-2 !px-4 !text-[11px]"
          >
            <Printer className="h-3.5 w-3.5" /> Exportar Acta PDF
          </button>
        </div>
      </div>

      <div className="kiosk-stack grid gap-6 xl:grid-cols-12">
        {/* Left 3 Cols: History & Quick Metrics Sidebar (hidden on print) */}
        <aside className="kiosk-col-full no-print space-y-4 xl:col-span-3">
          <div className="upms-vip-card p-5">
            <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#c5a059] uppercase">
              RESUMEN DE EJECUCIÓN
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-center font-mono-tech">
              <div className="border border-white/10 bg-[#07170e] p-2.5">
                <p className="text-[10px] text-[#a1b2a8]">LOGRADAS</p>
                <p className="mt-1 text-xl font-bold text-emerald-300">
                  {report.criticalActionsAchieved.length}
                </p>
              </div>
              <div className="border border-white/10 bg-[#07170e] p-2.5">
                <p className="text-[10px] text-[#a1b2a8]">OMITIDAS</p>
                <p className="mt-1 text-xl font-bold text-[#ff5a64]">
                  {report.criticalActionsMissed.length}
                </p>
              </div>
            </div>
            <p className="mt-3 font-mono-tech text-[10px] text-[#a1b2a8]">
              EVENTOS REGISTRADOS: <strong className="text-white">{report.timeline.length}</strong>
            </p>
          </div>

          <div className="upms-vip-card p-5">
            <p className="mb-3 font-mono-tech text-[10px] tracking-[0.18em] text-[#e2c275] uppercase">
              HISTORIAL DE ACTAS ({reports.length})
            </p>
            <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {reports.map((r) => {
                const active = r.actaCode === report.actaCode;
                return (
                  <button
                    key={r.actaCode}
                    type="button"
                    onClick={() => {
                      onSelectReport(r);
                      setPushed(false);
                    }}
                    className={`w-full cursor-pointer border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-[#e2c275] bg-[#c5a059]/20 text-white'
                        : 'border-white/12 bg-[#07170e]/80 text-[#a1b2a8] hover:border-[#c5a059]/45 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono-tech text-[10px]">
                      <span className="text-[#e2c275]">{r.actaCode}</span>
                      <span className={r.passed ? 'text-emerald-300' : 'text-[#ff5a64]'}>
                        {r.overallScore}%
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs font-semibold">{r.scenarioTitle}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right 9 Cols: PRINTABLE OFFICIAL UPMS ACTA */}
        <article className="kiosk-col-full print-acta upms-vip-card p-6 sm:p-10 xl:col-span-9">
        {/* Institutional Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#c5a059]/40 pb-6">
          <div className="flex items-center gap-4">
            <img
              src="/assets/images/escudo_upms.png"
              alt="Escudo UPMS"
              className="h-20 w-20 shrink-0 object-contain drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] sm:h-24 sm:w-24"
            />
            <div>
              <h2 className="font-heading text-lg font-bold tracking-wide text-white uppercase">
                {report.institution}
              </h2>
              <p className="text-xs text-[#e2c275]">{report.campus}</p>
              <p className="mt-0.5 font-mono-tech text-[11px] text-[#a1b2a8]">
                ACTA Nº {report.actaCode} · {new Date(report.generatedAtIso).toLocaleString('es-PY')}
              </p>
            </div>
          </div>

          <div className="border border-[#c5a059] bg-[#07170e] px-5 py-3 text-right font-mono-tech">
            <p className="text-[10px] tracking-widest text-[#a1b2a8] uppercase">
              CALIFICACIÓN UPMS (1 A 5)
            </p>
            <p className="text-3xl font-bold text-[#e2c275]">
              {report.upmsGrade.numeric} ({report.upmsGrade.label})
            </p>
            <p className="text-xs text-white">
              {report.overallScore}% · {report.passed ? 'APROBADO (≥ 60%)' : 'REFUERZO REQUERIDO'}
            </p>
          </div>
        </header>

        {/* Metadata Grid */}
        <section className="mt-6 grid gap-3 border-b border-white/10 pb-6 text-xs sm:grid-cols-2">
          <div>
            <span className="font-mono-tech text-[#a1b2a8] uppercase">Estudiante: </span>
            <strong className="text-white">{studentName || report.studentName}</strong>
          </div>
          <div>
            <span className="font-mono-tech text-[#a1b2a8] uppercase">Escenario: </span>
            <strong className="text-white">{report.scenarioTitle}</strong>
          </div>
          <div>
            <span className="font-mono-tech text-[#a1b2a8] uppercase">Cátedra / Unidad: </span>
            <strong className="text-white">
              {report.courseCode} · {report.unitRef}
            </strong>
          </div>
          <div>
            <span className="font-mono-tech text-[#a1b2a8] uppercase">Duración / Guías: </span>
            <strong className="text-white">
              {formatElapsed(report.durationSec)} · {report.guidelineRef}
            </strong>
          </div>
        </section>

        {/* Critical Actions Breakdown */}
        <section className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="border border-emerald-500/35 bg-emerald-950/25 p-4">
            <h3 className="flex items-center gap-2 font-editorial text-sm font-bold tracking-[0.14em] text-emerald-300">
              <CheckCircle2 className="h-4 w-4" /> ACCIONES CRÍTICAS LOGRADAS (
              {report.criticalActionsAchieved.length})
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#eef4f6]">
              {report.criticalActionsAchieved.length === 0 ? (
                <li className="text-[#a1b2a8]">Ninguna acción crítica completada.</li>
              ) : (
                report.criticalActionsAchieved.map((a) => (
                  <li key={a.id} className="border-l-2 border-emerald-400 pl-2.5">
                    <p className="font-semibold">{a.label}</p>
                    <p className="font-mono-tech text-[10px] text-[#a1b2a8]">{a.guidelineCitation}</p>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="border border-[#ff2e3b]/40 bg-red-950/25 p-4">
            <h3 className="flex items-center gap-2 font-editorial text-sm font-bold tracking-[0.14em] text-[#ff5a64]">
              <XCircle className="h-4 w-4" /> ACCIONES CRÍTICAS OMITIDAS (
              {report.criticalActionsMissed.length})
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#eef4f6]">
              {report.criticalActionsMissed.length === 0 ? (
                <li className="text-emerald-300">Todas las acciones críticas fueron ejecutadas.</li>
              ) : (
                report.criticalActionsMissed.map((a) => (
                  <li key={a.id} className="border-l-2 border-[#ff2e3b] pl-2.5">
                    <p className="font-semibold">{a.label}</p>
                    <p className="font-mono-tech text-[10px] text-[#a1b2a8]">{a.guidelineCitation}</p>
                  </li>
                ))
              )}
            </ul>
          </div>
        </section>

        {/* PEARLS Structured Debriefing */}
        <section className="mt-6 space-y-3 border-t border-white/10 pt-6">
          <h3 className="font-editorial text-base font-bold tracking-[0.18em] text-[#e2c275]">
            DEBRIEFING ESTRUCTURADO PEARLS (INACSL)
          </h3>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="border border-white/12 bg-black/30 p-4 text-xs">
              <p className="font-mono-tech text-[10px] text-[#c5a059] uppercase">1. Fase de Reacción</p>
              <p className="mt-1.5 leading-relaxed text-[#eef4f6]">{report.pearls.reaction}</p>
            </div>
            <div className="border border-white/12 bg-black/30 p-4 text-xs">
              <p className="font-mono-tech text-[10px] text-[#c5a059] uppercase">2. Descripción Clínica</p>
              <p className="mt-1.5 leading-relaxed text-[#eef4f6]">{report.pearls.description}</p>
            </div>
            <div className="border border-white/12 bg-black/30 p-4 text-xs md:col-span-2">
              <p className="font-mono-tech text-[10px] text-[#c5a059] uppercase">3. Análisis de Brechas</p>
              <ul className="mt-1.5 space-y-1.5 leading-relaxed text-[#eef4f6]">
                {report.pearls.analysis.map((line, i) => (
                  <li key={i}>• {line}</li>
                ))}
              </ul>
            </div>
            <div className="border border-[#c5a059]/40 bg-[#0d2e1c]/60 p-4 text-xs md:col-span-2">
              <p className="font-mono-tech text-[10px] text-[#e2c275] uppercase">4. Síntesis y Aplicación</p>
              <p className="mt-1.5 leading-relaxed text-white">{report.pearls.summary}</p>
            </div>
          </div>
        </section>

        {/* Chronological Timeline Audit */}
        <section className="mt-6 border-t border-white/10 pt-6">
          <h3 className="font-editorial text-base font-bold tracking-[0.18em] text-white">
            LÍNEA DE TIEMPO CRONOLÓGICA ({report.timeline.length} EVENTOS)
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/15 font-mono-tech text-[10px] text-[#c5a059] uppercase">
                  <th className="py-2 pr-3">Tiempo</th>
                  <th className="py-2 pr-3">Conducta</th>
                  <th className="py-2 pr-3">Monitor</th>
                  <th className="py-2">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {report.timeline.map((evt) => {
                  const isErr = evt.verdict === 'harmful' || evt.verdict === 'premature';
                  return (
                    <tr key={evt.id}>
                      <td className="py-2.5 pr-3 font-mono-tech text-[#e2c275]">
                        {formatElapsed(evt.elapsedSec)}
                      </td>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-white">{evt.label}</p>
                        <p className="text-[11px] text-[#a1b2a8]">{evt.feedback}</p>
                      </td>
                      <td className="py-2.5 pr-3 font-mono-tech text-[11px] text-[#a1b2a8]">
                        FC {evt.vitalsSnapshot.hr} · PA {evt.vitalsSnapshot.sbp}/{evt.vitalsSnapshot.dbp} · SpO₂ {evt.vitalsSnapshot.spo2}%
                      </td>
                      <td className="py-2.5 font-mono-tech text-[10px] uppercase">
                        {isErr ? (
                          <span className="inline-flex items-center gap-1 text-[#ff5a64]">
                            <AlertTriangle className="h-3 w-3" /> {evt.verdict}
                          </span>
                        ) : (
                          <span className="text-emerald-300">{evt.verdict}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Official Signature Lines + Verifiable ANEAES Seal for Printed PDF */}
        <footer className="mt-10 space-y-6 border-t border-white/15 pt-8">
          <div className="grid grid-cols-2 gap-8 text-center font-mono-tech text-[10px] text-[#a1b2a8] uppercase">
            <div>
              <div className="mx-auto mb-2 w-48 border-b border-white/30" />
              Firma del Estudiante de Medicina
            </div>
            <div>
              <div className="mx-auto mb-2 w-48 border-b border-white/30" />
              Firma y Sello del Docente Evaluador UPMS
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border border-[#c5a059]/35 bg-[#07170e]/70 px-4 py-2.5 font-mono-tech text-[10px] text-[#a1b2a8]">
            <span>
              SELLO DE VERIFICACIÓN ACADÉMICA (ANEAES / INACSL):{' '}
              <strong className="text-[#e2c275]">
                {computeActaVerificationCode(report, studentName)}
              </strong>
            </span>
            <span>ESCALA OFICIAL UPMS 1–5 · MÍN. 60%</span>
          </div>
        </footer>
        </article>
      </div>
    </main>
  );
}
