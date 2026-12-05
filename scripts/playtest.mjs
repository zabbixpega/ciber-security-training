// Prueba de reproducción real: pulsa Play y verifica que el tiempo avanza sin errores (solo desarrollo).
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.stack));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
for (const t of ['phishing', 'malware', 'ransomware']) {
  await page.goto(`http://localhost:5173/#/t/${t}/animacion`);
  await page.waitForSelector('.big-play');
  await page.waitForTimeout(1500);
  await page.click('.big-play');
  await page.waitForTimeout(3000);
  const s = await page.evaluate(() => ({ time: window.__player.tl.time().toFixed(2), playing: window.__player.playing, audio: window.__player.audio.ctx?.state, sub: document.querySelector('.subs span').textContent }));
  await page.keyboard.press('Space');
  const paused = await page.evaluate(() => !window.__player.playing);
  console.log(t, JSON.stringify(s), 'pausa con Espacio:', paused);
}
console.log(errors.length ? errors.join('\n') : 'Sin errores de consola');
await browser.close();
