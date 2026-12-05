import './styles.css';
import { gsap } from 'gsap';
import config from './content/config.json';
import { renderMarkdown } from './lib/md.js';
import * as store from './lib/storage.js';
import { AudioEngine } from './player/audio.js';
import { Player } from './player/Player.js';
import { runQuiz } from './quiz.js';
import { mountGraphics } from './graphics.js';

// Contenido (texto) y escenas (código, carga diferida por tema).
const lecturas = import.meta.glob('./content/*/lectura.md', { query: '?raw', import: 'default', eager: true });
const locs = import.meta.glob('./content/*/locucion.json', { import: 'default', eager: true });
const quizzes = import.meta.glob('./content/*/quiz.json', { import: 'default', eager: true });
const scenes = import.meta.glob('./anim/scenes/{phishing,malware,ransomware}.js');

const META = {
  phishing: { icon: '🎣', color: 'var(--c-yellow)', tag: 'Correos, SMS y mensajes que te engañan para robar tus datos.' },
  malware: { icon: '🐞', color: 'var(--c-accent)', tag: 'Programas que se instalan sin permiso para dañar o espiar.' },
  ransomware: { icon: '🔒', color: 'var(--c-teal)', tag: 'Cuando tus archivos quedan bajo candado y te piden rescate.' },
};
const STEPS = [
  { id: 'lectura', label: 'Lectura', icon: '📖' },
  { id: 'animacion', label: 'Animación', icon: '🎬' },
  { id: 'quiz', label: 'Cuestionario', icon: '✅' },
];

const vars = config;
const topics = config.topics;
const data = Object.fromEntries(topics.map((t) => [t, {
  lectura: lecturas[`./content/${t}/lectura.md`],
  loc: locs[`./content/${t}/locucion.json`],
  quiz: quizzes[`./content/${t}/quiz.json`],
}]));

let state = store.load();
const audio = new AudioEngine();
let player = null;
const app = document.getElementById('app');
const reduced = () => state.prefs.reduced ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const persist = () => store.save(state);

function markStep(t, step) {
  state.steps[t] = { ...(state.steps[t] || {}), [step]: true };
  persist();
}
const topicProgress = (t) => STEPS.filter((s) => state.steps[t]?.[s.id]).length / STEPS.length;
const globalProgress = () => topics.reduce((s, t) => s + topicProgress(t), 0) / topics.length;

// ---------------- Layout ----------------
function shell(inner, { back = false } = {}) {
  const p = Math.round(globalProgress() * 100);
  app.innerHTML = `
    <a class="skip" href="#main">Saltar al contenido</a>
    <header class="topbar">
      <a href="#/" class="brand" aria-label="${config.appName}: inicio"><span class="brand-logo" aria-hidden="true">🛡️</span><span>${config.appName}</span></a>
      <div class="global-progress" role="progressbar" aria-label="Avance total" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}">
        <span class="gp-bar"><span style="width:${p}%"></span></span><span class="gp-label">${p}%</span>
      </div>
      <button type="button" class="icon-btn settings-btn" aria-label="Preferencias" aria-haspopup="dialog">⚙️</button>
    </header>
    <main id="main" tabindex="-1">${inner}</main>
    <footer class="foot">Sin registro ni datos personales: tu avance se guarda solo en este dispositivo. · Contenido de capacitación general; ante un incidente real, sigue las indicaciones de ${config.CANAL_REPORTE}.</footer>
    <dialog class="settings" aria-labelledby="settings-title">
      <form method="dialog">
        <h2 id="settings-title">Preferencias</h2>
        <label class="row"><input type="checkbox" name="reduced" ${reduced() ? 'checked' : ''}> Reducir movimiento</label>
        <label class="row"><input type="checkbox" name="cc" ${state.prefs.cc !== false ? 'checked' : ''}> Subtítulos activados por defecto</label>
        <label class="row"><input type="checkbox" name="mute" ${state.prefs.mute ? 'checked' : ''}> Iniciar sin sonido</label>
        <hr>
        <button type="button" class="btn btn-danger clear-progress">Borrar mi progreso</button>
        <div class="dialog-actions"><button class="btn btn-primary" value="ok">Listo</button></div>
      </form>
    </dialog>`;
  const dlg = app.querySelector('.settings');
  app.querySelector('.settings-btn').onclick = () => dlg.showModal();
  dlg.addEventListener('close', () => {
    const f = dlg.querySelector('form');
    const was = reduced();
    state.prefs.reduced = f.reduced.checked;
    state.prefs.cc = f.cc.checked;
    state.prefs.mute = f.mute.checked;
    persist();
    if (was !== reduced()) route();
  });
  dlg.querySelector('.clear-progress').onclick = () => {
    if (confirm('¿Borrar todo tu progreso en este dispositivo?')) { state = store.clear(); dlg.close(); route(); }
  };
}

// ---------------- Inicio ----------------
function renderHome() {
  const allDone = topics.every((t) => topicProgress(t) === 1);
  const next = topics.find((t) => topicProgress(t) < 1) || topics[0];
  shell(`
    <section class="hero">
      <div class="hero-text">
        <p class="eyebrow">Capacitación básica · 3 temas · reels de 30 s por tema</p>
        <h1>Aprende a detectar <span class="hl">engaños digitales</span> antes de que te atrapen.</h1>
        <p class="lead">Lecturas cortas, reels animados y cuestionarios prácticos sobre phishing, malware y ransomware. Sin registro.</p>
        <a class="btn btn-primary btn-lg" href="#/t/${next}/lectura">${globalProgress() > 0 ? 'Continuar' : 'Empezar'} →</a>
        ${allDone ? '<a class="btn btn-ghost btn-lg" href="#/resumen">Ver mi resumen</a>' : ''}
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="float f1">🎣</div><div class="float f2">🐞</div><div class="float f3">🔒</div><div class="shield">🛡️</div>
      </div>
    </section>
    <section class="topics" aria-label="Temas">
      ${topics.map((t, i) => {
        const p = topicProgress(t), loc = data[t].loc, best = state.best[t];
        return `
        <a class="topic-card" href="#/t/${t}/${STEPS.find((s) => !state.steps[t]?.[s.id])?.id || 'lectura'}" style="--tc:${META[t].color}">
          <span class="tc-num">0${i + 1}</span>
          <span class="tc-icon" aria-hidden="true">${META[t].icon}</span>
          <h2>${loc.title}</h2>
          <p>${META[t].tag}</p>
          <div class="tc-steps">${STEPS.map((s) => `<span class="${state.steps[t]?.[s.id] ? 'done' : ''}" title="${s.label}">${state.steps[t]?.[s.id] ? '✓' : s.icon} ${s.label}</span>`).join('')}</div>
          <div class="tc-foot"><span class="tc-bar"><span style="width:${p * 100}%"></span></span>${best != null ? `<span class="tc-best">Mejor: ${best}/6</span>` : ''}</div>
        </a>`;
      }).join('')}
    </section>`);
  if (!reduced()) gsap.from('.topic-card, .hero-text > *', { y: 24, autoAlpha: 0, stagger: 0.06, duration: 0.5, ease: 'power3.out' });
}

// ---------------- Tema ----------------
async function renderTopic(t, step) {
  if (!topics.includes(t)) return go('#/');
  if (!STEPS.some((s) => s.id === step)) step = 'lectura';
  const d = data[t];
  const idx = topics.indexOf(t);
  const nextTopic = topics[idx + 1];
  shell(`
    <section class="topic" style="--tc:${META[t].color}">
      <nav class="crumbs" aria-label="Ruta"><a href="#/">Inicio</a> <span aria-hidden="true">›</span> <span>${d.loc.title}</span></nav>
      <header class="topic-head">
        <span class="th-icon" aria-hidden="true">${META[t].icon}</span>
        <div><h1>${d.loc.title}</h1><p class="muted">${d.loc.subtitle}</p></div>
      </header>
      <nav class="steps" aria-label="Pasos del tema">
        ${STEPS.map((s, i) => `<a href="#/t/${t}/${s.id}" class="step ${s.id === step ? 'active' : ''} ${state.steps[t]?.[s.id] ? 'done' : ''}" ${s.id === step ? 'aria-current="step"' : ''}>
          <span class="step-n">${state.steps[t]?.[s.id] ? '✓' : i + 1}</span><span>${s.label}</span></a>`).join('')}
      </nav>
      <div class="step-body" id="step-body"></div>
    </section>`);
  const body = app.querySelector('#step-body');

  if (step === 'lectura') {
    const words = d.lectura.replace(/^:::.*$/gm, '').replace(/[#>*-]/g, ' ').split(/\s+/).filter(Boolean).length;
    body.innerHTML = `<article class="reading">
      <p class="reading-meta">⏱ Lectura de ${Math.max(1, Math.round(words / 200))}–${Math.round(words / 160) + 1} min</p>
      ${renderMarkdown(d.lectura.replace(/^# .*$/m, ''), vars)}
      <div class="reading-end"><button type="button" class="btn btn-primary btn-lg read-done">Listo, ver la animación →</button></div>
    </article>`;
    mountGraphics(body, { reduced: reduced(), vars, onSound: () => { if (audio.ctx?.state === 'running' && !state.prefs.mute) audio.sfx('whoosh', { gain: 0.25 }); } });
    body.querySelector('.read-done').onclick = () => { markStep(t, 'lectura'); go(`#/t/${t}/animacion`); };
    // Precarga la escena mientras se lee.
    scenes[`./anim/scenes/${t}.js`]();
    observeRead(body.querySelector('.reading-end'), () => markStep(t, 'lectura'));
  } else if (step === 'animacion') {
    body.innerHTML = '<div class="player-host" aria-busy="true"><p class="loading">Cargando animación…</p></div>';
    const scene = await scenes[`./anim/scenes/${t}.js`]();
    const host = body.querySelector('.player-host');
    host.innerHTML = '';
    host.removeAttribute('aria-busy');
    player = new Player(host, {
      topic: t, loc: d.loc, scene, config, audio, prefs: state.prefs,
      onComplete: () => markStep(t, 'animacion'),
      onPrefs: (p) => { state.prefs = p; persist(); },
      onNext: () => go(`#/t/${t}/quiz`),
    });
    await player.init();
    if (import.meta.env.DEV) window.__player = player;
  } else {
    body.innerHTML = '<div class="quiz-host"></div>';
    runQuiz(body.querySelector('.quiz-host'), {
      quiz: d.quiz, title: d.loc.title, passScore: config.passScore, audio, reduced,
      onFinish: (score) => {
        markStep(t, 'quiz');
        state.best[t] = Math.max(state.best[t] ?? 0, score);
        persist();
        const gp = app.querySelector('.global-progress');
        if (gp) { const p = Math.round(globalProgress() * 100); gp.querySelector('.gp-bar span').style.width = p + '%'; gp.querySelector('.gp-label').textContent = p + '%'; gp.setAttribute('aria-valuenow', p); }
      },
      onNext: () => go(nextTopic ? `#/t/${nextTopic}/lectura` : '#/resumen'),
      nextLabel: nextTopic ? `Siguiente tema: ${data[nextTopic].loc.title}` : 'Ver mi resumen',
    });
  }
}

function observeRead(el, cb) {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((ents) => { if (ents.some((e) => e.isIntersecting)) { cb(); io.disconnect(); } }, { threshold: 1 });
  io.observe(el);
}

// ---------------- Resumen ----------------
function renderSummary() {
  shell(`
    <section class="summary">
      <h1>Tu resumen</h1>
      <p class="lead">Esto es lo esencial de cada tema. Guárdalo en tu memoria (no en un correo sospechoso 😉).</p>
      <div class="summary-grid">
        ${topics.map((t) => `
          <div class="sum-card" style="--tc:${META[t].color}">
            <span class="tc-icon" aria-hidden="true">${META[t].icon}</span>
            <h2>${data[t].loc.title}</h2>
            <p class="sum-score">${state.best[t] != null ? `Mejor puntaje: <strong>${state.best[t]}/6</strong>` : 'Cuestionario pendiente'}</p>
            <ul>${data[t].loc.acts.map((a) => `<li>${a.keyMessage}</li>`).join('')}</ul>
            <a class="btn btn-ghost" href="#/t/${t}/lectura">Repasar</a>
          </div>`).join('')}
      </div>
      <aside class="remember big"><p><strong>Si algo no cuadra: pausa, desconecta si hace falta y avisa a ${config.CANAL_REPORTE}.</strong> Reportar a tiempo protege a todo tu equipo.</p></aside>
    </section>`);
}

// ---------------- Router ----------------
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }

function route() {
  if (player) { player.destroy(); player = null; }
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  if (parts[0] === 't') renderTopic(parts[1], parts[2]);
  else if (parts[0] === 'resumen') renderSummary();
  else renderHome();
  window.scrollTo(0, 0);
  const main = document.getElementById('main');
  if (main && location.hash) main.focus({ preventScroll: true });
  const titles = { t: data[parts[1]]?.loc.title, resumen: 'Resumen' };
  document.title = `${titles[parts[0]] ? titles[parts[0]] + ' · ' : ''}${config.appName} · Capacitación en ciberseguridad`;
}

window.addEventListener('hashchange', route);
route();
