// Catálogo de VFX con «juice» (PRD 5.4). Todos los tiempos en segundos; 1 frame = 1/60 s.
// Con movimiento reducido: sin shake, glitch, smear ni impact frames; los pops pasan a fundidos.
import { gsap } from 'gsap';
import { h, C, text, rng } from './svg.js';

export const F = (n) => n / 60; // frames → segundos

/** Oculta elementos desde el inicio del timeline. */
export function hidden(ctx, ...els) { ctx.hide(els.flat()); }

/** Aparición con pop (0 → 110 % → 100 %, ease-out-back). */
export function pop(ctx, el, t, { dur = F(12), from = 0, origin = '50% 50%', y = 0 } = {}) {
  if (ctx.reduced) {
    ctx.tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, t);
    return;
  }
  // Respeta la escala y la posición base del elemento (p. ej. transform="translate() scale()").
  const bs = gsap.getProperty(el, 'scaleX') || 1, by = gsap.getProperty(el, 'y') || 0;
  ctx.tl.fromTo(el, { autoAlpha: 0, scale: from * bs, y: by + y, transformOrigin: origin },
    { autoAlpha: 1, scale: bs, y: by, duration: dur, ease: 'back.out(2.4)' }, t);
}

export function out(ctx, el, t, dur = 0.15) {
  ctx.tl.to(el, { autoAlpha: 0, duration: dur, ease: 'power2.in' }, t);
}

/** Impact frame: forma sólida de acento que crece y se desvanece (≤ 25 % de pantalla). */
export function impact(ctx, t, x, y, { r = 70, color = C.accent } = {}) {
  if (ctx.reduced) return;
  const c = h('circle', { cx: x, cy: y, r, fill: color }, ctx.over);
  ctx.hide(c);
  ctx.tl.fromTo(c, { autoAlpha: 1, scale: 0.5, transformOrigin: '50% 50%' },
    { scale: 1.8, duration: F(2), ease: 'none' }, t);
  ctx.tl.to(c, { autoAlpha: 0, scale: 2.4, duration: F(4), ease: 'expo.out' }, t + F(2));
}

/** Onda de choque: contorno que se expande y desaparece. */
export function shock(ctx, t, x, y, { r = 60, color = C.primary, width = 8, scale = 4 } = {}) {
  const c = h('circle', { cx: x, cy: y, r, fill: 'none', stroke: color, 'stroke-width': width }, ctx.over);
  ctx.hide(c);
  if (ctx.reduced) {
    ctx.tl.fromTo(c, { autoAlpha: 0.6 }, { autoAlpha: 0, duration: 0.4 }, t);
    return;
  }
  ctx.tl.fromTo(c, { autoAlpha: 1, scale: 0.3, transformOrigin: '50% 50%' },
    { scale, autoAlpha: 0, duration: F(22), ease: 'expo.out' }, t);
}

/** Screen shake con caída rápida. */
export function shake(ctx, t, { amp = 4, frames = 5 } = {}) {
  if (ctx.reduced) return;
  const kf = [];
  for (let i = 0; i < frames; i++) {
    const k = amp * (1 - i / frames);
    kf.push({ x: (i % 2 ? -1 : 1) * k, y: (i % 3 - 1) * k * 0.6, duration: F(1) });
  }
  kf.push({ x: 0, y: 0, duration: F(1) });
  ctx.tl.to(ctx.shakeG, { keyframes: kf, ease: 'none' }, t);
}

/** Smear frame: estiramiento en la dirección del movimiento durante 2 frames. */
export function smear(ctx, el, t, { axis = 'x', amount = 1.45 } = {}) {
  if (ctx.reduced) return;
  const a = axis === 'x' ? { scaleX: amount, scaleY: 0.8 } : { scaleY: amount, scaleX: 0.8 };
  ctx.tl.to(el, { ...a, duration: F(2), ease: 'none', transformOrigin: '50% 50%' }, t);
  ctx.tl.to(el, { scaleX: 1, scaleY: 1, duration: F(4), ease: 'back.out(3)' }, t + F(2));
}

/** Stroke draw-on / trim-path con DrawSVG. */
export function draw(ctx, el, t, dur = F(18), ease = 'power2.out') {
  ctx.hide(el);
  ctx.tl.set(el, { autoAlpha: 1 }, t);
  ctx.tl.fromTo(el, { drawSVG: '0%' }, { drawSVG: '100%', duration: ctx.reduced ? 0.01 : dur, ease }, t);
}

/** Trim-path burst: contorno redondeado alrededor de una caja. */
export function burst(ctx, t, x, y, w, hgt, { color = C.accent, width = 7, pad = 12, dur = F(12), parent } = {}) {
  const r = h('rect', {
    x: x - pad, y: y - pad, width: w + pad * 2, height: hgt + pad * 2, rx: 18,
    fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round',
  }, parent || ctx.over);
  draw(ctx, r, t, dur);
  return r;
}

/** Tipografía cinética: escala 0 → 110 % → 100 % con rebote. */
export function kinetic(ctx, t, str, x, y, { size = 90, color = C.ink, stroke = C.white, hold = 1.2, rot = 0, parent } = {}) {
  const gEl = h('g', { transform: `translate(${x} ${y}) rotate(${rot})` }, parent || ctx.over);
  const inner = h('g', {}, gEl);
  text(inner, str, 0, 0, { size, color, stroke, 'stroke-width': size * 0.14, 'paint-order': 'stroke', 'stroke-linejoin': 'round', 'letter-spacing': 1 });
  ctx.hide(inner);
  if (ctx.reduced) ctx.tl.fromTo(inner, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, t);
  else ctx.tl.fromTo(inner, { autoAlpha: 1, scale: 0 }, { scale: 1, duration: F(12), ease: 'back.out(3)' }, t);
  if (hold) ctx.tl.to(inner, { autoAlpha: 0, scale: ctx.reduced ? 1 : 0.85, duration: 0.15 }, t + hold);
  return inner;
}

/** Glitch RGB + cortes horizontales (12–18 frames). */
export function glitch(ctx, t, { frames = 14 } = {}) {
  if (ctx.reduced) return;
  const d = F(frames);
  ctx.tl.set(ctx.shakeG, { attr: { filter: 'url(#glitch)' } }, t);
  ctx.tl.set(ctx.shakeG, { attr: { filter: 'none' } }, t + d);
  const r = rng(Math.floor(t * 1000));
  const offR = ctx.svg.querySelector('#glitchR'), offB = ctx.svg.querySelector('#glitchB');
  for (let i = 0; i < 4; i++) {
    ctx.tl.set(offR, { attr: { dx: (r() * 2 - 1) * 10 } }, t + i * d / 4);
    ctx.tl.set(offB, { attr: { dx: (r() * 2 - 1) * -10 } }, t + i * d / 4);
  }
  for (let i = 0; i < 5; i++) {
    const bar = h('rect', { x: 0, y: r() * 860, width: 1600, height: 8 + r() * 30, fill: i % 2 ? C.accent : C.primary, opacity: 0.55 }, ctx.over);
    ctx.hide(bar);
    ctx.tl.set(bar, { autoAlpha: 0.6, x: (r() * 2 - 1) * 60 }, t + r() * d * 0.6);
    ctx.tl.set(bar, { autoAlpha: 0 }, t + d * (0.6 + r() * 0.4));
  }
}

/** Confetti con gravedad. */
export function confetti(ctx, t, { n = 46, x0 = 800, spread = 900 } = {}) {
  const r = rng(77 + Math.floor(t * 10));
  const cols = [C.primary, C.accent, C.yellow, C.green, C.teal, C.purple];
  for (let i = 0; i < n; i++) {
    const p = h('rect', { x: -7, y: -4, width: 14, height: 8, rx: 2, fill: cols[i % cols.length] }, ctx.over);
    ctx.hide(p);
    const sx = x0 + (r() - 0.5) * 200, ex = x0 + (r() - 0.5) * spread * 1.6;
    if (ctx.reduced) {
      ctx.tl.fromTo(p, { autoAlpha: 0, x: ex, y: 100 + r() * 600 }, { autoAlpha: 1, duration: 0.3 }, t);
      continue;
    }
    const dur = 1.4 + r() * 0.9;
    ctx.tl.fromTo(p, { autoAlpha: 1, x: sx, y: 920, rotation: 0 },
      { keyframes: [
        { x: (sx + ex) / 2, y: 80 + r() * 260, rotation: 200 * (r() - 0.5), duration: dur * 0.38, ease: 'power2.out' },
        { x: ex, y: 960, rotation: 720 * (r() - 0.5), duration: dur * 0.62, ease: 'power1.in' },
      ] }, t + r() * 0.15);
  }
}

/** Destellos (sparkles) que salen desde un punto. */
export function sparkles(ctx, t, x, y, { n = 14, color = C.yellow, radius = 150 } = {}) {
  const r = rng(13 + Math.floor(x + y + t * 100));
  for (let i = 0; i < n; i++) {
    const s = h('path', { d: 'M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z', fill: i % 3 ? color : C.white }, ctx.over);
    ctx.hide(s);
    const a = (i / n) * Math.PI * 2 + r() * 0.4, d = radius * (0.5 + r() * 0.6);
    ctx.tl.fromTo(s, { autoAlpha: 1, x, y, scale: 0.2, rotation: 0 },
      { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, scale: 0.6 + r() * 0.8, rotation: 180, duration: F(30), ease: 'expo.out' }, t);
    ctx.tl.to(s, { autoAlpha: 0, duration: F(14) }, t + F(26));
  }
}

/** Cámara: centra el punto (x, y) con zoom s. */
export function camera(ctx, t, x, y, s, { dur = F(18), ease = 'power3.inOut' } = {}) {
  // Se interpola el atributo transform como cadena numérica (evita la compensación de svgOrigin de GSAP).
  if (!ctx.cam.getAttribute('transform')) ctx.cam.setAttribute('transform', 'matrix(1,0,0,1,0,0)');
  const m = `matrix(${s},0,0,${s},${800 - s * x},${450 - s * y})`;
  ctx.tl.to(ctx.cam, { attr: { transform: m }, duration: ctx.reduced ? 0.01 : dur, ease }, t);
}

/** Barrido diagonal de transición; el cambio de escena debe ocurrir en t + dur/2. */
export function wipe(ctx, t, { dur = 0.45, color = C.primary } = {}) {
  const r = h('rect', { x: -400, y: -100, width: 2400, height: 1100, fill: color }, ctx.over);
  ctx.hide(r);
  if (ctx.reduced) {
    ctx.tl.fromTo(r, { autoAlpha: 0 }, { autoAlpha: 1, duration: dur / 2 }, t);
    ctx.tl.to(r, { autoAlpha: 0, duration: dur / 2 }, t + dur / 2);
    return;
  }
  ctx.tl.fromTo(r, { autoAlpha: 1, x: -2600, skewX: -18 }, { x: 0, duration: dur / 2, ease: 'power3.in' }, t);
  ctx.tl.to(r, { x: 2600, duration: dur / 2, ease: 'power3.out' }, t + dur / 2);
  ctx.tl.set(r, { autoAlpha: 0 }, t + dur);
}

/** Congelado de imagen: desatura el mundo y añade líneas de velocidad. */
export function freeze(ctx, t, dur) {
  ctx.tl.set(ctx.world, { attr: { filter: 'url(#desat)' } }, t);
  ctx.tl.set(ctx.world, { attr: { filter: 'none' } }, t + dur);
  const frame = h('rect', { x: 20, y: 20, width: 1560, height: 860, rx: 26, fill: 'none', stroke: C.ink, 'stroke-width': 10, 'stroke-dasharray': '30 18' }, ctx.over);
  ctx.hide(frame);
  ctx.tl.set(frame, { autoAlpha: 0.7 }, t);
  ctx.tl.set(frame, { autoAlpha: 0 }, t + dur);
}

/** Desvanece una escena completa (grupo de acto). */
export function scene(ctx, el, t0, t1) {
  ctx.hide(el);
  ctx.tl.set(el, { autoAlpha: 1 }, t0);
  if (t1 != null) ctx.tl.set(el, { autoAlpha: 0 }, t1);
}

/** Latido de escala en el beat (botones urgentes). */
export function pulse(ctx, el, t0, t1, { beat = 0.5, amount = 1.08 } = {}) {
  if (ctx.reduced) return;
  for (let t = t0; t < t1 - 0.05; t += beat) {
    ctx.tl.to(el, { scale: amount, transformOrigin: '50% 50%', duration: F(5), ease: 'power2.out' }, t);
    ctx.tl.to(el, { scale: 1, duration: F(12), ease: 'power2.inOut' }, t + F(5));
  }
}

// ---------- Efectos adicionales (v2) ----------
let uid = 0;
const nid = (p) => `${p}${++uid}`;

/** Viñeta de color que late con el beat (tensión / peligro). */
export function vignette(ctx, t0, t1, { color = C.accent, max = 0.5, beat = 0.5 } = {}) {
  const id = nid('vig');
  const gr = h('radialGradient', { id, cx: '50%', cy: '50%', r: '72%' }, ctx.svg.querySelector('defs'));
  h('stop', { offset: '52%', 'stop-color': color, 'stop-opacity': 0 }, gr);
  h('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': 1 }, gr);
  const r = h('rect', { x: 0, y: 0, width: 1600, height: 900, fill: `url(#${id})` }, ctx.over);
  ctx.hide(r);
  ctx.tl.to(r, { autoAlpha: max * 0.6, duration: 0.25 }, t0);
  if (!ctx.reduced) {
    for (let t = t0 + 0.25; t < t1 - beat; t += beat) {
      ctx.tl.to(r, { autoAlpha: max, duration: beat * 0.3, ease: 'power2.out' }, t);
      ctx.tl.to(r, { autoAlpha: max * 0.45, duration: beat * 0.7, ease: 'sine.inOut' }, t + beat * 0.3);
    }
  }
  ctx.tl.to(r, { autoAlpha: 0, duration: 0.3 }, t1);
  return r;
}

/** Líneas de velocidad radiales (sorpresa, whip). */
export function speedLines(ctx, t, { x = 800, y = 450, n = 28, color = C.white, dur = 0.4 } = {}) {
  if (ctx.reduced) return;
  const gEl = h('g', {}, ctx.over);
  const r = rng(Math.floor(t * 100) + 5);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * 0.12;
    const r0 = 330 + r() * 140, r1 = r0 + 260 + r() * 320;
    h('path', { d: `M${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0} L${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1}`, stroke: color, 'stroke-width': 4 + r() * 9, 'stroke-linecap': 'round', opacity: 0.85 }, gEl);
  }
  ctx.hide(gEl);
  ctx.tl.fromTo(gEl, { autoAlpha: 1, scale: 1.25, svgOrigin: `${x} ${y}` }, { scale: 0.92, autoAlpha: 0, duration: dur, ease: 'power2.in' }, t);
}

/** Globo de emoción (♥, ?, !, 💡…) sobre un punto. Devuelve el grupo. */
export function emote(ctx, parent, t, x, y, sym, { hold = 1.1, size = 52, fill = C.white } = {}) {
  const e = h('g', { transform: `translate(${x} ${y})` }, parent);
  const inner = h('g', {}, e);
  h('path', { d: 'M-40 -44 h80 a22 22 0 0 1 22 22 v36 a22 22 0 0 1 -22 22 h-26 l-24 22 l-2 -22 h-28 a22 22 0 0 1 -22 -22 v-36 a22 22 0 0 1 22 -22 z', fill, stroke: C.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, inner);
  text(inner, sym, 0, -4, { size, color: C.ink });
  ctx.hide(inner);
  pop(ctx, inner, t, { origin: '30% 100%' });
  if (!ctx.reduced && hold > 0.6) ctx.tl.to(inner, { y: -7, duration: 0.28, yoyo: true, repeat: Math.max(1, Math.floor(hold / 0.28) - 2), ease: 'sine.inOut' }, t + F(12));
  if (hold) ctx.tl.to(inner, { autoAlpha: 0, scale: 0.6, duration: 0.15, transformOrigin: '30% 100%' }, t + hold);
  return inner;
}

/** Símbolos que flotan hacia arriba (corazones, monedas, notas). */
export function floaters(ctx, t, x, y, sym, { n = 6, spread = 160, rise = 220, size = 40, color = C.accent, dur = 1.4, parent } = {}) {
  const r = rng(Math.floor(t * 77 + x));
  for (let i = 0; i < n; i++) {
    const s = text(parent || ctx.over, sym, x + (r() - 0.5) * spread, y, { size: size * (0.7 + r() * 0.6), color });
    ctx.hide(s);
    const tt = t + i * 0.09;
    if (ctx.reduced) {
      ctx.tl.fromTo(s, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, tt);
      ctx.tl.to(s, { autoAlpha: 0, duration: 0.2 }, tt + dur * 0.8);
      continue;
    }
    ctx.tl.fromTo(s, { autoAlpha: 1, y: 0, x: 0, scale: 0.3, transformOrigin: '50% 50%' },
      { y: -rise * (0.7 + r() * 0.6), x: (r() - 0.5) * 70, scale: 1, rotation: (r() - 0.5) * 40, duration: dur, ease: 'power1.out' }, tt);
    ctx.tl.to(s, { autoAlpha: 0, duration: 0.3 }, tt + dur - 0.3);
  }
}

/** Lluvia de símbolos (monedas, archivos…). */
export function rain(ctx, t, sym, { n = 14, x0 = 300, x1 = 1300, size = 50, dur = 1.4 } = {}) {
  const r = rng(Math.floor(t * 31) + 9);
  for (let i = 0; i < n; i++) {
    const sz = size * (0.7 + r() * 0.6), px = x0 + r() * (x1 - x0);
    const s = typeof sym === 'function' ? sym(ctx.over, px, -60, sz) : text(ctx.over, sym, px, -60, { size: sz });
    ctx.hide(s);
    const tt = t + r() * 0.5;
    if (ctx.reduced) { ctx.tl.fromTo(s, { autoAlpha: 0, y: 200 + r() * 500 }, { autoAlpha: 1, duration: 0.2 }, tt); ctx.tl.to(s, { autoAlpha: 0, duration: 0.2 }, tt + dur); continue; }
    ctx.tl.fromTo(s, { autoAlpha: 1, y: 0, rotation: 0, transformOrigin: '50% 50%' }, { y: 1050, rotation: (r() - 0.5) * 720, duration: dur * (0.8 + r() * 0.4), ease: 'power1.in' }, tt);
  }
}

/** Onda de clic. */
export function ripple(ctx, t, x, y, { color = C.white, parent } = {}) {
  const c = h('circle', { cx: x, cy: y, r: 12, fill: 'none', stroke: color, 'stroke-width': 6 }, parent || ctx.over);
  ctx.hide(c);
  ctx.tl.fromTo(c, { autoAlpha: 1, scale: 0.4, transformOrigin: '50% 50%' }, { scale: 5, autoAlpha: 0, duration: F(24), ease: 'expo.out' }, t);
}

/** Brillo especular que recorre un rectángulo (botón). Coordenadas locales del padre. */
export function shine(ctx, parent, t, x, y, w, hh, { rx = 30, dur = 0.5 } = {}) {
  const id = nid('clip');
  const cp = h('clipPath', { id }, ctx.svg.querySelector('defs'));
  h('rect', { x, y, width: w, height: hh, rx }, cp);
  const gEl = h('g', { 'clip-path': `url(#${id})` }, parent);
  const bar = h('path', { d: `M${x - 70} ${y + hh + 10} L${x - 20} ${y - 10} L${x + 20} ${y - 10} L${x - 30} ${y + hh + 10} Z`, fill: C.white, opacity: 0.6 }, gEl);
  ctx.hide(bar);
  if (ctx.reduced) return;
  ctx.tl.fromTo(bar, { autoAlpha: 1, x: 0 }, { x: w + 110, duration: dur, ease: 'power2.inOut' }, t);
  ctx.tl.set(bar, { autoAlpha: 0 }, t + dur);
}

/** Rayos de sol que giran detrás de un momento heroico. */
export function rays(ctx, parent, t, x, y, { color = C.yellow, n = 14, r = 300, hold = 1.6, opacity = 0.45 } = {}) {
  const gEl = h('g', { transform: `translate(${x} ${y})` }, parent);
  const inner = h('g', {}, gEl);
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = a0 + Math.PI / n;
    h('path', { d: `M0 0 L${Math.cos(a0) * r} ${Math.sin(a0) * r} L${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`, fill: color }, inner);
  }
  ctx.hide(inner);
  ctx.tl.fromTo(inner, { autoAlpha: 0, scale: 0.3, transformOrigin: '50% 50%' }, { autoAlpha: opacity, scale: 1, duration: F(16), ease: 'back.out(1.6)' }, t);
  if (!ctx.reduced) ctx.tl.to(inner, { rotation: 40, duration: hold, ease: 'none' }, t);
  if (hold) ctx.tl.to(inner, { autoAlpha: 0, duration: 0.25 }, t + hold);
  return inner;
}

/** Partículas de ambiente que flotan despacio (polvo de luz). */
export function motes(ctx, parent, t0, t1, { n = 16, color = C.white, opacity = 0.55, seed = 3 } = {}) {
  const r = rng(seed);
  const gEl = h('g', {}, parent);
  for (let i = 0; i < n; i++) {
    const m = h('circle', { cx: 80 + r() * 1440, cy: 80 + r() * 520, r: 3 + r() * 6, fill: color, opacity: opacity * (0.4 + r() * 0.6) }, gEl);
    if (ctx.reduced) continue;
    const d = 2.4 + r() * 2.2;
    ctx.tl.fromTo(m, { y: 0, x: 0 }, { y: -30 - r() * 50, x: (r() - 0.5) * 50, duration: d, repeat: Math.max(1, Math.ceil((t1 - t0) / d)), yoyo: true, ease: 'sine.inOut' }, t0 + r());
  }
  return gEl;
}

/** Texto que se escribe solo (máquina de escribir). */
export function typeText(ctx, el, str, t, { cps = 28, prefix = '' } = {}) {
  const chars = [...str];
  chars.forEach((_, i) => ctx.tl.set(el, { textContent: prefix + chars.slice(0, i + 1).join('') }, t + i / cps));
  return t + chars.length / cps;
}

/** Vapor / humo que sube en bucle. */
export function steam(ctx, parent, t0, t1, x, y, { color = C.white, n = 3, opacity = 0.7 } = {}) {
  for (let i = 0; i < n; i++) {
    const p = h('path', { d: `M${x + i * 16 - 16} ${y} q8 -14 0 -28 q-8 -14 0 -28`, stroke: color, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', opacity }, parent);
    ctx.hide(p);
    if (ctx.reduced) { ctx.tl.set(p, { autoAlpha: opacity }, t0); ctx.tl.set(p, { autoAlpha: 0 }, t1); continue; }
    const reps = Math.max(1, Math.floor((t1 - t0) / 1.2) - 1);
    ctx.tl.fromTo(p, { autoAlpha: opacity, y: 0, scaleY: 0.7 }, { autoAlpha: 0, y: -40, scaleY: 1.1, duration: 1.2, repeat: reps, ease: 'sine.out' }, t0 + i * 0.35);
  }
}

/** Moneda dibujada (no depende de emojis del sistema). */
export function coin(parent, x, y, size = 50) {
  const c = h('g', { transform: `translate(${x} ${y})` }, parent);
  const inner = h('g', {}, c);
  h('circle', { r: size / 2, fill: C.yellow, stroke: C.ink, 'stroke-width': size * 0.09 }, inner);
  h('circle', { r: size / 2 - size * 0.14, fill: 'none', stroke: '#E0A92E', 'stroke-width': size * 0.06 }, inner);
  text(inner, '$', 0, 2, { size: size * 0.55, color: '#B7791F' });
  return c;
}
