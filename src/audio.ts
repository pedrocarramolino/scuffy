// Sonidos sintetizados con Web Audio (sin archivos externos).

class Sfx {
  private ctx: AudioContext | null = null;
  enabled = true;

  private ac(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  unlock() {
    this.ac();
  }

  tone(freq: number, dur = 0.12, type: OscillatorType = 'sine', vol = 0.14, slideTo?: number, delay = 0) {
    const ac = this.ac();
    if (!ac) return;
    const t = ac.currentTime + delay;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  tap() { this.tone(520, 0.06, 'triangle', 0.08); }
  pop() { this.tone(700, 0.08, 'sine', 0.13, 1200); }
  boing() { this.tone(260, 0.22, 'sine', 0.16, 520); }
  coin() { this.tone(988, 0.08, 'square', 0.06); this.tone(1319, 0.16, 'square', 0.06, undefined, 0.07); }
  ok() { this.tone(660, 0.1, 'triangle', 0.12); this.tone(880, 0.14, 'triangle', 0.12, undefined, 0.08); }
  bad() { this.tone(220, 0.25, 'sawtooth', 0.08, 110); }
  eat() { for (let i = 0; i < 3; i++) this.tone(180 + i * 20, 0.07, 'square', 0.05, 120, i * 0.17); }
  purr() { this.tone(110, 0.3, 'sine', 0.07, 95); }
  splash() { this.tone(900, 0.3, 'sine', 0.05, 300); }
  levelUp() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.12, undefined, i * 0.1)); }
  click() { this.tone(1500, 0.03, 'square', 0.04); }
  /** Notas de una escala pentatónica. */
  note(i: number, dur = 0.25) {
    const scale = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
    this.tone(scale[((i % scale.length) + scale.length) % scale.length], dur, 'triangle', 0.14);
  }
  kick() { this.tone(140, 0.12, 'sine', 0.2, 50); }
  hat() { this.tone(6000, 0.03, 'square', 0.02); }
}

export const sfx = new Sfx();
