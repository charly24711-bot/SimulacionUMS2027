import { useEffect, useRef } from 'react';

interface ClinicalAmbientStageProps {
  variant?: 'gold' | 'crimson' | 'emerald';
  showCross?: boolean;
  showEcg?: boolean;
  showStreams?: boolean;
  watermarkText?: string;
  scrollProgress?: number;
}

/**
 * High-impact Halftone LED Matrix + Pulsing Medical Cross + Live White-Head ECG Sweep
 * inspired by the reference visual, adapted to UPMS emerald/gold/crimson palette.
 */
export function ClinicalAmbientStage({
  variant = 'crimson',
  showCross = false,
  showEcg = false,
  showStreams = false,
  watermarkText,
  scrollProgress = 0,
}: ClinicalAmbientStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let rafId = 0;

    interface Orb {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      ring: boolean;
      gold: boolean;
    }

    let orbs: Orb[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = parent ? parent.clientWidth : window.innerWidth;
      h = parent ? parent.clientHeight : 640;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      orbs = Array.from({ length: 18 }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.2 - Math.random() * 0.4,
        r: 14 + Math.random() * 34,
        ring: i % 3 === 0,
        gold: variant === 'gold' ? i % 2 === 0 : i % 4 === 0,
      }));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const ecgSample = (phase: number): number => {
      const p = 0.14 * Math.exp(-Math.pow((phase - 0.18) / 0.032, 2));
      const q = -0.15 * Math.exp(-Math.pow((phase - 0.305) / 0.011, 2));
      const r = 1.0 * Math.exp(-Math.pow((phase - 0.33) / 0.013, 2));
      const s = -0.32 * Math.exp(-Math.pow((phase - 0.358) / 0.012, 2));
      const t = 0.28 * Math.exp(-Math.pow((phase - 0.56) / 0.055, 2));
      return p + q + r + s + t;
    };

    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      // 1. Floating glowing halftone orbs & rings
      for (const orb of orbs) {
        if (!prefersReduced) {
          orb.x += orb.vx;
          orb.y += orb.vy;
          if (orb.y < -orb.r * 2) {
            orb.y = h + orb.r * 2;
            orb.x = Math.random() * w;
          }
          if (orb.x < -orb.r * 2) orb.x = w + orb.r * 2;
          if (orb.x > w + orb.r * 2) orb.x = -orb.r * 2;
        }

        const rgb = orb.gold ? '226, 194, 117' : variant === 'emerald' ? '52, 211, 153' : '255, 46, 59';
        if (orb.ring) {
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${rgb}, 0.24)`;
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
          grad.addColorStop(0, `rgba(${rgb}, 0.42)`);
          grad.addColorStop(0.45, `rgba(${rgb}, 0.14)`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Pulsing LED Halftone Medical Cross (when enabled)
      if (showCross) {
        const cx = w >= 1024 ? w * 0.74 : w * 0.5;
        const cy = h * 0.42;
        const pulse = prefersReduced ? 0.6 : 0.55 + 0.45 * Math.sin(t * 2.6);
        const step = 11;
        const arm = 76;
        const thick = 26;

        // Concentric radar rings around the cross
        for (let rr = 1; rr <= 2; rr++) {
          ctx.beginPath();
          ctx.arc(cx, cy, 96 + rr * 36 + pulse * 6, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 46, 59, ${(0.18 - rr * 0.05) * pulse})`;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 8]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        for (let dy = -arm; dy <= arm; dy += step) {
          for (let dx = -arm; dx <= arm; dx += step) {
            const inCross = Math.abs(dx) <= thick || Math.abs(dy) <= thick;
            if (!inCross) continue;
            const dist = Math.hypot(dx, dy);
            const wave = 0.5 + 0.5 * Math.sin(t * 4.5 - dist * 0.06);
            const dotR = 1.6 + wave * 1.9;
            ctx.beginPath();
            ctx.arc(cx + dx, cy + dy, dotR, 0, Math.PI * 2);
            ctx.fillStyle =
              wave > 0.82
                ? `rgba(255, 220, 220, ${0.75 * pulse})`
                : `rgba(255, 46, 59, ${(0.35 + wave * 0.55) * pulse})`;
            ctx.fill();
          }
        }
      }

      // 2b. Radiating LED Data-Stream Bars (for Módulos section)
      if (showStreams) {
        const cx = w * 0.5;
        const cy = h * 0.45;
        const streamCount = 36;
        for (let i = 0; i < streamCount; i++) {
          const ang = (i / streamCount) * Math.PI * 2;
          const speed = 42 + (i % 5) * 16;
          const r = ((t * speed + i * 37) % Math.max(w, h) * 0.55) + 60;
          const len = 10 + (i % 4) * 8;
          const x1 = cx + Math.cos(ang) * r;
          const y1 = cy + Math.sin(ang) * r * 0.72;
          const x2 = cx + Math.cos(ang) * (r + len);
          const y2 = cy + Math.sin(ang) * (r + len) * 0.72;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.strokeStyle =
            i % 3 === 0
              ? 'rgba(255, 255, 255, 0.35)'
              : i % 2 === 0
                ? 'rgba(226, 194, 117, 0.42)'
                : 'rgba(255, 46, 59, 0.45)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      // 3. Live Sweeping ECG Trace with Bright White Leading Head
      if (showEcg) {
        const baseY = h * 0.84;
        const amp = Math.min(72, h * 0.14);
        const beatPx = 210;
        const headX = prefersReduced ? w * 0.68 : ((t * 210) % (w + 180));
        const trailLen = Math.min(540, w * 0.65);

        // Faint full-width baseline ECG
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 46, 59, 0.14)';
        ctx.lineWidth = 1.4;
        for (let x = 0; x <= w; x += 3) {
          const ph = (x % beatPx) / beatPx;
          const y = baseY - ecgSample(ph) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Glowing swept segment ending in bright white head
        const startX = Math.max(0, headX - trailLen);
        const endX = Math.min(w, headX);
        if (endX > startX) {
          const grad = ctx.createLinearGradient(startX, 0, endX, 0);
          grad.addColorStop(0, 'rgba(255, 46, 59, 0)');
          grad.addColorStop(0.55, 'rgba(255, 46, 59, 0.85)');
          grad.addColorStop(0.92, '#ff6b6b');
          grad.addColorStop(1, '#ffffff');

          ctx.save();
          ctx.shadowColor = '#ff2e3b';
          ctx.shadowBlur = 14;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let x = startX; x <= endX; x += 2) {
            const ph = (x % beatPx) / beatPx;
            const y = baseY - ecgSample(ph) * amp;
            if (x === startX) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Bright white phosphor dot at headX
          if (headX <= w) {
            const hy = baseY - ecgSample((headX % beatPx) / beatPx) * amp;
            ctx.beginPath();
            ctx.arc(headX, hy, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
          }
          ctx.restore();
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [variant, showCross, showEcg, showStreams]);

  const driftX = (scrollProgress - 0.5) * 80;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Dense LED Halftone Dot-Matrix */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            variant === 'crimson'
              ? 'radial-gradient(rgba(255, 46, 59, 0.2) 1px, transparent 1px)'
              : 'radial-gradient(rgba(197, 160, 89, 0.18) 1px, transparent 1px)',
          backgroundSize: '12px 12px',
        }}
      />

      {/* Volumetric Ambient Glow */}
      <div
        className="animate-aura-breathe absolute -top-24 right-1/6 h-[460px] w-[460px] rounded-full blur-3xl"
        style={{
          background:
            variant === 'crimson'
              ? 'radial-gradient(circle, rgba(255,46,59,0.22) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(197,160,89,0.2) 0%, transparent 70%)',
        }}
      />

      {/* Kinetic Watermark Typography */}
      {watermarkText && (
        <div
          className="font-display absolute top-8 right-0 left-0 select-none text-center text-[clamp(74px,14vw,200px)] leading-none tracking-[0.06em] text-white/[0.028] uppercase will-change-transform"
          style={{ transform: `translate3d(${driftX}px, 0, 0)` }}
        >
          {watermarkText}
        </div>
      )}

      {/* Halftone Cross, Orbs & White-Head ECG Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
