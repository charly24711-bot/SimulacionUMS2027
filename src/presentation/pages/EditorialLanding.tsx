import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import Lenis from 'lenis';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  ClipboardCheck,
  HeartPulse,
  ShieldAlert,
} from 'lucide-react';
import type { AppRoute } from '../components/GlobalHeader';
import { SALA_ROJA_SCENARIOS } from '../../data/scenarios/salaRojaScenarios';
import { CardiacScene3D } from '../components/CardiacScene3D';
import { HeroEcgStrip } from '../components/HeroEcgStrip';
import { ClinicalAmbientStage } from '../components/ClinicalAmbientStage';
import { BioWaveMesh3D } from '../components/BioWaveMesh3D';
import {
  useScrollProgress,
  useScrollReveals,
  useStickyProgress,
} from '../hooks/useScrollMotion';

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
  { id: 'inicio', label: 'INICIO', num: '01' },
  { id: 'manifiesto', label: 'MÉTODO', num: '02' },
  { id: 'modulos', label: 'MÓDULOS', num: '03' },
  { id: 'simulacion', label: 'SALA ROJA', num: '04' },
  { id: 'comunidad', label: 'PRÁCTICA', num: '05' },
];

const MARQUEE_ITEMS = [
  'AHA / ARC 2024',
  'ILCOR 2025',
  'ERC 2025',
  'ATLS 10ª ED.',
  'PHTLS TRAUMA',
  'ESTÁNDAR INACSL / PEARLS',
  'FISIOLOGÍA EN TIEMPO REAL',
  'UPMS MEDICINA · CIUDAD DEL ESTE',
];

function delayStyle(ms: number): CSSProperties {
  return { '--delay': `${ms}ms` } as CSSProperties;
}

function handleCardSpotlight(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const rx = ((y / rect.height) - 0.5) * -7;
  const ry = ((x / rect.width) - 0.5) * 7;
  e.currentTarget.style.setProperty('--mx', `${x}px`);
  e.currentTarget.style.setProperty('--my', `${y}px`);
  e.currentTarget.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
}

function resetCardTilt(e: MouseEvent<HTMLElement>) {
  e.currentTarget.style.transform = '';
}

export function EditorialLanding({ onNavigate, onLaunchScenario }: EditorialLandingProps) {
  const [activeSimIndex, setActiveSimIndex] = useState(0);
  const [simPaused, setSimPaused] = useState(false);
  const [activeModuleIndex, setActiveModuleIndex] = useState(2);

  const mainRef = useRef<HTMLElement>(null);
  const heroTrackRef = useRef<HTMLElement>(null);
  const manifestoTrackRef = useRef<HTMLElement>(null);

  const { activeSection } = useScrollProgress(SECTIONS.map((s) => s.id));
  const heroProgress = useStickyProgress(heroTrackRef);
  const manifestoProgress = useStickyProgress(manifestoTrackRef);
  useScrollReveals(mainRef);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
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
    if (simPaused) return;
    const timer = window.setInterval(() => {
      setActiveSimIndex((prev) => (prev + 1) % SIMULATOR_INDEX.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [simPaused, activeSimIndex]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const activeSim = SIMULATOR_INDEX[activeSimIndex];
  const activeMod = CLINICAL_PILLARS[activeModuleIndex];
  const activeSectionMeta = SECTIONS.find((s) => s.id === activeSection) ?? SECTIONS[0];

  const heroScale = 1 - heroProgress * 0.06;
  const heroOpacity = Math.max(0.22, 1 - heroProgress * 0.82);
  const manifestoHeadingScale = 0.95 + Math.min(1, manifestoProgress * 1.8) * 0.05;

  return (
    <main ref={mainRef} className="relative bg-[#040e09] pb-20 text-white">
      {/* Right-Edge Floating Section Rail */}
      <nav
        aria-label="Secciones de la portada"
        className="no-print fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 rounded-2xl border border-[#c5a059]/20 bg-[#07170e]/65 px-3 py-4 backdrop-blur-md xl:flex"
      >
        <span className="mb-1 font-mono-tech text-[10px] tracking-[0.22em] text-[#c5a059]">
          {activeSectionMeta.num}/05
        </span>
        {SECTIONS.map((s) => {
          const isCurrent = activeSection === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToSection(s.id)}
              className={`group flex cursor-pointer items-center gap-2 font-mono-tech text-[10px] tracking-[0.16em] transition-all duration-300 ${
                isCurrent ? 'text-[#e2c275]' : 'text-[#a1b2a8]/65 hover:text-[#e2c275]'
              }`}
            >
              <span className={isCurrent ? 'font-semibold' : ''}>{s.label}</span>
              <span
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  isCurrent
                    ? 'w-6 bg-[#e2c275] shadow-[0_0_10px_rgba(226,194,117,0.75)]'
                    : 'w-2 bg-white/30 group-hover:w-4 group-hover:bg-[#c5a059]'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* SECTION 1: OPTION C — FUTURISTIC 3D MEDICAL COMMAND CENTER HERO */}
      <section
        id="inicio"
        ref={heroTrackRef}
        className="relative min-h-[122vh] bg-[radial-gradient(ellipse_at_72%_46%,rgba(122,12,24,0.22)_0%,rgba(7,23,14,0.92)_46%,#040e09_100%)]"
      >
        <div className="sticky top-0 flex min-h-screen flex-col justify-between overflow-hidden px-4 pt-24 pb-8 sm:px-8">
          {/* Subtle Crimson Bottom-Left Ambient Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(255,46,59,0.22)_0%,transparent_70%)] blur-3xl"
          />

          {/* Main Split Hero Content */}
          <div
            className="relative z-10 mx-auto my-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-12 will-change-transform"
            style={{
              transform: `scale(${heroScale})`,
              opacity: heroOpacity,
            }}
          >
            {/* Left Column: Option C Typography, Telemetry Pills & Glass CTAs */}
            <div className="text-left lg:col-span-6">
              <p
                className="hero-fade-in font-mono-tech text-xs tracking-[0.22em] text-[#c5a059] uppercase"
                style={delayStyle(60)}
              >
                SIMULADOR MÉDICO DE ALTA FIDELIDAD // UCI-01
              </p>

              <h1 className="font-display mt-3 leading-[0.9] tracking-[0.01em] text-white">
                <span className="hero-mask-line">
                  <span
                    className="text-[clamp(56px,8.2vw,108px)] drop-shadow-[0_0_24px_rgba(255,255,255,0.16)]"
                    style={delayStyle(160)}
                  >
                    SIMULACIÓN CLÍNICA
                  </span>
                </span>
              </h1>

              <p
                className="hero-fade-in mt-5 max-w-lg text-base leading-relaxed text-[#d4e0d8] sm:text-lg"
                style={delayStyle(320)}
              >
                Entrenamiento clínico inmersivo con telemetría en tiempo real para la Carrera de Medicina · <span className="text-[#e2c275]">UPMS Filial Ciudad del Este</span>.
              </p>

              {/* Biometric Telemetry Glass Pills (Option C) */}
              <div
                className="hero-fade-in mt-7 flex flex-wrap items-center gap-3"
                style={delayStyle(440)}
              >
                <div className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 font-mono-tech text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md">
                  72 BPM
                </div>
                <div className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 font-mono-tech text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md">
                  SpO2 99%
                </div>
                <div className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 font-mono-tech text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md">
                  120/80 mmHg
                </div>
              </div>

              {/* Primary Glowing Crimson-Gold CTA + Secondary Dark Glass CTA */}
              <div
                className="hero-fade-in mt-8 flex flex-wrap items-center gap-4"
                style={delayStyle(560)}
              >
                <button
                  type="button"
                  onClick={() => onNavigate('sala-roja')}
                  className="btn-editorial btn-editorial-red !px-7 !py-3.5 !text-sm"
                >
                  <Activity className="h-4 w-4" /> INICIAR SIMULACIÓN
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('med303', 'casos')}
                  className="btn-editorial !px-7 !py-3.5 !text-sm"
                >
                  <BookOpen className="h-4 w-4" /> EXPLORAR CASOS
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('march')}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-mono-tech text-xs tracking-[0.16em] text-[#a1b2a8] uppercase transition-colors hover:text-[#e2c275]"
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-[#c5a059]" /> MARCH
                </button>
              </div>
            </div>

            {/* Right Column: Photorealistic 3D Hologram Heart + WebGL Tilted HUD Rings */}
            <div className="lg:col-span-6">
              <CardiacScene3D scrollProgress={heroProgress} />
            </div>
          </div>

          {/* Bottom Full-Width Live 60fps ECG Lead II Monitor Strip */}
          <div
            className="hero-fade-in relative z-10 mx-auto mt-4 w-full max-w-6xl"
            style={delayStyle(700)}
          >
            <HeroEcgStrip />
          </div>
        </div>
      </section>

      {/* KINETIC CLINICAL STANDARDS MARQUEE */}
      <div className="editorial-marquee border-y border-[#c5a059]/25 bg-[#0d2e1c]/85 py-3.5 backdrop-blur-md">
        <div className="editorial-marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
              {MARQUEE_ITEMS.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="inline-flex items-center gap-8 font-editorial text-xs font-semibold tracking-[0.2em] text-[#e2c275]"
                >
                  <span>{item}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#ff2e3b]" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: STICKY SCROLL-TELLING ("CADA SEGUNDO CUENTA") */}
      <section
        id="manifiesto"
        ref={manifestoTrackRef}
        className="relative overflow-hidden border-b border-white/10 bg-[#05100a] lg:min-h-[145vh]"
      >
        <div className="relative flex min-h-screen items-center overflow-hidden px-4 py-24 sm:px-8 lg:sticky lg:top-0">
          <ClinicalAmbientStage
            variant="crimson"
            showCross
            showEcg
            watermarkText="CADA SEGUNDO"
            scrollProgress={manifestoProgress}
          />
          <div className="relative z-10 mx-auto w-full max-w-6xl space-y-12">
            <div
              className="max-w-3xl will-change-transform transition-transform duration-150 ease-out"
              style={{ transform: `scale(${manifestoHeadingScale})`, transformOrigin: 'left center' }}
            >
              <span
                data-reveal
                className="inline-block rounded-full border border-[#c5a059]/35 bg-[#0d2e1c] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.2em] text-[#e2c275] uppercase"
              >
                01 · Seguridad del Paciente
              </span>
              <h2
                data-reveal
                style={delayStyle(100)}
                className="font-display mt-4 text-[clamp(36px,6vw,78px)] leading-[0.98] text-white"
              >
                Cada segundo <span className="text-[#e2c275]">cuenta</span>
              </h2>
              <p
                data-reveal
                style={delayStyle(180)}
                className="mt-4 max-w-2xl text-sm leading-relaxed text-[#a1b2a8] sm:text-base"
              >
                Motor fisiológico dinámico en tiempo real, trazado ECG y pletismografía en vivo, decisiones críticas bajo reloj y debriefing estructurado PEARLS con Acta PDF institucional UPMS.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {[
                {
                  icon: <HeartPulse className="h-6 w-6 text-[#ff2e3b]" />,
                  num: '01',
                  title: 'Fisiología Dinámica',
                  desc: 'PA, FC, SpO₂, EtCO₂ e Índice de Shock reaccionan al reloj y a cada dosis o maniobra clínica.',
                  threshold: 0.08,
                },
                {
                  icon: <ClipboardCheck className="h-6 w-6 text-[#e2c275]" />,
                  num: '02',
                  title: 'Debriefing INACSL',
                  desc: 'Auditoría segundo a segundo de acciones críticas, omisiones y Acta PDF con sello UPMS y escala 1–5.',
                  threshold: 0.28,
                },
                {
                  icon: <BookOpen className="h-6 w-6 text-[#4ade80]" />,
                  num: '03',
                  title: 'Flashcards FSRS',
                  desc: 'Cada error en Sala Roja o MARCH inyecta automáticamente tarjetas prioritarias de repaso espaciado.',
                  threshold: 0.48,
                },
              ].map((card) => {
                const activeByScroll = manifestoProgress >= card.threshold;
                return (
                  <div
                    key={card.num}
                    onMouseMove={handleCardSpotlight}
                    onMouseLeave={resetCardTilt}
                    className={`upms-vip-card group p-7 ${
                      activeByScroll ? 'border-[#c5a059]/65' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#07170e]/80 transition-transform duration-500 group-hover:scale-110">
                        {card.icon}
                      </div>
                      <span className="font-mono-tech text-xs tracking-[0.2em] text-[#c5a059]/75">
                        {card.num}
                      </span>
                    </div>
                    <h3 className="font-heading mt-5 text-xl font-bold text-white transition-colors group-hover:text-[#e2c275]">
                      {card.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#a1b2a8]">
                      {card.desc}
                    </p>
                    <div className="mt-6 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#c5a059] to-[#e2c275] transition-all duration-700"
                        style={{ width: activeByScroll ? '100%' : '20%' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE CLINICAL MODULES (MODERN CARD-GRID + 3D BIO-WAVE MESH) */}
      <section id="modulos" className="relative overflow-hidden bg-[#05100a] px-4 py-28 sm:px-8">
        <BioWaveMesh3D accentIndex={activeModuleIndex} />
        <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span
              data-reveal
              className="inline-block rounded-full border border-[#c5a059]/35 bg-[#0d2e1c] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.2em] text-[#e2c275] uppercase"
            >
              02 · Seis Ejes Clínicos · MED303
            </span>
            <h2
              data-reveal
              style={delayStyle(90)}
              className="font-display mt-4 text-[clamp(34px,5.2vw,68px)] leading-[0.98] text-white"
            >
              Primeros Auxilios y Soporte Vital
            </h2>
          </div>
          <p
            data-reveal
            style={delayStyle(160)}
            className="font-mono-tech text-[11px] tracking-[0.16em] text-[#c5a059] uppercase"
          >
            AHA/ARC 2024 · ILCOR 2025 · ERC 2025 · ATLS 10ª ED.
          </p>
        </div>

        {/* Editorial Index Header with Live Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between font-mono-tech text-xs tracking-[0.2em] text-[#a1b2a8] uppercase">
            <span>ÍNDICE</span>
            <span className="text-[#e2c275]">0{activeModuleIndex + 1} / 06</span>
          </div>
          <div className="mt-2 h-[2px] w-full bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-[#ff2e3b] to-[#e2c275] transition-all duration-500"
              style={{ width: `${((activeModuleIndex + 1) / CLINICAL_PILLARS.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Interactive 6-axis selector grid */}
        <div
          data-reveal
          className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {CLINICAL_PILLARS.map((item, idx) => {
            const selected = idx === activeModuleIndex;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => setActiveModuleIndex(idx)}
                className={`group flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-4 text-left transition-all duration-300 ${
                  selected
                    ? 'border-[#e2c275] bg-gradient-to-r from-[#c5a059]/22 to-[#0d2e1c]/90 text-[#e2c275] shadow-[0_8px_24px_rgba(197,160,89,0.16)]'
                    : 'border-white/10 bg-[#0d2e1c]/45 text-[#a1b2a8] hover:-translate-y-0.5 hover:border-[#c5a059]/45 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  {selected && (
                    <span className="h-[2px] w-3 shrink-0 bg-[#ff2e3b]" aria-hidden="true" />
                  )}
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono-tech text-xs font-bold ${
                      selected
                        ? 'bg-[#c5a059] text-[#07170e]'
                        : 'bg-white/5 text-[#c5a059]'
                    }`}
                  >
                    {item.num}
                  </span>
                  <span className="font-heading text-xs font-bold tracking-[0.06em] uppercase">
                    {item.title}
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            );
          })}
        </div>

        {/* Active Module Glassmorphic Stage */}
        <div
          data-reveal="scale"
          onMouseMove={handleCardSpotlight}
          onMouseLeave={resetCardTilt}
          className="upms-vip-card grid gap-8 p-8 lg:grid-cols-12 lg:items-center"
        >
          <div key={activeMod.num} className="animate-panel-enter lg:col-span-7">
            <span className="font-mono-tech text-xs font-bold tracking-[0.2em] text-[#c5a059]">
              EJE {activeMod.num} / 06 · CÁTEDRA MED303
            </span>
            <h3 className="font-display mt-3 text-3xl text-white sm:text-4xl">
              {activeMod.title}
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#b7c7be] sm:text-base">
              {activeMod.sub}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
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

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            {[
              { tab: 'teoria', label: 'Teoría y Guías' },
              { tab: 'casos', label: 'Casos Clínicos' },
              { tab: 'flashcards', label: 'Flashcards FSRS' },
              { tab: 'evaluacion', label: 'Evaluación UPMS' },
            ].map((lnk) => (
              <button
                key={lnk.tab}
                type="button"
                onClick={() => onNavigate('med303', lnk.tab)}
                className="group flex cursor-pointer items-center justify-between rounded-xl border border-white/12 bg-[#07170e]/75 px-4 py-3.5 font-heading text-xs font-semibold tracking-[0.06em] text-white uppercase transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c5a059] hover:text-[#e2c275]"
              >
                <span>{lnk.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#c5a059] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            ))}
          </div>
        </div>
        </div>
      </section>

      {/* SECTION 4: BIO-TELEMETRY SIMULATION SUITE (SALA ROJA & MARCH) */}
      <section
        id="simulacion"
        className="sala-roja-grid relative overflow-hidden border-y border-[#ff2e3b]/25 bg-black/55 px-4 py-28 sm:px-8"
      >
        <div
          aria-hidden="true"
          className="animate-aura-breathe pointer-events-none absolute -top-24 right-1/4 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,46,59,0.18)_0%,transparent_70%)] blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span
                data-reveal
                className="inline-flex items-center gap-2 rounded-full border border-[#ff2e3b]/45 bg-[#ff2e3b]/15 px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.2em] text-[#ff5a64] uppercase"
              >
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ff2e3b]" />
                Sala Roja · Suite de Simulación (0{activeSimIndex + 1} / 04)
              </span>
              <h2
                data-reveal
                style={delayStyle(90)}
                className="font-display mt-4 text-[clamp(34px,5.5vw,72px)] leading-[0.98] text-white"
              >
                Decisiones <span className="text-[#ff2e3b]">Críticas</span>
              </h2>
            </div>
            <p
              data-reveal
              style={delayStyle(160)}
              className="font-mono-tech text-[11px] tracking-[0.16em] text-[#a1b2a8] uppercase"
            >
              MONITOR CANVAS 60 FPS · WEB AUDIO · DEBRIEFING PDF
            </p>
          </div>

          <div
            className="grid gap-6 lg:grid-cols-12"
            onMouseEnter={() => setSimPaused(true)}
            onMouseLeave={() => setSimPaused(false)}
          >
            <div
              data-reveal="scale"
              className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#ff2e3b]/40 bg-[#07170e]/95 p-8 shadow-[0_20px_50px_rgba(0,0,0,0.65)] lg:col-span-7"
            >
              <div key={activeSim.scenarioId} className="animate-panel-enter">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#ff2e3b]/60 bg-[#ff2e3b]/15 px-3 py-1 font-mono-tech text-[10px] tracking-[0.16em] text-[#ff5a64] uppercase">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ff2e3b]" />
                  {activeSim.badge}
                </span>
                <h3 className="font-display mt-5 text-3xl text-white sm:text-4xl">
                  {activeSim.title}
                </h3>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#b7c7be] sm:text-base">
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
                  {simPaused ? 'ROTACIÓN EN PAUSA' : 'SIMULACIÓN ACADÉMICA UPMS'}
                </span>
              </div>
            </div>

            <div
              data-reveal="right"
              style={delayStyle(120)}
              className="flex flex-col gap-3 lg:col-span-5"
            >
              {SIMULATOR_INDEX.map((sim, idx) => {
                const isSelected = idx === activeSimIndex;
                return (
                  <button
                    key={sim.scenarioId}
                    type="button"
                    onClick={() => setActiveSimIndex(idx)}
                    className={`group relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-xl border px-5 py-4 text-left transition-all duration-300 ${
                      isSelected
                        ? 'border-[#ff2e3b]/70 bg-[#ff2e3b]/15 text-white shadow-[0_8px_24px_rgba(255,46,59,0.16)]'
                        : 'border-white/10 bg-[#0d2e1c]/50 text-[#a1b2a8] hover:border-white/25 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-tech text-xs text-[#ff5a64]">{sim.num}</span>
                      <span className="font-heading text-xs font-bold tracking-[0.08em] uppercase">
                        {sim.title}
                      </span>
                    </div>
                    <ArrowUpRight
                      className={`h-4 w-4 shrink-0 transition-transform duration-300 ${
                        isSelected
                          ? 'translate-x-0.5 -translate-y-0.5 text-[#ff5a64]'
                          : 'group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                      }`}
                    />
                    {isSelected && (
                      <span
                        key={`progress-${sim.scenarioId}`}
                        aria-hidden="true"
                        className={`sim-progress-bar absolute right-0 bottom-0 left-0 h-[2.5px] bg-gradient-to-r from-[#ff2e3b] to-[#ff5a64] ${
                          simPaused ? 'sim-progress-paused' : ''
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: CLINICAL ACCESS HUB & FOOTER */}
      <section
        id="comunidad"
        className="relative overflow-hidden bg-[#05100a] px-4 py-24 sm:px-8"
      >
        <ClinicalAmbientStage variant="emerald" showEcg watermarkText="UPMS" />
        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="mb-8">
            <span
              data-reveal
              className="inline-block rounded-full border border-[#c5a059]/35 bg-[#0d2e1c] px-3.5 py-1 font-mono-tech text-[11px] tracking-[0.2em] text-[#e2c275] uppercase"
            >
              03 · Acceso Directo
            </span>
            <h2
              data-reveal
              style={delayStyle(80)}
              className="font-display mt-3 text-[clamp(30px,4.6vw,56px)] leading-[1] text-white"
            >
              Práctica Clínica UPMS
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                num: '01',
                label: 'Sala Roja en Vivo',
                desc: 'Monitor multiparamétrico y emergencias bajo reloj.',
                route: 'sala-roja' as AppRoute,
                red: true,
              },
              {
                num: '02',
                label: 'Simulador MARCH / XABCDE',
                desc: 'Secuencia táctica de trauma y hemorragia masiva.',
                route: 'march' as AppRoute,
              },
              {
                num: '03',
                label: 'Casos Clínicos Razonados',
                desc: 'Resolución guiada de escenarios de guardia.',
                route: 'med303' as AppRoute,
                tab: 'casos',
              },
              {
                num: '04',
                label: 'Flashcards FSRS',
                desc: 'Repaso espaciado conectado a tus errores reales.',
                route: 'med303' as AppRoute,
                tab: 'flashcards',
              },
              {
                num: '05',
                label: 'Actas INACSL / PEARLS',
                desc: 'Historial de debriefing y exportación PDF oficial.',
                route: 'debriefing' as AppRoute,
              },
              {
                num: '06',
                label: 'Modo Guardia Multi-Paciente',
                desc: 'Triaje START simultáneo bajo reloj con deterioro en vivo.',
                route: 'guardia' as AppRoute,
              },
              {
                num: '07',
                label: 'Tablero Docente ANEAES',
                desc: 'Mapa de brechas de cohorte y alertas < 60% en tiempo real.',
                route: 'docente' as AppRoute,
              },
              {
                num: '08',
                label: 'Foro de Discusión MED303',
                desc: 'Dudas clínicas, reflexiones y respuestas de cátedra.',
                route: 'foro' as AppRoute,
              },
            ].map((item, idx) => (
              <button
                key={item.label}
                type="button"
                data-reveal
                style={delayStyle(idx * 75)}
                onMouseMove={handleCardSpotlight}
                onMouseLeave={resetCardTilt}
                onClick={() => onNavigate(item.route, item.tab)}
                className={`upms-vip-card group flex cursor-pointer flex-col justify-between p-6 text-left ${
                  item.red ? 'border-[#ff2e3b]/45 hover:border-[#ff5a64]' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono-tech text-xs font-bold tracking-[0.18em] ${
                      item.red ? 'text-[#ff5a64]' : 'text-[#c5a059]'
                    }`}
                  >
                    {item.num}
                  </span>
                  <ArrowUpRight
                    className={`h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 ${
                      item.red ? 'text-[#ff5a64]' : 'text-[#e2c275]'
                    }`}
                  />
                </div>
                <div className="mt-6">
                  <p
                    className={`font-display text-xl sm:text-2xl ${
                      item.red ? 'text-[#ff5a64]' : 'text-white group-hover:text-[#e2c275]'
                    }`}
                  >
                    {item.label}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#a1b2a8]">{item.desc}</p>
                </div>
              </button>
            ))}
          </div>

          <footer
            data-reveal
            className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8 font-mono-tech text-[11px] tracking-[0.14em] text-[#a1b2a8] uppercase"
          >
            <span>UNIVERSIDAD PRIVADA MARÍA SERRANA • FILIAL CIUDAD DEL ESTE</span>
            <span>© 2026–2027 · FACULTAD DE CIENCIAS DE LA SALUD · CARRERA DE MEDICINA</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
