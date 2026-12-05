// Reproductor: una sola línea de tiempo (GSAP) como fuente de verdad para animación,
// subtítulos, voz, música y efectos. Las escenas se anclan a las líneas de voz.
import { gsap } from 'gsap';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { h } from '../anim/svg.js';
import { Voice, countWords, tokens } from './voice.js';
import { Music } from './audio.js';

gsap.registerPlugin(MorphSVGPlugin, DrawSVGPlugin);

const LEAD_IN = 0.3;  // s antes de la primera línea
const TAIL = 0.9;     // s de cierre tras la última línea
const T0 = 0.002;     // «cero» del reproductor: así se aplican los estados iniciales puestos en t = 0

const icon = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
  restart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>',
  cc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm3.5 9.5c.9 0 1.6-.4 2-1l-1-.7c-.2.3-.5.5-1 .5-.7 0-1.2-.6-1.2-1.3s.5-1.3 1.2-1.3c.4 0 .8.2 1 .5l1-.7c-.4-.6-1.1-1-2-1C6.1 9.5 5 10.6 5 12s1.1 2.5 2.5 2.5zm6 0c.9 0 1.6-.4 2-1l-1-.7c-.2.3-.5.5-1 .5-.7 0-1.2-.6-1.2-1.3s.5-1.3 1.2-1.3c.4 0 .8.2 1 .5l1-.7c-.4-.6-1.1-1-2-1-1.4 0-2.5 1.1-2.5 2.5s1.1 2.5 2.5 2.5z"/></svg>',
  vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm15.6 3 2.2-2.2-1.4-1.4-2.2 2.2-2.2-2.2-1.4 1.4 2.2 2.2-2.2 2.2 1.4 1.4 2.2-2.2 2.2 2.2 1.4-1.4z"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3h-4l-.4 2.9a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1L11 21h4l.4-2.9c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg>',
};

export class Player {
  constructor(root, { topic, loc, scene, config, audio, prefs, onComplete, onPrefs, onNext }) {
    Object.assign(this, { root, topic, loc, scene, config, audio, prefs, onComplete, onPrefs, onNext });
    this.fill = (s) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => config[k] ?? k);
    this.lines = loc.acts.flatMap((a) => a.lines.map((l) => ({ ...l, act: a.n, txt: this.fill(l.text) })));
    this.voice = new Voice(audio, topic);
    this.playing = false;
    this.completed = false;
    this._sub = { key: null, said: -1 };
    this.holding = null;
    this.songClock = 0;
    this._tick = this._tick.bind(this);
    this._onKey = this._onKey.bind(this);
  }

  async init() {
    this._renderShell();
    this.audio.ensure();
    await this.audio.loadManifest();
    this.recorded = await this.voice.loadRecordings(this.lines);
    this.audio.loadSfxFiles();
    this.voiceBadge.hidden = this.recorded === this.lines.length;
    this.voiceBadge.textContent = this.recorded ? `Voz: ${this.recorded}/${this.lines.length} grabaciones finales` : 'Voz provisional del navegador';
    this.build();
    gsap.ticker.add(this._tick);
    this.musicTimer = setInterval(() => this._music(), 25);
    this._resizeObs = new ResizeObserver(() => this._layout());
    this._resizeObs.observe(this.root);
    this._layout();
  }

  destroy() {
    this.pause();
    gsap.ticker.remove(this._tick);
    clearInterval(this.musicTimer);
    this._resizeObs?.disconnect();
    document.removeEventListener('keydown', this._onKey);
    this.tl?.kill();
    this.voice.stop();
    this.root.innerHTML = '';
  }

  // ---------- Tiempos anclados a la voz ----------
  _timings() {
    let t = LEAD_IN;
    this.T = {};
    this.A = [];
    for (const a of this.loc.acts) {
      const s = t;
      for (const l of a.lines) {
        const txt = this.fill(l.text);
        const sp = this.voice.speechDuration(l, txt);
        const w = countWords(txt);
        this.T[l.id] = { s: t, d: sp, sp: t + sp, e: t + sp + (l.pauseAfter || 0), words: w };
        t = this.T[l.id].e;
      }
      this.A[a.n] = { s, e: t };
    }
    this.total = t + TAIL;
  }

  build() {
    this.tl?.kill();
    this.stage.innerHTML = '';
    this._timings();
    const svg = h('svg', { viewBox: '0 0 1600 900', role: 'img', 'aria-label': `Animación: ${this.loc.title}. ${this.loc.story}`, preserveAspectRatio: 'xMidYMid slice' }, this.stage);
    const defs = h('defs', {}, svg);
    defs.innerHTML = `
      <filter id="glitch" x="-5%" y="-5%" width="110%" height="110%">
        <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
        <feOffset in="r" id="glitchR" dx="6" dy="0" result="ro"/>
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb"/>
        <feOffset in="gb" id="glitchB" dx="-6" dy="0" result="gbo"/>
        <feBlend in="ro" in2="gbo" mode="screen"/>
      </filter>
      <filter id="desat"><feColorMatrix type="saturate" values="0.15"/></filter>`;
    const shakeG = h('g', {}, svg);
    const cam = h('g', {}, shakeG);
    const world = h('g', {}, cam);
    const over = h('g', {}, svg);
    this.svg = svg;
    const tl = (this.tl = gsap.timeline({ paused: true, defaults: { immediateRender: false } }));
    const self = this;
    const ctx = {
      tl, svg, shakeG, cam, world, over,
      reduced: this.reducedMotion(),
      cfg: this.config,
      A: this.A,
      end: this.total,
      L: (id) => self.T[id],
      /** Momento estimado de la palabra n (0 = primera) de la línea id. */
      W: (id, n) => { const x = self.T[id]; return x.s + (x.d * Math.min(n, x.words)) / x.words; },
      hide: (el) => gsap.set(el, { autoAlpha: 0 }),
      sfx: (name, t, opts) => tl.call(() => self.audio.sfx(name, opts), null, Math.max(0, t)),
      music: [], silence: [],
      mode(t0, t1, m) { this.music.push([t0, t1, m]); },
      quiet(t0, t1) { this.silence.push([t0, t1]); },
    };
    this.ctx = ctx;
    this.scene.build(ctx);
    // Voz: una llamada por línea.
    for (const l of this.lines) {
      tl.call(() => this.voice.play(l, l.txt, 0, (id) => this._voiceEnded(id)), null, this.T[l.id].s);
      // Si la voz real va más lenta que el guion, la animación la espera aquí (sin cortar la frase).
      tl.call(() => this._maybeHold(l), null, this.T[l.id].sp);
    }
    tl.set({}, {}, this.total); // asegura la duración total
    // El reel termina en this.total aunque algún efecto decorativo siga más allá.
    tl.call(() => { if (this.playing) this._complete(); }, null, this.total);
    tl.eventCallback('onComplete', () => { if (this.playing) this._complete(); });
    tl.time(T0, true);
    this._buildCues();
    this._buildChapters();
    this._updateUI(0);
  }

  reducedMotion() {
    if (this.prefs.reduced === true) return true;
    if (this.prefs.reduced === false) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // ---------- Subtítulos ----------
  _buildCues() {
    // Un bloque = texto que cabe en 2 líneas (≤ 84 caracteres). Cada bloque sabe qué palabras de la línea contiene,
    // así el subtítulo cambia cuando la VOZ llega a esas palabras, no cuando lo dice un reloj estimado.
    this.cues = [];
    for (const l of this.lines) {
      const parts = [];
      for (const sentence of l.txt.split(/(?<=[.?!»…])\s+/)) {
        if (sentence.length <= 84) { parts.push(sentence); continue; }
        let cur = '';
        for (const chunk of sentence.split(/(?<=,)\s+/)) {
          if ((cur + ' ' + chunk).trim().length > 84 && cur) { parts.push(cur.trim()); cur = chunk; } else cur = (cur + ' ' + chunk).trim();
        }
        if (cur) parts.push(cur);
      }
      const merged = [];
      for (const p of parts) {
        const last = merged[merged.length - 1];
        if (last && (last + ' ' + p).length <= 64) merged[merged.length - 1] = last + ' ' + p; else merged.push(p);
      }
      let w = 0;
      const chunks = merged.map((p) => {
        const toks = p.split(/\s+/).map((tk) => ({ tk, word: tokens(tk).length > 0 }));
        const n = toks.filter((x) => x.word).length;
        const c = { text: p, toks, w0: w, w1: w + n };
        w += n;
        return c;
      });
      this.cues.push({ id: l.id, who: l.who, chunks, words: w });
    }
    this.transcript.innerHTML = '';
    for (const a of this.loc.acts) {
      const sec = document.createElement('div');
      sec.innerHTML = `<h4>Acto ${a.n}: ${a.title}</h4>`;
      for (const l of a.lines) {
        const p = document.createElement('p');
        p.innerHTML = `<strong>${l.who}:</strong> ${this.fill(l.text)}`;
        sec.appendChild(p);
      }
      this.transcript.appendChild(sec);
    }
  }

  // ---------- UI ----------
  _renderShell() {
    this.root.classList.add('player');
    this.root.innerHTML = `
      <div class="player-view">
      <div class="player-frame">
        <div class="stage" aria-hidden="false"></div>
        <button class="big-play" type="button" aria-label="Reproducir animación">${icon.play}<span>Reproducir</span></button>
        <div class="end-screen" hidden>
          <p class="end-title">¡Bien hecho!</p>
          <div class="end-actions">
            <button type="button" class="btn btn-primary end-next">Ir al cuestionario →</button>
            <button type="button" class="btn btn-ghost end-replay">${icon.restart} Ver de nuevo</button>
          </div>
        </div>
        <span class="voice-badge" hidden></span>
      </div>
      <div class="subs" aria-hidden="true"><span></span></div>
      </div>
      <div class="controls" role="group" aria-label="Controles de la animación">
        <button type="button" class="ctl ctl-play" aria-label="Reproducir (Espacio)">${icon.play}</button>
        <button type="button" class="ctl ctl-restart" aria-label="Reiniciar">${icon.restart}</button>
        <div class="chapters" role="group" aria-label="Actos"></div>
        <span class="time" aria-hidden="true">0:00 / 0:00</span>
        <button type="button" class="ctl ctl-cc" aria-pressed="true" aria-label="Subtítulos (C)">${icon.cc}</button>
        <button type="button" class="ctl ctl-mute" aria-pressed="false" aria-label="Silenciar (M)">${icon.vol}</button>
        <div class="menu-wrap">
          <button type="button" class="ctl ctl-menu" aria-expanded="false" aria-haspopup="true" aria-label="Ajustes de audio y movimiento">${icon.gear}</button>
          <div class="menu" hidden>
            <label><input type="checkbox" data-k="voice" checked> Voz</label>
            <label><input type="checkbox" data-k="music" checked> Música</label>
            <label><input type="checkbox" data-k="sfx" checked> Efectos de sonido</label>
            <hr>
            <label><input type="checkbox" data-k="reduced"> Reducir movimiento</label>
          </div>
        </div>
      </div>
      <details class="transcript-box">
        <summary>Transcripción completa</summary>
        <div class="transcript"></div>
      </details>`;
    const $ = (s) => this.root.querySelector(s);
    this.stage = $('.stage');
    this.subs = $('.subs span');
    this.subsBox = $('.subs');
    this.transcript = $('.transcript');
    this.transcriptBox = $('.transcript-box');
    this.chapters = $('.chapters');
    this.timeEl = $('.time');
    this.btnPlay = $('.ctl-play');
    this.bigPlay = $('.big-play');
    this.endScreen = $('.end-screen');
    this.voiceBadge = $('.voice-badge');
    this.btnCC = $('.ctl-cc');
    this.btnMute = $('.ctl-mute');
    const menuBtn = $('.ctl-menu'), menu = $('.menu');

    this.btnPlay.onclick = () => this.toggle();
    this.bigPlay.onclick = () => { this.play(); this.btnPlay.focus({ preventScroll: true }); };
    $('.ctl-restart').onclick = () => this.restart();
    $('.end-replay').onclick = () => this.restart();
    $('.end-next').onclick = () => this.onNext?.();
    this.btnCC.onclick = () => this.setCC(!this.prefs.cc);
    this.btnMute.onclick = () => this.setMute(!this.prefs.mute);
    menuBtn.onclick = () => { const open = menu.hidden; menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); };
    menu.querySelectorAll('input').forEach((inp) => {
      const k = inp.dataset.k;
      if (k === 'reduced') inp.checked = this.reducedMotion();
      else inp.checked = this.prefs.audio?.[k] !== false;
      inp.onchange = () => {
        if (k === 'reduced') {
          this.prefs.reduced = inp.checked;
          const t = this.tl.time();
          const was = this.playing;
          this.pause();
          this.build();
          this.seek(t);
          if (was) this.play();
        } else {
          this.prefs.audio = { ...(this.prefs.audio || {}), [k]: inp.checked };
          this.audio.setEnabled(k, inp.checked);
          if (k === 'voice') { this.voice.enabled = inp.checked; if (!inp.checked) this.voice.stop(); }
        }
        this.onPrefs?.(this.prefs);
      };
    });
    for (const k of ['voice', 'music', 'sfx']) this.audio.setEnabled(k, this.prefs.audio?.[k] !== false);
    this.voice.enabled = this.prefs.audio?.voice !== false;
    this.root.tabIndex = -1;
    document.addEventListener('keydown', this._onKey);
    this.setCC(this.prefs.cc !== false, true);
    this.setMute(!!this.prefs.mute, true);
  }

  _buildChapters() {
    this.chapters.innerHTML = '';
    this.chapterEls = [];
    for (const a of this.loc.acts) {
      const A = this.A[a.n];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chapter';
      b.style.flexGrow = (A.e - A.s).toFixed(2);
      b.setAttribute('aria-label', `Acto ${a.n}: ${a.title}`);
      b.title = `Acto ${a.n}: ${a.title}`;
      b.innerHTML = '<span class="fill"></span>';
      b.onclick = () => { this.seek(a.n === 1 ? 0 : A.s); if (!this.playing) this.play(); };
      this.chapters.appendChild(b);
      this.chapterEls.push({ el: b, fill: b.firstChild, s: a.n === 1 ? 0 : A.s, e: a.n === 4 ? this.total : A.e });
    }
  }

  _layout() {
    if (!this.svg) return;
    const r = this.root.getBoundingClientRect();
    const portrait = r.width < 640 && window.innerHeight > window.innerWidth;
    this.root.classList.toggle('portrait', portrait);
    this.svg.setAttribute('viewBox', portrait ? '280 0 1080 900' : '0 0 1600 900');
  }

  _onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('.menu, input, textarea, select, dialog')) return;
    const k = e.key.toLowerCase();
    // Espacio/Enter sobre un botón o enlace: deja la acción nativa.
    if ((k === ' ' || k === 'enter') && e.target.closest('button, a, summary')) return;
    if (k === ' ' || k === 'k') { e.preventDefault(); this.toggle(); }
    else if (k === 'c') this.setCC(!this.prefs.cc);
    else if (k === 'm') this.setMute(!this.prefs.mute);
    else if (k === 'arrowright' || k === 'arrowleft') {
      e.preventDefault();
      const t = this.tl.time();
      const starts = this.chapterEls.map((c) => c.s);
      let i = starts.findIndex((s, j) => t >= s && t < (starts[j + 1] ?? Infinity));
      i = k === 'arrowright' ? Math.min(i + 1, 3) : (t - starts[i] > 1 ? i : Math.max(i - 1, 0));
      this.seek(starts[i]);
    }
  }

  setCC(on, silent) {
    this.prefs.cc = on;
    this.btnCC.setAttribute('aria-pressed', String(on));
    this.subsBox.hidden = !on;
    this.transcriptBox.open = !on;
    if (!silent) this.onPrefs?.(this.prefs);
  }

  setMute(m, silent) {
    this.prefs.mute = m;
    this.audio.setMuted(m);
    if (m) this.voice.stop();
    this.btnMute.setAttribute('aria-pressed', String(m));
    this.btnMute.innerHTML = m ? icon.mute : icon.vol;
    this.btnMute.setAttribute('aria-label', m ? 'Activar sonido (M)' : 'Silenciar (M)');
    if (!silent) this.onPrefs?.(this.prefs);
  }

  // ---------- Transporte ----------
  async play() {
    await this.audio.resume();
    if (this.tl.time() >= this.total - 0.05) this.seek(0);
    this.playing = true;
    this.bigPlay.hidden = true;
    this.endScreen.hidden = true;
    this.root.classList.add('is-playing');
    this.music = this.music || new Music(this.audio, this.loc.bpm || 120);
    this.holding = null;
    this._lastMusicTs = performance.now() / 1000;
    this.music.reset(this.songClock);
    this._resumeVoice();
    this.tl.play();
    this._setPlayIcon();
  }

  pause() {
    if (!this.tl) return;
    this.tl.pause();
    this.playing = false;
    clearTimeout(this._holdTimer);
    this.holding = null;
    this.voice.stop();
    this.root.classList.remove('is-playing');
    this._setPlayIcon();
  }

  toggle() { this.playing ? this.pause() : this.play(); }
  restart() { this.seek(0); this.play(); }

  seek(t) {
    this.voice.stop();
    clearTimeout(this._holdTimer);
    this.holding = null;
    this.tl.time(Math.max(T0, Math.min(t, this.total)), true);
    this.endScreen.hidden = true;
    if (this.playing) this._resumeVoice();
    this._updateUI(this.tl.time());
  }

  _resumeVoice() {
    const t = this.tl.time();
    const l = this.lines.find((x) => t >= this.T[x.id].s && t < this.T[x.id].sp);
    if (l) {
      const off = t - this.T[l.id].s;
      this.voice.play(l, l.txt, off, (id) => this._voiceEnded(id));
    }
  }

  _setPlayIcon() {
    this.btnPlay.innerHTML = this.playing ? icon.pause : icon.play;
    this.btnPlay.setAttribute('aria-label', this.playing ? 'Pausar (Espacio)' : 'Reproducir (Espacio)');
  }

  _complete() {
    this.tl.pause();
    this.playing = false;
    this.root.classList.remove('is-playing');
    this._setPlayIcon();
    this.endScreen.hidden = false;
    this.completed = true;
    this.onComplete?.();
  }

  // ---------- Bucle ----------
  _tick() {
    if (!this.tl) return;
    this._updateUI(this.tl.time());
  }

  _updateUI(t) {
    this._renderSubs(t);
    for (const c of this.chapterEls || []) {
      const p = Math.max(0, Math.min(1, (t - c.s) / (c.e - c.s)));
      c.fill.style.transform = `scaleX(${p})`;
      c.el.classList.toggle('current', t >= c.s && t < c.e);
    }
    const fmt = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
    this.timeEl.textContent = `${fmt(t)} / ${fmt(this.total)}`;
  }

  /** Subtítulo karaoke: muestra el bloque que se está diciendo y resalta las palabras ya dichas. */
  _renderSubs(t) {
    let cue = null, T = null;
    if (this.holding) { cue = this.cues.find((c) => c.id === this.holding); T = this.T[this.holding]; }
    else {
      for (const c of this.cues || []) { const x = this.T[c.id]; if (t >= x.s && t < x.e - 0.02) { cue = c; T = x; break; } }
    }
    if (!cue) {
      if (this._sub.key !== '') { this.subs.innerHTML = ''; this.subsBox.classList.add('empty'); this._sub = { key: '', said: -1 }; }
      return;
    }
    // Palabras dichas: de la voz real si la está diciendo; si no, del reloj de la animación.
    let said = this.voice.progress(cue.id);
    if (said == null) said = T.d > 0 ? ((t - T.s) / T.d) * cue.words : cue.words;
    said = Math.max(0, Math.min(cue.words, said));
    const ci = Math.max(0, cue.chunks.findIndex((c) => said < c.w1 || c === cue.chunks[cue.chunks.length - 1]));
    const ch = cue.chunks[ci];
    const key = cue.id + '#' + ci;
    if (this._sub.key !== key) {
      this.subs.dataset.who = cue.who;
      this.subs.innerHTML = (cue.who === 'Alex' ? '<b class="who">Alex:</b> ' : '') +
        ch.toks.map((x) => `<span class="w">${x.tk.replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[m])}</span>`).join(' ');
      this.subsBox.classList.remove('empty');
      this._sub = { key, said: -1, spans: [...this.subs.querySelectorAll('.w')] };
    }
    const n = Math.ceil(said - 1e-6);
    if (this._sub.said !== n) {
      let w = ch.w0;
      ch.toks.forEach((x, i) => { this._sub.spans[i].classList.toggle('said', w < n); if (x.word) w++; });
      this._sub.said = n;
    }
  }

  // ---------- Espera a la voz ----------
  _maybeHold(l) {
    if (!this.playing || !this.voice.isSpeaking(l.id)) return;
    const st = this.voice.state;
    // Red de seguridad adaptable: si la voz ni siquiera empezó, espera poco; si suena, lo que le falta (con margen).
    const left = st.start ? Math.max(0, st.est - (performance.now() - st.start) / 1000) : 0;
    const limit = st.start ? Math.min(6, left * 1.8 + 1.2) : 0.9;
    this.tl.pause();
    this.holding = l.id;
    clearTimeout(this._holdTimer);
    this._holdTimer = setTimeout(() => { if (!st.start) this.voice.noteSilent(); this._release(); }, limit * 1000);
  }

  _voiceEnded(id) { if (this.holding === id) this._release(); }

  _release() {
    clearTimeout(this._holdTimer);
    const was = this.holding;
    this.holding = null;
    if (was && this.playing) this.tl.resume();
  }

  _modeAt(t) {
    const c = this.ctx;
    for (const [a, b] of c.silence) if (t >= a && t < b) return 'silence';
    if (t >= this.A[4].e + 0.1) return 'end';
    for (const [a, b, m] of c.music) if (t >= a && t < b) return m;
    if (t < this.A[2].s) return 'intro';
    if (t < this.A[3].s) return 'tension';
    if (t < this.A[4].s) return 'breakdown';
    return 'drop';
  }

  _music() {
    if (!this.playing || !this.music) return;
    const t = this.tl.time();
    const now = performance.now() / 1000;
    this.songClock += Math.min(0.25, now - (this._lastMusicTs ?? now));
    this._lastMusicTs = now;
    this.music.schedule(this.songClock, () => this._modeAt(this.tl.time()));
    const speaking = this.voice.enabled && (!!this.holding || this.lines.some((l) => t >= this.T[l.id].s - 0.05 && t < this.T[l.id].sp + 0.1));
    const mode = this._modeAt(t);
    this.audio.duckTo(mode === 'silence' || mode === 'end' ? 0 : speaking ? 0.32 : 1, mode === 'silence' ? 0.01 : 0.08);
  }
}
