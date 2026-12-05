// Markdown mínimo para las lecturas: títulos, párrafos, listas, citas, negrita y cursiva.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*(.+?)\*/g, '<em>$1</em>');

export function renderMarkdown(src, vars = {}) {
  const text = src.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? k);
  const lines = text.split(/\r?\n/);
  let html = '', list = null, quote = [];
  const closeList = () => { if (list) { html += `</${list}>`; list = null; } };
  const closeQuote = () => {
    if (!quote.length) return;
    html += `<aside class="remember">${renderMarkdown(quote.join('\n'))}</aside>`;
    quote = [];
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith('>')) { closeList(); quote.push(line.replace(/^>\s?/, '')); continue; }
    closeQuote();
    let m;
    if ((m = line.match(/^:::\s*grafico\s+([\w-]+)\s*$/))) { closeList(); html += `<figure data-ig="${m[1]}"></figure>`; }
    else if ((m = line.match(/^(#{1,3})\s+(.*)$/))) { closeList(); const n = m[1].length + 1; html += `<h${n}>${inline(m[2])}</h${n}>`; }
    else if ((m = line.match(/^[-*]\s+(.*)$/))) { if (list !== 'ul') { closeList(); html += '<ul>'; list = 'ul'; } html += `<li>${inline(m[1])}</li>`; }
    else if ((m = line.match(/^\d+\.\s+(.*)$/))) { if (list !== 'ol') { closeList(); html += '<ol>'; list = 'ol'; } html += `<li>${inline(m[1])}</li>`; }
    else if (!line.trim()) closeList();
    else { closeList(); html += `<p>${inline(line)}</p>`; }
  }
  closeList(); closeQuote();
  return html;
}
