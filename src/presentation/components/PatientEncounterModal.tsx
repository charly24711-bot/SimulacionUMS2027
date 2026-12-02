import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Loader2,
  Mic,
  MicOff,
  Send,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { PatientSceneSpec } from '../../domain/dialogue/patientDialogue';
import {
  askPatientWithGemini,
  synthesizeGeminiPatientVoice,
} from '../../application/geminiDialogueClient';
import { PatientVideoStage } from './PatientVideoStage';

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
}

export function PatientEncounterModal({
  scene,
  onClose,
  onLaunchSimulator,
}: PatientEncounterModalProps) {
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [listening, setListening] = useState(false);
  const [input, setInput] = useState('');
  const [subtitle, setSubtitle] = useState(scene.initialSpeech);
  const [askedIds, setAskedIds] = useState<string[]>([]);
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
    setIsSpeaking(false);
  };

  const playStudioIntroAudio = () => {
    if (!scene.introAudioUrl || !voiceEnabled) return false;
    stopSpeech();
    setSubtitle(scene.initialSpeech);
    try {
      const audio = new Audio(scene.introAudioUrl);
      audioRef.current = audio;
      audio.onplay = () => setIsSpeaking(true);
      audio.onended = () => setIsSpeaking(false);
      audio.onerror = () => setIsSpeaking(false);
      void audio.play().catch(() => {
        setIsSpeaking(false);
      });
      return true;
    } catch {
      return false;
    }
  };

  const speakText = (text: string) => {
    stopSpeech();
    setSubtitle(text);

    if (!voiceEnabled) return;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'es-ES';
        utter.rate = scene.respiratoryRate >= 28 ? 1.04 : 0.98;
        utter.pitch = scene.sex === 'F' ? 1.12 : 0.92;

        const voices = window.speechSynthesis.getVoices();
        const spanishVoice = voices.find((v) => v.lang.toLowerCase().startsWith('es'));
        if (spanishVoice) utter.voice = spanishVoice;

        utter.onstart = () => setIsSpeaking(true);
        utter.onend = () => setIsSpeaking(false);
        utter.onerror = () => setIsSpeaking(false);

        setIsSpeaking(true);
        window.speechSynthesis.speak(utter);
        return;
      } catch {
        // Fallback below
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
        speakText(scene.initialSpeech);
      }
    }
    return () => stopSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.unitNumber, scene.videoUrl, scene.introAudioUrl]);

  const audioUrlRef = useRef<string | null>(null);

  const playAudioUrl = (url: string, revokeOnEnd = false) => {
    stopSpeech();
    try {
      const audio = new Audio(url);
      audioRef.current = audio;
      if (revokeOnEnd) audioUrlRef.current = url;
      audio.onplay = () => setIsSpeaking(true);
      audio.onended = () => {
        setIsSpeaking(false);
        if (revokeOnEnd && audioUrlRef.current === url) {
          URL.revokeObjectURL(url);
          audioUrlRef.current = null;
        }
      };
      audio.onerror = () => setIsSpeaking(false);
      void audio.play().catch(() => setIsSpeaking(false));
      return true;
    } catch {
      return false;
    }
  };

  const speakWithGeminiVoice = async (text: string) => {
    stopSpeech();
    setSubtitle(text);
    if (!voiceEnabled) return;

    const wavUrl = await synthesizeGeminiPatientVoice(
      text,
      scene.sex,
      scene.respiratoryRate >= 26,
    );
    if (wavUrl) {
      playAudioUrl(wavUrl, true);
      return;
    }
    // Only fall back to browser speech if proxy is unreachable
    speakText(text);
  };

  const handleAskDoctor = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean || thinking) return;

    setThinking(true);
    setInput('');
    setTurns((prev) => [...prev, { id: `d-${Date.now()}`, speaker: 'doctor', text: clean }]);

    try {
      const res = await askPatientWithGemini(
        scene,
        clean,
        turns.map((t) => ({ speaker: t.speaker, text: t.text })),
      );
      if (res.matchedQuestionId && !askedIds.includes(res.matchedQuestionId)) {
        setAskedIds((prev) => [...prev, res.matchedQuestionId!]);
      }

      setTurns((prev) => [
        ...prev,
        {
          id: `p-${Date.now() + 1}`,
          speaker: 'patient',
          text: res.replyText,
          clue: res.clinicalClue,
        },
      ]);
      setThinking(false);
      await speakWithGeminiVoice(res.replyText);
    } finally {
      setThinking(false);
    }
  };

  const handleVoiceMic = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      setInput('¿Dónde siente el dolor principal?');
      return;
    }

    try {
      const recognition = new SpeechRec() as {
        lang: string;
        interimResults: boolean;
        onstart: () => void;
        onend: () => void;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        start: () => void;
      };
      recognition.lang = 'es-PY';
      recognition.interimResults = false;
      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);
      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript;
        if (transcript) {
          void handleAskDoctor(transcript);
        }
      };
      recognition.start();
    } catch {
      setListening(false);
    }
  };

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

        {/* Main Split: Realistic Video Stage + Clinical Anamnesis */}
        <div className="grid flex-1 overflow-y-auto lg:grid-cols-12">
          {/* LEFT 7 COLS: PHOTOREALISTIC VIDEO STAGE */}
          <div className="flex flex-col border-b border-white/10 bg-black lg:col-span-7 lg:border-r lg:border-b-0">
            {/* Patient Live Vitals HUD Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#07170e] px-4 py-2.5 font-mono-tech text-[11px]">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff2e3b] animate-pulse" />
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

            <PatientVideoStage scene={scene} isSpeakingFallback={isSpeaking} />

            {/* Live Subtitle & Dialogue Voice Toggle */}
            <div className="flex flex-1 flex-col justify-between border-t border-[#c5a059]/30 bg-[#0d2e1c]/90 px-5 py-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.18em] text-[#e2c275] uppercase">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isSpeaking ? 'bg-emerald-400 animate-ping' : 'bg-[#c5a059]'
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
                        Repetir voz Gemini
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

          {/* RIGHT 5 COLS: DOCTOR-PATIENT ANAMNESIS & INTERACTION */}
          <div className="flex flex-col justify-between bg-[#07170e] lg:col-span-5">
            <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
              <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.16em] text-[#c5a059] uppercase">
                <span>ANAMNESIS INTERACTIVA</span>
                <span>
                  CLAVES: {askedIds.length}/{scene.questions.length}
                </span>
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
                    <p className="mt-2 flex items-start gap-1.5 border-t border-white/10 pt-2 font-mono-tech text-[10px] text-[#e2c275]">
                      <Sparkles className="mt-0.5 h-3 w-3 shrink-0" />
                      <span>{turn.clue}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="border-t border-white/12 bg-[#0d2e1c]/65 p-4">
              <p className="mb-2 font-mono-tech text-[10px] tracking-[0.18em] text-[#a1b2a8] uppercase">
                PREGUNTAS CLÍNICAS / EXPLORACIÓN:
              </p>
              <div className="mb-3 flex flex-wrap gap-1.5">
                {scene.questions.map((q) => {
                  const asked = askedIds.includes(q.id);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => void handleAskDoctor(q.label)}
                      className={`border px-2.5 py-1.5 text-left text-[11px] transition-colors ${
                        asked
                          ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-200'
                          : 'border-white/20 bg-[#07170e] text-white hover:border-[#c5a059] hover:text-[#e2c275]'
                      }`}
                    >
                      {q.label}
                    </button>
                  );
                })}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleAskDoctor(input);
                }}
                className="flex gap-2"
              >
                <button
                  type="button"
                  onClick={handleVoiceMic}
                  title="Preguntar por micrófono al paciente"
                  className={`border px-2.5 ${
                    listening
                      ? 'border-[#ff2e3b] bg-[#ff2e3b] text-white'
                      : 'border-white/20 bg-[#07170e] text-[#e2c275] hover:border-[#c5a059]'
                  }`}
                >
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Escriba o hable su pregunta al paciente..."
                  className="flex-1 border border-white/20 bg-[#07170e] px-3 py-2 text-xs text-white placeholder-[#a1b2a8] focus:border-[#c5a059] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={thinking}
                  className="btn-editorial btn-editorial-gold !px-3 !py-2 disabled:opacity-60"
                >
                  {thinking ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                </button>
              </form>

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
