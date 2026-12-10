/**
 * 五音 drone + slow arpeggio, synthesised live with the Web Audio API (no files).
 * 宫=土, 商=金, 角=木, 徵=火, 羽=水 on a C-based 五声 scale. Starts only from a user tap.
 */
export const FIVE_TONES = {
  土: { tone: '宫', en: 'Gong', hz: 130.81 },
  金: { tone: '商', en: 'Shang', hz: 146.83 },
  木: { tone: '角', en: 'Jue', hz: 164.81 },
  火: { tone: '徵', en: 'Zhi', hz: 196.0 },
  水: { tone: '羽', en: 'Yu', hz: 220.0 },
};
const SCALE = [1, 9 / 8, 81 / 64, 3 / 2, 27 / 16, 2];

export function createWuxingAudio(AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext) {
  let ctx = null;
  let master = null;
  let nodes = [];
  let timer = null;
  let element = '土';
  let muted = false;
  const stopVoices = () => {
    clearInterval(timer);
    timer = null;
    nodes.forEach((node) => { try { node.stop(); } catch { /* already stopped */ } });
    nodes = [];
  };
  const pluck = (hz, at) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.06, at + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 3.6);
    osc.connect(gain).connect(master);
    osc.start(at);
    osc.stop(at + 3.8);
  };
  const voices = () => {
    const base = FIVE_TONES[element].hz;
    for (const [ratio, level] of [[0.5, 0.05], [0.75, 0.025]]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = base * ratio;
      gain.gain.value = level;
      osc.connect(gain).connect(master);
      osc.start();
      nodes.push(osc);
    }
    let step = 0;
    timer = setInterval(() => {
      pluck(base * SCALE[[0, 2, 3, 4, 3, 2][step % 6]], ctx.currentTime + 0.05);
      step += 1;
    }, 2400);
  };
  return {
    get playing() { return Boolean(timer); },
    get element() { return element; },
    get muted() { return muted; },
    start(next = element) {
      if (!AudioCtx) return false;
      element = FIVE_TONES[next] ? next : '土';
      ctx = ctx || new AudioCtx();
      if (!master) {
        master = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1200;
        master.connect(filter).connect(ctx.destination);
      }
      master.gain.value = muted ? 0 : 0.8;
      ctx.resume?.();
      stopVoices();
      voices();
      return true;
    },
    setElement(next) { element = FIVE_TONES[next] ? next : element; if (timer) this.start(element); },
    mute(value = !muted) { muted = value; if (master) master.gain.value = muted ? 0 : 0.8; return muted; },
    stop() { stopVoices(); },
  };
}
