// Tiny WebAudio festival chimes — no files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur = 0.12, type = "sine", gain = 0.08, when = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + when);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + dur);
  } catch { /* sound is decoration; never break the duel */ }
}

export const sfx = {
  play: (chain = 1) => { tone(520 + chain * 90, 0.14, "triangle", 0.09); tone(780 + chain * 90, 0.1, "sine", 0.05, 0.05); },
  hurt: () => tone(150, 0.22, "sawtooth", 0.06),
  shield: () => tone(340, 0.16, "sine", 0.07),
  draft: () => { tone(660, 0.12); tone(880, 0.12, "sine", 0.08, 0.1); tone(1100, 0.18, "sine", 0.08, 0.2); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.09, i * 0.13)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.26, "sine", 0.08, i * 0.16)),
  click: () => tone(700, 0.06, "triangle", 0.05),
};
