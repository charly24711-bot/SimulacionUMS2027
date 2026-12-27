import { useEffect, useMemo, useRef, useState } from 'react';
import { EyeOff, Sparkles, Volume2 } from 'lucide-react';
import {
  loadDebriefingHistory,
  loadFsrsDeck,
  loadStudentProfile,
  saveDebriefingReport,
  saveFsrsDeck,
  saveStudentProfile,
  type StudentProfile,
  type StudentSex,
} from './application/storage';
import { StudentRegistrationModal } from './presentation/components/StudentRegistrationModal';
import { IntroSplash } from './presentation/components/IntroSplash';
import type { DebriefingReport } from './domain/debriefing/debriefingEngine';
import {
  enqueueSimulationErrorCards,
  mergeFsrsDecks,
  normalizeCedula,
  type FsrsDeckState,
} from './domain/study/fsrsEngine';
import { GlobalHeader, type AppRoute } from './presentation/components/GlobalHeader';
import { AssistantDrawer } from './presentation/components/AssistantDrawer';
import { EditorialLanding } from './presentation/pages/EditorialLanding';
import { Med303Workspace, type Med303Tab } from './presentation/pages/Med303Workspace';
import { ClinicalSimulatorPage } from './presentation/pages/ClinicalSimulatorPage';
import { DebriefingPage } from './presentation/pages/DebriefingPage';
import { TriageGuardiaPage } from './presentation/pages/TriageGuardiaPage';
import { TeacherDashboardPage } from './presentation/pages/TeacherDashboardPage';
import { ClinicalForumPage } from './presentation/pages/ClinicalForumPage';
import { DoctorGuideAvatar } from './presentation/components/DoctorGuideAvatar';
import {
  fetchBackendSessions,
  fetchStudentFsrsDeck,
  syncSessionToBackend,
  syncStudentFsrsDeck,
} from './application/backendClient';

export function App() {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [med303Tab, setMed303Tab] = useState<Med303Tab>('teoria');
  const [selectedUnitScene, setSelectedUnitScene] = useState<number | null>(null);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | undefined>(undefined);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const [studentProfile, setStudentProfile] = useState<StudentProfile>(() => loadStudentProfile());
  const [fsrsDeck, setFsrsDeck] = useState<FsrsDeckState>(() =>
    loadFsrsDeck(loadStudentProfile().cedula),
  );
  const [fsrsSyncStatus, setFsrsSyncStatus] = useState<'idle' | 'synced' | 'offline' | 'local-only'>(
    () => (normalizeCedula(loadStudentProfile().cedula) ? 'idle' : 'local-only'),
  );
  const [reports, setReports] = useState<DebriefingReport[]>(() => loadDebriefingHistory());
  const [activeReport, setActiveReport] = useState<DebriefingReport | null>(
    () => loadDebriefingHistory()[0] ?? null,
  );
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [doctorFabHidden, setDoctorFabHidden] = useState(false);
  const [kioskPortraitPreview, setKioskPortraitPreview] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('upms_kiosk_portrait_v1') === '1';
    } catch {
      return false;
    }
  });
  const [introState, setIntroState] = useState<{ open: boolean; withAudio: boolean }>(() => {
    try {
      const seen = sessionStorage.getItem('upms_intro_seen_v1') === '1';
      return { open: !seen, withAudio: true };
    } catch {
      return { open: true, withAudio: true };
    }
  });
  const studentName = studentProfile.name;
  const [guideAutoVoice, setGuideAutoVoice] = useState(true);
  const [isDoctorSpeaking, setIsDoctorSpeaking] = useState(false);
  const doctorAudioRef = useRef<HTMLAudioElement | null>(null);

  const GUIDE_AUDIO_BY_ROUTE: Record<AppRoute, string> = {
    landing: '/assets/audio/guide_landing.mp3',
    med303: '/assets/audio/guide_med303.mp3',
    guardia: '/assets/audio/guide_guardia.mp3',
    foro: '/assets/audio/guide_med303.mp3',
    march: '/assets/audio/guide_march.mp3',
    'sala-roja': '/assets/audio/guide_salaroja.mp3',
    debriefing: '/assets/audio/guide_debriefing.mp3',
    docente: '/assets/audio/guide_docente.mp3',
  };

  const stopDoctorVoice = () => {
    if (doctorAudioRef.current) {
      doctorAudioRef.current.pause();
      doctorAudioRef.current.currentTime = 0;
    }
    setIsDoctorSpeaking(false);
  };

  const speakModuleGuide = (targetRoute: AppRoute) => {
    stopDoctorVoice();
    const url = GUIDE_AUDIO_BY_ROUTE[targetRoute];
    if (!url) return;
    try {
      const audio = new Audio(url);
      doctorAudioRef.current = audio;
      audio.onplay = () => setIsDoctorSpeaking(true);
      audio.onended = () => setIsDoctorSpeaking(false);
      audio.onerror = () => setIsDoctorSpeaking(false);
      void audio.play().catch(() => setIsDoctorSpeaking(false));
    } catch {
      setIsDoctorSpeaking(false);
    }
  };

  useEffect(() => {
    void fetchBackendSessions().then((remote) => {
      if (remote && remote.length > 0) {
        setReports((prev) => {
          const seen = new Set(prev.map((r) => r.actaCode));
          const merged = [...prev];
          for (const r of remote) {
            if (!seen.has(r.actaCode)) merged.push(r);
          }
          return merged;
        });
      }
    });
  }, []);

  useEffect(() => {
    const onStopGuide = () => stopDoctorVoice();
    window.addEventListener('upms:stop-doctor-guide', onStopGuide);
    return () => window.removeEventListener('upms:stop-doctor-guide', onStopGuide);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!guideAutoVoice) return;
    // Play module audio briefing automatically when navigating between modules
    if (route !== 'landing') {
      speakModuleGuide(route);
    }
    return () => stopDoctorVoice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  const priorityCardCount = useMemo(
    () =>
      Object.values(fsrsDeck).filter((c) => c.source === 'simulation_error').length,
    [fsrsDeck],
  );

  useEffect(() => {
    const cleanCedula = normalizeCedula(studentProfile.cedula);
    const localDeck = loadFsrsDeck(cleanCedula);
    setFsrsDeck(localDeck);

    if (!cleanCedula) {
      setFsrsSyncStatus('local-only');
      return;
    }

    let cancelled = false;
    void fetchStudentFsrsDeck(cleanCedula).then((remote) => {
      if (cancelled) return;
      if (!remote) {
        setFsrsSyncStatus('offline');
        return;
      }
      const merged = mergeFsrsDecks(localDeck, remote.deck);
      setFsrsDeck(merged);
      saveFsrsDeck(merged, cleanCedula);
      setFsrsSyncStatus('synced');

      if (Object.keys(localDeck).length > 0) {
        void syncStudentFsrsDeck({
          cedula: cleanCedula,
          studentName: studentProfile.name,
          deck: merged,
          mode: 'merge',
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [studentProfile.cedula, studentProfile.name]);

  const updateFsrsDeck = (next: FsrsDeckState) => {
    const cleanCedula = normalizeCedula(studentProfile.cedula);
    setFsrsDeck(next);
    saveFsrsDeck(next, cleanCedula);
    if (!cleanCedula) {
      setFsrsSyncStatus('local-only');
      return;
    }
    void syncStudentFsrsDeck({
      cedula: cleanCedula,
      studentName: studentProfile.name,
      deck: next,
      mode: 'replace',
    }).then((synced) => {
      setFsrsSyncStatus(synced ? 'synced' : 'offline');
    });
  };

  const handleEnqueueErrorCards = (cardIds: string[]) => {
    const next = enqueueSimulationErrorCards(fsrsDeck, cardIds, new Date());
    updateFsrsDeck(next);
  };

  const scrollModuleToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.querySelector('.upms-kiosk-scroll-body')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextRoute: AppRoute, subTab?: string) => {
    setSelectedUnitScene(null);
    if (nextRoute === 'med303' && subTab) {
      setMed303Tab(subTab as Med303Tab);
    }
    setRoute(nextRoute);
    scrollModuleToTop();
  };

  const handleLaunchUnitScene = (unitNumber: number) => {
    stopDoctorVoice();
    setMed303Tab('teoria');
    setSelectedUnitScene(unitNumber);
    setRoute('med303');
    scrollModuleToTop();
  };

  const handleLaunchScenario = (mode: 'sala-roja' | 'march', scenarioId: string) => {
    stopDoctorVoice();
    setSelectedScenarioId(scenarioId);
    setRoute(mode);
    scrollModuleToTop();
  };

  const handleCompleteDebriefing = (report: DebriefingReport) => {
    const updatedHistory = saveDebriefingReport(report);
    setReports(updatedHistory);
    setActiveReport(report);
    void syncSessionToBackend(report);
    if (report.recommendedFlashcardIds.length > 0) {
      handleEnqueueErrorCards(report.recommendedFlashcardIds);
    }
    setRoute('debriefing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveStudentProfile = (next: StudentProfile) => {
    const saved = saveStudentProfile(next);
    setStudentProfile(saved);
  };

  const handleChangeStudentName = (name: string) => {
    handleSaveStudentProfile({ ...studentProfile, name });
  };

  const handleChangeStudentSex = (sex: StudentSex) => {
    handleSaveStudentProfile({ ...studentProfile, sex, registered: true });
  };

  const handleFinishIntro = () => {
    try {
      sessionStorage.setItem('upms_intro_seen_v1', '1');
    } catch {
      // Ignore storage errors
    }
    setIntroState({ open: false, withAudio: false });
  };

  const handleReplayIntro = () => {
    stopDoctorVoice();
    setIntroState({ open: true, withAudio: true });
  };

  const handleToggleKioskPortraitPreview = () => {
    setKioskPortraitPreview((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem('upms_kiosk_portrait_v1', next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const appShell = (
    <div
      data-kiosk-portrait={kioskPortraitPreview ? 'true' : undefined}
      className={
        kioskPortraitPreview
          ? 'relative flex h-full w-full flex-col overflow-hidden bg-[#07170e] text-white'
          : 'min-h-screen bg-[#07170e] text-white'
      }
    >
      {introState.open && (
        <IntroSplash startWithAudio={introState.withAudio} onFinish={handleFinishIntro} />
      )}

      <GlobalHeader
        currentRoute={route}
        onNavigate={handleNavigate}
        onOpenAssistant={() => setAssistantOpen(true)}
        onReplayIntro={handleReplayIntro}
        studentProfile={studentProfile}
        onOpenStudentModal={() => setStudentModalOpen(true)}
        priorityCardCount={priorityCardCount}
        reportsCount={reports.length}
        kioskPortraitPreview={kioskPortraitPreview}
        onToggleKioskPortraitPreview={handleToggleKioskPortraitPreview}
      />

      <div
        className={
          kioskPortraitPreview
            ? 'upms-kiosk-scroll-body min-h-0 flex-1 overflow-y-auto overflow-x-hidden pb-16'
            : ''
        }
      >

      {route === 'landing' && (
        <EditorialLanding
          onNavigate={handleNavigate}
          onLaunchScenario={handleLaunchScenario}
          onLaunchUnitScene={handleLaunchUnitScene}
          studentProfile={studentProfile}
          onOpenStudentModal={() => setStudentModalOpen(true)}
          reportsCount={reports.length}
          priorityCardCount={priorityCardCount}
        />
      )}

      {route === 'med303' && (
        <Med303Workspace
          key={`${med303Tab}-${selectedUnitScene ?? 'none'}`}
          initialTab={med303Tab}
          initialSceneUnit={selectedUnitScene}
          fsrsDeck={fsrsDeck}
          fsrsSyncStatus={fsrsSyncStatus}
          studentProfile={studentProfile}
          onChangeStudentSex={handleChangeStudentSex}
          onOpenStudentModal={() => setStudentModalOpen(true)}
          onUpdateFsrsDeck={updateFsrsDeck}
          onEnqueueErrorCard={(id) => handleEnqueueErrorCards([id])}
          onNavigate={handleNavigate}
          onLaunchScenario={handleLaunchScenario}
        />
      )}

      {route === 'sala-roja' && (
        <ClinicalSimulatorPage
          key={`sala-roja-${selectedScenarioId ?? 'default'}`}
          mode="sala-roja"
          initialScenarioId={selectedScenarioId}
          studentName={studentName}
          onCompleteDebriefing={handleCompleteDebriefing}
        />
      )}

      {route === 'march' && (
        <ClinicalSimulatorPage
          key={`march-${selectedScenarioId ?? 'default'}`}
          mode="march"
          initialScenarioId={selectedScenarioId}
          studentName={studentName}
          onCompleteDebriefing={handleCompleteDebriefing}
        />
      )}

      {route === 'guardia' && (
        <TriageGuardiaPage onLaunchScenario={handleLaunchScenario} />
      )}

      {route === 'foro' && <ClinicalForumPage studentName={studentName} />}

      {route === 'debriefing' && (
        <DebriefingPage
          reports={reports}
          activeReport={activeReport}
          studentName={studentName}
          onChangeStudentName={handleChangeStudentName}
          onSelectReport={setActiveReport}
          onPushErrorsToFsrs={handleEnqueueErrorCards}
          onStartSimulation={() => handleNavigate('sala-roja')}
        />
      )}

      {route === 'docente' && (
        <TeacherDashboardPage
          reports={reports}
          onOpenReport={(report) => {
            setActiveReport(report);
            handleNavigate('debriefing');
          }}
          onStartGuardia={() => handleNavigate('guardia')}
        />
      )}
      </div>

      {/* Floating Animated 3D Doctor Logical Guide FAB */}
      {doctorFabHidden ? (
        <button
          type="button"
          onClick={() => setDoctorFabHidden(false)}
          title="Mostrar asistente flotante"
          className={`no-print right-4 bottom-12 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#c5a059]/60 bg-[#07170e]/95 px-3 py-1.5 font-mono-tech text-[10px] font-bold text-[#e2c275] uppercase shadow-lg backdrop-blur-md hover:border-[#e2c275] hover:bg-[#0d2e1c] ${
            kioskPortraitPreview ? 'absolute' : 'fixed'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Asistente</span>
        </button>
      ) : (
        <div
          className={`upms-guide-bar no-print right-4 bottom-12 z-40 flex items-center gap-2 ${
            kioskPortraitPreview ? 'absolute' : 'fixed'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              stopDoctorVoice();
              setDoctorFabHidden(true);
            }}
            title="Esconder asistente flotante"
            className="flex h-8 items-center gap-1 rounded-full border border-white/25 bg-[#07170e]/90 px-2.5 font-mono-tech text-[10px] text-[#a1b2a8] uppercase shadow-lg backdrop-blur-md transition-colors hover:border-[#c5a059] hover:text-white"
          >
            <EyeOff className="h-3 w-3" />
            <span className="hidden sm:inline">Esconder</span>
          </button>

          <button
            type="button"
            onClick={() =>
              isDoctorSpeaking ? stopDoctorVoice() : speakModuleGuide(route)
            }
            title={
              isDoctorSpeaking
                ? 'Silenciar explicación del doctor'
                : 'Escuchar explicación de este módulo'
            }
            className={`flex h-9 items-center gap-1.5 rounded-full border px-3 font-mono-tech text-[10px] tracking-wider uppercase shadow-lg backdrop-blur-md transition-all ${
              isDoctorSpeaking
                ? 'border-emerald-400 bg-emerald-950/90 text-emerald-300'
                : 'border-[#c5a059]/60 bg-[#07170e]/90 text-[#e2c275] hover:border-[#e2c275] hover:bg-[#0d2e1c]'
            }`}
          >
            <Volume2 className={`h-3.5 w-3.5 ${isDoctorSpeaking ? 'animate-pulse' : ''}`} />
            <span className="hidden sm:inline">
              {isDoctorSpeaking ? 'Hablando...' : 'Explicar'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAssistantOpen(true);
              if (!isDoctorSpeaking) {
                speakModuleGuide(route);
              }
            }}
            aria-label="Abrir Guía Clínica 3D UPMS"
            className="animate-doctor-float group relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border-2 border-[#e2c275]/90 bg-[#07170e] p-0 shadow-[0_14px_36px_rgba(0,0,0,0.72),0_0_28px_rgba(197,160,89,0.52)] transition-transform duration-300 hover:scale-110 sm:h-28 sm:w-28"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 rounded-full border ${
                isDoctorSpeaking
                  ? 'animate-ping border-emerald-400/80'
                  : 'animate-doctor-halo border-[#e2c275]/75'
              }`}
            />
            <DoctorGuideAvatar isSpeaking={isDoctorSpeaking} />
            {priorityCardCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#ff2e3b] px-1 font-mono-tech text-[10px] font-bold text-white shadow">
                {priorityCardCount}
              </span>
            )}
          </button>
        </div>
      )}

      <AssistantDrawer
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        currentRoute={route}
        onNavigate={handleNavigate}
        onNavigateMed303Flashcards={() => handleNavigate('med303', 'flashcards')}
        priorityCardCount={priorityCardCount}
        reportsCount={reports.length}
        guideAutoVoice={guideAutoVoice}
        onToggleGuideAutoVoice={() => {
          const next = !guideAutoVoice;
          setGuideAutoVoice(next);
          if (!next) stopDoctorVoice();
        }}
        isDoctorSpeaking={isDoctorSpeaking}
        onSpeakRoute={speakModuleGuide}
        onStopDoctorVoice={stopDoctorVoice}
      />
      <StudentRegistrationModal
        key={studentModalOpen ? `${studentProfile.name}-${studentProfile.sex}` : 'closed'}
        open={studentModalOpen}
        profile={studentProfile}
        onSave={handleSaveStudentProfile}
        onClose={() => setStudentModalOpen(false)}
      />
    </div>
  );

  if (!kioskPortraitPreview) {
    return appShell;
  }

  return (
    <div className="upms-kiosk-preview-backdrop">
      <div className="mb-2 flex items-center gap-3 font-mono-tech text-[11px] tracking-[0.16em] text-[#e2c275] uppercase">
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        <span>Vista Previa Cabina 22&quot; Vertical · 1080×1920 (9:16)</span>
        <button
          type="button"
          onClick={handleToggleKioskPortraitPreview}
          className="border border-[#c5a059]/60 bg-[#0d2e1c] px-2.5 py-0.5 text-[10px] text-white hover:bg-[#c5a059] hover:text-[#07170e]"
        >
          Salir de vista 9:16
        </button>
      </div>
      <div className="upms-kiosk-preview-shell">{appShell}</div>
    </div>
  );
}

export default App;
