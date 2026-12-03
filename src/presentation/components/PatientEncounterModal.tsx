import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  auscultationPlayer,
  getExamPointsForScene,
  type PhysicalExamPoint,
} from '../../domain/physiology/auscultationAudio';
import type {
  PatientQuestionOption,
  PatientSceneSpec,
} from '../../domain/dialogue/patientDialogue';
import { PatientVideoStage, type CameraPreset } from './PatientVideoStage';

interface PatientEncounterModalProps {
  scene: PatientSceneSpec;
  onClose: () => void;
  onLaunchSimulator: (mode: 'sala-roja' | 'march', scenarioId: string) => void;
}

interface EncounterTurn {
  id: string;
  speaker: 'patient' | 'doctor';
  text: string;
  clue?: string;
  category?: 'critical' | 'secondary' | 'distractor';
}

export function PatientEncounterModal({
  scene,
  onClose,
  onLaunchSimulator,
}: PatientEncounterModalProps) {
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [subtitle, setSubtitle] = useState(scene.initialSpeech);
  const [askedIds, setAskedIds] = useState<string[]>([]);
  const [distractorIds, setDistractorIds] = useState<string[]>([]);
  const [examinedIds, setExaminedIds] = useState<string[]>([]);
  const [activeToolTab, setActiveToolTab] = useState<'anamnesis' | 'estetoscopio'>('anamnesis');
  const [auscultatingId, setAuscultatingId] = useState<string | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');

  const examPoints = getExamPointsForScene({
    focalZone: scene.focalZone,
    heartRate: scene.heartRate,
    respiratoryRate: scene.respiratoryRate,
    spo2: scene.spo2,
    perfusionState: scene.perfusionState,
  });
  const [turns, setTurns] = useState<EncounterTurn[]>([
    {
      id: 'intro',
      speaker: 'patient',
      text: scene.initialSpeech,
      clue: `Motivo de consulta: ${scene.chiefComplaint}`,
    },
  ]);

  const speakTimerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopSpeech = () => {
    if (speakTimerRef.current) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    auscultationPlayer.stop();
    setAuscultatingId(null);
    setIsSpeaking(false);
  };

  const playAudioFile = (url: string) => {
    stopSpeech();
    try {
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onplay = () => setIsSpeaking(true);
      audio.onended = () => setIsSpeaking(false);
      audio.onerror = () => setIsSpeaking(false);
      void audio.play().catch(() => setIsSpeaking(false));
      return true;
    } catch {
      return false;
    }
  };

  const playStudioIntroAudio = () => {
    if (!scene.introAudioUrl || !voiceEnabled) return false;
    setSubtitle(scene.initialSpeech);
    return playAudioFile(scene.introAudioUrl);
  };

  const pickSpanishVoice = (
    sex: 'M' | 'F',
  ): { voice?: SpeechSynthesisVoice; matchedGender: boolean } => {
    const voices = window.speechSynthesis.getVoices();
    const esVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('es'));
    if (esVoices.length === 0) return { matchedGender: false };

    const malePattern =
      /tomas|tomás|alonso|alvaro|álvaro|dario|darío|jorge|pablo|raul|raúl|carlos|emilio|rodrigo|sebastian|sebastián|luis|mateo|ramon|ramón|gonzalo|juan|enrique|mario|male|hombre/i;
    const femalePattern =
      /elena|helena|laura|sabina|salome|salomé|paloma|monica|mónica|paulina|lucia|lucía|sofia|sofía|dalia|tania|camila|ximena|catalina|valeria|andrea|maria|maría|female|mujer/i;

    const targetPattern = sex === 'M' ? malePattern : femalePattern;
    const oppositePattern = sex === 'M' ? femalePattern : malePattern;

    const ranked = esVoices.filter((v) => targetPattern.test(v.name));
    if (ranked.length > 0) {
      const preferred =
        ranked.find(
          (v) => /natural|online|google/i.test(v.name) && /ar|py|419|mx|cl|uy/i.test(v.lang),
        ) ||
        ranked.find((v) => /natural|online|google/i.test(v.name)) ||
        ranked[0];
      return { voice: preferred, matchedGender: true };
    }

    const neutral = esVoices.find((v) => !oppositePattern.test(v.name));
    return { voice: neutral ?? esVoices[0], matchedGender: false };
  };

  const speakFallbackText = (text: string) => {
    stopSpeech();
    setSubtitle(text);
    if (!voiceEnabled) return;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'es-PY';
        utter.rate = scene.respiratoryRate >= 28 ? 1.04 : 0.98;
        const { voice, matchedGender } = pickSpanishVoice(scene.sex);
        if (voice) {
          utter.voice = voice;
          utter.lang = voice.lang;
        }
        utter.pitch = scene.sex === 'F' ? 1.12 : matchedGender ? 0.92 : 0.72;
        utter.onstart = () => setIsSpeaking(true);
        utter.onend = () => setIsSpeaking(false);
        utter.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utter);
        return;
      } catch {
        // Silent timer fallback below
      }
    }

    setIsSpeaking(true);
    const ms = Math.min(7000, Math.max(2400, text.length * 50));
    speakTimerRef.current = window.setTimeout(() => setIsSpeaking(false), ms);
  };

  useEffect(() => {
    if (!scene.videoUrl) {
      const playedStudio = playStudioIntroAudio();
      if (!playedStudio) {
        speakFallbackText(scene.initialSpeech);
      }
    }
    return () => stopSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.unitNumber, scene.videoUrl, scene.introAudioUrl]);

  const handleSelectQuestion = (option: PatientQuestionOption) => {
    const category = option.category ?? 'critical';
    if (category === 'distractor') {
      if (!distractorIds.includes(option.id)) {
        setDistractorIds((prev) => [...prev, option.id]);
      }
    } else if (!askedIds.includes(option.id)) {
      setAskedIds((prev) => [...prev, option.id]);
    }

    setCameraPreset(option.cameraPreset);
    setSubtitle(option.patientReply);

    setTurns((prev) => [
      ...prev,
      { id: `d-${Date.now()}`, speaker: 'doctor', text: option.label },
      {
        id: `p-${Date.now() + 1}`,
        speaker: 'patient',
        text: option.patientReply,
        clue: option.clinicalClue,
        category,
      },
    ]);

    if (!voiceEnabled) return;
    if (option.audioUrl) {
      playAudioFile(option.audioUrl);
    } else {
      speakFallbackText(option.patientReply);
    }
  };

  const handleAuscultate = (point: PhysicalExamPoint) => {
    stopSpeech();
    if (!examinedIds.includes(point.id)) {
      setExaminedIds((prev) => [...prev, point.id]);
    }
    setCameraPreset(
      point.id === 'exam-airway'
        ? 'face'
        : point.id === 'exam-pulse'
          ? 'focal'
          : 'chest',
    );
    setAuscultatingId(point.id);
    setTurns((prev) => [
      ...prev,
      {
        id: `ex-${Date.now()}`,
        speaker: 'doctor',
        text: `Auscultación / Examen: ${point.label} (${point.zone})`,
      },
      {
        id: `exf-${Date.now() + 1}`,
        speaker: 'patient',
        text: point.finding,
        clue: point.isAbnormal
          ? 'Hallazgo patológico prioritario para decisión terapéutica.'
          : 'Parámetro dentro de límites esperados en este foco.',
      },
    ]);
    auscultationPlayer.play(point.sound, {
      heartRate: scene.heartRate,
      respiratoryRate: scene.respiratoryRate,
      onEnded: () => setAuscultatingId(null),
    });
  };

  const criticalTotal = scene.questions.filter(
    (q) => (q.category ?? 'critical') === 'critical',
  ).length;
  const criticalDone = askedIds.filter((id) => {
    const q = scene.questions.find((item) => item.id === id);
    return (q?.category ?? 'critical') === 'critical';
  }).length;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-5">
      <div className="flex max-h-[94vh] w-full max-w-[1340px] flex-col overflow-hidden border border-[#c5a059]/50 bg-[#07170e] shadow-2xl">
        {/* Top Modal Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 bg-[#0d2e1c] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="border border-[#c5a059] bg-[#c5a059]/20 px-2 py-0.5 font-mono-tech text-[11px] font-bold text-[#e2c275]">
              ESCENA CLÍNICA · UNIDAD {String(scene.unitNumber).padStart(2, '0')}
            </span>
            <div>
              <h2 className="font-heading text-base font-bold text-white sm:text-lg">
                {scene.unitTitle}
              </h2>
              <p className="font-mono-tech text-[10px] tracking-wider text-[#a1b2a8] uppercase">
                {scene.settingLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            aria-label="Cerrar escena clínica"
            className="flex h-9 w-9 items-center justify-center border border-white/25 text-white hover:border-[#c5a059]"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Main Split: Video Stage + Structured Body-Interact Anamnesis */}
        <div className="grid flex-1 overflow-y-auto lg:grid-cols-12">
          {/* LEFT 7 COLS: VIDEO STAGE */}
          <div className="flex flex-col border-b border-white/10 bg-black lg:col-span-7 lg:border-r lg:border-b-0">
            {/* Patient Live Vitals HUD Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#07170e] px-4 py-2.5 font-mono-tech text-[11px]">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#ff2e3b]" />
                <strong className="text-white">
                  {scene.patientName} ({scene.age} años · {scene.sex})
                </strong>
              </div>
              <div className="flex flex-wrap gap-3 text-[10px]">
                <span className="text-emerald-400">FC {scene.heartRate}</span>
                <span className="text-amber-300">PA {scene.bpText}</span>
                <span className="text-cyan-300">SpO₂ {scene.spo2}%</span>
                <span className="text-[#ff5a64]">FR {scene.respiratoryRate} rpm</span>
              </div>
            </div>

            <PatientVideoStage
              scene={scene}
              isSpeakingFallback={isSpeaking}
              cameraPreset={cameraPreset}
            />

            {/* Live Subtitle & Dialogue Voice Toggle */}
            <div className="flex flex-1 flex-col justify-between border-t border-[#c5a059]/30 bg-[#0d2e1c]/90 px-5 py-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.18em] text-[#e2c275] uppercase">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isSpeaking ? 'animate-ping bg-emerald-400' : 'bg-[#c5a059]'
                      }`}
                    />
                    RELATO DEL PACIENTE AL ESTUDIANTE
                  </div>
                  <div className="flex items-center gap-1.5">
                    {scene.introAudioUrl && (
                      <button
                        type="button"
                        onClick={() => playStudioIntroAudio()}
                        className="inline-flex items-center gap-1 border border-[#c5a059]/60 bg-[#07170e] px-2.5 py-1 font-mono-tech text-[10px] text-[#e2c275] hover:bg-[#c5a059] hover:text-[#07170e]"
                      >
                        Repetir relato
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const next = !voiceEnabled;
                        setVoiceEnabled(next);
                        if (!next) stopSpeech();
                      }}
                      className="inline-flex items-center gap-1 border border-white/20 px-2 py-1 font-mono-tech text-[10px] text-[#a1b2a8] hover:border-[#c5a059] hover:text-white"
                    >
                      {voiceEnabled ? (
                        <>
                          <Volume2 className="h-3 w-3 text-emerald-400" /> Voz ON
                        </>
                      ) : (
                        <>
                          <VolumeX className="h-3 w-3" /> Voz OFF
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-white italic">
                  “{subtitle}”
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLS: STRUCTURED CLINICAL ANAMNESIS (BODY INTERACT STYLE) */}
          <div className="flex flex-col justify-between bg-[#07170e] lg:col-span-5">
            <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] tracking-[0.16em] text-[#c5a059] uppercase">
                <span>ANAMNESIS Y EXPLORACIÓN</span>
                <div className="flex items-center gap-3">
                  {distractorIds.length > 0 && (
                    <span className="text-amber-400">
                      DISTRACTORES: {distractorIds.length}
                    </span>
                  )}
                  <span>
                    CLAVES: {criticalDone}/{criticalTotal}
                  </span>
                </div>
              </div>

              {turns.map((turn) => (
                <div
                  key={turn.id}
                  className={`border p-3 text-xs leading-relaxed ${
                    turn.speaker === 'doctor'
                      ? 'ml-6 border-[#c5a059]/40 bg-[#0d2e1c] text-white'
                      : 'mr-3 border-white/12 bg-black/45 text-[#eef4f6]'
                  }`}
                >
                  <p className="mb-1 font-mono-tech text-[9px] tracking-widest uppercase opacity-75">
                    {turn.speaker === 'doctor' ? 'Estudiante / Médico UPMS' : scene.patientName}
                  </p>
                  <p>{turn.text}</p>
                  {turn.clue && (
                    <p
                      className={`mt-2 flex items-start gap-1.5 border-t border-white/10 pt-2 font-mono-tech text-[10px] ${
                        turn.category === 'distractor' ? 'text-amber-300' : 'text-[#e2c275]'
                      }`}
                    >
                      <Sparkles className="mt-0.5 h-3 w-3 shrink-0" />
                      <span>{turn.clue}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="border-t border-white/12 bg-[#0d2e1c]/65 p-4">
              <div className="mb-3 flex gap-1.5 border-b border-white/10 pb-2.5">
                <button
                  type="button"
                  onClick={() => setActiveToolTab('anamnesis')}
                  className={`flex-1 border px-3 py-1.5 font-mono-tech text-[10px] tracking-wider uppercase transition-colors ${
                    activeToolTab === 'anamnesis'
                      ? 'border-[#c5a059] bg-[#c5a059]/20 text-[#e2c275]'
                      : 'border-white/15 bg-[#07170e] text-[#a1b2a8] hover:text-white'
                  }`}
                >
                  Diálogo ({criticalDone}/{criticalTotal})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveToolTab('estetoscopio')}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 border px-3 py-1.5 font-mono-tech text-[10px] tracking-wider uppercase transition-colors ${
                    activeToolTab === 'estetoscopio'
                      ? 'border-[#c5a059] bg-[#c5a059]/20 text-[#e2c275]'
                      : 'border-white/15 bg-[#07170e] text-[#a1b2a8] hover:text-white'
                  }`}
                >
                  <Stethoscope className="h-3.5 w-3.5" />
                  Estetoscopio ({examinedIds.length}/{examPoints.length})
                </button>
              </div>

              {activeToolTab === 'anamnesis' ? (
                <>
                  <p className="mb-2 font-mono-tech text-[10px] tracking-[0.18em] text-[#a1b2a8] uppercase">
                    SELECCIONE LAS PREGUNTAS PRIORITARIAS:
                  </p>
                  <div className="flex max-h-44 flex-wrap gap-1.5 overflow-y-auto pr-1">
                    {scene.questions.map((q) => {
                      const asked = askedIds.includes(q.id);
                      const isUsedDistractor = distractorIds.includes(q.id);
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => handleSelectQuestion(q)}
                          className={`border px-2.5 py-1.5 text-left text-[11px] transition-colors ${
                            isUsedDistractor
                              ? 'border-amber-400/50 bg-amber-950/40 text-amber-200'
                              : asked
                                ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-200'
                                : 'border-white/20 bg-[#07170e] text-white hover:border-[#c5a059] hover:text-[#e2c275]'
                          }`}
                        >
                          {q.label}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  <p className="mb-2 font-mono-tech text-[10px] tracking-[0.18em] text-[#a1b2a8] uppercase">
                    TOQUE UN FOCO ANATÓMICO PARA AUSCULTAR EN VIVO:
                  </p>
                  <div className="grid max-h-44 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                    {examPoints.map((pt) => {
                      const examined = examinedIds.includes(pt.id);
                      const listeningNow = auscultatingId === pt.id;
                      return (
                        <button
                          key={pt.id}
                          type="button"
                          onClick={() => handleAuscultate(pt)}
                          className={`flex items-center justify-between border px-3 py-2 text-left text-[11px] transition-colors ${
                            listeningNow
                              ? 'border-[#ff2e3b] bg-[#ff2e3b]/20 text-white'
                              : examined
                                ? pt.isAbnormal
                                  ? 'border-amber-400/60 bg-amber-950/35 text-amber-200'
                                  : 'border-emerald-400/50 bg-emerald-950/40 text-emerald-200'
                                : 'border-white/20 bg-[#07170e] text-white hover:border-[#c5a059] hover:text-[#e2c275]'
                          }`}
                        >
                          <div>
                            <p className="font-semibold">{pt.label}</p>
                            <p className="font-mono-tech text-[9px] text-[#a1b2a8]">
                              {listeningNow ? 'AUSCULTANDO AUDIO REAL...' : pt.zone}
                            </p>
                          </div>
                          <Stethoscope className="h-3.5 w-3.5 shrink-0 text-[#c5a059]" />
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  onClose();
                  onLaunchSimulator(scene.scenarioMode, scene.scenarioId);
                }}
                className="btn-editorial btn-editorial-red mt-3 w-full !py-2.5 !text-[11px]"
              >
                {scene.scenarioMode === 'march' ? (
                  <>
                    <ShieldAlert className="h-4 w-4" /> Pasar a Tratar en Simulador MARCH
                  </>
                ) : (
                  <>
                    <Activity className="h-4 w-4" /> Pasar a Estabilizar en Sala Roja
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
