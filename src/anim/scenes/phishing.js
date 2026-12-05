// Phishing — reel de 30 s en 4 actos. Tiempos anclados a la locución (ctx.L / ctx.W).
import { h, g, C, text } from '../svg.js';
import { phone, card, button, notification, pill, checkMark, SHAPES } from '../props.js';
import { makeCharacter } from '../rig.js';
import {
  pop, out, impact, shock, shake, smear, draw, burst, kinetic, glitch, confetti, sparkles, camera, freeze, scene, pulse, F,
  vignette, speedLines, emote, floaters, rain, ripple, shine, rays, motes, typeText, coin,
} from '../vfx.js';
import { setupOffice, cursor, colorBg, signalTag, fish, giftBox, magnifier, callBubble, dome } from './common.js';

export function build(ctx) {
  const { tl, A, W, L } = ctx;
  const P1a = 'vo-phishing-a1-01', P1b = 'vo-phishing-a1-02';
  const P2a = 'vo-phishing-a2-01', P2b = 'vo-phishing-a2-02';
  const P3a = 'vo-phishing-a3-01', P3b = 'vo-phishing-a3-02', P3c = 'vo-phishing-a3-03';
  const P4a = 'vo-phishing-a4-01', P4b = 'vo-phishing-a4-02';
  const fast = (d) => (ctx.reduced ? 0.01 : d);

  // ---------- Oficina (actos 2–4) ----------
  const O = setupOffice(ctx, { alexX: 390, lapX: 1000 });
  const MX = 500, MY = 70; // posición del correo
  const alex = O.alex;
  alex.idle(A[2].s, ctx.end);
  motes(ctx, O.bg, A[2].s, ctx.end, { n: 14, seed: 21 });
  // Compañeros (aparecen al final)
  const mates = [
    makeCharacter(ctx, O.people, { x: 690, y: 740, scale: 0.78, color: C.purple, hair: 'spiky', tie: C.yellow, seed: 31 }),
    makeCharacter(ctx, O.people, { x: 1330, y: 740, scale: 0.8, color: C.yellow, hair: 'bun', tie: C.primary, seed: 41 }),
  ];
  mates.forEach((m) => ctx.hide(m.root));
  ctx.hide(O.deskG.querySelector('.desk-mug'));

  // ---------- ACTO 1: el anzuelo ----------
  const a1 = g(ctx.world);
  scene(ctx, a1, 0, A[1].e);
  colorBg(a1, C.primary);
  motes(ctx, a1, 0, A[1].e, { n: 18, seed: 5, opacity: 0.35 });
  const ph = phone(a1, 800, 520, 2.3);
  const notif = notification(a1, 800, 250, 'RR. HH. · NubeCorp', '¡Ganaste un bono! Reclámalo ya', { icon: '🎁' });
  ctx.hide(notif);
  const t0 = L(P1a).s;
  if (!ctx.reduced) tl.to(ph, { keyframes: [{ rotation: -4 }, { rotation: 4 }, { rotation: -3 }, { rotation: 3 }, { rotation: 0 }], duration: 0.4, transformOrigin: '50% 50%' }, t0);
  ctx.sfx('vibrate', t0);
  pop(ctx, notif, t0 + 0.12, { from: 0.2, y: 80 });
  impact(ctx, t0 + 0.12 + F(2), 800, 250, { r: 90, color: C.yellow });
  shake(ctx, t0 + 0.14, { amp: 5 });
  speedLines(ctx, t0 + 0.12, { x: 800, y: 260 });
  ctx.sfx('notif', t0 + 0.12);
  ctx.sfx('boom', t0 + 0.14);
  // «un bono»: lluvia de monedas
  const tBono = W(P1a, 2);
  rain(ctx, tBono, coin, { n: 16, x0: 320, x1: 1280, size: 54 });
  ctx.sfx('coins', tBono);
  ctx.sfx('kaching', tBono + 0.05);
  // «Tienes una hora»: reloj con prisa
  const clock = g(a1, { transform: 'translate(1150 560)' });
  h('circle', { r: 70, fill: C.white, stroke: C.ink, 'stroke-width': 10 }, clock);
  const hand = h('path', { d: 'M0 0 V-46', stroke: C.accent, 'stroke-width': 10, 'stroke-linecap': 'round' }, clock);
  h('circle', { r: 9, fill: C.ink }, clock);
  ctx.hide(clock);
  const tHour = W(P1a, 3);
  pop(ctx, clock, tHour);
  tl.to(hand, { rotation: 1080, svgOrigin: '0 0', duration: 2.2, ease: 'power1.in' }, tHour);
  pulse(ctx, clock, tHour + 0.3, W(P1a, 8), { amount: 1.12 });
  kinetic(ctx, tHour + 0.05, '¡1 HORA!', 1150, 690, { size: 64, color: C.yellow, stroke: C.ink, hold: 1.6, rot: -6 });
  ctx.sfx('ticktock', tHour);
  // «¿Suena demasiado bien?»: congelado con disco rayado
  const tToo = W(P1a, 8);
  freeze(ctx, tToo, 0.7);
  ctx.quiet(tToo, tToo + 0.6);
  ctx.sfx('scratch', tToo);
  kinetic(ctx, tToo + 0.08, '¿DEMASIADO BIEN? 🤔', 800, 110, { size: 58, color: C.white, stroke: C.ink, hold: 0.9, rot: -2 });
  // «Así pesca el phishing»: el mar, el anzuelo con regalo y los peces
  const s1b = L(P1b).s;
  out(ctx, [notif, ph, clock], s1b - 0.1);
  const sea = g(a1);
  h('rect', { x: -400, y: -200, width: 2400, height: 1300, fill: C.primaryDark }, sea);
  for (let i = 0; i < 5; i++) h('path', { d: `M-200 ${140 + i * 150} q100 -26 200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0 t200 0`, stroke: C.white, 'stroke-width': 4, fill: 'none', opacity: 0.12 }, sea);
  ctx.hide(sea);
  tl.to(sea, { autoAlpha: 1, duration: 0.3 }, s1b - 0.15);
  ctx.sfx('bubbles', s1b);
  const lineEl = h('path', { d: 'M800 -20 L800 330', stroke: C.white, 'stroke-width': 5 }, a1);
  draw(ctx, lineEl, s1b, F(14));
  const hookW = g(a1);
  const hookG = g(hookW, { transform: 'translate(800 420) scale(0.9)' });
  h('path', { d: SHAPES.hook, fill: '#DADFF7', stroke: C.ink, 'stroke-width': 7, 'stroke-linejoin': 'round' }, hookG);
  ctx.hide(hookW);
  tl.fromTo(hookW, { autoAlpha: 1, y: -400 }, { y: 0, duration: fast(0.5), ease: 'bounce.out' }, s1b);
  const baitW = g(a1);
  const bait = giftBox(baitW, 726, 470, { s: 0.9, label: 'BONO' });
  ctx.hide(baitW);
  tl.fromTo(baitW, { autoAlpha: 1, y: -400 }, { y: 0, duration: fast(0.5), ease: 'bounce.out' }, s1b + 0.05);
  if (!ctx.reduced) tl.to([hookW, baitW], { rotation: 4, transformOrigin: '50% 0%', yoyo: true, repeat: 5, duration: 0.5, ease: 'sine.inOut' }, s1b + 0.6);
  const fishes = [[C.yellow, 300, 600, 0.9], [C.accent, 220, 420, 0.7], [C.teal, 1350, 640, 0.8]].map(([col, x, y, s], i) => {
    const f = fish(a1, x, y, { color: col, s, flip: i === 2 });
    ctx.hide(f);
    const tx = i === 2 ? 900 : 560 + i * 20;
    tl.fromTo(f, { autoAlpha: 1, x: i === 2 ? 1750 : -150 }, { x: tx, duration: fast(1.6), ease: 'sine.inOut' }, s1b + 0.4 + i * 0.25);
    if (!ctx.reduced) tl.to(f, { y: '-=14', yoyo: true, repeat: 5, duration: 0.3, ease: 'sine.inOut' }, s1b + 0.4 + i * 0.25);
    return f;
  });
  emote(ctx, a1, W(P1b, 4), 620, 470, '♥', { hold: 1 });
  ctx.sfx('heart', W(P1b, 4));
  // Título PHISHING
  const tTitle = W(P1b, 3);
  const title = kinetic(ctx, tTitle, 'PHISHING', 800, 690, { size: 112, color: C.white, stroke: C.ink, hold: null });
  burst(ctx, tTitle + 0.2, 520, 640, 560, 100, { color: C.yellow, parent: a1 });
  ctx.sfx('thud', tTitle);
  // «disfrazado de algo conocido»: la etiqueta NubeCorp se pega al cebo
  const tMask = W(P1b, 6);
  const sticker = pill(a1, 726, 430, '☁ NubeCorp', { fill: C.white, color: C.primary, size: 26 });
  ctx.hide(sticker);
  tl.fromTo(sticker, { autoAlpha: 1, scale: 2.6, rotation: -20, transformOrigin: '50% 50%' }, { scale: 1, rotation: -8, duration: fast(F(10)), ease: 'power4.in' }, tMask);
  impact(ctx, tMask + F(10), 726, 430, { r: 50, color: C.white });
  ctx.sfx('thud', tMask + F(10));
  kinetic(ctx, tMask + 0.25, 'DISFRAZADO', 1150, 300, { size: 54, color: C.yellow, stroke: C.ink, hold: 0.9, rot: 6 });
  // Transición: whip zoom hacia la oficina
  ctx.sfx('whip', A[1].e - 0.22);
  speedLines(ctx, A[1].e - 0.2);
  out(ctx, [title, ...fishes], A[1].e - 0.2, 0.1);
  if (!ctx.reduced) tl.to(a1, { scale: 3, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.22, ease: 'power3.in' }, A[1].e - 0.22);

  // ---------- ACTO 2: todo se ve oficial ----------
  const s2 = L(P2a).s;
  alex.expr(s2, 'excited', F(6)).hop(s2 + 0.1, 16).arm(s2 + 0.05, 'L', 150).arm(s2 + 0.05, 'R', -150).arm(s2 + 0.9, 'L', 0).arm(s2 + 0.9, 'R', 0);
  alex.talk(s2 + 0.05, L(P2a).sp, 'big').emote(s2 + 0.1, '♥', 1.3);
  floaters(ctx, s2 + 0.2, 390, 420, '♥', { n: 7, color: C.accent });
  sparkles(ctx, s2 + 0.15, 390, 420, { n: 16 });
  ctx.sfx('kaching', s2 + 0.1);
  ctx.sfx('heart', s2 + 0.3);

  // Correo
  const mailW = g(O.layer);
  const mail = card(mailW, MX, MY, 740, 430, { radius: 26 });
  ctx.hide(mailW);
  const ann = g(O.layer); // anotaciones del acto 3
  h('rect', { x: 0, y: 0, width: 740, height: 70, rx: 26, fill: C.primary }, mail);
  h('rect', { x: 0, y: 44, width: 740, height: 26, fill: C.primary }, mail);
  text(mail, '✉  Bandeja de entrada', 30, 36, { size: 28, color: C.white, anchor: 'start' });
  text(mail, 'De:', 30, 108, { size: 26, color: C.ink2, anchor: 'start', weight: 700 });
  text(mail, 'RR. HH. NubeCorp', 84, 108, { size: 26, anchor: 'start' });
  text(mail, '<rrhh@nubec0rp-bonos.example>', 326, 108, { size: 22, anchor: 'start', weight: 600, color: C.ink2 });
  text(mail, 'Asunto: ¡Tu bono te espera! ⏰ Vence en 1 hora', 30, 150, { size: 26, anchor: 'start', weight: 700 });
  h('rect', { x: 30, y: 172, width: 680, height: 3, fill: C.wall2 }, mail);
  const logo = g(mail, { transform: 'translate(110 250)' });
  h('path', { d: 'M-50 22 C-72 22 -72 -8 -48 -10 C-46 -38 -6 -44 4 -22 C14 -40 46 -34 44 -8 C66 -6 68 22 46 22 Z', fill: C.primary }, logo);
  text(logo, 'NubeCorp', 0, 52, { size: 22, color: C.primary });
  ctx.hide(logo);
  [0, 1, 2].forEach((i) => h('rect', { x: 200, y: 222 + i * 26, width: 470 - i * 90, height: 12, rx: 6, fill: C.wall2 }, mail));
  const btn = button(mail, 370, 365, 360, 76, 'RECLAMAR AHORA', { size: 32 });
  ctx.hide(btn);
  const timer = g(mail, { transform: 'translate(640 365)' });
  h('rect', { x: -66, y: -26, width: 132, height: 52, rx: 12, fill: C.ink }, timer);
  const timerTxt = text(timer, '59:59', 0, 2, { size: 32, color: C.yellow, family: 'ui-monospace, Consolas, monospace' });
  ctx.hide(timer);

  const sb = L(P2b).s;
  pop(ctx, mailW, sb - 0.25, { from: 0.6, y: 60 });
  ctx.sfx('pop', sb - 0.25);
  alex.expr(sb, 'focus').lean(sb, 6).read(sb, 1.5);
  pop(ctx, logo, W(P2b, 0));
  ctx.sfx('click', W(P2b, 0));
  sparkles(ctx, W(P2b, 0) + 0.1, MX + 110, MY + 250, { n: 8, radius: 90, color: C.white });
  const tBtn = W(P2b, 2);
  pop(ctx, btn, tBtn);
  shine(ctx, mail, tBtn + 0.25, 190, 327, 360, 76, { rx: 38 });
  ctx.sfx('click', tBtn);
  pop(ctx, timer, tBtn + 0.15);
  ctx.sfx('ticktock', tBtn + 0.1);
  pulse(ctx, btn, tBtn + 0.3, L(P3a).s);
  for (let i = 1; i <= 14; i++) tl.set(timerTxt, { textContent: `59:${String(59 - i).padStart(2, '0')}` }, tBtn + 0.2 + i * 0.5);
  alex.expr(tBtn, 'excited').arm(tBtn + 0.2, 'R', -60, F(14));
  // «Y detrás»: página falsa que pide la contraseña
  const tPage = W(P2b, 4);
  const login = card(O.layer, 900, 150, 400, 330, { radius: 22 });
  ctx.hide(login);
  text(login, 'NubeCorp · Iniciar sesión', 200, 44, { size: 24, color: C.primary });
  h('rect', { x: 30, y: 84, width: 340, height: 54, rx: 12, fill: C.bg, stroke: C.wall2, 'stroke-width': 3 }, login);
  const userTxt = text(login, '', 46, 112, { size: 22, anchor: 'start', weight: 600, color: C.ink2 });
  h('rect', { x: 30, y: 154, width: 340, height: 54, rx: 12, fill: C.bg, stroke: C.wall2, 'stroke-width': 3 }, login);
  const stars = text(login, '', 46, 184, { size: 30, anchor: 'start' });
  button(login, 200, 262, 220, 58, 'Entrar', { fill: C.primary, size: 26 });
  tl.to(mailW, { x: -110, scale: 0.85, transformOrigin: '50% 50%', duration: fast(0.3), ease: 'power3.inOut' }, tPage - 0.2);
  pop(ctx, login, tPage, { from: 0.5 });
  ctx.sfx('whoosh', tPage - 0.15);
  const tTyped = typeText(ctx, userTxt, 'alex@nubecorp.example', tPage + 0.2, { cps: 40 });
  ctx.sfx('typing', tPage + 0.2);
  alex.tap(tPage + 0.2, 6);
  for (let i = 1; i <= 8; i++) tl.set(stars, { textContent: '•'.repeat(i) }, tTyped + i * 0.06);
  // «roba tu contraseña»: los datos vuelan a la sombra
  const tSteal = W(P2b, 9);
  const thiefW = g(O.layer);
  const thief = g(thiefW, { transform: 'translate(1330 620)' });
  h('path', { d: 'M-64 70 C-74 -10 -54 -88 0 -92 C54 -88 74 -10 64 70 Z', fill: C.ink, opacity: 0.92 }, thief);
  const eyesT = g(thief);
  h('ellipse', { cx: -18, cy: -44, rx: 10, ry: 6, fill: C.yellow }, eyesT);
  h('ellipse', { cx: 18, cy: -44, rx: 10, ry: 6, fill: C.yellow }, eyesT);
  h('path', { d: 'M-18 -10 Q0 4 18 -10', stroke: C.yellow, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, thief);
  ctx.hide(thiefW);
  tl.fromTo(thiefW, { autoAlpha: 1, y: 160 }, { y: 0, duration: fast(0.35), ease: 'back.out(1.6)' }, tSteal - 0.5);
  for (let i = 0; i < 8; i++) {
    const d = text(O.layer, i % 2 ? '•' : '🔑', 960 + i * 16, 344, { size: i % 2 ? 46 : 30, color: C.accent });
    ctx.hide(d);
    tl.fromTo(d, { autoAlpha: 1, x: 0, y: 0 }, { x: 1330 - 960 - i * 16, y: 240, duration: fast(0.5), ease: 'power2.in' }, tSteal + i * 0.05);
    tl.to(d, { autoAlpha: 0, duration: 0.05 }, tSteal + 0.5 + i * 0.05);
  }
  ctx.sfx('rwhoosh', tSteal - 0.05);
  ctx.sfx('laugh', tSteal + 0.5);
  if (!ctx.reduced) tl.to(eyesT, { scaleY: 0.3, transformOrigin: '50% 50%', yoyo: true, repeat: 1, duration: 0.1 }, tSteal + 0.6);
  vignette(ctx, tSteal, A[2].e, { color: C.accent, max: 0.45 });

  // ---------- ACTO 3: hagamos zoom ----------
  const s3 = L(P3a).s;
  ctx.sfx('scratch', s3);
  ctx.quiet(s3, s3 + 0.55);
  freeze(ctx, s3, 0.5);
  out(ctx, [login, thiefW], s3 + 0.3);
  tl.to(mailW, { x: 0, scale: 1, duration: fast(0.3), ease: 'power3.out' }, s3 + 0.35);
  camera(ctx, s3 + 0.45, MX + 370, MY + 230, 1.2, { dur: F(18) });
  alex.arm(s3, 'R', 0).expr(s3 + 0.1, 'doubt').emote(s3 + 0.15, '?', 1.4);
  const mag = magnifier(ann, 1500, 700, { s: 0.9 });
  ctx.hide(mag.root);
  tl.set(mag.root, { autoAlpha: 1 }, s3 + 0.3);
  tl.to(mag.root, { x: MX + 640, y: MY + 365, duration: fast(0.35), ease: 'back.out(1.4)' }, s3 + 0.3);
  smear(ctx, mag.root, s3 + 0.3);
  ctx.sfx('whoosh', s3 + 0.3);
  // Señal 1: prisa
  const tPrisa = Math.max(W(P3b, 0), s3 + 0.8);
  burst(ctx, tPrisa, MX + 574, MY + 339, 132, 52, { color: C.accent, parent: ann });
  signalTag(ctx, ann, tPrisa, MX + 640, MY + 445, '1 · PRISA');
  ctx.sfx('thud', tPrisa);
  // Señal 2: un cero en el remitente
  const tCero = W(P3b, 2);
  tl.to(mag.root, { x: MX + 470, y: MY + 108, duration: fast(0.25), ease: 'power3.inOut' }, tCero - 0.25);
  burst(ctx, tCero, MX + 322, MY + 92, 360, 34, { color: C.accent, parent: ann });
  kinetic(ctx, tCero + 0.05, '¿nubec0rp?', 1190, 150, { size: 54, color: C.accent, hold: 1.2, rot: -6 });
  glitch(ctx, tCero, { frames: 12 });
  impact(ctx, tCero + F(1), 1000, 330, { r: 60 });
  signalTag(ctx, ann, tCero + 0.1, MX + 120, MY - 40, '2 · REMITENTE');
  ctx.sfx('boom', tCero);
  ctx.sfx('glitch', tCero + 0.02);
  // Señal 3: el enlace no es de la empresa
  const tLink = W(P3b, 7);
  out(ctx, mag.root, tLink - 0.3);
  const cur = cursor(ann, 1200, 620);
  ctx.hide(cur);
  tl.set(cur, { autoAlpha: 1 }, tLink - 0.35);
  tl.to(cur, { x: MX + 390, y: MY + 370, duration: fast(0.3), ease: 'power2.inOut' }, tLink - 0.35);
  const tip = g(ann, { transform: `translate(${MX + 370} ${MY + 445})` });
  h('rect', { x: -230, y: -26, width: 460, height: 52, rx: 10, fill: C.ink }, tip);
  text(tip, 'http://nubec0rp-bonos.example/login', 0, 2, { size: 22, color: C.yellow, family: 'ui-monospace, Consolas, monospace', weight: 700 });
  ctx.hide(tip);
  pop(ctx, tip, tLink);
  burst(ctx, tLink + 0.1, MX + 140, MY + 419, 460, 52, { color: C.accent, parent: ann });
  signalTag(ctx, ann, tLink + 0.15, MX + 30, MY + 520, '3 · ENLACE');
  ctx.sfx('error', tLink + 0.05);
  alex.expr(tLink, 'focus').emote(tLink + 0.1, '!', 1.1);
  // «Uy… ni un clic.»
  const s3c = L(P3c).s;
  camera(ctx, s3c - 0.15, 800, 450, 1, { dur: F(16) });
  out(ctx, ann, s3c - 0.1);
  alex.lean(s3c, 0).expr(s3c, 'shock', F(4)).talk(s3c, L(P3c).sp, 'tense');
  const tNo = W(P3c, 1);
  tl.to(mailW, { scale: 0.001, autoAlpha: 0, transformOrigin: '50% 50%', duration: ctx.reduced ? 0.15 : 0.25, ease: 'back.in(2)' }, tNo);
  alex.expr(tNo, 'determined').stand(tNo + 0.05).nod(tNo + 0.35);
  const shieldG = g(O.layer);
  rays(ctx, shieldG, tNo + 0.3, 820, 330, { hold: L(P4a).s - tNo - 0.3 });
  const shield = h('path', { d: SHAPES.hook, fill: C.accent, stroke: C.ink, 'stroke-width': 8, transform: 'translate(820 330) scale(1.1)' }, shieldG);
  ctx.hide(shield);
  pop(ctx, shield, tNo + 0.1);
  tl.to(shield, { morphSVG: SHAPES.shield, fill: C.green, duration: fast(F(18)), ease: 'back.out(1.6)' }, tNo + 0.3);
  shock(ctx, tNo + 0.4, 820, 330, { color: C.green });
  sparkles(ctx, tNo + 0.45, 820, 330, { n: 16, radius: 220 });
  ctx.sfx('whoosh', tNo + 0.25);
  ctx.sfx('positive', tNo + 0.4);
  ctx.mode(tNo + 0.4, A[3].e, 'drop');

  // ---------- ACTO 4: pausa, verifica, reporta ----------
  const s4 = L(P4a).s;
  out(ctx, shield, s4);
  alex.expr(s4, 'happy');
  // Verifica por otro canal: llamada a TI
  const ph2 = g(O.layer, { transform: 'translate(560 430)' });
  const phInner = phone(ph2, 0, 0, 0.9);
  text(phInner, '📞', 0, -10, { size: 40 });
  ctx.hide(ph2);
  pop(ctx, ph2, s4, { from: 0.3 });
  alex.arm(s4, 'R', -130, F(10));
  ctx.sfx('ring', s4 + 0.1);
  const call = callBubble(ctx, O.layer, 1180, 250, { label: 'TI' });
  ctx.hide(call.root);
  const tCall = W(P4a, 2);
  pop(ctx, call.root, tCall - 0.2, { from: 0.3 });
  call.tech.wave(tCall).nod(tCall + 0.9);
  const chk1 = checkMark(O.layer, 690, 320, { s: 0.9 });
  draw(ctx, chk1.path, W(P4a, 3), F(14));
  ctx.sfx('ding', W(P4a, 3));
  alex.expr(W(P4a, 3), 'relief').blink(W(P4a, 3) + 0.1, 10);
  // Reporta el correo
  const tRep = W(P4a, 5);
  out(ctx, [call.root, ph2], tRep - 0.15);
  alex.arm(tRep - 0.2, 'R', 0);
  const repBtn = pill(O.layer, 1150, 200, '⚑ Reportar phishing', { fill: C.accent, size: 30 });
  ctx.hide(repBtn);
  pop(ctx, repBtn, tRep - 0.15);
  const env = h('path', { d: SHAPES.envelope, fill: C.yellow, stroke: C.ink, 'stroke-width': 8, transform: 'translate(1000 480) scale(0.6)' }, O.layer);
  ctx.hide(env);
  tl.set(env, { autoAlpha: 1 }, tRep);
  tl.to(env, { x: 1150, y: 200, scale: 0.25, rotation: 20, duration: fast(0.35), ease: 'power3.in' }, tRep);
  tl.to(env, { autoAlpha: 0, duration: 0.05 }, tRep + 0.35);
  ripple(ctx, tRep + 0.35, 1150, 200, { color: C.accent });
  ctx.sfx('whoosh', tRep);
  ctx.sfx('success', tRep + 0.35);
  const chk2 = checkMark(O.layer, 1350, 200, { s: 0.7 });
  draw(ctx, chk2.path, tRep + 0.35, F(12));
  // «Gracias al reporte, nadie más cae»: cúpula que protege al equipo
  const s4b = L(P4b).s;
  out(ctx, [repBtn, chk1.root, chk2.root], s4b - 0.1);
  mates.forEach((m, i) => {
    const t = s4b + 0.1 + i * 0.15;
    m.show(t);
    if (!ctx.reduced) tl.fromTo(m.body, { y: 200 }, { y: 0, duration: 0.35, ease: 'back.out(1.6)' }, t);
    m.expr(t, 'happy').idle(t, ctx.end);
    ctx.sfx('boing', t, { gain: 0.6 });
  });
  const dm = dome(O.layer, 860, 690, 620, 560);
  draw(ctx, dm, s4b + 0.3, F(20));
  ctx.sfx('riser', s4b + 0.1);
  const tBounce = W(P4b, 3);
  [[1560, 160], [1560, 360], [140, 160]].forEach(([x, y], i) => {
    const e = h('path', { d: SHAPES.envelope, fill: C.accent, stroke: C.ink, 'stroke-width': 8, transform: `translate(${x} ${y}) scale(0.4)` }, O.layer);
    ctx.hide(e);
    const t = tBounce + i * 0.15;
    const hx = i === 2 ? 330 : 1340, hy = y + 80;
    tl.set(e, { autoAlpha: 1 }, t - 0.25);
    tl.to(e, { x: hx, y: hy, duration: fast(0.25), ease: 'power2.in' }, t - 0.25);
    tl.to(e, { autoAlpha: 0, scale: 0.6, duration: 0.1 }, t);
    sparkles(ctx, t, hx, hy, { n: 8, radius: 70, color: C.accent });
    ctx.sfx(i === 1 ? 'shatter' : 'bonk', t, { gain: 0.7 });
  });
  alex.expr(tBounce, 'proud');
  // Lema: PAUSA · VERIFICA · REPORTA (micro silencio antes)
  const tLema = W(P4b, 6);
  ctx.quiet(tLema - 0.3, tLema);
  tl.to(dm, { autoAlpha: 0, duration: 0.2 }, tLema - 0.25);
  const lema = [['PAUSA', C.yellow], ['VERIFICA', C.white], ['REPORTA', C.green]];
  lema.forEach(([w, col], i) => {
    const t = W(P4b, 6 + i);
    kinetic(ctx, t, w, 1040, 170 + i * 115, { size: 92, color: col, stroke: C.ink, hold: null, rot: i % 2 ? 3 : -3 });
    ctx.sfx('thud', t);
  });
  const tEnd = L(P4b).sp;
  alex.wink(tEnd + 0.1);
  mates.forEach((m, i) => m.hop(tEnd + i * 0.1, 14).arm(tEnd, 'L', 150).arm(tEnd + 0.7, 'L', 0));
  confetti(ctx, tEnd, { x0: 900 });
  ctx.sfx('chord', tEnd);
  ctx.sfx('tada', tEnd + 0.05, { gain: 0.6 });
}
