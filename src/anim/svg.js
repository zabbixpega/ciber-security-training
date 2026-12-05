// Utilidades SVG mínimas.
export const NS = 'http://www.w3.org/2000/svg';

/** Crea un elemento SVG. h('rect', {x:0}, parent, [children]) */
export function h(tag, attrs = {}, parent = null, children = null) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null) continue;
    if (k === 'text') el.textContent = v;
    else el.setAttribute(k, v);
  }
  if (children) children.forEach((c) => c && el.appendChild(c));
  if (parent) parent.appendChild(el);
  return el;
}

export const g = (parent, attrs = {}) => h('g', attrs, parent);

/** Paleta de la animación (flat, 5 colores + neutros). */
export const C = {
  bg: '#EEF0FF', wall: '#E3E6FF', wall2: '#D6DAFF', floor: '#C9CEF5',
  ink: '#1B1F3B', ink2: '#4A4F75', white: '#FFFFFF',
  primary: '#5B6CFF', primaryDark: '#3E4CD6',
  accent: '#FF4D6D', accentDark: '#D93554',
  yellow: '#FFC94D', green: '#22C55E', teal: '#2EC4B6', purple: '#8B5CF6',
  skin: '#5B6CFF', desk: '#8C93D9', deskTop: '#A4AAEB', screen: '#F7F8FF',
};

export const FONT = "'Baloo 2', 'Nunito', 'Segoe UI', system-ui, sans-serif";

/** Texto SVG con estilo de la marca. */
export function text(parent, str, x, y, { size = 40, color = C.ink, weight = 800, anchor = 'middle', family = FONT, ...rest } = {}) {
  return h('text', {
    x, y, 'font-size': size, fill: color, 'font-weight': weight, 'text-anchor': anchor,
    'font-family': family, 'dominant-baseline': 'middle', text: str, ...rest,
  }, parent);
}

/** Generador pseudoaleatorio determinista (las animaciones se ven igual en cada reproducción). */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
