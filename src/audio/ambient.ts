// Ambient pond sound made entirely with the Web Audio API (no audio files):
// soft flowing water, the odd drip, and wind chimes on a pentatonic scale.
// Created on the first user click (browsers require a gesture) and off by default.

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timers: number[] = [];
let running = false;
let rainGain: GainNode | null = null;
let rainWanted = false;

const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66]; // C major pentatonic-ish
const VOLUME = 0.55;

function brownNoise(c: AudioContext, seconds = 4) {
  const buffer = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.2;
  }
  return buffer;
}

function startWater(c: AudioContext, out: AudioNode) {
  const src = c.createBufferSource();
  src.buffer = brownNoise(c);
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 520;
  filter.Q.value = 0.7;
  // Slow swell, like water lapping.
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.12;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 220;
  lfo.connect(lfoGain).connect(filter.frequency);
  const gain = c.createGain();
  gain.gain.value = 0.32;
  src.connect(filter).connect(gain).connect(out);
  src.start();
  lfo.start();
}

/** Soft rain: bright noise with a gentle hiss, faded in and out by setRainSound. */
function startRain(c: AudioContext, out: AudioNode) {
  const buffer = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 1200;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 6500;
  rainGain = c.createGain();
  rainGain.gain.value = 0;
  src.connect(hp).connect(lp).connect(rainGain).connect(out);
  src.start();
}

function drip(c: AudioContext, out: AudioNode) {
  const t = c.currentTime;
  const osc = c.createOscillator();
  osc.type = "sine";
  const f = 700 + Math.random() * 600;
  osc.frequency.setValueAtTime(f, t);
  osc.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.08);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.06, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.2);
}

function chime(c: AudioContext, out: AudioNode) {
  const t = c.currentTime;
  const base = CHIME_NOTES[Math.floor(Math.random() * CHIME_NOTES.length)];
  const pan = c.createStereoPanner();
  pan.pan.value = Math.random() * 1.4 - 0.7;
  pan.connect(out);
  // Metal tubes ring with slightly inharmonic overtones.
  [
    [1, 0.08, 3.2],
    [2.76, 0.03, 1.8],
    [5.4, 0.015, 0.9],
  ].forEach(([ratio, level, decay]) => {
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.value = base * ratio;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(level, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    osc.connect(g).connect(pan);
    osc.start(t);
    osc.stop(t + decay + 0.05);
  });
}

function schedule(fn: () => void, min: number, max: number) {
  const tick = () => {
    if (!running) return;
    fn();
    timers.push(window.setTimeout(tick, (min + Math.random() * (max - min)) * 1000));
  };
  timers.push(window.setTimeout(tick, (min + Math.random() * (max - min)) * 1000));
}

/** Turns the ambience on or off with a gentle fade. Safe to call repeatedly. */
export async function setAmbientSound(on: boolean) {
  try {
    if (on) {
      if (!ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        ctx = new Ctor();
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        startWater(ctx, master);
        startRain(ctx, master);
      }
      await ctx.resume();
      if (!running) {
        running = true;
        const c = ctx;
        const out = master!;
        schedule(() => chime(c, out), 1.5, 6);
        schedule(() => {
          // Chimes often ring in small clusters when the wind picks up.
          chime(c, out);
          window.setTimeout(() => running && chime(c, out), 180 + Math.random() * 250);
        }, 9, 20);
        schedule(() => drip(c, out), 2.5, 9);
      }
      master!.gain.cancelScheduledValues(ctx.currentTime);
      master!.gain.setTargetAtTime(VOLUME, ctx.currentTime, 0.6);
      setRainSound(rainWanted);
    } else if (ctx && master) {
      running = false;
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
      const c = ctx;
      window.setTimeout(() => {
        if (!running && c.state === "running") c.suspend().catch(() => undefined);
      }, 1500);
    }
  } catch {
    // No Web Audio support: stay silent.
  }
}

/** Fades the rain layer in or out (only audible while the ambient sound is on). */
export function setRainSound(on: boolean) {
  rainWanted = on;
  if (!ctx || !rainGain) return;
  rainGain.gain.cancelScheduledValues(ctx.currentTime);
  rainGain.gain.setTargetAtTime(on ? 0.22 : 0, ctx.currentTime, 1.2);
}

/** A short, friendly frog croak (two throaty pulses). Needs the sound to be on. */
export function croak() {
  if (!ctx || !master || !running) return;
  try {
    const c = ctx;
    const t = c.currentTime;
    [0, 0.22].forEach((delay, i) => {
      const osc = c.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(i ? 150 : 120, t + delay);
      osc.frequency.exponentialRampToValueAtTime(i ? 95 : 85, t + delay + 0.16);
      const band = c.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = 650;
      band.Q.value = 2.5;
      // Rapid flutter gives the throaty, ribbit-like texture.
      const flutter = c.createOscillator();
      flutter.frequency.value = 32;
      const flutterGain = c.createGain();
      flutterGain.gain.value = 0.5;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t + delay);
      g.gain.exponentialRampToValueAtTime(0.35, t + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.18);
      flutter.connect(flutterGain).connect(g.gain);
      osc.connect(band).connect(g).connect(master!);
      osc.start(t + delay);
      flutter.start(t + delay);
      osc.stop(t + delay + 0.2);
      flutter.stop(t + delay + 0.2);
    });
  } catch {
    // Ignore audio errors.
  }
}
