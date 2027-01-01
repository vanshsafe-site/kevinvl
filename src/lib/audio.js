/**
 * Pure Web Audio API engine for cozy cafe ambience & gentle exercise chimes.
 * Zero external audio files — works offline and loads instantaneously on mobile.
 */

let sharedCtx = null;

function getContext() {
  if (typeof window === "undefined") return null;
  if (!sharedCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/** Soft singing-bowl chime cues for JPMR, breathing, body scan, and eye rest. */
export function playChime(type = "release") {
  try {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const presets = {
      tense: { freqs: [392, 587.33], gain: 0.045, decay: 0.9 },     // warm G4-D5 gentle cue
      release: { freqs: [261.63, 392], gain: 0.055, decay: 1.5 },   // soft C4-G4 melt cue
      inhale: { freqs: [329.63], gain: 0.035, decay: 0.9 },         // gentle E4
      exhale: { freqs: [246.94], gain: 0.035, decay: 1.1 },         // warm B3
      done: { freqs: [261.63, 329.63, 392, 523.25], gain: 0.04, decay: 2.2 }, // cozy Cmaj7 chord
    };
    const p = presets[type] || presets.release;

    p.freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);

      g.gain.setValueAtTime(0.0001, now + idx * 0.07);
      g.gain.exponentialRampToValueAtTime(p.gain, now + idx * 0.07 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + p.decay);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + p.decay + 0.1);
    });
  } catch {
    // Audio playback may be blocked until first gesture.
  }
}

/* ---------- Multi-channel cozy cafe soundscape mixer ---------- */

function createNoiseBuffer(ctx, type = "brown", seconds = 3) {
  const length = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  if (type === "pink") {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
  } else {
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.02 * white) / 1.02;
      last = data[i];
      data[i] *= 0.32;
    }
  }
  return buffer;
}

class CafeSoundEngine {
  constructor() {
    this.initialized = false;
    this.master = null;
    this.gains = {};
    this.crackleTimer = null;
    this.chordTimer = null;
    this.fireLevel = 0;
    this.lofiLevel = 0;
  }

  init() {
    if (this.initialized) return getContext();
    const ctx = getContext();
    if (!ctx) return null;

    this.master = ctx.createGain();
    this.master.gain.value = 0.85;
    this.master.connect(ctx.destination);

    // 1. Rain on window (soft filtered pink noise)
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = createNoiseBuffer(ctx, "pink", 3);
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 920;
    rainFilter.Q.value = 0.45;
    const rainLow = ctx.createBiquadFilter();
    rainLow.type = "lowpass";
    rainLow.frequency.value = 1800;
    rainSrc.connect(rainFilter).connect(rainLow).connect(rainGain).connect(this.master);
    rainSrc.start();
    this.gains.rain = rainGain;

    // 2. Soft cafe murmur (warm brown noise rumble)
    const cafeGain = ctx.createGain();
    cafeGain.gain.value = 0;
    const cafeSrc = ctx.createBufferSource();
    cafeSrc.buffer = createNoiseBuffer(ctx, "brown", 4);
    cafeSrc.loop = true;
    const cafeFilter = ctx.createBiquadFilter();
    cafeFilter.type = "bandpass";
    cafeFilter.frequency.value = 260;
    cafeFilter.Q.value = 0.7;
    cafeSrc.connect(cafeFilter).connect(cafeGain).connect(this.master);
    cafeSrc.start();
    this.gains.cafe = cafeGain;

    // 3. Fireplace (deep warm rumble + random soft crackle pops)
    const fireGain = ctx.createGain();
    fireGain.gain.value = 0;
    const fireSrc = ctx.createBufferSource();
    fireSrc.buffer = createNoiseBuffer(ctx, "brown", 3);
    fireSrc.loop = true;
    const fireFilter = ctx.createBiquadFilter();
    fireFilter.type = "lowpass";
    fireFilter.frequency.value = 180;
    fireSrc.connect(fireFilter).connect(fireGain).connect(this.master);
    fireSrc.start();
    this.gains.fire = fireGain;

    // 4. Lo-fi Rhodes warm chords (gentle rotating jazz-cafe pads)
    const lofiGain = ctx.createGain();
    lofiGain.gain.value = 0;
    const lofiFilter = ctx.createBiquadFilter();
    lofiFilter.type = "lowpass";
    lofiFilter.frequency.value = 640;
    lofiFilter.connect(lofiGain).connect(this.master);
    this.lofiBus = lofiFilter;
    this.gains.lofi = lofiGain;

    const chords = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 349.23], // G7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [220.0, 261.63, 329.63, 392.0],  // Am7
    ];
    let chordIdx = 0;

    const playChord = () => {
      if (!this.lofiLevel || ctx.state !== "running") return;
      const now = ctx.currentTime;
      const chord = chords[chordIdx % chords.length];
      chordIdx += 1;
      chord.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(i === 0 ? 0.042 : 0.022, now + 0.8);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 5.2);
        osc.connect(g).connect(this.lofiBus);
        osc.start(now);
        osc.stop(now + 5.4);
      });
    };

    const scheduleCrackle = () => {
      this.crackleTimer = window.setTimeout(() => {
        if (this.fireLevel > 0.02 && ctx.state === "running") {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.value = 900 + Math.random() * 2400;
          const now = ctx.currentTime;
          g.gain.setValueAtTime(0.015 + Math.random() * 0.03, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.022 + Math.random() * 0.03);
          osc.connect(g).connect(this.gains.fire);
          osc.start(now);
          osc.stop(now + 0.06);
        }
        scheduleCrackle();
      }, 280 + Math.random() * 900);
    };

    playChord();
    this.chordTimer = window.setInterval(playChord, 5400);
    scheduleCrackle();
    this.initialized = true;
    return ctx;
  }

  apply(levels) {
    const anyOn = Object.values(levels).some((v) => v > 0.01);
    if (!anyOn && !this.initialized) return;
    const ctx = this.init();
    if (!ctx) return;

    this.fireLevel = levels.fire || 0;
    this.lofiLevel = levels.lofi || 0;
    const t = ctx.currentTime;

    const map = {
      rain: (levels.rain || 0) * 0.75,
      cafe: (levels.cafe || 0) * 0.52,
      fire: (levels.fire || 0) * 0.55,
      lofi: (levels.lofi || 0) * 0.85,
    };

    Object.entries(map).forEach(([k, val]) => {
      if (this.gains[k]) {
        this.gains[k].gain.setTargetAtTime(val, t, 0.18);
      }
    });
  }
}

export const cafeAudio = new CafeSoundEngine();
