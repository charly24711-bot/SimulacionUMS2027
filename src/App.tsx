import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  loadDebriefingHistory,
  loadFsrsDeck,
  loadStudentName,
  saveDebriefingReport,
  saveFsrsDeck,
  saveStudentName,
} from './application/storage';
import type { DebriefingReport } from './domain/debriefing/debriefingEngine';
import { enqueueSimulationErrorCards, type FsrsDeckState } from './domain/study/fsrsEngine';
import { GlobalHeader, type AppRoute } from './presentation/components/GlobalHeader';
import { AssistantDrawer } from './presentation/components/AssistantDrawer';
import { EditorialLanding } from './presentation/pages/EditorialLanding';
import { MallaExplorer } from './presentation/pages/MallaExplorer';
import { Med303Workspace, type Med303Tab } from './presentation/pages/Med303Workspace';
import { ClinicalSimulatorPage } from './presentation/pages/ClinicalSimulatorPage';
import { DebriefingPage } from './presentation/pages/DebriefingPage';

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
  const [studentName, setStudentName] = useState<string>(() => loadStudentName());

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
    setSelectedScenarioId(scenarioId);
    setRoute(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteDebriefing = (report: DebriefingReport) => {
    const updatedHistory = saveDebriefingReport(report);
    setReports(updatedHistory);
    setActiveReport(report);
    if (report.recommendedFlashcardIds.length > 0) {
      handleEnqueueErrorCards(report.recommendedFlashcardIds);
    }
    setRoute('debriefing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeStudentName = (name: string) => {
    setStudentName(name);
    saveStudentName(name);
  };

  return (
    <div className="min-h-screen bg-[#07170e] text-white">
      <GlobalHeader
        currentRoute={route}
        onNavigate={handleNavigate}
        onOpenAssistant={() => setAssistantOpen(true)}
        priorityCardCount={priorityCardCount}
        reportsCount={reports.length}
      />

      {route === 'landing' && (
        <EditorialLanding
          onNavigate={handleNavigate}
          onLaunchScenario={handleLaunchScenario}
        />
      )}

      {route === 'malla' && <MallaExplorer onNavigate={handleNavigate} />}

      {route === 'med303' && (
        <Med303Workspace
          key={med303Tab}
          initialTab={med303Tab}
          fsrsDeck={fsrsDeck}
          onUpdateFsrsDeck={updateFsrsDeck}
          onEnqueueErrorCard={(id) => handleEnqueueErrorCards([id])}
          onNavigate={handleNavigate}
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

      {/* Floating Tutor IA FAB */}
      <button
        type="button"
        onClick={() => setAssistantOpen(true)}
        aria-label="Abrir Tutor Clínico UPMS"
        className="no-print assistant-fab fixed right-5 bottom-12 z-40 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full text-[#07170e]"
      >
        <Sparkles className="h-6 w-6" />
        {priorityCardCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#ff2e3b] px-1 font-mono-tech text-[10px] font-bold text-white">
            {priorityCardCount}
          </span>
        )}
      </button>

      <AssistantDrawer
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        onNavigateMed303Flashcards={() => handleNavigate('med303', 'flashcards')}
        priorityCardCount={priorityCardCount}
      />
    </div>
  );
}

export default App;
