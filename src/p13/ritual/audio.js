/**
 * Ritual sounds synthesised with Web Audio (no files): 引磬 bowl bell, 木鱼, 叩齿 and 天鼓.
 * Nothing sounds until `unlock()` runs from a user gesture. One global mute.
 */
export function createRitualAudio(AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext) {
  let ctx = null;
  let master = null;
  let muted = false;
  const listeners = new Set();
  const ready = () => {
    if (!ctx) return false;
    ctx.resume?.();
    return true;
  };
  const env = (gainNode, at, peak, decay) => {
    gainNode.gain.setValueAtTime(0.0001, at);
    gainNode.gain.exponentialRampToValueAtTime(peak, at + 0.008);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  };
  const partial = (hz, peak, decay, type = 'sine', at = ctx.currentTime) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = hz;
    env(gain, at, peak, decay);
    osc.connect(gain).connect(master);
    osc.start(at);
    osc.stop(at + decay + 0.05);
    return osc;
  };
  return {
    get unlocked() { return Boolean(ctx); },
    get muted() { return muted; },
    unlock() {
      if (!AudioCtx) return false;
      if (!ctx) {
        ctx = new AudioCtx();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.7;
        master.connect(ctx.destination);
      }
      return ready();
    },
    setMuted(value) {
      muted = Boolean(value);
      if (master) master.gain.value = muted ? 0 : 0.7;
      listeners.forEach((fn) => fn(muted));
      return muted;
    },
    onMute(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    /** 引磬: a decaying inharmonic partial stack. */
    bell() {
      if (!ready()) return false;
      [[1, 0.22, 6], [2.76, 0.12, 4.2], [5.4, 0.06, 2.6], [8.93, 0.03, 1.6]].forEach(([ratio, peak, decay]) => partial(660 * ratio, peak, decay));
      return true;
    },
    /** 木鱼: a short hollow woody click. */
    muyu() {
      if (!ready()) return false;
      partial(820, 0.3, 0.12, 'triangle');
      partial(1630, 0.08, 0.06);
      return true;
    },
    /** 叩齿: a very small, soft tick. */
    tooth() {
      if (!ready()) return false;
      partial(1900, 0.05, 0.04, 'triangle');
      return true;
    },
    /** 鸣天鼓: a soft low drum thump with a falling pitch. */
    drum() {
      if (!ready()) return false;
      const at = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(140, at);
      osc.frequency.exponentialRampToValueAtTime(58, at + 0.35);
      env(gain, at, 0.35, 0.5);
      osc.connect(gain).connect(master);
      osc.start(at);
      osc.stop(at + 0.55);
      return true;
    },
  };
}
