// Hojas de contacto para revisión visual: infografías y mini animaciones del cuestionario (desarrollo).
// Uso: node scripts/review.mjs [ancho]
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const w = +(process.argv[2] || 1280);
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage({ viewport: { width: w, height: 900 }, isMobile: w < 700, hasTouch: w < 700 });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.stack));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
fs.mkdirSync('shots', { recursive: true });
const sheet = async (imgs, name, cols) => {
  const p2 = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  await p2.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px;font:12px sans-serif;color:#fff">${imgs.map(([l, b]) => `<div>${l}<img style="width:100%;display:block" src="data:image/png;base64,${b.toString('base64')}"></div>`).join('')}</body>`);
  await p2.screenshot({ path: `shots/${name}`, fullPage: true });
  await p2.close();
};

// Infografías
const igs = [];
for (const t of ['phishing', 'malware', 'ransomware']) {
  await page.goto(`http://localhost:5173/#/t/${t}/lectura`);
  await page.waitForTimeout(600);
  const n = await page.locator('figure.ig').count();
  for (let i = 0; i < n; i++) {
    const f = page.locator('figure.ig').nth(i);
    await f.scrollIntoViewIfNeeded();
    await page.waitForTimeout(3200);
    igs.push([`${t} #${i + 1}`, await f.screenshot()]);
  }
}
await sheet(igs, `ig-${w}.png`, w < 700 ? 5 : 3);

// Cuestionario: por pregunta, intro + reacción (correcta / incorrecta)
const qa = [];
for (const mode of ['ok', 'bad']) {
  for (const t of ['phishing', 'malware', 'ransomware']) {
    const quiz = JSON.parse(fs.readFileSync(`src/content/${t}/quiz.json`, 'utf8'));
    await page.goto(`http://localhost:5173/#/t/${t}/quiz`);
    await page.waitForTimeout(500);
    for (const q of quiz.questions) {
      await page.waitForTimeout(1300);
      if (mode === 'ok') qa.push([`${q.id} intro`, await page.locator('.quiz-art').screenshot()]);
      const idx = mode === 'ok' ? q.correct : (q.correct + 1) % q.options.length;
      await page.click(`.opt[data-idx="${idx}"]`);
      await page.waitForTimeout(1700);
      qa.push([`${q.id} ${mode}`, await page.locator('.quiz-art').screenshot()]);
      await page.click('.quiz-actions .btn');
    }
  }
}
await sheet(qa.filter((x) => !x[0].endsWith('bad')), `qa-ok-${w}.png`, 4);
await sheet(qa.filter((x) => x[0].endsWith('bad')), `qa-bad-${w}.png`, 4);
console.log(errors.length ? errors.join('\n') : 'Sin errores de consola');
await browser.close();
