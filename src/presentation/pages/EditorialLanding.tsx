import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  ClipboardCheck,
  HeartPulse,
  ShieldAlert,
} from 'lucide-react';
import type { AppRoute } from '../components/GlobalHeader';
import { SALA_ROJA_SCENARIOS } from '../../data/scenarios/salaRojaScenarios';

interface EditorialLandingProps {
  onNavigate: (route: AppRoute, subTab?: string) => void;
  onLaunchScenario: (mode: 'sala-roja' | 'march', scenarioId: string) => void;
}

const SIMULATOR_INDEX = [
  {
    num: '01',
    title: 'SALA ROJA · SHOCK HEMORRÁGICO',
    desc: 'Control de hemorragia arterial femoral, monitor vital dinámico e Índice de Shock en tiempo real.',
    mode: 'sala-roja' as const,
    scenarioId: 'sr-shock-hemorragico',
    badge: 'AHA/ARC 2024 · ATLS',
  },
  {
    num: '02',
    title: 'SALA ROJA · PARO FV Y DEA',
    desc: 'Fibrilación ventricular presenciada, RCP de alta calidad 100–120/min y descarga bifásica 200J.',
    mode: 'sala-roja' as const,
    scenarioId: 'sr-paro-fv',
    badge: 'ILCOR 2025 · ERC 2025',
  },
  {
    num: '03',
    title: 'SALA ROJA · ANAFILAXIA SEVERA',
    desc: 'Shock distributivo y estridor laríngeo: adrenalina IM de primera línea y soporte hemodinámico.',
    mode: 'sala-roja' as const,
    scenarioId: 'sr-anafilaxia',
    badge: 'WAO 2024 · EMERGENCIAS',
  },
  {
    num: '04',
    title: 'SIMULADOR MARCH / XABCDE',
    desc: 'Secuencia estricta de trauma de alta energía con hemorragia masiva y neumotórax a tensión.',
    mode: 'march' as const,
    scenarioId: 'march-moto-trauma',
    badge: 'PHTLS 10ª ED. · TRAUMA',
  },
];

const CLINICAL_PILLARS = [
  { num: '01', title: 'RCP Y USO DEL DEA', sub: 'Soporte Vital Básico, compresiones 100–120/min y ritmos desfibrilables.', tab: 'teoria' },
  { num: '02', title: 'OVACE Y VÍA AÉREA', sub: 'Obstrucción aguda de vía aérea y tracción mandibular con control cervical.', tab: 'teoria' },
  { num: '03', title: 'CONTROL DE HEMORRAGIAS', sub: 'Presión directa, torniquete proximal, reanimación hemostática y Shock.', tab: 'teoria' },
  { num: '04', title: 'TRAUMA Y PROTOCOLO MARCH', sub: 'Energía cinética, neumotórax a tensión, TEC e inmovilización cervical.', tab: 'casos' },
  { num: '05', title: 'ANAFILAXIA E INTOXICACIONES', sub: 'Adrenalina IM de primera línea, tóxicos corrosivos y envenenamientos.', tab: 'casos' },
  { num: '06', title: 'QUEMADURAS, PARTO Y APGAR', sub: 'Lesión térmica por inhalación, atención inicial del recién nacido y traslado.', tab: 'flashcards' },
];

const SECTIONS = [
  { id: 'inicio', label: 'INICIO' },
  { id: 'manifiesto', label: 'MÉTODO' },
  { id: 'modulos', label: 'MÓDULOS' },
  { id: 'simulacion', label: 'SALA ROJA' },
  { id: 'comunidad', label: 'PRÁCTICA' },
];

export function EditorialLanding({ onNavigate, onLaunchScenario }: EditorialLandingProps) {
  const [activeSimIndex, setActiveSimIndex] = useState(0);
  const [activeModuleIndex, setActiveModuleIndex] = useState(2);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSimIndex((prev) => (prev + 1) % SIMULATOR_INDEX.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const activeSim = SIMULATOR_INDEX[activeSimIndex];
  const activeMod = CLINICAL_PILLARS[activeModuleIndex];

  return (
    <main className="relative bg-[#07170e] pb-20 text-white">
      {/* Right-Edge Fixed Editorial Section Rail */}
      <nav
        aria-label="Secciones de la portada"
        className="no-print fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
      >
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => scrollToSection(s.id)}
            className="group flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.22em] text-[#a1b2a8] transition-colors hover:text-[#e2c275]"
          >
            <span>{s.label}</span>
            <span className="h-[1px] w-4 bg-white/30 transition-all group-hover:w-7 group-hover:bg-[#c5a059]" />
          </button>
        ))}
      </nav>

      {/* SECTION 1: CINEMATIC HERO */}
      <section
        id="inicio"
        className="clinical-dot-grid relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 pt-24 pb-16 text-center"
      >
        <svg
          viewBox="0 0 1200 220"
          className="pointer-events-none absolute top-1/2 left-0 w-full -translate-y-1/2 opacity-20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 120 H260 L290 120 L315 95 L340 120 L375 120 L392 142 L412 24 L434 195 L455 120 L500 120 L530 88 L560 120 H830 L855 95 L880 120 L912 120 L930 144 L950 28 L972 192 L995 120 H1200"
            stroke="#ff2e3b"
            strokeWidth="2.5"
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="mb-6 inline-flex items-center gap-3 border border-[#c5a059]/45 bg-[#0d2e1c]/85 px-4 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#ff2e3b] animate-pulse" />
            <span className="font-mono-tech text-[11px] tracking-[0.22em] text-[#e2c275] uppercase">
              Universidad Privada María Serrana · Filial Ciudad del Este
            </span>
          </div>

          <h1 className="font-display leading-[0.88] tracking-tight">
            <span className="block text-[clamp(64px,14vw,210px)] text-white">SIMULACIÓN</span>
            <span className="text-stroke-red block text-[clamp(64px,14vw,210px)]">CLÍNICA</span>
          </h1>

          <p className="font-mono-tech mx-auto mt-6 max-w-2xl text-xs tracking-[0.2em] text-[#a1b2a8] uppercase sm:text-sm">
            PLATAFORMA ACADÉMICA DE ENTRENAMIENTO MÉDICO · CARRERA DE MEDICINA · ESTÁNDAR INACSL / PEARLS
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('sala-roja')}
              className="btn-editorial btn-editorial-red"
            >
              <Activity className="h-4 w-4" /> Entrar a Sala Roja
            </button>
            <button
              type="button"
              onClick={() => onNavigate('med303', 'teoria')}
              className="btn-editorial btn-editorial-gold"
            >
              <BookOpen className="h-4 w-4" /> Módulos Clínicos
            </button>
            <button
              type="button"
              onClick={() => onNavigate('march')}
              className="btn-editorial"
            >
              <ShieldAlert className="h-4 w-4" /> Simulador MARCH
            </button>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('manifiesto')}
            className="mt-14 inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.24em] text-[#a1b2a8] uppercase transition-colors hover:text-[#e2c275]"
          >
            DESLIZA <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* SECTION 2: EDITORIAL INTERSTITIAL */}
      <section
        id="manifiesto"
        className="border-y border-white/10 bg-[#0d2e1c]/45 px-4 py-28 text-center"
      >
        <div className="mx-auto max-w-5xl space-y-16">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.26em] text-[#c5a059] uppercase">
              CAPÍTULO 01 · SEGURIDAD DEL PACIENTE
            </p>
            <h2 className="font-display mt-3 text-[clamp(44px,8vw,118px)] leading-[0.92] text-white">
              CADA SEGUNDO CUENTA
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#a1b2a8] sm:text-base">
              Motor fisiológico dinámico en tiempo real, trazado ECG y pletismografía en vivo, decisiones críticas bajo reloj y debriefing estructurado PEARLS con Acta PDF institucional UPMS.
            </p>
          </div>

          <div className="grid gap-4 text-left sm:grid-cols-3">
            <div className="upms-vip-card p-6">
              <HeartPulse className="h-6 w-6 text-[#ff2e3b]" />
              <p className="font-editorial mt-4 text-lg font-bold tracking-[0.12em] text-white">
                FISIOLOGÍA DINÁMICA
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#a1b2a8]">
                PA, FC, SpO₂, EtCO₂ e Índice de Shock reaccionan al reloj y a cada dosis o maniobra clínica.
              </p>
            </div>
            <div className="upms-vip-card p-6">
              <ClipboardCheck className="h-6 w-6 text-[#e2c275]" />
              <p className="font-editorial mt-4 text-lg font-bold tracking-[0.12em] text-white">
                DEBRIEFING INACSL
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#a1b2a8]">
                Auditoría segundo a segundo de acciones críticas, omisiones y Acta PDF con sello UPMS y escala 1–5.
              </p>
            </div>
            <div className="upms-vip-card p-6">
              <BookOpen className="h-6 w-6 text-[#1b5e38]" />
              <p className="font-editorial mt-4 text-lg font-bold tracking-[0.12em] text-white">
                FLASHCARDS FSRS
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#a1b2a8]">
                Cada error en Sala Roja o MARCH inyecta automáticamente tarjetas prioritarias de repaso espaciado.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE CLINICAL MODULES SHOWCASE */}
      <section id="modulos" className="mx-auto max-w-6xl px-4 py-28 sm:px-8">
        <div className="mb-10">
          <p className="font-mono-tech text-xs tracking-[0.22em] text-[#c5a059] uppercase">
            CAPÍTULO 02 · UN MÉTODO · SEIS EJES CLÍNICOS
          </p>
          <h2 className="font-display mt-2 text-[clamp(44px,6.5vw,92px)] leading-[0.9] text-white">
            PRIMEROS AUXILIOS Y SOPORTE VITAL
          </h2>
          <p className="font-mono-tech mt-3 text-xs tracking-[0.18em] text-[#e2c275] uppercase">
            AHA/ARC 2024 · ILCOR 2025 · ERC 2025 · ATLS 10ª ED. · PHTLS
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="upms-vip-card flex flex-col justify-between p-8 lg:col-span-6">
            <div>
              <span className="font-mono-tech text-xs font-bold tracking-[0.2em] text-[#c5a059]">
                EJE {activeMod.num} / 06
              </span>
              <h3 className="font-display mt-4 text-4xl text-white sm:text-5xl">
                {activeMod.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#a1b2a8]">{activeMod.sub}</p>

              <div className="mt-6 grid grid-cols-2 gap-2 border-t border-white/10 pt-5">
                {[
                  { tab: 'teoria', label: 'TEORÍA Y GUÍAS' },
                  { tab: 'casos', label: 'CASOS CLÍNICOS' },
                  { tab: 'flashcards', label: 'FLASHCARDS FSRS' },
                  { tab: 'evaluacion', label: 'EVALUACIÓN UPMS' },
                ].map((lnk) => (
                  <button
                    key={lnk.tab}
                    type="button"
                    onClick={() => onNavigate('med303', lnk.tab)}
                    className="flex items-center justify-between border border-white/15 bg-[#07170e]/70 px-3 py-2.5 font-editorial text-xs font-bold tracking-[0.14em] text-white hover:border-[#c5a059] hover:text-[#e2c275]"
                  >
                    <span>{lnk.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#c5a059]" />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('med303', activeMod.tab)}
                className="btn-editorial btn-editorial-gold"
              >
                Abrir Módulo Completo <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onLaunchScenario('sala-roja', SALA_ROJA_SCENARIOS[0].id)}
                className="btn-editorial btn-editorial-red"
              >
                Simular en Vivo
              </button>
            </div>
          </div>

          <div className="divide-y divide-white/10 border border-white/12 bg-[#0d2e1c]/45 lg:col-span-6">
            {CLINICAL_PILLARS.map((item, idx) => {
              const selected = idx === activeModuleIndex;
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => setActiveModuleIndex(idx)}
                  className={`flex w-full items-center justify-between px-5 py-4 text-left transition-all ${
                    selected
                      ? 'bg-[#c5a059]/18 pl-7 text-[#e2c275]'
                      : 'text-[#a1b2a8] hover:bg-white/5 hover:pl-6 hover:text-white'
                  }`}
                >
                  <div>
                    <span className="font-mono-tech mr-3 text-xs text-[#c5a059]">{item.num}</span>
                    <span className="font-editorial text-sm font-bold tracking-[0.18em]">
                      {item.title}
                    </span>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: INTERACTIVE SIMULATION SUITE (SALA ROJA & MARCH) */}
      <section
        id="simulacion"
        className="sala-roja-grid border-y border-[#ff2e3b]/25 bg-black/55 px-4 py-28 sm:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-tech text-xs tracking-[0.24em] text-[#ff5a64] uppercase">
                SALA ROJA · SUITE DE SIMULACIÓN CLÍNICA (0{activeSimIndex + 1} / 04)
              </p>
              <h2 className="font-display mt-2 text-[clamp(44px,7vw,96px)] leading-[0.9] text-white">
                DECISIONES <span className="text-stroke-red">CRÍTICAS</span>
              </h2>
            </div>
            <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#a1b2a8] uppercase">
              MONITOR CANVAS 60 FPS · WEB AUDIO · DEBRIEFING PDF
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="flex flex-col justify-between border border-[#ff2e3b]/40 bg-[#07170e]/95 p-8 lg:col-span-7">
              <div>
                <span className="inline-block border border-[#ff2e3b]/60 bg-[#ff2e3b]/15 px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.18em] text-[#ff5a64] uppercase">
                  {activeSim.badge}
                </span>
                <h3 className="font-display mt-5 text-4xl text-white sm:text-5xl">
                  {activeSim.title}
                </h3>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#a1b2a8]">
                  {activeSim.desc}
                </p>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onLaunchScenario(activeSim.mode, activeSim.scenarioId)}
                  className="btn-editorial btn-editorial-red"
                >
                  <ShieldAlert className="h-4 w-4" /> Iniciar Escenario Ahora
                </button>
                <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[#a1b2a8] uppercase">
                  SIMULACIÓN ACADÉMICA UPMS
                </span>
              </div>
            </div>

            <div className="divide-y divide-white/10 border border-white/12 bg-[#0d2e1c]/50 lg:col-span-5">
              {SIMULATOR_INDEX.map((sim, idx) => {
                const isSelected = idx === activeSimIndex;
                return (
                  <button
                    key={sim.scenarioId}
                    type="button"
                    onClick={() => setActiveSimIndex(idx)}
                    className={`flex w-full items-center justify-between px-5 py-5 text-left transition-all ${
                      isSelected
                        ? 'bg-[#ff2e3b]/15 pl-7 text-white'
                        : 'text-[#a1b2a8] hover:bg-white/5 hover:pl-6 hover:text-white'
                    }`}
                  >
                    <div>
                      <span className="font-mono-tech mr-3 text-xs text-[#ff5a64]">{sim.num}</span>
                      <span className="font-editorial text-sm font-bold tracking-[0.18em]">
                        {sim.title}
                      </span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: MEGA-LINKS PRACTICE & FOOTER */}
      <section
        id="comunidad"
        className="bg-[#0d2e1c]/40 px-4 py-24 sm:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <p className="font-mono-tech text-xs tracking-[0.24em] text-[#c5a059] uppercase">
            PRÁCTICA CLÍNICA · ACCESO DIRECTO
          </p>
          <div className="mt-6 flex flex-col items-start gap-2">
            {[
              { label: 'SALA ROJA EN VIVO', route: 'sala-roja' as AppRoute, red: true },
              { label: 'SIMULADOR MARCH / XABCDE', route: 'march' as AppRoute },
              { label: 'CASOS CLÍNICOS RAZONADOS', route: 'med303' as AppRoute, tab: 'casos' },
              { label: 'FLASHCARDS FSRS', route: 'med303' as AppRoute, tab: 'flashcards' },
              { label: 'ACTAS DE DEBRIEFING INACSL', route: 'debriefing' as AppRoute },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.route, item.tab)}
                className={`font-display text-left text-[clamp(32px,5.2vw,76px)] leading-[1.02] transition-all hover:translate-x-3 ${
                  item.red ? 'text-[#ff2e3b] hover:text-[#ff5a64]' : 'text-white hover:text-[#e2c275]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8 font-mono-tech text-[11px] tracking-[0.14em] text-[#a1b2a8] uppercase">
            <span>UNIVERSIDAD PRIVADA MARÍA SERRANA • FILIAL CIUDAD DEL ESTE</span>
            <span>© 2026–2027 · FACULTAD DE CIENCIAS DE LA SALUD · CARRERA DE MEDICINA</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
