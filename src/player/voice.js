// Voz en off: usa la grabación final si existe (public/assets/audio/voz/{tema}/{id}.mp3);
// si no, usa una voz provisional del navegador (Web Speech API).
//
// Sincronía: la voz informa cuántas palabras lleva dichas (progress). Los subtítulos
// resaltan exactamente esas palabras y el reproductor espera a la voz si se alarga.

const BASE = import.meta.env.BASE_URL || './';
export const WPS = 3.0; // palabras por segundo (ritmo de reel)

const isWord = (tok) => /[\p{L}\p{N}]/u.test(tok);
/** Palabras «pronunciables» (mismo criterio en guion, subtítulos y voz). */
export const tokens = (s) => s.split(/\s+/).filter(isWord);
export const countWords = (s) => tokens(s).length;

let cachedVoices = null;
function pickVoice() {
  const synth = window.speechSynthesis;
  if (!synth) return null;
  const vs = (cachedVoices = synth.getVoices());
  const es = vs.filter((v) => /^es(-|_|$)/i.test(v.lang));
  const pref = ['es-MX', 'es-US', 'es-419', 'es-CO', 'es-AR', 'es-ES'];
  // Preferimos voces locales: emiten eventos de palabra (boundary) y no dependen de la red.
  for (const local of [true, false]) {
    for (const p of pref) {
      const v = es.find((v) => v.lang.replace('_', '-') === p && v.localService === local && /natural|neural|online|google|sabina|dalia|jorge|helena|raul|laura/i.test(v.name));
      if (v) return v;
    }
    for (const p of pref) { const v = es.find((v) => v.lang.replace('_', '-') === p && v.localService === local); if (v) return v; }
  }
  return es[0] || null;
}
if (typeof window !== 'undefined' && window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => { cachedVoices = window.speechSynthesis.getVoices(); };
}

export class Voice {
  constructor(audio, topic) {
    this.audio = audio;
    this.topic = topic;
    this.buffers = {};   // id -> AudioBuffer (grabación final)
    this.current = null; // fuente sonando
    this.state = null;   // { id, kind, start, said, ended, ... }
    this.enabled = true;
    this.rateMul = 1;    // se ajusta para que la voz del navegador hable al ritmo del guion
  }

  /** Intenta cargar las grabaciones finales. Devuelve cuántas encontró. */
  async loadRecordings(lines) {
    let n = 0;
    await Promise.all(lines.map(async (l) => {
      for (const ext of ['mp3', 'ogg', 'wav', 'm4a']) {
        const buf = await this.audio.fetchBuffer(`${BASE}assets/audio/voz/${this.topic}/${l.id}.${ext}`);
        if (buf) { this.buffers[l.id] = buf; n++; return; }
      }
    }));
    return n;
  }

  hasRecording(id) { return !!this.buffers[id]; }

  /** Duración de la línea: real si hay grabación; si no, estimada. Sin la pausa posterior. */
  speechDuration(line, text) {
    if (this.buffers[line.id]) return this.buffers[line.id].duration;
    return countWords(text) / WPS;
  }

  /** ¿La voz del navegador sigue diciendo esta línea? */
  isSpeaking(id) { const s = this.state; return !this.ttsSilent && !!(s && s.id === id && s.kind === 'tts' && !s.ended); }

  /** La voz del navegador no llegó a sonar: tras dos líneas así, la animación deja de esperarla. */
  noteSilent() { this.silent = (this.silent || 0) + 1; if (this.silent >= 2) this.ttsSilent = true; }

  /**
   * Palabras ya dichas de la línea id según la voz real (número con decimales),
   * o null si la voz no la está diciendo (entonces manda el reloj de la animación).
   */
  progress(id) {
    const s = this.state;
    if (!s || s.id !== id || s.kind !== 'tts') return null;
    if (s.ended) return s.total;
    if (!s.start) return 0;
    if (s.boundary) return s.said;
    // Sin eventos de palabra: estimación por tiempo transcurrido desde que empezó a sonar.
    const el = (performance.now() - s.start) / 1000;
    return Math.min(s.total - 0.3, (el / s.est) * s.total);
  }

  play(line, text, offset = 0, onEnd = null) {
    this.stop();
    if (!this.enabled) return;
    const buf = this.buffers[line.id];
    if (buf) {
      if (offset < buf.duration - 0.05) {
        this.current = this.audio.playBuffer(buf, 'voice', offset);
        this.state = { id: line.id, kind: 'file' };
      }
      return;
    }
    // Voz provisional: solo desde el inicio de la línea.
    if (offset > 0.15 || !window.speechSynthesis) return;
    const spoken = text.replace(/[«»"“”]/g, '');
    const u = new SpeechSynthesisUtterance(spoken);
    const v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'es-MX';
    const isAlex = line.who === 'Alex';
    u.pitch = isAlex ? 1.25 : 1.0;
    u.rate = Math.max(0.8, Math.min(1.9, (isAlex ? 1.08 : 1.04) * this.rateMul));
    u.volume = this.audio.muted || !this.audio.enabled.voice ? 0 : 1;
    const total = countWords(spoken);
    const st = (this.state = { id: line.id, kind: 'tts', start: 0, said: 0, boundary: false, ended: false, cancelled: false, total, est: total / WPS });
    u.onstart = () => { st.start = performance.now(); this.silent = 0; this.ttsSilent = false; };
    u.onboundary = (e) => {
      if (e.name && e.name !== 'word') return;
      st.boundary = true;
      // Palabras completas antes del índice + la palabra que empieza a sonar.
      st.said = Math.min(total, countWords(spoken.slice(0, e.charIndex)) + 1);
    };
    const done = () => {
      if (st.ended) return;
      st.ended = true;
      st.said = total;
      if (st.start && !st.cancelled && total >= 3) {
        // Aprende el ritmo real de esta voz y ajusta la velocidad de las siguientes líneas.
        const actual = (performance.now() - st.start) / 1000;
        const ratio = Math.max(0.6, Math.min(1.6, actual / st.est));
        this.rateMul = Math.max(0.8, Math.min(1.75, this.rateMul * Math.pow(ratio, 0.7)));
      }
      if (this.tts === u) this.tts = null;
      if (!st.cancelled) onEnd?.(line.id);
    };
    u.onend = done;
    u.onerror = done;
    window.speechSynthesis.speak(u);
    this.tts = u;
  }

  stop() {
    if (this.state?.kind === 'tts') this.state.cancelled = true;
    if (this.current) { try { this.current.stop(); } catch { /* ya terminó */ } }
    if (this.tts && window.speechSynthesis) window.speechSynthesis.cancel();
    this.current = null;
    this.tts = null;
    this.state = null;
  }
}
