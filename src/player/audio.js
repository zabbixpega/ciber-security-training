// Motor de audio: buses (voz, música, efectos), efectos sintetizados de reserva,
// carga de archivos reales desde el manifiesto, secuenciador de música y ducking.
// Si un efecto tiene archivo en public/assets/audio/manifest.json, se usa el archivo;
// si no, se usa la versión sintetizada (placeholder).

const BASE = import.meta.env.BASE_URL || './';

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.buffers = {};      // sfx id -> AudioBuffer (archivos reales)
    this.manifest = null;
    this.levels = { master: 1, voice: 1, music: 0.55, sfx: 0.8 };
    this.enabled = { voice: true, music: true, sfx: true };
    this.muted = false;
  }

  /** Crea el AudioContext (puede quedar suspendido hasta un gesto del usuario). */
  ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 4;
    comp.attack.value = 0.004; comp.release.value = 0.15;
    this.master.connect(comp).connect(ctx.destination);
    this.bus = {};
    for (const k of ['voice', 'music', 'sfx']) {
      this.bus[k] = ctx.createGain();
      this.bus[k].connect(this.master);
    }
    // El ducking actúa sobre un nodo propio para no pisar el volumen del usuario.
    this.musicDuck = ctx.createGain();
    this.musicDuck.connect(this.bus.music);
    // Reverb corta generada (para «boom», acordes y aplausos).
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this._impulse(1.8, 2.5);
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.35;
    this.reverbSend.connect(this.reverb).connect(this.bus.sfx);
    this._noise = this._makeNoise();
    this.applyLevels();
    return ctx;
  }

  async resume() {
    this.ensure();
    if (this.ctx && this.ctx.state !== 'running') {
      try { await this.ctx.resume(); } catch { /* sin audio */ }
    }
  }

  applyLevels() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.levels.master, t, 0.02);
    for (const k of ['voice', 'music', 'sfx']) {
      this.bus[k].gain.setTargetAtTime(this.enabled[k] ? this.levels[k] : 0, t, 0.02);
    }
  }

  setMuted(m) { this.muted = m; this.applyLevels(); }
  setEnabled(k, v) { this.enabled[k] = v; this.applyLevels(); }

  /** Nivel objetivo de la música (ducking/silencios). 1 = normal. */
  duckTo(level, tc = 0.06) {
    if (!this.ctx) return;
    this.musicDuck.gain.setTargetAtTime(level, this.ctx.currentTime, tc);
  }

  async loadManifest() {
    if (this.manifest) return this.manifest;
    try {
      const r = await fetch(`${BASE}assets/audio/manifest.json`);
      this.manifest = await r.json();
    } catch { this.manifest = { sfx: {} }; }
    return this.manifest;
  }

  /** Carga los archivos reales de efectos que existan en el manifiesto. */
  async loadSfxFiles() {
    const m = await this.loadManifest();
    this.ensure();
    if (!this.ctx) return;
    const jobs = Object.entries(m.sfx || {})
      .filter(([id, s]) => s.file && !this.buffers[id])
      .map(async ([id, s]) => {
        const buf = await this.fetchBuffer(`${BASE}assets/audio/${s.file}`);
        if (buf) this.buffers[id] = buf;
      });
    await Promise.all(jobs);
  }

  /** Descarga y decodifica un audio. Devuelve null si no existe o no es audio. */
  async fetchBuffer(url) {
    this.ensure();
    if (!this.ctx) return null;
    try {
      const r = await fetch(url);
      const type = r.headers.get('content-type') || '';
      if (!r.ok || !/audio|octet-stream/.test(type)) return null;
      const data = await r.arrayBuffer();
      return await this.ctx.decodeAudioData(data);
    } catch { return null; }
  }

  /** Reproduce un buffer en el bus indicado. Devuelve el nodo fuente. */
  playBuffer(buf, bus = 'sfx', offset = 0, gain = 1) {
    if (!this.ctx || !buf) return null;
    const src = this.ctx.createBufferSource();
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.buffer = buf;
    src.connect(g).connect(this.bus[bus]);
    src.start(this.ctx.currentTime + 0.005, Math.max(0, offset));
    return src;
  }

  /** Dispara un efecto: archivo real si existe, si no el sintetizado. */
  sfx(id, opts = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const gain = (this.manifest?.sfx?.[id]?.gain ?? 1) * (opts.gain ?? 1);
    if (this.buffers[id]) { this.playBuffer(this.buffers[id], 'sfx', 0, gain); return; }
    const fn = SYNTH[id];
    if (fn) fn(this, this.ctx.currentTime + 0.005, gain, opts);
  }

  // ---------- utilidades de síntesis ----------
  _makeNoise() {
    const len = this.ctx.sampleRate * 1.5;
    const b = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  _impulse(sec, decay) {
    const rate = this.ctx.sampleRate, len = rate * sec;
    const b = this.ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }
  noise(t, dur) {
    const s = this.ctx.createBufferSource();
    s.buffer = this._noise;
    s.start(t, Math.random() * 0.5, dur + 0.05);
    return s;
  }
  /** Envolvente percusiva en un GainNode. */
  env(g, t, peak, attack, decay, hold = 0) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
    g.gain.setValueAtTime(Math.max(peak, 0.0002), t + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + decay);
  }
  tone(t, { type = 'sine', f = 440, f2 = null, dur = 0.2, peak = 0.3, attack = 0.005, decay = null, out = 'sfx', lp = null, detune = 0, rev = 0 }) {
    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type; o.detune.value = detune;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    let node = o;
    if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); node = fl; }
    node.connect(g);
    const dest = out === 'music' ? this.musicDuck : this.bus[out];
    g.connect(dest);
    if (rev && this.reverbSend) { const s = c.createGain(); s.gain.value = rev; g.connect(s).connect(this.reverbSend); }
    this.env(g, t, peak, attack, decay ?? dur);
    o.start(t); o.stop(t + attack + (decay ?? dur) + 0.05);
    return o;
  }
  noiseHit(t, { dur = 0.1, peak = 0.3, type = 'highpass', f = 3000, f2 = null, q = 1, attack = 0.002, out = 'sfx', rev = 0 }) {
    const c = this.ctx;
    const n = this.noise(t, dur + attack);
    const fl = c.createBiquadFilter(); fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = c.createGain();
    n.connect(fl).connect(g);
    g.connect(out === 'music' ? this.musicDuck : this.bus[out]);
    if (rev && this.reverbSend) { const s = c.createGain(); s.gain.value = rev; g.connect(s).connect(this.reverbSend); }
    this.env(g, t, peak, attack, dur);
  }
}

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);

// ---------- Efectos sintetizados de reserva (placeholders) ----------
// Cada id coincide con public/assets/audio/manifest.json.
export const SYNTH = {
  pop(a, t, g) { a.tone(t, { f: 950, f2: 320, dur: 0.09, peak: 0.45 * g }); a.noiseHit(t, { dur: 0.02, peak: 0.08 * g, f: 4000 }); },
  click(a, t, g) { a.noiseHit(t, { dur: 0.025, peak: 0.35 * g, f: 2500 }); a.tone(t, { f: 1800, dur: 0.02, peak: 0.08 * g }); },
  notif(a, t, g) {
    a.tone(t, { type: 'triangle', f: 1046.5, dur: 0.25, peak: 0.28 * g, rev: 0.2 });
    a.tone(t + 0.09, { type: 'triangle', f: 1568, dur: 0.4, peak: 0.25 * g, rev: 0.2 });
  },
  ding(a, t, g) {
    a.tone(t, { f: 1318.5, dur: 0.7, peak: 0.28 * g, rev: 0.3 });
    a.tone(t, { f: 2637, dur: 0.4, peak: 0.08 * g });
  },
  boom(a, t, g) { // bass boom «dramático» de estilo meme
    const c = a.ctx;
    const o = c.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(32, t + 1.1);
    const ws = c.createWaveShaper(); const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(3 * x); }
    ws.curve = curve;
    const gg = c.createGain(); o.connect(ws).connect(gg); gg.connect(a.bus.sfx);
    const s = c.createGain(); s.gain.value = 0.6; gg.connect(s).connect(a.reverbSend);
    a.env(gg, t, 0.9 * g, 0.006, 1.3);
    o.start(t); o.stop(t + 1.5);
    a.noiseHit(t, { dur: 0.12, peak: 0.35 * g, type: 'lowpass', f: 900, rev: 0.4 });
  },
  thud(a, t, g) { a.tone(t, { f: 140, f2: 48, dur: 0.22, peak: 0.6 * g }); a.noiseHit(t, { dur: 0.06, peak: 0.15 * g, type: 'lowpass', f: 1200 }); },
  whoosh(a, t, g) { a.noiseHit(t, { dur: 0.38, peak: 0.32 * g, type: 'bandpass', f: 350, f2: 3200, q: 1.2, attack: 0.16 }); },
  whip(a, t, g) { a.noiseHit(t, { dur: 0.16, peak: 0.3 * g, type: 'bandpass', f: 600, f2: 5000, q: 1.5, attack: 0.05 }); },
  rwhoosh(a, t, g) { // swell que termina en seco
    const c = a.ctx; const n = a.noise(t, 0.5);
    const fl = c.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = 1;
    fl.frequency.setValueAtTime(400, t); fl.frequency.exponentialRampToValueAtTime(4000, t + 0.45);
    const gg = c.createGain(); n.connect(fl).connect(gg).connect(a.bus.sfx);
    gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(0.4 * g, t + 0.44); gg.gain.linearRampToValueAtTime(0.0001, t + 0.47);
  },
  glitch(a, t, g) {
    for (let i = 0; i < 9; i++) {
      const tt = t + i * 0.033;
      a.tone(tt, { type: 'square', f: 150 + Math.random() * 1800, dur: 0.028, peak: 0.13 * g, lp: 5000 });
      if (i % 3 === 0) a.noiseHit(tt, { dur: 0.02, peak: 0.12 * g, f: 6000 });
    }
  },
  scratch(a, t, g) { // record scratch
    const c = a.ctx; const n = a.noise(t, 0.45);
    const fl = c.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = 6;
    fl.frequency.setValueAtTime(700, t); fl.frequency.exponentialRampToValueAtTime(2600, t + 0.1);
    fl.frequency.exponentialRampToValueAtTime(400, t + 0.25); fl.frequency.exponentialRampToValueAtTime(1800, t + 0.4);
    const gg = c.createGain(); n.connect(fl).connect(gg).connect(a.bus.sfx);
    a.env(gg, t, 0.7 * g, 0.005, 0.42);
    a.tone(t, { type: 'sawtooth', f: 500, f2: 160, dur: 0.25, peak: 0.08 * g, lp: 2000 });
  },
  sadTrombone(a, t, g) { // «wah wah wah waaah»
    const notes = [[NOTE(62), 0.32], [NOTE(61), 0.32], [NOTE(60), 0.32], [NOTE(59), 0.95]];
    let tt = t;
    for (const [f, d] of notes) {
      const c = a.ctx;
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
      if (d > 0.5) { const lfo = c.createOscillator(); lfo.frequency.value = 6; const lg = c.createGain(); lg.gain.value = 6; lfo.connect(lg).connect(o.frequency); lfo.start(tt); lfo.stop(tt + d); }
      const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(400, tt); fl.frequency.linearRampToValueAtTime(1400, tt + 0.08); fl.frequency.linearRampToValueAtTime(700, tt + d);
      const gg = c.createGain(); o.connect(fl).connect(gg).connect(a.bus.sfx);
      gg.gain.setValueAtTime(0.0001, tt); gg.gain.linearRampToValueAtTime(0.22 * g, tt + 0.05); gg.gain.setValueAtTime(0.22 * g, tt + d - 0.08); gg.gain.linearRampToValueAtTime(0.0001, tt + d);
      o.start(tt); o.stop(tt + d + 0.02);
      tt += d;
    }
  },
  kaching(a, t, g) {
    a.noiseHit(t, { dur: 0.05, peak: 0.25 * g, f: 2000 });
    for (const [f, p] of [[2093, 0.2], [3136, 0.14], [4186, 0.1], [5274, 0.06]]) a.tone(t + 0.07, { f, dur: 0.9, peak: p * g, rev: 0.25 });
  },
  sting(a, t, g) { // «dun dun duuun»
    const seq = [[NOTE(50), 0.2], [NOTE(50), 0.2], [NOTE(46), 1.0]];
    let tt = t;
    for (const [f, d] of seq) {
      a.tone(tt, { type: 'sawtooth', f, dur: d, decay: d, peak: 0.22 * g, lp: 900, rev: 0.3 });
      a.tone(tt, { type: 'sawtooth', f: f / 2, dur: d, decay: d, peak: 0.18 * g, lp: 600, detune: 7 });
      tt += d + 0.05;
    }
  },
  bonk(a, t, g) { a.tone(t, { type: 'triangle', f: 520, f2: 140, dur: 0.14, peak: 0.55 * g }); a.noiseHit(t, { dur: 0.02, peak: 0.2 * g, f: 1500, type: 'bandpass' }); },
  tick(a, t, g, o = {}) { a.tone(t, { type: 'square', f: o.alt ? 1500 : 2000, dur: 0.012, peak: 0.12 * g, lp: 6000 }); },
  ticktock(a, t, g) { for (let i = 0; i < 6; i++) SYNTH.tick(a, t + i * 0.25, g, { alt: i % 2 }); },
  heartbeat(a, t, g) { a.tone(t, { f: 70, f2: 40, dur: 0.14, peak: 0.7 * g }); a.tone(t + 0.16, { f: 62, f2: 38, dur: 0.16, peak: 0.55 * g }); },
  alarm(a, t, g) { for (let i = 0; i < 4; i++) a.tone(t + i * 0.13, { type: 'square', f: i % 2 ? 660 : 880, dur: 0.11, decay: 0.11, peak: 0.12 * g, lp: 2500 }); },
  error(a, t, g) { a.tone(t, { type: 'square', f: 233, dur: 0.1, peak: 0.13 * g, lp: 1500 }); a.tone(t + 0.13, { type: 'square', f: 220, dur: 0.16, peak: 0.13 * g, lp: 1500 }); },
  lock(a, t, g) { a.noiseHit(t, { dur: 0.03, peak: 0.35 * g, f: 2500 }); a.tone(t + 0.03, { f: 1900, dur: 0.18, peak: 0.12 * g }); a.tone(t + 0.03, { type: 'triangle', f: 260, f2: 180, dur: 0.08, peak: 0.3 * g }); },
  unlock(a, t, g) { a.tone(t, { f: 900, f2: 1800, dur: 0.12, peak: 0.18 * g }); a.noiseHit(t + 0.1, { dur: 0.03, peak: 0.2 * g, f: 3000 }); },
  chain(a, t, g) { for (let i = 0; i < 7; i++) { const tt = t + i * 0.045 + Math.random() * 0.02; a.tone(tt, { f: 2500 + Math.random() * 2500, dur: 0.07, peak: 0.07 * g }); a.noiseHit(tt, { dur: 0.02, peak: 0.08 * g, f: 5000 }); } },
  sparkle(a, t, g) { for (let i = 0; i < 7; i++) a.tone(t + i * 0.045, { f: 2000 + Math.random() * 2600, dur: 0.25, peak: 0.07 * g, rev: 0.4 }); },
  success(a, t, g) { [72, 76, 79, 84].forEach((n, i) => a.tone(t + i * 0.07, { type: 'triangle', f: NOTE(n), dur: 0.35, peak: 0.18 * g, rev: 0.2 })); },
  wrong(a, t, g) { a.tone(t, { type: 'triangle', f: 330, dur: 0.16, peak: 0.18 * g }); a.tone(t + 0.15, { type: 'triangle', f: 262, dur: 0.28, peak: 0.16 * g }); },
  chord(a, t, g) { // acorde final
    [60, 64, 67, 72, 76].forEach((n) => { a.tone(t, { type: 'sawtooth', f: NOTE(n), dur: 1.8, attack: 0.02, peak: 0.07 * g, lp: 2200, rev: 0.5, detune: (Math.random() - 0.5) * 12 }); });
    a.tone(t, { f: NOTE(36), dur: 1.5, peak: 0.35 * g });
    SYNTH.sparkle(a, t + 0.1, g * 0.8);
  },
  positive(a, t, g) { // impacto positivo
    [67, 71, 74].forEach((n) => a.tone(t, { type: 'triangle', f: NOTE(n), dur: 0.5, peak: 0.12 * g, rev: 0.3 }));
    a.tone(t, { f: 110, f2: 55, dur: 0.3, peak: 0.45 * g });
    a.noiseHit(t, { dur: 0.2, peak: 0.12 * g, type: 'bandpass', f: 2000, f2: 6000, rev: 0.3 });
  },
  typing(a, t, g) { for (let i = 0; i < 10; i++) a.noiseHit(t + i * 0.065 + Math.random() * 0.02, { dur: 0.018, peak: (0.12 + Math.random() * 0.1) * g, f: 1800 + Math.random() * 1500, type: 'bandpass', q: 2 }); },
  fan(a, t, g) { a.noiseHit(t, { dur: 1.6, peak: 0.16 * g, type: 'bandpass', f: 300, f2: 1600, q: 0.8, attack: 0.5 }); },
  sneak(a, t, g) { [0, 0.2, 0.4, 0.6].forEach((d, i) => a.tone(t + d, { type: 'triangle', f: NOTE(i % 2 ? 55 : 52), dur: 0.08, peak: 0.25 * g })); },
  ring(a, t, g) { for (let i = 0; i < 2; i++) { a.tone(t + i * 0.5, { f: 440, dur: 0.35, decay: 0.35, peak: 0.08 * g }); a.tone(t + i * 0.5, { f: 480, dur: 0.35, decay: 0.35, peak: 0.08 * g }); } },
  rewind(a, t, g) { a.tone(t, { type: 'sawtooth', f: 200, f2: 1600, dur: 0.45, peak: 0.07 * g, lp: 3000 }); a.noiseHit(t, { dur: 0.45, peak: 0.12 * g, type: 'bandpass', f: 800, f2: 5000, q: 2 }); },
  sip(a, t, g) { a.noiseHit(t, { dur: 0.2, peak: 0.1 * g, type: 'bandpass', f: 1200, f2: 2500, q: 4, attack: 0.05 }); },
  creak(a, t, g) { a.tone(t, { type: 'sawtooth', f: 90, f2: 140, dur: 0.4, peak: 0.07 * g, lp: 900 }); },
  vibrate(a, t, g) { for (let i = 0; i < 3; i++) a.tone(t + i * 0.22, { type: 'sawtooth', f: 110, dur: 0.16, decay: 0.16, peak: 0.13 * g, lp: 380 }); },
  bubbles(a, t, g) { for (let i = 0; i < 7; i++) a.tone(t + i * 0.07 + Math.random() * 0.03, { f: 420 + Math.random() * 500, f2: 1100 + Math.random() * 900, dur: 0.06, peak: 0.12 * g }); },
  laugh(a, t, g) { [0, 0.15, 0.3, 0.45].forEach((d, i) => a.tone(t + d, { type: 'sawtooth', f: 190 - i * 14, f2: 130 - i * 10, dur: 0.11, peak: 0.13 * g, lp: 900, rev: 0.35 })); },
  birds(a, t, g) { for (let i = 0; i < 6; i++) { const tt = t + i * 0.16 + Math.random() * 0.05; a.tone(tt, { f: 2500 + Math.random() * 900, f2: 3500 + Math.random() * 700, dur: 0.07, peak: 0.05 * g }); } },
  shatter(a, t, g) { a.noiseHit(t, { dur: 0.45, peak: 0.28 * g, f: 3500, type: 'highpass' }); for (let i = 0; i < 9; i++) a.tone(t + Math.random() * 0.3, { f: 2800 + Math.random() * 3200, dur: 0.08, peak: 0.06 * g, rev: 0.2 }); },
  riser(a, t, g) { a.noiseHit(t, { dur: 0.8, peak: 0.16 * g, type: 'bandpass', f: 300, f2: 6000, q: 2, attack: 0.7 }); a.tone(t, { type: 'sawtooth', f: 200, f2: 900, dur: 0.8, attack: 0.6, peak: 0.05 * g, lp: 2500 }); },
  boing(a, t, g) { a.tone(t, { type: 'triangle', f: 160, f2: 460, dur: 0.28, peak: 0.32 * g }); a.tone(t + 0.1, { type: 'triangle', f: 300, f2: 200, dur: 0.2, peak: 0.15 * g }); },
  heart(a, t, g) { a.tone(t, { f: 1046, dur: 0.12, peak: 0.12 * g, rev: 0.3 }); a.tone(t + 0.09, { f: 1568, dur: 0.22, peak: 0.12 * g, rev: 0.3 }); },
  zap(a, t, g) { a.tone(t, { type: 'square', f: 1800, f2: 160, dur: 0.2, peak: 0.1 * g, lp: 4000 }); a.noiseHit(t, { dur: 0.08, peak: 0.12 * g, f: 5000 }); },
  coins(a, t, g) { for (let i = 0; i < 6; i++) { const tt = t + i * 0.09 + Math.random() * 0.03; a.tone(tt, { type: 'square', f: 1975, dur: 0.05, peak: 0.06 * g, lp: 6000 }); a.tone(tt + 0.05, { type: 'square', f: 2637, dur: 0.12, peak: 0.06 * g, lp: 6000 }); } },
  tada(a, t, g) { [60, 64, 67].forEach((n) => a.tone(t, { type: 'triangle', f: NOTE(n + 12), dur: 0.12, peak: 0.12 * g })); [60, 64, 67, 72].forEach((n) => a.tone(t + 0.14, { type: 'triangle', f: NOTE(n + 12), dur: 0.7, peak: 0.14 * g, rev: 0.3 })); },
  hum(a, t, g) { [0, 0.25, 0.5].forEach((d, i) => a.tone(t + d, { type: 'triangle', f: NOTE([67, 69, 72][i]), dur: 0.22, peak: 0.07 * g, rev: 0.2 })); },
};

// ---------- Secuenciador de música (placeholder procedural a 120 BPM) ----------
// Modo por momento: 'intro' | 'tension' | 'breakdown' | 'drop' | 'silence'
export class Music {
  constructor(audio, bpm = 120) {
    this.a = audio;
    this.step = 60 / bpm / 4; // semicorchea
    this.nextStep = 0;
  }
  reset(songTime) { this.nextStep = Math.ceil(songTime / this.step - 1e-6); }
  /** Programa las notas hasta songTime + lookahead. modeAt(t) da el modo. */
  schedule(songTime, modeAt, lookahead = 0.15) {
    const a = this.a;
    if (!a.ctx || a.ctx.state !== 'running') return;
    const now = a.ctx.currentTime;
    while (this.nextStep * this.step < songTime + lookahead) {
      const st = this.nextStep * this.step;
      const when = now + Math.max(0, st - songTime);
      if (st >= songTime - 0.02) this._play(this.nextStep, when, modeAt(st));
      this.nextStep++;
    }
  }
  _play(i, t, mode) {
    if (mode === 'silence' || mode === 'end') return;
    const a = this.a;
    const s16 = i % 16, bar = Math.floor(i / 16);
    const minor = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; // Am F C G
    const major = [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]]; // C G Am F
    const prog = mode === 'drop' ? major : minor;
    const ch = prog[bar % 4];
    const out = 'music';
    // Bombo
    if ((mode === 'intro' || mode === 'drop') && s16 % 4 === 0) a.tone(t, { f: 150, f2: 45, dur: 0.16, peak: 0.55, out });
    if (mode === 'tension' && (s16 === 0 || s16 === 3)) a.tone(t, { f: 70, f2: 38, dur: 0.15, peak: 0.6, out }); // latido
    // Clap
    if (mode === 'drop' && (s16 === 4 || s16 === 12)) a.noiseHit(t, { dur: 0.12, peak: 0.22, type: 'bandpass', f: 1500, q: 0.8, out });
    // Hi-hat
    if ((mode === 'intro' || mode === 'drop') && s16 % 4 === 2) a.noiseHit(t, { dur: 0.035, peak: 0.09, f: 8000, out });
    if (mode === 'drop' && s16 % 2 === 1) a.noiseHit(t, { dur: 0.02, peak: 0.04, f: 9000, out });
    if (mode === 'tension' && s16 % 2 === 0) a.noiseHit(t, { dur: 0.02, peak: 0.035, f: 9000, out });
    // Bajo
    if (mode !== 'breakdown' && (s16 === 0 || s16 === 6 || s16 === 10)) a.tone(t, { type: 'sawtooth', f: NOTE(ch[0] - 24), dur: 0.22, peak: 0.2, lp: 420, out });
    // Pad (una vez por compás)
    if (s16 === 0) ch.forEach((n) => a.tone(t, { type: 'triangle', f: NOTE(n), dur: 1.9, attack: 0.15, peak: mode === 'breakdown' ? 0.05 : 0.035, out }));
    // Arpegio / pluck
    if ((mode === 'drop' || mode === 'breakdown') && s16 % 2 === 0) {
      const n = ch[(s16 / 2) % 3] + 12 + (s16 >= 8 ? 12 : 0);
      a.tone(t, { f: NOTE(n), dur: 0.18, peak: mode === 'breakdown' ? 0.05 : 0.07, out });
    }
    if (mode === 'intro' && s16 % 4 === 0) a.tone(t, { type: 'triangle', f: NOTE(ch[(s16 / 4) % 3] + 12), dur: 0.15, peak: 0.05, out });
  }
}
