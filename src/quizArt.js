// Mini animaciones del cuestionario: una escena por pregunta, con reacción distinta si aciertas o fallas.
// Reutiliza el rig de Alex y el catálogo de VFX de las animaciones (mismo estilo visual).
import { gsap } from 'gsap';
import { h, g, C, text } from './anim/svg.js';
import { makeCharacter } from './anim/rig.js';
import { pop, out, shock, sparkles, draw, ripple, emote, floaters, confetti, F } from './anim/vfx.js';
import { phone, laptop, bug, lock, fileIcon, wifi, strike, pill, checkMark, button, SHAPES } from './anim/props.js';
import { magnifier } from './anim/scenes/common.js';

const VB_W = 600, VB_H = 230;
const at = (parent, x, y, s = 1) => g(parent, { transform: `translate(${x} ${y}) scale(${s})` });

// ---------- Utilidades de escena ----------
function popup(parent, x, y, label, col) {
  const p = at(parent, x, y);
  h('rect', { x: -62, y: -28, width: 124, height: 56, rx: 9, fill: C.white, stroke: C.ink, 'stroke-width': 3 }, p);
  h('rect', { x: -62, y: -28, width: 124, height: 16, rx: 8, fill: col }, p);
  text(p, label, 0, 8, { size: 17 });
  return p;
}
function thief(parent, x, y, s = 1) {
  const t = at(parent, x, y, s);
  h('path', { d: 'M-40 46 C-46 -6 -34 -56 0 -58 C34 -56 46 -6 40 46 Z', fill: C.ink }, t);
  h('ellipse', { cx: -12, cy: -28, rx: 7, ry: 4, fill: C.yellow }, t);
  h('ellipse', { cx: 12, cy: -28, rx: 7, ry: 4, fill: C.yellow }, t);
  return t;
}
function keyIcon(parent, x, y, col = C.yellow, s = 1) {
  const k = at(parent, x, y, s);
  h('circle', { cx: -22, cy: 0, r: 16, fill: 'none', stroke: col, 'stroke-width': 9 }, k);
  h('path', { d: 'M-6 0 H34 M22 0 V14 M32 0 V10', stroke: col, 'stroke-width': 9, 'stroke-linecap': 'round', fill: 'none' }, k);
  return k;
}
function miniLaptop(parent, x, y, s = 0.42) {
  const w = at(parent, x, y, s);
  const l = laptop(w, 0, 0);
  return { root: w, screen: l.screen };
}
function stamp(Q, t, label, col = C.accent, x = 420, y = 60, rot = -8) {
  const sW = at(Q.over, x, y);
  const s = g(sW, { transform: `rotate(${rot})` });
  const w = label.length * 15 + 40;
  h('rect', { x: -w / 2, y: -24, width: w, height: 48, rx: 10, fill: C.white, stroke: col, 'stroke-width': 5 }, s);
  text(s, label, 0, 2, { size: 26, color: col });
  Q.hide(sW);
  if (Q.reduced) Q.tl.fromTo(sW, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, t);
  else Q.tl.fromTo(sW, { autoAlpha: 1, scale: 2.4, transformOrigin: '50% 50%' }, { scale: 1, duration: F(9), ease: 'power4.in' }, t);
  Q.sfx('thud', t + F(9));
  return sW;
}

// ---------- Escenas ----------
// Cada escena recibe (Q, stage, alex) y devuelve { intro(t), correct(t), wrong(t) }.
const SCENES = {
  'ph-1': (Q, S) => {
    const line = h('path', { d: 'M420 -10 L420 70', stroke: C.ink2, 'stroke-width': 3 }, S);
    const hk = at(S, 420, 118, 0.42);
    h('path', { d: SHAPES.hook, fill: '#DADFF7', stroke: C.ink, 'stroke-width': 9 }, hk);
    const bait = at(S, 388, 140, 0.32);
    h('path', { d: SHAPES.envelope, fill: C.yellow, stroke: C.ink, 'stroke-width': 10 }, bait);
    const fishW = g(S);
    const f = at(fishW, 0, 0);
    h('path', { d: 'M-20 0 L-34 -12 L-30 0 L-34 12 Z', fill: C.teal, stroke: C.ink, 'stroke-width': 3 }, f);
    h('path', { d: 'M-22 0 C-12 -16 14 -16 24 0 C14 16 -12 16 -22 0 Z', fill: C.teal, stroke: C.ink, 'stroke-width': 3 }, f);
    h('circle', { cx: 12, cy: -3, r: 3, fill: C.ink }, f);
    Q.tl.set(f, { scaleX: -1 }, 0);
    const hookAll = [line, hk, bait];
    return {
      intro(t) { Q.tl.fromTo(fishW, { x: 640, y: 170 }, { x: 520, duration: 1.2, ease: 'sine.out' }, t); },
      correct(t) {
        const sh = at(Q.over, 470, 150, 0.4);
        h('path', { d: SHAPES.shield, fill: C.green, stroke: C.ink, 'stroke-width': 10 }, sh);
        Q.hide(sh); pop(Q, sh, t); shock(Q, t + 0.1, 470, 150, { r: 20, color: C.green, width: 4 });
        Q.tl.to(f, { scaleX: 1, duration: 0.15 }, t + 0.3);
        Q.tl.to(fishW, { x: 640, duration: 0.8, ease: 'power2.in' }, t + 0.4);
        stamp(Q, t + 0.3, '¡NO PICA!', C.green, 300, 50);
      },
      wrong(t) {
        Q.tl.to(fishW, { x: 410, y: 145, duration: 0.4, ease: 'power2.in' }, t);
        Q.tl.to([...hookAll, fishW], { y: '-=160', duration: 0.5, ease: 'back.in(1.5)' }, t + 0.5);
        Q.sfx('bubbles', t + 0.3);
        stamp(Q, t + 0.6, '¡PICÓ!', C.accent, 300, 50);
      },
    };
  },
  'ph-2': (Q, S) => {
    const ck = at(S, 430, 120);
    h('circle', { r: 50, fill: C.white, stroke: C.ink, 'stroke-width': 7 }, ck);
    const hand = h('path', { d: 'M0 0 V-34', stroke: C.accent, 'stroke-width': 7, 'stroke-linecap': 'round' }, ck);
    h('circle', { r: 6, fill: C.ink }, ck);
    const tag = text(S, '¡1 HORA!', 530, 60, { size: 28, color: C.accent, stroke: C.white, 'stroke-width': 5, 'paint-order': 'stroke' });
    return {
      intro(t) { Q.tl.to(hand, { rotation: 360, svgOrigin: '0 0', duration: 2, repeat: 4, ease: 'none' }, t); },
      correct(t) {
        Q.tl.killTweensOf(hand);
        Q.tl.to(hand, { rotation: 20, svgOrigin: '0 0', duration: 0.3, ease: 'back.out(3)' }, t);
        stamp(Q, t + 0.1, '⏸ PAUSA', C.primary, 430, 120, -6);
        Q.tl.to(tag, { autoAlpha: 0.3, duration: 0.3 }, t);
      },
      wrong(t) {
        Q.tl.killTweensOf(hand);
        Q.tl.to(hand, { rotation: '+=1440', svgOrigin: '0 0', duration: 1.4, ease: 'power2.in' }, t);
        if (!Q.reduced) Q.tl.to(ck, { keyframes: [{ x: 426 }, { x: 434 }, { x: 427 }, { x: 433 }, { x: 430 }], duration: 0.4 }, t + 0.6);
        Q.sfx('alarm', t + 0.5);
      },
    };
  },
  'ph-3': (Q, S) => {
    const card = at(S, 230, 92);
    h('rect', { x: 0, y: 0, width: 350, height: 64, rx: 14, fill: C.white, stroke: C.ink, 'stroke-width': 3 }, card);
    text(card, 'De: RR. HH. NubeCorp', 16, 20, { size: 15, anchor: 'start', color: C.ink2 });
    const a1 = text(card, 'rrhh@nubec', 16, 44, { size: 20, anchor: 'start', weight: 700 });
    const zero = text(card, '0', 0, 44, { size: 20, anchor: 'start', weight: 800, color: C.accent });
    const a2 = text(card, 'rp-bonos.example', 0, 44, { size: 20, anchor: 'start', weight: 700 });
    // Posiciones reales del texto (el SVG ya está en el DOM).
    const x1 = 16 + a1.getComputedTextLength();
    zero.setAttribute('x', x1);
    a2.setAttribute('x', x1 + zero.getComputedTextLength());
    const zx = 230 + x1 + zero.getComputedTextLength() / 2;
    const mag = magnifier(S, 560, 200, { s: 0.38 });
    return {
      intro(t) { Q.tl.from(card, { y: 30, autoAlpha: 0, duration: 0.4, ease: 'back.out(2)', immediateRender: true }, t); },
      correct(t) {
        Q.tl.to(mag.root, { x: zx, y: 136, duration: 0.45, ease: 'power3.inOut' }, t);
        const c = h('circle', { cx: zx, cy: 136, r: 18, fill: 'none', stroke: C.accent, 'stroke-width': 4 }, Q.over);
        draw(Q, c, t + 0.45, F(12));
        stamp(Q, t + 0.6, '0 ≠ o', C.accent, 470, 40, 6);
      },
      wrong(t) {
        if (!Q.reduced) Q.tl.to(card, { rotation: 2, transformOrigin: '50% 50%', yoyo: true, repeat: 3, duration: 0.1 }, t);
        Q.tl.to(mag.root, { x: 300, y: 205, duration: 0.5, ease: 'power2.inOut' }, t);
      },
    };
  },
  'ph-4': (Q, S) => {
    const b = button(S, 420, 100, 210, 54, 'RECLAMAR', { size: 22 });
    const tip = at(S, 420, 160);
    h('rect', { x: -150, y: -18, width: 300, height: 36, rx: 8, fill: C.ink }, tip);
    text(tip, 'nubec0rp-bonos.example/login', 0, 2, { size: 16, color: C.yellow, family: 'ui-monospace, Consolas, monospace', weight: 700 });
    Q.hide(tip);
    const cur = at(S, 560, 210, 0.7);
    h('path', { d: 'M0 0 L0 44 L11 33 L20 52 L28 48 L19 30 L34 30 Z', fill: C.white, stroke: C.ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, cur);
    return {
      intro(t) { Q.tl.from(b, { scale: 0, transformOrigin: '50% 50%', duration: 0.35, ease: 'back.out(2)', immediateRender: true }, t); },
      correct(t) {
        Q.tl.to(cur, { x: 450, y: 104, duration: 0.45, ease: 'power2.inOut' }, t);
        pop(Q, tip, t + 0.5);
        stamp(Q, t + 0.8, '👀 MIRA ANTES', C.primary, 300, 40, -5);
      },
      wrong(t) {
        Q.tl.to(cur, { x: 430, y: 104, duration: 0.35, ease: 'power2.inOut' }, t);
        ripple(Q, t + 0.4, 425, 100, { color: C.accent });
        const th = thief(Q.over, 545, 170, 0.8);
        Q.hide(th); pop(Q, th, t + 0.6);
        Q.sfx('laugh', t + 0.7);
      },
    };
  },
  'ph-5': (Q, S) => {
    const ph = at(S, 440, 118, 0.95);
    phone(ph, 0, 0, 1);
    const sms = at(S, 440, 92);
    h('rect', { x: -40, y: -34, width: 80, height: 68, rx: 10, fill: C.wall2 }, sms);
    text(sms, 'Banco:', 0, -16, { size: 12, color: C.ink2 });
    text(sms, 'confirma', 0, 0, { size: 13 });
    text(sms, 'tu clave 🔗', 0, 16, { size: 13 });
    return {
      intro(t) { if (!Q.reduced) Q.tl.to(ph, { rotation: 6, transformOrigin: '50% 50%', yoyo: true, repeat: 5, duration: 0.07 }, t + 0.2); Q.sfx('vibrate', t + 0.2); },
      correct(t) {
        const st = strike(S, 404, 92, 476, 92, { color: C.accent, width: 5 });
        draw(Q, st, t, F(10));
        const call = pill(Q.over, 440, 190, '📞 Número que ya conoces', { fill: C.green, size: 16 });
        Q.hide(call); pop(Q, call, t + 0.3);
        Q.sfx('ring', t + 0.3);
      },
      wrong(t) {
        ripple(Q, t, 460, 108, { color: C.accent });
        const crack = h('path', { d: 'M420 60 L446 96 L430 120 L458 160', stroke: C.ink, 'stroke-width': 4, fill: 'none' }, Q.over);
        draw(Q, crack, t + 0.3, F(8));
        const k = keyIcon(Q.over, 440, 150, C.yellow, 0.5);
        Q.hide(k);
        Q.tl.fromTo(k, { autoAlpha: 1 }, { x: 600, y: 20, rotation: 180, duration: 0.6, ease: 'power2.in' }, t + 0.5);
        Q.sfx('rwhoosh', t + 0.4);
      },
    };
  },
  'ph-6': (Q, S) => {
    const field = at(S, 300, 90);
    h('rect', { x: 0, y: 0, width: 220, height: 50, rx: 12, fill: C.white, stroke: C.ink, 'stroke-width': 3 }, field);
    const stars = text(field, '••••••••', 20, 27, { size: 26, anchor: 'start' });
    const k = keyIcon(S, 560, 115, C.yellow, 0.7);
    return {
      intro(t) { Q.tl.from(k, { rotation: -30, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(3)' }, t); },
      correct(t) {
        Q.tl.to(k.querySelectorAll('*'), { stroke: C.green, duration: 0.3 }, t);
        Q.tl.to(k, { rotation: 360, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(1.5)' }, t);
        Q.tl.set(stars, { textContent: '✱✱✱✱✱✱✱✱', fill: C.green }, t + 0.3);
        const ti = pill(Q.over, 410, 185, '🎧 Aviso a TI', { fill: C.teal, size: 17 });
        Q.hide(ti); pop(Q, ti, t + 0.5);
        sparkles(Q, t + 0.4, 560, 115, { n: 10, radius: 60 });
      },
      wrong(t) {
        const th = thief(S, 600, 170, 0.9);
        Q.tl.fromTo(th, { x: 680 }, { x: 600, duration: 0.3, ease: 'power2.out' }, t);
        Q.tl.to(k, { x: 640, y: 150, duration: 0.4, ease: 'power2.in' }, t + 0.4);
        Q.tl.to([th, k], { x: '+=120', duration: 0.4, ease: 'power2.in' }, t + 0.9);
        Q.sfx('laugh', t + 0.5);
        stamp(Q, t + 1.1, '¡CLAVE ROBADA!', C.accent, 430, 175, -4);
      },
    };
  },
  'mw-1': (Q, S) => {
    const bW = g(S);
    const b = bug(bW, 440, 125, { s: 0.75 });
    return {
      intro(t) { Q.tl.fromTo(b.body, { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'back.out(2)' }, t); Q.sfx('sneak', t); },
      correct(t) {
        const bub = h('circle', { cx: 440, cy: 125, r: 56, fill: '#BFE6FF', 'fill-opacity': 0.4, stroke: C.primary, 'stroke-width': 5 }, Q.over);
        draw(Q, bub, t, F(12));
        if (!Q.reduced) Q.tl.to(b.body, { rotation: 15, transformOrigin: '50% 50%', yoyo: true, repeat: 3, duration: 0.1 }, t + 0.3);
        const lbl = pill(Q.over, 440, 205, 'MALWARE', { fill: C.accent, size: 18 });
        Q.hide(lbl); pop(Q, lbl, t + 0.3);
        Q.sfx('bonk', t + 0.3);
      },
      wrong(t) {
        [-110, 110].forEach((dx, i) => {
          const c = bug(Q.over, 440, 125, { s: 0.45, color: [C.purple, C.yellow][i] });
          Q.hide(c.root);
          Q.tl.fromTo(c.root, { autoAlpha: 1, x: 440, y: 125 }, { x: 440 + dx, y: 160, duration: 0.5, ease: 'back.out(2)' }, t + 0.1 * i);
        });
        Q.sfx('sneak', t);
      },
    };
  },
  'mw-2': (Q, S) => {
    const lp = miniLaptop(S, 440, 205);
    const spin = h('path', { d: 'M440 140 m-18 0 a18 18 0 1 1 18 18', stroke: C.primary, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, S);
    const p1 = popup(S, 370, 80, '¡GANASTE!', C.yellow), p2 = popup(S, 520, 120, '⚠ ERROR', C.purple);
    Q.hide([p1, p2]);
    return {
      intro(t) {
        Q.tl.to(spin, { rotation: 360, transformOrigin: '50% 50%', duration: 1.4, repeat: 6, ease: 'none' }, t);
        pop(Q, p1, t + 0.3); pop(Q, p2, t + 0.5);
      },
      correct(t) {
        out(Q, [p1, p2], t);
        Q.tl.to(spin, { autoAlpha: 0, duration: 0.1 }, t);
        const ck = checkMark(S, 440, 145, { s: 0.45 });
        draw(Q, ck.path, t + 0.2, F(12));
        const ti = pill(Q.over, 440, 40, '🎧 Aviso a TI', { fill: C.teal, size: 17 });
        Q.hide(ti); pop(Q, ti, t + 0.4);
      },
      wrong(t) {
        [['OFERTA', C.accent, 330, 150], ['CLIC', C.teal, 540, 60], ['¡HOLA!', C.primary, 450, 40]].forEach(([l, c, x, y], i) => {
          const p = popup(Q.over, x, y, l, c); Q.hide(p); pop(Q, p, t + i * 0.15); Q.sfx('pop', t + i * 0.15);
        });
        if (!Q.reduced) Q.tl.to(lp.root, { x: '+=3', yoyo: true, repeat: 7, duration: 0.05 }, t + 0.4);
      },
    };
  },
  'mw-3': (Q, S) => {
    const av = at(S, 440, 110, 0.55);
    const sh = h('path', { d: SHAPES.shield, fill: C.green, stroke: C.ink, 'stroke-width': 8 }, av);
    const ck = h('path', { d: SHAPES.check, fill: 'none', stroke: C.white, 'stroke-width': 14, 'stroke-linecap': 'round' }, av);
    const crack = h('path', { d: 'M-8 -64 L8 -24 L-10 4 L10 40 L-2 66', stroke: C.ink, 'stroke-width': 8, fill: 'none' }, av);
    Q.hide(crack);
    const lbl = pill(S, 440, 200, 'Antivirus', { fill: C.green, size: 17 });
    return {
      intro(t) { draw(Q, crack, t + 0.4, F(10)); Q.tl.to(sh, { fill: '#9AA0C8', duration: 0.2 }, t + 0.6); Q.tl.to(ck, { autoAlpha: 0, duration: 0.2 }, t + 0.6); Q.tl.set(lbl.querySelector('rect'), { attr: { fill: C.accent } }, t + 0.6); Q.tl.set(lbl.querySelector('text'), { textContent: 'Antivirus: OFF' }, t + 0.6); },
      correct(t) {
        const m = magnifier(Q.over, 540, 200, { s: 0.35 });
        Q.tl.fromTo(m.root, { x: 600, y: 230 }, { x: 470, y: 120, duration: 0.45, ease: 'back.out(1.5)' }, t);
        stamp(Q, t + 0.5, '⚠ ¡SEÑAL!', C.accent, 330, 60, -6);
      },
      wrong(t) {
        const b = bug(Q.over, 520, 150, { s: 0.45 });
        Q.hide(b.root);
        Q.tl.fromTo(b.root, { autoAlpha: 1, y: 230 }, { y: 150, duration: 0.4, ease: 'back.out(2)' }, t + 0.2);
        Q.sfx('sneak', t);
      },
    };
  },
  'mw-4': (Q, S) => {
    const off = button(S, 330, 110, 190, 56, '🏪 Oficial', { fill: C.primary, size: 22 });
    const free = button(S, 520, 110, 150, 56, 'GRATIS ⬇', { fill: C.green, size: 22 });
    const hb = bug(S, 520, 110, { s: 0.35 });
    Q.hide([hb.root, off, free]);
    return {
      intro(t) { pop(Q, off, t); pop(Q, free, t + 0.15); if (!Q.reduced) Q.tl.to(free, { scale: 1.06, transformOrigin: '50% 50%', yoyo: true, repeat: 7, duration: 0.25 }, t + 0.4); },
      correct(t) {
        ripple(Q, t, 330, 110, { color: C.white });
        const ck = checkMark(Q.over, 330, 178, { s: 0.5 }); draw(Q, ck.path, t + 0.2, F(12));
        Q.tl.to(free, { autoAlpha: 0.35, duration: 0.3 }, t + 0.2);
        Q.tl.set(hb.root, { autoAlpha: 1 }, t + 0.5);
        Q.tl.fromTo(hb.body, { y: 0 }, { y: -50, yoyo: true, repeat: 1, duration: 0.25 }, t + 0.5);
      },
      wrong(t) {
        ripple(Q, t, 520, 110, { color: C.white });
        Q.tl.set(hb.root, { autoAlpha: 1 }, t + 0.2);
        Q.tl.to(hb.root, { x: 160, y: 150, duration: 0.6, ease: 'power2.inOut' }, t + 0.2);
        Q.sfx('sting', t + 0.2, { gain: 0.6 });
      },
    };
  },
  'mw-5': (Q, S) => {
    const gear = at(S, 330, 110, 0.9);
    h('circle', { r: 26, fill: C.ink2 }, gear);
    for (let i = 0; i < 8; i++) h('rect', { x: -6, y: -36, width: 12, height: 14, rx: 3, fill: C.ink2, transform: `rotate(${i * 45})` }, gear);
    h('circle', { r: 10, fill: C.white }, gear);
    const bar = at(S, 390, 100);
    h('rect', { x: 0, y: 0, width: 180, height: 20, rx: 10, fill: C.wall2 }, bar);
    const fill = h('rect', { x: 0, y: 0, width: 0, height: 20, rx: 10, fill: C.primary }, bar);
    const pct = text(bar, 'Actualización', 90, 44, { size: 16, color: C.ink2 });
    return {
      intro(t) { Q.tl.to(gear, { rotation: 360, duration: 2, repeat: 4, ease: 'none' }, t); Q.tl.to(fill, { attr: { width: 54 }, duration: 0.6 }, t + 0.2); },
      correct(t) {
        Q.tl.to(fill, { attr: { width: 180 }, fill: C.green, duration: 0.6, ease: 'power2.out' }, t);
        Q.tl.set(pct, { textContent: '100 % · Fallas corregidas' }, t + 0.6);
        const sh = at(Q.over, 480, 196, 0.22); h('path', { d: SHAPES.shield, fill: C.green, stroke: C.ink, 'stroke-width': 10 }, sh);
        Q.hide(sh); pop(Q, sh, t + 0.6); shock(Q, t + 0.7, 480, 196, { r: 20, color: C.green, width: 4 });
      },
      wrong(t) {
        Q.tl.killTweensOf(gear);
        Q.tl.set(pct, { textContent: 'Más tarde…' }, t);
        const b = bug(Q.over, 600, 170, { s: 0.4 });
        Q.hide(b.root);
        Q.tl.fromTo(b.root, { autoAlpha: 1, x: 640 }, { x: 470, duration: 0.6, ease: 'power2.out' }, t + 0.2);
        Q.sfx('creak', t);
      },
    };
  },
  'mw-6': (Q, S) => {
    const lp = miniLaptop(S, 390, 205);
    const b = bug(S, 390, 140, { s: 0.4 });
    const wf = wifi(S, 540, 80, { s: 0.6, color: C.primary });
    const cable = h('path', { d: 'M480 200 C520 200 545 222 600 222', stroke: C.ink, 'stroke-width': 6, fill: 'none' }, S);
    const plug = at(S, 475, 200); h('rect', { x: -6, y: -9, width: 18, height: 18, rx: 4, fill: C.yellow, stroke: C.ink, 'stroke-width': 3 }, plug);
    return {
      intro(t) { if (!Q.reduced) Q.tl.to(b.body, { rotation: 12, transformOrigin: '50% 50%', yoyo: true, repeat: 5, duration: 0.2 }, t); },
      correct(t) {
        Q.tl.to(plug, { x: 530, y: 226, rotation: 60, duration: 0.35, ease: 'power3.out' }, t);
        const st = strike(Q.over, 505, 45, 575, 115, { color: C.accent, width: 7 }); draw(Q, st, t + 0.3, F(10));
        const bub = h('circle', { cx: 390, cy: 140, r: 34, fill: '#BFE6FF', 'fill-opacity': 0.4, stroke: C.primary, 'stroke-width': 4 }, Q.over);
        draw(Q, bub, t + 0.4, F(10));
        Q.sfx('click', t);
        const ti = pill(Q.over, 330, 40, '🎧 Aviso a TI', { fill: C.teal, size: 17 });
        Q.hide(ti); pop(Q, ti, t + 0.7);
      },
      wrong(t) {
        const lp2 = miniLaptop(Q.over, 535, 205, 0.24);
        Q.hide(lp2.root); pop(Q, lp2.root, t);
        const b2 = bug(Q.over, 390, 140, { s: 0.3 });
        Q.hide(b2.root);
        Q.tl.fromTo(b2.root, { autoAlpha: 1, x: 390, y: 140 }, { x: 535, y: 160, duration: 0.6, ease: 'power2.inOut' }, t + 0.3);
        Q.sfx('sneak', t + 0.2);
      },
    };
  },
  'rw-1': (Q, S) => {
    const files = [360, 440, 520].map((x, i) => fileIcon(S, x, 110, '', { s: 0.6, color: [C.primary, C.green, C.yellow][i] }));
    Q.hide(files.map((f) => f.root));
    return {
      intro(t) { files.forEach((f, i) => pop(Q, f.root, t + i * 0.12)); },
      correct(t) {
        files.forEach((f, i) => {
          const lw = g(Q.over);
          lock(lw, [360, 440, 520][i], 78, { s: 0.35 });
          Q.hide(lw);
          Q.tl.fromTo(lw, { autoAlpha: 1, y: -90 }, { y: 0, duration: F(10), ease: 'power3.in' }, t + i * 0.15);
          Q.sfx('lock', t + i * 0.15 + F(10));
        });
        floaters(Q, t + 0.6, 440, 70, '$', { n: 5, color: C.green, size: 26, rise: 70 });
        stamp(Q, t + 0.7, 'SECUESTRO DIGITAL', C.accent, 440, 200, -3);
      },
      wrong(t) { files.forEach((f, i) => { const q = text(Q.over, '?', [360, 440, 520][i], 40, { size: 34, color: C.accent }); Q.hide(q); pop(Q, q, t + i * 0.1); }); },
    };
  },
  'rw-2': (Q, S) => {
    const names = ['inf0#.lck', 'v3nt@.lck'];
    const files = [380, 500].map((x, i) => fileIcon(S, x, 105, names[i], { s: 0.7, color: [C.primary, C.yellow][i] }));
    const note = at(S, 440, 40);
    h('rect', { x: -90, y: -22, width: 180, height: 44, rx: 10, fill: C.accent }, note);
    text(note, '💰 Paga para recuperarlos', 0, 2, { size: 14, color: C.white });
    Q.hide(note);
    return {
      intro(t) { files.forEach((f) => { if (!Q.reduced) Q.tl.to(f.inner, { x: 3, yoyo: true, repeat: 5, duration: 0.06 }, t + 0.2); }); pop(Q, note, t + 0.6); Q.sfx('error', t + 0.2, { gain: 0.6 }); },
      correct(t) { stamp(Q, t, 'RANSOMWARE', C.accent, 440, 120, -10); Q.sfx('boom', t + 0.1); },
      wrong(t) { [380, 500].forEach((x, i) => { const q = text(Q.over, '?', x, 60, { size: 34, color: C.primary }); Q.hide(q); pop(Q, q, t + i * 0.15); }); },
    };
  },
  'rw-3': (Q, S) => {
    const fac = at(S, 440, 105);
    h('rect', { x: -110, y: -50, width: 220, height: 100, rx: 14, fill: C.white, stroke: C.ink, 'stroke-width': 3 }, fac);
    text(fac, '📎 factura.doc', 0, -22, { size: 18 });
    h('rect', { x: -96, y: 0, width: 192, height: 36, rx: 8, fill: C.yellow }, fac);
    text(fac, '⚠ Habilitar contenido', 0, 19, { size: 14 });
    const hb = bug(S, 440, 105, { s: 0.35 }); Q.hide([hb.root, fac]);
    return {
      intro(t) { pop(Q, fac, t); },
      correct(t) {
        const m = magnifier(Q.over, 560, 200, { s: 0.4 });
        Q.tl.fromTo(m.root, { x: 620, y: 230 }, { x: 470, y: 120, duration: 0.45, ease: 'back.out(1.5)' }, t);
        Q.tl.set(hb.root, { autoAlpha: 1 }, t + 0.4);
        Q.tl.fromTo(hb.body, { y: 0 }, { y: -70, duration: 0.3, ease: 'back.out(2)' }, t + 0.4);
        stamp(Q, t + 0.7, 'ADJUNTO TRAMPA', C.accent, 330, 205, -4);
      },
      wrong(t) {
        ripple(Q, t, 480, 124, { color: C.ink });
        [360, 440, 520].forEach((x, i) => {
          const lw = g(Q.over); lock(lw, x, 36, { s: 0.28 }); Q.hide(lw);
          Q.tl.fromTo(lw, { autoAlpha: 1, y: -70 }, { y: 0, duration: F(10), ease: 'power3.in' }, t + 0.3 + i * 0.15);
          Q.sfx('lock', t + 0.3 + i * 0.15 + F(10));
        });
      },
    };
  },
  'rw-4': (Q, S) => {
    const nums = [['3', C.primary, 300], ['2', C.yellow, 405], ['1', C.green, 510]].map(([n, c, x]) => {
      const gEl = at(S, x, 100);
      h('circle', { r: 40, fill: C.white, stroke: C.ink, 'stroke-width': 4 }, gEl);
      text(gEl, n, 0, 4, { size: 48, color: c, stroke: C.ink, 'stroke-width': 4, 'paint-order': 'stroke' });
      return gEl;
    });
    Q.hide(nums);
    return {
      intro(t) { nums.forEach((n, i) => pop(Q, n, t + i * 0.15)); },
      correct(t) {
        nums.forEach((n, i) => {
          const lb = pill(Q.over, [300, 405, 510][i], 172, ['3 copias', '2 medios', '1 fuera de red'][i], { fill: C.ink, size: 14, padX: 12 });
          Q.hide(lb); pop(Q, lb, t + i * 0.2); Q.sfx('ding', t + i * 0.2, { gain: 0.6 });
        });
        confetti(Q, t + 0.6, { n: 24, x0: 405, spread: 240 });
      },
      wrong(t) { nums.forEach((n, i) => Q.tl.to(n, { y: '+=60', rotation: (i - 1) * 25, autoAlpha: 0.4, duration: 0.5, ease: 'bounce.out' }, t + i * 0.1)); },
    };
  },
  'rw-5': (Q, S) => {
    const payW = g(S);
    const pay = button(payW, 440, 105, 200, 64, '💸 PAGAR', { fill: C.accent, size: 26 });
    Q.hide(payW);
    return {
      intro(t) { pop(Q, payW, t); if (!Q.reduced) Q.tl.to(pay, { scale: 1.06, transformOrigin: '50% 50%', yoyo: true, repeat: 7, duration: 0.25 }, t + 0.4); },
      correct(t) {
        Q.tl.killTweensOf(pay);
        const crk = h('path', { d: 'M420 80 L440 104 L426 118 L450 136', stroke: C.ink, 'stroke-width': 4, fill: 'none' }, Q.over);
        draw(Q, crk, t, F(8));
        Q.tl.to([payW, crk], { y: 30, rotation: 8, autoAlpha: 0.5, transformOrigin: '50% 50%', duration: 0.6, ease: 'power2.in' }, t + 0.2);
        Q.sfx('sadTrombone', t + 0.1, { gain: 0.7 });
        stamp(Q, t + 0.5, 'NO GARANTIZA NADA', C.ink, 440, 200, -3);
      },
      wrong(t) {
        floaters(Q, t, 160, 120, '$', { n: 7, color: C.green, size: 30, rise: 40, spread: 60, dur: 1 });
        const th = thief(Q.over, 560, 170, 0.8); Q.hide(th); pop(Q, th, t + 0.2);
        const l = lock(Q.over, 440, 40, { s: 0.35 }); Q.hide(l.root); pop(Q, l.root, t + 0.6);
        Q.sfx('laugh', t + 0.4);
      },
    };
  },
  'rw-6': (Q, S) => {
    const lp = miniLaptop(S, 390, 205);
    const note = at(S, 390, 135);
    h('rect', { x: -66, y: -34, width: 132, height: 68, rx: 10, fill: C.accent }, note);
    text(note, '🔒 PAGA YA', 0, -8, { size: 16, color: C.white });
    text(note, '47:59:59', 0, 16, { size: 16, color: C.yellow, family: 'ui-monospace, Consolas, monospace' });
    Q.hide(note);
    const cable = h('path', { d: 'M480 200 C520 200 545 222 600 222', stroke: C.ink, 'stroke-width': 6, fill: 'none' }, S);
    const plug = at(S, 475, 200); h('rect', { x: -6, y: -9, width: 18, height: 18, rx: 4, fill: C.yellow, stroke: C.ink, 'stroke-width': 3 }, plug);
    return {
      intro(t) { pop(Q, note, t + 0.2); Q.sfx('alarm', t + 0.2, { gain: 0.5 }); },
      correct(t) {
        Q.tl.to(plug, { x: 530, y: 226, rotation: 60, duration: 0.35, ease: 'power3.out' }, t);
        Q.sfx('click', t);
        const ti = pill(Q.over, 330, 40, '🎧 Aviso a TI', { fill: C.teal, size: 17 });
        Q.hide(ti); pop(Q, ti, t + 0.4);
        const sh = at(Q.over, 540, 90, 0.3); h('path', { d: SHAPES.shield, fill: C.green, stroke: C.ink, 'stroke-width': 10 }, sh);
        Q.hide(sh); pop(Q, sh, t + 0.6);
      },
      wrong(t) {
        const lp2 = miniLaptop(Q.over, 535, 205, 0.24); Q.hide(lp2.root); pop(Q, lp2.root, t);
        const n2 = at(Q.over, 535, 165); h('rect', { x: -40, y: -20, width: 80, height: 40, rx: 8, fill: C.accent }, n2);
        text(n2, '🔒', 0, 2, { size: 20 });
        Q.hide(n2); pop(Q, n2, t + 0.5);
        Q.sfx('alarm', t + 0.5, { gain: 0.5 });
      },
    };
  },
};

/**
 * Monta la escena de la pregunta qid en host. Devuelve { correct(), wrong(), destroy() }.
 * sfx(id, opts) reproduce efectos; reduced desactiva sacudidas y rebotes.
 */
export function mountQuizArt(host, qid, { reduced = false, sfx = () => {} } = {}) {
  const make = SCENES[qid];
  if (!make) return { correct() {}, wrong() {}, destroy() {} };
  const svg = h('svg', { viewBox: `0 0 ${VB_W} ${VB_H}`, class: 'qa-svg', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid meet' }, host);
  h('defs', {}, svg);
  h('rect', { x: 0, y: 0, width: VB_W, height: VB_H, rx: 18, fill: C.wall }, svg);
  h('rect', { x: 0, y: 176, width: VB_W, height: 54, fill: C.wall2 }, svg);
  h('circle', { cx: 540, cy: 40, r: 70, fill: C.white, opacity: 0.35 }, svg);
  const stage = g(svg);
  const over = g(svg);
  const tl = gsap.timeline({ defaults: { immediateRender: false } });
  const Q = {
    tl, svg, over, reduced, shakeG: stage, world: stage,
    hide: (el) => gsap.set(el, { autoAlpha: 0 }),
    sfx: (id, t, opts) => tl.call(() => sfx(id, opts), null, Math.max(0, t)),
  };
  const alex = makeCharacter(Q, stage, { x: 92, y: 226, scale: 0.5, color: C.primary, hair: 'bun', seed: 5 });
  alex.idle(0, 60).look(0, 6, 0, 0.01);
  const sc = make(Q, stage, alex);
  alex.expr(0.2, 'focus');
  sc.intro(0.25);
  const now = () => { const t = tl.time() + 0.05; tl.play(); return t; };
  return {
    correct() {
      const t = now();
      alex.expr(t, 'excited').hop(t, 12).emote(t + 0.1, '★', 1.4);
      sparkles(Q, t + 0.15, 92, 90, { n: 10, radius: 70 });
      sc.correct(t + 0.2);
      alex.expr(t + 1.4, 'proud');
    },
    wrong(t0) {
      const t = now();
      alex.expr(t, 'shock', F(4)).shiver(t + 0.1, 0.5).emote(t + 0.1, '?', 1.2);
      sc.wrong(t + 0.2);
      alex.expr(t + 1.2, 'doubt');
    },
    destroy() { tl.kill(); svg.remove(); },
  };
}
