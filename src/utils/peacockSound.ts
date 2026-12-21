/**
 * Synthesizes an expressive double Indian peacock call ("mayil" cry) using
 * Web Audio API so it plays instantaneously with zero network delay inside
 * the booking confirmation click gesture.
 */

let sharedCtx: AudioContext | null = null;
let activeCleanup: (() => void) | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.ceil(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function scheduleSinglePeacockCry(
  ctx: AudioContext,
  destination: AudioNode,
  noiseBuffer: AudioBuffer,
  startTime: number,
  pitchScale: number,
  volume: number
) {
  const callDuration = 1.12;
  const endTime = startTime + callDuration;

  // Main voice bus shaped with nasal avian formant filters
  const voiceGain = ctx.createGain();
  voiceGain.gain.setValueAtTime(0.0001, startTime);
  voiceGain.gain.exponentialRampToValueAtTime(volume, startTime + 0.14);
  voiceGain.gain.setValueAtTime(volume * 0.96, startTime + 0.42);
  voiceGain.gain.exponentialRampToValueAtTime(volume * 0.65, startTime + 0.72);
  voiceGain.gain.exponentialRampToValueAtTime(0.0001, endTime);

  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.setValueAtTime(520, startTime);

  const nasalBand = ctx.createBiquadFilter();
  nasalBand.type = 'peaking';
  nasalBand.frequency.setValueAtTime(1950 * pitchScale, startTime);
  nasalBand.Q.setValueAtTime(2.6, startTime);
  nasalBand.gain.setValueAtTime(8, startTime);

  const brilliancePeak = ctx.createBiquadFilter();
  brilliancePeak.type = 'peaking';
  brilliancePeak.frequency.setValueAtTime(2900 * pitchScale, startTime);
  brilliancePeak.Q.setValueAtTime(3.2, startTime);
  brilliancePeak.gain.setValueAtTime(4.5, startTime);

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(4400, startTime);

  // Subtle FM warble (expressive quiver of a peacock's cry)
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(13.5, startTime);
  lfo.frequency.linearRampToValueAtTime(11.0, endTime);
  const lfoGain = ctx.createGain();
  lfoGain.gain.setValueAtTime(10, startTime);
  lfoGain.gain.linearRampToValueAtTime(26, startTime + 0.35);
  lfoGain.gain.linearRampToValueAtTime(12, endTime);

  // Rich harmonic carrier oscillators ("kee-AAW" contour)
  const fundamental = ctx.createOscillator();
  fundamental.type = 'sawtooth';

  const secondHarm = ctx.createOscillator();
  secondHarm.type = 'triangle';

  const applyContour = (osc: OscillatorNode, mult: number) => {
    const f = (hz: number) => hz * pitchScale * mult;
    osc.frequency.setValueAtTime(f(760), startTime);
    osc.frequency.exponentialRampToValueAtTime(f(1480), startTime + 0.14);
    osc.frequency.linearRampToValueAtTime(f(1610), startTime + 0.28);
    osc.frequency.exponentialRampToValueAtTime(f(1390), startTime + 0.56);
    osc.frequency.exponentialRampToValueAtTime(f(860), endTime - 0.04);
  };

  applyContour(fundamental, 1);
  applyContour(secondHarm, 2);

  lfo.connect(lfoGain);
  lfoGain.connect(fundamental.frequency);
  lfoGain.connect(secondHarm.frequency);

  const fundGain = ctx.createGain();
  fundGain.gain.setValueAtTime(0.62, startTime);

  const secondGain = ctx.createGain();
  secondGain.gain.setValueAtTime(0.32, startTime);

  // Soft breathy avian rasp layer
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = noiseBuffer;
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.setValueAtTime(1600 * pitchScale, startTime);
  noiseFilter.frequency.exponentialRampToValueAtTime(2400 * pitchScale, startTime + 0.22);
  noiseFilter.frequency.exponentialRampToValueAtTime(1350 * pitchScale, endTime);
  noiseFilter.Q.setValueAtTime(4.2, startTime);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.18, startTime);

  fundamental.connect(fundGain).connect(highpass);
  secondHarm.connect(secondGain).connect(highpass);
  noiseSrc.connect(noiseFilter).connect(noiseGain).connect(highpass);

  highpass
    .connect(nasalBand)
    .connect(brilliancePeak)
    .connect(lowpass)
    .connect(voiceGain)
    .connect(destination);

  lfo.start(startTime);
  fundamental.start(startTime);
  secondHarm.start(startTime);
  noiseSrc.start(startTime);

  lfo.stop(endTime + 0.05);
  fundamental.stop(endTime + 0.05);
  secondHarm.stop(endTime + 0.05);
  noiseSrc.stop(endTime + 0.05);
}

export function stopPeacockDoubleCall() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
}

/**
 * Plays a realistic peacock call twice with a soft outdoor echo trail.
 */
export function playPeacockDoubleCall() {
  stopPeacockDoubleCall();

  const ctx = getAudioContext();
  if (!ctx) return;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.85, ctx.currentTime);
  master.connect(ctx.destination);

  // Soft spacious echo (like a temple courtyard breeze)
  const delay1 = ctx.createDelay(1.0);
  delay1.delayTime.setValueAtTime(0.24, ctx.currentTime);
  const delay1Gain = ctx.createGain();
  delay1Gain.gain.setValueAtTime(0.22, ctx.currentTime);
  const delay1LP = ctx.createBiquadFilter();
  delay1LP.type = 'lowpass';
  delay1LP.frequency.setValueAtTime(1600, ctx.currentTime);

  const delay2 = ctx.createDelay(1.0);
  delay2.delayTime.setValueAtTime(0.48, ctx.currentTime);
  const delay2Gain = ctx.createGain();
  delay2Gain.gain.setValueAtTime(0.11, ctx.currentTime);

  const bus = ctx.createGain();
  bus.gain.setValueAtTime(1, ctx.currentTime);
  bus.connect(master);
  bus.connect(delay1).connect(delay1LP).connect(delay1Gain).connect(master);
  delay1LP.connect(delay2).connect(delay2Gain).connect(master);

  const noiseBuffer = createNoiseBuffer(ctx, 1.3);
  const now = ctx.currentTime;

  // Call 1: swooping arrival cry
  scheduleSinglePeacockCry(ctx, bus, noiseBuffer, now + 0.25, 0.98, 0.34);
  // Call 2: slightly brighter blessing cry
  scheduleSinglePeacockCry(ctx, bus, noiseBuffer, now + 2.05, 1.05, 0.3);

  const cleanupTimer = window.setTimeout(() => {
    try {
      master.disconnect();
    } catch {
      // Ignore already disconnected node
    }
    if (activeCleanup === cleanup) activeCleanup = null;
  }, 4600);

  const cleanup = () => {
    window.clearTimeout(cleanupTimer);
    try {
      master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
      window.setTimeout(() => {
        try {
          master.disconnect();
        } catch {
          // Ignore already disconnected node
        }
      }, 150);
    } catch {
      // Ignore audio teardown errors
    }
  };

  activeCleanup = cleanup;
}
