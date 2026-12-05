// Genera imágenes con Nano Banana (Gemini) y las guarda en art/nb/ (desarrollo).
// Clave: variable GEMINI_API_KEY o línea GEMINI_API_KEY=... en .env / .env.local (ignorados por git).
// Uso:
//   node scripts/nanobanana.mjs <nombre> "<prompt>" [--ref img1.png,img2.png] [--ar 16:9] [--size 1K] [--model gemini-nano-banana-2.1]
import fs from 'node:fs';
import path from 'node:path';

function key() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  for (const f of ['.env.local', '.env']) {
    try {
      const m = fs.readFileSync(f, 'utf8').match(/^(?:GEMINI_API_KEY|GOOGLE_API_KEY)\s*=\s*(.+)$/m);
      if (m) return m[1].trim().replace(/^["']|["']$/g, '');
    } catch {}
  }
  console.error('Falta la clave: añade GEMINI_API_KEY=tu_clave a .env');
  process.exit(1);
}
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const [name, prompt] = args;
if (!name || !prompt) { console.error('Uso: node scripts/nanobanana.mjs <nombre> "<prompt>" [opciones]'); process.exit(1); }
const model = opt('--model', 'gemini-nano-banana-2.1');
const ar = opt('--ar', '16:9'), size = opt('--size', '1K');
const refs = (opt('--ref', '') || '').split(',').filter(Boolean).map((f) => ({
  mime: f.endsWith('.jpg') || f.endsWith('.jpeg') ? 'image/jpeg' : f.endsWith('.webp') ? 'image/webp' : 'image/png',
  data: fs.readFileSync(f).toString('base64'),
}));
const K = key();
const base = 'https://generativelanguage.googleapis.com/v1beta';

async function viaInteractions() {
  const input = [...refs.map((r) => ({ type: 'image', mime_type: r.mime, data: r.data })), { type: 'text', text: prompt }];
  const r = await fetch(`${base}/interactions`, {
    method: 'POST',
    headers: { 'x-goog-api-key': K, 'Content-Type': 'application/json', 'Api-Revision': '2026-05-20' },
    body: JSON.stringify({ model, input, response_format: { type: 'image', mime_type: 'image/png', aspect_ratio: ar, image_size: size } }),
  });
  const j = await r.json();
  if (!r.ok) throw Object.assign(new Error(`interactions ${r.status}: ${JSON.stringify(j).slice(0, 400)}`), { status: r.status });
  const imgs = [], texts = [];
  if (j.output_image?.data) imgs.push(j.output_image.data);
  for (const s of j.steps || []) for (const c of s.content || []) {
    if (c.type === 'image' && c.data && !imgs.includes(c.data)) imgs.push(c.data);
    if (c.type === 'text' && c.text) texts.push(c.text);
  }
  return { imgs, texts: texts.length ? texts : j.output_text ? [j.output_text] : [] };
}
async function viaGenerateContent() {
  const parts = [...refs.map((r) => ({ inlineData: { mimeType: r.mime, data: r.data } })), { text: prompt }];
  const r = await fetch(`${base}/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': K, 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: ar, imageSize: size } } }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`generateContent ${r.status}: ${JSON.stringify(j).slice(0, 400)}`);
  const ps = j.candidates?.[0]?.content?.parts || [];
  return { imgs: ps.filter((p) => p.inlineData).map((p) => p.inlineData.data), texts: ps.filter((p) => p.text).map((p) => p.text) };
}

let out;
try { out = await viaInteractions(); } catch (e) {
  console.warn(e.message, '→ probando generateContent');
  out = await viaGenerateContent();
}
if (!out.imgs.length) { console.error('Sin imagen en la respuesta.', out.texts.join(' ')); process.exit(1); }
const dir = 'art/nb';
fs.mkdirSync(dir, { recursive: true });
const files = out.imgs.map((d, i) => {
  const f = path.join(dir, `${name}${out.imgs.length > 1 ? '-' + (i + 1) : ''}.png`);
  fs.writeFileSync(f, Buffer.from(d, 'base64'));
  return f;
});
fs.appendFileSync(path.join(dir, 'log.jsonl'), JSON.stringify({ name, model, ar, size, prompt, refs: opt('--ref', ''), files, at: new Date().toISOString() }) + '\n');
console.log(`Guardado: ${files.join(', ')}${out.texts.length ? ' · nota del modelo: ' + out.texts.join(' ').slice(0, 200) : ''}`);
