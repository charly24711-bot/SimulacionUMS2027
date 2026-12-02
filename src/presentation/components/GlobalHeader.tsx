import { useState } from 'react';
import { Activity, BookOpen, Compass, FileText, Menu, ShieldAlert, Sparkles, X } from 'lucide-react';

export type AppRoute =
  | 'landing'
  | 'malla'
  | 'med303'
  | 'sala-roja'
  | 'march'
  | 'debriefing';

interface GlobalHeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, subTab?: string) => void;
  onOpenAssistant: () => void;
  priorityCardCount: number;
  reportsCount: number;
}

export function GlobalHeader({
  currentRoute,
  onNavigate,
  onOpenAssistant,
  priorityCardCount,
  reportsCount,
}: GlobalHeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems: { id: AppRoute; label: string; accent?: 'red' | 'gold' }[] = [
    { id: 'landing', label: 'Inicio' },
    { id: 'malla', label: 'Malla 2026', accent: 'gold' },
    { id: 'med303', label: 'MED303' },
    { id: 'march', label: 'MARCH' },
    { id: 'sala-roja', label: 'Sala Roja', accent: 'red' },
    { id: 'debriefing', label: `Actas (${reportsCount})` },
  ];

  const handleGo = (route: AppRoute, subTab?: string) => {
    setDrawerOpen(false);
    onNavigate(route, subTab);
  };

  return (
    <>
      <header className="no-print fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-[#07170e]/90 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between px-4 sm:px-8">
          <button
            type="button"
            onClick={() => handleGo('landing')}
            className="flex items-center gap-3 text-left transition-opacity hover:opacity-90"
          >
            <img
              src="/assets/images/escudo_upms.png"
              alt="Escudo Universidad Privada María Serrana"
              className="h-10 w-10 rounded-full border border-[#c5a059]/60 bg-[#0d2e1c] object-contain p-0.5"
            />
            <div>
              <p className="font-editorial text-sm font-bold tracking-[0.18em] text-white">
                UPMS <span className="text-[#c5a059]">·</span> SIMULACIÓN CLÍNICA
              </p>
              <p className="font-mono-tech text-[10px] tracking-[0.16em] text-[#a1b2a8] uppercase">
                Medicina · Filial Ciudad del Este
              </p>
            </div>
          </button>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Navegación principal">
            {navItems.map((item) => {
              const active = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleGo(item.id)}
                  className={`font-editorial relative cursor-pointer text-[13px] font-bold tracking-[0.18em] transition-colors ${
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
              onClick={onOpenAssistant}
              className="btn-editorial-gold btn-editorial !py-2 !px-3.5 !text-[11px]"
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
      </header>

      {/* Fullscreen Editorial Drawer */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-40 flex flex-col justify-between bg-[#07170e]/98 px-6 pt-24 pb-16 backdrop-blur-xl lg:hidden">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => handleGo('landing')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 font-display text-3xl text-white"
            >
              <Compass className="h-6 w-6 text-[#c5a059]" /> Portada
            </button>
            <button
              type="button"
              onClick={() => handleGo('malla')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 font-display text-3xl text-[#e2c275]"
            >
              <BookOpen className="h-6 w-6 text-[#c5a059]" /> Malla Medicina 2026
            </button>
            <button
              type="button"
              onClick={() => handleGo('med303')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 font-display text-3xl text-white"
            >
              <BookOpen className="h-6 w-6 text-[#1b5e38]" /> MED303 · Primeros Auxilios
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
              onClick={() => handleGo('debriefing')}
              className="flex w-full items-center gap-3 border-b border-white/10 py-3 font-display text-3xl text-white"
            >
              <FileText className="h-6 w-6 text-[#c5a059]" /> Actas INACSL ({reportsCount})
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
          <span className="hidden text-[#c5a059] sm:inline">
            UNIVERSIDAD PRIVADA MARÍA SERRANA • FILIAL CIUDAD DEL ESTE
          </span>
        </div>
      </div>
    </>
  );
}
