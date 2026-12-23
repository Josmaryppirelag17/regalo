/**
 * Synthesized Web Audio Christmas sound engine.
 * Provides a gentle music-box ambient loop, sleigh bells, chimes,
 * floral harp notes, gift unwrap rustle, and soft firework bursts
 * with zero external audio dependencies.
 */

type NoteStep = {
  freq: number;
  dur: number;
  delay: number;
};

// Tender music-box motif inspired by "Silent Night" (F Major)
const AMBIENT_MELODY: NoteStep[] = [
  { freq: 392.0, dur: 0.6, delay: 0.0 }, // G4
  { freq: 440.0, dur: 0.25, delay: 0.62 }, // A4
  { freq: 392.0, dur: 0.45, delay: 0.9 }, // G4
  { freq: 329.63, dur: 1.0, delay: 1.38 }, // E4

  { freq: 392.0, dur: 0.6, delay: 2.55 }, // G4
  { freq: 440.0, dur: 0.25, delay: 3.17 }, // A4
  { freq: 392.0, dur: 0.45, delay: 3.45 }, // G4
  { freq: 329.63, dur: 1.0, delay: 3.93 }, // E4

  { freq: 587.33, dur: 0.85, delay: 5.1 }, // D5
  { freq: 587.33, dur: 0.45, delay: 5.98 }, // D5
  { freq: 493.88, dur: 1.15, delay: 6.46 }, // B4

  { freq: 523.25, dur: 0.85, delay: 7.75 }, // C5
  { freq: 523.25, dur: 0.45, delay: 8.63 }, // C5
  { freq: 392.0, dur: 1.15, delay: 9.1 }, // G4

  { freq: 440.0, dur: 0.75, delay: 10.45 }, // A4
  { freq: 440.0, dur: 0.4, delay: 11.22 }, // A4
  { freq: 523.25, dur: 0.55, delay: 11.65 }, // C5
  { freq: 493.88, dur: 0.35, delay: 12.22 }, // B4
  { freq: 440.0, dur: 0.45, delay: 12.6 }, // A4
  { freq: 392.0, dur: 1.05, delay: 13.08 }, // G4

  { freq: 440.0, dur: 0.5, delay: 14.3 }, // A4
  { freq: 392.0, dur: 0.45, delay: 14.82 }, // G4
  { freq: 329.63, dur: 1.25, delay: 15.3 }, // E4
];

class ChristmasSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = false;
  private ambientTimer: number | null = null;
  private lastFlowerTone = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.28;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      this.ensureContext();
      this.startAmbientLoop();
      this.playChime([523.25, 659.25, 783.99], 0.08, 0.22);
    } else {
      this.stopAmbientLoop();
    }
  }

  public toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  private playMusicBoxTone(freq: number, startTime: number, duration: number, volume = 0.14): void {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.7);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.8);
    overtone.stop(startTime + duration + 0.8);
  }

  private startAmbientLoop(): void {
    this.stopAmbientLoop();
    const schedulePhrase = () => {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const base = ctx.currentTime + 0.12;
      AMBIENT_MELODY.forEach((n) => {
        this.playMusicBoxTone(n.freq * 1.5, base + n.delay, n.dur, 0.085);
      });
    };

    schedulePhrase();
    this.ambientTimer = window.setInterval(schedulePhrase, 17800);
  }

  private stopAmbientLoop(): void {
    if (this.ambientTimer !== null) {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  public playBellNote(freq: number): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playMusicBoxTone(freq, ctx.currentTime, 0.65, 0.28);
  }

  public playChime(freqs: number[], step = 0.09, volume = 0.18): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    freqs.forEach((f, idx) => {
      this.playMusicBoxTone(f, now + idx * step, 0.7, volume);
    });
  }

  public playFlowerChime(progressRatio: number): void {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastFlowerTone < 120) return;
    this.lastFlowerTone = nowMs;

    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const index = Math.min(pentatonic.length - 1, Math.floor(progressRatio * pentatonic.length));
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playMusicBoxTone(pentatonic[index], ctx.currentTime, 0.35, 0.1);
  }

  public playSleighBells(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2400 + Math.random() * 1400, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.09, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.2);
    }
  }

  public playUnlockFanfare(): void {
    if (!this.enabled) return;
    this.playChime([523.25, 659.25, 783.99, 1046.5], 0.1, 0.22);
  }

  public playGiftOpen(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    // Gentle paper/ribbon shimmer noise
    const bufferSize = ctx.sampleRate * 0.45;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start();

    this.playChime([587.33, 739.99, 880.0, 1174.66, 1479.98], 0.085, 0.2);
  }

  public playFireworkBurst(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.55;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900 + Math.random() * 500, now);
    filter.frequency.exponentialRampToValueAtTime(140, now + 0.5);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);

    // Subtle golden sparkle crackle
    for (let i = 0; i < 3; i++) {
      this.playMusicBoxTone(1400 + Math.random() * 900, now + 0.08 + i * 0.06, 0.14, 0.045);
    }
  }
}

export const soundEngine = new ChristmasSoundEngine();
