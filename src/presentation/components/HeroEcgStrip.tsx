import { useEffect, useRef } from 'react';

/**
 * Live 60fps ICU ECG Lead II phosphor-sweep monitor strip for the Option C hero.
 */
export function HeroEcgStrip() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent ? parent.clientWidth : 900;
      height = 76;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Realistic P-QRS-T cardiac cycle normalized on [0, 1]
    const ecgSample = (phase: number): number => {
      const p = 0.14 * Math.exp(-Math.pow((phase - 0.18) / 0.032, 2));
      const q = -0.14 * Math.exp(-Math.pow((phase - 0.305) / 0.011, 2));
      const r = 1.0 * Math.exp(-Math.pow((phase - 0.33) / 0.013, 2));
      const s = -0.28 * Math.exp(-Math.pow((phase - 0.358) / 0.012, 2));
      const t = 0.28 * Math.exp(-Math.pow((phase - 0.56) / 0.055, 2));
      return p + q + r + s + t;
    };

    const startTime = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      ctx.clearRect(0, 0, width, height);

      const baseline = height * 0.62;
      const amp = height * 0.44;
      const beatPx = 148;
      const speedPx = prefersReduced ? 0 : 96;
      const scrollOffset = elapsed * speedPx;

      // Subtle background grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, baseline);
      ctx.lineTo(width, baseline);
      ctx.stroke();

      // Continuous glowing ECG waveform
      const grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0, 'rgba(255, 90, 64, 0.12)');
      grad.addColorStop(0.25, 'rgba(255, 96, 68, 0.78)');
      grad.addColorStop(0.55, '#ff7349');
      grad.addColorStop(0.85, '#ff454f');
      grad.addColorStop(1, 'rgba(255, 69, 79, 0.22)');

      ctx.save();
      ctx.shadowColor = 'rgba(255, 75, 58, 0.85)';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.9;
      ctx.beginPath();

      for (let x = 0; x <= width; x += 2) {
        const phase = (((x + scrollOffset) % beatPx) + beatPx) % beatPx / beatPx;
        const y = baseline - ecgSample(phase) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-white/15 bg-[#07150e]/80 px-5 pt-3 pb-2 shadow-[0_14px_40px_rgba(0,0,0,0.55)] backdrop-blur-md">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] tracking-[0.14em] uppercase">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[#a9bab0]">
          <span className="text-white/90">ECG DERIVACIÓN II</span>
          <span>
            FC <strong className="text-white">72</strong>
          </span>
          <span>
            TEMP <strong className="text-white">36.7°C</strong>
          </span>
          <span>
            ESTADO: <strong className="text-[#e2c275]">ESTABLE</strong>
          </span>
        </div>
        <span className="hidden text-[#a9bab0] sm:inline">
          ESTADO: <strong className="text-white">ESTABLE</strong>
        </span>
      </div>
      <canvas ref={canvasRef} className="block h-[76px] w-full" />
    </div>
  );
}
