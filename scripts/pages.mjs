// Capturas de páginas completas para revisión visual (solo desarrollo, con `npm run dev` activo).
// Uso: node scripts/pages.mjs [ancho] [alto]
import { chromium } from 'playwright-core';

const [w = '1280', hgt = '800'] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage({ viewport: { width: +w, height: +hgt }, isMobile: +w < 700, hasTouch: +w < 700 });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.stack));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

const shot = async (hash, name, fn) => {
  await page.goto(`http://localhost:5173/${hash}`);
  await page.waitForTimeout(900);
  if (fn) await fn();
  await page.screenshot({ path: `shots/page-${name}-${w}.png`, fullPage: true });
};
await shot('#/', 'home');
await shot('#/t/phishing/lectura', 'lectura');
await shot('#/t/phishing/animacion', 'anim', async () => {
  await page.evaluate(() => { window.__player.seek(13); });
  await page.waitForTimeout(200);
});
await shot('#/t/phishing/quiz', 'quiz', async () => {
  await page.click('.opt >> nth=1');
  await page.waitForTimeout(400);
});
// Recorre el cuestionario completo respondiendo la primera opción visible
await page.goto('http://localhost:5173/#/t/malware/quiz');
await page.waitForTimeout(600);
for (let i = 0; i < 6; i++) {
  await page.click('.opt >> nth=0');
  await page.click('.quiz-actions .btn');
  await page.waitForTimeout(150);
}
await page.waitForTimeout(400);
await page.screenshot({ path: `shots/page-result-${w}.png`, fullPage: true });
await shot('#/resumen', 'resumen');
console.log(errors.length ? errors.join('\n') : 'Sin errores de consola');
await browser.close();
