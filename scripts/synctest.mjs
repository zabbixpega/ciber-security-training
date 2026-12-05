// Prueba de sincronía: reproduce el reel completo y comprueba que cada línea del guion aparece en los subtítulos (desarrollo).
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto('http://localhost:5173/#/t/phishing/animacion');
await page.waitForSelector('.big-play'); await page.waitForTimeout(1200);
await page.click('.big-play');
const seen = new Map(); let holds = 0, karaoke = 0;
const t0 = Date.now();
while (Date.now() - t0 < 45000) {
  const s = await page.evaluate(() => ({ txt: document.querySelector('.subs > span')?.textContent || '', said: document.querySelectorAll('.subs .w.said').length, all: document.querySelectorAll('.subs .w').length, hold: !!window.__player.holding, end: !document.querySelector('.end-screen').hidden, t: window.__player.tl.time() }));
  if (s.txt) seen.set(s.txt, true);
  if (s.said > 0 && s.said < s.all) karaoke++;
  if (s.hold) holds++;
  if (s.end) { console.log('fin en', ((Date.now() - t0) / 1000).toFixed(1), 's reales; timeline', s.t.toFixed(1)); break; }
  await page.waitForTimeout(250);
}
const fin = await page.evaluate(() => ({ t: window.__player.tl.time(), d: window.__player.tl.duration(), playing: window.__player.playing, end: document.querySelector('.end-screen').hidden, st: window.__player.voice.state, rm: window.__player.voice.rateMul }));
console.log('estado final', JSON.stringify(fin), ((Date.now()-t0)/1000).toFixed(1));
const loc = JSON.parse(fs.readFileSync('src/content/phishing/locucion.json', 'utf8'));
const norm = (x) => x.replace(/^Alex:\s*/, '').replace(/\{\{CANAL_REPORTE_CORTO\}\}/, '').replace(/\s+/g, ' ').trim();
const joined = [...seen.keys()].map(norm).join(' ');
const lines = loc.acts.flatMap((a) => a.lines);
for (const l of lines) {
  const parts = norm(l.text).split('{{')[0].slice(0, 30);
  console.log(joined.includes(norm(l.text).split(' ').slice(0, 3).join(' ')) ? 'OK ' : 'FALTA', l.id, '|', parts);
}
console.log('muestras karaoke parcial:', karaoke, '| muestras en espera de voz:', holds, '| errores:', errs.length ? errs : 'ninguno');
await browser.close();
