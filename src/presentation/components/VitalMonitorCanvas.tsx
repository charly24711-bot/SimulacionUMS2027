import { useEffect, useRef } from 'react';
import {
  sampleEcgWaveform,
  samplePlethWaveform,
  type AlertLevel,
  type VitalSigns,
} from '../../domain/physiology/physiologyEngine';

interface VitalMonitorCanvasProps {
  vitals: VitalSigns;
  alertLevel: AlertLevel;
  running: boolean;
  audioEnabled: boolean;
  compact?: boolean;
}

export function VitalMonitorCanvas({
  vitals,
  alertLevel,
  running,
  audioEnabled,
  compact = false,
}: VitalMonitorCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const vitalsRef = useRef(vitals);
  const runningRef = useRef(running);
  const audioRef = useRef(audioEnabled);
  const alertRef = useRef(alertLevel);

  vitalsRef.current = vitals;
  runningRef.current = running;
  audioRef.current = audioEnabled;
  alertRef.current = alertLevel;

  // Optional Web Audio monitor QRS beep & arrest alarm
  useEffect(() => {
    if (!audioEnabled || !running) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    let timer = 0;

    const playTone = (freq: number, durationMs: number, gainVal: number) => {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(gainVal, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + durationMs / 1000);
      } catch {
        // Ignore audio context errors
      }
    };

    const scheduleBeep = () => {
      const v = vitalsRef.current;
      if (!runningRef.current || !audioRef.current) return;

      if (v.rhythm === 'asystole' || v.rhythm === 'vfib') {
        playTone(440, 420, 0.06);
        timer = window.setTimeout(scheduleBeep, 750);
        return;
      }

      const intervalMs = Math.max(320, Math.round(60000 / Math.max(v.hr, 40)));
      // Pitch tracks SpO2 like a real hospital monitor!
      const pitch = 520 + Math.max(0, v.spo2 - 70) * 12;
      playTone(pitch, 75, 0.045);
      timer = window.setTimeout(scheduleBeep, intervalMs);
    };

    scheduleBeep();
    return () => {
      window.clearTimeout(timer);
      ctx.close().catch(() => {});
    };
  }, [audioEnabled, running]);

  // 60fps Live ECG + Plethysmograph Canvas Sweep
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let simTime = 0;
    let lastTs = performance.now();

    const width = canvas.width;
    const height = canvas.height;
    const ecgBuffer = new Float32Array(width);
    const plethBuffer = new Float32Array(width);
    let cursorX = 0;

    const drawGrid = () => {
      ctx.fillStyle = '#040a07';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(197, 160, 89, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (runningRef.current) {
        const steps = Math.max(1, Math.round(dt * 125));
        const v = vitalsRef.current;
        for (let i = 0; i < steps; i++) {
          simTime += 0.008;
          cursorX = (cursorX + 1) % width;
          ecgBuffer[cursorX] = sampleEcgWaveform(v.rhythm, simTime, v.hr);
          plethBuffer[cursorX] = samplePlethWaveform(simTime, v.hr, v.spo2);
        }
      }

      drawGrid();

      // Lead II ECG trace (top half)
      const isDanger = alertRef.current === 'arrest' || alertRef.current === 'critical';
      ctx.strokeStyle = isDanger ? '#ff2e3b' : '#22c55e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const ecgCenterY = height * 0.34;
      const ecgAmp = height * 0.22;

      for (let x = 0; x < width; x++) {
        const gapDist = (x - cursorX + width) % width;
        if (gapDist < 14) continue;
        const y = ecgCenterY - ecgBuffer[x] * ecgAmp;
        if (gapDist === 14 || x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Pleth / SpO2 trace (bottom half)
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const plethCenterY = height * 0.77;
      const plethAmp = height * 0.14;
      for (let x = 0; x < width; x++) {
        const gapDist = (x - cursorX + width) % width;
        if (gapDist < 14) continue;
        const y = plethCenterY - plethBuffer[x] * plethAmp;
        if (gapDist === 14 || x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Labels
      ctx.fillStyle = isDanger ? '#ff5a64' : '#4ade80';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.fillText(`DERIVACIÓN II · ${vitalsRef.current.rhythm.toUpperCase()}`, 12, 18);

      ctx.fillStyle = '#22d3ee';
      ctx.fillText('PLETISMOGRAFÍA · SpO2', 12, height * 0.56);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="relative overflow-hidden border border-white/15 bg-[#040a07]">
      <canvas
        ref={canvasRef}
        width={760}
        height={compact ? 140 : 230}
        className={compact ? 'block h-[126px] w-full' : 'block h-[210px] w-full sm:h-[230px]'}
      />
    </div>
  );
}
