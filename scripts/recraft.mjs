// Genera arte vectorial con la API de Recraft y lo guarda en art/recraft/ (desarrollo).
// La clave se lee de la variable RECRAFT_API_TOKEN o de .env.local o .env (ignorados por git).
// Uso:
//   node scripts/recraft.mjs --me                                   saldo de unidades API
//   node scripts/recraft.mjs <nombre> "<prompt>" [--n 2] [--size 1:1] [--model recraftv4_1_vector] [--style-id UUID]
import fs from 'node:fs';
import path from 'node:path';

const API = 'https://external.api.recraft.ai/v1';
function token() {
  if (process.env.RECRAFT_API_TOKEN) return process.env.RECRAFT_API_TOKEN.trim();
  for (const f of ['.env.local', '.env']) {
    try {
      const m = fs.readFileSync(f, 'utf8').match(/^RECRAFT_API_TOKEN\s*=\s*(.+)$/m);
      if (m) return m[1].trim().replace(/^["']|["']$/g, '');
    } catch {}
  }
  console.error('Falta la clave: crea .env con RECRAFT_API_TOKEN=tu_clave');
  process.exit(1);
}
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const H = { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' };

if (args[0] === '--me') {
  const r = await fetch(`${API}/users/me`, { headers: H });
  console.log(r.status, JSON.stringify(await r.json(), null, 2));
  process.exit(0);
}
const [name, prompt] = args;
if (!name || !prompt) { console.error('Uso: node scripts/recraft.mjs <nombre> "<prompt>" [opciones]'); process.exit(1); }
const body = { prompt, model: opt('--model', 'recraftv4_1_vector'), n: +opt('--n', 1), size: opt('--size', '1:1') };
const sid = opt('--style-id'); if (sid) body.style_id = sid;
// Paleta de la app (tinta, índigo, coral, amarillo, turquesa, blanco); --no-palette para desactivarla.
if (!args.includes('--no-palette')) {
  body.controls = { colors: [[27, 31, 59], [91, 108, 255], [255, 77, 109], [255, 201, 77], [46, 196, 182], [255, 255, 255]].map((rgb) => ({ rgb })) };
}
const r = await fetch(`${API}/images/generations`, { method: 'POST', headers: H, body: JSON.stringify(body) });
const j = await r.json();
if (!r.ok) { console.error(r.status, JSON.stringify(j)); process.exit(1); }
const dir = 'art/recraft';
fs.mkdirSync(dir, { recursive: true });
const saved = [];
for (const [i, d] of j.data.entries()) {
  const res = await fetch(d.url);
  const ext = (res.headers.get('content-type') || '').includes('svg') ? 'svg' : 'webp';
  const file = path.join(dir, `${name}${j.data.length > 1 ? '-' + (i + 1) : ''}.${ext}`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  saved.push(file);
}
fs.appendFileSync(path.join(dir, 'log.jsonl'), JSON.stringify({ name, ...body, credits: j.credits, files: saved, at: new Date().toISOString() }) + '\n');
console.log(`Guardado: ${saved.join(', ')} · unidades usadas: ${j.credits}`);
