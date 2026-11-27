class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playJump() {
    this.playTone(320, 0.16, 'sine', 0.14, 0, 580);
  }

  public playCoin() {
    this.playTone(784, 0.09, 'triangle', 0.15, 0);
    this.playTone(1046.5, 0.16, 'triangle', 0.15, 0.07);
  }

  public playDogBark() {
    this.playTone(220, 0.09, 'sawtooth', 0.12, 0, 140);
    this.playTone(250, 0.11, 'sawtooth', 0.12, 0.11, 130);
  }

  public playFriendChat() {
    this.playTone(440, 0.08, 'sine', 0.12, 0);
    this.playTone(554, 0.1, 'sine', 0.12, 0.09);
  }

  public playSplash() {
    this.playTone(190, 0.15, 'triangle', 0.12, 0, 110);
  }

  public playCorrect() {
    this.playTone(523.25, 0.11, 'triangle', 0.16, 0);
    this.playTone(659.25, 0.11, 'triangle', 0.16, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.18, 0.18);
  }

  public playWrong() {
    this.playTone(240, 0.14, 'sawtooth', 0.1, 0, 190);
    this.playTone(190, 0.2, 'sawtooth', 0.1, 0.14, 150);
  }

  public playArriveWarung() {
    this.playTone(587.33, 0.1, 'sine', 0.15, 0);
    this.playTone(880, 0.24, 'sine', 0.16, 0.1);
  }

  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === 3 ? 0.35 : 0.14, 'triangle', 0.16, idx * 0.11);
    });
  }
}

export const soundEngine = new SoundEngine();
