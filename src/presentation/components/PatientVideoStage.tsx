import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { PatientSceneSpec } from '../../domain/dialogue/patientDialogue';

interface PatientVideoStageProps {
  scene: PatientSceneSpec;
  isSpeakingFallback: boolean;
}

export function PatientVideoStage({
  scene,
  isSpeakingFallback,
}: PatientVideoStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !scene.videoUrl) return;
    vid.currentTime = 0;
    vid.muted = false;
    setMuted(false);
    vid
      .play()
      .then(() => setPlaying(true))
      .catch(() => {
        // Fallback if browser blocks unmuted autoplay
        vid.muted = true;
        setMuted(true);
        vid.play().catch(() => {});
        setPlaying(true);
      });
  }, [scene.videoUrl, scene.unitNumber]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
      setPlaying(true);
    } else {
      vid.pause();
      setPlaying(false);
    }
  };

  const replay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = 0;
    vid.muted = false;
    setMuted(false);
    void vid.play();
    setPlaying(true);
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const next = !muted;
    vid.muted = next;
    setMuted(next);
  };

  const isCritical =
    scene.spo2 < 90 || scene.heartRate > 125 || scene.respiratoryRate >= 30;

  if (scene.videoUrl) {
    return (
      <div className="relative flex aspect-video w-full flex-col justify-between overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={scene.videoUrl}
          playsInline
          onEnded={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="h-full w-full object-cover"
        />

        {/* Subtle cinematic vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07170e]/90 via-transparent to-[#07170e]/45" />

        {/* Top Badges */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 border border-[#c5a059]/60 bg-[#07170e]/80 px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.16em] text-[#e2c275] uppercase backdrop-blur-sm">
            <Sparkles className="h-3 w-3" /> GEMINI OMNI 1.2 FLASH · ESCENA CLÍNICA REALISTA
          </span>
          <span
            className={`border px-2.5 py-1 font-mono-tech text-[10px] tracking-wider uppercase backdrop-blur-sm ${
              isCritical
                ? 'border-[#ff2e3b]/80 bg-[#7a000a]/80 text-white'
                : 'border-emerald-400/60 bg-[#0d2e1c]/80 text-emerald-200'
            }`}
          >
            {scene.focalLabel}
          </span>
        </div>

        {/* Bottom Video Controls */}
        <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={togglePlay}
              className="flex items-center gap-1.5 border border-white/30 bg-[#07170e]/85 px-3 py-1.5 font-mono-tech text-[10px] tracking-wider text-white uppercase backdrop-blur-sm hover:border-[#c5a059]"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? 'Pausar' : 'Reproducir'}
            </button>
            <button
              type="button"
              onClick={replay}
              className="flex items-center gap-1.5 border border-white/30 bg-[#07170e]/85 px-3 py-1.5 font-mono-tech text-[10px] tracking-wider text-[#e2c275] uppercase backdrop-blur-sm hover:border-[#c5a059]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Repetir escena
            </button>
          </div>

          <button
            type="button"
            onClick={toggleMute}
            className="flex items-center gap-1.5 border border-white/30 bg-[#07170e]/85 px-3 py-1.5 font-mono-tech text-[10px] tracking-wider text-white uppercase backdrop-blur-sm hover:border-[#c5a059]"
          >
            {muted ? (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#ff5a64]" /> Activar audio
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" /> Audio original
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  // Photorealistic living still (when HD MP4 has not been generated yet)
  if (scene.posterUrl) {
    return (
      <div className="relative flex aspect-video w-full flex-col justify-between overflow-hidden bg-black">
        <img
          src={scene.posterUrl}
          alt={`Escena clínica realista — ${scene.patientName}`}
          className={`h-full w-full object-cover transition-transform duration-[4000ms] ease-in-out ${
            isSpeakingFallback ? 'scale-[1.04]' : 'scale-100'
          }`}
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07170e]/90 via-transparent to-[#07170e]/40" />

        <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 border border-[#c5a059]/70 bg-[#07170e]/85 px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.16em] text-[#e2c275] uppercase backdrop-blur-sm">
            <Sparkles className="h-3 w-3" /> ESCENA CLÍNICA FOTORREALISTA · UPMS
          </span>
          <span
            className={`border px-2.5 py-1 font-mono-tech text-[10px] tracking-wider uppercase backdrop-blur-sm ${
              isCritical
                ? 'border-[#ff2e3b]/80 bg-[#7a000a]/85 text-white'
                : 'border-emerald-400/60 bg-[#0d2e1c]/85 text-emerald-200'
            }`}
          >
            {scene.focalLabel}
          </span>
        </div>

        {isSpeakingFallback && (
          <div className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 border border-emerald-400/60 bg-[#07170e]/85 px-3 py-1 font-mono-tech text-[10px] tracking-wider text-emerald-300 uppercase backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            Paciente hablando en español...
          </div>
        )}
      </div>
    );
  }

  // Sleek fallback stage for units without generated media yet
  return (
    <div className="clinical-dot-grid relative flex aspect-video w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0d2e1c] via-[#07170e] to-black p-8 text-center">
      <div
        className={`mb-4 flex h-20 w-20 items-center justify-center rounded-full border-2 ${
          isSpeakingFallback
            ? 'border-[#e2c275] bg-[#1b5e38]/40 shadow-[0_0_35px_rgba(197,160,89,0.45)]'
            : 'border-[#c5a059]/45 bg-[#0d2e1c]/80'
        }`}
      >
        <Sparkles className="h-8 w-8 text-[#e2c275]" />
      </div>
      <p className="font-mono-tech text-[10px] tracking-[0.22em] text-[#c5a059] uppercase">
        ESCENA CINEMATOGRÁFICA PENDIENTE DE RENDER · GEMINI OMNI 1.2 FLASH
      </p>
      <h3 className="font-display mt-2 text-3xl text-white sm:text-4xl">
        {scene.patientName} · {scene.age} AÑOS
      </h3>
      <p className="mt-2 max-w-md text-xs text-[#a1b2a8]">{scene.focalLabel}</p>
      <span className="mt-5 border border-[#c5a059]/40 bg-[#0d2e1c]/80 px-3 py-1 font-mono-tech text-[10px] text-[#e2c275]">
        Voz e interrogatorio clínico activos · Video HD listo para generar bajo demanda
      </span>
    </div>
  );
}
