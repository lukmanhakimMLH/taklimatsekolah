// Jana klien/premium.css daripada ebook/style.css: setiap pemilih diawali ".pv" supaya
// gaya apps Ebook (kad menu, Tax, Resit, Perlindungan) boleh dipakai dalam apps klien tanpa bertembung.
// Jalankan semula selepas ebook/style.css berubah:  node alat/bina-premium-css.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync(new URL('../ebook/style.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

function blok(s) { // pecah kepada [prelude, body] peringkat atas
  const out = []; let i = 0;
  while (i < s.length) {
    const b = s.indexOf('{', i); if (b < 0) break;
    let d = 1, j = b + 1;
    while (j < s.length && d) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; }
    out.push([s.slice(i, b).trim(), s.slice(b + 1, j - 1)]); i = j;
  }
  return out;
}
const LANGKAU = /^(html|body)\b|^body[.:#\s]|^\*$/;
function awal(sel) {
  if (sel === ':root') return '.pv';
  if (LANGKAU.test(sel)) return null;
  if (sel === 'main') return '.pv .pvb';
  return '.pv ' + sel;
}
function tukar(s) {
  return blok(s).map(([pre, body]) => {
    if (pre.startsWith('@media')) { if (/print/.test(pre)) return ''; const d = tukar(body); return d ? `${pre}{${d}}` : ''; }
    if (pre.startsWith('@')) return `${pre}{${body}}`;
    const sel = pre.split(',').map(x => awal(x.trim())).filter(Boolean);
    return sel.length ? `${sel.join(',')}{${body.trim()}}` : '';
  }).filter(Boolean).join('\n');
}
const tema = `.pv{--pri:#0b4431;--pri2:#e4f1ea;--gold:#d9ae4f;--gold2:#fbf3dc;--bg:#f4f1ea}`;
writeFileSync(new URL('../klien/premium.css', import.meta.url),
  `/* DIJANA oleh alat/bina-premium-css.mjs daripada ebook/style.css – jangan sunting terus. */\n${tukar(src)}\n${tema}\n`);
console.log('klien/premium.css siap');
