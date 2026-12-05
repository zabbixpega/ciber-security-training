// Genera docs/LECTURAS.md, docs/LOCUCION.md, docs/GUIONES.md y docs/CUESTIONARIOS.md
// a partir de src/content, y valida las reglas del PRD.
// Uso: node scripts/build-docs.mjs [--check]   (--check: no escribe, solo valida)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = (...p) => path.join(root, 'src', 'content', ...p);
const config = JSON.parse(fs.readFileSync(C('config.json'), 'utf8'));
const onlyCheck = process.argv.includes('--check');

const WPS = 3.0; // palabras por segundo (ritmo de reel)
const fill = (s) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => config[k] ?? `{{${k}}}`);
const words = (s) => fill(s).replace(/[«»"“”¿?¡!.,:;…()*>#-]/g, ' ').split(/\s+/).filter(Boolean);
const lineDur = (l) => words(l.text).length / WPS + (l.pauseAfter || 0);
const ngrams = (s, n) => {
  const w = words(s).map((x) => x.toLowerCase());
  const out = new Set();
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(' '));
  return out;
};

const problems = [];
const warn = (m) => problems.push(m);
const docs = { lecturas: [], locucion: [], guiones: [], quiz: [] };
const summary = [];

for (const t of config.topics) {
  const lectura = fs.readFileSync(C(t, 'lectura.md'), 'utf8');
  const loc = JSON.parse(fs.readFileSync(C(t, 'locucion.json'), 'utf8'));
  const quiz = JSON.parse(fs.readFileSync(C(t, 'quiz.json'), 'utf8'));

  // --- Lectura
  const lw = words(lectura.replace(/^#.*$/m, '').replace(/^:::.*$/gm, '')).length;
  if (lw < 250 || lw > 350) warn(`[${t}] lectura: ${lw} palabras (debe ser 250–350)`);
  docs.lecturas.push(`${fill(lectura).replace(/^# /m, '## ').replace(/^:::\s*grafico\s+([\w-]+)\s*$/gm, '> 📊 *Infografía animada: $1*')}\n\n*Palabras: ${lw}*\n`);

  // --- Locución
  const allLines = loc.acts.flatMap((a) => a.lines);
  const voText = allLines.map((l) => l.text).join(' ');
  const vw = words(voText).length;
  let total = 0;
  const actDurs = loc.acts.map((a) => a.lines.reduce((s, l) => s + lineDur(l), 0));
  total = actDurs.reduce((a, b) => a + b, 0);
  if (vw < 75 || vw > 90) warn(`[${t}] locución: ${vw} palabras (debe ser 75–90)`);
  if (total < 27.5 || total > 32.5) warn(`[${t}] duración estimada ${total.toFixed(1)} s (debe ser 30 ± 2,5 s)`);
  actDurs.forEach((d, i) => { if (d < 6 || d > 9.5) warn(`[${t}] acto ${i + 1}: ${d.toFixed(1)} s (debe ser 6–9,5 s)`); });

  // Coincidencias literales de más de 8 palabras entre lectura y locución
  const lg = ngrams(lectura.replace(/^:::.*$/gm, ''), 9);
  for (const g of ngrams(voText, 9)) if (lg.has(g)) warn(`[${t}] coincidencia literal lectura/locución: «${g}»`);

  // Frases de más de 12 palabras
  for (const l of allLines) {
    for (const f of fill(l.text).split(/(?<=[.?!:…])\s+/)) {
      if (words(f).length > 12) warn(`[${t}] ${l.id}: frase de ${words(f).length} palabras: «${f}»`);
    }
  }

  summary.push(`${t}: lectura ${lw} palabras · locución ${vw} palabras · ${total.toFixed(1)} s (actos: ${actDurs.map((d) => d.toFixed(1)).join(' / ')})`);

  // LOCUCION.md
  let L = `## ${loc.title}: ${loc.subtitle}\n\n**Historia:** ${loc.story}\n\n**Duración estimada:** ${total.toFixed(1)} s · **Palabras:** ${vw}\n\n`;
  let G = `## ${loc.title}: ${loc.subtitle}\n\n**Historia:** ${loc.story}\n\n`;
  let start = 0;
  loc.acts.forEach((a, i) => {
    const end = start + actDurs[i];
    L += `### Acto ${a.n}: ${a.title} (${start.toFixed(1)}–${end.toFixed(1)} s)\n\n| ID | Personaje | Texto | Dirección | Énfasis | Pausa después | Pronunciación | Duración est. |\n|---|---|---|---|---|---|---|---|\n`;
    G += `### Acto ${a.n}: ${a.title}\n\n| Campo | Contenido |\n|---|---|\n| Función narrativa | ${a.function} |\n| Tiempo objetivo | ${a.target[0]}–${a.target[1]} s (estimado: ${start.toFixed(1)}–${end.toFixed(1)} s) |\n| Mensaje clave | ${a.keyMessage} |\n| Transición | ${a.transition} |\n\n`;
    for (const l of a.lines) {
      L += `| \`${l.id}\` | ${l.who} | ${fill(l.text)} | ${l.dir} | ${(l.emph || []).join(', ')} | ${l.pauseAfter ?? 0} s | ${l.pron || '—'} | ${lineDur(l).toFixed(1)} s |\n`;
      G += `\`\`\`\n<scene anchor="${l.id}">\n<voice who="${l.who}">${fill(l.text)}</voice>\n<acting>${l.acting}</acting>\n<vfx>${l.vfx}</vfx>\n<sound>${l.sound}</sound>\n<subtitles>Generados desde <voice> (máx. 2 líneas × 42 caracteres).</subtitles>\n</scene>\n\`\`\`\n\n`;
    }
    L += '\n';
    start = end;
  });
  docs.locucion.push(L);
  docs.guiones.push(G);

  // --- Cuestionario
  if (quiz.questions.length !== 6) warn(`[${t}] quiz: ${quiz.questions.length} preguntas (deben ser 6)`);
  let Q = `## ${loc.title}\n\n`;
  quiz.questions.forEach((q, i) => {
    if (q.options.length !== 4) warn(`[${t}] ${q.id}: ${q.options.length} opciones (deben ser 4)`);
    if (!(q.correct >= 0 && q.correct < q.options.length)) warn(`[${t}] ${q.id}: índice correcto inválido`);
    const lens = q.options.map((o) => o.t.length);
    const ratio = lens[q.correct] / (lens.reduce((a, b) => a + b, 0) / lens.length);
    if (ratio > 1.6) warn(`[${t}] ${q.id}: la respuesta correcta es mucho más larga que el promedio (×${ratio.toFixed(1)})`);
    if (/todas las anteriores|ninguna de las anteriores/i.test(q.options.map((o) => o.t).join(' '))) warn(`[${t}] ${q.id}: usa «todas/ninguna de las anteriores»`);
    Q += `### ${i + 1}. ${q.q}\n*Objetivo: ${q.objective}*\n\n`;
    q.options.forEach((o, j) => {
      Q += `- ${j === q.correct ? '✅ **' : ''}${String.fromCharCode(65 + j)}) ${o.t}${j === q.correct ? '**' : ''}\n  - *Retroalimentación:* ${o.fb}\n`;
    });
    Q += `\n**Explicación:** ${q.explain}\n\n`;
  });
  docs.quiz.push(Q);
}

const header = (title) => `# ${title}\n\n> Generado automáticamente desde \`src/content\` con \`npm run docs\`. No edites este archivo: edita el contenido.\n\n`;
if (!onlyCheck) {
  const out = path.join(root, 'docs');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'LECTURAS.md'), header('Lecturas') + docs.lecturas.join('\n---\n\n'));
  fs.writeFileSync(path.join(out, 'LOCUCION.md'), header('Guion de locución') +
    `**Formato:** reel de 30 s por tema, 4 actos. Ritmo de referencia: ${WPS} palabras por segundo (unas 180 por minuto, ritmo de reel).\n\n` +
    `**Voces:** Narrador/a cercano/a con energía de creador de contenido educativo, español neutro latinoamericano. Alex: protagonista, frases cortas e internas, natural.\n\n` +
    `**Archivos finales:** uno por línea, \`public/assets/audio/voz/{tema}/{ID}.mp3\` (mono, 64–96 kbps, sin silencios al inicio ni al final).\n\n` +
    docs.locucion.join('\n---\n\n'));
  fs.writeFileSync(path.join(out, 'GUIONES.md'), header('Guiones de animación') + docs.guiones.join('\n---\n\n'));
  fs.writeFileSync(path.join(out, 'CUESTIONARIOS.md'), header('Cuestionarios') + docs.quiz.join('\n---\n\n'));
}

console.log(summary.join('\n'));
if (problems.length) {
  console.log(`\n${problems.length} aviso(s):\n- ` + problems.join('\n- '));
  if (onlyCheck) process.exitCode = 1;
} else console.log('\nSin avisos: el contenido cumple las reglas del PRD.');
