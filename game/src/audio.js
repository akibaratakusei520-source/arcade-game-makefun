// NOVA NET — synthesized sound effects. No audio files ship with the
// game: every blip is an oscillator shaped by WebAudio, so the game stays
// a handful of static files and plays with no network request.

/** All sound effects, built lazily on the first user gesture. */
export class SoundBank {
  constructor() {
    this.context = null;
    this.master = null;
    this.enabled = true;
  }

  /** Create the context. Call from a click or keypress, never on load. */
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.context.destination);
    } catch {
      this.context = null;
    }
  }

  /** One short tone: frequency glide, shape and length. */
  tone(fromHz, toHz, seconds, type, volume) {
    if (!this.context || !this.enabled) return;
    try {
      const now = this.context.currentTime;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(fromHz, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, toHz), now + seconds);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + seconds + 0.02);
    } catch {
      // A failed blip must never break the game loop.
    }
  }

  /** A bright two-note chime, pitched up with the combo. */
  collect(combo) {
    const step = Math.min(combo, 12);
    const base = 520 * Math.pow(1.059, step);
    this.tone(base, base * 1.5, 0.12, 'sine', 0.5);
    this.tone(base * 2, base * 2.4, 0.09, 'triangle', 0.25);
  }

  /** A short laser zap for a fired bolt. */
  shoot() {
    this.tone(880, 220, 0.14, 'square', 0.22);
  }

  /** A mine bursting: noise-like low thud plus a falling tone. */
  explosion() {
    this.tone(160, 38, 0.4, 'sawtooth', 0.6);
    this.tone(90, 30, 0.5, 'triangle', 0.5);
  }

  /** A soft warning buzz when a mine clips the drone. */
  hurt() {
    this.tone(220, 70, 0.35, 'sawtooth', 0.5);
  }

  /** Rising arpeggio when a new wave begins. */
  waveStart(wave) {
    const base = 330 + Math.min(wave, 10) * 12;
    this.tone(base, base, 0.1, 'triangle', 0.35);
    setTimeout(() => this.tone(base * 1.25, base * 1.25, 0.1, 'triangle', 0.35), 90);
    setTimeout(() => this.tone(base * 1.5, base * 1.5, 0.16, 'triangle', 0.4), 180);
  }

  /** A dull buzz when the player fires with no energy cell left. */
  denied() {
    this.tone(140, 110, 0.08, 'square', 0.2);
  }

  /** Low game-over descent. */
  gameOver() {
    this.tone(392, 392, 0.18, 'triangle', 0.4);
    setTimeout(() => this.tone(311, 311, 0.18, 'triangle', 0.4), 170);
    setTimeout(() => this.tone(233, 130, 0.5, 'triangle', 0.45), 340);
  }
}
