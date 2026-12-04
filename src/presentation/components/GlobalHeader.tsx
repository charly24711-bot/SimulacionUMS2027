import { useEffect, useState } from 'react';
import { Activity, BookOpen, Compass, FileText, Menu, Play, ShieldAlert, Sparkles, UserCheck, X } from 'lucide-react';
import type { StudentProfile } from '../../application/storage';

export type AppRoute =
  | 'landing'
  | 'med303'
  | 'sala-roja'
  | 'march'
  | 'guardia'
  | 'foro'
  | 'debriefing'
  | 'docente';

interface GlobalHeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, subTab?: string) => void;
  onOpenAssistant: () => void;
  onReplayIntro: () => void;
  studentProfile: StudentProfile;
  onOpenStudentModal: () => void;
  priorityCardCount: number;
  reportsCount: number;
}

export function GlobalHeader({
  currentRoute,
  onNavigate,
  onOpenAssistant,
  onReplayIntro,
  studentProfile,
  onOpenStudentModal,
  priorityCardCount,
  reportsCount,
}: GlobalHeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY || window.pageYOffset || 0;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        setScrollProgress(Math.min(1, Math.max(0, y / max)));
        setScrolled(y > 24);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [currentRoute]);

  const navItems: { id: AppRoute; label: string; accent?: 'red' | 'gold' }[] = [
    { id: 'landing', label: 'Inicio' },
    { id: 'med303', label: 'Módulos', accent: 'gold' },
    { id: 'march', label: 'MARCH' },
    { id: 'guardia', label: 'Guardia' },
    { id: 'foro', label: 'Foro' },
    { id: 'sala-roja', label: 'Sala Roja', accent: 'red' },
    { id: 'debriefing', label: `Actas (${reportsCount})` },
    { id: 'docente', label: 'Docente', accent: 'gold' },
  ];

  const handleGo = (route: AppRoute, subTab?: string) => {
    setDrawerOpen(false);
    onNavigate(route, subTab);
  };

  return (
    <>
      <header
        className={`no-print fixed top-0 left-0 right-0 z-50 border-b transition-all duration-500 ${
          scrolled
            ? 'border-[#c5a059]/30 bg-[#07170e]/95 shadow-[0_10px_34px_rgba(0,0,0,0.55)] backdrop-blur-xl'
            : 'border-white/10 bg-[#07170e]/75 backdrop-blur-md'
        }`}
      >
        <div
          className="mx-auto flex max-w-[1440px] items-center justify-between px-4 transition-all duration-500 sm:px-8"
          style={{ height: scrolled ? '64px' : '74px' }}
        >
          <button
            type="button"
            onClick={() => handleGo('landing')}
            className="flex shrink-0 items-center gap-2.5 text-left transition-opacity hover:opacity-90"
          >
            <img
              src="/assets/images/escudo_upms.png"
              alt="Escudo Universidad Privada María Serrana"
              className="h-10 w-10 shrink-0 object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] xl:h-11 xl:w-11"
            />
            <div className="whitespace-nowrap">
              <p className="font-editorial text-xs font-bold tracking-[0.14em] text-white xl:text-sm xl:tracking-[0.18em]">
                UPMS <span className="text-[#c5a059]">·</span> SIMULACIÓN CLÍNICA
              </p>
              <p className="hidden font-mono-tech text-[9.5px] tracking-[0.14em] text-[#a1b2a8] uppercase xl:block">
                Carrera de Medicina · Filial Ciudad del Este
              </p>
            </div>
          </button>

          <nav className="hidden items-center gap-3.5 lg:flex xl:gap-5" aria-label="Navegación principal">
            {navItems.map((item) => {
              const active = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleGo(item.id)}
                  className={`font-editorial relative cursor-pointer whitespace-nowrap text-[11px] font-bold tracking-[0.12em] transition-colors xl:text-[12.5px] xl:tracking-[0.16em] ${
                    item.accent === 'red'
                      ? active
                        ? 'text-[#ff2e3b]'
                        : 'text-[#ff5a64] hover:text-[#ff2e3b]'
                      : active
                        ? 'text-[#e2c275]'
                        : 'text-white/80 hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className={`absolute -bottom-2 left-0 right-0 h-[2px] ${
                        item.accent === 'red' ? 'bg-[#ff2e3b]' : 'bg-[#c5a059]'
                      }`}
                    />
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={onReplayIntro}
              title="Reproducir apertura institucional con sonido"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap border border-white/20 bg-black/40 px-2 py-1.5 font-mono-tech text-[10px] tracking-wider text-[#a1b2a8] uppercase transition-colors hover:border-[#c5a059] hover:text-[#e2c275]"
            >
              <Play className="h-3 w-3 shrink-0" />
              <span>Intro</span>
            </button>

            <button
              type="button"
              onClick={onOpenStudentModal}
              title="Cambiar perfil del estudiante y voz del médico tratante"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border border-[#c5a059]/45 bg-[#0d2e1c] px-2 py-1.5 font-mono-tech text-[10px] tracking-wider text-[#e2c275] uppercase transition-colors hover:border-[#e2c275] hover:bg-[#123d25]"
            >
              <UserCheck className="h-3.5 w-3.5 shrink-0" />
              <span>{studentProfile.sex === 'F' ? 'Alumna · F' : 'Alumno · M'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenAssistant}
              className="btn-editorial-gold btn-editorial shrink-0 whitespace-nowrap !py-1.5 !px-3 !text-[10.5px]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Tutor IA
              {priorityCardCount > 0 && (
                <span className="ml-1 inline-flex h-4 min-w-4 items-center justify-center bg-[#ff2e3b] px-1 font-mono-tech text-[10px] text-white">
                  {priorityCardCount}
                </span>
              )}
            </button>
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => handleGo('sala-roja')}
              className="btn-editorial btn-editorial-red !py-2 !px-3 !text-[11px]"
            >
              <Activity className="h-3.5 w-3.5" />
              Sala Roja
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-label="Abrir menú"
              className="flex h-10 w-10 items-center justify-center border border-white/25 bg-[#0d2e1c] text-white"
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {/* Smooth Editorial Scroll Progress Bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-white/5"
        >
          <div
            className="h-full origin-left bg-gradient-to-r from-[#c5a059] via-[#e2c275] to-[#ff2e3b] transition-transform duration-100 ease-out"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      </header>

      {/* Fullscreen Editorial Drawer */}
      {drawerOpen && (
        <div className="no-print animate-drawer-fade fixed inset-0 z-40 flex flex-col justify-between bg-[#07170e]/98 px-6 pt-24 pb-16 backdrop-blur-xl lg:hidden">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => handleGo('landing')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 font-display text-3xl text-white"
            >
              <Compass className="h-6 w-6 text-[#c5a059]" /> Inicio
            </button>
            <button
              type="button"
              onClick={() => handleGo('med303')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 font-display text-3xl text-[#e2c275]"
            >
              <BookOpen className="h-6 w-6 text-[#c5a059]" /> Módulos Clínicos
            </button>
            <button
              type="button"
              onClick={() => handleGo('sala-roja')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 font-display text-3xl text-[#ff2e3b]"
            >
              <Activity className="h-6 w-6 text-[#ff2e3b]" /> Sala Roja en Vivo
            </button>
            <button
              type="button"
              onClick={() => handleGo('march')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 font-display text-3xl text-white"
            >
              <ShieldAlert className="h-6 w-6 text-[#ff5a64]" /> Simulador MARCH
            </button>
            <button
              type="button"
              onClick={() => handleGo('guardia')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 font-display text-3xl text-white"
            >
              <ShieldAlert className="h-6 w-6 text-[#ff5a64]" /> Modo Guardia (Triaje)
            </button>
            <button
              type="button"
              onClick={() => handleGo('foro')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 font-display text-3xl text-white"
            >
              <BookOpen className="h-6 w-6 text-[#c5a059]" /> Foro de Discusión
            </button>
            <button
              type="button"
              onClick={() => handleGo('debriefing')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 font-display text-3xl text-white"
            >
              <FileText className="h-6 w-6 text-[#c5a059]" /> Actas INACSL ({reportsCount})
            </button>
            <button
              type="button"
              onClick={() => handleGo('docente')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 font-display text-3xl text-[#e2c275]"
            >
              <BookOpen className="h-6 w-6 text-[#c5a059]" /> Tablero Docente
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onOpenAssistant();
            }}
            className="btn-editorial btn-editorial-gold w-full"
          >
            <Sparkles className="h-4 w-4" /> Abrir Tutor Clínico UPMS
          </button>
        </div>
      )}

      {/* Persistent Academic Disclaimer Ticker Bar */}
      <div className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-[#c5a059]/25 bg-[#07170e]/95 px-4 py-1.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] tracking-[0.12em] uppercase">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#ff2e3b] px-1.5 py-0.5 font-bold text-white">EDUCATIVO</span>
            <span className="text-[#a1b2a8]">
              SIMULACIÓN ACADÉMICA · NO UTILIZAR PARA DECISIONES CLÍNICAS REALES
            </span>
          </div>
          <div className="hidden items-center gap-3 sm:flex">
            <span className="text-[#c5a059]">
              UNIVERSIDAD PRIVADA MARÍA SERRANA • FILIAL CIUDAD DEL ESTE
            </span>
            <span className="border border-[#c5a059]/45 bg-[#0d2e1c] px-1.5 py-0.5 text-[9px] font-bold text-[#e2c275]">
              v1.4.0
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
