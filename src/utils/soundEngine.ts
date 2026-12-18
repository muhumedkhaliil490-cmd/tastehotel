// Web Audio API tactile sound engine with clean gain gating & cooldowns

class TasteHavenSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;
  private lastGlobalClickAt = 0;
  private lastSemanticSoundAt = 0;

  constructor() {
    try {
      const saved = localStorage.getItem('tasteHavenSoundEnabled');
      if (saved === 'false') this.enabled = false;
    } catch {
      // Ignore storage errors
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(val: boolean): void {
    this.enabled = val;
    try {
      localStorage.setItem('tasteHavenSoundEnabled', String(val));
    } catch {
      // Ignore storage errors
    }
    if (val) {
      this.playClick(true);
    }
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    // Soft attack & exponential decay gate to eliminate clicks/pops
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public markSemanticTriggered(): void {
    this.lastSemanticSoundAt = performance.now();
  }

  // Soft gated click for any button, link, tab, or toggle everywhere
  public playClick(force = false): void {
    const now = performance.now();
    if (!force) {
      if (now - this.lastSemanticSoundAt < 90) return;
      if (now - this.lastGlobalClickAt < 50) return;
    }
    this.lastGlobalClickAt = now;
    this.playTone(540, 0.065, 'triangle', 0.055, 0, 720);
  }

  public playClose(): void {
    this.markSemanticTriggered();
    this.playTone(440, 0.08, 'sine', 0.06, 0, 290);
  }

  public playAddCart(): void {
    this.markSemanticTriggered();
    this.playTone(523.25, 0.09, 'triangle', 0.075, 0);
    this.playTone(659.25, 0.11, 'triangle', 0.08, 0.065);
    this.playTone(783.99, 0.14, 'sine', 0.085, 0.13);
  }

  public playTease(step: number): void {
    this.markSemanticTriggered();
    if (step === 1) {
      this.playTone(380, 0.12, 'triangle', 0.09, 0, 620);
    } else if (step === 2) {
      this.playTone(480, 0.12, 'triangle', 0.09, 0, 780);
      this.playTone(780, 0.12, 'sine', 0.07, 0.1, 920);
    } else {
      this.playCelebration();
    }
  }

  public playSuccess(): void {
    this.markSemanticTriggered();
    this.playTone(523.25, 0.12, 'sine', 0.08, 0);
    this.playTone(659.25, 0.12, 'sine', 0.08, 0.08);
    this.playTone(783.99, 0.16, 'sine', 0.085, 0.16);
    this.playTone(1046.5, 0.24, 'triangle', 0.08, 0.24);
  }

  public playCelebration(): void {
    this.markSemanticTriggered();
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, idx % 2 === 0 ? 'triangle' : 'sine', 0.085, idx * 0.08);
    });
  }

  public playWarn(): void {
    this.markSemanticTriggered();
    this.playTone(260, 0.12, 'sawtooth', 0.045, 0, 210);
    this.playTone(220, 0.15, 'sawtooth', 0.045, 0.13, 180);
  }

  public playMessage(): void {
    this.markSemanticTriggered();
    this.playTone(620, 0.07, 'sine', 0.06, 0, 880);
  }
}

export const soundEngine = new TasteHavenSoundEngine();
