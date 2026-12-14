import { Platform, Vibration } from 'react-native';

class SoundEngine {
  private ctx: any = null;
  private muted = false;

  private getCtx() {
    if (Platform.OS !== 'web' || this.muted) {
      return null;
    }
    const AudioCtx = (globalThis as any).AudioContext || (globalThis as any).webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted() {
    return this.muted;
  }

  public setMuted(val: boolean) {
    this.muted = val;
  }

  public toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  private playTone(freq: number, endFreq: number, duration: number, type: 'sine' | 'triangle' | 'sawtooth' = 'sine', gainVal = 0.08) {
    const ctx = this.getCtx();
    if (!ctx) {
      return;
    }
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Safe no-op if audio blocked
    }
  }

  public haptic(ms = 12) {
    if (Platform.OS !== 'web') {
      try {
        Vibration.vibrate(ms);
      } catch {
        // ignore
      }
    }
  }

  public playFlip() {
    this.playTone(440, 660, 0.08, 'triangle', 0.06);
    this.haptic(8);
  }

  public playMatch(combo = 1) {
    const base = 520 + Math.min(combo, 5) * 90;
    this.playTone(base, base * 1.35, 0.16, 'sine', 0.09);
    setTimeout(() => this.playTone(base * 1.25, base * 1.6, 0.14, 'triangle', 0.07), 70);
    this.haptic(18);
  }

  public playMismatch() {
    this.playTone(260, 140, 0.18, 'sawtooth', 0.06);
    this.haptic(28);
  }

  public playRelic(type: 'sonar_pulse' | 'chrono_anchor') {
    if (type === 'sonar_pulse') {
      this.playTone(720, 1180, 0.28, 'sine', 0.09);
    } else {
      this.playTone(600, 300, 0.35, 'triangle', 0.09);
    }
    this.haptic(24);
  }

  public playVictory() {
    [523, 659, 784, 1046].forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, freq * 1.05, 0.22, 'triangle', 0.08), idx * 90);
    });
    this.haptic(40);
  }
}

export const soundEngine = new SoundEngine();
