import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { PatientSceneSpec } from '../../domain/dialogue/patientDialogue';

export type CameraPreset = 'overview' | 'face' | 'chest' | 'focal';
export type VideoClipPhase = 'intro' | 'idle' | 'reaction';

interface PatientVideoStageProps {
  scene: PatientSceneSpec;
  isSpeakingFallback: boolean;
  cameraPreset?: CameraPreset;
  clipPhase?: VideoClipPhase;
  /** Optional per-question response video clip (with synchronized lip-sync) played once, then returns to idle. */
  overrideVideoUrl?: string | null;
  /** Optional clinical badge label shown while an override maneuver/study clip is playing. */
  overrideVideoLabel?: string | null;
  /** Incremented token to force restart from 0.0s even when re-triggering the same clip URL. */
  overrideVideoToken?: number;
  /** When true, the override video itself plays unmuted (if voice is enabled) as the patient's voice. */
  overrideVideoHasAudio?: boolean;
  onOverrideVideoEnded?: () => void;
  onOverrideVideoError?: () => void;
  /** Forces the <video> track muted whenever dubbed doctor/patient audio or auscultation is active. */
  forceMuted?: boolean;
  /** Notifies parent to stop any dubbed dialogue audio if the user explicitly plays/unmutes video audio. */
  onVideoAudioStart?: () => void;
  onClipPhaseChange?: (phase: VideoClipPhase) => void;
}

const CAMERA_PRESET_TARGETS: Record<
  CameraPreset,
  { scale: number; tx: number; ty: number; label: string }
> = {
  overview: { scale: 1.0, tx: 0, ty: 0, label: 'PLANO GENERAL' },
  face: { scale: 1.28, tx: 0, ty: 7, label: 'FOCO FACIAL · CONCIENCIA' },
  chest: { scale: 1.24, tx: 0, ty: -6.5, label: 'FOCO TORÁCICO · VENTILACIÓN' },
  focal: { scale: 1.18, tx: -2.5, ty: -3.5, label: 'INSPECCIÓN FOCAL · ESTUDIO' },
};

export function PatientVideoStage({
  scene,
  isSpeakingFallback,
  cameraPreset = 'overview',
  clipPhase = 'intro',
  overrideVideoUrl = null,
  overrideVideoLabel = null,
  overrideVideoToken,
  overrideVideoHasAudio = true,
  onOverrideVideoEnded,
  onOverrideVideoError,
  forceMuted = false,
  onVideoAudioStart,
  onClipPhaseChange,
}: PatientVideoStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const livingFrameRef = useRef<HTMLImageElement | null>(null);
  const pulseOverlayRef = useRef<HTMLDivElement | null>(null);
  const voiceBarsRef = useRef<HTMLDivElement | null>(null);

  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const speakingRef = useRef(isSpeakingFallback);
  speakingRef.current = isSpeakingFallback;

  const presetRef = useRef(cameraPreset);
  presetRef.current = cameraPreset;

  const isOverrideActive = Boolean(overrideVideoUrl);

  const activeVideoSrc = isOverrideActive
    ? (overrideVideoUrl ?? undefined)
    : clipPhase === 'reaction' && scene.reactionVideoUrl
      ? scene.reactionVideoUrl
      : clipPhase === 'idle' && scene.idleVideoUrl
        ? scene.idleVideoUrl
        : scene.videoUrl;

  const isLoopingIdle = !isOverrideActive && clipPhase === 'idle' && Boolean(scene.idleVideoUrl);

  const prevSrcRef = useRef<string | undefined>(undefined);
  const prevTokenRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    setVideoError(false);
    const vid = videoRef.current;
    if (!vid || !activeVideoSrc) return;

    const srcChanged = prevSrcRef.current !== activeVideoSrc;
    const tokenChanged =
      overrideVideoToken !== undefined && prevTokenRef.current !== overrideVideoToken;
    prevTokenRef.current = overrideVideoToken;
    if (srcChanged) {
      prevSrcRef.current = activeVideoSrc;
      vid.load();
    }

    const shouldMute = isOverrideActive
      ? forceMuted || !overrideVideoHasAudio
      : forceMuted || isLoopingIdle || clipPhase === 'reaction';
    vid.muted = shouldMute;
    setMuted(shouldMute);

    const startPlayback = () => {
      if (cancelled) return;
      if (srcChanged || tokenChanged) {
        try {
          if (vid.readyState >= 1) vid.currentTime = 0;
        } catch {
          // Ignore seek before metadata
        }
      }
      vid.muted = shouldMute;
      setMuted(shouldMute);
      vid
        .play()
        .then(() => {
          if (!cancelled) setPlaying(true);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          const name = err instanceof Error ? err.name : '';
          // Never mute the video on AbortError (triggered by fast src switches)
          if (name === 'AbortError') return;
          // Fallback only when browser blocks unmuted autoplay (NotAllowedError)
          vid.muted = true;
          setMuted(true);
          vid.play().catch(() => {
            if (!cancelled) setPlaying(false);
          });
        });
    };

    if (srcChanged && vid.readyState < 2) {
      vid.addEventListener('canplay', startPlayback, { once: true });
      return () => {
        cancelled = true;
        vid.removeEventListener('canplay', startPlayback);
      };
    }

    startPlayback();
    return () => {
      cancelled = true;
    };
  }, [
    activeVideoSrc,
    isOverrideActive,
    overrideVideoHasAudio,
    overrideVideoToken,
    isLoopingIdle,
    clipPhase,
    scene.unitNumber,
    forceMuted,
  ]);

  // Immediately silence the <video> audio track whenever dubbed dialogue or auscultation starts
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (forceMuted) {
      vid.muted = true;
      setMuted(true);
    }
  }, [forceMuted]);

  // Living clinical motion loop for photorealistic stills (respiration + pulse + handheld drift + voice)
  useEffect(() => {
    if (scene.videoUrl || !scene.posterUrl) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const start = performance.now();

    const breathPeriod = 60 / Math.max(8, Math.min(45, scene.respiratoryRate));
    const heartPeriod = 60 / Math.max(40, Math.min(180, scene.heartRate));
    const tachypneic = scene.respiratoryRate >= 28;

    let curScale = 1.03;
    let curTx = 0;
    let curTy = 0;

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const target = CAMERA_PRESET_TARGETS[presetRef.current];

      // Smoothly ease camera preset transitions
      curScale += (target.scale - curScale) * 0.05;
      curTx += (target.tx - curTx) * 0.05;
      curTy += (target.ty - curTy) * 0.05;

      // Physiological inspiration-expiration waveform (faster rise, slower fall)
      const bPhase = (t % breathPeriod) / breathPeriod;
      const breath =
        bPhase < 0.38
          ? Math.sin((bPhase / 0.38) * (Math.PI / 2))
          : Math.cos(((bPhase - 0.38) / 0.62) * (Math.PI / 2));

      const breathAmpY = tachypneic ? 1.55 : 0.75;
      const breathAmpScale = tachypneic ? 0.016 : 0.008;

      // Subtle handheld clinical camera drift
      const driftX = Math.sin(t * 0.43) * 0.55 + Math.cos(t * 0.71) * 0.25;
      const driftY = Math.cos(t * 0.37) * 0.45;
      const driftRot = Math.sin(t * 0.31) * 0.35;

      // Micro-motion when patient is actively speaking
      const speakBounce = speakingRef.current
        ? Math.sin(t * 14.5) * 0.22 + Math.sin(t * 9.2) * 0.16
        : 0;
      const speakScale = speakingRef.current ? 0.012 : 0;

      if (livingFrameRef.current) {
        const finalScale = curScale + breath * breathAmpScale + speakScale;
        const finalX = curTx + driftX;
        const finalY = curTy - breath * breathAmpY + driftY + speakBounce;
        livingFrameRef.current.style.transform = `translate3d(${finalX.toFixed(2)}%, ${finalY.toFixed(2)}%, 0) scale(${finalScale.toFixed(4)}) rotate(${driftRot.toFixed(2)}deg)`;
      }

      // Heartbeat-synced subtle crimson/amber monitor vignette pulse
      if (pulseOverlayRef.current) {
        const hPhase = (t % heartPeriod) / heartPeriod;
        const beat = Math.exp(-Math.pow((hPhase - 0.15) / 0.07, 2));
        pulseOverlayRef.current.style.opacity = (0.14 + beat * (isCritical ? 0.28 : 0.12)).toFixed(3);
      }

      // Live voice equalizer bars when patient is speaking
      if (voiceBarsRef.current && speakingRef.current) {
        const bars = voiceBarsRef.current.children;
        for (let i = 0; i < bars.length; i++) {
          const bar = bars[i] as HTMLElement;
          const level = 0.25 + 0.75 * Math.abs(Math.sin(t * (9 + i * 2.3) + i * 1.1));
          bar.style.transform = `scaleY(${level.toFixed(2)})`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [scene.videoUrl, scene.posterUrl, scene.respiratoryRate, scene.heartRate]);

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
    onVideoAudioStart?.();
    if (clipPhase !== 'intro') {
      onClipPhaseChange?.('intro');
    }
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
    if (!next) {
      onVideoAudioStart?.();
    }
    vid.muted = next;
    setMuted(next);
  };

  const isCritical =
    scene.spo2 < 90 || scene.heartRate > 125 || scene.respiratoryRate >= 30;

  if (activeVideoSrc && !videoError) {
    return (
      <div className="relative flex h-full min-h-[320px] w-full flex-col justify-between overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={activeVideoSrc}
          poster={scene.posterUrl}
          preload="auto"
          loop={isLoopingIdle}
          playsInline
          onEnded={() => {
            if (isOverrideActive) {
              onOverrideVideoEnded?.();
              if (scene.idleVideoUrl) {
                onClipPhaseChange?.('idle');
              }
            } else if (clipPhase === 'intro' && scene.idleVideoUrl) {
              onClipPhaseChange?.('idle');
            } else if (clipPhase === 'reaction' && scene.idleVideoUrl) {
              onClipPhaseChange?.('idle');
            } else {
              setPlaying(false);
            }
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            if (isOverrideActive) {
              onOverrideVideoError?.();
            } else {
              setVideoError(true);
            }
          }}
          className="h-full w-full object-cover transition-transform duration-700 ease-out will-change-transform"
          style={{
            transform: `scale(${CAMERA_PRESET_TARGETS[cameraPreset].scale}) translate(${CAMERA_PRESET_TARGETS[cameraPreset].tx}%, ${CAMERA_PRESET_TARGETS[cameraPreset].ty}%)`,
          }}
        />

        {/* Subtle cinematic vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07170e]/90 via-transparent to-[#07170e]/45" />

        {/* Top Badges */}
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.16em] uppercase backdrop-blur-sm ${
              isOverrideActive && overrideVideoLabel
                ? 'border-cyan-400/80 bg-cyan-950/85 font-bold text-cyan-200'
                : 'border-[#c5a059]/60 bg-[#07170e]/80 text-[#e2c275]'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            {isOverrideActive && overrideVideoLabel
              ? overrideVideoLabel
              : CAMERA_PRESET_TARGETS[cameraPreset].label}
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

  // Photorealistic living clinical stage (breathing + pulse + camera presets + voice reactive bars)
  if (scene.posterUrl) {
    return (
      <div className="relative flex h-full min-h-[320px] w-full flex-col justify-between overflow-hidden bg-black">
        <img
          ref={livingFrameRef}
          src={scene.posterUrl}
          alt={`Escena clínica realista — ${scene.patientName}`}
          className="h-full w-full object-cover will-change-transform"
        />

        {/* Heartbeat-synced subtle clinical vignette */}
        <div
          ref={pulseOverlayRef}
          className={`pointer-events-none absolute inset-0 ${
            isCritical
              ? 'bg-[radial-gradient(circle_at_center,transparent_45%,rgba(255,46,59,0.38)_100%)]'
              : 'bg-[radial-gradient(circle_at_center,transparent_50%,rgba(13,46,28,0.5)_100%)]'
          }`}
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07170e]/90 via-transparent to-[#07170e]/40" />

        <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 border border-[#c5a059]/70 bg-[#07170e]/85 px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.16em] text-[#e2c275] uppercase backdrop-blur-sm">
            <Sparkles className="h-3 w-3" /> ESCENA CLÍNICA VIVA · FR {scene.respiratoryRate} RPM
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

        {/* Bottom HUD: Camera focus indicator + live voice equalizer */}
        <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
          <span className="border border-white/15 bg-[#07170e]/75 px-2.5 py-1 font-mono-tech text-[10px] tracking-wider text-[#a1b2a8] uppercase backdrop-blur-sm">
            CÁMARA: <strong className="text-[#e2c275]">{CAMERA_PRESET_TARGETS[cameraPreset].label}</strong>
          </span>

          {isSpeakingFallback && (
            <div className="flex items-center gap-2 border border-emerald-400/60 bg-[#07170e]/85 px-3 py-1.5 font-mono-tech text-[10px] tracking-wider text-emerald-300 uppercase backdrop-blur-sm">
              <div ref={voiceBarsRef} className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((barIdx) => (
                  <span
                    key={barIdx}
                    className="h-full w-1 origin-bottom rounded-full bg-emerald-400"
                  />
                ))}
              </div>
              <span>Paciente hablando...</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Sleek fallback stage for units without generated media yet
  return (
    <div className="clinical-dot-grid relative flex h-full min-h-[320px] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0d2e1c] via-[#07170e] to-black p-8 text-center">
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
