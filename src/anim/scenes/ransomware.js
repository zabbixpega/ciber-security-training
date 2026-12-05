// Ransomware — reel de 30 s en 4 actos. Tiempos anclados a la locución.
import { h, g, C, text } from '../svg.js';
import { card, button, fileIcon, lock, drive, cloud, pill, strike, SHAPES } from '../props.js';
import { makeCharacter } from '../rig.js';
import {
  pop, out, impact, shock, shake, smear, draw, kinetic, confetti, sparkles, pulse, camera, F,
  vignette, speedLines, emote, floaters, ripple, rays, motes, steam,
} from '../vfx.js';
import { setupOffice, cursor } from './common.js';

export function build(ctx) {
  const { tl, A, W, L } = ctx;
  const R1a = 'vo-ransomware-a1-01', R1b = 'vo-ransomware-a1-02', R1c = 'vo-ransomware-a1-03';
  const R2a = 'vo-ransomware-a2-01', R2b = 'vo-ransomware-a2-02';
  const R3a = 'vo-ransomware-a3-01', R3b = 'vo-ransomware-a3-02';
  const R4a = 'vo-ransomware-a4-01', R4b = 'vo-ransomware-a4-02';
  const fast = (d) => (ctx.reduced ? 0.01 : d);
  const O = setupOffice(ctx, { alexX: 390, lapX: 1000 });
  const alex = O.alex;
  alex.idle(0, ctx.end);
  motes(ctx, O.bg, 0, ctx.end, { n: 16, seed: 33, color: '#FFF3C4' });
  const MX = 500, MY = 150, MW = 720, MH = 300;

  // Técnico de TI (aparece en el acto 4)
  const tech = makeCharacter(ctx, O.people, { x: 1330, y: 722, scale: 0.95, color: C.teal, hair: 'spiky', headset: true, tie: C.yellow, seed: 11 });
  ctx.hide(tech.root);
  ctx.hide(O.deskG.querySelector('.desk-mug'));

  // ---------- ACTO 1: lunes, 9 a. m. ----------
  const t0 = L(R1a).s;
  kinetic(ctx, t0, 'LUNES · 9:00 A. M.', 800, 80, { size: 50, color: C.ink, stroke: C.white, hold: 1.8 });
  ctx.sfx('birds', t0);
  ctx.sfx('hum', t0 + 0.6);
  const mugW = g(O.layer);
  const mug = g(mugW, { transform: 'translate(520 600)' });
  h('rect', { x: -24, y: -30, width: 48, height: 40, rx: 8, fill: C.yellow, stroke: C.ink, 'stroke-width': 4 }, mug);
  h('path', { d: 'M24 -22 a12 12 0 0 1 0 22', stroke: C.ink, 'stroke-width': 5, fill: 'none' }, mug);
  steam(ctx, mugW, t0, W(R1a, 8), 520, 560, { color: C.ink2, opacity: 0.4 });
  alex.arm(0, 'R', -40, 0.01);
  alex.expr(t0, 'happy').emote(t0 + 0.4, '♪', 1.4);
  ctx.sfx('sip', W(R1a, 3));
  // Carpeta con archivos
  const fW = g(O.layer);
  const folder = card(fW, MX, MY, MW, MH, { radius: 24 });
  h('rect', { x: 0, y: 0, width: MW, height: 58, rx: 24, fill: C.primary }, folder);
  h('rect', { x: 0, y: 34, width: MW, height: 24, fill: C.primary }, folder);
  text(folder, '📁  Mis documentos', 28, 31, { size: 26, color: C.white, anchor: 'start' });
  const names = ['informe.docx', 'ventas.xlsx', 'fotos.zip', 'contrato.pdf'];
  const cols = [C.primary, C.green, C.yellow, C.accent];
  const files = names.map((n, i) => {
    const f = fileIcon(folder, 110 + i * 166, 150, n, { color: cols[i] });
    return { ...f, name: n, x: MX + 110 + i * 166, y: MY + 150 };
  });
  ctx.hide(fW);
  pop(ctx, fW, W(R1a, 5) - 0.1, { from: 0.6, y: 40 });
  ctx.sfx('pop', W(R1a, 5) - 0.1);
  // «…y ningún archivo abre»
  const tNo = W(R1a, 9);
  const cur = cursor(O.layer, 760, 520);
  ctx.hide(cur);
  tl.set(cur, { autoAlpha: 1 }, tNo - 0.4);
  files.forEach((f, i) => {
    const t = tNo - 0.2 + i * 0.2;
    tl.to(cur, { x: f.x + 10, y: f.y + 10, duration: 0.14, ease: 'power2.out' }, t - 0.14);
    ripple(ctx, t, f.x, f.y, { color: C.accent });
    if (!ctx.reduced) tl.to(f.inner, { keyframes: [{ x: -5 }, { x: 5 }, { x: -3 }, { x: 0 }], duration: 0.2 }, t);
    tl.set(f.label, { textContent: '🔒 ' + f.name.split('.')[0], fill: C.accentDark }, t + 0.05);
    tl.to(f.inner, { opacity: 0.55, duration: 0.1 }, t + 0.05);
    ctx.sfx('error', t, { gain: 0.7 });
  });
  alex.expr(tNo, 'doubt');
  tl.to(mugW, { y: -40, duration: F(4), ease: 'power2.out' }, tNo + 0.6); // la taza queda suspendida
  // «¿Bloqueado? ¿Todo?»: punch-in a la cara
  const s1b = L(R1b).s;
  out(ctx, cur, s1b);
  camera(ctx, s1b, 390, 400, 1.45, { dur: F(8), ease: 'power4.out' });
  alex.expr(s1b, 'fear', F(4)).flutter(s1b + 0.05).shiver(s1b + 0.1, 0.6).talk(s1b, L(R1b).sp, 'worried').emote(s1b + 0.05, '💦', 0.9);
  ctx.sfx('thud', s1b);
  tl.to(mugW, { y: 0, duration: F(10), ease: 'bounce.out' }, s1b + 0.4);
  // «Paga para recuperarlos.»
  const tPay = L(R1c).s;
  camera(ctx, tPay - 0.05, 800, 450, 1, { dur: F(8) });
  const noteW = g(O.layer);
  const note = card(noteW, 520, 170, 560, 300, { fill: C.accent, radius: 24 });
  text(note, '🔒 TUS ARCHIVOS', 280, 62, { size: 44, color: C.white });
  text(note, 'FUERON CIFRADOS', 280, 112, { size: 44, color: C.white });
  text(note, 'Paga para recuperarlos', 280, 160, { size: 28, color: C.white, weight: 600 });
  h('rect', { x: 150, y: 192, width: 260, height: 70, rx: 14, fill: C.ink }, note);
  const cd = text(note, '47:59:59', 280, 229, { size: 46, color: C.yellow, family: 'ui-monospace, Consolas, monospace' });
  const cdRing = h('rect', { x: 140, y: 182, width: 280, height: 90, rx: 18, fill: 'none', stroke: C.yellow, 'stroke-width': 5 }, note);
  ctx.hide(noteW);
  pop(ctx, noteW, tPay, { from: 0.3 });
  impact(ctx, tPay + F(2), 800, 320, { r: 90, color: C.yellow });
  shake(ctx, tPay + F(2), { amp: 6 });
  speedLines(ctx, tPay, { x: 800, y: 320, color: C.accent });
  draw(ctx, cdRing, tPay + 0.2, F(18));
  ctx.sfx('boom', tPay);
  ctx.sfx('alarm', tPay + 0.1);
  ctx.sfx('ticktock', tPay + 0.7);
  alex.expr(tPay, 'shock').hop(tPay, 10);
  vignette(ctx, tPay, A[1].e + 0.3, { color: C.accent, max: 0.5 });
  for (let i = 1; i <= 40; i++) tl.set(cd, { textContent: `47:59:${String(59 - i).padStart(2, '0')}` }, tPay + i * 0.5);

  // ---------- ACTO 2: el candado ----------
  const s2 = L(R2a).s;
  tl.to(noteW, { scale: 0.42, x: 420, y: -130, transformOrigin: '50% 50%', duration: fast(0.35), ease: 'power3.inOut' }, s2);
  const title = kinetic(ctx, s2 + 0.15, 'RANSOMWARE', 760, 86, { size: 88, color: C.accent, stroke: C.ink, hold: null });
  ctx.sfx('thud', s2 + 0.15);
  alex.expr(s2, 'doubt');
  // «secuestra»: cadenas alrededor de la carpeta
  const tChain = W(R2a, 5);
  const chains = h('rect', { x: MX - 16, y: MY - 16, width: MW + 32, height: MH + 32, rx: 34, fill: 'none', stroke: '#6B7194', 'stroke-width': 14, 'stroke-dasharray': '30 12', 'stroke-linecap': 'round' }, O.layer);
  ctx.hide(chains);
  tl.fromTo(chains, { autoAlpha: 0, attr: { 'stroke-dashoffset': 0 } }, { autoAlpha: 1, attr: { 'stroke-dashoffset': 168 }, duration: fast(0.6), ease: 'power2.out' }, tChain);
  ctx.sfx('chain', tChain);
  // «rescate»: bolsa de dinero
  const tRescue = W(R2a, 10);
  floaters(ctx, tRescue, 1180, 200, '$', { n: 6, color: C.green, size: 46, rise: 160 });
  ctx.sfx('kaching', tRescue);
  // Flashback: la falsa factura
  const s2b = L(R2b).s;
  ctx.sfx('rewind', s2b - 0.1);
  tl.set(ctx.world, { attr: { filter: 'url(#desat)' } }, s2b);
  const scan = g(ctx.over);
  for (let i = 0; i < 30; i++) h('rect', { x: 0, y: i * 30, width: 1600, height: 3, fill: C.ink, opacity: 0.12 }, scan);
  const fbTag = pill(scan, 800, 60, '⏪ VIERNES · 6:00 P. M.', { fill: C.ink, size: 30 });
  ctx.hide(scan);
  tl.set(scan, { autoAlpha: 1 }, s2b);
  if (!ctx.reduced) tl.fromTo(fbTag, { y: 0 }, { y: 4, yoyo: true, repeat: 5, duration: 0.2 }, s2b);
  tl.to([fW, chains], { autoAlpha: 0.15, duration: 0.15 }, s2b);
  tl.to(noteW, { autoAlpha: 0, duration: 0.15 }, s2b);
  alex.expr(s2b, 'relief'); // cansada el viernes
  const facW = g(O.layer);
  const fac = card(facW, 560, 250, 480, 190, { radius: 20 });
  text(fac, '📎 factura_pendiente.doc', 240, 50, { size: 28 });
  h('rect', { x: 20, y: 86, width: 440, height: 80, rx: 14, fill: C.yellow }, fac);
  text(fac, '⚠ Habilitar contenido', 150, 126, { size: 24 });
  const enable = button(fac, 370, 126, 120, 50, 'Sí', { fill: C.ink, size: 24 });
  ctx.hide(facW);
  const tFac = W(R2b, 3);
  pop(ctx, facW, tFac - 0.2, { from: 0.4 });
  const cur2 = cursor(O.layer, 1000, 560);
  ctx.hide(cur2);
  tl.set(cur2, { autoAlpha: 1 }, tFac);
  tl.to(cur2, { x: 935, y: 380, duration: 0.3, ease: 'power2.inOut' }, tFac);
  const tClick = W(R2b, 5);
  smear(ctx, enable, tClick);
  ripple(ctx, tClick, 930, 376, { color: C.ink });
  ctx.sfx('click', tClick);
  ctx.sfx('sting', tClick + 0.05, { gain: 0.7 });
  // Vuelta al lunes: candados en el beat
  const tBack = W(R2b, 7);
  out(ctx, [facW, cur2], tBack - 0.2);
  tl.set(ctx.world, { attr: { filter: 'none' } }, tBack - 0.15);
  tl.set(scan, { autoAlpha: 0 }, tBack - 0.15);
  speedLines(ctx, tBack - 0.15);
  ctx.sfx('whip', tBack - 0.2);
  tl.to([fW, chains], { autoAlpha: 1, duration: 0.15 }, tBack - 0.15);
  tl.to(noteW, { autoAlpha: 1, duration: 0.15 }, tBack - 0.15);
  alex.expr(tBack, 'fear');
  const locks = files.map((f, i) => {
    const lW = g(fW);
    const l = lock(lW, f.x, f.y - 10, { s: 0.62 });
    ctx.hide(lW);
    const t = tBack + i * 0.25;
    tl.fromTo(lW, { autoAlpha: 1, y: -220 }, { y: 0, duration: F(10), ease: 'power3.in' }, t);
    shake(ctx, t + F(10), { amp: 3, frames: 3 });
    ctx.sfx('lock', t + F(10));
    return { ...l, wrap: lW };
  });

  // ---------- ACTO 3: ¿pagar? ----------
  const s3 = L(R3a).s;
  out(ctx, title, s3);
  tl.to(noteW, { scale: 1, x: 0, y: 0, duration: fast(0.3), ease: 'power3.out' }, s3);
  tl.to([fW, chains], { autoAlpha: 0.2, duration: 0.2 }, s3);
  // «La cuenta regresiva presiona»: los dígitos se aceleran
  for (let i = 0; i < 16; i++) tl.set(cd, { textContent: `00:0${Math.max(0, 9 - Math.floor(i / 2))}:${String(59 - i * 3).padStart(2, '0')}` }, s3 + 0.1 + i * 0.09);
  ctx.sfx('heartbeat', s3);
  ctx.sfx('ticktock', s3 + 0.2);
  alex.expr(s3, 'fear').shiver(s3 + 0.2, 0.8);
  vignette(ctx, s3, L(R3b).s, { color: C.accent, max: 0.45, beat: 0.45 });
  const tPagar = W(R3a, 4);
  tl.to(noteW, { autoAlpha: 0, duration: 0.15 }, tPagar - 0.2);
  const payW = g(O.layer);
  const pay = button(payW, 800, 560, 300, 90, '💸 PAGAR', { fill: C.accent, size: 40 });
  ctx.hide(payW);
  pop(ctx, payW, tPagar - 0.1);
  pulse(ctx, pay, tPagar + 0.2, W(R3a, 12));
  alex.expr(tPagar, 'focus').arm(tPagar, 'R', -70, F(16)).lean(tPagar, 5);
  // Dos razones tachadas
  const reasons = [['No garantiza recuperar nada', W(R3a, 5)], ['Financia el delito', W(R3a, 10)]].map(([label, t], i) => {
    const r = g(O.layer, { transform: `translate(800 ${220 + i * 100})` });
    const w = label.length * 17 + 80;
    h('rect', { x: -w / 2, y: -34, width: w, height: 68, rx: 18, fill: C.white, stroke: C.ink, 'stroke-width': 5 }, r);
    text(r, '✕ ' + label, 0, 2, { size: 30, color: C.accentDark });
    const st = strike(r, -w / 2 + 20, 0, w / 2 - 20, 0, { color: C.accent, width: 8 });
    ctx.hide(r);
    pop(ctx, r, t);
    draw(ctx, st, t + 0.3, F(10));
    ctx.sfx('thud', t);
    return r;
  });
  alex.expr(W(R3a, 6), 'doubt').arm(W(R3a, 6), 'R', -30, F(10)).emote(W(R3a, 6), '?', 1);
  // El botón «PAGAR» se agrieta (trombón triste sobre el botón, nunca sobre Alex)
  const tCrack = W(R3a, 12);
  const crk = h('path', { d: 'M760 520 L790 555 L770 580 L805 605', stroke: C.ink, 'stroke-width': 6, fill: 'none' }, payW);
  draw(ctx, crk, tCrack, F(8));
  tl.to(pay, { rotation: 8, y: '+=10', transformOrigin: '50% 50%', duration: 0.6, ease: 'power2.in' }, tCrack + 0.1);
  tl.to(payW, { opacity: 0.6, duration: 0.6 }, tCrack + 0.1);
  ctx.sfx('sadTrombone', tCrack, { gain: 0.8 });
  // «No pago. Desconecto y aviso.»
  const s3b = L(R3b).s;
  out(ctx, [payW, ...reasons], s3b);
  alex.lean(s3b, 0).expr(s3b, 'determined').stand(s3b).nod(s3b + 0.35).talk(s3b, L(R3b).sp, 'tense').emote(s3b + 0.05, '!', 1);
  const tUnplug = W(R3b, 2);
  alex.arm(tUnplug, 'R', -95, F(6)).arm(tUnplug + 0.5, 'R', 0);
  const cable = g(O.base);
  h('path', { d: 'M1205 600 C1260 600 1270 700 1340 700 L1700 700', stroke: C.ink, 'stroke-width': 10, fill: 'none' }, cable);
  const plugW = g(O.base);
  const plug = g(plugW, { transform: 'translate(1205 600)' });
  h('rect', { x: -6, y: -14, width: 30, height: 28, rx: 5, fill: C.yellow, stroke: C.ink, 'stroke-width': 5 }, plug);
  tl.to(plugW, { x: 85, y: -40, rotation: 50, duration: fast(0.3), ease: 'power3.out' }, tUnplug);
  tl.to(plugW, { y: 90, duration: 0.3, ease: 'bounce.out' }, tUnplug + 0.3);
  ctx.sfx('click', tUnplug);
  const shG = g(O.layer);
  rays(ctx, shG, s3b + 0.2, 800, 330, { hold: A[3].e - s3b - 0.2, color: C.green, opacity: 0.3 });
  const sh = h('path', { d: SHAPES.note, fill: C.accent, stroke: C.ink, 'stroke-width': 8, transform: 'translate(800 330)' }, shG);
  ctx.hide(sh);
  tl.set(sh, { autoAlpha: 1 }, s3b);
  tl.to(sh, { morphSVG: SHAPES.shield, fill: C.green, duration: fast(F(18)), ease: 'back.out(1.5)' }, s3b + 0.05);
  shock(ctx, s3b + 0.2, 800, 330, { color: C.green });
  ctx.sfx('positive', s3b + 0.2);
  ctx.mode(s3b, A[3].e, 'drop');

  // ---------- ACTO 4: el superpoder 3-2-1 ----------
  const s4 = L(R4a).s;
  out(ctx, [sh, noteW], s4);
  tl.to([fW, chains], { autoAlpha: 1, duration: 0.2 }, s4);
  tl.set(tech.root, { autoAlpha: 1 }, s4);
  tl.fromTo(tech.body, { x: 380 }, { x: 0, duration: fast(0.4), ease: 'back.out(1.4)' }, s4);
  tech.expr(s4, 'happy').wave(s4 + 0.3).idle(s4, ctx.end);
  ctx.sfx('whoosh', s4);
  tl.to(chains, { autoAlpha: 0, scale: 1.1, transformOrigin: '50% 50%', duration: 0.3 }, s4 + 0.2);
  ctx.sfx('shatter', s4 + 0.2, { gain: 0.5 });
  locks.forEach((l, i) => {
    const t = s4 + 0.35 + i * 0.22;
    tl.to(l.shackle, { y: -16, rotation: -25, transformOrigin: '100% 100%', duration: F(6) }, t);
    tl.to(l.wrap, { autoAlpha: 0, y: -30, duration: 0.25 }, t + 0.15);
    tl.set(files[i].label, { textContent: files[i].name, fill: C.ink }, t + 0.1);
    tl.to(files[i].inner, { opacity: 1, duration: 0.1 }, t + 0.1);
    ctx.sfx('unlock', t);
  });
  sparkles(ctx, s4 + 1.2, 860, 300, { n: 18, radius: 300 });
  ctx.sfx('sparkle', s4 + 1.2);
  alex.expr(s4 + 0.4, 'relief').blink(s4 + 0.45, 10);
  // 3 · 2 · 1
  const s4b = L(R4b).s;
  out(ctx, fW, s4b);
  const nums = [['3', C.primary, 2, 560], ['2', C.yellow, 3, 820], ['1', C.green, 4, 1080]];
  nums.forEach(([n, col, w, x]) => {
    kinetic(ctx, W(R4b, w), n, x, 170, { size: 150, color: col, stroke: C.ink, hold: null });
    ctx.sfx('thud', W(R4b, w));
  });
  const items = [];
  const c3 = g(O.layer, { transform: 'translate(560 360)' });
  [-50, 0, 50].forEach((dx, i) => fileIcon(c3, dx, i === 1 ? -10 : 0, '', { s: 0.6, color: cols[i] }));
  pill(c3, 0, 95, '3 copias', { size: 24, fill: C.primary });
  items.push([c3, W(R4b, 5)]);
  const c2 = g(O.layer, { transform: 'translate(820 360)' });
  drive(c2, -60, 0, { s: 0.6 });
  cloud(c2, 60, 0, { s: 0.6 });
  pill(c2, 0, 95, '2 medios', { size: 24, fill: C.ink });
  items.push([c2, W(R4b, 7)]);
  const c1 = g(O.layer, { transform: 'translate(1080 360)' });
  drive(c1, 0, 0, { s: 0.7, color: C.green });
  h('path', { d: 'M42 0 L80 0', stroke: C.ink, 'stroke-width': 7 }, c1);
  const cutR = h('path', { d: 'M100 0 L130 0', stroke: C.ink, 'stroke-width': 7 }, c1);
  pill(c1, 0, 95, '1 desconectada', { size: 24, fill: C.green });
  items.push([c1, W(R4b, 11)]);
  items.forEach(([el, t]) => {
    ctx.hide(el);
    pop(ctx, el, t);
    ctx.sfx('ding', t + 0.05, { gain: 0.8 });
  });
  if (!ctx.reduced) tl.to(cutR, { x: 14, rotation: 20, duration: 0.3, ease: 'back.out(3)' }, W(R4b, 12));
  ctx.sfx('zap', W(R4b, 12), { gain: 0.6 });
  // Cierre
  const tEnd = L(R4b).sp;
  alex.expr(tEnd, 'proud').stand(tEnd).arm(tEnd, 'L', 160).arm(tEnd + 0.9, 'L', 0).wink(tEnd + 0.3);
  tech.arm(tEnd, 'L', 140).arm(tEnd + 0.9, 'L', 0);
  confetti(ctx, tEnd, { x0: 820 });
  ctx.sfx('chord', tEnd + 0.05);
  ctx.sfx('tada', tEnd + 0.1, { gain: 0.6 });
  const fin = pill(O.layer, 820, 520, 'RESPALDA · ACTUALIZA · AVISA', { fill: C.accent, size: 34 });
  ctx.hide(fin);
  pop(ctx, fin, tEnd + 0.1);
}
