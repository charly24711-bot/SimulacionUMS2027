import { useMemo, useState } from 'react';
import { Activity, BookOpen, Eye, FileText, Search, ShieldAlert, X } from 'lucide-react';
import mallaData from '../../../data/malla-medicina-upms.json';
import sem12Catalog from '../../../data/programas-sem1-sem2-2026.json';
import type { AppRoute } from '../components/GlobalHeader';

interface MallaExplorerProps {
  onNavigate: (route: AppRoute, subTab?: string) => void;
}

const AREA_STYLES: Record<string, { badge: string; border: string; label: string }> = {
  basicas: { badge: 'bg-sky-500/20 text-sky-300 border-sky-400/40', border: 'border-l-sky-400', label: 'Ciencias Básicas' },
  preclinicas: { badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40', border: 'border-l-emerald-400', label: 'Ciencias Preclínicas' },
  clinicas: { badge: 'bg-amber-500/20 text-amber-200 border-amber-400/40', border: 'border-l-amber-400', label: 'Ciencias Clínicas' },
  integracion: { badge: 'bg-lime-500/20 text-lime-300 border-lime-400/40', border: 'border-l-lime-400', label: 'Integración' },
  complementarias: { badge: 'bg-violet-500/20 text-violet-300 border-violet-400/40', border: 'border-l-violet-400', label: 'Complementarias' },
  optativa: { badge: 'bg-pink-500/20 text-pink-300 border-pink-400/40', border: 'border-l-pink-400', label: 'Optativas' },
  internado: { badge: 'bg-orange-500/20 text-orange-300 border-orange-400/40', border: 'border-l-orange-400', label: 'Internado Rotatorio' },
};

function normalizeText(value: string): string {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function MallaExplorer({ onNavigate }: MallaExplorerProps) {
  const [planView, setPlanView] = useState<'2026' | 'vigente'>('2026');
  const [areaFilter, setAreaFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [showChartModal, setShowChartModal] = useState(false);
  const [selectedSyllabus, setSelectedSyllabus] = useState<{
    title: string;
    semester: number;
    units: string[];
    fileName: string;
  } | null>(null);

  const plan2026 = mallaData.plan2026Competencias;
  const planVigente = mallaData.planVigenteTransicion;

  const findMatchingSyllabus = (subjectName: string, semester: number) => {
    const normTarget = normalizeText(subjectName).replace(/[^a-z0-9 ]/g, ' ');
    const tokens = normTarget.split(/\s+/).filter((t) => t.length > 3);
    return sem12Catalog.find((entry) => {
      if (entry.semester !== semester) return false;
      const normFile = normalizeText(entry.subjectName).replace(/[^a-z0-9 ]/g, ' ');
      const hits = tokens.filter((t) => normFile.includes(t)).length;
      return hits >= Math.min(2, tokens.length);
    });
  };

  const filteredSemesters2026 = useMemo(() => {
    const q = normalizeText(query.trim());
    return plan2026.semesters
      .map((sem) => ({
        ...sem,
        subjects: sem.subjects.filter((s) => {
          const areaOk = areaFilter === 'all' || s.area === areaFilter;
          const queryOk = !q || normalizeText(s.name).includes(q);
          return areaOk && queryOk;
        }),
      }))
      .filter((sem) => sem.subjects.length > 0);
  }, [areaFilter, query, plan2026.semesters]);

  const filteredVigenteBySem = useMemo(() => {
    const q = normalizeText(query.trim());
    const map = new Map<number, typeof planVigente.subjects>();
    for (const s of planVigente.subjects) {
      if (q && !normalizeText(`${s.code} ${s.name}`).includes(q)) continue;
      const list = map.get(s.semester) ?? [];
      list.push(s);
      map.set(s.semester, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [query, planVigente.subjects]);

  return (
    <main className="mx-auto max-w-[1380px] px-4 pt-28 pb-24 sm:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8">
        <div>
          <p className="font-mono-tech text-xs tracking-[0.22em] text-[#c5a059] uppercase">
            FACULTAD DE CIENCIAS DE LA SALUD · CARRERA DE MEDICINA UPMS
          </p>
          <h1 className="font-display mt-2 text-5xl text-white sm:text-7xl">
            MALLA CURRICULAR <span className="text-stroke-gold">MEDICINA</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#a1b2a8]">
            Navegue los 6 años y 12 semestres oficiales con carga horaria, créditos ANEAES, programas analíticos de 1º y 2º semestre y acceso directo a los simuladores clínicos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlanView('2026')}
            className={`btn-editorial ${planView === '2026' ? 'btn-editorial-gold' : ''}`}
          >
            Nueva Malla 2026 (Competencias)
          </button>
          <button
            type="button"
            onClick={() => setPlanView('vigente')}
            className={`btn-editorial ${planView === 'vigente' ? 'btn-editorial-gold' : ''}`}
          >
            Plan Vigente (MED101–1106)
          </button>
          <button
            type="button"
            onClick={() => setShowChartModal(true)}
            className="btn-editorial !px-3.5"
            title="Ver lámina oficial de la Malla 2026"
          >
            <Eye className="h-4 w-4" /> Lámina Oficial
          </button>
        </div>
      </div>

      {/* ANEAES Official Summary Strip (Plan 2026) */}
      {planView === '2026' && (
        <section className="mt-8 grid gap-4 md:grid-cols-4">
          <div className="upms-vip-card p-5">
            <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#c5a059] uppercase">
              HORAS CON ACOMPAÑAMIENTO DOCENTE
            </p>
            <p className="font-mono-tech mt-2 text-3xl font-bold text-white">
              {plan2026.aneaesSummary.totalDocentHours.toLocaleString('es-PY')} hs
            </p>
            <p className="mt-1 text-xs text-emerald-300">
              Supera mínimo ANEAES ({plan2026.aneaesSummary.aneaesMinimumHours.toLocaleString('es-PY')} hs)
            </p>
          </div>
          <div className="upms-vip-card p-5">
            <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#c5a059] uppercase">
              HORAS TOTALES (HTTA)
            </p>
            <p className="font-mono-tech mt-2 text-3xl font-bold text-[#e2c275]">
              {plan2026.aneaesSummary.totalHoursHTTA.toLocaleString('es-PY')} hs
            </p>
            <p className="mt-1 text-xs text-[#a1b2a8]">Trabajo docente + independiente</p>
          </div>
          <div className="upms-vip-card p-5">
            <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#c5a059] uppercase">
              CRÉDITOS TOTALES CARRERA
            </p>
            <p className="font-mono-tech mt-2 text-3xl font-bold text-white">
              {plan2026.aneaesSummary.totalCredits}
            </p>
            <p className="mt-1 text-xs text-[#a1b2a8]">
              {plan2026.aneaesSummary.docentCredits} créditos docentes
            </p>
          </div>
          <div className="upms-vip-card p-5">
            <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#c5a059] uppercase">
              DISTRIBUCIÓN POR CICLO
            </p>
            <div className="mt-2 space-y-1 font-mono-tech text-[11px]">
              <div className="flex justify-between">
                <span className="text-sky-300">Básico</span>
                <span>28.8%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-300">Pre-clínico</span>
                <span>19.1%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-amber-300">Clínico</span>
                <span>38.8%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-orange-300">Internado</span>
                <span>8.7% (1.600 hs)</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Search & Area Filter Bar */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#a1b2a8]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar cátedra, código MEDxxx o especialidad..."
            className="w-full border border-white/20 bg-[#0d2e1c]/60 py-2.5 pr-4 pl-10 text-sm text-white placeholder-[#a1b2a8] focus:border-[#c5a059] focus:outline-none"
          />
        </div>

        {planView === '2026' && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setAreaFilter('all')}
              className={`border px-3 py-1.5 font-mono-tech text-[11px] uppercase transition-colors ${
                areaFilter === 'all'
                  ? 'border-[#c5a059] bg-[#c5a059] font-bold text-[#07170e]'
                  : 'border-white/15 bg-[#0d2e1c]/40 text-[#a1b2a8] hover:text-white'
              }`}
            >
              Todas las áreas
            </button>
            {plan2026.areas.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setAreaFilter(a.id)}
                className={`border px-3 py-1.5 font-mono-tech text-[11px] uppercase transition-colors ${
                  areaFilter === a.id
                    ? 'border-[#c5a059] bg-[#c5a059] font-bold text-[#07170e]'
                    : 'border-white/15 bg-[#0d2e1c]/40 text-[#a1b2a8] hover:text-white'
                }`}
              >
                {a.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* PLAN 2026 GRID */}
      {planView === '2026' ? (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {filteredSemesters2026.map((sem) => (
            <section
              key={`${sem.year}-${sem.semester}`}
              className="border border-white/12 bg-[#0d2e1c]/35 p-5"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <span className="font-mono-tech text-[11px] tracking-[0.2em] text-[#c5a059] uppercase">
                    {sem.year}º AÑO
                  </span>
                  <h2 className="font-editorial text-2xl font-bold tracking-[0.12em] text-white">
                    {'label' in sem && sem.label ? sem.label : `SEMESTRE ${sem.semester}`}
                  </h2>
                </div>
                <div className="text-right font-mono-tech text-[11px] text-[#a1b2a8]">
                  <p>{sem.totalHours} hs docentes</p>
                  <p className="text-[#e2c275]">{sem.credits} créditos</p>
                </div>
              </div>

              <div className="space-y-2.5">
                {sem.subjects.map((sub) => {
                  const style = AREA_STYLES[sub.area] ?? AREA_STYLES.basicas;
                  const syllabus = sem.semester <= 2 ? findMatchingSyllabus(sub.name, sem.semester) : undefined;
                  const modRoute = 'moduleRoute' in sub ? sub.moduleRoute : undefined;
                  const simRoute = 'simulatorRoute' in sub ? sub.simulatorRoute : undefined;

                  return (
                    <div
                      key={sub.name}
                      className={`border border-white/10 border-l-4 ${style.border} bg-[#07170e]/85 p-3.5 transition-colors hover:border-white/25`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-heading text-sm font-semibold text-white">{sub.name}</p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono-tech text-[10px]">
                            <span className={`border px-1.5 py-0.5 uppercase ${style.badge}`}>
                              {style.label}
                            </span>
                            <span className="text-[#a1b2a8]">
                              {sub.hours}h ({sub.theoryWeekly}T / {sub.practiceWeekly}P) · {sub.credits} cr.
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {modRoute === 'med303' && (
                            <button
                              type="button"
                              onClick={() => onNavigate('med303')}
                              className="inline-flex items-center gap-1 border border-[#c5a059] bg-[#c5a059]/20 px-2.5 py-1 font-editorial text-[11px] font-bold tracking-wider text-[#e2c275] hover:bg-[#c5a059] hover:text-[#07170e]"
                            >
                              <BookOpen className="h-3 w-3" /> Abrir Módulo
                            </button>
                          )}
                          {simRoute === 'sala-roja' && (
                            <button
                              type="button"
                              onClick={() => onNavigate('sala-roja')}
                              className="inline-flex items-center gap-1 border border-[#ff2e3b]/60 bg-[#ff2e3b]/15 px-2.5 py-1 font-editorial text-[11px] font-bold tracking-wider text-[#ff5a64] hover:bg-[#ff2e3b] hover:text-white"
                            >
                              <Activity className="h-3 w-3" /> Sala Roja
                            </button>
                          )}
                          {simRoute === 'march' && (
                            <button
                              type="button"
                              onClick={() => onNavigate('march')}
                              className="inline-flex items-center gap-1 border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 font-editorial text-[11px] font-bold tracking-wider text-amber-200 hover:bg-amber-400 hover:text-[#07170e]"
                            >
                              <ShieldAlert className="h-3 w-3" /> MARCH
                            </button>
                          )}
                          {syllabus && (
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedSyllabus({
                                  title: sub.name,
                                  semester: sem.semester,
                                  units: syllabus.units,
                                  fileName: syllabus.fileName,
                                })
                              }
                              className="inline-flex items-center gap-1 border border-white/20 px-2 py-1 font-mono-tech text-[10px] text-[#a1b2a8] hover:border-[#c5a059] hover:text-white"
                            >
                              <FileText className="h-3 w-3" /> Programa
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        /* PLAN VIGENTE MED101 - MED1106 */
        <div className="mt-8 space-y-6">
          <div className="upms-vip-card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="font-editorial text-lg font-bold tracking-[0.14em] text-[#e2c275]">
                {planVigente.name}
              </p>
              <p className="text-xs text-[#a1b2a8]">
                Carta descriptiva oficial completa extraída de Coordinación Académica UPMS CDE.
              </p>
            </div>
            <p className="font-mono-tech text-xl font-bold text-white">
              {planVigente.totalHours.toLocaleString('es-PY')} hs cátedra totales
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {filteredVigenteBySem.map(([semNum, items]) => (
              <section key={semNum} className="border border-white/12 bg-[#0d2e1c]/35 p-5">
                <h2 className="mb-3 border-b border-white/10 pb-2 font-editorial text-xl font-bold tracking-[0.14em] text-[#e2c275]">
                  {semNum === 11 ? '6º AÑO · INTERNADO ROTATORIO' : `SEMESTRE ${semNum}`}
                </h2>
                <div className="divide-y divide-white/8">
                  {items.map((item) => (
                    <div key={item.code} className="flex items-center justify-between gap-3 py-2.5">
                      <div>
                        <span className="mr-2 font-mono-tech text-xs font-bold text-[#c5a059]">
                          {item.code}
                        </span>
                        <span className="text-sm text-white">{item.name}</span>
                        <p className="font-mono-tech text-[10px] text-[#a1b2a8]">
                          {item.hours} hs ({item.theory}T / {item.practice}P)
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        {'moduleRoute' in item && item.moduleRoute === 'med303' && (
                          <button
                            type="button"
                            onClick={() => onNavigate('med303')}
                            className="border border-[#c5a059] px-2 py-1 font-editorial text-[10px] tracking-wider text-[#e2c275] hover:bg-[#c5a059] hover:text-[#07170e]"
                          >
                            Módulo
                          </button>
                        )}
                        {'simulatorRoute' in item && item.simulatorRoute === 'sala-roja' && (
                          <button
                            type="button"
                            onClick={() => onNavigate('sala-roja')}
                            className="border border-[#ff2e3b]/60 px-2 py-1 font-editorial text-[10px] tracking-wider text-[#ff5a64] hover:bg-[#ff2e3b] hover:text-white"
                          >
                            Sala Roja
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {/* Official Chart Modal */}
      {showChartModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-5xl overflow-auto border border-[#c5a059]/50 bg-[#07170e] p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-editorial text-sm font-bold tracking-[0.18em] text-[#e2c275]">
                LÁMINA OFICIAL · MALLA CURRICULAR MEDICINA 2026 UPMS
              </p>
              <button
                type="button"
                onClick={() => setShowChartModal(false)}
                className="border border-white/20 p-1.5 text-white hover:border-[#c5a059]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src="/assets/images/malla_curricular_2026.jpeg"
              alt="Malla Curricular 2026"
              className="w-full"
            />
          </div>
        </div>
      )}

      {/* Extracted Official Syllabus Modal (Sem 1 & 2) */}
      {selectedSyllabus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl border border-[#c5a059]/50 bg-[#07170e] p-6">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#c5a059] uppercase">
                  PROGRAMA OFICIAL NUEVA MALLA 2026 · SEMESTRE {selectedSyllabus.semester}
                </p>
                <h3 className="font-heading mt-1 text-xl font-bold text-white">
                  {selectedSyllabus.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSyllabus(null)}
                className="border border-white/20 p-1.5 text-white hover:border-[#c5a059]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto">
              {selectedSyllabus.units.length > 0 ? (
                selectedSyllabus.units.map((u, idx) => (
                  <div
                    key={idx}
                    className="border border-white/10 bg-[#0d2e1c]/50 px-3.5 py-2.5 text-sm text-[#eef4f6]"
                  >
                    {u}
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#a1b2a8]">
                  Programa analítico archivado en <code>docs/programas/semestre-{selectedSyllabus.semester}/{selectedSyllabus.fileName}</code>.
                </p>
              )}
            </div>
            <p className="mt-4 font-mono-tech text-[10px] text-[#a1b2a8]">
              Archivo fuente UPMS: {selectedSyllabus.fileName}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
