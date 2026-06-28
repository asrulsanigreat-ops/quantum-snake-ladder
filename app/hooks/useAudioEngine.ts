'use client';

// ─── Web Audio Engine ─────────────────────────────────────────────────────────
// All sounds are synthesized procedurally. No audio files are required.
// ─────────────────────────────────────────────────────────────────────────────

let _ctx: AudioContext | null = null;
let _masterGain: GainNode | null = null;
let _bgmGain: GainNode | null = null;
let _sfxGain: GainNode | null = null;

// BGM oscillator nodes kept for legacy compatibility
let _bgmNodes: { osc: OscillatorNode; gain: GainNode }[] = [];

// Settings (can be mutated externally)
export const audioSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.25,
  sfxVolume: 0.5,
};

// ─── Context Bootstrap ────────────────────────────────────────────────────────

function getCtx(): AudioContext {
  if (!_ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    _ctx = new AC();

    // Master → BGM + SFX chains
    _masterGain = _ctx.createGain();
    _masterGain.gain.setValueAtTime(1.0, _ctx.currentTime);
    _masterGain.connect(_ctx.destination);

    _bgmGain = _ctx.createGain();
    _bgmGain.gain.setValueAtTime(0, _ctx.currentTime);
    _bgmGain.connect(_masterGain);

    _sfxGain = _ctx.createGain();
    _sfxGain.gain.setValueAtTime(audioSettings.sfxVolume, _ctx.currentTime);
    _sfxGain.connect(_masterGain);
  }
  return _ctx;
}

// ─── Volume Controls ──────────────────────────────────────────────────────────

export function setMusicVolume(v: number) {
  audioSettings.musicVolume = Math.max(0, Math.min(1, v));
  if (_bgmGain && _ctx && _bgmRunning) {
    _bgmGain.gain.linearRampToValueAtTime(audioSettings.musicVolume, _ctx.currentTime + 0.05);
  }
}

export function setSFXVolume(v: number) {
  audioSettings.sfxVolume = Math.max(0, Math.min(1, v));
  if (_sfxGain && _ctx) {
    _sfxGain.gain.linearRampToValueAtTime(audioSettings.sfxVolume, _ctx.currentTime + 0.05);
  }
}

export function setMusicEnabled(enabled: boolean) {
  audioSettings.musicEnabled = enabled;
  if (!enabled) {
    stopBGM(0.5);
  } else {
    startBGM();
  }
}

export function setSFXEnabled(enabled: boolean) {
  audioSettings.sfxEnabled = enabled;
}

// ─── BGM Engine ──────────────────────────────────────────────────────────────
// A cheerful, looping chiptune-style melody in C major.
// Uses scheduled note events (square/triangle waves) for a fun, game-like feel.

let _bgmRunning = false;
let _bgmIntensity: 'calm' | 'excited' | 'tense' = 'calm';
let _bgmLoopTimeout: ReturnType<typeof setTimeout> | null = null;
let _scheduledNodes: { osc: OscillatorNode; gain: GainNode }[] = [];

// C major scale note frequencies
const NOTE: Record<string, number> = {
  C3: 130.81, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
  G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99,
};

// Melody pattern: [note, start_beat, duration_beats]
// 4/4 time, 1 beat = tempo seconds
const MELODY: [string, number, number][] = [
  ['E4', 0,   0.4], ['G4', 0.5, 0.4], ['A4', 1,   0.4], ['G4', 1.5, 0.4],
  ['E4', 2,   0.4], ['D4', 2.5, 0.4], ['C4', 3,   0.8],
  ['D4', 4,   0.4], ['E4', 4.5, 0.4], ['G4', 5,   0.4], ['E4', 5.5, 0.4],
  ['D4', 6,   0.4], ['C4', 6.5, 0.4], ['D4', 7,   0.8],
  ['E4', 8,   0.4], ['G4', 8.5, 0.4], ['A4', 9,   0.4], ['C5', 9.5, 0.4],
  ['B4', 10,  0.4], ['A4', 10.5,0.4], ['G4', 11,  0.8],
  ['A4', 12,  0.4], ['G4', 12.5,0.4], ['E4', 13,  0.4], ['D4', 13.5,0.4],
  ['C4', 14,  0.4], ['E4', 14.5,0.4], ['G4', 15,  0.8],
];

// Bass line pattern
const BASS: [string, number, number][] = [
  ['C3', 0,  0.35], ['G3', 1,  0.35], ['A3', 2,  0.35], ['G3', 3,  0.35],
  ['C3', 4,  0.35], ['G3', 5,  0.35], ['A3', 6,  0.35], ['G3', 7,  0.35],
  ['C3', 8,  0.35], ['G3', 9,  0.35], ['C3', 10, 0.35], ['G3', 11, 0.35],
  ['A3', 12, 0.35], ['G3', 13, 0.35], ['C3', 14, 0.35], ['G3', 15, 0.35],
];

// Happy arpeggio fills (every 4 beats)
const ARP: [string, number, number][] = [
  ['C4', 0,  0.12], ['E4', 0.12, 0.12], ['G4', 0.24, 0.12], ['C5', 0.36, 0.12],
  ['C4', 4,  0.12], ['E4', 4.12, 0.12], ['G4', 4.24, 0.12], ['C5', 4.36, 0.12],
  ['C4', 8,  0.12], ['E4', 8.12, 0.12], ['G4', 8.24, 0.12], ['C5', 8.36, 0.12],
  ['A3', 12, 0.12], ['C4', 12.12,0.12], ['E4', 12.24,0.12], ['A4', 12.36,0.12],
];

function scheduleNote(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  gain: number,
  type: OscillatorType = 'square'
) {
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  gainNode.gain.setValueAtTime(0, startTime);
  gainNode.gain.linearRampToValueAtTime(gain, startTime + 0.01);
  gainNode.gain.setValueAtTime(gain, startTime + duration - 0.02);
  gainNode.gain.linearRampToValueAtTime(0, startTime + duration);
  osc.connect(gainNode);
  gainNode.connect(_bgmGain!);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.01);
  _scheduledNodes.push({ osc, gain: gainNode });
}

function scheduleBGMLoop(ctx: AudioContext, startTime: number) {
  // BPM: calm=♩120 → beat=0.5s; excited=♩140 → beat=0.43s; tense=♩130 → beat=0.46s
  const bps = _bgmIntensity === 'calm' ? 0.5 : _bgmIntensity === 'excited' ? 0.43 : 0.46;
  const loopBeats = 16;
  const loopDuration = loopBeats * bps;

  // Melody (square wave, bright and fun)
  MELODY.forEach(([note, beat, dur]) => {
    scheduleNote(ctx, NOTE[note], startTime + beat * bps, dur * bps * 0.9, 0.09, 'square');
  });

  // Bass (triangle wave, warm)
  BASS.forEach(([note, beat, dur]) => {
    scheduleNote(ctx, NOTE[note], startTime + beat * bps, dur * bps, 0.07, 'triangle');
  });

  // Arpeggio sparkles (sine, delicate)
  ARP.forEach(([note, beat, dur]) => {
    scheduleNote(ctx, NOTE[note], startTime + beat * bps, dur * bps, 0.04, 'sine');
  });

  // Schedule next loop ~50ms before this one ends
  const msUntilNextLoop = (loopDuration - 0.05) * 1000;
  _bgmLoopTimeout = setTimeout(() => {
    if (_bgmRunning && audioSettings.musicEnabled) {
      scheduleBGMLoop(ctx, ctx.currentTime + 0.05);
    }
  }, msUntilNextLoop);
}

export function startBGM() {
  if (!audioSettings.musicEnabled) return;
  if (_bgmRunning) return;
  const ctx = getCtx();
  _bgmRunning = true;
  // Fade in master BGM gain
  if (_bgmGain) {
    _bgmGain.gain.cancelScheduledValues(ctx.currentTime);
    _bgmGain.gain.setValueAtTime(0, ctx.currentTime);
    _bgmGain.gain.linearRampToValueAtTime(audioSettings.musicVolume, ctx.currentTime + 1.0);
  }
  scheduleBGMLoop(ctx, ctx.currentTime + 0.1);
}

export function stopBGM(fadeTime = 1.5) {
  _bgmRunning = false;
  if (_bgmLoopTimeout) { clearTimeout(_bgmLoopTimeout); _bgmLoopTimeout = null; }
  if (_bgmGain && _ctx) {
    _bgmGain.gain.cancelScheduledValues(_ctx.currentTime);
    _bgmGain.gain.linearRampToValueAtTime(0, _ctx.currentTime + fadeTime);
  }
  // Clean up nodes after fade
  setTimeout(() => {
    _scheduledNodes.forEach(n => { try { n.osc.stop(); } catch {} });
    _scheduledNodes = [];
  }, (fadeTime + 0.3) * 1000);
}

export function setBGMIntensity(intensity: 'calm' | 'excited' | 'tense') {
  if (intensity === _bgmIntensity) return;
  _bgmIntensity = intensity;
  // The tempo change will apply naturally on the next loop iteration
}

// ─── SFX Palette ─────────────────────────────────────────────────────────────

type SFXType = 'roll' | 'step' | 'land' | 'fall' | 'ladder' | 'snake' | 'win' | 'hover' | 'click';

export function playSFX(type: SFXType) {
  if (!audioSettings.sfxEnabled) return;
  const ctx = getCtx();
  if (ctx.state === 'suspended') ctx.resume();
  const now = ctx.currentTime;

  const out = _sfxGain!;

  switch (type) {
    case 'roll': {
      // Rising triangle chirp + noise burst — "anticipation"
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(720, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.35);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(gain); gain.connect(out);
      osc.start(now); osc.stop(now + 0.4);

      // short noise burst
      const bufSize = ctx.sampleRate * 0.12;
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.15;
      const noise = ctx.createBufferSource();
      const noiseGain = ctx.createGain();
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(1200, now);
      noiseFilter.Q.setValueAtTime(2, now);
      noise.buffer = buffer;
      noiseGain.gain.setValueAtTime(0.2, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      noise.connect(noiseFilter); noiseFilter.connect(noiseGain); noiseGain.connect(out);
      noise.start(now);
      break;
    }

    case 'step': {
      // "ning ning" sound - two quick resonant pings
      const playNing = (delay: number) => {
        const t = now + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, t);
        osc.frequency.exponentialRampToValueAtTime(440, t + 0.1);
        
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.1, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        
        osc.connect(gain); gain.connect(out);
        osc.start(t); osc.stop(t + 0.13);
      };

      playNing(0);
      playNing(0.08); // Quick secondary ping
      break;
    }

    case 'fall': {
      // A descending "whoosh" suction followed by a muffled impact
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.8);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2000, now);
      filter.frequency.exponentialRampToValueAtTime(100, now + 0.8);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      
      osc.connect(filter); filter.connect(gain); gain.connect(out);
      osc.start(now); osc.stop(now + 0.85);

      // Muffled impact at the end
      const impactOsc = ctx.createOscillator();
      const impactGain = ctx.createGain();
      impactOsc.type = 'sine';
      impactOsc.frequency.setValueAtTime(80, now + 0.7);
      impactGain.gain.setValueAtTime(0, now + 0.7);
      impactGain.gain.linearRampToValueAtTime(0.3, now + 0.75);
      impactGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      impactOsc.connect(impactGain); impactGain.connect(out);
      impactOsc.start(now + 0.7); impactOsc.stop(now + 1.1);
      break;
    }

    case 'land': {
      // Bell-ping landing 
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.3);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(gain); gain.connect(out);
      osc.start(now); osc.stop(now + 0.5);
      break;
    }

    case 'ladder': {
      // Wormhole — magical upward glissando + sparkle shimmer
      // Main glissando
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(1760, now + 1.2);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.1);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      osc.connect(gain); gain.connect(out);
      osc.start(now); osc.stop(now + 1.35);

      // Sparkle arpeggio (notes E4, G#4, B4, E5)
      const sparkleFreqs = [329.63, 415.30, 493.88, 659.25];
      sparkleFreqs.forEach((freq, i) => {
        const s = ctx.createOscillator();
        const sg = ctx.createGain();
        s.type = 'triangle';
        s.frequency.setValueAtTime(freq, now + i * 0.15);
        sg.gain.setValueAtTime(0.12, now + i * 0.15);
        sg.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.3);
        s.connect(sg); sg.connect(out);
        s.start(now + i * 0.15); s.stop(now + i * 0.15 + 0.35);
      });
      break;
    }

    case 'snake': {
      // Energy trap — descending sawtooth + low frequency rumble
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, now);
      filter.frequency.exponentialRampToValueAtTime(80, now + 1.0);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 1.2);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.25, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      osc.connect(filter); filter.connect(gain); gain.connect(out);
      osc.start(now); osc.stop(now + 1.25);

      // Deep sub rumble
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(60, now);
      sub.frequency.linearRampToValueAtTime(30, now + 0.5);
      subGain.gain.setValueAtTime(0.3, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      sub.connect(subGain); subGain.connect(out);
      sub.start(now); sub.stop(now + 0.65);
      break;
    }

    case 'win': {
      // Major arpeggio fanfare C4→E4→G4→C5→E5→G5→C6
      const fanfare = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
      fanfare.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
        gain.gain.setValueAtTime(0.12, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.6);
        osc.connect(gain); gain.connect(out);
        osc.start(now + i * 0.12); osc.stop(now + i * 0.12 + 0.65);
      });

      // Sustained chord bloom
      [261.63, 329.63, 392.00, 523.25].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + 0.9);
        gain.gain.setValueAtTime(0, now + 0.9);
        gain.gain.linearRampToValueAtTime(0.08, now + 1.1);
        gain.gain.linearRampToValueAtTime(0.06, now + 2.0);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
        osc.connect(gain); gain.connect(out);
        osc.start(now + 0.9); osc.stop(now + 2.6);
      });
      break;
    }

    case 'hover': {
      // Ultra-short sine tick
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(gain); gain.connect(out);
      osc.start(now); osc.stop(now + 0.04);
      break;
    }

    case 'click': {
      // Click transient
      const bufSize = Math.floor(ctx.sampleRate * 0.025);
      const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.15));
      }
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.2, now);
      src.buffer = buffer;
      src.connect(gain); gain.connect(out);
      src.start(now);
      break;
    }
  }
}

// ─── Resume Context on Interaction ───────────────────────────────────────────

export function resumeAudioContext() {
  if (_ctx && _ctx.state === 'suspended') {
    _ctx.resume();
  }
}
