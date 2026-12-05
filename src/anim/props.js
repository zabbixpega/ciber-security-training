// Objetos (props) flat reutilizables. Coordenadas en el lienzo de 1600×900.
// Zona segura para móvil vertical: x 280–1360.
import { h, g, C, text, FONT } from './svg.js';

export const SHAPES = {
  envelope: 'M-100 -66 L0 6 L100 -66 L100 66 L-100 66 Z',
  hook: 'M-14 -118 L12 -118 L12 36 C12 96 -74 100 -84 40 L-96 -6 L-62 14 L-56 36 C-50 62 -14 62 -14 36 Z',
  shield: 'M0 -112 L96 -76 C96 22 60 82 0 112 C-60 82 -96 22 -96 -76 Z',
  note: 'M-120 -86 L120 -86 L120 86 L-120 86 Z',
  lockBody: 'M-50 -10 L50 -10 L50 70 L-50 70 Z',
  check: 'M-40 0 L-12 28 L44 -32',
  cross: 'M-34 -34 L34 34 M34 -34 L-34 34',
  star: 'M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z',
};

/** Fondo de oficina. tint: capa de color para cambiar la hora del día. */
export function office(parent) {
  const bg = g(parent);
  h('rect', { x: -400, y: -200, width: 2400, height: 1300, fill: C.wall }, bg);
  h('rect', { x: -400, y: 560, width: 2400, height: 600, fill: C.wall2 }, bg);
  // Ventana
  const win = g(bg, { transform: 'translate(1130 120)' });
  h('rect', { x: 0, y: 0, width: 300, height: 230, rx: 14, fill: '#BFE6FF' }, win);
  h('circle', { cx: 230, cy: 70, r: 34, fill: C.yellow }, win);
  h('path', { d: 'M30 160 q20 -30 50 -10 q20 -24 46 0 q26 -4 26 20 Z', fill: C.white }, win);
  h('rect', { x: 0, y: 0, width: 300, height: 230, rx: 14, fill: 'none', stroke: C.white, 'stroke-width': 14 }, win);
  h('path', { d: 'M150 0 V230 M0 115 H300', stroke: C.white, 'stroke-width': 10 }, win);
  // Repisa con planta y libros
  const sh = g(bg, { transform: 'translate(180 210)' });
  h('rect', { x: 0, y: 100, width: 260, height: 14, rx: 7, fill: C.desk }, sh);
  [[20, 40, C.accent], [48, 52, C.primary], [80, 36, C.yellow], [104, 46, C.teal]].forEach(([x, hh, c]) => h('rect', { x, y: 100 - hh, width: 24, height: hh, rx: 4, fill: c }, sh));
  h('path', { d: 'M190 100 L184 64 L232 64 L226 100 Z', fill: C.accent }, sh);
  h('path', { d: 'M208 64 C190 40 176 20 186 0 C200 18 206 40 208 64 C212 34 224 14 244 6 C240 34 226 52 208 64 Z', fill: C.green }, sh);
  // Reloj de pared
  const ck = g(bg, { transform: 'translate(110 130)' });
  h('circle', { r: 46, fill: C.white, stroke: C.ink, 'stroke-width': 8 }, ck);
  h('path', { d: 'M0 0 V-28 M0 0 L20 10', stroke: C.ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, ck);
  return bg;
}

/** Escritorio en primer plano (tapa la parte inferior del personaje). */
export function desk(parent) {
  const d = g(parent);
  h('rect', { x: -400, y: 640, width: 2400, height: 30, rx: 8, fill: C.deskTop }, d);
  h('rect', { x: -400, y: 668, width: 2400, height: 400, fill: C.desk }, d);
  h('rect', { x: -400, y: 668, width: 2400, height: 10, fill: C.ink, opacity: 0.08 }, d);
  // Detalles: taza, papeles y lápiz
  const mug = g(d, { transform: 'translate(1380 600)', class: 'desk-mug' });
  h('path', { d: 'M36 12 a18 18 0 0 1 0 30', stroke: C.accent, 'stroke-width': 9, fill: 'none' }, mug);
  h('rect', { x: -30, y: 0, width: 66, height: 46, rx: 10, fill: C.accent }, mug);
  h('path', { d: 'M-10 -10 q8 -12 0 -24 M10 -10 q8 -12 0 -24', stroke: C.white, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', opacity: 0.7 }, mug);
  const paper = g(d, { transform: 'translate(150 618) rotate(-4)' });
  h('rect', { x: 0, y: 0, width: 150, height: 26, rx: 4, fill: C.white }, paper);
  h('rect', { x: 8, y: -12, width: 150, height: 26, rx: 4, fill: '#F4F5FF' }, paper);
  h('rect', { x: 120, y: 36, width: 110, height: 12, rx: 6, fill: C.yellow, transform: 'rotate(8)' }, paper);
  return d;
}

/** Laptop vista de frente. Devuelve { root, screen } (screen: 380×236, origen arriba-izquierda). */
export function laptop(parent, cx = 920, baseY = 648) {
  const root = g(parent, { transform: `translate(${cx} ${baseY})` });
  h('path', { d: 'M-230 0 L230 0 L250 18 L-250 18 Z', fill: '#B8BDEB' }, root);
  h('rect', { x: -212, y: -270, width: 424, height: 274, rx: 18, fill: C.ink }, root);
  const screen = g(root, { transform: 'translate(-190 -250)' });
  h('rect', { x: 0, y: 0, width: 380, height: 236, rx: 8, fill: C.screen }, screen);
  h('rect', { x: 0, y: 0, width: 380, height: 26, rx: 8, fill: C.wall2 }, screen);
  [14, 32, 50].forEach((x, i) => h('circle', { cx: x, cy: 13, r: 5, fill: [C.accent, C.yellow, C.green][i] }, screen));
  return { root, screen };
}

/** Teléfono inteligente. */
export function phone(parent, x, y, s = 1) {
  const p = g(parent, { transform: `translate(${x} ${y}) scale(${s})` });
  h('rect', { x: -48, y: -90, width: 96, height: 180, rx: 18, fill: C.ink }, p);
  h('rect', { x: -40, y: -78, width: 80, height: 150, rx: 8, fill: C.screen }, p);
  h('rect', { x: -14, y: -86, width: 28, height: 5, rx: 2.5, fill: '#3A3F6B' }, p);
  return p;
}

/** Tarjeta flotante con sombra. Devuelve el grupo; contenido en coordenadas locales (0,0 = arriba-izquierda). */
export function card(parent, x, y, w, hh, { fill = C.white, radius = 22, shadow = true } = {}) {
  const c = g(parent, { transform: `translate(${x} ${y})` });
  if (shadow) h('rect', { x: 8, y: 12, width: w, height: hh, rx: radius, fill: C.ink, opacity: 0.16 }, c);
  h('rect', { x: 0, y: 0, width: w, height: hh, rx: radius, fill }, c);
  return c;
}

/** Botón redondeado con texto. */
export function button(parent, x, y, w, hh, label, { fill = C.accent, color = C.white, size = 30 } = {}) {
  const b = g(parent, { transform: `translate(${x} ${y})` });
  h('rect', { x: -w / 2, y: -hh / 2 + 6, width: w, height: hh, rx: hh / 2, fill: C.ink, opacity: 0.2 }, b);
  h('rect', { x: -w / 2, y: -hh / 2, width: w, height: hh, rx: hh / 2, fill }, b);
  text(b, label, 0, 2, { size, color });
  return b;
}

/** Notificación tipo push. */
export function notification(parent, x, y, title, body, { icon = '🎁', w = 620 } = {}) {
  const n = g(parent, { transform: `translate(${x} ${y})` });
  const c = card(n, -w / 2, -70, w, 140, { radius: 30 });
  h('rect', { x: 26, y: 26, width: 88, height: 88, rx: 22, fill: C.yellow }, c);
  text(c, icon, 70, 74, { size: 50 });
  text(c, title, 140, 50, { size: 34, anchor: 'start' });
  text(c, body, 140, 98, { size: 28, weight: 600, color: C.ink2, anchor: 'start' });
  return n;
}

/** Ícono de archivo con etiqueta. */
export function fileIcon(parent, x, y, label, { color = C.primary, s = 1 } = {}) {
  const f = g(parent, { transform: `translate(${x} ${y}) scale(${s})` });
  const inner = g(f);
  h('path', { d: 'M-40 -52 L18 -52 L40 -30 L40 52 L-40 52 Z', fill: C.white, stroke: C.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, inner);
  h('path', { d: 'M18 -52 L18 -30 L40 -30', fill: 'none', stroke: C.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, inner);
  h('rect', { x: -26, y: -20, width: 52, height: 30, rx: 5, fill: color }, inner);
  [22, 34].forEach((yy) => h('rect', { x: -26, y: yy, width: 44, height: 6, rx: 3, fill: C.wall2 }, inner));
  const lbl = text(f, label, 0, 80, { size: 22, weight: 700, color: C.ink });
  return { root: f, inner, label: lbl };
}

/** Candado. */
export function lock(parent, x, y, { s = 1, color = C.accent, open = false } = {}) {
  const l = g(parent, { transform: `translate(${x} ${y}) scale(${s})` });
  const shackle = h('path', { d: 'M-30 -10 L-30 -38 A30 30 0 0 1 30 -38 L30 -10', fill: 'none', stroke: C.ink, 'stroke-width': 12, 'stroke-linecap': 'round' }, l);
  h('rect', { x: -46, y: -14, width: 92, height: 76, rx: 14, fill: color, stroke: C.ink, 'stroke-width': 6 }, l);
  h('circle', { cx: 0, cy: 18, r: 9, fill: C.ink }, l);
  h('rect', { x: -4, y: 20, width: 8, height: 20, rx: 4, fill: C.ink }, l);
  if (open) shackle.setAttribute('transform', 'translate(0 -22) rotate(-25 30 -10)');
  return { root: l, shackle };
}

/** Bichito de malware. */
export function bug(parent, x, y, { s = 1, color = C.accent, variant = null } = {}) {
  const b = g(parent, { transform: `translate(${x} ${y}) scale(${s})` });
  const body = g(b);
  [-1, 1].forEach((sx) => {
    [-18, 0, 18].forEach((ly) => h('path', { d: `M${sx * 30} ${ly} L${sx * 52} ${ly - 10}`, stroke: C.ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, body));
  });
  h('path', { d: 'M-12 -40 L-22 -62 M12 -40 L22 -62', stroke: C.ink, 'stroke-width': 6, 'stroke-linecap': 'round' }, body);
  h('circle', { cx: -22, cy: -64, r: 6, fill: C.ink }, body);
  h('circle', { cx: 22, cy: -64, r: 6, fill: C.ink }, body);
  h('ellipse', { cx: 0, cy: 0, rx: 36, ry: 44, fill: color, stroke: C.ink, 'stroke-width': 6 }, body);
  h('path', { d: 'M-36 -2 Q0 12 36 -2', stroke: C.ink, 'stroke-width': 5, fill: 'none' }, body);
  // Ojos traviesos
  h('ellipse', { cx: -13, cy: -18, rx: 9, ry: 11, fill: C.white }, body);
  h('ellipse', { cx: 13, cy: -18, rx: 9, ry: 11, fill: C.white }, body);
  h('circle', { cx: -10, cy: -16, r: 5, fill: C.ink }, body);
  h('circle', { cx: 16, cy: -16, r: 5, fill: C.ink }, body);
  h('path', { d: 'M-24 -32 L-4 -26 M24 -32 L4 -26', stroke: C.ink, 'stroke-width': 5, 'stroke-linecap': 'round' }, body);
  h('path', { d: 'M-10 18 Q0 26 10 18', stroke: C.ink, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, body);
  if (variant === 'spy') {
    h('rect', { x: -30, y: -30, width: 26, height: 18, rx: 6, fill: C.ink }, body);
    h('rect', { x: 4, y: -30, width: 26, height: 18, rx: 6, fill: C.ink }, body);
    h('path', { d: 'M-4 -22 H4', stroke: C.ink, 'stroke-width': 4 }, body);
  } else if (variant === 'trojan') {
    h('path', { d: 'M-40 -40 L-20 -70 L0 -50 L20 -70 L40 -40', fill: C.yellow, stroke: C.ink, 'stroke-width': 5 }, body);
  } else if (variant === 'virus') {
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; h('circle', { cx: Math.cos(a) * 46, cy: Math.sin(a) * 52, r: 7, fill: color, stroke: C.ink, 'stroke-width': 4 }, body); }
  }
  return { root: b, body };
}

/** Ícono de wifi. */
export function wifi(parent, x, y, { s = 1, color = C.primary } = {}) {
  const w = g(parent, { transform: `translate(${x} ${y}) scale(${s})` });
  [60, 40, 20].forEach((r) => h('path', { d: `M${-r} ${-r * 0.2} A${r} ${r} 0 0 1 ${r} ${-r * 0.2}`, fill: 'none', stroke: color, 'stroke-width': 12, 'stroke-linecap': 'round', transform: `translate(0 ${30 - r * 0.6})` }, w));
  h('circle', { cx: 0, cy: 32, r: 9, fill: color }, w);
  return w;
}

/** Disco duro / nube para respaldos. */
export function drive(parent, x, y, { s = 1, color = C.teal, label = '' } = {}) {
  const d = g(parent, { transform: `translate(${x} ${y}) scale(${s})` });
  h('rect', { x: -60, y: -40, width: 120, height: 80, rx: 16, fill: color, stroke: C.ink, 'stroke-width': 6 }, d);
  h('circle', { cx: 36, cy: 18, r: 7, fill: C.white }, d);
  h('rect', { x: -40, y: -20, width: 56, height: 8, rx: 4, fill: C.white, opacity: 0.6 }, d);
  if (label) text(d, label, 0, 70, { size: 24, weight: 700 });
  return d;
}
export function cloud(parent, x, y, { s = 1, color = C.primary, label = '' } = {}) {
  const c = g(parent, { transform: `translate(${x} ${y}) scale(${s})` });
  h('path', { d: 'M-60 30 C-90 30 -90 -12 -58 -14 C-56 -50 -6 -60 6 -30 C20 -52 60 -44 58 -10 C88 -8 90 30 60 30 Z', fill: color, stroke: C.ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, c);
  if (label) text(c, label, 0, 70, { size: 24, weight: 700 });
  return c;
}

/** Trazo de check (para DrawSVG). */
export function checkMark(parent, x, y, { s = 1, color = C.green, width = 14 } = {}) {
  const gEl = g(parent, { transform: `translate(${x} ${y}) scale(${s})` });
  const p = h('path', { d: SHAPES.check, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gEl);
  return { root: gEl, path: p };
}

/** Línea de tachado (para DrawSVG). */
export function strike(parent, x1, y1, x2, y2, { color = C.accent, width = 10 } = {}) {
  return h('path', { d: `M${x1} ${y1} L${x2} ${y2}`, stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', fill: 'none' }, parent);
}

/** Etiqueta tipo «pill». */
export function pill(parent, x, y, label, { fill = C.ink, color = C.white, size = 28, padX = 22 } = {}) {
  const p = g(parent, { transform: `translate(${x} ${y})` });
  const w = label.length * size * 0.56 + padX * 2;
  h('rect', { x: -w / 2, y: -size * 0.85, width: w, height: size * 1.7, rx: size * 0.85, fill }, p);
  text(p, label, 0, 2, { size, color });
  return p;
}

export { FONT };
