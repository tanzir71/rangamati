// node figma-export.mjs <ui folder> <out.html> <ids>   e.g. 01,02,03 or P1,P2 or Pixel
// One self-contained page for Figma's html_to_figma (cssSelector ".screen", at most 20 frames a call).
// Panels get a real background colour and a name like "panel_ink_ Score". figma-post.js swaps that colour for the stepped pixel frame.
import fs from 'fs'; import path from 'path'; import { openUi } from '../ui/lib.mjs';
const [, , dir, out, ids] = process.argv; if (!ids) { console.error('node figma-export.mjs <ui folder> <out.html> <ids>'); process.exit(2); }
const ui = await openUi(dir, ids);
let html = await ui.page.evaluate(() => {
  const F = { ink: '#171A2B', paper: '#EFECE1', line: '#EFECE1', pick: '#EFECE1', slot: '#2A3150', go: '#4FB477', red: '#D64532', lake: '#2B7386', lamp: '#F0B840' };
  const todo = [...document.querySelectorAll('[class*="p-"]')].map((e) => { const k = [...e.classList].map((c) => c.slice(2)).find((c) => F[c] && e.classList.contains('p-' + c)); if (!k) return null; const c = getComputedStyle(e);
    return [e, k, ['Top', 'Right', 'Bottom', 'Left'].map((q) => parseFloat(c['padding' + q]) + 8 + 'px').join(' '), Math.ceil(e.getBoundingClientRect().width - .01), e.offsetHeight]; }).filter(Boolean);
  // one-line text must say so, or a box one pixel too narrow wraps it in Figma
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const t = w.currentNode; if (!t.data.trim() || !t.parentElement.closest('.screen')) continue; const g = document.createRange(); g.selectNodeContents(t); if (new Set([...g.getClientRects()].map((q) => Math.round(q.top))).size === 1) t.parentElement.style.whiteSpace = 'nowrap'; }
  for (const [e, k, pad, wd, h] of todo) { Object.assign(e.style, { border: '0', borderImage: 'none', padding: pad, background: F[k], width: wd + 'px', height: h + 'px' }); e.dataset.name = `panel_${k}_ ${e.dataset.name || 'Tile'}`; }
  return [...document.querySelectorAll('.screen')].map((s) => s.outerHTML).join('\n');
}); await ui.close();
const b64 = (f) => fs.readFileSync(path.join(dir, f)).toString('base64');
html = html.replace(/src="(img\/[^"]+)"/g, (m, f) => `src="data:image/${f.endsWith('jpg') ? 'jpeg' : 'png'};base64,${b64(f)}"`).replace(/data-name="([^"]*)"/g, 'data-name="$1" aria-label="$1"');
const css = fs.readFileSync(path.join(dir, 'pixel.css'), 'utf8').replace(/url\((fonts\/[^)]+)\)/g, (m, f) => `url(data:font/woff2;base64,${b64(f)})`).replace(/@media \(prefers-reduced-motion[\s\S]*$/, '');
fs.writeFileSync(out, `<!doctype html><html><head><meta charset="utf-8"><style>${css} body{margin:0;width:1440px}</style></head><body>${html}</body></html>`);
const n = (html.match(/class="screen/g) || []).length; console.log(n, 'frames,', (fs.statSync(out).size / 1e6).toFixed(1), 'MB'); if (n > 20) console.log('Too many for one call: split the ids.');
