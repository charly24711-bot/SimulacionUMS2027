import { useEffect, useRef, useState } from 'react';
import { SkipForward, Volume2, VolumeX } from 'lucide-react';

interface IntroSplashProps {
  /** Whether the user triggered replay explicitly (allows unmuted playback immediately). */
  startWithAudio?: boolean;
  onFinish: () => void;
}

type IntroPhase = 'clip1' | 'dip12' | 'clip2' | 'dip23' | 'clip3' | 'hold' | 'exiting';

const CLIPS = [
  {
    id: 'clip1' as const,
    src: '/assets/videos/intro_01_ruta.mp4',
    startAt: 0.0,
    endAt: 5.5,
    caption: 'TRASLADO DE EMERGENCIA · CIUDAD DEL ESTE',
  },
  {
    id: 'clip2' as const,
    src: '/assets/videos/intro_02_hospital.mp4',
    startAt: 0.4,
    endAt: 4.8,
    caption: 'HOSPITAL UNIVERSITARIO · UNIVERSIDAD PRIVADA MARÍA SERRANA',
  },
  {
    id: 'clip3' as const,
    src: '/assets/videos/intro_03_puertas.mp4',
    startAt: 0.4,
    endAt: 7.4,
    caption: 'INGRESO A SALA DE SIMULACIÓN CLÍNICA',
  },
];

const DIP_MS = 220;
const NEON_REVEAL_AT_SEC = 3.5;

/**
 * Cinematic opening splash for UPMS Simulación Clínica.
 * Uses crisp cinema dip-to-black cuts between road -> hospital -> ambulance bay
 * (avoiding ghostly angle crossfades) and illuminates a glowing emerald-gold neon
 * title directly inside the dark ambulance interior as the camera glides in.
 */
export function IntroSplash({ startWithAudio = false, onFinish }: IntroSplashProps) {
  const [phase, setPhase] = useState<IntroPhase>('clip1');
  const [muted, setMuted] = useState(!startWithAudio);
  const [neonVisible, setNeonVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  const v1Ref = useRef<HTMLVideoElement | null>(null);
  const v2Ref = useRef<HTMLVideoElement | null>(null);
  const v3Ref = useRef<HTMLVideoElement | null>(null);
  const heartbeatRef = useRef<HTMLAudioElement | null>(null);
  const finishedRef = useRef(false);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const getElapsedIntroSec = () => {
    const curPhase = phaseRef.current;
    if (curPhase === 'clip1') {
      return Math.max(0, (v1Ref.current?.currentTime ?? 0) - CLIPS[0].startAt);
    }
    if (curPhase === 'dip12') return 5.5;
    if (curPhase === 'clip2') {
      return 5.72 + Math.max(0, (v2Ref.current?.currentTime ?? 0) - CLIPS[1].startAt);
    }
    if (curPhase === 'dip23') return 10.12;
    if (curPhase === 'clip3') {
      return 10.34 + Math.max(0, (v3Ref.current?.currentTime ?? 0) - CLIPS[2].startAt);
    }
    return 17.34;
  };

  const getActiveVideo = (): HTMLVideoElement | null => {
    const curPhase = phaseRef.current;
    if (curPhase === 'clip1') return v1Ref.current;
    if (curPhase === 'clip2') return v2Ref.current;
    if (curPhase === 'clip3') return v3Ref.current;
    return null;
  };

  const enableAudioNow = () => {
    mutedRef.current = false;
    setMuted(false);

    const activeVid = getActiveVideo();
    if (activeVid) {
      activeVid.muted = false;
      activeVid.volume = 0.36;
      if (activeVid.paused) {
        void activeVid.play().catch(() => {});
      }
    }

    const hb = heartbeatRef.current;
    if (hb && phaseRef.current !== 'exiting') {
      hb.muted = false;
      hb.volume = 1.0;
      const targetSec = getElapsedIntroSec();
      const maxSec = Number.isFinite(hb.duration) && hb.duration > 0.5 ? hb.duration - 0.3 : 18.5;
      try {
        hb.currentTime = Math.min(targetSec, maxSec);
      } catch {
        // Ignore seek if audio metadata is still loading
      }
      void hb.play().catch(() => {});
    }
  };

  const handleToggleSound = () => {
    if (mutedRef.current) {
      enableAudioNow();
      return;
    }
    mutedRef.current = true;
    setMuted(true);
    [v1Ref.current, v2Ref.current, v3Ref.current].forEach((v) => {
      if (v) v.muted = true;
    });
    if (heartbeatRef.current) {
      heartbeatRef.current.muted = true;
    }
  };

  const completeIntro = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase('exiting');
    [v1Ref.current, v2Ref.current, v3Ref.current].forEach((v) => {
      if (v) v.pause();
    });
    if (heartbeatRef.current) {
      heartbeatRef.current.pause();
    }
    window.setTimeout(() => onFinish(), 520);
  };

  useEffect(() => {
    window.dispatchEvent(new Event('upms:stop-doctor-guide'));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') completeIntro();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pre-position clips 2 and 3 to their exact start frame as soon as metadata loads
  const primeClip = (vid: HTMLVideoElement | null, startAt: number) => {
    if (!vid) return;
    try {
      if (vid.readyState >= 1 && Math.abs(vid.currentTime - startAt) > 0.1) {
        vid.currentTime = startAt;
      }
    } catch {
      // Ignore seek errors before media is ready
    }
  };

  useEffect(() => {
    const refs = [v1Ref.current, v2Ref.current, v3Ref.current];
    refs.forEach((v, idx) => {
      if (!v) return;
      const isCurrent =
        (phase === 'clip1' && idx === 0) ||
        (phase === 'clip2' && idx === 1) ||
        (phase === 'clip3' && idx === 2);
      v.muted = muted || !isCurrent;
    });

    // Layer accelerating cardiac heartbeat track ON TOP of existing video audio
    const hb = heartbeatRef.current;
    if (hb) {
      hb.volume = 1.0;
      hb.muted = muted;
      if (!muted && phase !== 'exiting') {
        if (hb.paused) {
          void hb.play().catch(() => {});
        }
      } else if (phase === 'exiting') {
        hb.pause();
      }
    }
  }, [muted, phase]);

  useEffect(() => {
    const refs = [v1Ref.current, v2Ref.current, v3Ref.current];

    const playClip = (index: 0 | 1 | 2) => {
      const vid = refs[index];
      const spec = CLIPS[index];
      if (!vid) return;

      refs.forEach((other, i) => {
        if (other && i !== index) {
          other.muted = true;
          other.pause();
        }
      });

      vid.currentTime = spec.startAt;
      vid.volume = 0.36;
      vid.muted = mutedRef.current;
      vid.play().catch(() => {
        vid.muted = true;
        mutedRef.current = true;
        setMuted(true);
        if (heartbeatRef.current) {
          heartbeatRef.current.muted = true;
        }
        vid.play().catch(() => {
          setNeonVisible(true);
          setPhase('hold');
        });
      });
    };

    if (phase === 'clip1') {
      setNeonVisible(false);
      if (heartbeatRef.current) {
        heartbeatRef.current.currentTime = 0;
        heartbeatRef.current.volume = 1.0;
        heartbeatRef.current.muted = mutedRef.current;
        if (!mutedRef.current) {
          void heartbeatRef.current.play().catch(() => {});
        }
      }
      playClip(0);
      return undefined;
    }

    if (phase === 'dip12') {
      refs[0]?.pause();
      primeClip(refs[1], CLIPS[1].startAt);
      const t = window.setTimeout(() => setPhase('clip2'), DIP_MS);
      return () => window.clearTimeout(t);
    }

    if (phase === 'clip2') {
      playClip(1);
      return undefined;
    }

    if (phase === 'dip23') {
      refs[1]?.pause();
      primeClip(refs[2], CLIPS[2].startAt);
      const t = window.setTimeout(() => setPhase('clip3'), DIP_MS);
      return () => window.clearTimeout(t);
    }

    if (phase === 'clip3') {
      playClip(2);
      return undefined;
    }

    if (phase === 'hold') {
      refs.forEach((v) => {
        if (v) {
          v.muted = true;
          v.pause();
        }
      });
      setNeonVisible(true);
      setProgress(100);
      const t = window.setTimeout(() => completeIntro(), 1900);
      return () => window.clearTimeout(t);
    }

    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const handleTimeUpdate = (index: 0 | 1 | 2) => {
    const refs = [v1Ref.current, v2Ref.current, v3Ref.current];
    const vid = refs[index];
    if (!vid) return;
    const spec = CLIPS[index];
    const clipDuration = Math.max(0.5, spec.endAt - spec.startAt);
    const elapsedInClip = Math.max(0, vid.currentTime - spec.startAt);
    const frac = Math.min(1, elapsedInClip / clipDuration);

    const base = index === 0 ? 0 : index === 1 ? 30 : 58;
    const span = index === 2 ? 36 : 28;
    setProgress(Math.min(94, Math.round(base + frac * span)));

    // Ignite neon title right as the camera glides inside the dark ambulance interior
    if (index === 2 && phase === 'clip3') {
      if (vid.currentTime >= NEON_REVEAL_AT_SEC && !neonVisible) {
        setNeonVisible(true);
      }
      if (!vid.muted && elapsedInClip > clipDuration - 1.8) {
        const fade = Math.max(0, (clipDuration - elapsedInClip) / 1.8);
        vid.volume = Math.max(0.05, fade * 0.36);
      }
    }

    if (vid.currentTime >= spec.endAt) {
      if (index === 0 && phase === 'clip1') setPhase('dip12');
      else if (index === 1 && phase === 'clip2') setPhase('dip23');
      else if (index === 2 && phase === 'clip3') setPhase('hold');
    }
  };

  const isDipping = phase === 'dip12' || phase === 'dip23';

  const activeCaption =
    phase === 'clip1'
      ? CLIPS[0].caption
      : phase === 'clip2'
        ? CLIPS[1].caption
        : phase === 'clip3' && !neonVisible
          ? CLIPS[2].caption
          : '';

  return (
    <div
      role="dialog"
      aria-label="Apertura UPMS Sistema de Simulación Clínica"
      onClick={() => {
        if (mutedRef.current) enableAudioNow();
      }}
      className={`no-print fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#030a06] transition-opacity duration-500 ${
        phase === 'exiting' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Layered accelerating heartbeat soundtrack (62 -> 136 BPM) mixed with video audio */}
      <audio
        ref={heartbeatRef}
        src="/assets/audio/intro_heartbeat_accel.mp3"
        preload="auto"
        muted={muted}
        onCanPlay={() => {
          const hb = heartbeatRef.current;
          if (!hb || mutedRef.current || phaseRef.current === 'exiting') return;
          hb.volume = 1.0;
          hb.muted = false;
          if (hb.paused) {
            try {
              const targetSec = getElapsedIntroSec();
              const maxSec = Number.isFinite(hb.duration) && hb.duration > 0.5 ? hb.duration - 0.3 : 18.5;
              hb.currentTime = Math.min(targetSec, maxSec);
            } catch {
              // Ignore seek errors
            }
            void hb.play().catch(() => {});
          }
        }}
      />

      {/* 3 Hardware-Decoded Video Layers with Crisp Cut-Through-Black Transitions */}
      {CLIPS.map((clip, idx) => {
        const ref = idx === 0 ? v1Ref : idx === 1 ? v2Ref : v3Ref;
        const isVisible =
          (idx === 0 && phase === 'clip1') ||
          (idx === 1 && phase === 'clip2') ||
          (idx === 2 && (phase === 'clip3' || phase === 'hold'));

        return (
          <video
            key={clip.id}
            ref={ref}
            src={clip.src}
            preload="auto"
            playsInline
            muted
            onLoadedMetadata={() => {
              if (idx > 0) primeClip(ref.current, clip.startAt);
            }}
            onTimeUpdate={() => handleTimeUpdate(idx as 0 | 1 | 2)}
            onEnded={() => {
              if (idx === 0 && phase === 'clip1') setPhase('dip12');
              else if (idx === 1 && phase === 'clip2') setPhase('dip23');
              else if (idx === 2 && phase === 'clip3') setPhase('hold');
            }}
            onError={() => {
              if (idx === 0 && phase === 'clip1') setPhase('dip12');
              else if (idx === 1 && phase === 'clip2') setPhase('dip23');
              else if (idx === 2 && phase === 'clip3') setPhase('hold');
            }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
              isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          />
        );
      })}

      {/* Snappy Dip-to-Black Cinema Curtain between camera angles */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-[#030a06] transition-opacity duration-200 ${
          isDipping ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Deep UPMS emerald-dark radial atmosphere that intensifies inside the ambulance */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          neonVisible
            ? 'bg-[radial-gradient(circle_at_center,rgba(13,46,28,0.52)_0%,rgba(7,23,14,0.82)_62%,rgba(3,10,6,0.96)_100%)] opacity-100'
            : 'bg-[radial-gradient(circle_at_center,transparent_50%,rgba(3,10,6,0.72)_100%)] opacity-100'
        }`}
      />

      {/* Luminous Neon Title emerging DIRECTLY inside the dark ambulance interior */}
      <div
        className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center transition-all duration-700 ${
          neonVisible
            ? 'scale-100 opacity-100'
            : 'scale-95 opacity-0'
        }`}
      >
        <img
          src="/assets/images/escudo_upms.png"
          alt="Escudo Oficial Universidad Privada María Serrana"
          className="h-20 w-20 object-contain sm:h-24 sm:w-24"
          style={{
            filter:
              'drop-shadow(0 0 14px rgba(52,211,153,0.65)) drop-shadow(0 0 32px rgba(197,160,89,0.55))',
          }}
        />

        <div
          className="mt-4 h-[2px] w-48 rounded-full bg-gradient-to-r from-transparent via-[#34d399] to-transparent"
          style={{
            boxShadow: '0 0 12px rgba(52,211,153,0.9), 0 0 28px rgba(197,160,89,0.6)',
          }}
        />

        <p
          className="mt-4 font-mono-tech text-[11px] font-bold tracking-[0.3em] text-[#a7f3d0] uppercase sm:text-xs"
          style={{
            textShadow: '0 0 8px rgba(52,211,153,0.85), 0 0 20px rgba(16,185,129,0.6)',
          }}
        >
          Universidad Privada María Serrana · Filial Ciudad del Este
        </p>

        <h1
          className="font-display mt-3 text-4xl tracking-[0.08em] text-[#f0fdf4] sm:text-6xl"
          style={{
            textShadow:
              '0 0 7px rgba(255,255,255,0.95), 0 0 18px rgba(52,211,153,0.92), 0 0 36px rgba(27,94,56,0.95), 0 0 58px rgba(197,160,89,0.75)',
          }}
        >
          UPMS{' '}
          <span
            className="text-[#fde68a]"
            style={{
              textShadow:
                '0 0 10px rgba(253,230,138,0.95), 0 0 26px rgba(197,160,89,0.95)',
            }}
          >
            ·
          </span>{' '}
          SISTEMA DE SIMULACIÓN CLÍNICA
        </h1>

        <p
          className="mt-3 font-mono-tech text-xs tracking-[0.22em] text-[#e2c275] uppercase"
          style={{
            textShadow: '0 0 10px rgba(226,194,117,0.75), 0 0 24px rgba(27,94,56,0.6)',
          }}
        >
          Carrera de Medicina · Hospital Universitario Simulado
        </p>
      </div>

      {/* Top subtle scene badge during exterior clips */}
      {activeCaption && (
        <div className="pointer-events-none absolute top-5 left-6 flex items-center gap-2.5 border border-[#c5a059]/45 bg-[#07170e]/85 px-3 py-1.5 font-mono-tech text-[10px] tracking-[0.18em] text-[#e2c275] uppercase">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff2e3b]" />
          {activeCaption}
        </div>
      )}

      {/* Bottom Controls: Sound Toggle + Skip */}
      <div className="absolute right-6 bottom-6 left-6 z-10 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleToggleSound();
          }}
          className={`inline-flex cursor-pointer items-center gap-2 border px-3.5 py-2 font-mono-tech text-[11px] tracking-wider uppercase transition-colors ${
            muted
              ? 'animate-pulse border-[#e2c275] bg-[#07170e]/95 text-[#fde68a] hover:bg-[#c5a059] hover:text-[#07170e]'
              : 'border-[#c5a059]/55 bg-[#07170e]/90 text-[#e2c275] hover:bg-[#c5a059] hover:text-[#07170e]'
          }`}
        >
          {muted ? (
            <>
              <VolumeX className="h-4 w-4 text-[#ff5a64]" /> Tocar para activar sonido y latido
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 text-emerald-400" /> Sonido + Latido ON
            </>
          )}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            completeIntro();
          }}
          className="inline-flex cursor-pointer items-center gap-2 border border-white/30 bg-[#07170e]/90 px-4 py-2 font-mono-tech text-[11px] tracking-wider text-white uppercase transition-colors hover:border-[#c5a059] hover:text-[#e2c275]"
        >
          Saltar intro <SkipForward className="h-4 w-4" />
        </button>
      </div>

      {/* Slim emerald-gold progress bar */}
      <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-1 bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-[#1b5e38] via-[#34d399] to-[#e2c275] transition-all duration-200"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
