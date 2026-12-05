// Rig del personaje flat (cuerpo de frijol) controlado por parámetros (PRD 5.3).
// Origen del personaje: centro de la base (pies). Altura ≈ 280 px a escala 1.
import { h, C, rng } from './svg.js';
import { F, emote as emoteFx } from './vfx.js';

// Formas de boca: [x1,y1, cx1,cy1, x2,y2, cx2,cy2] → M x1 y1 Q cx1 cy1 x2 y2 Q cx2 cy2 x1 y1 Z
const MOUTH = {
  neutral: [-14, 0, 0, 2, 14, 0, 0, 5],
  smile: [-20, -3, 0, 6, 20, -3, 0, 22],
  big: [-25, -6, 0, 4, 25, -6, 0, 34],
  smirk: [-15, 2, 2, 2, 17, -7, 6, 10],
  o: [-9, 0, 0, -15, 9, 0, 0, 16],
  tense: [-16, 0, 0, -2, 16, 0, 0, 3],
  worried: [-15, 5, 0, -7, 15, 5, 0, -2],
  open: [-18, -2, 0, -6, 18, -2, 0, 20],
};
const mouthD = (k) => { const m = MOUTH[k]; return `M${m[0]} ${m[1]} Q${m[2]} ${m[3]} ${m[4]} ${m[5]} Q${m[6]} ${m[7]} ${m[0]} ${m[1]} Z`; };

// Expresiones como parámetros físicos (no etiquetas). lid: 0 abierto … 1 cerrado.
export const EXPR = {
  neutral:  { lidL: 0.15, lidR: 0.15, low: 0, pupil: 1, bL: [0, 0], bR: [0, 0], mouth: 'neutral', blush: 0, sweat: 0 },
  happy:    { lidL: 0.1, lidR: 0.1, low: 0.25, pupil: 1.1, bL: [-6, -5], bR: [6, -5], mouth: 'smile', blush: 0.7, sweat: 0 },
  excited:  { lidL: 0, lidR: 0, low: 0, pupil: 1.25, bL: [-8, -9], bR: [8, -9], mouth: 'big', blush: 0.9, sweat: 0 },
  focus:    { lidL: 0.35, lidR: 0.35, low: 0.1, pupil: 0.95, bL: [10, 3], bR: [-10, 3], mouth: 'tense', blush: 0, sweat: 0 },
  doubt:    { lidL: 0.4, lidR: 0.1, low: 0.1, pupil: 1, bL: [8, 3], bR: [-6, -8], mouth: 'smirk', blush: 0, sweat: 0 },
  fear:     { lidL: 0, lidR: 0, low: 0, pupil: 0.6, bL: [-14, -6], bR: [14, -6], mouth: 'worried', blush: 0, sweat: 1 },
  shock:    { lidL: 0, lidR: 0, low: 0, pupil: 1.3, bL: [-4, -12], bR: [4, -12], mouth: 'o', blush: 0, sweat: 0.6 },
  determined:{ lidL: 0.22, lidR: 0.22, low: 0.15, pupil: 1, bL: [16, 4], bR: [-16, 4], mouth: 'tense', blush: 0, sweat: 0 },
  relief:   { lidL: 0.55, lidR: 0.55, low: 0.3, pupil: 1, bL: [-4, -3], bR: [4, -3], mouth: 'smile', blush: 0.4, sweat: 0 },
  proud:    { lidL: 0.2, lidR: 0.2, low: 0.3, pupil: 1.05, bL: [-6, -6], bR: [6, -6], mouth: 'big', blush: 0.6, sweat: 0 },
};

/**
 * Crea un personaje. opts: { x, y, scale, color, shirt, hair: 'bun'|'spiky'|null, name }
 * Devuelve un objeto con métodos que añaden animación al timeline del contexto.
 */
export function makeCharacter(ctx, parent, { x = 400, y = 760, scale = 1, color = C.primary, shirt = C.white, tie = C.accent, hair = 'bun', headset = false, seed = 3 } = {}) {
  const root = h('g', {}, parent);
  gsapSet(root, { x, y, scale });
  const body = h('g', {}, root);           // squash & stretch desde los pies
  const torso = h('g', {}, body);          // respiración
  // Sombra
  h('ellipse', { cx: 0, cy: 4, rx: 92, ry: 14, fill: C.ink, opacity: 0.12 }, root, null);
  root.insertBefore(root.lastChild, body);
  // Brazos (detrás del cuerpo)
  const armL = h('g', {}, torso), armR = h('g', {}, torso);
  for (const [arm, sx] of [[armL, -1], [armR, 1]]) {
    h('path', { d: `M0 0 L${sx * 8} 70`, stroke: color, 'stroke-width': 26, 'stroke-linecap': 'round', fill: 'none' }, arm);
    h('circle', { cx: sx * 8, cy: 74, r: 16, fill: color, stroke: C.ink, 'stroke-width': 0 }, arm);
    gsapSet(arm, { x: sx * 78, y: -118 });
  }
  // Cuerpo frijol
  h('path', { d: 'M-84 0 C-104 -110 -96 -262 0 -272 C96 -262 104 -110 84 0 Z', fill: color }, torso);
  // Camisa / torso inferior
  h('path', { d: 'M-88 -14 C-92 -60 -92 -88 -86 -104 Q0 -84 86 -104 C92 -88 92 -60 88 -14 Q0 6 -88 -14 Z', fill: shirt }, torso);
  h('path', { d: 'M0 -92 L-10 -70 L0 -30 L10 -70 Z', fill: tie }, torso);
  h('path', { d: 'M-22 -100 L0 -90 L22 -100', stroke: C.ink, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', opacity: 0.25 }, torso);
  // Pelo
  if (hair === 'bun') {
    h('circle', { cx: 0, cy: -282, r: 26, fill: C.ink }, torso);
    h('path', { d: 'M-70 -228 C-60 -280 60 -282 72 -226 C40 -250 -30 -252 -70 -228 Z', fill: C.ink }, torso);
  } else if (hair === 'spiky') {
    h('path', { d: 'M-66 -236 L-52 -282 L-26 -258 L-6 -296 L14 -260 L40 -290 L50 -252 L72 -260 L66 -230 C40 -252 -30 -254 -66 -236 Z', fill: C.ink }, torso);
  }
  if (headset) {
    h('path', { d: 'M-82 -190 C-80 -290 80 -290 82 -190', stroke: C.ink, 'stroke-width': 8, fill: 'none' }, torso);
    h('rect', { x: -96, y: -205, width: 22, height: 40, rx: 8, fill: C.ink }, torso);
    h('path', { d: 'M-86 -170 Q-80 -138 -36 -138', stroke: C.ink, 'stroke-width': 5, fill: 'none' }, torso);
    h('circle', { cx: -34, cy: -138, r: 7, fill: C.ink }, torso);
  }
  // Cara
  const face = h('g', {}, torso);
  const blush = [h('ellipse', { cx: -52, cy: -162, rx: 15, ry: 8, fill: C.accent }, face), h('ellipse', { cx: 52, cy: -162, rx: 15, ry: 8, fill: C.accent }, face)];
  const eyes = [], pupils = [], lids = [], lows = [];
  for (const ex of [-30, 30]) {
    const eye = h('g', { transform: `translate(${ex} -192)` }, face);
    const pupil = h('g', {}, eye);
    h('ellipse', { cx: 0, cy: 0, rx: 10, ry: 13, fill: C.ink }, pupil);
    h('circle', { cx: 3.5, cy: -5, r: 3.2, fill: C.white }, pupil);
    const lid = h('rect', { x: -22, y: -16, width: 44, height: 32, fill: color }, eye);
    const low = h('rect', { x: -22, y: -16, width: 44, height: 32, fill: color }, eye);
    eyes.push(eye); pupils.push(pupil); lids.push(lid); lows.push(low);
  }
  const brows = [-30, 30].map((bx) => h('rect', { x: bx - 15, y: -224, width: 30, height: 7, rx: 3.5, fill: C.ink }, face));
  const mouth = h('path', { d: mouthD('neutral'), fill: C.ink, transform: 'translate(0 -148)' }, face);
  const sweat = h('path', { d: 'M0 -14 C6 -4 10 2 10 6 A10 10 0 0 1 -10 6 C-10 2 -6 -4 0 -14 Z', fill: '#8FD3FF', stroke: C.white, 'stroke-width': 2 }, face);
  gsapSet(sweat, { x: 72, y: -222, autoAlpha: 0 });
  // Estado inicial de párpados
  lids.forEach((l) => gsapSet(l, { scaleY: 0.15, transformOrigin: '50% 0%' }));
  lows.forEach((l) => gsapSet(l, { scaleY: 0, transformOrigin: '50% 100%' }));
  blush.forEach((b) => gsapSet(b, { autoAlpha: 0 }));

  const tl = ctx.tl;
  const R = {
    root, body, torso, armL, armR, face, mouth, eyes, pupils,
    /** Cambia de expresión en d segundos. */
    expr(t, name, d = F(8)) {
      const e = EXPR[name];
      tl.to(lids[0], { scaleY: e.lidL, duration: d, ease: 'power2.out' }, t);
      tl.to(lids[1], { scaleY: e.lidR, duration: d, ease: 'power2.out' }, t);
      tl.to(lows, { scaleY: e.low, duration: d, ease: 'power2.out' }, t);
      tl.to(pupils, { scale: e.pupil, transformOrigin: '50% 50%', duration: d, ease: 'back.out(2)' }, t);
      tl.to(brows[0], { x: e.bL[0] * 0.3, y: e.bL[1], rotation: e.bL[0], transformOrigin: '50% 50%', duration: d, ease: 'power2.out' }, t);
      tl.to(brows[1], { x: e.bR[0] * 0.3, y: e.bR[1], rotation: e.bR[0], transformOrigin: '50% 50%', duration: d, ease: 'power2.out' }, t);
      tl.to(mouth, { attr: { d: mouthD(e.mouth) }, duration: d, ease: 'power2.out' }, t);
      tl.to(blush, { autoAlpha: e.blush, duration: d }, t);
      tl.to(sweat, { autoAlpha: e.sweat, y: e.sweat ? -210 : -222, duration: d * 2 }, t);
      return R;
    },
    /** Parpadeo (por defecto 6 frames). */
    blink(t, frames = 6) {
      const half = F(frames / 2);
      tl.to(lids, { scaleY: 1, duration: half, ease: 'power2.in' }, t);
      tl.to(lids, { scaleY: 0.15, duration: half, ease: 'power2.out' }, t + half);
      return R;
    },
    /** Parpadeos rápidos (miedo). */
    flutter(t, n = 3) { for (let i = 0; i < n; i++) R.blink(t + i * F(8), 4); return R; },
    wink(t) {
      tl.to(lids[1], { scaleY: 1, duration: F(4) }, t);
      tl.to(lids[1], { scaleY: 0.2, duration: F(6) }, t + F(14));
      return R;
    },
    /** Dirección de la mirada en px (−8 … 8). */
    look(t, dx, dy = 0, d = F(6)) { tl.to(pupils, { x: dx, y: dy, duration: d, ease: 'power2.out' }, t); return R; },
    /** Lectura: ojos de izquierda a derecha. */
    read(t, dur) {
      for (let tt = 0; tt < dur - 0.3; tt += 0.6) { R.look(t + tt, -2, 2, 0.4); R.look(t + tt + 0.45, 7, 2, F(5)); }
      return R;
    },
    /** Respiración idle + parpadeos automáticos entre t0 y t1. */
    idle(t0, t1) {
      if (!ctx.reduced) {
        const n = Math.max(1, Math.floor((t1 - t0) / 1.5));
        tl.fromTo(torso, { scaleY: 1 }, { scaleY: 1.02, scaleX: 0.995, transformOrigin: '50% 100%', duration: 1.5, repeat: n - 1, yoyo: true, ease: 'sine.inOut' }, t0);
      }
      const r = rng(seed + Math.floor(t0 * 10));
      for (let t = t0 + 0.8 + r() * 1.5; t < t1 - 0.3; t += 2 + r() * 2.5) R.blink(t);
      return R;
    },
    /** Salto con anticipación y squash al aterrizar. */
    hop(t, hgt = 12) {
      if (ctx.reduced) return R;
      tl.to(body, { scaleY: 0.9, scaleX: 1.08, transformOrigin: '50% 100%', duration: F(4), ease: 'power2.out' }, t);
      tl.to(body, { y: -hgt, scaleY: 1.08, scaleX: 0.95, duration: F(7), ease: 'power2.out' }, t + F(4));
      tl.to(body, { y: 0, scaleY: 1, scaleX: 1, duration: F(7), ease: 'power2.in' }, t + F(11));
      tl.to(body, { scaleY: 0.93, scaleX: 1.05, duration: F(3) }, t + F(18));
      tl.to(body, { scaleY: 1, scaleX: 1, duration: F(8), ease: 'back.out(3)' }, t + F(21));
      return R;
    },
    /** Inclinación del cuerpo (grados). */
    lean(t, deg, d = F(12)) { tl.to(body, { rotation: deg, transformOrigin: '50% 100%', duration: d, ease: 'power2.inOut' }, t); return R; },
    /** Postura erguida / determinación. */
    stand(t, s = 1.05) {
      tl.to(body, { scaleY: s, scaleX: 2 - s, transformOrigin: '50% 100%', duration: F(8), ease: 'back.out(2)' }, t);
      tl.to(body, { scaleY: 1, scaleX: 1, duration: F(16) }, t + 0.6);
      return R;
    },
    /** Asentimiento corto. */
    nod(t) { tl.to(face, { y: 8, duration: F(4) }, t); tl.to(face, { y: 0, duration: F(6), ease: 'back.out(3)' }, t + F(4)); return R; },
    /** Retroceso de miedo. */
    recoil(t, dist = 20) {
      tl.to(body, { x: -dist, rotation: -4, transformOrigin: '50% 100%', duration: F(8), ease: 'power2.out' }, t);
      tl.to(body, { x: 0, rotation: 0, duration: F(20), ease: 'power2.inOut' }, t + 0.5);
      return R;
    },
    /** Brazo: ángulo en grados (0 = abajo, −90 = al frente derecha para armR). */
    arm(t, side, deg, d = F(10), ease = 'back.out(1.6)') {
      const a = side === 'L' ? armL : armR;
      tl.to(a, { rotation: deg, transformOrigin: '50% 6%', duration: d, ease }, t);
      return R;
    },
    /** Saludo con la mano. */
    wave(t) {
      R.arm(t, 'L', 150, F(8));
      for (let i = 0; i < 3; i++) { R.arm(t + F(8) + i * F(10), 'L', 130, F(5), 'sine.inOut'); R.arm(t + F(13) + i * F(10), 'L', 160, F(5), 'sine.inOut'); }
      R.arm(t + F(40), 'L', 0, F(10));
      return R;
    },
    /** Tamborileo de dedos (3 golpes de 6 frames). */
    tap(t, n = 3) { for (let i = 0; i < n; i++) { R.arm(t + i * F(6), 'R', -70, F(3), 'power1.out'); R.arm(t + i * F(6) + F(3), 'R', -60, F(3), 'power1.in'); } return R; },
    move(t, nx, ny, d = 0.5, ease = 'power3.inOut') { tl.to(root, { x: nx, y: ny, duration: ctx.reduced ? 0.01 : d, ease }, t); return R; },
    show(t) { tl.set(root, { autoAlpha: 1 }, t); return R; },
    /** Boca que habla (sílabas ~9 por segundo) entre t0 y t1; termina en la boca «end». */
    talk(t0, t1, end = 'smile') {
      const seq = ['open', 'neutral', 'big', 'tense', 'o', 'open', 'smile', 'neutral'];
      const r = rng(seed + Math.floor(t0 * 10));
      let i = 0;
      for (let t = t0; t < t1 - 0.12; t += 0.09 + r() * 0.05) tl.to(mouth, { attr: { d: mouthD(seq[(i++ + Math.floor(r() * 3)) % seq.length]) }, duration: 0.05, ease: 'none' }, t);
      tl.to(mouth, { attr: { d: mouthD(end) }, duration: 0.08 }, t1);
      return R;
    },
    /** Globo de emoción sobre la cabeza. */
    emote(t, sym, hold = 1.1) { emoteFx(ctx, root, t, 96, -330, sym, { hold }); return R; },
    /** Temblor de miedo. */
    shiver(t, dur = 0.6) {
      if (ctx.reduced) return R;
      const n = Math.floor(dur / F(3));
      tl.to(torso, { keyframes: Array.from({ length: n }, (_, i) => ({ x: i % 2 ? -3 : 3, duration: F(3) })).concat([{ x: 0, duration: F(3) }]) }, t);
      return R;
    },
    /** Estiramiento de satisfacción (brazos arriba). */
    stretch(t) { R.arm(t, 'L', 160, F(12)).arm(t, 'R', -160, F(12)).arm(t + 0.8, 'L', 0).arm(t + 0.8, 'R', 0); R.stand(t, 1.07); return R; },
  };
  return R;
}

import { gsap } from 'gsap';
function gsapSet(el, v) { gsap.set(el, v); }
