// Sonidos y música sintetizados con Web Audio (sin archivos externos).

class Sfx {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  musicGain: GainNode | null = null;
  enabled = true;
  private sfxVol = 0.8;
  private musicVol = 0.35;

  /** Contexto de audio (se crea al primer toque del usuario). */
  ac(): AudioContext | null {
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      try {
        this.ctx = new AC();
      } catch {
        return null;
      }
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  setVolumes(sfx: number, music: number) {
    this.sfxVol = sfx;
    this.musicVol = music;
    this.applyVolumes();
  }

  private applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.sfxGain!.gain.setTargetAtTime(this.sfxVol * this.sfxVol, t, 0.05);
    this.musicGain!.gain.setTargetAtTime(this.musicVol * this.musicVol * 0.9, t, 0.2);
  }

  unlock() {
    this.ac();
  }

  tone(freq: number, dur = 0.12, type: OscillatorType = 'sine', vol = 0.14, slideTo?: number, delay = 0) {
    if (!this.enabled) return;
    const ac = this.ac();
    if (!ac || !this.sfxGain) return;
    const t = ac.currentTime + delay;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.sfxGain);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  /** Nota de metal con filtro y vibrato (trompeta). */
  private brass(freq: number, dur: number, delay: number) {
    if (!this.enabled) return;
    const ac = this.ac();
    if (!ac || !this.sfxGain) return;
    const t = ac.currentTime + delay;
    const o = ac.createOscillator();
    const lfo = ac.createOscillator();
    const lfoG = ac.createGain();
    const f = ac.createBiquadFilter();
    const g = ac.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq * 0.97, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
    lfo.frequency.value = 5.5;
    lfoG.gain.setValueAtTime(0, t);
    lfoG.gain.linearRampToValueAtTime(freq * 0.012, t + dur * 0.6);
    lfo.connect(lfoG).connect(o.frequency);
    f.type = 'lowpass';
    f.Q.value = 2;
    f.frequency.setValueAtTime(600, t);
    f.frequency.exponentialRampToValueAtTime(2600, t + 0.06);
    f.frequency.exponentialRampToValueAtTime(1400, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.11, t + 0.04);
    g.gain.setValueAtTime(0.09, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(this.sfxGain);
    o.start(t);
    lfo.start(t);
    o.stop(t + dur + 0.05);
    lfo.stop(t + dur + 0.05);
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
  giggle() { [880, 1046, 932, 1174, 988].forEach((f, i) => this.tone(f, 0.07, 'sine', 0.09, f * 1.25, i * 0.075)); }
  bounce(v = 1) { this.tone(160 + 80 * v, 0.1, 'sine', 0.05 + 0.1 * v, 90); }
  page() { this.tone(2400, 0.12, 'triangle', 0.02, 1200); this.tone(1800, 0.1, 'triangle', 0.02, 900, 0.09); }
  /** Pequeña fanfarria; cada vez una distinta. */
  trumpet() {
    const tunes = [
      [[392, 0.14], [392, 0.14], [392, 0.14], [523, 0.5]],
      [[523, 0.18], [659, 0.18], [784, 0.4]],
      [[392, 0.2], [523, 0.2], [659, 0.2], [784, 0.2], [659, 0.18], [784, 0.5]],
      [[466, 0.25], [440, 0.25], [415, 0.25], [392, 0.7]],
    ];
    let t = 0;
    for (const [f, d] of tunes[Math.floor(Math.random() * tunes.length)]) {
      this.brass(f, d, t);
      t += d * 0.95;
    }
  }
  /** Notas de una escala pentatónica. */
  note(i: number, dur = 0.25) {
    const scale = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
    this.tone(scale[((i % scale.length) + scale.length) % scale.length], dur, 'triangle', 0.14);
  }
  kick() { this.tone(140, 0.12, 'sine', 0.2, 50); }
  hat() { this.tone(6000, 0.03, 'square', 0.02); }
}

export const sfx = new Sfx();

// ---------------- Música de fondo generativa ----------------
// Progresiones suaves; de noche más lenta, más grave y con menos notas.
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
const DAY = { bpm: 76, chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], scale: [72, 74, 76, 79, 81, 84], density: 0.45 };
const NIGHT = { bpm: 58, chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], scale: [69, 72, 74, 76, 79], density: 0.22 };

class Music {
  private timer = 0;
  private nextTime = 0;
  private step = 0;
  private mode: 'day' | 'night' = 'day';
  private playing = false;

  setMode(m: 'day' | 'night') {
    this.mode = m;
  }

  start() {
    if (this.playing) return;
    const ac = sfx.ac();
    if (!ac) return;
    this.playing = true;
    this.nextTime = ac.currentTime + 0.1;
    this.timer = window.setInterval(() => this.schedule(), 120);
  }

  stop() {
    this.playing = false;
    clearInterval(this.timer);
  }

  get isPlaying() {
    return this.playing;
  }

  private schedule() {
    const ac = sfx.ac();
    const out = sfx.musicGain;
    if (!ac || !out) return;
    const p = this.mode === 'night' ? NIGHT : DAY;
    const eighth = 60 / p.bpm / 2;
    while (this.nextTime < ac.currentTime + 0.5) {
      const t = this.nextTime;
      const bar = Math.floor(this.step / 8) % p.chords.length;
      const beat = this.step % 8;
      const chord = p.chords[bar];
      if (beat === 0) {
        for (const n of chord) this.voice(out, midi(n), t, eighth * 8, 'triangle', 0.035, 0.6);
        this.voice(out, midi(chord[0] - 12), t, eighth * 3, 'sine', 0.07, 0.02);
      }
      if (beat === 4) this.voice(out, midi(chord[0] - 12), t, eighth * 3, 'sine', 0.055, 0.02);
      if (beat % 2 === 1 || Math.random() < 0.5) {
        if (Math.random() < p.density) {
          const n = p.scale[Math.floor(Math.random() * p.scale.length)];
          this.voice(out, midi(n), t, eighth * 1.8, 'sine', 0.05, 0.005);
        }
      }
      this.nextTime += eighth;
      this.step++;
    }
  }

  private voice(out: AudioNode, f: number, t: number, dur: number, type: OscillatorType, vol: number, attack: number) {
    const ac = out.context as AudioContext;
    const o = ac.createOscillator();
    const g = ac.createGain();
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1800;
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp).connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
}

export const music = new Music();
