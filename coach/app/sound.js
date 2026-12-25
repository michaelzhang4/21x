// The app's move sounds (js/app.js keeps its own to itself).
let audio = null;

export function sound(kind) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const t0 = audio.currentTime + 0.005;
    const knock = (t, freq, vol, len) => {
      const o = audio.createOscillator();
      const gain = audio.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 0.45, t + len);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(gain).connect(audio.destination);
      o.start(t);
      o.stop(t + len + 0.02);
    };
    if (kind === "move") knock(t0, 440, 0.2, 0.07);
    else if (kind === "capture") { knock(t0, 330, 0.26, 0.08); knock(t0 + 0.045, 250, 0.18, 0.08); }
    else if (kind === "wrong") knock(t0, 175, 0.2, 0.16);
    else if (kind === "end") [523, 659, 784].forEach((f, i) => knock(t0 + i * 0.1, f, 0.1, 0.4));
  } catch { /* no audio */ }
}
