/* ═══════════════════════════════════════════════
   رواق v3 — Sound Engine (Web Audio API)
   No external files needed — pure synthesis
═══════════════════════════════════════════════ */

window.Sound = (() => {
  let ctx = null;
  let enabled = localStorage.getItem('rawaq_sound') !== 'off';

  function getCtx() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function beep({ freq = 440, type = 'sine', dur = 0.12, vol = 0.4, delay = 0, ramp = true } = {}) {
    if (!enabled) return;
    const c = getCtx(); if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.connect(gain); gain.connect(c.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + delay);
    gain.gain.setValueAtTime(vol, c.currentTime + delay);
    if (ramp) gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
    osc.start(c.currentTime + delay);
    osc.stop(c.currentTime + delay + dur + 0.01);
  }

  function chord(freqs, opts = {}) {
    freqs.forEach((f, i) => beep({ freq: f, delay: i * (opts.spread || 0), ...opts }));
  }

  return {
    get enabled() { return enabled; },

    toggle() {
      enabled = !enabled;
      localStorage.setItem('rawaq_sound', enabled ? 'on' : 'off');
      return enabled;
    },

    // ── GAME SOUNDS ──

    tick() { beep({ freq: 880, type: 'square', dur: 0.04, vol: 0.12 }); },

    tickUrgent() { beep({ freq: 1200, type: 'square', dur: 0.06, vol: 0.2 }); },

    click() { beep({ freq: 660, type: 'sine', dur: 0.07, vol: 0.25 }); },

    correct() {
      beep({ freq: 523, dur: 0.1, vol: 0.35 });
      beep({ freq: 659, dur: 0.1, vol: 0.35, delay: 0.08 });
      beep({ freq: 784, dur: 0.2, vol: 0.4,  delay: 0.16 });
    },

    wrong() {
      beep({ freq: 280, type: 'sawtooth', dur: 0.15, vol: 0.3 });
      beep({ freq: 220, type: 'sawtooth', dur: 0.2,  vol: 0.3, delay: 0.1 });
    },

    timeout() {
      beep({ freq: 440, type: 'square', dur: 0.06, vol: 0.25 });
      beep({ freq: 330, type: 'square', dur: 0.06, vol: 0.25, delay: 0.1 });
      beep({ freq: 220, type: 'square', dur: 0.15, vol: 0.3,  delay: 0.2 });
    },

    countdown() {
      beep({ freq: 440, type: 'sine', dur: 0.18, vol: 0.35 });
    },

    go() {
      chord([523, 659, 784, 1047], { dur: 0.22, vol: 0.35, spread: 0.04 });
    },

    streak() {
      [523, 659, 784, 1047, 1319].forEach((f, i) =>
        beep({ freq: f, dur: 0.12, vol: 0.3, delay: i * 0.055 })
      );
    },

    join() {
      beep({ freq: 523, dur: 0.1, vol: 0.3 });
      beep({ freq: 784, dur: 0.15, vol: 0.35, delay: 0.1 });
    },

    start() {
      [440, 550, 660, 880].forEach((f, i) =>
        beep({ freq: f, type: 'triangle', dur: 0.18, vol: 0.32, delay: i * 0.07 })
      );
    },

    victory() {
      const melody = [523,659,784,1047,784,1047,1319];
      melody.forEach((f, i) => beep({ freq: f, dur: 0.2, vol: 0.35, delay: i * 0.1 }));
    },

    woosh() {
      const c = getCtx(); if (!c || !enabled) return;
      const bufSize = c.sampleRate * 0.3;
      const buf = c.createBuffer(1, bufSize, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      const src = c.createBufferSource();
      const gain = c.createGain();
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2000, c.currentTime);
      filter.frequency.linearRampToValueAtTime(400, c.currentTime + 0.3);
      filter.Q.value = 1;
      src.buffer = buf;
      gain.gain.setValueAtTime(0.3, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.3);
      src.connect(filter); filter.connect(gain); gain.connect(c.destination);
      src.start(); src.stop(c.currentTime + 0.31);
    },
  };
})();
