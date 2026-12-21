/*
  A small music box plays "Silent Night" (Franz Xaver Gruber, 1818) while the messages and the letter are read.
  When the star is lit, a piano takes over with "O Holy Night" (Adolphe Adam, 1847), "The First Noel" and
  "Auld Lang Syne" (both traditional), and then starts again. All of them are in the public domain.
*/
import carolsFile from '../music/carols.mp3';

type Note = [pitch: number, beats: number];

// "Silent Night" in C, three beats to a bar. Pitches are MIDI numbers.
const MELODY: Note[] = [
  [67, 1.5], [69, 0.5], [67, 1], [64, 3],
  [67, 1.5], [69, 0.5], [67, 1], [64, 3],
  [74, 2], [74, 1], [71, 3],
  [72, 2], [72, 1], [67, 3],
  [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1],
  [67, 1.5], [69, 0.5], [67, 1], [64, 3],
  [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1],
  [67, 1.5], [69, 0.5], [67, 1], [64, 3],
  [74, 2], [74, 1], [77, 1.5], [74, 0.5], [71, 1],
  [72, 3], [76, 3],
  [72, 1], [67, 1], [64, 1], [67, 1.5], [65, 0.5], [62, 1],
  [60, 3], [60, 3],
];
const C = [48, 55, 60, 64];
const F = [53, 57, 60, 65];
const G7 = [43, 53, 59, 62];
// One chord per bar
const CHORDS = [C, C, C, C, G7, G7, C, C, F, F, C, C, F, F, C, C, G7, G7, C, C, C, G7, C, C];
const BEAT = 0.66;
const BARS = CHORDS.length + 1;

/** Notes that fit all three carols, from low to high. */
const SKY_NOTES = [72, 74, 79, 81, 84, 86, 91, 93, 96];

/** Something that plays: straight to the speaker, and into the echo of the room. */
interface Voice {
  dry: GainNode;
  echo: GainNode;
}

export class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private box!: Voice;
  private bells!: Voice;
  private piano!: GainNode;
  private song: HTMLAudioElement | null = null;
  private playing: 'nothing' | 'box' | 'carols' = 'nothing';
  /** The piano should take over as soon as its file has arrived. */
  private due = false;
  private tries = 0;
  private timer = 0;
  private pass = 0;
  private startAt = 0;
  private nextBar = 0;

  constructor(public muted: boolean) {}

  /** Must run inside a tap or key press. Phones refuse to play sound otherwise. */
  unlock() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    // Lets iPhones play the music even when the silent switch is on
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';

    const ctx = new Ctx();
    this.ctx = ctx;
    this.out = ctx.createGain();
    this.out.gain.value = this.muted ? 0 : 1;
    this.out.connect(ctx.destination);

    const seconds = 3.4;
    const echo = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = echo.getChannelData(ch);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.8);
    }
    const room = ctx.createConvolver();
    room.buffer = echo;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    room.connect(wet).connect(this.out);
    const voice = (level: number): Voice => {
      const dry = ctx.createGain();
      const into = ctx.createGain();
      dry.gain.value = into.gain.value = level;
      dry.connect(this.out);
      into.connect(room);
      return { dry, echo: into };
    };
    this.box = voice(0);
    this.bells = voice(0.8);
    this.piano = ctx.createGain();
    this.piano.gain.value = 0;
    this.piano.connect(this.out);
    void ctx.resume();

    const el = new Audio(carolsFile);
    el.loop = true;
    el.preload = 'auto';
    // When the connection drops, the music box covers for the piano until the file has arrived
    el.addEventListener('error', () => {
      if (this.playing === 'carols') {
        this.start();
        this.due = true;
      }
      if (this.tries++ > 12) return;
      setTimeout(() => {
        if (!el.error) return;
        el.load();
        if (this.due) this.playPiano();
      }, Math.min(8, this.tries) * 1000);
    });
    el.addEventListener('playing', () => {
      this.tries = 0;
      if (!this.due) return;
      this.due = false;
      this.playing = 'carols';
      this.quietBox(3);
      this.glide(this.piano.gain, 0.95, 0.4);
    });
    ctx.createMediaElementSource(el).connect(this.piano);
    this.song = el;
    // A short silent start now, so the real start doesn't need another tap
    el.play().then(
      () => {
        if (this.due || this.playing === 'carols') return;
        el.pause();
        el.currentTime = 0;
      },
      () => {},
    );
  }

  private glide(gain: AudioParam, to: number, seconds: number) {
    const now = this.ctx!.currentTime;
    const from = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(from, now);
    gain.linearRampToValueAtTime(to, now + seconds);
  }
  private quietBox(seconds: number) {
    this.glide(this.box.dry.gain, 0, seconds);
    this.glide(this.box.echo.gain, 0, seconds);
    setTimeout(() => this.playing !== 'box' && clearInterval(this.timer), seconds * 1000);
  }

  /** The music box, from the moment the gift opens. */
  start() {
    this.playing = 'box';
    this.due = false;
    if (!this.ctx) return;
    this.glide(this.box.dry.gain, 0.8, 0.05);
    this.glide(this.box.echo.gain, 0.8, 0.05);
    this.musicBox();
  }

  /** The piano takes over. Call it inside the tap that lights the star. The file begins with a short silence, for the chime. */
  carols() {
    const el = this.song;
    if (!el) return;
    this.due = true;
    this.tries = 0;
    if (el.error) el.load();
    else el.currentTime = 0;
    this.playPiano();
  }
  private playPiano() {
    this.song?.play().catch((err: DOMException) => {
      // Still blocked: try again the next time they touch the screen
      if (err.name === 'NotAllowedError') addEventListener('pointerup', () => this.due && this.playPiano(), { once: true });
    });
  }

  /** Turns the music down while someone prays, and back up afterwards. */
  hush(on: boolean) {
    if (!this.ctx) return;
    const part = on ? 0.55 : 1;
    if (this.playing === 'carols') this.glide(this.piano.gain, 0.95 * part, 2.5);
    if (this.playing !== 'box') return;
    this.glide(this.box.dry.gain, 0.8 * part, 2.5);
    this.glide(this.box.echo.gain, 0.8 * part, 2.5);
  }

  stop(seconds: number) {
    this.playing = 'nothing';
    this.due = false;
    if (!this.ctx) return;
    this.quietBox(seconds);
    this.glide(this.piano.gain, 0, seconds);
    setTimeout(() => this.playing !== 'carols' && this.song?.pause(), seconds * 1000);
  }

  setMuted(on: boolean) {
    this.muted = on;
    if (this.ctx) this.out.gain.setTargetAtTime(on ? 0 : 1, this.ctx.currentTime, 0.12);
  }

  /** Quiet while the page is in the background. */
  setAwake(on: boolean) {
    if (!this.ctx) return;
    if (on) {
      void this.ctx.resume();
      if (this.due || this.playing === 'carols') this.playPiano();
    } else {
      this.song?.pause();
      void this.ctx.suspend();
    }
  }

  /** A rising run of bells for the moment the star is lit. */
  chime() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.05;
    [72, 76, 79, 84, 88, 91, 96].forEach((n, i) => this.tine(this.bells, n, t + i * 0.13, 0.1 + i * 0.008, 3.2));
  }

  /** One bell for a star they put in the sky themselves. The higher the star, the higher the note. */
  twinkle(height: number) {
    if (!this.ctx) return;
    const i = Math.round(Math.min(1, Math.max(0, height)) * (SKY_NOTES.length - 1));
    this.tine(this.bells, SKY_NOTES[i], this.ctx.currentTime + 0.01, 0.13, 3);
  }

  /** Soft bells, falling with the star that carries a wish. */
  fallingStar() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.05;
    [...SKY_NOTES].reverse().forEach((n, i) => this.tine(this.bells, n, t + i * 0.19, 0.05 + i * 0.006, 3));
  }

  /** Sleigh bells passing in the distance. */
  jingle() {
    const ctx = this.ctx;
    if (!ctx) return;
    const pan = ctx.createStereoPanner?.();
    const g = ctx.createGain();
    const t0 = ctx.currentTime + 0.2;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.5, t0 + 5);
    g.gain.linearRampToValueAtTime(0, t0 + 11);
    if (pan) {
      pan.pan.setValueAtTime(-0.8, t0);
      pan.pan.linearRampToValueAtTime(0.8, t0 + 11);
      g.connect(pan).connect(this.out);
    } else g.connect(this.out);
    for (let i = 0; i < 38; i++) {
      const at = t0 + i * 0.29;
      for (const f of [4210, 5380, 6790]) {
        const o = ctx.createOscillator();
        const e = ctx.createGain();
        o.frequency.value = f * (0.985 + Math.random() * 0.03);
        const loud = (i % 2 ? 0.006 : 0.011) * (0.7 + Math.random() * 0.6);
        e.gain.setValueAtTime(loud, at);
        e.gain.exponentialRampToValueAtTime(0.00005, at + 0.16);
        o.connect(e).connect(g);
        o.start(at);
        o.stop(at + 0.18);
      }
    }
  }

  /* ---- The music box ---- */

  private tine(to: Voice, note: number, at: number, loud: number, ring: number) {
    const ctx = this.ctx!;
    const f = 440 * Math.pow(2, (note - 69) / 12);
    const e = ctx.createGain();
    e.connect(to.dry);
    e.connect(to.echo);
    e.gain.setValueAtTime(0, at);
    e.gain.linearRampToValueAtTime(loud, at + 0.004);
    e.gain.exponentialRampToValueAtTime(0.0001, at + ring);
    for (const [ratio, level, length] of [
      [1, 1, 1],
      [2.001, 0.28, 0.6],
      [4.02, 0.12, 0.22],
      [6.27, 0.07, 0.08],
    ]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f * ratio;
      g.gain.setValueAtTime(level, at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + ring * length);
      o.connect(g).connect(e);
      o.start(at);
      o.stop(at + ring + 0.05);
    }
  }

  private pad(notes: number[], at: number, seconds: number, loud: number) {
    const ctx = this.ctx!;
    for (const n of notes) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = 440 * Math.pow(2, (n - 69) / 12);
      o.detune.value = (Math.random() - 0.5) * 8;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(loud, at + seconds * 0.45);
      g.gain.linearRampToValueAtTime(0.0001, at + seconds * 1.25);
      o.connect(g).connect(this.box.echo);
      o.start(at);
      o.stop(at + seconds * 1.3);
    }
  }

  private musicBox() {
    const ctx = this.ctx;
    if (!ctx) return;
    clearInterval(this.timer);
    this.pass = 0;
    this.nextBar = 0;
    this.startAt = ctx.currentTime + 0.5;
    const ahead = () => {
      const bar = 3 * BEAT;
      while (this.startAt + this.nextBar * bar < ctx.currentTime + 1.2) {
        this.playBar(this.nextBar % BARS, this.startAt + this.nextBar * bar);
        this.nextBar++;
        if (this.nextBar % BARS === 0) this.pass++;
      }
    };
    ahead();
    this.timer = window.setInterval(ahead, 250);
  }

  private playBar(bar: number, at: number) {
    const chord = CHORDS[bar];
    if (!chord) return; // A breath before it begins again
    const kind = this.pass % 3;
    // Slight unevenness, like a spring slowly winding down
    const human = () => (Math.random() - 0.5) * 0.016;

    let beat = 0;
    for (const [note, beats] of MELODY) {
      if (beat >= bar * 3 && beat < bar * 3 + 3) {
        const t = at + (beat - bar * 3) * BEAT + human();
        const up = kind === 2 ? 24 : 12;
        this.tine(this.box, note + up, t, 0.17, 2.6);
        if (kind === 2) this.tine(this.box, note + 12, t + 0.012, 0.09, 2.4);
      }
      beat += beats;
    }
    this.tine(this.box, chord[0] + 12, at + human(), 0.1, 2.8);
    if (kind > 0) {
      const steps = [1, 2, 3, 2, 1];
      steps.forEach((s, i) => this.tine(this.box, chord[s] + 12, at + (i + 1) * 0.5 * BEAT + human(), 0.045, 1.7));
    } else {
      this.tine(this.box, chord[2] + 12, at + BEAT + human(), 0.05, 1.9);
      this.tine(this.box, chord[3] + 12, at + 2 * BEAT + human(), 0.05, 1.9);
    }
    this.pad(chord, at, 3 * BEAT, kind > 0 ? 0.03 : 0.018);
  }
}
