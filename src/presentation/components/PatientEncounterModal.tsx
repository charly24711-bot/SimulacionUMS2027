import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSearch,
  ShieldAlert,
  Sparkles,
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
import type { StudentProfile, StudentSex } from '../../application/storage';
import { PatientVideoStage, type CameraPreset, type VideoClipPhase } from './PatientVideoStage';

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
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [activeSpeaker, setActiveSpeaker] = useState<'idle' | 'doctor' | 'patient'>('idle');
  const [speakingTurnId, setSpeakingTurnId] = useState<string | null>(null);
  const [subtitle, setSubtitle] = useState(scene.initialSpeech);
  const [subtitleSpeaker, setSubtitleSpeaker] = useState<'doctor' | 'patient'>('patient');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [askedIds, setAskedIds] = useState<string[]>([]);
  const [distractorIds, setDistractorIds] = useState<string[]>([]);
  const [examinedIds, setExaminedIds] = useState<string[]>([]);
  const [orderedLabIds, setOrderedLabIds] = useState<string[]>([]);
  const [selectedDxId, setSelectedDxId] = useState<string | null>(null);
  const [activeToolTab, setActiveToolTab] = useState<
    'anamnesis' | 'estetoscopio' | 'estudios' | 'diagnostico'
  >('anamnesis');
  const [auscultatingId, setAuscultatingId] = useState<string | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [clipPhase, setClipPhase] = useState<VideoClipPhase>('intro');
  const [activeResponseVideo, setActiveResponseVideo] = useState<{
    url: string;
    hasAudio: boolean;
    turnId: string;
    fallbackAudioUrl?: string;
    fallbackText: string;
    token: number;
  } | null>(null);

  const doctorSex: StudentSex = studentProfile.sex;
  const doctorRoleLabel = doctorSex === 'F' ? 'Médica Tratante' : 'Médico Tratante';

  const diagnosticStudies = [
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

  const differentialOptions = [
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

  const [turns, setTurns] = useState<EncounterTurn[]>([
    {
      id: 'intro',
      speaker: 'patient',
      text: scene.initialSpeech,
      clue: `Motivo de consulta: ${scene.chiefComplaint}`,
      audioUrl: scene.introAudioUrl,
      voiceSex: scene.sex,
    },
  ]);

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
    const sex = turn.voiceSex ?? (role === 'doctor' ? doctorSex : scene.sex);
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
    playClipOrFallback(turn.audioUrl, turn.text, sex, role, turn.id, token);
  };

  useEffect(() => {
    window.dispatchEvent(new Event('upms:stop-doctor-guide'));
    if (!scene.videoUrl) {
      playStudioIntroAudio();
    }
    return () => stopSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.unitNumber, scene.videoUrl, scene.introAudioUrl]);

  const handleSelectQuestion = (option: PatientQuestionOption) => {
    stopSpeech();
    const token = seqTokenRef.current;
    const category = option.category ?? 'critical';

    if (category === 'distractor') {
      if (!distractorIds.includes(option.id)) {
        setDistractorIds((prev) => [...prev, option.id]);
      }
    } else if (!askedIds.includes(option.id)) {
      setAskedIds((prev) => [...prev, option.id]);
    }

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
  const isDoctorSpeaking = activeSpeaker === 'doctor';

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-1.5 sm:p-2.5">
      <div className="flex h-[96vh] w-full flex-col overflow-hidden border border-[#c5a059]/55 bg-[#07170e] shadow-2xl">
        {/* Top Modal Header (22" 1080p optimized) */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 bg-[#0d2e1c] px-5 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="border border-[#c5a059] bg-[#c5a059]/20 px-2.5 py-0.5 font-mono-tech text-[11px] font-bold text-[#e2c275]">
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

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Live Consultation Stopwatch */}
            <div
              title="Tiempo transcurrido de evaluación en cabina"
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono-tech text-xs font-bold ${
                elapsedSec >= 180
                  ? 'border-amber-400/60 bg-amber-950/60 text-amber-300'
                  : 'border-white/15 bg-[#07170e] text-[#e2c275]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {formatElapsed(elapsedSec)}
            </div>

            {/* Treating Doctor Gender Voice Switch (synced with student registration) */}
            <div className="flex items-center border border-[#c5a059]/45 bg-[#07170e]">
              <button
                type="button"
                onClick={onOpenStudentModal}
                title="Editar registro del alumno"
                className="inline-flex items-center gap-1.5 border-r border-white/12 px-2.5 py-1 font-mono-tech text-[10px] text-[#a1b2a8] hover:text-white"
              >
                <UserCheck className="h-3 w-3 text-[#c5a059]" />
                <span className="max-w-[130px] truncate">{studentProfile.name}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeStudentSex?.('M')}
                className={`px-2 py-1 font-mono-tech text-[10px] font-bold uppercase transition-colors ${
                  doctorSex === 'M'
                    ? 'bg-[#c5a059] text-[#07170e]'
                    : 'text-[#a1b2a8] hover:text-white'
                }`}
              >
                Voz M
              </button>
              <button
                type="button"
                onClick={() => onChangeStudentSex?.('F')}
                className={`px-2 py-1 font-mono-tech text-[10px] font-bold uppercase transition-colors ${
                  doctorSex === 'F'
                    ? 'bg-[#c5a059] text-[#07170e]'
                    : 'text-[#a1b2a8] hover:text-white'
                }`}
              >
                Voz F
              </button>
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
          </div>
        </header>

        {/* Main Split: Video Stage (Left 7 cols) + Differentiated Dialogue & Tools (Right 5 cols) */}
        <div className="grid min-h-0 flex-1 overflow-hidden lg:grid-cols-12">
          {/* LEFT 7 COLS: VIDEO STAGE */}
          <div className="flex min-h-0 flex-col border-b border-white/10 bg-black lg:col-span-7 lg:border-r lg:border-b-0">
            {/* Patient Live Vitals HUD Strip */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#07170e] px-4 py-2 font-mono-tech text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#ff2e3b]" />
                <strong className="text-white">
                  {scene.patientName} ({scene.age} años · {scene.sex})
                </strong>
              </div>
              <div className="flex flex-wrap gap-3 text-[11px]">
                <span className="text-emerald-400">FC {scene.heartRate}</span>
                <span className="text-amber-300">PA {scene.bpText}</span>
                <span className="text-cyan-300">SpO₂ {scene.spo2}%</span>
                <span className="text-[#ff5a64]">FR {scene.respiratoryRate} rpm</span>
              </div>
            </div>

            <div className="min-h-0 flex-1">
              <PatientVideoStage
                scene={scene}
                isSpeakingFallback={isPatientSpeaking}
                cameraPreset={cameraPreset}
                clipPhase={clipPhase}
                overrideVideoUrl={activeResponseVideo?.url ?? null}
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
            </div>

            {/* Live Subtitle Bar synced to active speaker (Doctor vs Patient) */}
            <div
              className={`shrink-0 border-t px-5 py-3 transition-colors ${
                subtitleSpeaker === 'doctor'
                  ? 'border-[#c5a059]/60 bg-[#0e3520]'
                  : 'border-[#ff5a64]/45 bg-[#1b1116]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`flex items-center gap-2 font-mono-tech text-[11px] font-bold tracking-[0.16em] uppercase ${
                    subtitleSpeaker === 'doctor' ? 'text-[#e2c275]' : 'text-[#ff8e96]'
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      isDoctorSpeaking
                        ? 'animate-ping bg-[#e2c275]'
                        : isPatientSpeaking
                          ? 'animate-ping bg-[#ff5a64]'
                          : subtitleSpeaker === 'doctor'
                            ? 'bg-[#c5a059]'
                            : 'bg-[#ff5a64]'
                    }`}
                  />
                  {subtitleSpeaker === 'doctor'
                    ? `${doctorRoleLabel} ${isDoctorSpeaking ? '· Hablando...' : 'preguntó'}`
                    : `Paciente (${scene.patientName}) ${isPatientSpeaking ? '· Respondiendo...' : '· Relato'}`}
                </div>

                <div className="flex items-center gap-1.5">
                  {scene.introAudioUrl && (
                    <button
                      type="button"
                      onClick={() => playStudioIntroAudio()}
                      className="inline-flex items-center gap-1 border border-[#c5a059]/60 bg-[#07170e] px-2.5 py-1 font-mono-tech text-[11px] text-[#e2c275] hover:bg-[#c5a059] hover:text-[#07170e]"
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
                    className="inline-flex items-center gap-1 border border-white/25 bg-[#07170e] px-2.5 py-1 font-mono-tech text-[11px] text-white hover:border-[#c5a059]"
                  >
                    {voiceEnabled ? (
                      <>
                        <Volume2 className="h-3.5 w-3.5 text-emerald-400" /> Voz ON
                      </>
                    ) : (
                      <>
                        <VolumeX className="h-3.5 w-3.5 text-[#a1b2a8]" /> Voz OFF
                      </>
                    )}
                  </button>
                </div>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-white italic">“{subtitle}”</p>
            </div>
          </div>

          {/* RIGHT 5 COLS: DIFFERENTIATED DIALOGUE + CLINICAL WORKFLOW */}
          <div className="flex min-h-0 flex-col justify-between bg-[#07170e] lg:col-span-5">
            {/* Compact 4-step Clinical Progress Bar + Color Legend */}
            <div className="shrink-0 border-b border-white/12 bg-[#0a2115] px-4 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] tracking-[0.14em] uppercase">
                <span className="font-bold text-[#e2c275]">ANAMNESIS Y EXPLORACIÓN</span>
                <div className="flex items-center gap-2.5 text-[10px]">
                  <span className="inline-flex items-center gap-1 text-[#e2c275]">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#1b5e38] ring-1 ring-[#e2c275]" />
                    Médico
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#ff8e96]">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#3a1a22] ring-1 ring-[#ff5a64]" />
                    Paciente
                  </span>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-4 gap-1.5 font-mono-tech text-[10px]">
                <span
                  className={`border px-2 py-0.5 text-center ${
                    criticalDone >= criticalTotal
                      ? 'border-emerald-400/60 bg-emerald-950/60 text-emerald-300'
                      : 'border-white/12 bg-black/30 text-[#a1b2a8]'
                  }`}
                >
                  Claves {criticalDone}/{criticalTotal}
                </span>
                <span
                  className={`border px-2 py-0.5 text-center ${
                    examinedIds.length > 0
                      ? 'border-emerald-400/60 bg-emerald-950/60 text-emerald-300'
                      : 'border-white/12 bg-black/30 text-[#a1b2a8]'
                  }`}
                >
                  Físico {examinedIds.length}/{examPoints.length}
                </span>
                <span
                  className={`border px-2 py-0.5 text-center ${
                    orderedLabIds.length > 0
                      ? 'border-cyan-400/60 bg-cyan-950/50 text-cyan-200'
                      : 'border-white/12 bg-black/30 text-[#a1b2a8]'
                  }`}
                >
                  Estudios {orderedLabIds.length}
                </span>
                <span
                  className={`border px-2 py-0.5 text-center ${
                    selectedDxId
                      ? 'border-[#c5a059] bg-[#c5a059]/20 text-[#e2c275]'
                      : 'border-white/12 bg-black/30 text-[#a1b2a8]'
                  }`}
                >
                  {selectedDxId ? 'Dx ✓' : 'Dx Pend.'}
                </span>
              </div>
            </div>

            {/* Conversation Stream — Strong Color Contrast between Doctor & Patient */}
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
              {distractorIds.length > 0 && (
                <div className="border border-amber-400/40 bg-amber-950/40 px-3 py-1.5 font-mono-tech text-[11px] text-amber-300">
                  Atención: {distractorIds.length} pregunta(s) distractora(s) realizada(s) en código ROJO.
                </div>
              )}

              {turns.map((turn) => {
                const isSpeakingNow = speakingTurnId === turn.id;

                if (turn.speaker === 'doctor') {
                  return (
                    <div
                      key={turn.id}
                      className={`ml-7 border border-[#c5a059]/60 border-l-4 border-l-[#e2c275] bg-[#0e3520] p-3.5 text-sm leading-relaxed text-white shadow-md ${
                        isSpeakingNow ? 'ring-1 ring-[#e2c275]' : ''
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold tracking-wider text-[#e2c275] uppercase">
                          <Stethoscope className="h-3.5 w-3.5" />
                          {doctorRoleLabel}
                          {isSpeakingNow && (
                            <span className="ml-1 bg-[#c5a059]/25 px-1.5 py-0.5 text-[9px] text-[#e2c275]">
                              HABLANDO
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleReplayTurn(turn)}
                          title="Volver a escuchar pregunta del médico"
                          className="inline-flex items-center gap-1 border border-[#c5a059]/45 bg-[#07170e]/80 px-2 py-0.5 font-mono-tech text-[10px] text-[#e2c275] hover:bg-[#c5a059] hover:text-[#07170e]"
                        >
                          <Volume2 className="h-3 w-3" /> Escuchar
                        </button>
                      </div>
                      <p className="font-medium text-white">{turn.text}</p>
                    </div>
                  );
                }

                if (turn.speaker === 'finding') {
                  return (
                    <div
                      key={turn.id}
                      className="mr-4 border border-cyan-400/40 border-l-4 border-l-cyan-400 bg-[#0d1f2b] p-3.5 text-sm leading-relaxed text-slate-100"
                    >
                      <p className="mb-1 font-mono-tech text-[11px] font-bold tracking-wider text-cyan-300 uppercase">
                        Hallazgo Clínico / Estudio
                      </p>
                      <p>{turn.text}</p>
                      {turn.clue && (
                        <p className="mt-2 flex items-start gap-1.5 border-t border-cyan-400/20 pt-2 font-mono-tech text-[11px] text-cyan-200">
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{turn.clue}</span>
                        </p>
                      )}
                    </div>
                  );
                }

                // Patient bubble — high-contrast deep clinical burgundy/slate with red accent
                const clueStyle =
                  turn.category === 'distractor'
                    ? {
                        box: 'border-amber-400/50 bg-amber-950/65 text-amber-200',
                        tag: 'DISTRACTOR · NO PRIORITARIO',
                      }
                    : turn.category === 'secondary'
                      ? {
                          box: 'border-cyan-400/45 bg-cyan-950/55 text-cyan-200',
                          tag: 'DATO SAMPLE COMPLEMENTARIO',
                        }
                      : {
                          box: 'border-emerald-400/45 bg-emerald-950/65 text-emerald-200',
                          tag: 'EXPLICACIÓN CLÍNICA · CLAVE START',
                        };

                return (
                  <div
                    key={turn.id}
                    className={`mr-6 border border-[#ff5a64]/45 border-l-4 border-l-[#ff5a64] bg-[#211319] p-3.5 text-sm leading-relaxed text-[#f8fafc] shadow-md ${
                      isSpeakingNow ? 'ring-1 ring-[#ff5a64]' : ''
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold tracking-wider text-[#ff8e96] uppercase">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isSpeakingNow ? 'animate-ping bg-[#ff5a64]' : 'bg-[#ff5a64]'
                          }`}
                        />
                        Paciente · {scene.patientName}
                        {isSpeakingNow && (
                          <span className="ml-1 bg-[#ff5a64]/25 px-1.5 py-0.5 text-[9px] text-[#ffb3b8]">
                            RESPONDIENDO
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleReplayTurn(turn)}
                        title="Volver a escuchar respuesta del paciente"
                        className="inline-flex items-center gap-1 border border-[#ff5a64]/45 bg-black/50 px-2 py-0.5 font-mono-tech text-[10px] text-[#ffb3b8] hover:bg-[#ff5a64] hover:text-white"
                      >
                        <Volume2 className="h-3 w-3" /> Escuchar
                      </button>
                    </div>
                    <p className="text-[#f8fafc]">{turn.text}</p>
                    {turn.clue && (
                      <div className={`mt-2.5 border p-2.5 font-mono-tech text-[11px] ${clueStyle.box}`}>
                        <p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase">
                          <Sparkles className="h-3 w-3 shrink-0" />
                          {clueStyle.tag}
                        </p>
                        <p className="font-sans text-xs leading-snug">{turn.clue}</p>
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            {/* Bottom Tool Deck (Preset Questions, Physical Exam, Studies, Dx) */}
            <div className="shrink-0 border-t border-white/15 bg-[#0d2e1c]/80 p-3.5">
              <div className="mb-2.5 grid grid-cols-4 gap-1.5 border-b border-white/10 pb-2.5">
                <button
                  type="button"
                  onClick={() => setActiveToolTab('anamnesis')}
                  className={`border px-2 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider uppercase transition-colors ${
                    activeToolTab === 'anamnesis'
                      ? 'border-[#c5a059] bg-[#c5a059]/25 text-[#e2c275]'
                      : 'border-white/15 bg-[#07170e] text-[#a1b2a8] hover:text-white'
                  }`}
                >
                  Diálogo ({criticalDone}/{criticalTotal})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveToolTab('estetoscopio')}
                  className={`inline-flex items-center justify-center gap-1 border px-2 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider uppercase transition-colors ${
                    activeToolTab === 'estetoscopio'
                      ? 'border-[#c5a059] bg-[#c5a059]/25 text-[#e2c275]'
                      : 'border-white/15 bg-[#07170e] text-[#a1b2a8] hover:text-white'
                  }`}
                >
                  <Stethoscope className="h-3.5 w-3.5" />
                  Físico ({examinedIds.length}/{examPoints.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveToolTab('estudios')}
                  className={`inline-flex items-center justify-center gap-1 border px-2 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider uppercase transition-colors ${
                    activeToolTab === 'estudios'
                      ? 'border-[#c5a059] bg-[#c5a059]/25 text-[#e2c275]'
                      : 'border-white/15 bg-[#07170e] text-[#a1b2a8] hover:text-white'
                  }`}
                >
                  <FileSearch className="h-3.5 w-3.5" />
                  Estudios ({orderedLabIds.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveToolTab('diagnostico')}
                  className={`inline-flex items-center justify-center gap-1 border px-2 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider uppercase transition-colors ${
                    activeToolTab === 'diagnostico'
                      ? 'border-[#c5a059] bg-[#c5a059]/25 text-[#e2c275]'
                      : 'border-white/15 bg-[#07170e] text-[#a1b2a8] hover:text-white'
                  }`}
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Dx
                </button>
              </div>

              {activeToolTab === 'anamnesis' && (
                <div className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {scene.questions.map((q) => {
                    const asked = askedIds.includes(q.id);
                    const isUsedDistractor = distractorIds.includes(q.id);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => handleSelectQuestion(q)}
                        className={`flex items-start justify-between gap-2 border px-3 py-2 text-left text-[12.5px] leading-snug transition-colors ${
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
              )}

              {activeToolTab === 'estetoscopio' && (
                <div className="grid max-h-56 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {examPoints.map((pt) => {
                    const examined = examinedIds.includes(pt.id);
                    const listeningNow = auscultatingId === pt.id;
                    return (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => handleAuscultate(pt)}
                        className={`flex items-center justify-between border px-3 py-2 text-left text-xs transition-colors ${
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
                          <p className="font-mono-tech text-[10px] text-[#a1b2a8]">
                            {listeningNow ? 'AUSCULTANDO AUDIO REAL...' : pt.zone}
                          </p>
                        </div>
                        <Stethoscope className="h-4 w-4 shrink-0 text-[#c5a059]" />
                      </button>
                    );
                  })}
                </div>
              )}

              {activeToolTab === 'estudios' && (
                <div className="grid max-h-56 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {diagnosticStudies.map((st) => {
                    const done = orderedLabIds.includes(st.id);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          if (!done) setOrderedLabIds((prev) => [...prev, st.id]);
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
                              clue: `Resultado ${st.tag} · Integrar con clínica.`,
                            },
                          ]);
                        }}
                        className={`flex items-center justify-between border px-3 py-2 text-left text-xs transition-colors ${
                          done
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

              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  onClose();
                  onLaunchSimulator(scene.scenarioMode, scene.scenarioId);
                }}
                className="btn-editorial btn-editorial-red mt-3 w-full !py-2.5 !text-xs"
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
