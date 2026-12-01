// Synthesised sound effects with WebAudio — no audio files, no network.
// Every effect is a short oscillator/noise envelope; mute toggles everything.
let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  const ac = audioCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol, freq, when = 0) {
  const ac = audioCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + when;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq || 1200;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol || 0.15, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start(t0);
}

export function playSound(name) {
  if (muted) return;
  switch (name) {
    case 'hoe': noise(0.18, 0.2, 500); tone(140, 0.12, 'triangle', 0.1, 0, 90); break;
    case 'plant': tone(520, 0.1, 'sine', 0.12, 0, 780); tone(780, 0.12, 'sine', 0.1, 0.07); break;
    case 'water': noise(0.45, 0.16, 2400); noise(0.3, 0.1, 1800, 0.12); break;
    case 'harvest': tone(660, 0.1, 'triangle', 0.12); tone(880, 0.1, 'triangle', 0.12, 0.08); tone(1320, 0.16, 'triangle', 0.1, 0.16); break;
    case 'coin': tone(988, 0.09, 'sine', 0.12); tone(1319, 0.14, 'sine', 0.1, 0.07); break;
    case 'compost': tone(300, 0.16, 'sine', 0.1, 0, 420); break;
    case 'scarecrow': tone(220, 0.2, 'square', 0.06, 0, 330); tone(330, 0.2, 'square', 0.05, 0.15); break;
    case 'order': tone(523, 0.1, 'triangle', 0.12); tone(659, 0.1, 'triangle', 0.12, 0.09); tone(784, 0.2, 'triangle', 0.12, 0.18); break;
    case 'weekbonus': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.11, i * 0.1)); break;
    case 'day': tone(392, 0.12, 'sine', 0.1); tone(523, 0.18, 'sine', 0.1, 0.1); break;
    case 'finish': [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, i * 0.12)); break;
    case 'bird': tone(2400, 0.08, 'sine', 0.05, 0, 3200); tone(2800, 0.08, 'sine', 0.05, 0.1, 2200); break;
    case 'error': tone(160, 0.16, 'sawtooth', 0.07, 0, 110); break;
    case 'click': tone(700, 0.05, 'sine', 0.07); break;
    default: break;
  }
}
