import { useMemo } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Download,
  FileText,
  Users,
} from 'lucide-react';
import type { DebriefingReport } from '../../domain/debriefing/debriefingEngine';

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

  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-4 pt-24 pb-20 sm:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-block border border-[#c5a059]/60 bg-[#c5a059]/15 px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.18em] text-[#e2c275] uppercase">
            PANEL DOCENTE EN VIVO · EVIDENCIA ANEAES / UPMS
          </span>
          <h1 className="font-display mt-3 text-4xl text-white sm:text-5xl">
            Tablero de Cohorte y Brechas Clínicas
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#a1b2a8]">
            Consolidado automático de prácticas ejecutadas, mapa de omisiones críticas y alertas tempranas por debajo del 60% institucional.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="/api/analytics/csv"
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
        </div>
      </div>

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
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Course Gaps Heatmap */}
          <section className="upms-vip-card p-6 lg:col-span-5">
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
          <section className="upms-vip-card p-6 lg:col-span-7">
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
