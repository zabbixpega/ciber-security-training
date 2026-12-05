// Capturas de la animación en tiempos concretos (solo desarrollo, con `npm run dev` activo).
// Uso: node scripts/shots.mjs <tema> <t1,t2,...> [ancho] [alto] [carpeta] [reduced]
import { chromium } from 'playwright-core';

const [topic = 'phishing', times = '1,3,6', w = '1280', hgt = '800', dir = 'shots', reduced = ''] = process.argv.slice(2);
const exe = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: +w, height: +hgt }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.stack));

await page.goto(`http://localhost:5173/#/t/${topic}/animacion`);
let ready = false;
for (let i = 0; i < 80 && !ready; i++) {
  ready = await page.evaluate(() => !!(window.__player && window.__player.tl));
  if (!ready) await page.waitForTimeout(250);
}
if (!ready) {
  console.log('No se cargó el reproductor.\n' + errors.join('\n'));
  await browser.close();
  process.exit(1);
}
const info = await page.evaluate(() => ({ total: window.__player.total, A: window.__player.A.slice(1) }));
console.log(JSON.stringify(info));
for (const t of times.split(',').map(Number)) {
  await page.evaluate((x) => { window.__player.seek(x); document.querySelector('.big-play').hidden = true; }, t);
  await page.waitForTimeout(80);
  const el = await page.$('.player');
  await el.screenshot({ path: `${dir}/${topic}-${w}-${String(t).replace('.', '_')}.png` });
}
console.log(errors.length ? errors.join('\n') : 'Sin errores de consola');
await browser.close();
