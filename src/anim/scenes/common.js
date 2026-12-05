// Montaje común de la oficina con Alex.
import { gsap } from 'gsap';
import { h, g, C, text } from '../svg.js';
import { office, desk, laptop, pill } from '../props.js';
import { makeCharacter } from '../rig.js';
import { pop, F } from '../vfx.js';

export function setupOffice(ctx, { alexX = 560, lapX = 960 } = {}) {
  const base = g(ctx.world);
  const bg = office(base);
  const people = g(base);
  const alex = makeCharacter(ctx, people, { x: alexX, y: 722, scale: 1.05, color: C.primary, hair: 'bun', seed: 7 });
  const deskG = desk(base);
  const lap = laptop(base, lapX, 648);
  const tint = h('rect', { x: -400, y: -200, width: 2400, height: 1300, fill: '#FF8A3D', opacity: 0 }, base);
  const layer = g(ctx.world); // tarjetas y UI por encima de la oficina
  alex.look(0, 7, 2, 0.01);
  return { base, bg, alex, deskG, lap, tint, layer, people };
}

/** Puntero de ratón. */
export function cursor(parent, x, y) {
  const c = g(parent);
  h('path', { d: 'M0 0 L0 44 L11 33 L20 52 L28 48 L19 30 L34 30 Z', fill: C.white, stroke: C.ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, c);
  gsap.set(c, { x, y });
  return c;
}

/** Fondo de color con círculos (para actos sin oficina). */
export function colorBg(parent, color = C.primary) {
  const b = g(parent);
  h('rect', { x: -400, y: -200, width: 2400, height: 1300, fill: color }, b);
  [[200, 160, 120], [1400, 720, 180], [1250, 140, 70], [380, 760, 90]].forEach(([x, y, r]) =>
    h('circle', { cx: x, cy: y, r, fill: C.white, opacity: 0.08 }, b));
  return b;
}

/** Pastilla de señal numerada (p. ej. «1 · PRISA»). */
export function signalTag(ctx, parent, t, x, y, label, color = C.accent) {
  const p = g(parent, { transform: `translate(${x} ${y})` });
  const w = label.length * 19 + 50;
  h('rect', { x: -w / 2, y: -28, width: w, height: 56, rx: 28, fill: color }, p);
  text(p, label, 0, 2, { size: 30, color: C.white });
  ctx.hide(p);
  pop(ctx, p, t, { dur: F(10) });
  return p;
}


/** Pez (víctima potencial que se acerca al anzuelo). */
export function fish(parent, x, y, { color = C.primary, s = 1, flip = false } = {}) {
  const f = g(parent, { transform: `translate(${x} ${y})` });
  const inner = g(f, { transform: `scale(${flip ? -s : s} ${s})` });
  h('path', { d: 'M-40 0 L-66 -22 L-60 0 L-66 22 Z', fill: color, stroke: C.ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, inner);
  h('path', { d: 'M-44 0 C-24 -30 26 -30 44 0 C26 30 -24 30 -44 0 Z', fill: color, stroke: C.ink, 'stroke-width': 4 }, inner);
  h('circle', { cx: 22, cy: -6, r: 7, fill: C.white }, inner);
  h('circle', { cx: 24, cy: -6, r: 3.5, fill: C.ink }, inner);
  h('path', { d: 'M-6 -14 Q4 0 -6 14', stroke: C.ink, 'stroke-width': 3, fill: 'none', opacity: 0.4 }, inner);
  return f;
}

/** Caja de regalo (cebo). */
export function giftBox(parent, x, y, { s = 1, color = C.accent, label = '' } = {}) {
  const b = g(parent, { transform: `translate(${x} ${y}) scale(${s})` });
  h('rect', { x: -50, y: -36, width: 100, height: 76, rx: 8, fill: color, stroke: C.ink, 'stroke-width': 5 }, b);
  h('rect', { x: -58, y: -56, width: 116, height: 26, rx: 6, fill: color, stroke: C.ink, 'stroke-width': 5 }, b);
  h('rect', { x: -9, y: -56, width: 18, height: 96, fill: C.yellow, stroke: C.ink, 'stroke-width': 4 }, b);
  h('path', { d: 'M0 -56 C-30 -90 -46 -62 0 -56 C46 -62 30 -90 0 -56 Z', fill: C.yellow, stroke: C.ink, 'stroke-width': 4 }, b);
  if (label) text(b, label, 0, 10, { size: 22, color: C.white, stroke: C.ink, 'stroke-width': 4, 'paint-order': 'stroke' });
  return b;
}

/** Lupa. Devuelve { root, lens } (origen en el centro de la lente). */
export function magnifier(parent, x, y, { s = 1 } = {}) {
  const m = g(parent, { transform: `translate(${x} ${y}) scale(${s})` });
  h('path', { d: 'M48 48 L112 112', stroke: C.ink, 'stroke-width': 22, 'stroke-linecap': 'round' }, m);
  h('path', { d: 'M52 52 L108 108', stroke: C.yellow, 'stroke-width': 12, 'stroke-linecap': 'round' }, m);
  const lens = h('circle', { r: 64, fill: '#BFE6FF', 'fill-opacity': 0.3, stroke: C.ink, 'stroke-width': 12 }, m);
  h('path', { d: 'M-34 -20 A40 40 0 0 1 -12 -40', stroke: C.white, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, m);
  return { root: m, lens };
}

/** Burbuja de videollamada con un personaje. */
export function callBubble(ctx, parent, x, y, { label = 'TI', color = C.teal } = {}) {
  const call = g(parent, { transform: `translate(${x} ${y})` });
  h('circle', { r: 118, fill: C.white, stroke: color, 'stroke-width': 10 }, call);
  const cp = `cb${Math.round(x)}${Math.round(y)}`;
  const clip = h('clipPath', { id: cp }, ctx.svg.querySelector('defs'));
  h('circle', { r: 108 }, clip);
  const inside = g(call, { 'clip-path': `url(#${cp})` });
  h('rect', { x: -120, y: -120, width: 240, height: 240, fill: '#DDF7F4' }, inside);
  const techG = g(inside, { transform: 'translate(0 150)' });
  const tech = makeCharacter(ctx, techG, { x: 0, y: 0, scale: 0.72, color, hair: 'spiky', headset: true, tie: C.yellow, seed: 11 });
  tech.expr(0, 'happy', 0.01);
  pill(call, 0, 130, label, { fill: color, size: 26 });
  return { root: call, tech };
}

/** Cúpula protectora (arco translúcido). */
export function dome(parent, cx, baseY, rx, ry, { color = C.green } = {}) {
  return h('path', { d: `M${cx - rx} ${baseY} A${rx} ${ry} 0 0 1 ${cx + rx} ${baseY}`, fill: color, 'fill-opacity': 0.14, stroke: color, 'stroke-width': 12, 'stroke-linecap': 'round' }, parent);
}
