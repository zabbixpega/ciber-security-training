// Infografías animadas de las lecturas. Se insertan con una línea `::: grafico {id}` en lectura.md.
// Son HTML (texto real, legible en móvil y por lectores de pantalla) con animación GSAP al entrar en pantalla.
import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(DrawSVGPlugin);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Pequeñas ilustraciones SVG reutilizables (decorativas).
const SVG = {
  bug: (c = '#FF4D6D', extra = '') => `<svg viewBox="-70 -80 140 150" aria-hidden="true"><g stroke="#1B1F3B" stroke-width="6" stroke-linecap="round">
    <path d="M-30 -18 L-52 -28 M-30 0 L-52 -10 M-30 18 L-52 8 M30 -18 L52 -28 M30 0 L52 -10 M30 18 L52 8 M-12 -40 L-22 -62 M12 -40 L22 -62" fill="none"/></g>
    <circle cx="-22" cy="-64" r="6" fill="#1B1F3B"/><circle cx="22" cy="-64" r="6" fill="#1B1F3B"/>
    <ellipse rx="36" ry="44" fill="${c}" stroke="#1B1F3B" stroke-width="6"/>
    <ellipse cx="-13" cy="-18" rx="9" ry="11" fill="#fff"/><ellipse cx="13" cy="-18" rx="9" ry="11" fill="#fff"/>
    <circle cx="-10" cy="-16" r="5" fill="#1B1F3B"/><circle cx="16" cy="-16" r="5" fill="#1B1F3B"/>
    <path d="M-24 -32 L-4 -26 M24 -32 L4 -26 M-10 18 Q0 26 10 18" stroke="#1B1F3B" stroke-width="5" fill="none" stroke-linecap="round"/>${extra}</svg>`,
  lock: (c = '#FF4D6D') => `<svg viewBox="-60 -80 120 150" aria-hidden="true"><path class="shackle" d="M-30 -10 L-30 -38 A30 30 0 0 1 30 -38 L30 -10" fill="none" stroke="#1B1F3B" stroke-width="12" stroke-linecap="round"/>
    <rect x="-46" y="-14" width="92" height="76" rx="14" fill="${c}" stroke="#1B1F3B" stroke-width="6"/><circle cy="18" r="9" fill="#1B1F3B"/><rect x="-4" y="20" width="8" height="20" rx="4" fill="#1B1F3B"/></svg>`,
  file: (c = '#5B6CFF') => `<svg viewBox="-46 -58 92 116" aria-hidden="true"><path d="M-40 -52 L18 -52 L40 -30 L40 52 L-40 52 Z" fill="#fff" stroke="#1B1F3B" stroke-width="5" stroke-linejoin="round"/>
    <path d="M18 -52 L18 -30 L40 -30" fill="none" stroke="#1B1F3B" stroke-width="5" stroke-linejoin="round"/><rect x="-26" y="-20" width="52" height="30" rx="5" fill="${c}"/>
    <rect x="-26" y="22" width="44" height="6" rx="3" fill="#D6DAFF"/><rect x="-26" y="34" width="44" height="6" rx="3" fill="#D6DAFF"/></svg>`,
  drive: (c = '#2EC4B6', cut = false) => `<svg viewBox="-70 -50 ${cut ? 210 : 140} 100" aria-hidden="true"><rect x="-60" y="-40" width="120" height="80" rx="16" fill="${c}" stroke="#1B1F3B" stroke-width="6"/>
    <circle cx="36" cy="18" r="7" fill="#fff"/><rect x="-40" y="-20" width="56" height="8" rx="4" fill="#fff" opacity=".6"/>
    ${cut ? '<path d="M60 0 H92" stroke="#B4B8E0" stroke-width="7" stroke-linecap="round"/><path class="cut" d="M108 0 H136" stroke="#B4B8E0" stroke-width="7" stroke-linecap="round"/><path d="M96 -14 L104 14" stroke="#FF4D6D" stroke-width="6" stroke-linecap="round"/>' : ''}</svg>`,
  cloud: (c = '#5B6CFF') => `<svg viewBox="-95 -65 190 110" aria-hidden="true"><path d="M-60 30 C-90 30 -90 -12 -58 -14 C-56 -50 -6 -60 6 -30 C20 -52 60 -44 58 -10 C88 -8 90 30 60 30 Z" fill="${c}" stroke="#1B1F3B" stroke-width="6" stroke-linejoin="round"/></svg>`,
  laptop: () => `<svg viewBox="-130 -150 260 170" aria-hidden="true"><rect x="-110" y="-140" width="220" height="140" rx="12" fill="#1B1F3B"/>
    <rect x="-98" y="-128" width="196" height="116" rx="6" fill="#F7F8FF"/><path d="M-124 2 L124 2 L136 14 L-136 14 Z" fill="#B8BDEB"/>
    <path class="ig-pulse" d="M-40 -70 L-14 -44 L40 -98" fill="none" stroke="#22C55E" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

const GRAPHICS = {
  // ---------------- Phishing ----------------
  'phishing-canales': {
    title: 'Por dónde llega el anzuelo',
    caption: 'El mismo engaño cambia de canal: correo, SMS, llamada o mensajería.',
    html: () => `
      <div class="ig-hub">
        <div class="hub-center" aria-hidden="true"><span>🎣</span><b>Phishing</b></div>
        ${[['✉️', 'Correo', 'phishing'], ['💬', 'SMS', 'smishing'], ['📞', 'Llamada', 'vishing'], ['📱', 'Mensajería y redes', 'chats y perfiles falsos']].map(([i, t, s], n) => `
          <div class="hub-node n${n}"><span class="hub-ico" aria-hidden="true">${i}</span><b>${t}</b><small>${s}</small></div>`).join('')}
        <svg class="hub-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M50 50 L18 22"/><path d="M50 50 L82 22"/><path d="M50 50 L18 78"/><path d="M50 50 L82 78"/></svg>
      </div>`,
    animate: (el, tl) => {
      tl.from(el.querySelector('.hub-center'), { scale: 0, rotation: -20, duration: 0.5, ease: 'back.out(2)' })
        .from(el.querySelectorAll('.hub-lines path'), { drawSVG: 0, duration: 0.5, stagger: 0.1 }, '-=0.1')
        .from(el.querySelectorAll('.hub-node'), { scale: 0.4, autoAlpha: 0, duration: 0.45, stagger: 0.12, ease: 'back.out(2)' }, '-=0.4')
        .to(el.querySelector('.hub-center span'), { rotation: 14, yoyo: true, repeat: 3, duration: 0.18, ease: 'sine.inOut' }, '-=0.2');
    },
  },
  'phishing-anatomia': {
    title: 'Anatomía de un correo falso',
    caption: 'Cinco señales en un solo mensaje. Basta una para detenerte y verificar.',
    html: () => `
      <div class="ig-anatomy">
        <div class="mock-mail" aria-hidden="true">
          <div class="mm-bar">✉ Bandeja de entrada</div>
          <div class="mm-row"><span class="mk" data-n="1">1</span><b>De:</b> RR. HH. NubeCorp <span class="mm-addr">&lt;rrhh@nube<mark>c0rp</mark>-bonos.example&gt;</span></div>
          <div class="mm-row"><span class="mk" data-n="2">2</span><b>Asunto:</b> ¡Último aviso! Tu bono vence hoy ⏰</div>
          <div class="mm-body">
            <p><span class="mk" data-n="3">3</span>¡Felicidades! Ganaste un bono de bienvenida.</p>
            <p><span class="mk" data-n="4">4</span>Confirma tu contraseña y el código que te llegó por SMS.</p>
            <div class="mm-btn-wrap"><span class="mk" data-n="5">5</span><span class="mm-btn">RECLAMAR AHORA</span>
              <span class="mm-tip">http://nubec0rp-bonos.example/login</span></div>
          </div>
        </div>
        <ol class="sig-list">
          <li data-n="1"><b>Remitente extraño</b><span>El nombre parece real; la dirección tiene un cero en lugar de una «o».</span></li>
          <li data-n="2"><b>Prisa o miedo</b><span>«Último aviso», «vence hoy»: te quiere sin pensar.</span></li>
          <li data-n="3"><b>Premio inesperado</b><span>Un bono que nunca pediste.</span></li>
          <li data-n="4"><b>Petición sensible</b><span>Contraseñas y códigos no se piden por correo.</span></li>
          <li data-n="5"><b>Enlace engañoso</b><span>El botón lleva a otra dirección. Pasa el cursor antes de hacer clic.</span></li>
        </ol>
      </div>`,
    animate: (el, tl) => {
      tl.from(el.querySelector('.mock-mail'), { y: 30, autoAlpha: 0, rotation: -2, duration: 0.5, ease: 'power3.out' });
      el.querySelectorAll('.sig-list li').forEach((li) => {
        const mk = el.querySelector(`.mk[data-n="${li.dataset.n}"]`);
        tl.from(mk, { scale: 0, duration: 0.35, ease: 'back.out(3)' }, '+=0.12')
          .from(li, { x: 24, autoAlpha: 0, duration: 0.35, ease: 'power2.out' }, '<')
          .add(() => mk.classList.add('ping'), '<');
      });
      tl.from(el.querySelector('.mm-tip'), { y: -6, autoAlpha: 0, duration: 0.3 }, '-=0.2');
    },
  },
  'phishing-flujo': {
    title: '¿Mensaje sospechoso? Tres pasos',
    caption: 'Pausa, verifica y reporta. Si ya hiciste clic, actúa rápido: no te culpes.',
    html: (v) => `
      <div class="ig-flow">
        ${[['⏸️', 'Pausa', 'No hagas clic ni respondas con prisa.'], ['🔍', 'Verifica', 'Contacta por un canal que tú elijas: el sitio oficial o un número conocido.'], ['🚩', 'Reporta', `Avisa a ${esc(v.CANAL_REPORTE)}. Tu reporte protege al equipo.`]].map(([i, t, d], n) => `
          <div class="flow-step s${n}"><span class="fs-ico" aria-hidden="true">${i}</span><b>${t}</b><p>${d}</p></div>
          ${n < 2 ? '<span class="flow-arrow" aria-hidden="true"><i></i></span>' : ''}`).join('')}
      </div>
      <div class="ig-alert"><b>¿Ya hiciste clic o escribiste tu contraseña?</b> Cámbiala (también donde la repetías) y avisa de inmediato.</div>`,
    animate: (el, tl) => {
      const steps = el.querySelectorAll('.flow-step'), arrows = el.querySelectorAll('.flow-arrow i');
      steps.forEach((s, i) => {
        tl.from(s, { y: 26, autoAlpha: 0, duration: 0.4, ease: 'back.out(1.8)' }, i ? '-=0.05' : 0)
          .from(s.querySelector('.fs-ico'), { scale: 0, rotation: -30, duration: 0.4, ease: 'back.out(3)' }, '-=0.25');
        if (arrows[i]) tl.from(arrows[i], { scaleX: 0, transformOrigin: '0 50%', duration: 0.3, ease: 'power2.out' });
      });
      tl.from(el.querySelector('.ig-alert'), { autoAlpha: 0, y: 12, duration: 0.35 });
    },
  },

  // ---------------- Malware ----------------
  'malware-tipos': {
    title: 'La familia del malware',
    caption: '«Malware» es el nombre general. Estos son algunos de sus miembros más conocidos.',
    html: () => `
      <div class="ig-cards">
        ${[['#FF4D6D', 'Virus', 'Se pega a archivos y programas para propagarse.', '<g fill="#FF4D6D" stroke="#1B1F3B" stroke-width="4">' + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${Math.round(Math.cos(i * Math.PI / 4) * 46)}" cy="${Math.round(Math.sin(i * Math.PI / 4) * 52)}" r="7"/>`).join('') + '</g>'],
          ['#FFC94D', 'Troyano', 'Parece un programa útil, pero esconde algo malicioso.', '<path d="M-40 -40 L-20 -70 L0 -50 L20 -70 L40 -40" fill="#FFC94D" stroke="#1B1F3B" stroke-width="5"/>'],
          ['#8B5CF6', 'Spyware', 'Espía lo que escribes y lo que haces.', '<rect x="-30" y="-30" width="26" height="18" rx="6" fill="#1B1F3B"/><rect x="4" y="-30" width="26" height="18" rx="6" fill="#1B1F3B"/>'],
          ['#2EC4B6', 'Y muchos más', 'Adware, ransomware, gusanos… cambian de forma, no de intención.', '']].map(([c, t, d, x], n) => `
          <div class="mw-card c${n}"><div class="mw-art">${SVG.bug(c, x)}</div><b>${t}</b><p>${d}</p></div>`).join('')}
      </div>`,
    animate: (el, tl) => {
      tl.from(el.querySelectorAll('.mw-card'), { y: 40, autoAlpha: 0, duration: 0.45, stagger: 0.12, ease: 'back.out(1.7)' })
        .from(el.querySelectorAll('.mw-art svg'), { scale: 0.2, rotation: -25, duration: 0.45, stagger: 0.12, ease: 'back.out(3)' }, 0.15)
        .to(el.querySelectorAll('.mw-art svg'), { y: -8, yoyo: true, repeat: 1, duration: 0.2, stagger: 0.08, ease: 'sine.inOut' });
    },
  },
  'malware-vias': {
    title: 'Las puertas de entrada',
    caption: 'Casi siempre necesita una ayuda involuntaria. Cerrar estas puertas es tu mejor defensa.',
    html: () => `
      <div class="ig-doors">
        <div class="door-target" aria-hidden="true">${SVG.laptop()}</div>
        <ul>
          ${[['📎', 'Adjuntos inesperados', 'Aunque parezcan de alguien conocido.'], ['⬇️', 'Descargas no oficiales', 'Programas «gratis» de sitios dudosos.'], ['🔌', 'Memorias USB desconocidas', 'Si no sabes de dónde viene, no la conectes.'], ['🔗', 'Enlaces engañosos', 'Te llevan a descargar algo sin que lo notes.'], ['🔄', 'Sistemas sin actualizar', 'Las fallas conocidas son puertas abiertas.']].map(([i, t, d]) => `
            <li><span class="door-ico" aria-hidden="true">${i}</span><div><b>${t}</b><small>${d}</small></div><span class="door-dot" aria-hidden="true"></span></li>`).join('')}
        </ul>
      </div>`,
    animate: (el, tl) => {
      tl.from(el.querySelector('.door-target'), { scale: 0.6, autoAlpha: 0, duration: 0.45, ease: 'back.out(2)' })
        .from(el.querySelectorAll('.ig-doors li'), { x: -30, autoAlpha: 0, duration: 0.35, stagger: 0.12, ease: 'power2.out' }, '-=0.1')
        .from(el.querySelectorAll('.door-dot'), { scale: 0, duration: 0.25, stagger: 0.08, ease: 'back.out(3)' }, '-=0.4')
        .from(el.querySelector('.ig-pulse'), { drawSVG: 0, duration: 0.5, ease: 'power2.out' });
    },
  },
  'malware-accion': {
    title: 'Si sospechas: en este orden',
    caption: 'Ninguna señal confirma una infección por sí sola, pero todas merecen atención.',
    html: (v) => `
      <ol class="ig-steps">
        ${[['🔌', 'Desconecta', 'Quita el cable o apaga el wifi.'], ['✋', 'Deja de usarlo', 'Nada de bancos ni contraseñas en ese equipo.'], ['📣', 'Avisa', `A ${esc(v.CANAL_REPORTE)}, y sigue sus indicaciones.`], ['🚫', 'No lo «limpies» tú', 'Las herramientas de internet pueden empeorarlo.']].map(([i, t, d]) => `
          <li><span class="st-ico" aria-hidden="true">${i}</span><b>${t}</b><p>${d}</p></li>`).join('')}
        <span class="st-line" aria-hidden="true"><i></i></span>
      </ol>`,
    animate: (el, tl) => {
      tl.from(el.querySelector('.st-line i'), { scaleX: 0, scaleY: 0, duration: 1.1, ease: 'power1.inOut' })
        .from(el.querySelectorAll('.ig-steps li'), { y: 24, autoAlpha: 0, duration: 0.35, stagger: 0.22, ease: 'back.out(1.8)' }, 0)
        .from(el.querySelectorAll('.st-ico'), { scale: 0, duration: 0.3, stagger: 0.22, ease: 'back.out(3)' }, 0.1);
    },
  },

  // ---------------- Ransomware ----------------
  'ransomware-cadena': {
    title: 'Cómo ocurre un ataque',
    caption: 'De un clic inocente a una extorsión: así avanza el ransomware.',
    html: () => `
      <div class="ig-chain">
        <span class="chain-track" aria-hidden="true"><i></i></span>
        ${[['📎', 'Entra', 'Un adjunto que parece factura, un enlace o una descarga.'], ['🔐', 'Cifra', 'Pone un candado digital a tus archivos.'], ['⏳', 'Extorsiona', 'Nota de rescate con cuenta regresiva.'], ['📢', 'Amenaza', 'A veces, con publicar lo robado.']].map(([i, t, d], n) => `
          <div class="chain-step k${n}"><span class="ch-ico" aria-hidden="true">${i}</span><b>${n + 1}. ${t}</b><p>${d}</p></div>`).join('')}
      </div>`,
    animate: (el, tl) => {
      const steps = el.querySelectorAll('.chain-step');
      tl.from(el.querySelector('.chain-track i'), { scaleX: 0, scaleY: 0, duration: 1.4, ease: 'none' });
      steps.forEach((s, i) => {
        tl.from(s, { autoAlpha: 0, y: 20, duration: 0.3, ease: 'power2.out' }, i * 0.35)
          .from(s.querySelector('.ch-ico'), { scale: 0, rotation: 90, duration: 0.35, ease: 'back.out(2.5)' }, i * 0.35 + 0.05)
          .add(() => s.classList.add('hot'), i * 0.35 + 0.2);
      });
    },
  },
  'ransomware-pagar': {
    title: '¿Pagar el rescate?',
    caption: 'Las autoridades de ciberseguridad desaconsejan pagar. La decisión es de la organización, con especialistas.',
    html: (v) => `
      <div class="ig-versus">
        <div class="vs-col bad"><h4>💸 Pagar</h4><ul>
          <li>No garantiza recibir la clave.</li><li>Los archivos pueden no volver completos.</li><li>Financia al delito.</li><li>Te señala para nuevos ataques.</li></ul></div>
        <span class="vs-badge" aria-hidden="true">VS</span>
        <div class="vs-col good"><h4>🛡️ Lo que sí ayuda</h4><ul>
          <li>Desconectar el equipo de la red.</li><li>No responder a los atacantes.</li><li>Avisar a ${esc(v.CANAL_REPORTE)} de inmediato.</li><li>Restaurar desde un respaldo.</li></ul></div>
      </div>`,
    animate: (el, tl) => {
      tl.from(el.querySelector('.bad'), { x: -40, autoAlpha: 0, duration: 0.45, ease: 'power3.out' })
        .from(el.querySelector('.good'), { x: 40, autoAlpha: 0, duration: 0.45, ease: 'power3.out' }, '<')
        .from(el.querySelector('.vs-badge'), { scale: 0, rotation: -180, duration: 0.5, ease: 'back.out(2.5)' }, '-=0.15')
        .from(el.querySelectorAll('.bad li'), { autoAlpha: 0, x: -10, duration: 0.25, stagger: 0.1 }, '-=0.2')
        .add(() => el.querySelectorAll('.bad li').forEach((li) => li.classList.add('struck')))
        .from(el.querySelectorAll('.good li'), { autoAlpha: 0, x: 10, duration: 0.25, stagger: 0.1 });
    },
  },
  'ransomware-321': {
    title: 'La regla 3-2-1 de los respaldos',
    caption: 'Un respaldo que el ransomware no puede alcanzar convierte un desastre en una molestia.',
    html: () => `
      <div class="ig-321">
        <div class="r-col"><span class="r-num" style="--c:#5B6CFF">3</span><div class="r-art">${SVG.file('#5B6CFF')}${SVG.file('#22C55E')}${SVG.file('#FFC94D')}</div><b>copias</b><p>De tus datos importantes.</p></div>
        <div class="r-col"><span class="r-num" style="--c:#FFC94D">2</span><div class="r-art">${SVG.drive('#2EC4B6')}${SVG.cloud('#5B6CFF')}</div><b>tipos de almacenamiento</b><p>Por ejemplo, disco y nube.</p></div>
        <div class="r-col"><span class="r-num" style="--c:#22C55E">1</span><div class="r-art">${SVG.drive('#22C55E', true)}</div><b>fuera de la red</b><p>Desconectada o en otra ubicación.</p></div>
      </div>
      <p class="ig-tip">✔ Comprueba de vez en cuando que el respaldo se puede restaurar.</p>`,
    animate: (el, tl) => {
      el.querySelectorAll('.r-col').forEach((c, i) => {
        tl.from(c.querySelector('.r-num'), { scale: 0, rotation: -25, duration: 0.45, ease: 'back.out(3)' }, i * 0.4)
          .from(c.querySelectorAll('.r-art svg'), { y: 30, autoAlpha: 0, duration: 0.35, stagger: 0.08, ease: 'back.out(2)' }, i * 0.4 + 0.15)
          .from(c.querySelectorAll('b, p'), { autoAlpha: 0, duration: 0.3 }, i * 0.4 + 0.3);
      });
      tl.to(el.querySelector('.cut'), { x: 10, rotation: 18, transformOrigin: '0 50%', duration: 0.3, ease: 'back.out(3)' })
        .from(el.querySelector('.ig-tip'), { autoAlpha: 0, y: 10, duration: 0.3 });
    },
  },
};

export const graphicTitle = (id) => GRAPHICS[id]?.title || id;

/** Rellena los <figure data-ig> de root y los anima al entrar en pantalla. */
export function mountGraphics(root, { reduced = false, vars = {}, onSound } = {}) {
  const figs = [...root.querySelectorAll('figure[data-ig]')];
  const obs = 'IntersectionObserver' in window && !reduced
    ? new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { obs.unobserve(e.target); e.target._play(); } }), { threshold: 0.35 })
    : null;
  for (const fig of figs) {
    const G = GRAPHICS[fig.dataset.ig];
    if (!G) { fig.remove(); continue; }
    fig.classList.add('ig');
    fig.innerHTML = `<div class="ig-head"><span class="ig-kicker">Infografía</span><h3>${esc(G.title)}</h3>
      <button type="button" class="ig-replay" aria-label="Repetir animación de la infografía" title="Repetir">↻</button></div>
      <div class="ig-body">${G.html(vars)}</div><figcaption>${esc(G.caption)}</figcaption>`;
    const body = fig.querySelector('.ig-body');
    const replay = fig.querySelector('.ig-replay');
    if (reduced) { replay.hidden = true; continue; } // movimiento reducido: estado final, sin animar
    let tl = null;
    const build = (paused) => { tl?.revert(); tl = gsap.timeline({ paused }); G.animate(body, tl); };
    fig._play = () => { build(false); onSound?.(); };
    replay.onclick = () => fig._play();
    if (obs) { build(true); obs.observe(fig); } // queda oculto (estado «from») hasta que se vea
    else fig._play();
  }
  return () => obs?.disconnect();
}
