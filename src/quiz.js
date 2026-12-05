// Cuestionario: una pregunta por pantalla, opciones en orden aleatorio, feedback por opción.
import { gsap } from 'gsap';
import { mountQuizArt } from './quizArt.js';

const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export function runQuiz(root, { quiz, title, passScore, audio, reduced, onFinish, onNext, nextLabel }) {
  let i = 0, score = 0, answers = [], order = [], art = null;
  const qs = quiz.questions;

  const sfx = (id) => { audio.resume().then(() => audio.sfx(id)); };

  function start() {
    i = 0; score = 0; answers = [];
    order = qs.map((q) => shuffle(q.options.map((o, idx) => ({ ...o, idx }))));
    renderQ();
  }

  function renderQ() {
    const q = qs[i];
    art?.destroy();
    root.innerHTML = `
      <div class="quiz-card">
        <div class="quiz-top">
          <span class="quiz-count">Pregunta ${i + 1} de ${qs.length}</span>
          <div class="quiz-dots" aria-hidden="true">${qs.map((_, k) => `<span class="${k < i ? (answers[k] ? 'ok' : 'bad') : k === i ? 'cur' : ''}"></span>`).join('')}</div>
        </div>
        <div class="quiz-progress" aria-hidden="true"><span style="width:${(i / qs.length) * 100}%"></span></div>
        <div class="quiz-art" aria-hidden="true"></div>
        <h3 class="quiz-q" id="qtitle" tabindex="-1">${q.q}</h3>
        <div class="quiz-options" role="radiogroup" aria-labelledby="qtitle">
          ${order[i].map((o, k) => `<button type="button" class="opt" role="radio" aria-checked="false" data-idx="${o.idx}"><span class="opt-letter">${String.fromCharCode(65 + k)}</span><span>${o.t}</span></button>`).join('')}
        </div>
        <div class="quiz-feedback" aria-live="polite"></div>
        <div class="quiz-actions"></div>
      </div>`;
    root.querySelector('#qtitle').focus({ preventScroll: true });
    art = mountQuizArt(root.querySelector('.quiz-art'), q.id, { reduced: reduced(), sfx: (id, o) => audio.resume().then(() => audio.sfx(id, o)) });
    const opts = [...root.querySelectorAll('.opt')];
    opts.forEach((b) => (b.onclick = () => answer(+b.dataset.idx)));
    // Navegación con flechas en el grupo de opciones
    root.querySelector('.quiz-options').onkeydown = (e) => {
      const k = opts.indexOf(document.activeElement);
      if (k < 0) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); opts[(k + 1) % opts.length].focus(); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); opts[(k - 1 + opts.length) % opts.length].focus(); }
    };
    if (!reduced()) gsap.from(root.querySelector('.quiz-card'), { y: 24, autoAlpha: 0, duration: 0.35, ease: 'power3.out' });
  }

  function answer(idx) {
    const q = qs[i];
    const ok = idx === q.correct;
    answers[i] = ok;
    if (ok) score++;
    const opts = [...root.querySelectorAll('.opt')];
    opts.forEach((b) => {
      const bi = +b.dataset.idx;
      b.disabled = true;
      b.setAttribute('aria-checked', String(bi === idx));
      if (bi === q.correct) b.classList.add('correct');
      if (bi === idx && !ok) b.classList.add('wrong');
      if (bi === idx) b.classList.add('chosen');
    });
    const chosen = q.options[idx];
    root.querySelector('.quiz-feedback').innerHTML = `
      <div class="fb ${ok ? 'fb-ok' : 'fb-bad'}">
        <p class="fb-head">${ok ? '✅ ¡Correcto!' : '💡 No exactamente'}</p>
        <p>${chosen.fb}</p>
        ${ok ? '' : `<p class="fb-right"><strong>La respuesta correcta:</strong> ${q.options[q.correct].t}</p>`}
        <p class="fb-explain">${q.explain}</p>
      </div>`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-primary';
    btn.textContent = i < qs.length - 1 ? 'Siguiente pregunta →' : 'Ver resultado';
    btn.onclick = () => { i++; i < qs.length ? renderQ() : result(); };
    root.querySelector('.quiz-actions').appendChild(btn);
    btn.focus({ preventScroll: true });
    const chosenEl = opts.find((b) => +b.dataset.idx === idx);
    if (ok) art?.correct(); else art?.wrong();
    root.querySelector('.quiz-progress span').style.width = `${((i + 1) / qs.length) * 100}%`;
    if (ok) {
      sfx('success');
      if (!reduced()) gsap.fromTo(chosenEl, { scale: 0.96 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' });
    } else {
      sfx('wrong');
      if (!reduced()) gsap.to(chosenEl, { keyframes: [{ x: -4 }, { x: 4 }, { x: -3 }, { x: 0 }], duration: 0.2, ease: 'none' });
    }
  }

  function result() {
    art?.destroy();
    art = null;
    const pass = score >= passScore;
    onFinish?.(score);
    const wrong = qs.map((q, k) => (!answers[k] ? q : null)).filter(Boolean);
    root.innerHTML = `
      <div class="quiz-card quiz-result">
        <div class="score-ring ${pass ? 'pass' : ''}" role="img" aria-label="Puntaje ${score} de ${qs.length}">
          <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="track"/><circle cx="60" cy="60" r="52" class="bar" style="stroke-dasharray:${(score / qs.length) * 326.7} 326.7"/></svg>
          <span>${score}/${qs.length}</span>
        </div>
        <h3 tabindex="-1" id="rtitle">${pass ? '¡Excelente! Dominas los conceptos de ' + title + '.' : 'Buen intento. Repasa y vuelve a intentarlo.'}</h3>
        <p class="muted">${pass ? 'Aprobado: ' : 'Para aprobar se necesitan '}${passScore} o más respuestas correctas${pass ? ' ✔' : '. El resultado es solo informativo.'}</p>
        ${wrong.length ? `<div class="review"><h4>Para repasar</h4>${wrong.map((q) => `<details><summary>${q.q}</summary><p><strong>Respuesta correcta:</strong> ${q.options[q.correct].t}</p><p>${q.explain}</p></details>`).join('')}</div>` : ''}
        <div class="quiz-actions">
          <button type="button" class="btn btn-ghost q-retry">↻ Reintentar</button>
          ${onNext ? `<button type="button" class="btn btn-primary q-next">${nextLabel} →</button>` : ''}
        </div>
      </div>`;
    root.querySelector('#rtitle').focus({ preventScroll: true });
    root.querySelector('.q-retry').onclick = start;
    if (onNext) root.querySelector('.q-next').onclick = onNext;
    sfx(pass ? 'chord' : 'ding');
  }

  start();
}
