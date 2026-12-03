export type AuscultationSoundKind =
  | 'normal_breath'
  | 'absent_breath'
  | 'stridor'
  | 'wheeze'
  | 'tachycardia'
  | 'weak_pulse';

export interface PhysicalExamPoint {
  id: string;
  label: string;
  zone: string;
  sound: AuscultationSoundKind;
  finding: string;
  isAbnormal: boolean;
}

/**
 * Real-time Web Audio synthesizer for clinical auscultation (0 external MP3 dependencies).
 * Produces realistic respiratory & cardiac acoustic signatures for bedside simulation.
 */
class ClinicalAuscultationPlayer {
  private ctx: AudioContext | null = null;
  private activeTimer: number | null = null;
  private activeNodes: AudioNode[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public stop() {
    if (this.activeTimer !== null) {
      window.clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    }
    this.activeNodes = [];
  }

  public play(
    kind: AuscultationSoundKind,
    options?: { heartRate?: number; respiratoryRate?: number; onEnded?: () => void },
  ) {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx) {
      options?.onEnded?.();
      return;
    }

    const durationSec = 3.6;
    const now = ctx.currentTime;

    if (kind === 'tachycardia' || kind === 'weak_pulse') {
      this.playCardiacBeats(ctx, now, durationSec, options?.heartRate ?? 124, kind === 'weak_pulse');
    } else {
      this.playRespiratorySound(ctx, now, durationSec, kind, options?.respiratoryRate ?? 28);
    }

    this.activeTimer = window.setTimeout(() => {
      this.stop();
      options?.onEnded?.();
    }, durationSec * 1000);
  }

  private playCardiacBeats(
    ctx: AudioContext,
    startTime: number,
    durationSec: number,
    bpm: number,
    weak: boolean,
  ) {
    const interval = 60 / Math.max(45, Math.min(180, bpm));
    const gainScale = weak ? 0.32 : 0.75;

    for (let t = 0; t < durationSec; t += interval) {
      const beatStart = startTime + t;
      // S1 ("lub")
      this.triggerThump(ctx, beatStart, 62, 0.08, 0.55 * gainScale);
      // S2 ("dub")
      this.triggerThump(ctx, beatStart + interval * 0.32, 78, 0.065, 0.42 * gainScale);
    }
  }

  private triggerThump(
    ctx: AudioContext,
    at: number,
    freq: number,
    len: number,
    peakGain: number,
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, at);
    osc.frequency.exponentialRampToValueAtTime(28, at + len);

    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peakGain, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + len);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + len + 0.02);
    this.activeNodes.push(osc, gain);
  }

  private playRespiratorySound(
    ctx: AudioContext,
    startTime: number,
    durationSec: number,
    kind: AuscultationSoundKind,
    rr: number,
  ) {
    const bufferSize = Math.floor(ctx.sampleRate * durationSec);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    const masterGain = ctx.createGain();

    if (kind === 'absent_breath') {
      filter.type = 'lowpass';
      filter.frequency.value = 180;
    } else if (kind === 'stridor') {
      filter.type = 'bandpass';
      filter.frequency.value = 920;
      filter.Q.value = 7.5;
    } else if (kind === 'wheeze') {
      filter.type = 'bandpass';
      filter.frequency.value = 540;
      filter.Q.value = 9.0;
    } else {
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      filter.Q.value = 1.4;
    }

    // Envelope modulated by respiratory rate
    const breathPeriod = 60 / Math.max(10, Math.min(40, rr));
    const baseGain = kind === 'absent_breath' ? 0.035 : kind === 'normal_breath' ? 0.22 : 0.34;
    masterGain.gain.setValueAtTime(0.001, startTime);

    for (let t = 0; t < durationSec; t += breathPeriod) {
      const cycleStart = startTime + t;
      const peak = cycleStart + breathPeriod * 0.35;
      const end = Math.min(startTime + durationSec, cycleStart + breathPeriod * 0.9);
      masterGain.gain.linearRampToValueAtTime(baseGain, peak);
      masterGain.gain.linearRampToValueAtTime(0.01, end);
    }

    noise.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);
    noise.start(startTime);
    noise.stop(startTime + durationSec);
    this.activeNodes.push(noise, filter, masterGain);

    // Add subtle musical overtone for stridor or wheeze
    if (kind === 'stridor' || kind === 'wheeze') {
      const tone = ctx.createOscillator();
      const toneGain = ctx.createGain();
      tone.type = 'triangle';
      tone.frequency.value = kind === 'stridor' ? 880 : 490;
      toneGain.gain.value = 0.045;
      tone.connect(toneGain);
      toneGain.connect(ctx.destination);
      tone.start(startTime);
      tone.stop(startTime + durationSec);
      this.activeNodes.push(tone, toneGain);
    }
  }
}

export const auscultationPlayer = new ClinicalAuscultationPlayer();

/** Returns the 5 bedside physical-exam / stethoscope points tailored to a patient scene. */
export function getExamPointsForScene(params: {
  focalZone: string;
  heartRate: number;
  respiratoryRate: number;
  spo2: number;
  perfusionState: 'normal' | 'pale' | 'cyanotic';
}): PhysicalExamPoint[] {
  const chestIssue = params.focalZone === 'chest' || params.spo2 < 93 || params.respiratoryRate >= 28;
  const airwayIssue = params.focalZone === 'neck_airway';
  const poorPerfusion = params.perfusionState !== 'normal' || params.heartRate >= 115;

  return [
    {
      id: 'exam-airway',
      label: 'Vía Aérea / Laringe',
      zone: 'Cuello anterior',
      sound: airwayIssue ? 'stridor' : 'normal_breath',
      finding: airwayIssue
        ? 'Estridor inspiratorio audible; sospecha de edema/obstrucción de vía aérea superior.'
        : 'Vía aérea permeable sin estridor ni gorgoteo.',
      isAbnormal: airwayIssue,
    },
    {
      id: 'exam-chest-r',
      label: 'Hemitórax Derecho',
      zone: '2º–4º EIC derecho',
      sound: chestIssue ? 'absent_breath' : 'normal_breath',
      finding: chestIssue
        ? 'Murmullo vesicular marcadamente disminuido/abolido en hemitórax derecho (sospecha neumotórax/hemotórax).'
        : 'Murmullo vesicular conservado bilateralmente, sin ruidos agregados.',
      isAbnormal: chestIssue,
    },
    {
      id: 'exam-chest-l',
      label: 'Hemitórax Izquierdo',
      zone: '2º–4º EIC izquierdo',
      sound: params.spo2 < 89 && !chestIssue ? 'wheeze' : 'normal_breath',
      finding:
        params.spo2 < 89 && !chestIssue
          ? 'Sibilancias espiratorias difusas bilaterales.'
          : 'Entrada de aire conservada en campo pulmonar izquierdo.',
      isAbnormal: params.spo2 < 89 && !chestIssue,
    },
    {
      id: 'exam-heart',
      label: 'Foco Cardíaco (4º EIC)',
      zone: 'Precordio',
      sound: 'tachycardia',
      finding:
        params.heartRate >= 100
          ? `Ruidos cardíacos rítmicos taquicárdicos (${params.heartRate} lpm), sin soplos audibles.`
          : `Ruidos cardíacos normofonéticos (${params.heartRate} lpm).`,
      isAbnormal: params.heartRate >= 100,
    },
    {
      id: 'exam-pulse',
      label: 'Pulso Radial y Perfusión',
      zone: 'Extremidad distal',
      sound: poorPerfusion ? 'weak_pulse' : 'tachycardia',
      finding: poorPerfusion
        ? 'Pulso radial rápido y filiforme, piel fría y llenado capilar > 2 segundos.'
        : 'Pulso radial lleno y simétrico; llenado capilar < 2 segundos.',
      isAbnormal: poorPerfusion,
    },
  ];
}
