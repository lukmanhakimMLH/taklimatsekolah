// Ebook "Piramid Kewangan Islam" – EDISI PENJAWAT AWAM (asal: klien/ebook-piramid.js). Baca sahaja, kuiz pilihan.
// Semua gambar dilukis dengan SVG/CSS dan bergerak (CSS animation + SMIL supaya jalan di iPhone).
import { AINA, HAFIZ } from './ebook-hutang.js?v=1';

const rm = n => 'RM' + Number(n).toLocaleString('en-MY');
const kotak = (jenis, tajuk, isi) => `<div class="eb-k ${jenis}"><b>${tajuk}</b><div>${isi}</div></div>`;
const wa = (topik, teks) => `<a class="pr-wa" data-wa="${topik}" href="#" target="_blank" rel="noopener"><span>💬</span><b>${teks}</b><em>WhatsApp ›</em></a>`;
const alat = (href, ikon, teks) => `<a class="pr-alat" href="${href}"><span>${ikon}</span><b>${teks}</b><em>›</em></a>`;

// ---------- 5 tingkat piramid ----------
export const TINGKAT = [
  { k: 'cipta', en: 'Wealth Creation', ms: 'Cipta Harta', ikon: '🪙', c: '#1e3a8a', c2: '#3b5bcc', isi: 'Pendapatan halal · Simpanan · Urus hutang · Aliran tunai' },
  { k: 'lindung', en: 'Wealth Protection', ms: 'Lindung Harta', ikon: '🛡️', c: '#1769aa', c2: '#3a9ad9', isi: 'Takaful · Perlindungan perubatan · Perlindungan pendapatan' },
  { k: 'kembang', en: 'Wealth Accumulation', ms: 'Kembang Harta', ikon: '📈', c: '#0e8a80', c2: '#2bb5a8', isi: 'Pelaburan patuh Syariah · Persaraan · Harta jangka panjang' },
  { k: 'agih', en: 'Wealth Distribution', ms: 'Agih Harta', ikon: '👨‍👩‍👧', c: '#3b8f2f', c2: '#6cbf4f', isi: 'Hibah · Wasiat · Faraid · Amanah' },
  { k: 'suci', en: 'Wealth Purification', ms: 'Sucikan Harta', ikon: '🌱', c: '#c08a12', c2: '#f2c94c', isi: 'Zakat · Sedekah · Wakaf' },
];

// Piramid SVG. label = tulis nama tingkat; mini = untuk semakan (tiada sinar)
function piramid({ label = true, mini = false, sorot = -1 } = {}) {
  const W = 320, atas = 22, bawah = 252, T = (bawah - atas) / 5, hw = y => (y - atas) / (bawah - atas) * 150, gap = 4;
  const lapis = TINGKAT.map((t, i) => {
    const yb = bawah - T * i, yt = yb - T + gap, a = hw(yt), b = hw(yb);
    const d = i === 4 ? `M160 ${atas} L${160 + b} ${yb} L${160 - b} ${yb} Z` : `M${160 - a} ${yt} L${160 + a} ${yt} L${160 + b} ${yb} L${160 - b} ${yb} Z`;
    const ym = i === 4 ? yb - 15 : (yt + yb) / 2 + 1;
    return `<g class="pr-t ${sorot === i ? 'sorot' : ''}" data-t="${i}" style="--d:${(0.15 + i * 0.28).toFixed(2)}s">
      <defs><linearGradient id="g${mini ? 'm' : ''}${i}" x1="0" x2="1"><stop offset="0" stop-color="${t.c}"/><stop offset=".55" stop-color="${t.c2}"/><stop offset="1" stop-color="${t.c}"/></linearGradient></defs>
      <path d="${d}" fill="url(#g${mini ? 'm' : ''}${i})" stroke="#f3dc95" stroke-width="2.2" stroke-linejoin="round"/>
      ${label ? (i === 4 ? `<text x="160" y="${ym}" text-anchor="middle" font-size="17">${t.ikon}</text>`
        : `<text x="160" y="${ym - 3}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff">${t.ikon} ${t.ms}</text><text x="160" y="${ym + 11}" text-anchor="middle" font-size="9" fill="#f3dc95" letter-spacing=".06em">${t.en.toUpperCase()}</text>`)
        : `<text x="160" y="${ym + 4}" text-anchor="middle" font-size="${i === 4 ? 11 : 13}">${t.ikon}</text>`}
    </g>`;
  }).join('');
  const sinar = mini ? '' : `<g class="pr-sinar" opacity=".22"><g>${Array.from({ length: 12 }, (_, k) => `<path d="M160 22 L${160 + 120 * Math.cos(k * Math.PI / 6 - 0.07)} ${22 + 120 * Math.sin(k * Math.PI / 6 - 0.07)} L${160 + 120 * Math.cos(k * Math.PI / 6 + 0.07)} ${22 + 120 * Math.sin(k * Math.PI / 6 + 0.07)} Z" fill="#f8e7a8"/>`).join('')}
      <animateTransform attributeName="transform" type="rotate" from="0 160 22" to="360 160 22" dur="40s" repeatCount="indefinite"/></g></g>`;
  const bintang = mini ? '' : [[56, 60, 0], [268, 44, .7], [90, 120, 1.4], [246, 112, 2.1], [150, 6, 1]].map(([x, y, l]) => `<path class="pr-kelip" style="animation-delay:${l}s" d="M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z" fill="#f3dc95"/>`).join('');
  return `<svg viewBox="0 0 ${W} 262" class="pr-pir ${mini ? 'mini' : ''}" role="img" aria-label="Piramid Kewangan Islam">${sinar}${bintang}${lapis}</svg>`;
}

// ---------- gambar bergerak setiap tingkat ----------
const balang = `<svg viewBox="0 0 320 170" class="pr-gbr" role="img" aria-label="Syiling masuk ke balang simpanan">
  <rect x="0" y="0" width="320" height="170" rx="16" fill="#eaf0ff"/>
  <text x="18" y="26" font-size="12" font-weight="800" fill="#1e3a8a">💼 Gaji halal masuk</text>
  <path d="M20 36 H120" stroke="#3b5bcc" stroke-width="3" stroke-dasharray="6 6"><animate attributeName="stroke-dashoffset" from="24" to="0" dur=".8s" repeatCount="indefinite"/></path>
  <g><path d="M150 52 h80 v12 q16 8 16 30 v50 q0 14 -14 14 h-84 q-14 0 -14 -14 v-50 q0 -22 16 -30z" fill="#fff" stroke="#1e3a8a" stroke-width="3"/>
    <clipPath id="clipBalang"><path d="M152 66 q-14 8 -14 28 v50 q0 12 12 12 h80 q12 0 12 -12 v-50 q0 -20 -14 -28z"/></clipPath>
    <g clip-path="url(#clipBalang)"><rect x="130" y="150" width="130" height="100" fill="#f2c94c">
      <animate attributeName="y" values="150;86;86;150" keyTimes="0;.8;.95;1" dur="7s" repeatCount="indefinite"/></rect>
      <rect x="130" y="150" width="130" height="6" fill="#d9ae4f"><animate attributeName="y" values="150;86;86;150" keyTimes="0;.8;.95;1" dur="7s" repeatCount="indefinite"/></rect></g>
    <text x="190" y="44" text-anchor="middle" font-size="11" font-weight="800" fill="#1e3a8a">SIMPANAN</text></g>
  ${[0, 1.2, 2.4].map(l => `<g><circle r="9" fill="#f2c94c" stroke="#b8862b" stroke-width="2"/><text y="4" text-anchor="middle" font-size="9" font-weight="900" fill="#7a5a00">RM</text>
    <animateMotion dur="2.4s" begin="${l}s" repeatCount="indefinite" path="M40 70 Q130 10 190 112" keyPoints="0;1" keyTimes="0;1"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="2.4s" begin="${l}s" repeatCount="indefinite"/></g>`).join('')}
  <g transform="translate(70 128)"><rect x="-56" y="-18" width="112" height="36" rx="18" fill="#fff" stroke="#1e3a8a" stroke-width="2"/><text y="-2" text-anchor="middle" font-size="9" fill="#6b7385">sasaran</text><text y="10" text-anchor="middle" font-size="10" font-weight="800" fill="#1e3a8a">dana kecemasan 🛟</text></g>
</svg>`;

const perisai = `<svg viewBox="0 0 320 180" class="pr-gbr" role="img" aria-label="Perisai takaful melindungi keluarga daripada hujan musibah">
  <rect width="320" height="180" rx="16" fill="#e6f2fb"/>
  ${Array.from({ length: 14 }, (_, k) => { const x = 18 + k * 22, l = (k * 0.37) % 1.4; return `<line x1="${x}" x2="${x - 4}" y1="0" y2="12" stroke="#5b8fc7" stroke-width="2.2" stroke-linecap="round" opacity="0">
    <animateTransform attributeName="transform" type="translate" values="0 -10;0 ${Math.abs(x - 160) < 80 ? 56 : 150}" dur="1.4s" begin="${l}s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="1.4s" begin="${l}s" repeatCount="indefinite"/></line>`; }).join('')}
  <text x="40" y="40" font-size="10" fill="#1769aa" font-weight="700">sakit</text><text x="250" y="32" font-size="10" fill="#1769aa" font-weight="700">kemalangan</text>
  <g class="pr-nadi"><path d="M160 58 C130 58 96 66 84 78 C84 120 110 150 160 168 C210 150 236 120 236 78 C224 66 190 58 160 58Z" fill="#1769aa" opacity=".14"/>
    <path d="M160 64 C134 64 104 71 92 81" stroke="#1769aa" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M160 64 C186 64 216 71 228 81" stroke="#1769aa" stroke-width="5" fill="none" stroke-linecap="round"/>
    <text x="160" y="58" text-anchor="middle" font-size="22">🛡️</text></g>
  <text x="160" y="130" text-anchor="middle" font-size="40">👨‍👩‍👧</text>
  <text x="160" y="158" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1769aa">keluarga terlindung</text>
</svg>`;

// Tabung tabarru': 5 peserta sumbang → dana → bantu peserta yang ditimpa musibah
const tabarru = (() => {
  const P = [[40, 40], [280, 40], [30, 140], [290, 140], [160, 166]];
  return `<svg viewBox="0 0 320 200" class="pr-gbr" role="img" aria-label="Konsep tabarru: peserta menyumbang ke dana bersama">
  <rect width="320" height="200" rx="16" fill="#f4f9f7"/>
  <circle cx="160" cy="96" r="38" fill="#0e8a80"/><circle cx="160" cy="96" r="38" fill="none" stroke="#2bb5a8" stroke-width="3" class="pr-gelang"/>
  <text x="160" y="92" text-anchor="middle" font-size="10" fill="#fff" font-weight="800">DANA</text><text x="160" y="106" text-anchor="middle" font-size="10" fill="#fff" font-weight="800">TABARRU'</text>
  ${P.map(([x, y], k) => `<g><circle cx="${x}" cy="${y}" r="16" fill="#fff" stroke="#0e8a80" stroke-width="2"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16">${k === 3 ? '🤕' : '🙂'}</text></g>
    ${k === 3 ? '' : `<circle r="5" fill="#f2c94c" stroke="#b8862b"><animateMotion dur="2.2s" begin="${k * 0.4}s" repeatCount="indefinite" path="M${x} ${y} L160 96"/></circle>`}`).join('')}
  <g><circle r="7" fill="#f2c94c" stroke="#b8862b" stroke-width="2"/><animateMotion dur="2.2s" begin="1s" repeatCount="indefinite" path="M160 96 L290 140"/></g>
  <text x="246" y="182" text-anchor="middle" font-size="10" font-weight="800" fill="#c62828">dibantu bila musibah</text>
  <text x="70" y="96" text-anchor="middle" font-size="10" fill="#0e8a80" font-weight="700">saling</text><text x="70" y="108" text-anchor="middle" font-size="10" fill="#0e8a80" font-weight="700">membantu</text>
</svg>`;
})();

// Graf RM200 sebulan: simpan biasa vs labur 6% setahun (andaian)
const grafLabur = (() => {
  const data = [[0, 0, 0], [5, 12000, 13954], [10, 24000, 32776], [15, 36000, 58164], [20, 48000, 92408]];
  const X = t => 40 + t / 20 * 260, Y = v => 160 - v / 100000 * 140;
  const garis = k => data.map(([t, ...v], i) => `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v[k]).toFixed(1)}`).join(' ');
  const lengkung = (() => { let d = ''; for (let t = 0; t <= 20; t += 0.5) { const n = t * 12, r = 0.005, v = n ? 200 * ((1 + r) ** n - 1) / r : 0; d += `${t ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v).toFixed(1)} `; } return d; })();
  return `<svg viewBox="0 0 320 190" class="pr-gbr" role="img" aria-label="Graf RM200 sebulan selama 20 tahun">
  <rect width="320" height="190" rx="16" fill="#f1faf8"/>
  ${[0, 25000, 50000, 75000, 100000].map(v => `<line x1="40" x2="300" y1="${Y(v)}" y2="${Y(v)}" stroke="#d8e7e3"/><text x="34" y="${Y(v) + 3}" text-anchor="end" font-size="8.5" fill="#6b7385">${v / 1000}k</text>`).join('')}
  ${data.map(([t]) => `<text x="${X(t)}" y="176" text-anchor="middle" font-size="9" fill="#6b7385">${t} thn</text>`).join('')}
  <path d="${garis(0)}" stroke="#9aa3ad" stroke-width="3.5" fill="none" stroke-linecap="round" class="pr-lukis"/>
  <path d="${lengkung}" stroke="#0e8a80" stroke-width="4.5" fill="none" stroke-linecap="round" class="pr-lukis l2"/>
  <circle r="6" fill="#f2c94c" stroke="#0e8a80" stroke-width="2.5"><animateMotion dur="4s" repeatCount="indefinite" path="${lengkung}"/></circle>
  <g class="pr-muncul" style="--d:2.4s"><rect x="196" y="${Y(92408) - 26}" width="98" height="20" rx="10" fill="#0e8a80"/><text x="245" y="${Y(92408) - 12}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">${rm(92408)}</text></g>
  <g class="pr-muncul" style="--d:1.2s"><rect x="210" y="${Y(48000) + 6}" width="84" height="20" rx="10" fill="#9aa3ad"/><text x="252" y="${Y(48000) + 20}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">${rm(48000)}</text></g>
</svg>`;
})();

// Pokok tumbuh (anak benih → pokok) untuk Kembang & Sucikan
const pokok = (label = '') => `<svg viewBox="0 0 120 130" class="pr-pokok" aria-hidden="true">
  <ellipse cx="60" cy="122" rx="40" ry="6" fill="#8b6b3d" opacity=".35"/>
  <rect x="55" y="70" width="10" height="52" rx="4" fill="#8b5e34" class="pr-batang"/>
  <g class="pr-daun"><circle cx="60" cy="56" r="30" fill="#3f9d3a"/><circle cx="38" cy="66" r="18" fill="#56b04a"/><circle cx="82" cy="66" r="18" fill="#56b04a"/><circle cx="60" cy="38" r="16" fill="#6cc25a"/>
    ${[[46, 50], [72, 46], [62, 70]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="5" fill="#f2c94c" class="pr-buah" style="animation-delay:${1.6 + k * .3}s"/>`).join('')}</g>
  ${label ? `<text x="60" y="${label.length > 4 ? 128 : 128}" text-anchor="middle" font-size="9" font-weight="800" fill="#5a3d1e">${label}</text>` : ''}
</svg>`;

// Donut faraid: isteri 1/8, anak lelaki 7/12, anak perempuan 7/24 (contoh RM240,000)
const donutFaraid = (() => {
  const R = 52, C = 2 * Math.PI * R, bah = [[1 / 8, '#c08a12'], [7 / 12, '#1769aa'], [7 / 24, '#d1477a']];
  let mula = 0;
  return `<svg viewBox="0 0 320 170" class="pr-gbr" role="img" aria-label="Contoh pembahagian faraid">
  <rect width="320" height="170" rx="16" fill="#f3f9ef"/>
  <g transform="translate(76 85) rotate(-90)">${bah.map(([f, c], i) => { const s = `<circle r="${R}" fill="none" stroke="${c}" stroke-width="26" stroke-dasharray="0 ${C}" stroke-dashoffset="${-mula * C}">
      <animate attributeName="stroke-dasharray" from="0 ${C}" to="${(f * C).toFixed(1)} ${C}" dur=".9s" begin="${0.3 + i * 0.9}s" fill="freeze"/></circle>`; mula += f; return s; }).join('')}</g>
  <text x="76" y="82" text-anchor="middle" font-size="10" fill="#6b7385">harta</text><text x="76" y="96" text-anchor="middle" font-size="12" font-weight="900" fill="#1b2333">${rm(240000)}</text>
  ${[['👩 Isteri', '1/8', 30000, '#c08a12'], ['👦 Anak lelaki', '7/12', 140000, '#1769aa'], ['👧 Anak perempuan', '7/24', 70000, '#d1477a']].map(([n, f, v, c], i) => `
  <g class="pr-muncul" style="--d:${0.6 + i * 0.9}s"><rect x="150" y="${30 + i * 42}" width="160" height="34" rx="10" fill="#fff" stroke="${c}" stroke-width="2"/>
    <text x="159" y="${44 + i * 42}" font-size="10.5" font-weight="800" fill="#1b2333">${n} · ${f}</text><text x="159" y="${58 + i * 42}" font-size="11" font-weight="900" fill="${c}">${rm(v)}</text></g>`).join('')}
</svg>`;
})();

// Rebat zakat: cukai RM1,500 – zakat RM1,200 = RM300
const rebat = `<div class="pr-rebat">
  <div><span>Cukai perlu dibayar</span><i><b style="--w:100%;--c:#c62828">${rm(1500)}</b></i></div>
  <div><span>Zakat pendapatan dibayar</span><i><b style="--w:80%;--c:#c08a12">− ${rm(1200)}</b></i></div>
  <div><span>Baki cukai</span><i><b style="--w:20%;--c:#0f9d58">${rm(300)}</b></i></div></div>`;

// Laluan 30 hari dengan watak berjalan
const laluan = `<svg viewBox="0 0 320 120" class="pr-gbr" role="img" aria-label="Laluan pelan 30 hari">
  <rect width="320" height="120" rx="16" fill="#fbf6ea"/>
  <path id="prJalan" d="M24 92 C70 92 70 40 120 40 S170 92 210 92 S260 40 296 40" stroke="#e3d6b8" stroke-width="12" fill="none" stroke-linecap="round"/>
  <path d="M24 92 C70 92 70 40 120 40 S170 92 210 92 S260 40 296 40" stroke="#c08a12" stroke-width="3" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/>
  ${[[24, 92, 'M1', '#1e3a8a'], [120, 40, 'M2', '#1769aa'], [210, 92, 'M3', '#0e8a80'], [296, 40, 'M4', '#c08a12']].map(([x, y, t, c]) => `<g><circle cx="${x}" cy="${y}" r="13" fill="${c}"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">${t}</text></g>`).join('')}
  <g><circle r="11" fill="#fff" stroke="#0b6e4f" stroke-width="2.5"/><text y="5" text-anchor="middle" font-size="13">🚶</text>
    <animateMotion dur="7s" repeatCount="indefinite" rotate="0" path="M24 92 C70 92 70 40 120 40 S170 92 210 92 S260 40 296 40"/></g>
  <text x="296" y="18" text-anchor="middle" font-size="16">🏁</text>
</svg>`;

// ---------- semakan piramid (interaktif) ----------
const SEMAK = [
  ['Ada simpanan kecemasan sekurang-kurangnya 3 bulan perbelanjaan', 'Gaji bersih sebenar sekurang-kurangnya 40%'],
  ['Ada takaful hayat / keluarga', 'Ada perlindungan perubatan (kad medikal)'],
  ['Menyimpan atau melabur secara berkala setiap bulan', 'Ada simpanan persaraan selain pencen / KWSP'],
  ['Penama takaful, KWSP & simpanan sudah dikemaskini', 'Ada wasiat, hibah atau amanah'],
  ['Membayar zakat pendapatan (cth potongan gaji)', 'Bersedekah atau berwakaf secara tetap'],
];
const FOKUS = [
  'Mulakan dengan tapak: kumpul dana kecemasan & kawal hutang. Guna <b>Semakan Gaji</b> dan <b>Rancang Bebas Hutang</b>.',
  'Tapak dah kukuh! Seterusnya pastikan keluarga terlindung: takaful hayat & kad medikal.',
  'Bagus! Sekarang masa untuk kembangkan harta: simpan & melabur secara berkala, patuh Syariah.',
  'Hebat! Rancang agihan harta: kemaskini penama, sediakan wasiat / hibah takaful supaya harta tak beku.',
  'Hampir ke puncak! Sucikan harta dengan zakat, sedekah & wakaf.',
  'MasyaAllah, piramid anda lengkap! Teruskan & semak semula setiap tahun.',
];

export function pasangPiramid(root, { wa = '', nama = '' } = {}) {
  const mesej = {
    takaful: `Salam, saya ${nama}. Saya baca ebook Piramid Kewangan Islam dan nak berbincang tentang perlindungan takaful.`,
    labur: `Salam, saya ${nama}. Saya baca ebook Piramid Kewangan Islam dan nak berbincang tentang pelaburan / simpanan patuh Syariah.`,
    umum: `Salam, saya ${nama}. Saya baru habis semak Piramid Kewangan Islam saya dan nak berbincang.`,
  };
  root.querySelectorAll('[data-wa]').forEach(a => { a.href = `https://wa.me/${wa}?text=${encodeURIComponent(mesej[a.dataset.wa] || mesej.umum)}`; });
  const f = root.querySelector('[data-semak]'); if (!f) return;
  const kira = () => {
    const ok = SEMAK.map((p, i) => p.every((_, j) => f.querySelector(`[name=s${i}_${j}]`).checked));
    let aras = 0; while (aras < 5 && ok[aras]) aras++;
    f.querySelectorAll('.pr-t').forEach(g => { const i = +g.dataset.t; g.classList.toggle('padam', i >= aras); g.classList.toggle('sorot', i === aras); });
    const jumlah = f.querySelectorAll('input:checked').length;
    f.querySelector('.pr-hasil').innerHTML = `<b>${aras === 0 ? 'Belum ada tingkat lengkap' : aras === 5 ? '🏆 Piramid lengkap!' : `Anda di Tingkat ${aras}: ${TINGKAT[aras - 1].ms}`}</b>
      <span>${jumlah}/10 ditanda</span><p>${aras < 5 ? `👉 Fokus seterusnya: <b>${TINGKAT[aras].ikon} ${TINGKAT[aras].ms}</b>. ` : ''}${FOKUS[aras]}</p>`;
  };
  f.addEventListener('change', kira); kira();
}

// ========================= EBOOK =========================
export const PIRAMID = {
  id: 'piramid', tajuk: 'Piramid Kewangan Islam', sub: 'Bina harta macam bina rumah: tapak dulu, baru bumbung', ikon: '🕌', warna: '#1e3a8a', warna2: '#c08a12',
  label: 'EBOOK PERCUMA · EDISI PENJAWAT AWAM', faham: 'Piramid Kewangan Islam', balik: '#/', kuizPilihan: true, percuma: true,
  muka: [
    { t: 'Kenapa piramid?', h: `
      <div class="pr-langit">${piramid()}</div>
      <div class="eb-hero biru">${HAFIZ({ senyum: false })}<div><p class="eb-q">"Saya nak terus melabur… tapi potongan koperasi banyak, takaful pun belum ada."</p></div></div>
      <div class="eb-hero emas">${AINA()}<div><p class="eb-q">"Piramid tak boleh dibina dari atas, Hafiz. Tapak dulu, baru naik."</p></div></div>
      <p>Kewangan Islam dibina macam piramid <b>5 tingkat</b>. Setiap tingkat bergantung kepada tingkat di bawahnya. Kalau tapak rapuh, apa yang di atas mudah runtuh.</p>
      <div class="pr-senarai">${TINGKAT.slice().reverse().map((t, k) => `<div style="--c:${t.c};--d:${0.2 + k * 0.15}s"><span>${t.ikon}</span><b>${5 - k}. ${t.ms}<small>${t.en}</small></b><em>${t.isi}</em></div>`).join('')}</div>
      ${kotak('ingat', '🎯 Tujuan akhir', 'Bukan sekadar kaya, tapi harta yang <b>halal, terlindung, berkembang, sampai kepada waris</b> dan <b>disucikan</b>, supaya berkat dunia & akhirat.')}` },

    { t: 'Tingkat 1 · Cipta Harta', h: `
      <div class="pr-pita" style="--c:#1e3a8a">🪙 WEALTH CREATION · TAPAK PIRAMID</div>
      ${balang}
      <p>Semua bermula dengan <b>pendapatan halal</b> dan <b>aliran tunai yang positif</b>: duit masuk mesti lebih daripada duit keluar.</p>
      <h4>Contoh: Cikgu Aina, gaji bersih ${rm(4000)}</h4>
      <div class="pr-bajet">${[['Keperluan', 50, '#1e3a8a'], ['Hutang & potongan', 25, '#d1477a'], ['Simpan & labur', 15, '#0e8a80'], ['Kehendak', 10, '#f2994a']].map(([n, p, c], i) => `<i style="--w:${p}%;--c:${c};--d:${i * .25}s"><b>${p}%</b></i>`).join('')}</div>
      <div class="pr-legend">${[['Keperluan', rm(2000), '#1e3a8a'], ['Hutang & potongan ANGKASA', rm(1000), '#d1477a'], ['Simpan & labur', rm(600), '#0e8a80'], ['Kehendak', rm(400), '#f2994a']].map(([n, v, c]) => `<span><i style="background:${c}"></i>${n} <b>${v}</b></span>`).join('')}</div>
      <div class="eb-5">${[['🛟', 'Dana kecemasan 3–6 bulan', `Belanja ${rm(2500)} sebulan → sasaran ${rm(7500)} – ${rm(15000)}`], ['📊', 'Gaji bersih sebenar ≥ 40%', 'Slip gaji + kad kredit, PayLater & kereta yang dibayar di luar slip'], ['❄️', 'Langsai hutang berfaedah tinggi', 'Guna kaedah Snowball / Avalanche'], ['🤲', 'Pendapatan halal & berkat', 'Elak riba, gharar & sumber syubhah']]
        .map(([i, t, d]) => `<div><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      <div class="pr-alat-g">${alat('#/semakan', '📊', 'Semakan Gaji saya')}${alat('#/hutang', '❄️', 'Rancang Bebas Hutang')}</div>` },

    { t: 'Tingkat 2 · Lindung Harta', h: `
      <div class="pr-pita" style="--c:#1769aa">🛡️ WEALTH PROTECTION</div>
      ${perisai}
      <p>Satu musibah, sama ada sakit kritikal, kemalangan atau kematian, boleh habiskan simpanan bertahun-tahun dalam masa beberapa bulan. Kos rawatan penyakit kritikal boleh mencecah <b>puluhan hingga ratusan ribu ringgit</b>.</p>
      <p>Ramai penjawat awam rasa <b>"kerajaan dah jaga"</b>. Hakikatnya, pencen terbitan untuk waris hanya sebahagian daripada pencen, kos rawatan swasta tidak ditanggung sepenuhnya, dan penjawat kontrak tiada pencen langsung.</p>
      <h4>Takaful: konsep saling membantu</h4>
      ${tabarru}
      <p>Peserta menyumbang (<b>tabarru'</b>) ke dana bersama. Bila seorang ditimpa musibah, dana itu membantunya. Bebas daripada riba, gharar & maisir.</p>
      <div class="pr-3">${[['💚', 'Takaful hayat / keluarga', 'Panduan kasar: perlindungan ±10× pendapatan setahun'], ['🏥', 'Perlindungan perubatan', 'Kad medikal untuk kos hospital'], ['💼', 'Perlindungan pendapatan', 'Bila tak boleh bekerja kerana sakit / hilang upaya']]
        .map(([i, t, d], k) => `<div style="--d:${k * .2}s"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      ${kotak('tip', '🧮 Contoh', `Pendapatan ${rm(4200)} sebulan = ${rm(50400)} setahun → perlindungan keluarga dicadangkan ± <b>${rm(504000)}</b>. Sumbangan takaful boleh dibayar terus melalui <b>potongan gaji</b>.`)}
      ${wa('takaful', 'Hubungi saya untuk berbincang tentang takaful')}
      <div class="pr-alat-g">${alat('#/perlindungan', '🛡️', 'Kira jurang perlindungan saya')}${alat('#/polisi', '📜', 'Polisi Takaful Saya')}</div>` },

    { t: 'Tingkat 3 · Kembang Harta', h: `
      <div class="pr-pita" style="--c:#0e8a80">📈 WEALTH ACCUMULATION</div>
      <div class="pr-hero-pokok">${pokok()}<div><b>Duit yang disimpan sahaja akan dimakan inflasi.</b><span>Duit yang dilabur dengan betul akan tumbuh macam pokok.</span></div></div>
      ${kotak('amaran', '🏛️ Pencen bukan cukup', `Pencen maksimum <b>60%</b> gaji akhir, dan elaun tetap hilang selepas bersara. Gaji akhir ${rm(6000)} + elaun ${rm(800)} → pencen ± ${rm(3600)}: kurang <b>${rm(3200)} sebulan</b>.`)}
      <h4>${rm(200)} sebulan selama 20 tahun</h4>
      ${grafLabur}
      <div class="pr-legend"><span><i style="background:#9aa3ad"></i>Simpan biasa <b>${rm(48000)}</b></span><span><i style="background:#0e8a80"></i>Labur (andaian 6% setahun) <b>${rm(92408)}</b></span></div>
      <p class="eb-besar">Modal yang sama, ${rm(48000)}. Beza hampir <b>${rm(44000)}</b> datang daripada <b>masa</b> & <b>pulangan berkompaun</b>.</p>
      <h4>Pilihan patuh Syariah</h4>
      <div class="eb-5">${[['🏦', 'Dana unit amanah Islamik', 'Diurus pengurus dana, boleh mula dengan jumlah kecil'], ['📜', 'Sukuk', 'Instrumen pendapatan tetap patuh Syariah'], ['📊', 'Saham patuh Syariah', 'Senarai disemak Majlis Penasihat Syariah SC'], ['🧓', 'Simpanan persaraan sendiri', 'Isi jurang pencen. Penjawat kontrak: KWSP Simpanan Syariah + simpanan sendiri']]
        .map(([i, t, d]) => `<div><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      ${kotak('amaran', '⚠️ Ingat', 'Pulangan 6% ialah <b>andaian contoh</b>, bukan jaminan. Pelaburan ada risiko. Nilai boleh naik dan turun. Pilih ikut tempoh & matlamat anda.')}
      ${wa('labur', 'Hubungi saya untuk berbincang tentang pelaburan / simpanan')}
      <div class="pr-alat-g">${alat('#/pencen', '🏛️', 'Pencen Saya: kira jurang persaraan')}${alat('#/rancang', '📈', 'Apps Kewangan Anda')}</div>` },

    { t: 'Tingkat 4 · Agih Harta', h: `
      <div class="pr-pita" style="--c:#3b8f2f">👨‍👩‍👧 WEALTH DISTRIBUTION</div>
      <p>Harta yang tidak dirancang boleh <b>beku</b> bertahun-tahun. Di Malaysia, berbilion ringgit harta dilaporkan masih belum dituntut oleh waris.</p>
      <h4>Contoh ringkas faraid</h4>
      ${donutFaraid}
      <p class="tiny muted">Contoh: suami meninggal, waris ialah isteri, seorang anak lelaki & seorang anak perempuan (andaian ibu bapa si mati telah meninggal). Isteri 1/8, baki dibahagi anak lelaki : perempuan = 2 : 1.</p>
      <div class="pr-4">${[['⚖️', 'Faraid', 'Pembahagian ikut hukum Islam selepas kematian'], ['📝', 'Wasiat', 'Untuk bukan waris, had <b>1/3</b> harta. Lantik wasi'], ['🎁', 'Hibah', 'Pemberian semasa hidup, cth hibah takaful kepada penama'], ['🤝', 'Amanah', 'Harta diurus pemegang amanah untuk anak kecil / OKU']]
        .map(([i, t, d], k) => `<div style="--d:${k * .18}s"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      ${kotak('ingat', '📌 Tahukah anda?', 'Pencen terbitan & ganjaran terbitan dibayar kepada <b>tanggungan yang layak</b> ikut peraturan pencen, bukan semua waris. Untuk wang KWSP (penjawat kontrak), penama <b>Muslim</b> bertindak sebagai <b>wasi</b> dan perlu agih ikut faraid. <b>Hibah takaful</b> pula terus kepada penama, tanpa tunggu faraid.')}
      <div class="eb-hero emas">${AINA()}<div><p class="eb-q">"Senaraikan semua aset & penama hari ini. Itu hadiah paling mudah untuk keluarga."</p></div></div>` },

    { t: 'Tingkat 5 · Sucikan Harta', h: `
      <div class="pr-pita" style="--c:#c08a12">🌱 WEALTH PURIFICATION · PUNCAK PIRAMID</div>
      <div class="pr-hero-pokok emas">${pokok()}<div><b>"Sedekah tidak akan mengurangkan harta."</b><span>(Hadis riwayat Muslim)</span></div></div>
      <h4>Zakat pendapatan: contoh kiraan</h4>
      <div class="pr-kira"><div><span>Pendapatan setahun</span><b>${rm(4200)} × 12 = ${rm(50400)}</b></div><div><span>Kadar zakat</span><b>2.5%</b></div><div class="jum"><span>Zakat setahun</span><b>${rm(1260)} <small>(${rm(105)} sebulan)</small></b></div></div>
      <p class="tiny muted">Zakat wajib bila cukup <b>nisab</b> (berdasarkan harga 85g emas) & <b>haul</b>. Kaedah kiraan berbeza ikut negeri, jadi rujuk pusat zakat negeri anda. Paling mudah: <b>Skim Potongan Gaji</b> zakat, dipotong terus setiap bulan.</p>
      <h4>Bonus: rebat cukai 💡</h4>
      ${rebat}
      <p>Zakat yang dibayar <b>ditolak terus daripada cukai</b> (rebat), bukan sekadar pelepasan.</p>
      <div class="pr-3">${[['🤲', 'Zakat', 'Wajib: 2.5% bila cukup nisab & haul'], ['💝', 'Sedekah', 'Sunat: bila-bila masa, berapa sahaja'], ['🕌', 'Wakaf', 'Pahala berterusan: wakaf tunai pun boleh']]
        .map(([i, t, d], k) => `<div style="--d:${k * .2}s"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      <div class="pr-alat-g">${alat('#/tax-saya', '🧮', 'Kira cukai saya (termasuk zakat)')}</div>` },

    { t: 'Semak piramid anda', h: `
      <p>Tandakan apa yang <b>sudah</b> anda ada. Piramid di bawah akan menyala ikut tingkat yang lengkap.</p>
      <form class="pr-semak" data-semak onsubmit="return false">
        <div class="pr-semak-pir">${piramid({ mini: true })}</div>
        <div class="pr-hasil"></div>
        ${SEMAK.map((p, i) => `<fieldset style="--c:${TINGKAT[i].c}"><legend>${TINGKAT[i].ikon} Tingkat ${i + 1} · ${TINGKAT[i].ms}</legend>
          ${p.map((x, j) => `<label><input type="checkbox" name="s${i}_${j}"><span>${x}</span></label>`).join('')}</fieldset>`).join('')}
      </form>
      <p class="tiny muted center">Semakan ini tidak disimpan & tidak dihantar ke mana-mana.</p>
      ${wa('umum', 'Bincang hasil semakan dengan saya')}` },

    { t: 'Pelan tindakan 30 hari', h: `
      ${laluan}
      <div class="pr-minggu">${[
        ['M1', 'Minggu 1 · Tapak', '#1e3a8a', 'Senaraikan pendapatan & belanja. Semak gaji bersih sebenar. Mula tabung kecemasan, walaupun RM50.', alat('#/semakan', '📊', 'Semakan Gaji')],
        ['M2', 'Minggu 2 · Perlindungan', '#1769aa', 'Semak takaful & kad medikal sedia ada. Cukupkah untuk keluarga?', alat('#/perlindungan', '🛡️', 'Perlindungan Saya')],
        ['M3', 'Minggu 3 · Kembang', '#0e8a80', 'Tetapkan simpanan / pelaburan berkala melalui potongan gaji atau auto-debit hari gaji.', wa('labur', 'Bincang pelaburan berkala')],
        ['M4', 'Minggu 4 · Agih & Suci', '#c08a12', 'Kemaskini penama takaful & simpanan. Mula rancang wasiat / hibah. Daftar Skim Potongan Gaji zakat.', alat('#/tax-saya', '🧮', 'Tax Saya')],
      ].map(([n, t, c, d, a], k) => `<div style="--c:${c};--d:${k * .2}s"><span>${n}</span><div><b>${t}</b><p>${d}</p>${a}</div></div>`).join('')}</div>
      ${kotak('tip', '🔁 Ulang setiap tahun', 'Gaji naik, kahwin, dapat anak, beli rumah? Semak semula piramid anda.')}` },

    { t: 'Rumusan', h: `
      <div class="pr-langit">${piramid()}</div>
      <div class="pr-rumus">${[['🪙', 'Cipta', 'pendapatan halal, aliran tunai positif, hutang terkawal'], ['🛡️', 'Lindung', 'takaful & perlindungan perubatan'], ['📈', 'Kembang', 'melabur berkala, patuh Syariah, jangka panjang'], ['👨‍👩‍👧', 'Agih', 'faraid, wasiat, hibah, amanah & penama'], ['🌱', 'Sucikan', 'zakat, sedekah & wakaf']]
        .map(([i, t, d], k) => `<div style="--d:${k * .15}s"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      <div class="eb-hero hijau">${HAFIZ()}${AINA()}</div>
      <p class="center"><b>Tapak dulu, baru bumbung.</b> Semoga harta kita halal, terlindung, berkembang, sampai kepada waris & diberkati. 🤲</p>`,
      kuiz: [
        { s: 'Tingkat mana patut dikukuhkan dahulu?', p: ['Wealth Purification', 'Wealth Accumulation', 'Wealth Creation', 'Wealth Distribution'], j: 2 },
        { s: 'Wasiat untuk bukan waris dihadkan kepada…', p: ['1/8 harta', '1/3 harta', '1/2 harta', 'Tiada had'], j: 1 },
        { s: 'Kadar zakat pendapatan / simpanan ialah…', p: ['1%', '2.5%', '5%', '10%'], j: 1 },
        { s: 'Takaful & kad medikal termasuk dalam tingkat…', p: ['Wealth Protection', 'Wealth Creation', 'Wealth Distribution', 'Wealth Purification'], j: 0 },
      ] },
  ],
};
