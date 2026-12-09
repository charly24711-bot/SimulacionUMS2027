import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSearch,
  HelpCircle,
  History,
  MessageSquare,
  ShieldAlert,
  Stethoscope,
  UserCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  auscultationPlayer,
  getExamPointsForScene,
  type PhysicalExamPoint,
} from '../../domain/physiology/auscultationAudio';
import {
  resolveDoctorAudioUrl,
  type PatientQuestionOption,
  type PatientSceneSpec,
} from '../../domain/dialogue/patientDialogue';
import {
  classifyGlasgowSeverity,
  evaluateGlasgowSubmission,
  getExpectedGlasgowForScene,
  GLASGOW_EYE_OPTIONS,
  GLASGOW_MOTOR_OPTIONS,
  GLASGOW_VERBAL_OPTIONS,
  PUPIL_OPTIONS,
  type GlasgowEvaluation,
  type PupilFinding,
} from '../../domain/clinical/glasgowScale';
import type { StudentProfile, StudentSex } from '../../application/storage';
import { sendLiveTelemetryEvent } from '../../application/backendClient';
import { PatientVideoStage, type CameraPreset, type VideoClipPhase } from './PatientVideoStage';
import { GlasgowPupilLight } from './GlasgowPupilLight';
import { ModuleInteractionGuideModal } from './ModuleInteractionGuideModal';
import { StethoscopeBodyMap } from './StethoscopeBodyMap';
import { DiagnosticStudyViewer } from './DiagnosticStudyViewer';
import { VitalMonitorCanvas } from './VitalMonitorCanvas';
import {
  createInitialPhysiology,
  evaluateAlertLevel,
} from '../../domain/physiology/physiologyEngine';

interface PatientEncounterModalProps {
  scene: PatientSceneSpec;
  studentProfile?: StudentProfile;
  onChangeStudentSex?: (sex: StudentSex) => void;
  onOpenStudentModal?: () => void;
  onClose: () => void;
  onLaunchSimulator: (mode: 'sala-roja' | 'march', scenarioId: string) => void;
}

type TurnRole = 'patient' | 'doctor' | 'finding';

interface EncounterTurn {
  id: string;
  speaker: TurnRole;
  text: string;
  clue?: string;
  category?: 'critical' | 'secondary' | 'distractor';
  audioUrl?: string;
  responseVideoUrl?: string;
  responseVideoHasAudio?: boolean;
  voiceSex?: 'M' | 'F';
}

const DEFAULT_PROFILE: StudentProfile = {
  name: 'Estudiante de Medicina — UPMS CDE',
  cedula: '',
  sex: 'M',
  registered: false,
};

function formatElapsed(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function PatientEncounterModal({
  scene,
  studentProfile = DEFAULT_PROFILE,
  onChangeStudentSex,
  onOpenStudentModal,
  onClose,
  onLaunchSimulator,
}: PatientEncounterModalProps) {
  const hasSilentIdle = Boolean(scene.idleVideoUrl);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [activeSpeaker, setActiveSpeaker] = useState<'idle' | 'doctor' | 'patient'>('idle');
  const [, setSpeakingTurnId] = useState<string | null>(null);
  const [subtitle, setSubtitle] = useState(
    hasSilentIdle ? `En espera · ${scene.chiefComplaint}` : scene.initialSpeech,
  );
  const [subtitleSpeaker, setSubtitleSpeaker] = useState<'doctor' | 'patient'>('patient');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [askedIds, setAskedIds] = useState<string[]>([]);
  const [distractorIds, setDistractorIds] = useState<string[]>([]);
  const [examinedIds, setExaminedIds] = useState<string[]>([]);
  const [orderedLabIds, setOrderedLabIds] = useState<string[]>([]);
  const [selectedDxId, setSelectedDxId] = useState<string | null>(null);
  const [activeToolTab, setActiveToolTab] = useState<
    'anamnesis' | 'estetoscopio' | 'glasgow' | 'estudios' | 'diagnostico'
  >('anamnesis');
  const [glasgowEye, setGlasgowEye] = useState<number>(4);
  const [glasgowVerbal, setGlasgowVerbal] = useState<number>(5);
  const [glasgowMotor, setGlasgowMotor] = useState<number>(6);
  const [glasgowPupils, setGlasgowPupils] = useState<PupilFinding>('isocoricas_reactivas');
  const [glasgowResult, setGlasgowResult] = useState<GlasgowEvaluation | null>(null);
  const [testedGlasgowSteps, setTestedGlasgowSteps] = useState<{
    eye: boolean;
    verbal: boolean;
    motor: boolean;
    pupils: boolean;
  }>({ eye: false, verbal: false, motor: false, pupils: false });
  const [activeManeuverNote, setActiveManeuverNote] = useState<string | null>(null);
  const expectedGlasgow = getExpectedGlasgowForScene(scene);
  const currentGlasgowTotal = glasgowEye + glasgowVerbal + glasgowMotor;
  const currentGlasgowSeverity = classifyGlasgowSeverity(currentGlasgowTotal);
  const [auscultatingId, setAuscultatingId] = useState<string | null>(null);
  const [activeStudyId, setActiveStudyId] = useState<string | null>(null);
  const [showChatHistory, setShowChatHistory] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [clipPhase, setClipPhase] = useState<VideoClipPhase>(hasSilentIdle ? 'idle' : 'intro');
  const [activeResponseVideo, setActiveResponseVideo] = useState<{
    url: string;
    hasAudio: boolean;
    turnId: string;
    label?: string;
    fallbackAudioUrl?: string;
    fallbackText: string;
    token: number;
  } | null>(null);

  const attemptIdRef = useRef<string>(
    `att-u${scene.unitNumber}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  );
  const doctorSex: StudentSex = studentProfile.sex;
  const doctorRoleLabel = doctorSex === 'F' ? 'Médica Tratante' : 'Médico Tratante';

  const emitLive = (partial: {
    eventType: string;
    currentStep?: string;
    label: string;
    detail?: string;
    severity?: 'info' | 'ok' | 'warn' | 'danger';
    criticalDone?: number;
    distractorsCount?: number;
    examDone?: number;
    glasgowTotal?: number;
    glasgowExpected?: number;
    glasgowExact?: boolean;
    studiesCount?: number;
    dxLabel?: string;
    dxCorrect?: boolean;
  }) => {
    const critTotal = scene.questions.filter((q) => (q.category ?? 'critical') === 'critical').length;
    sendLiveTelemetryEvent({
      attemptId: attemptIdRef.current,
      studentName: studentProfile.name || 'Estudiante UPMS',
      studentSex: doctorSex,
      unitNumber: scene.unitNumber,
      unitTitle: scene.unitTitle,
      patientName: scene.patientName,
      criticalTotal: critTotal,
      examTotal: examPoints.length,
      ...partial,
    });
  };

  const diagnosticStudies = scene.diagnosticStudies ?? [
    {
      id: 'st-ecg',
      label: 'ECG 12 Derivaciones',
      tag: 'CARDIO',
      result:
        scene.heartRate >= 115
          ? `Taquicardia sinusal a ${scene.heartRate} lpm, sin elevación aguda del ST.`
          : `Ritmo sinusal a ${scene.heartRate} lpm, QRS angosto.`,
    },
    {
      id: 'st-rx',
      label: 'Rx de Tórax Portátil',
      tag: 'IMAGEN',
      result:
        scene.focalZone === 'chest' || scene.spo2 < 93
          ? 'Hiperclaridad periférica en hemitórax derecho con descenso diafragmático (compatible con neumotórax/trauma torácico).'
          : 'Campos pulmonares sin consolidaciones ni neumotórax evidente.',
    },
    {
      id: 'st-lab',
      label: 'Gasometría y Lactato',
      tag: 'LAB',
      result:
        scene.spo2 < 92
          ? 'PaO₂ 58 mmHg (hipoxemia), Lactato 3.4 mmol/L (hipoperfusión tisular).'
          : 'PaO₂ 92 mmHg, Lactato 1.1 mmol/L dentro de rango.',
    },
    {
      id: 'st-glu',
      label: 'Glucemia Capilar (HGT)',
      tag: 'LAB',
      result: 'Glucemia capilar 104 mg/dL (descarta hipoglucemia aguda).',
    },
  ];

  const differentialOptions = scene.differentialOptions ?? [
    {
      id: 'dx-primary',
      label: `Cuadro agudo prioritario: ${scene.focalLabel}`,
      correct: true,
      feedback: 'Diagnóstico presuntivo correcto: prioriza estabilización inmediata.',
    },
    {
      id: 'dx-anxiety',
      label: 'Crisis de ansiedad / hiperventilación benigna',
      correct: false,
      feedback: 'Error peligroso: los signos vitales y la clínica descartan un cuadro benigno.',
    },
    {
      id: 'dx-minor',
      label: 'Contusión superficial diferible (Prioridad Verde)',
      correct: false,
      feedback: 'Subestima la gravedad clínica del paciente; requiere manejo prioritario.',
    },
  ];

  const examPoints = getExamPointsForScene({
    focalZone: scene.focalZone,
    heartRate: scene.heartRate,
    respiratoryRate: scene.respiratoryRate,
    spo2: scene.spo2,
    perfusionState: scene.perfusionState,
  });

  const [turns, setTurns] = useState<EncounterTurn[]>(() =>
    hasSilentIdle
      ? [
          {
            id: 'intake',
            speaker: 'finding',
            text: `Ingreso a evaluación · ${scene.chiefComplaint}`,
            clue: 'El paciente aguarda tu primera consulta en silencio. Seleccioná una pregunta en 1. Diálogo o iniciá el examen físico.',
            category: 'secondary',
          },
        ]
      : [
          {
            id: 'intro',
            speaker: 'patient',
            text: scene.initialSpeech,
            clue: `Motivo de consulta: ${scene.chiefComplaint}`,
            audioUrl: scene.introAudioUrl,
            voiceSex: scene.sex,
          },
        ],
  );

  const hasStartedInteraction =
    askedIds.length > 0 ||
    distractorIds.length > 0 ||
    examinedIds.length > 0 ||
    orderedLabIds.length > 0 ||
    glasgowResult !== null ||
    selectedDxId !== null;
  const showStartNudge = !hasStartedInteraction && elapsedSec >= 8;

  const speakTimerRef = useRef<number | null>(null);
  const pauseTimerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const seqTokenRef = useRef(0);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [turns.length]);

  const stopSpeech = () => {
    seqTokenRef.current += 1;
    if (speakTimerRef.current) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (pauseTimerRef.current) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onplay = null;
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    auscultationPlayer.stop();
    window.dispatchEvent(new Event('upms:stop-doctor-guide'));
    setActiveResponseVideo(null);
    setAuscultatingId(null);
    setActiveSpeaker('idle');
    setSpeakingTurnId(null);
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

  const speakWithSynthesis = (
    text: string,
    sex: 'M' | 'F',
    role: 'doctor' | 'patient',
    turnId: string,
    token: number,
    onDone?: () => void,
  ) => {
    let settled = false;
    const finish = () => {
      if (settled || seqTokenRef.current !== token) return;
      settled = true;
      setActiveSpeaker('idle');
      setSpeakingTurnId(null);
      onDone?.();
    };

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'es-PY';
        utter.rate = role === 'patient' && scene.respiratoryRate >= 28 ? 1.04 : 0.98;
        const { voice, matchedGender } = pickSpanishVoice(sex);
        if (voice) {
          utter.voice = voice;
          utter.lang = voice.lang;
        }
        utter.pitch = sex === 'F' ? 1.1 : matchedGender ? 0.94 : 0.78;
        utter.onstart = () => {
          if (seqTokenRef.current !== token) return;
          setActiveSpeaker(role);
          setSpeakingTurnId(turnId);
        };
        utter.onend = finish;
        utter.onerror = finish;
        setActiveSpeaker(role);
        setSpeakingTurnId(turnId);
        window.speechSynthesis.speak(utter);
        return;
      } catch {
        // Silent timer fallback below
      }
    }

    setActiveSpeaker(role);
    setSpeakingTurnId(turnId);
    const ms = Math.min(5500, Math.max(1800, text.length * 46));
    speakTimerRef.current = window.setTimeout(finish, ms);
  };

  const playClipOrFallback = (
    url: string | undefined,
    fallbackText: string,
    sex: 'M' | 'F',
    role: 'doctor' | 'patient',
    turnId: string,
    token: number,
    onDone?: () => void,
  ) => {
    if (seqTokenRef.current !== token) return;
    if (!url) {
      speakWithSynthesis(fallbackText, sex, role, turnId, token, onDone);
      return;
    }

    let settled = false;
    const triggerFallback = () => {
      if (settled || seqTokenRef.current !== token) return;
      settled = true;
      if (audioRef.current) {
        audioRef.current.onplay = null;
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current.pause();
        audioRef.current = null;
      }
      speakWithSynthesis(fallbackText, sex, role, turnId, token, onDone);
    };

    try {
      const audio = new Audio(url);
      audioRef.current = audio;
      setActiveSpeaker(role);
      setSpeakingTurnId(turnId);
      audio.onplay = () => {
        if (seqTokenRef.current !== token) {
          audio.pause();
          return;
        }
        setActiveSpeaker(role);
        setSpeakingTurnId(turnId);
      };
      audio.onended = () => {
        if (settled || seqTokenRef.current !== token) return;
        settled = true;
        audioRef.current = null;
        setActiveSpeaker('idle');
        setSpeakingTurnId(null);
        onDone?.();
      };
      audio.onerror = triggerFallback;
      void audio.play().catch(triggerFallback);
    } catch {
      triggerFallback();
    }
  };

  const playStudioIntroAudio = () => {
    if (!voiceEnabled) return false;
    stopSpeech();
    if (clipPhase === 'intro' && scene.idleVideoUrl) {
      setClipPhase('idle');
    }
    const token = seqTokenRef.current;
    setSubtitle(scene.initialSpeech);
    setSubtitleSpeaker('patient');
    playClipOrFallback(
      scene.introAudioUrl,
      scene.initialSpeech,
      scene.sex,
      'patient',
      'intro',
      token,
    );
    return true;
  };

  const handleReplayTurn = (turn: EncounterTurn) => {
    if (turn.speaker === 'finding') return;
    stopSpeech();
    if (clipPhase === 'intro' && scene.idleVideoUrl) {
      setClipPhase('idle');
    }
    const token = seqTokenRef.current;
    const role = turn.speaker;
    const sex = role === 'doctor' ? doctorSex : (turn.voiceSex ?? scene.sex);
    const resolvedReplayAudioUrl =
      role === 'doctor'
        ? (() => {
            const matched = scene.questions.find(
              (q) => (q.doctorSpeech ?? q.label) === turn.text || q.label === turn.text,
            );
            return matched ? resolveDoctorAudioUrl(matched, doctorSex) : turn.audioUrl;
          })()
        : turn.audioUrl;
    setSubtitle(turn.text);
    setSubtitleSpeaker(role);
    if (role === 'patient' && turn.responseVideoUrl) {
      const hasAudio = turn.responseVideoHasAudio ?? true;
      setActiveSpeaker('patient');
      setSpeakingTurnId(turn.id);
      setActiveResponseVideo({
        url: turn.responseVideoUrl,
        hasAudio,
        turnId: turn.id,
        fallbackAudioUrl: turn.audioUrl,
        fallbackText: turn.text,
        token,
      });
      if (!hasAudio && voiceEnabled) {
        playClipOrFallback(turn.audioUrl, turn.text, sex, 'patient', turn.id, token);
      }
      return;
    }
    if (!voiceEnabled) return;
    playClipOrFallback(resolvedReplayAudioUrl, turn.text, sex, role, turn.id, token);
  };

  useEffect(() => {
    window.dispatchEvent(new Event('upms:stop-doctor-guide'));
    emitLive({
      eventType: 'encounter_started',
      currentStep: '1. Diálogo',
      label: `Inició Unidad ${scene.unitNumber} (${scene.patientName})`,
      detail: scene.chiefComplaint,
      severity: 'info',
      criticalDone: 0,
      distractorsCount: 0,
      examDone: 0,
      studiesCount: 0,
    });
    if (!scene.videoUrl && !scene.idleVideoUrl) {
      playStudioIntroAudio();
    }
    return () => stopSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.unitNumber, scene.videoUrl, scene.idleVideoUrl, scene.introAudioUrl]);

  const handleSelectQuestion = (option: PatientQuestionOption) => {
    stopSpeech();
    const token = seqTokenRef.current;
    const category = option.category ?? 'critical';

    const nextDistractors =
      category === 'distractor' && !distractorIds.includes(option.id)
        ? [...distractorIds, option.id]
        : distractorIds;
    const nextAsked =
      category !== 'distractor' && !askedIds.includes(option.id)
        ? [...askedIds, option.id]
        : askedIds;
    if (category === 'distractor') {
      if (!distractorIds.includes(option.id)) {
        setDistractorIds(nextDistractors);
      }
    } else if (!askedIds.includes(option.id)) {
      setAskedIds(nextAsked);
    }
    const nextCriticalCount = scene.questions.filter(
      (q) => (q.category ?? 'critical') === 'critical' && nextAsked.includes(q.id),
    ).length;
    emitLive({
      eventType: 'question_asked',
      currentStep: '1. Diálogo',
      label: category === 'distractor' ? `Distractor: ${option.label}` : option.label,
      detail: option.clinicalClue,
      severity: category === 'distractor' ? 'warn' : 'ok',
      criticalDone: nextCriticalCount,
      distractorsCount: nextDistractors.length,
    });

    const now = Date.now();
    const doctorTurnId = `d-${now}`;
    const patientTurnId = `p-${now + 1}`;
    const doctorText = option.doctorSpeech ?? option.label;
    const doctorAudioUrl = resolveDoctorAudioUrl(option, doctorSex);

    const doctorTurn: EncounterTurn = {
      id: doctorTurnId,
      speaker: 'doctor',
      text: doctorText,
      audioUrl: doctorAudioUrl,
      voiceSex: doctorSex,
    };

    const patientTurn: EncounterTurn = {
      id: patientTurnId,
      speaker: 'patient',
      text: option.patientReply,
      clue: option.clinicalClue,
      category,
      audioUrl: option.audioUrl,
      responseVideoUrl: option.responseVideoUrl,
      responseVideoHasAudio: option.responseVideoHasAudio ?? true,
      voiceSex: scene.sex,
    };

    const triggerPatientTurn = () => {
      if (seqTokenRef.current !== token) return;
      setCameraPreset(option.cameraPreset);
      setSubtitle(option.patientReply);
      setSubtitleSpeaker('patient');
      setTurns((prev) => [...prev, patientTurn]);

      if (option.responseVideoUrl) {
        const hasAudio = option.responseVideoHasAudio ?? true;
        setActiveSpeaker('patient');
        setSpeakingTurnId(patientTurnId);
        setActiveResponseVideo({
          url: option.responseVideoUrl,
          hasAudio,
          turnId: patientTurnId,
          fallbackAudioUrl: option.audioUrl,
          fallbackText: option.patientReply,
          token,
        });
        // If the lip-sync video already carries its own voice track, never overlap with .wav audio
        if (!hasAudio && voiceEnabled) {
          playClipOrFallback(
            option.audioUrl,
            option.patientReply,
            scene.sex,
            'patient',
            patientTurnId,
            token,
          );
        }
        return;
      }

      if (category === 'critical' && scene.reactionVideoUrl) {
        setClipPhase('reaction');
      } else if (scene.idleVideoUrl) {
        setClipPhase('idle');
      }
      if (!voiceEnabled) return;
      playClipOrFallback(
        option.audioUrl,
        option.patientReply,
        scene.sex,
        'patient',
        patientTurnId,
        token,
      );
    };

    if (!voiceEnabled) {
      setTurns((prev) => [...prev, doctorTurn, patientTurn]);
      setCameraPreset(option.cameraPreset);
      setSubtitle(option.patientReply);
      setSubtitleSpeaker('patient');
      return;
    }

    // Immediately exit intro video audio (parte1.mp4) so it NEVER talks over the Doctor
    if (clipPhase === 'intro' && scene.idleVideoUrl) {
      setClipPhase('idle');
    }

    // Step 1: Treating physician asks aloud first (distinct voice & color)
    setTurns((prev) => [...prev, doctorTurn]);
    setSubtitle(doctorText);
    setSubtitleSpeaker('doctor');

    playClipOrFallback(
      doctorAudioUrl,
      doctorText,
      doctorSex,
      'doctor',
      doctorTurnId,
      token,
      () => {
        // Step 2: Natural 260ms conversational beat, then patient responds with studio audio
        pauseTimerRef.current = window.setTimeout(triggerPatientTurn, 260);
      },
    );
  };

  const handleAuscultate = (point: PhysicalExamPoint) => {
    stopSpeech();
    const nextExamined = examinedIds.includes(point.id) ? examinedIds : [...examinedIds, point.id];
    if (!examinedIds.includes(point.id)) {
      setExaminedIds(nextExamined);
    }
    emitLive({
      eventType: 'exam_performed',
      currentStep: '2. Físico',
      label: `Examen físico: ${point.label}`,
      detail: point.finding,
      severity: point.isAbnormal ? 'info' : 'ok',
      examDone: nextExamined.length,
    });
    setCameraPreset(
      point.id === 'exam-airway'
        ? 'face'
        : point.id === 'exam-pulse'
          ? 'focal'
          : 'chest',
    );
    setAuscultatingId(point.id);
    if (scene.examVideoUrl) {
      seqTokenRef.current += 1;
      setActiveResponseVideo({
        url: scene.examVideoUrl,
        hasAudio: false,
        turnId: `exam-${point.id}`,
        label: `FÍSICO · ${point.label.toUpperCase()}`,
        fallbackText: point.finding,
        token: seqTokenRef.current,
      });
    }
    setTurns((prev) => [
      ...prev,
      {
        id: `ex-${Date.now()}`,
        speaker: 'doctor',
        text: `Auscultación / Examen físico: ${point.label} (${point.zone})`,
        voiceSex: doctorSex,
      },
      {
        id: `exf-${Date.now() + 1}`,
        speaker: 'finding',
        text: point.finding,
        category: point.isAbnormal ? 'critical' : 'secondary',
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

  const isPatientSpeaking = activeSpeaker === 'patient';

  const parsedBp = scene.bpText.split('/');
  const sbpNum = parseInt(parsedBp[0] ?? '110', 10) || 110;
  const dbpNum = parseInt(parsedBp[1] ?? '70', 10) || 70;
  const monitorVitals = createInitialPhysiology({
    hr: scene.heartRate,
    sbp: sbpNum,
    dbp: dbpNum,
    spo2: scene.spo2,
    rr: scene.respiratoryRate,
    etco2: 34,
    temp: 36.4,
    gcs: expectedGlasgow.total,
    rhythm: scene.heartRate >= 105 ? 'sinus_tachy' : 'sinus',
    capillaryRefillSec: scene.perfusionState === 'normal' ? 1.5 : 3.2,
  }).vitals;
  const monitorAlert = evaluateAlertLevel(monitorVitals);
  const latestTurns = turns.slice(-2);

  const TOOL_ORDER: ('anamnesis' | 'estetoscopio' | 'glasgow' | 'estudios' | 'diagnostico')[] = [
    'anamnesis',
    'estetoscopio',
    'glasgow',
    'estudios',
    'diagnostico',
  ];
  const TOOL_NEXT_LABEL: Record<typeof activeToolTab, string> = {
    anamnesis: 'Físico',
    estetoscopio: 'Glasgow',
    glasgow: 'Estudios',
    estudios: 'Diagnóstico',
    diagnostico: '',
  };
  const currentToolIdx = TOOL_ORDER.indexOf(activeToolTab);
  const nextToolId =
    currentToolIdx >= 0 && currentToolIdx < TOOL_ORDER.length - 1
      ? TOOL_ORDER[currentToolIdx + 1]
      : null;

  const goToTool = (toolId: typeof activeToolTab) => {
    setActiveToolTab(toolId);
    if (toolId === 'glasgow') {
      setCameraPreset('face');
      if (scene.glasgowVideoUrl) {
        seqTokenRef.current += 1;
        setActiveResponseVideo({
          url: scene.glasgowVideoUrl,
          hasAudio: false,
          turnId: 'gcs-tab-open',
          label: 'GLASGOW · EVALUACIÓN OCULAR/MOTORA',
          fallbackText: expectedGlasgow.eyeManeuverResult,
          token: seqTokenRef.current,
        });
      }
    } else if (toolId === 'estetoscopio') {
      setCameraPreset('chest');
    } else if (toolId === 'estudios') {
      setCameraPreset('focal');
    } else if (toolId === 'anamnesis') {
      setCameraPreset('overview');
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex flex-col bg-[#07170e]">
      <div className="flex h-full w-full flex-col overflow-hidden bg-[#07170e]">
        {/* Minimal Top Header (Zero right-edge clipping) */}
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#0d2e1c] px-3 py-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="shrink-0 border border-[#c5a059]/70 bg-[#c5a059]/15 px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#e2c275]">
              U{String(scene.unitNumber).padStart(2, '0')}
            </span>
            <h2 className="font-heading min-w-0 truncate text-xs font-bold text-white sm:text-sm">
              {scene.patientName} · {scene.age}a
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <div
              title="Tiempo en cabina"
              className={`inline-flex items-center gap-1 border px-2 py-1 font-mono-tech text-[11px] font-bold ${
                elapsedSec >= 180
                  ? 'border-amber-400/60 bg-amber-950/60 text-amber-300'
                  : 'border-white/15 bg-[#07170e] text-[#e2c275]'
              }`}
            >
              <Clock className="h-3 w-3" />
              {formatElapsed(elapsedSec)}
            </div>

            <div className="hidden items-center border border-[#c5a059]/40 bg-[#07170e] sm:flex">
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  onChangeStudentSex?.('M');
                }}
                className={`px-2 py-1 font-mono-tech text-[10px] font-bold ${
                  doctorSex === 'M' ? 'bg-[#c5a059] text-[#07170e]' : 'text-[#a1b2a8] hover:text-white'
                }`}
              >
                M
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  onChangeStudentSex?.('F');
                }}
                className={`px-2 py-1 font-mono-tech text-[10px] font-bold ${
                  doctorSex === 'F' ? 'bg-[#c5a059] text-[#07170e]' : 'text-[#a1b2a8] hover:text-white'
                }`}
              >
                F
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !voiceEnabled;
                setVoiceEnabled(next);
                if (!next) stopSpeech();
              }}
              title={voiceEnabled ? 'Silenciar voz' : 'Activar voz'}
              className="flex h-8 w-8 items-center justify-center border border-white/20 bg-[#07170e] text-white hover:border-[#c5a059]"
            >
              {voiceEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#a1b2a8]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              title="Guía animada de uso (sin spoilers)"
              className="inline-flex h-8 items-center gap-1 border border-[#c5a059]/55 bg-[#07170e] px-2.5 font-mono-tech text-[10px] font-bold text-[#e2c275] uppercase hover:bg-[#c5a059] hover:text-[#07170e]"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Guía</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              aria-label="Cerrar escena clínica"
              className="flex h-8 w-8 items-center justify-center border border-white/25 text-white hover:border-[#c5a059]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Main 3-Zone Workspace */}
        <div className="kiosk-stack kiosk-scroll-parent grid min-h-0 flex-1 overflow-y-auto xl:grid-cols-12 xl:overflow-hidden">
          {/* ZONE 1 + ZONE 2: CLEAN VIDEO + LIVE MONITOR */}
          <div className="kiosk-col-full flex shrink-0 flex-col border-b border-white/10 bg-[#040c07] xl:col-span-7 xl:min-h-0 xl:border-r xl:border-b-0">
            {/* ZONE 1: Pure 16:9 Patient Video with compact floating subtitle */}
            <div className="kiosk-video-stage relative aspect-video max-h-[36vh] w-full shrink-0 bg-black xl:aspect-auto xl:max-h-none xl:min-h-0 xl:flex-1">
              <PatientVideoStage
                scene={scene}
                isSpeakingFallback={isPatientSpeaking}
                cameraPreset={cameraPreset}
                clipPhase={clipPhase}
                overrideVideoUrl={activeResponseVideo?.url ?? null}
                overrideVideoLabel={activeResponseVideo?.label ?? null}
                overrideVideoToken={activeResponseVideo?.token}
                overrideVideoHasAudio={activeResponseVideo?.hasAudio ?? true}
                onOverrideVideoEnded={() => {
                  const finished = activeResponseVideo;
                  setActiveResponseVideo(null);
                  if (finished && seqTokenRef.current === finished.token && finished.hasAudio) {
                    setActiveSpeaker('idle');
                    setSpeakingTurnId(null);
                  }
                }}
                onOverrideVideoError={() => {
                  const failed = activeResponseVideo;
                  setActiveResponseVideo(null);
                  if (!failed || seqTokenRef.current !== failed.token) return;
                  if (scene.reactionVideoUrl) setClipPhase('reaction');
                  if (voiceEnabled && failed.hasAudio) {
                    playClipOrFallback(
                      failed.fallbackAudioUrl,
                      failed.fallbackText,
                      scene.sex,
                      'patient',
                      failed.turnId,
                      failed.token,
                    );
                  }
                }}
                forceMuted={
                  !voiceEnabled ||
                  auscultatingId !== null ||
                  (activeResponseVideo
                    ? !activeResponseVideo.hasAudio
                    : activeSpeaker !== 'idle' || clipPhase !== 'intro')
                }
                onVideoAudioStart={stopSpeech}
                onClipPhaseChange={setClipPhase}
              />

              {subtitle && (
                <div className="pointer-events-none absolute right-3 bottom-12 left-3 z-10 flex justify-center">
                  <div
                    className={`max-w-xl border px-3 py-1.5 text-center text-xs backdrop-blur-md ${
                      subtitleSpeaker === 'doctor'
                        ? 'border-[#c5a059]/60 bg-[#07170e]/85 text-[#fde68a]'
                        : 'border-white/20 bg-black/80 text-white'
                    }`}
                  >
                    <span className="mr-1.5 font-mono-tech text-[10px] font-bold uppercase opacity-80">
                      {subtitleSpeaker === 'doctor' ? `${doctorRoleLabel}:` : `${scene.patientName}:`}
                    </span>
                    <span className="italic">“{subtitle}”</span>
                  </div>
                </div>
              )}
            </div>

            {/* ZONE 2: Calm Clinical Monitor Strip (ECG/Pleth + Numeric Vitals) */}
            <div className="grid shrink-0 grid-cols-12 border-t border-white/10 bg-[#040d08]">
              <div className="col-span-7 border-r border-white/10 sm:col-span-8">
                <VitalMonitorCanvas
                  compact
                  vitals={monitorVitals}
                  alertLevel={monitorAlert}
                  running
                  audioEnabled={false}
                />
              </div>
              <div className="col-span-5 grid grid-cols-2 gap-1.5 p-2 font-mono-tech sm:col-span-4">
                <div className="flex flex-col justify-center border border-white/10 bg-[#07170e] px-2.5 py-1.5">
                  <span className="text-[9px] text-[#a1b2a8]">FC (LPM)</span>
                  <span
                    className={`text-lg font-bold leading-tight ${
                      scene.heartRate >= 115 ? 'text-[#ff5a64]' : 'text-emerald-400'
                    }`}
                  >
                    {scene.heartRate}
                  </span>
                </div>
                <div className="flex flex-col justify-center border border-white/10 bg-[#07170e] px-2.5 py-1.5">
                  <span className="text-[9px] text-[#a1b2a8]">PA (MMHG)</span>
                  <span className="text-sm font-bold leading-tight text-amber-300">
                    {scene.bpText.replace(' mmHg', '')}
                  </span>
                </div>
                <div className="flex flex-col justify-center border border-white/10 bg-[#07170e] px-2.5 py-1.5">
                  <span className="text-[9px] text-[#a1b2a8]">SpO₂ (%)</span>
                  <span
                    className={`text-lg font-bold leading-tight ${
                      scene.spo2 < 94 ? 'text-[#ff5a64]' : 'text-cyan-300'
                    }`}
                  >
                    {scene.spo2}%
                  </span>
                </div>
                <div className="flex flex-col justify-center border border-white/10 bg-[#07170e] px-2.5 py-1.5">
                  <span className="text-[9px] text-[#a1b2a8]">FR (RPM)</span>
                  <span
                    className={`text-lg font-bold leading-tight ${
                      scene.respiratoryRate >= 24 ? 'text-amber-300' : 'text-white'
                    }`}
                  >
                    {scene.respiratoryRate}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ZONE 3: FOCUSED SINGLE-TOOL WORKSPACE + CLEAN 5-ICON BOTTOM DOCK */}
          <div className="kiosk-col-full flex min-h-[320px] flex-1 flex-col justify-between bg-[#07170e] xl:col-span-5 xl:min-h-0">
            <div className="min-h-[200px] flex-1 overflow-y-auto p-4 xl:min-h-0">
              {showStartNudge && (
                <div className="mb-3 border border-[#e2c275]/60 bg-[#c5a059]/15 px-3 py-2 text-xs text-[#fde68a]">
                  Tocá una herramienta abajo o formulá tu primera pregunta al paciente.
                </div>
              )}

              {activeToolTab === 'anamnesis' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] font-bold tracking-wider text-[#e2c275] uppercase">
                      1. Diálogo ({criticalDone}/{criticalTotal} claves)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowChatHistory((v) => !v)}
                      className="inline-flex items-center gap-1 border border-white/20 bg-[#0d2e1c] px-2.5 py-1 font-mono-tech text-[10px] text-[#e2c275] hover:border-[#c5a059]"
                    >
                      <History className="h-3 w-3" />
                      {showChatHistory ? 'Ocultar historial' : `Historial (${turns.length})`}
                    </button>
                  </div>

                  {showChatHistory ? (
                    <div className="max-h-52 space-y-2 overflow-y-auto border border-white/10 bg-[#040d08] p-3">
                      {turns.map((turn) => (
                        <div
                          key={turn.id}
                          className={`border-l-2 p-2 text-xs ${
                            turn.speaker === 'doctor'
                              ? 'border-[#e2c275] bg-[#0e3520]/60 text-white'
                              : turn.speaker === 'finding'
                                ? 'border-cyan-400 bg-[#0d1f2b]/70 text-cyan-100'
                                : 'border-[#ff5a64] bg-[#211319]/70 text-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px] opacity-80">
                            <span>
                              {turn.speaker === 'doctor'
                                ? doctorRoleLabel
                                : turn.speaker === 'finding'
                                  ? 'Hallazgo'
                                  : scene.patientName}
                            </span>
                            {turn.speaker !== 'finding' && (
                              <button
                                type="button"
                                onClick={() => handleReplayTurn(turn)}
                                className="text-[#e2c275] hover:underline"
                              >
                                Escuchar
                              </button>
                            )}
                          </div>
                          <p className="mt-0.5">{turn.text}</p>
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </div>
                  ) : (
                    latestTurns.length > 0 && (
                      <div className="border border-white/10 bg-[#040d08] p-3 text-xs">
                        {latestTurns.map((t) => (
                          <p key={t.id} className="mt-1 first:mt-0 text-slate-200">
                            <strong className="text-[#e2c275]">
                              {t.speaker === 'doctor' ? 'Médico' : t.speaker === 'finding' ? 'Hallazgo' : scene.patientName}:
                            </strong>{' '}
                            {t.text}
                          </p>
                        ))}
                      </div>
                    )
                  )}

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {scene.questions.map((q) => {
                    const asked = askedIds.includes(q.id);
                    const isUsedDistractor = distractorIds.includes(q.id);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => handleSelectQuestion(q)}
                        className={`flex min-h-[46px] items-start justify-between gap-2.5 border px-3.5 py-2.5 text-left text-[12.5px] leading-snug transition-colors ${
                          isUsedDistractor
                            ? 'border-amber-400/55 bg-amber-950/45 text-amber-200'
                            : asked
                              ? 'border-emerald-400/55 bg-emerald-950/55 text-emerald-200'
                              : 'border-white/20 bg-[#07170e] text-white hover:border-[#c5a059] hover:bg-[#102d1d] hover:text-[#e2c275]'
                        }`}
                      >
                        <span>{q.label}</span>
                        {asked && <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                      </button>
                    );
                  })}
                  </div>
                </div>
              )}

              {activeToolTab === 'estetoscopio' && (
                <div className="max-h-72 overflow-y-auto pr-1">
                  <StethoscopeBodyMap
                    examPoints={examPoints}
                    examinedIds={examinedIds}
                    auscultatingId={auscultatingId}
                    onAuscultate={handleAuscultate}
                  />
                </div>
              )}

              {activeToolTab === 'glasgow' && (
                <div className="max-h-60 space-y-2.5 overflow-y-auto pr-1 text-xs">
                  {/* Interactive Stimulus Maneuvers (Observe first, then score) */}
                  <div className="border border-[#c5a059]/35 bg-[#07170e] p-2.5">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono-tech text-[10px] tracking-wider text-[#c5a059] uppercase">
                        1 · Ejecutar Maniobras Neurológicas
                      </p>
                      <p
                        className={`font-mono-tech text-[11px] font-bold uppercase ${
                          currentGlasgowTotal <= 8
                            ? 'text-[#ff5c66]'
                            : currentGlasgowTotal <= 12
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                        }`}
                      >
                        GCS {currentGlasgowTotal}/15 · O{glasgowEye} V{glasgowVerbal} M{glasgowMotor} · {currentGlasgowSeverity}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      {[
                        {
                          key: 'eye' as const,
                          label: 'Estímulo Ocular',
                          preset: 'face' as CameraPreset,
                          note: expectedGlasgow.eyeManeuverResult,
                        },
                        {
                          key: 'verbal' as const,
                          label: 'Estímulo Verbal',
                          preset: 'face' as CameraPreset,
                          note: expectedGlasgow.verbalManeuverResult,
                        },
                        {
                          key: 'motor' as const,
                          label: 'Estímulo Motor',
                          preset: 'overview' as CameraPreset,
                          note: expectedGlasgow.motorManeuverResult,
                        },
                      ].map((m) => {
                        const done = testedGlasgowSteps[m.key];
                        return (
                          <button
                            key={m.key}
                            type="button"
                            onClick={() => {
                              setTestedGlasgowSteps((prev) => ({ ...prev, [m.key]: true }));
                              setActiveManeuverNote(m.note);
                              setCameraPreset(m.preset);
                              const clipUrl =
                                m.key === 'eye'
                                  ? (scene.glasgowOcularVideoUrl ?? scene.glasgowVideoUrl)
                                  : m.key === 'verbal'
                                    ? (scene.glasgowVerbalVideoUrl ?? scene.glasgowVideoUrl)
                                    : (scene.glasgowMotorVideoUrl ?? scene.glasgowVideoUrl);
                              const hasSpeechAudio =
                                m.key === 'verbal' && Boolean(scene.glasgowVerbalVideoUrl);
                              if (clipUrl) {
                                seqTokenRef.current += 1;
                                setActiveResponseVideo({
                                  url: clipUrl,
                                  hasAudio: hasSpeechAudio,
                                  turnId: `gcs-maneuver-${m.key}`,
                                  label: `GLASGOW · ESTÍMULO ${m.label.toUpperCase()}`,
                                  fallbackText: m.note,
                                  token: seqTokenRef.current,
                                });
                              } else {
                                setClipPhase('reaction');
                              }
                            }}
                            className={`border px-2 py-1.5 font-mono-tech text-[10px] font-bold uppercase transition-colors ${
                              done
                                ? 'border-emerald-400/60 bg-emerald-950/45 text-emerald-200'
                                : 'border-[#c5a059]/50 bg-[#0d2e1c] text-[#e2c275] hover:border-[#e2c275]'
                            }`}
                          >
                            {done ? `✓ ${m.label}` : m.label}
                          </button>
                        );
                      })}
                    </div>

                    <p className="mt-2 border-t border-white/10 pt-2 text-[11px] leading-relaxed text-[#d7e2dc]">
                      {activeManeuverNote ??
                        'Ejecute cada maniobra y la linterna pupilar para observar la respuesta del paciente antes de puntuar.'}
                    </p>
                  </div>

                  {/* Interactive Pupil Penlight Exam */}
                  <GlasgowPupilLight
                    reaction={expectedGlasgow.pupilReaction}
                    onExamined={() =>
                      setTestedGlasgowSteps((prev) => ({ ...prev, pupils: true }))
                    }
                  />

                  <div className="space-y-1.5">
                    <div>
                      <p className="mb-1 font-mono-tech text-[10px] text-[#a1b2a8] uppercase">
                        Apertura Ocular (1–4)
                      </p>
                      <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
                        {GLASGOW_EYE_OPTIONS.map((opt) => (
                          <button
                            key={opt.score}
                            type="button"
                            onClick={() => setGlasgowEye(opt.score)}
                            className={`border px-2 py-1 text-left font-mono-tech text-[10px] transition-colors ${
                              glasgowEye === opt.score
                                ? 'border-[#c5a059] bg-[#c5a059]/25 text-[#e2c275]'
                                : 'border-white/15 bg-[#07170e] text-[#c7d3cc] hover:border-white/35'
                            }`}
                          >
                            {opt.shortLabel}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-1 font-mono-tech text-[10px] text-[#a1b2a8] uppercase">
                        Respuesta Verbal (1–5)
                      </p>
                      <div className="grid grid-cols-2 gap-1 sm:grid-cols-5">
                        {GLASGOW_VERBAL_OPTIONS.map((opt) => (
                          <button
                            key={opt.score}
                            type="button"
                            onClick={() => setGlasgowVerbal(opt.score)}
                            className={`border px-2 py-1 text-left font-mono-tech text-[10px] transition-colors ${
                              glasgowVerbal === opt.score
                                ? 'border-[#c5a059] bg-[#c5a059]/25 text-[#e2c275]'
                                : 'border-white/15 bg-[#07170e] text-[#c7d3cc] hover:border-white/35'
                            }`}
                          >
                            {opt.shortLabel}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-1 font-mono-tech text-[10px] text-[#a1b2a8] uppercase">
                        Respuesta Motora (1–6)
                      </p>
                      <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                        {GLASGOW_MOTOR_OPTIONS.map((opt) => (
                          <button
                            key={opt.score}
                            type="button"
                            onClick={() => setGlasgowMotor(opt.score)}
                            className={`border px-2 py-1 text-left font-mono-tech text-[10px] transition-colors ${
                              glasgowMotor === opt.score
                                ? 'border-[#c5a059] bg-[#c5a059]/25 text-[#e2c275]'
                                : 'border-white/15 bg-[#07170e] text-[#c7d3cc] hover:border-white/35'
                            }`}
                          >
                            {opt.shortLabel}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-1 font-mono-tech text-[10px] text-[#a1b2a8] uppercase">
                        Reflejo Pupilar
                      </p>
                      <div className="grid grid-cols-2 gap-1">
                        {PUPIL_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setGlasgowPupils(opt.id)}
                            className={`border px-2 py-1 text-left text-[11px] transition-colors ${
                              glasgowPupils === opt.id
                                ? 'border-[#c5a059] bg-[#c5a059]/25 text-[#e2c275]'
                                : 'border-white/15 bg-[#07170e] text-[#c7d3cc] hover:border-white/35'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const evalRes = evaluateGlasgowSubmission(expectedGlasgow, {
                          eye: glasgowEye,
                          verbal: glasgowVerbal,
                          motor: glasgowMotor,
                          pupils: glasgowPupils,
                        });
                        setGlasgowResult(evalRes);
                        setCameraPreset('face');
                        emitLive({
                          eventType: 'glasgow_submitted',
                          currentStep: '3. Glasgow',
                          label: `Glasgow registrado: ${evalRes.submittedTotal}/15 (esperado ${evalRes.expectedTotal}/15)`,
                          detail: evalRes.feedback,
                          severity:
                            evalRes.isWithinOnePoint && evalRes.pupilsCorrect ? 'ok' : 'warn',
                          glasgowTotal: evalRes.submittedTotal,
                          glasgowExpected: evalRes.expectedTotal,
                          glasgowExact: evalRes.isExactMatch && evalRes.pupilsCorrect,
                        });
                        const pupilLabel =
                          PUPIL_OPTIONS.find((p) => p.id === glasgowPupils)?.label ?? glasgowPupils;
                        setTurns((prev) => [
                          ...prev,
                          {
                            id: `gcs-doc-${Date.now()}`,
                            speaker: 'doctor',
                            text: `Evaluación neurológica Glasgow: O${glasgowEye} V${glasgowVerbal} M${glasgowMotor} = ${evalRes.submittedTotal}/15 · Pupilas: ${pupilLabel}.`,
                            voiceSex: doctorSex,
                          },
                          {
                            id: `gcs-res-${Date.now() + 1}`,
                            speaker: 'finding',
                            text: evalRes.feedback,
                            clue: evalRes.clinicalClue,
                          },
                        ]);
                      }}
                      className="border border-[#c5a059] bg-[#c5a059]/25 px-3.5 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider text-[#e2c275] uppercase transition-colors hover:bg-[#c5a059]/35"
                    >
                      Registrar Escala de Glasgow ({currentGlasgowTotal}/15)
                    </button>

                    {glasgowResult && (
                      <span
                        className={`font-mono-tech text-[10px] font-bold uppercase ${
                          glasgowResult.isExactMatch && glasgowResult.pupilsCorrect
                            ? 'text-emerald-300'
                            : glasgowResult.isWithinOnePoint && glasgowResult.pupilsCorrect
                              ? 'text-[#e2c275]'
                              : 'text-amber-300'
                        }`}
                      >
                        {glasgowResult.isExactMatch && glasgowResult.pupilsCorrect
                          ? '✓ Puntuación exacta'
                          : `Esperado: ${glasgowResult.expectedTotal}/15`}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {activeToolTab === 'estudios' && (
                <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {diagnosticStudies.map((st) => {
                      const done = orderedLabIds.includes(st.id);
                      const isSelected = activeStudyId === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            const nextLabs = done ? orderedLabIds : [...orderedLabIds, st.id];
                            if (!done) setOrderedLabIds(nextLabs);
                            setActiveStudyId(st.id);
                            setCameraPreset('focal');
                            if (scene.studyVideoUrl) {
                              seqTokenRef.current += 1;
                              setActiveResponseVideo({
                                url: scene.studyVideoUrl,
                                hasAudio: false,
                                turnId: `study-${st.id}`,
                                label: `TOMA DE ESTUDIO · ${st.tag}`,
                                fallbackText: st.result,
                                token: seqTokenRef.current,
                              });
                            }
                            emitLive({
                              eventType: 'study_ordered',
                              currentStep: '4. Estudios',
                              label: `Estudio solicitado: ${st.label}`,
                              detail: st.result,
                              severity: 'info',
                              studiesCount: nextLabs.length,
                            });
                            if (!done) {
                              setTurns((prev) => [
                                ...prev,
                                {
                                  id: `st-${Date.now()}`,
                                  speaker: 'doctor',
                                  text: `Solicitar estudio: ${st.label}`,
                                  voiceSex: doctorSex,
                                },
                                {
                                  id: `str-${Date.now() + 1}`,
                                  speaker: 'finding',
                                  text: st.result,
                                  clue: `Resultado ${st.tag} · Visor gráfico disponible.`,
                                },
                              ]);
                            }
                          }}
                          className={`flex min-h-[46px] items-center justify-between gap-2 border px-3.5 py-2.5 text-left text-xs transition-colors ${
                            isSelected
                              ? 'border-cyan-400 bg-cyan-950/55 text-white'
                              : done
                                ? 'border-emerald-400/50 bg-emerald-950/40 text-emerald-200'
                                : 'border-white/20 bg-[#07170e] text-white hover:border-[#c5a059] hover:text-[#e2c275]'
                          }`}
                        >
                          <div>
                            <p className="font-semibold">{st.label}</p>
                            <p className="font-mono-tech text-[10px] text-[#a1b2a8]">{st.tag}</p>
                          </div>
                          <FileSearch className="h-4 w-4 shrink-0 text-[#c5a059]" />
                        </button>
                      );
                    })}
                  </div>

                  {(() => {
                    const selectedStudy =
                      diagnosticStudies.find((s) => s.id === activeStudyId) ??
                      diagnosticStudies.find((s) => orderedLabIds.includes(s.id));
                    return selectedStudy ? (
                      <DiagnosticStudyViewer study={selectedStudy} scene={scene} />
                    ) : null;
                  })()}
                </div>
              )}

              {activeToolTab === 'diagnostico' && (
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {differentialOptions.map((dx) => {
                    const picked = selectedDxId === dx.id;
                    return (
                      <button
                        key={dx.id}
                        type="button"
                        onClick={() => {
                          setSelectedDxId(dx.id);
                          emitLive({
                            eventType: 'diagnosis_submitted',
                            currentStep: '5. Dx',
                            label: dx.correct
                              ? `Dx correcto: ${dx.label}`
                              : `Dx incorrecto: ${dx.label}`,
                            detail: dx.feedback,
                            severity: dx.correct ? 'ok' : 'danger',
                            dxLabel: dx.label,
                            dxCorrect: dx.correct,
                          });
                          setTurns((prev) => [
                            ...prev,
                            {
                              id: `dx-${Date.now()}`,
                              speaker: 'doctor',
                              text: `Hipótesis diagnóstica: ${dx.label}`,
                              voiceSex: doctorSex,
                            },
                            {
                              id: `dxf-${Date.now() + 1}`,
                              speaker: 'finding',
                              text: dx.feedback,
                              category: dx.correct ? 'critical' : 'distractor',
                              clue: dx.correct
                                ? 'Apto para pasar a estabilización.'
                                : 'Reevalúe los signos vitales y el examen físico.',
                            },
                          ]);
                        }}
                        className={`w-full border px-3 py-2.5 text-left text-xs transition-colors ${
                          picked
                            ? dx.correct
                              ? 'border-emerald-400 bg-emerald-950/50 text-emerald-200'
                              : 'border-[#ff2e3b] bg-[#ff2e3b]/20 text-red-200'
                            : 'border-white/20 bg-[#07170e] text-white hover:border-[#c5a059]'
                        }`}
                      >
                        {dx.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Clean Bottom Icon-First Dock + Action Bar */}
            <div className="shrink-0 border-t border-white/12 bg-[#0a2014] px-3 py-2.5">
              <div className="grid grid-cols-5 gap-2">
                {[
                  {
                    id: 'anamnesis' as const,
                    label: 'Diálogo',
                    badge: `${criticalDone}/${criticalTotal}`,
                    icon: MessageSquare,
                  },
                  {
                    id: 'estetoscopio' as const,
                    label: 'Físico',
                    badge: `${examinedIds.length}/${examPoints.length}`,
                    icon: Stethoscope,
                  },
                  {
                    id: 'glasgow' as const,
                    label: 'Glasgow',
                    badge: glasgowResult ? `${glasgowResult.submittedTotal}` : 'O·V·M',
                    icon: Brain,
                  },
                  {
                    id: 'estudios' as const,
                    label: 'Estudios',
                    badge: `${orderedLabIds.length}`,
                    icon: FileSearch,
                  },
                  {
                    id: 'diagnostico' as const,
                    label: 'Dx',
                    badge: selectedDxId ? '✓' : '—',
                    icon: ClipboardCheck,
                  },
                ].map((tool) => {
                  const Icon = tool.icon;
                  const active = activeToolTab === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => goToTool(tool.id)}
                      className={`flex min-h-[52px] flex-col items-center justify-center gap-1 border px-1.5 py-1.5 transition-colors ${
                        active
                          ? 'border-[#c5a059] bg-[#c5a059]/25 text-[#e2c275]'
                          : 'border-white/12 bg-[#07170e] text-[#a1b2a8] hover:border-white/30 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="font-mono-tech text-[10px] font-bold uppercase leading-none">
                        {tool.label}
                      </span>
                      <span className="font-mono-tech text-[9px] opacity-75 leading-none">
                        {tool.badge}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      onClose();
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1 border border-white/20 bg-[#07170e] px-2.5 py-1.5 font-mono-tech text-[10px] text-[#a1b2a8] uppercase hover:border-[#c5a059] hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Salir
                  </button>
                  <button
                    type="button"
                    onClick={onOpenStudentModal}
                    title={studentProfile.name}
                    className="inline-flex min-h-[38px] items-center gap-1 border border-white/20 bg-[#07170e] px-2.5 py-1.5 font-mono-tech text-[10px] text-[#e2c275] hover:border-[#c5a059]"
                  >
                    <UserCheck className="h-3.5 w-3.5 shrink-0" />
                    <span className="max-w-[90px] truncate">{studentProfile.name}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {nextToolId && (
                    <button
                      type="button"
                      onClick={() => goToTool(nextToolId)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#c5a059] bg-[#c5a059]/20 px-3 py-1.5 font-mono-tech text-[10px] font-bold text-[#e2c275] uppercase transition-colors hover:bg-[#c5a059] hover:text-[#07170e]"
                    >
                      <span>Siguiente: {TOOL_NEXT_LABEL[activeToolTab]}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      emitLive({
                        eventType: 'encounter_completed',
                        currentStep: 'Finalizado',
                        label: `Pasó a simulador (${scene.scenarioMode.toUpperCase()})`,
                        severity: 'ok',
                      });
                      stopSpeech();
                      onClose();
                      onLaunchSimulator(scene.scenarioMode, scene.scenarioId);
                    }}
                    className="btn-editorial btn-editorial-red min-h-[40px] !px-3.5 !py-2 !text-[10.5px]"
                  >
                    {scene.scenarioMode === 'march' ? (
                      <>
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" /> Ir a MARCH
                      </>
                    ) : (
                      <>
                        <Activity className="h-3.5 w-3.5 shrink-0" /> Ir a Sala Roja
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ModuleInteractionGuideModal
        open={guideOpen}
        context="patient-encounter"
        moduleLabel={`Unidad ${String(scene.unitNumber).padStart(2, '0')} · ${scene.patientName}`}
        onClose={() => setGuideOpen(false)}
      />
    </div>
  );
}
