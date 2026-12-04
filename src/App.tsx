import { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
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
import { enqueueSimulationErrorCards, type FsrsDeckState } from './domain/study/fsrsEngine';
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
  syncSessionToBackend,
} from './application/backendClient';

export function App() {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [med303Tab, setMed303Tab] = useState<Med303Tab>('teoria');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | undefined>(undefined);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const [fsrsDeck, setFsrsDeck] = useState<FsrsDeckState>(() => loadFsrsDeck());
  const [reports, setReports] = useState<DebriefingReport[]>(() => loadDebriefingHistory());
  const [activeReport, setActiveReport] = useState<DebriefingReport | null>(
    () => loadDebriefingHistory()[0] ?? null,
  );
  const [studentProfile, setStudentProfile] = useState<StudentProfile>(() => loadStudentProfile());
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [introState, setIntroState] = useState<{ open: boolean; withAudio: boolean }>(() => {
    try {
      const seen = sessionStorage.getItem('upms_intro_seen_v1') === '1';
      return { open: !seen, withAudio: false };
    } catch {
      return { open: true, withAudio: false };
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

  const updateFsrsDeck = (next: FsrsDeckState) => {
    setFsrsDeck(next);
    saveFsrsDeck(next);
  };

  const handleEnqueueErrorCards = (cardIds: string[]) => {
    const next = enqueueSimulationErrorCards(fsrsDeck, cardIds, new Date());
    updateFsrsDeck(next);
  };

  const handleNavigate = (nextRoute: AppRoute, subTab?: string) => {
    if (nextRoute === 'med303' && subTab) {
      setMed303Tab(subTab as Med303Tab);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchScenario = (mode: 'sala-roja' | 'march', scenarioId: string) => {
    stopDoctorVoice();
    setSelectedScenarioId(scenarioId);
    setRoute(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  return (
    <div className="min-h-screen bg-[#07170e] text-white">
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
      />

      {route === 'landing' && (
        <EditorialLanding
          onNavigate={handleNavigate}
          onLaunchScenario={handleLaunchScenario}
        />
      )}

      {route === 'med303' && (
        <Med303Workspace
          key={med303Tab}
          initialTab={med303Tab}
          fsrsDeck={fsrsDeck}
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

      {/* Floating Animated 3D Doctor Logical Guide FAB */}
      <div className="no-print fixed right-5 bottom-12 z-40 flex items-center gap-2.5">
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
}

export default App;
