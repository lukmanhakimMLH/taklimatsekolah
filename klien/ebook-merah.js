// Ebook "Merah Jangan Takut" – 5 Golden Rules unit trust + RCA (Ringgit Cost Averaging) melalui KWSP.
// Baca sahaja, kuiz pilihan. Gambar SVG/CSS bergerak (SMIL supaya jalan di iPhone).
import { AINA, HAFIZ } from './ebook-hutang.js';

const rm = n => 'RM' + Math.round(n).toLocaleString('en-MY');
const kotak = (jenis, tajuk, isi) => `<div class="eb-k ${jenis}"><b>${tajuk}</b><div>${isi}</div></div>`;
const wa = (topik, teks) => `<a class="pr-wa" data-wa="${topik}" href="#" target="_blank" rel="noopener"><span>💬</span><b>${teks}</b><em>WhatsApp ›</em></a>`;
const pita = (c, t) => `<div class="pr-pita" style="--c:${c}">${t}</div>`;

// ---------- 5 Golden Rules (roda) ----------
export const RULES = [
  { n: 1, t: 'Jangka Panjang', c: '#243b87', d: 'Labur untuk 5 tahun ke atas. Masa ialah kawan pelabur.' },
  { n: 2, t: 'Labur Berkala', c: '#d9a43a', d: 'Labur setiap 3 bulan guna KWSP, tak kira harga naik atau turun.' },
  { n: 3, t: 'Pantau & Semak', c: '#3a8a88', d: 'Semak & imbang semula portfolio setiap 3 bulan.' },
  { n: 4, t: 'Peluang Pasaran', c: '#d8703a', d: 'Pasaran merah = harga diskaun. Tambah, jangan lari.' },
  { n: 5, t: 'Ambil Untung', c: '#b52a33', d: 'Capai sasaran? Ambil sebahagian untung & susun semula.' },
];
function roda({ sorot = 0 } = {}) {
  const cx = 160, cy = 150, R = 118, r = 54, gap = 0.035, a0 = -Math.PI / 2 - Math.PI / 5;
  const pt = (rad, a) => `${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`;
  const seg = RULES.map((x, i) => {
    const a1 = a0 + i * 2 * Math.PI / 5 + gap, a2 = a0 + (i + 1) * 2 * Math.PI / 5 - gap, am = (a1 + a2) / 2;
    const [l1, ...l2a] = x.t.split(' '), l2 = l2a.join(' ');
    return `<g class="mr-seg ${sorot === x.n ? 'on' : ''} ${sorot && sorot !== x.n ? 'malap' : ''}" style="--d:${(i * .18).toFixed(2)}s">
      <path d="M${pt(R, a1)} A${R} ${R} 0 0 1 ${pt(R, a2)} L${pt(r, a2)} A${r} ${r} 0 0 0 ${pt(r, a1)}Z" fill="${x.c}" stroke="#fff" stroke-width="3"/>
      <text x="${pt(86, am).split(' ')[0]}" y="${+pt(86, am).split(' ')[1] - 8}" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">${x.n}</text>
      <text x="${pt(86, am).split(' ')[0]}" y="${+pt(86, am).split(' ')[1] + 7}" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${l1}</text>
      <text x="${pt(86, am).split(' ')[0]}" y="${+pt(86, am).split(' ')[1] + 18}" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${l2 || ''}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 320 300" class="pr-gbr mr-roda" role="img" aria-label="5 Golden Rules">
    <rect width="320" height="300" rx="16" fill="#fbf8f2"/>
    <circle cx="${cx}" cy="${cy}" r="${R + 10}" fill="none" stroke="#e8e1d2" stroke-width="4" stroke-dasharray="6 8"><animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="30s" repeatCount="indefinite"/></circle>
    ${seg}
    <circle cx="${cx}" cy="${cy}" r="${r - 6}" fill="#fff" stroke="#f0d6d8" stroke-width="2"/>
    <text x="${cx}" y="${cy - 10}" text-anchor="middle" font-size="18">🏛️</text>
    <text x="${cx}" y="${cy + 8}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1b2333">JALAN KE</text>
    <text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="9.5" font-weight="900" fill="#b52a33">KEKAYAAN</text>
  </svg>`;
}

// ---------- graf NAV merah → hijau ----------
const grafMerah = (() => {
  const P = [[0, 1.00], [1, 1.04], [2, 0.97], [3, 0.88], [4, 0.80], [5, 0.84], [6, 0.92], [7, 1.00], [8, 1.07], [9, 1.12]];
  const X = i => 26 + i * 31, Y = v => 150 - (v - 0.74) / 0.42 * 120;
  const d = P.map(([i, v], k) => `${k ? 'L' : 'M'}${X(i)} ${Y(v).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 320 180" class="pr-gbr" role="img" aria-label="Harga jatuh ke zon merah kemudian pulih">
  <rect width="320" height="180" rx="16" fill="#f7f8fb"/>
  <rect x="20" y="${Y(1)}" width="290" height="${150 - Y(1)}" fill="#fde7e7" opacity=".7"/>
  <line x1="20" x2="310" y1="${Y(1)}" y2="${Y(1)}" stroke="#9aa3ad" stroke-dasharray="4 4"/>
  <text x="306" y="${Y(1) + 12}" text-anchor="end" font-size="8.5" fill="#6b7385">harga anda beli</text>
  <text x="300" y="${Y(0.78)}" text-anchor="end" font-size="10" font-weight="900" fill="#c62828">ZON MERAH 😱</text>
  <path d="${d}" stroke="#1b2333" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" class="pr-lukis"/>
  <circle r="7" fill="#fff" stroke-width="3"><animateMotion dur="5s" repeatCount="indefinite" path="${d}"/>
    <animate attributeName="stroke" values="#1f8a5b;#1f8a5b;#c62828;#c62828;#1f8a5b;#1f8a5b" keyTimes="0;.2;.3;.6;.72;1" dur="5s" repeatCount="indefinite"/></circle>
  <g transform="translate(${X(4)} ${Y(0.8) + 18})"><text text-anchor="middle" font-size="9" font-weight="800" fill="#c62828">−20%</text></g>
  <g transform="translate(${X(9)} ${Y(1.12) - 8})"><text text-anchor="middle" font-size="9" font-weight="800" fill="#1f8a5b">+12%</text></g>
  <text x="26" y="172" font-size="8.5" fill="#6b7385">Jual masa panik = rugi betul-betul. Tahan & tambah = untung bila pulih.</text>
</svg>`;
})();

// ---------- KLCI 2020 (anggaran bulat) ----------
const klci = (() => {
  const P = [['Jan', 1530], ['Feb', 1480], ['Mac', 1220], ['Apr', 1400], ['Mei', 1470], ['Jun', 1500], ['Jul', 1600], ['Ogo', 1530], ['Sep', 1500], ['Okt', 1500], ['Nov', 1560], ['Dis', 1630]];
  const X = i => 30 + i * 25, Y = v => 150 - (v - 1150) / 550 * 120;
  const d = P.map(([, v], i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 320 185" class="pr-gbr" role="img" aria-label="FBM KLCI tahun 2020">
  <rect width="320" height="185" rx="16" fill="#f3f6fb"/>
  <text x="20" y="22" font-size="11" font-weight="900" fill="#1b2333">FBM KLCI 2020 (anggaran, mata)</text>
  ${[1200, 1400, 1600].map(v => `<line x1="30" x2="305" y1="${Y(v)}" y2="${Y(v)}" stroke="#dfe5ee"/><text x="26" y="${Y(v) + 3}" text-anchor="end" font-size="8" fill="#6b7385">${v}</text>`).join('')}
  ${P.map(([m], i) => `<text x="${X(i)}" y="168" text-anchor="middle" font-size="8" fill="#6b7385">${m}</text>`).join('')}
  <path d="${d}" stroke="#243b87" stroke-width="3.5" fill="none" stroke-linejoin="round" class="pr-lukis"/>
  <g class="pr-muncul" style="--d:1s"><circle cx="${X(2)}" cy="${Y(1220)}" r="6" fill="#c62828"/><text x="${X(2) + 10}" y="${Y(1220) + 4}" font-size="9" font-weight="900" fill="#c62828">COVID: ±1,200 😱</text></g>
  <g class="pr-muncul" style="--d:2s"><circle cx="${X(11)}" cy="${Y(1630)}" r="6" fill="#1f8a5b"/><text x="${X(11) - 8}" y="${Y(1630) - 9}" text-anchor="end" font-size="9" font-weight="900" fill="#1f8a5b">Akhir 2020: ±1,600 🎉</text></g>
</svg>`;
})();

// ---------- animasi setiap rule ----------
const anakPokok = `<svg viewBox="0 0 320 140" class="pr-gbr" role="img" aria-label="Pelaburan tumbuh dengan masa">
  <rect width="320" height="140" rx="16" fill="#eef1fb"/>
  ${[['1 thn', 0.35, 40], ['3 thn', 0.6, 110], ['5 thn', 0.85, 180], ['10 thn', 1.15, 255]].map(([t, s, x], k) => `
  <g transform="translate(${x} 112)"><g class="mr-tumbuh" style="--d:${k * .45}s"><g transform="scale(${s})">
    <rect x="-4" y="-50" width="8" height="50" rx="3" fill="#8b5e34"/><circle cx="0" cy="-58" r="22" fill="#3f9d3a"/><circle cx="-14" cy="-48" r="12" fill="#56b04a"/><circle cx="14" cy="-48" r="12" fill="#56b04a"/></g></g>
    <text y="20" text-anchor="middle" font-size="10" font-weight="800" fill="#243b87">${t}</text></g>`).join('')}
</svg>`;

const kalendar = `<svg viewBox="0 0 320 150" class="pr-gbr" role="img" aria-label="Labur berkala setiap 3 bulan guna KWSP">
  <rect width="320" height="150" rx="16" fill="#fdf6e6"/>
  ${[['Jan', '21k'], ['Apr', '15.5k'], ['Jul', '11.7k'], ['Okt', '9k']].map(([m, v], i) => { const x = 22 + i * 72; return `
  <g><rect x="${x}" y="66" width="60" height="66" rx="8" fill="#fff" stroke="#d9a43a" stroke-width="2"/><rect x="${x}" y="66" width="60" height="16" rx="6" fill="#d9a43a"/>
    <text x="${x + 30}" y="78" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">${m}</text>
    <text x="${x + 30}" y="104" text-anchor="middle" font-size="14" opacity="0">✅<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;${(i / 4 + .12).toFixed(2)};${(i / 4 + .14).toFixed(2)};1" dur="6s" repeatCount="indefinite"/></text>
    <text x="${x + 30}" y="124" text-anchor="middle" font-size="9.5" font-weight="900" fill="#8a6414" opacity="0">RM${v}<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;${(i / 4 + .12).toFixed(2)};${(i / 4 + .14).toFixed(2)};1" dur="6s" repeatCount="indefinite"/></text>
    <circle cx="${x + 30}" r="8" fill="#f2c94c" stroke="#b8862b" stroke-width="2" opacity="0"><animate attributeName="cy" values="10;96" dur=".9s" begin="${(i * 1.5).toFixed(1)}s;${(i * 1.5 + 6).toFixed(1)}s;${(i * 1.5 + 12).toFixed(1)}s;${(i * 1.5 + 18).toFixed(1)}s"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;.8;1" dur=".9s" begin="${(i * 1.5).toFixed(1)}s;${(i * 1.5 + 6).toFixed(1)}s;${(i * 1.5 + 12).toFixed(1)}s;${(i * 1.5 + 18).toFixed(1)}s"/></circle></g>`; }).join('')}
  <text x="20" y="28" font-size="11" font-weight="900" fill="#8a6414">Setiap 3 bulan guna KWSP · tak perlu teka harga</text>
  <text x="20" y="46" font-size="9.5" fill="#6b7385">Jumlah ikut kelayakan KWSP pada masa itu.</text>
</svg>`;

const sukuTahun = `<svg viewBox="0 0 320 160" class="pr-gbr" role="img" aria-label="Semak portfolio setiap 3 bulan">
  <rect width="320" height="160" rx="16" fill="#eaf5f4"/>
  <line x1="30" x2="290" y1="70" y2="70" stroke="#b9dcd9" stroke-width="6" stroke-linecap="round"/>
  ${['Mac', 'Jun', 'Sep', 'Dis'].map((m, i) => { const x = 40 + i * 80; return `<g class="pr-muncul" style="--d:${.3 + i * .35}s"><circle cx="${x}" cy="70" r="18" fill="#3a8a88"/><text x="${x}" y="75" text-anchor="middle" font-size="14">🔍</text><text x="${x}" y="106" text-anchor="middle" font-size="10" font-weight="900" fill="#1f5c5a">${m}</text></g>`; }).join('')}
  <text font-size="18">🧐<animateMotion dur="6s" repeatCount="indefinite" path="M30 50 L280 50"/></text>
  <text x="160" y="130" text-anchor="middle" font-size="10" fill="#1f5c5a" font-weight="700">Semak prestasi · imbang semula · tambah bila merah</text>
  <text x="160" y="146" text-anchor="middle" font-size="9" fill="#6b7385">Bukan setiap hari tengok harga!</text>
</svg>`;

const sale = `<svg viewBox="0 0 320 160" class="pr-gbr" role="img" aria-label="Pasaran merah seperti jualan murah">
  <rect width="320" height="160" rx="16" fill="#fff1e8"/>
  <g transform="translate(62 82) scale(.85)"><g><path d="M-48 -30 L20 -30 L48 0 L20 30 L-48 30 Z" fill="#d8703a"/><circle cx="24" cy="0" r="6" fill="#fff1e8"/>
    <text x="-14" y="-4" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">SALE</text><text x="-14" y="14" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">−20%</text>
    <animateTransform attributeName="transform" type="rotate" values="-8;8;-8" dur="2s" repeatCount="indefinite"/></g></g>
  <text x="116" y="50" font-size="9.5" font-weight="900" fill="#8a3a12">Kedai diskaun 20%? Orang beratur.</text>
  <text x="116" y="68" font-size="9.5" font-weight="900" fill="#8a3a12">Pasaran diskaun 20%? Orang lari. 🤔</text>
  <text x="116" y="98" font-size="9.5" fill="#3d4556">RM1,000 ÷ RM1.00 = 1,000 unit</text>
  <text x="116" y="116" font-size="9.5" font-weight="800" fill="#1f8a5b">RM1,000 ÷ RM0.80 = 1,250 unit<animate attributeName="opacity" values=".3;1;.3" dur="1.6s" repeatCount="indefinite"/></text>
  <text x="116" y="140" font-size="9" fill="#6b7385">Duit sama, 25% lebih unit.</text>
</svg>`;

const sasaran = `<svg viewBox="0 0 320 170" class="pr-gbr" role="img" aria-label="Ambil untung bila capai sasaran">
  <rect width="320" height="170" rx="16" fill="#fbecee"/>
  <line x1="24" x2="300" y1="46" y2="46" stroke="#b52a33" stroke-width="2" stroke-dasharray="6 5"/><text x="300" y="38" text-anchor="end" font-size="9.5" font-weight="900" fill="#b52a33">🎯 sasaran +15%</text>
  <path d="M24 140 L70 120 L110 128 L150 96 L190 104 L230 66 L262 46" stroke="#1f8a5b" stroke-width="4" fill="none" stroke-linecap="round" class="pr-lukis"/>
  <g class="pr-muncul" style="--d:2s"><text x="262" y="40" text-anchor="middle" font-size="18">🚩</text></g>
  ${[0, .5, 1].map(l => `<circle r="6" fill="#f2c94c" stroke="#b8862b" stroke-width="2" opacity="0"><animateMotion dur="2s" begin="${2.2 + l}s" repeatCount="indefinite" path="M262 52 Q290 100 262 140"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="2s" begin="${2.2 + l}s" repeatCount="indefinite"/></circle>`).join('')}
  <rect x="210" y="136" width="96" height="26" rx="13" fill="#fff" stroke="#b52a33" stroke-width="1.5"/><text x="258" y="153" text-anchor="middle" font-size="9" font-weight="900" fill="#b52a33">💰 untung diambil</text>
</svg>`;

// ---------- RCA melalui KWSP ----------
// Skim Pelaburan Ahli KWSP: setiap 3 bulan boleh labur 30% daripada simpanan Akaun Persaraan yang melebihi Simpanan Asas.
// Caruman bulanan (pekerja 11% + majikan 13%/12%) → 75% masuk Akaun Persaraan. Simpanan Asas dianggap tetap dalam tempoh contoh.
const HARGA = [1.00, 0.85, 0.75, 0.90], AKHIR = 1.00, BULAN = ['Sekarang', 'Bulan 3', 'Bulan 6', 'Bulan 9'];
export const carumanPersaraan = gaji => gaji * (0.11 + (gaji <= 5000 ? 0.13 : 0.12)) * 0.75;
export function kiraRca(lebihan, gaji) {
  let E = lebihan; const tambah = carumanPersaraan(gaji) * 3;
  const rows = HARGA.map((h, i) => { const rmx = Math.max(0, E) * 0.3; const r = { b: BULAN[i], lebih: E, h, rm: rmx, u: rmx / h }; E = E - rmx + tambah; return r; });
  const modal = rows.reduce((a, r) => a + r.rm, 0), unit = rows.reduce((a, r) => a + r.u, 0), nilai = unit * AKHIR;
  return { rows, modal, unit, nilai, tambah, untung: nilai - modal, pct: modal ? (nilai - modal) / modal * 100 : 0, kos: unit ? modal / unit : 0, lebihUnit: modal ? (unit - modal) / modal * 100 : 0 };
}
const jadualRca = k => `<table class="mr-tb"><thead><tr><th>Bila</th><th>Boleh labur (30%)</th><th>Harga NAV</th><th>Unit dapat</th></tr></thead><tbody>
  ${k.rows.map((r, i) => `<tr class="${r.h < 1 ? 'merah' : ''}" style="--d:${i * .3}s"><td>${r.b}</td><td>${rm(r.rm)}</td><td>RM${r.h.toFixed(2)}${r.h < 1 ? ' 🔴' : ''}</td><td><b>${Math.round(r.u).toLocaleString('en-MY')}</b></td></tr>`).join('')}
  <tr class="jum"><td>Jumlah</td><td>${rm(k.modal)}</td><td></td><td>${Math.round(k.unit).toLocaleString('en-MY')}</td></tr></tbody></table>
  <div class="mr-hasil"><div><span>Jumlah dilabur</span><b>${rm(k.modal)}</b></div><div><span>Nilai bila harga balik RM1.00</span><b class="hijau">${rm(k.nilai)}</b></div>
    <div><span>Untung</span><b class="hijau">+${rm(k.untung)} (${k.pct.toFixed(1)}%)</b></div><div><span>Kos purata seunit</span><b>RM${k.kos.toFixed(3)}</b></div></div>`;
const contoh = kiraRca(70000, 5000);
const bakulUnit = (() => {
  const k = contoh, M = 26000;
  return `<svg viewBox="0 0 320 180" class="pr-gbr" role="img" aria-label="Jumlah boleh dilabur & unit diperoleh setiap 3 bulan">
  <rect width="320" height="180" rx="16" fill="#f1f8f3"/>
  <text x="18" y="22" font-size="10.5" font-weight="900" fill="#0b6e4f">Setiap 3 bulan: jumlah KWSP & unit dapat</text>
  <text x="18" y="38" font-size="9" font-weight="800" fill="#c62828">🔴 harga merah = unit lebih banyak untuk setiap ringgit</text>
  ${k.rows.map((r, i) => { const x = 26 + i * 74, hR = r.rm / M * 100, hU = r.u / M * 100; return `<g>
    <rect x="${x}" y="${150 - hR}" width="26" height="${hR}" rx="5" fill="#d9a43a" class="mr-bar" style="--d:${i * .4}s"/>
    <rect x="${x + 29}" y="${150 - hU}" width="26" height="${hU}" rx="5" fill="${r.h < 1 ? '#c62828' : '#243b87'}" opacity=".85" class="mr-bar" style="--d:${i * .4 + .2}s"/>
    <text x="${x + 13}" y="${145 - hR}" text-anchor="middle" font-size="8" font-weight="900" fill="#8a6414">${(r.rm / 1000).toFixed(1)}k</text>
    <text x="${x + 42}" y="${145 - hU}" text-anchor="middle" font-size="8" font-weight="900" fill="#1b2333">${(r.u / 1000).toFixed(1)}k</text>
    <text x="${x + 28}" y="164" text-anchor="middle" font-size="8.5" fill="#3d4556">${r.b}</text><text x="${x + 28}" y="175" text-anchor="middle" font-size="8" fill="#6b7385">RM${r.h.toFixed(2)}</text></g>`; }).join('')}
  <rect x="228" y="46" width="9" height="9" rx="2" fill="#d9a43a"/><text x="240" y="54" font-size="8" fill="#3d4556">RM dilabur</text>
  <rect x="228" y="60" width="9" height="9" rx="2" fill="#c62828"/><text x="240" y="68" font-size="8" fill="#3d4556">unit dapat</text>
</svg>`;
})();

export function pasangMerah(root, { wa: no = '', nama = '' } = {}) {
  const mesej = {
    merah: `Salam, saya ${nama}. Portfolio saya tengah merah. Saya nak bincang dulu sebelum buat apa-apa.`,
    kwsp: `Salam, saya ${nama}. Saya baca ebook Merah Jangan Takut dan nak tahu cara labur berkala guna KWSP.`,
  };
  root.querySelectorAll('[data-wa]').forEach(a => { a.href = `https://wa.me/${no}?text=${encodeURIComponent(mesej[a.dataset.wa] || mesej.merah)}`; });
  const f = root.querySelector('[data-rca]'); if (!f) return;
  const out = f.querySelector('.mr-out');
  const kira = () => {
    const n = x => Math.max(0, Number(String(f.querySelector(`[name=${x}]`).value).replace(/[^\d.]/g, '')) || 0);
    out.innerHTML = `<p class="tiny muted" style="margin:0 0 6px">Caruman masuk Akaun Persaraan ≈ <b>${rm(carumanPersaraan(n('gaji')))}</b> sebulan (75% daripada caruman 11% + ${n('gaji') <= 5000 ? 13 : 12}%).</p>` + jadualRca(kiraRca(n('lebih'), n('gaji')));
  };
  f.addEventListener('input', kira); kira();
}


// ========================= EBOOK =========================
export const MERAH = {
  id: 'merah', tajuk: 'Merah Jangan Takut', sub: '5 Golden Rules unit trust & kuasa RCA', ikon: '📉', warna: '#9b1c24', warna2: '#1f8a5b',
  label: 'EBOOK · BIJAK KEWANGAN', faham: 'cara hadapi pasaran merah', balik: '#/', kuizPilihan: true, pasang: pasangMerah,
  muka: [
    { t: 'Kenapa merah rasa nak lari?', h: `
      ${grafMerah}
      <div class="eb-hero biru">${HAFIZ({ senyum: false })}<div><p class="eb-q">"Portfolio saya −8%! Baik saya keluarkan semua sebelum habis."</p></div></div>
      <div class="eb-hero emas">${AINA()}<div><p class="eb-q">"Rugi tu belum jadi rugi selagi awak tak jual, Hafiz."</p></div></div>
      <div class="pr-4">${[['📄', 'Rugi atas kertas', 'Harga turun, tapi <b>unit anda masih sama</b>. Bila harga pulih, nilai pulih.'], ['💸', 'Rugi sebenar', 'Berlaku bila anda <b>jual</b> masa harga rendah. Rugi itu terkunci.']]
        .map(([i, t, d], k) => `<div style="--d:${k * .2}s"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      ${kotak('ingat', '🧠 Ingat', 'Emosi paling kuat bila pasaran paling rendah. Waktu itulah keputusan paling mahal selalu dibuat.')}` },

    { t: 'Merah itu biasa', h: `
      ${klci}
      <p>Pasaran saham memang turun naik. Kejatuhan 10–20% berlaku dari semasa ke semasa, dan setiap kali ia terasa seperti "kali ini lain".</p>
      <p class="eb-besar">Mac 2020, ketika COVID-19, FBM KLCI jatuh ke sekitar <b>1,200 mata</b>. Menjelang akhir 2020, ia kembali ke sekitar <b>1,600 mata</b>. Yang jual pada Mac terlepas pemulihan itu.</p>
      <h4>5 Golden Rules: Jalan ke Kekayaan</h4>
      ${roda()}
      <div class="mr-rules">${RULES.map((x, k) => `<div style="--c:${x.c};--d:${k * .15}s"><span>${x.n}</span><b>${x.t}<small>${x.d}</small></b></div>`).join('')}</div>
      <p class="tiny muted">Angka indeks dibundarkan untuk tujuan contoh. Prestasi lalu bukan jaminan prestasi akan datang.</p>` },

    { t: 'Rule 1 · Jangka Panjang', h: `
      ${roda({ sorot: 1 })}
      ${pita('#243b87', '1 · JANGKA PANJANG')}
      ${anakPokok}
      <p>Unit trust ialah pelaburan <b>jangka panjang</b>, sekurang-kurangnya 5 tahun. Dalam tempoh pendek, harga boleh naik turun. Dalam tempoh panjang, turun naik itu menjadi lebih kecil berbanding pertumbuhan.</p>
      <div class="eb-5">${[['🎯', 'Ikut matlamat', 'Persaraan, pendidikan anak, rumah'], ['⏳', 'Duit yang tak perlu dalam 5 tahun', 'Duit kecemasan jangan dilabur di sini'], ['🌱', 'Biar masa bekerja', 'Pulangan berkompaun perlukan masa']]
        .map(([i, t, d]) => `<div><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>` },

    { t: 'Rule 2 · Labur Berkala', h: `
      ${roda({ sorot: 2 })}
      ${pita('#d9a43a', '2 · LABUR BERKALA')}
      ${kalendar}
      <p>Labur secara <b>berkala</b>, contohnya <b>setiap 3 bulan guna KWSP</b>, <b>tak kira harga naik atau turun</b>. Ini dipanggil <b>Ringgit Cost Averaging (RCA)</b>.</p>
      <div class="pr-3">${[['📈', 'Harga naik', 'Dapat kurang unit, tapi nilai sedia ada naik'], ['📉', 'Harga turun', 'Dapat LEBIH unit pada harga diskaun'], ['😌', 'Tenang', 'Tak perlu teka bila masa terbaik']]
        .map(([i, t, d], k) => `<div style="--d:${k * .2}s"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      ${kotak('tip', '💡 Rahsia', 'RCA buat pasaran merah jadi <b>kawan</b>, bukan musuh. Lihat contoh sebenar dengan KWSP di muka 8.')}` },

    { t: 'Rule 3 · Pantau & Semak', h: `
      ${roda({ sorot: 3 })}
      ${pita('#3a8a88', '3 · PANTAU & SEMAK · SETIAP 3 BULAN')}
      ${sukuTahun}
      <p>Semak portfolio anda <b>setiap 3 bulan</b> bersama perunding. Bukan setiap hari. Tengok harga setiap hari hanya menambah cemas.</p>
      <div class="eb-cek">${['Adakah dana masih sesuai dengan matlamat & tempoh?', 'Adakah agihan aset lari dari pelan? Imbang semula', 'Ada peluang tambah unit ketika harga rendah?', 'Ada simpanan KWSP baharu yang boleh dilabur?'].map(x => `<div>🔍 ${x}</div>`).join('')}</div>
      ${wa('merah', 'Tempah sesi semakan portfolio 3 bulan dengan saya')}` },

    { t: 'Rule 4 · Peluang Pasaran', h: `
      ${roda({ sorot: 4 })}
      ${pita('#d8703a', '4 · PELUANG PASARAN')}
      ${sale}
      <blockquote class="mr-petik">"Be fearful when others are greedy, and greedy when others are fearful."<cite>Warren Buffett</cite></blockquote>
      <p>Maksudnya: <b>berhati-hati</b> bila semua orang terlalu yakin, dan <b>berani</b> bila semua orang takut. Pasaran merah ialah masa harga <b>diskaun</b>.</p>
      ${kotak('ingat', '⚠️ Bijak, bukan nekad', 'Tambah pelaburan ikut kemampuan & pelan, bukan guna duit kecemasan atau berhutang.')}` },

    { t: 'Rule 5 · Ambil Untung', h: `
      ${roda({ sorot: 5 })}
      ${pita('#b52a33', '5 · AMBIL UNTUNG')}
      ${sasaran}
      <p>Tetapkan <b>sasaran</b> dari awal. Bila sasaran dicapai, ambil <b>sebahagian</b> untung dan susun semula portfolio. Jangan tamak tunggu "naik lagi sikit".</p>
      <div class="eb-5">${[['🎯', 'Tetapkan sasaran', 'Contoh: +10% hingga +15%, ikut jenis dana'], ['✂️', 'Ambil sebahagian', 'Kunci untung, baki terus bekerja'], ['🔄', 'Susun semula', 'Pindah ke dana lebih stabil / tunggu peluang merah seterusnya']]
        .map(([i, t, d]) => `<div><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      <p class="tiny muted">Untuk pelaburan melalui KWSP, hasil jualan unit akan dikreditkan semula ke akaun KWSP anda.</p>` },

    { t: 'Merah adalah peluang: RCA dengan KWSP', h: `
      ${pita('#0b6e4f', '💚 RINGGIT COST AVERAGING · KWSP')}
      <p>Duit dalam <b>Akaun Persaraan (Akaun 1)</b> hanya boleh dikeluarkan pada umur <b>55 tahun</b>. Tapi melalui <b>Skim Pelaburan Ahli KWSP</b>, sebahagiannya boleh dilaburkan dalam unit trust supaya terus berkembang.</p>
      <div class="pr-3">${[['🧮', '30% lebihan', 'Boleh labur 30% daripada simpanan yang melebihi Simpanan Asas'], ['⏳', 'Setiap 3 bulan', 'Boleh mohon semula selepas 3 bulan'], ['💼', '75% caruman', 'Caruman bulanan masuk ke Akaun Persaraan']]
        .map(([i, t, d], k) => `<div style="--d:${k * .2}s"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      <h4>Contoh: lebihan atas Simpanan Asas ${rm(70000)}, gaji ${rm(5000)}</h4>
      <p class="small">Caruman 24% × 75% ≈ <b>${rm(carumanPersaraan(5000))}</b> masuk Akaun Persaraan sebulan, iaitu <b>${rm(contoh.tambah)}</b> setiap 3 bulan. Kerana setiap kali hanya 30% boleh dilabur, jumlahnya mengecil: <b>${contoh.rows.map(r => rm(r.rm)).join(' → ')}</b>.</p>
      ${bakulUnit}
      ${jadualRca(contoh)}
      <div class="eb-banding"><div class="merah"><span>Kalau harga tak pernah turun</span><b>${Math.round(contoh.modal).toLocaleString('en-MY')}</b><em>unit</em><small>semua dibeli pada RM1.00</small></div>
        <div class="hijau"><span>RCA masa merah</span><b>${Math.round(contoh.unit).toLocaleString('en-MY')}</b><em>unit</em><small>+${contoh.lebihUnit.toFixed(1)}% lebih unit</small></div></div>
      <p class="eb-besar">Harga cuma <b>kembali ke RM1.00</b>, tak naik lebih pun. Tapi kerana anda terus labur setiap 3 bulan masa merah, kos purata turun ke <b>RM${contoh.kos.toFixed(2)}</b> dan nilai jadi <b>${rm(contoh.nilai)}</b> (+${contoh.pct.toFixed(1)}%). Itulah kuasa RCA.</p>
      <h4>🧮 Cuba dengan angka anda</h4>
      <div class="mr-kal" data-rca>
        <div class="two"><label>Lebihan atas Simpanan Asas (RM)<input name="lebih" inputmode="numeric" value="70000"></label><label>Gaji bulanan (RM)<input name="gaji" inputmode="numeric" value="5000"></label></div>
        <p class="tiny muted">Semak "jumlah layak dilabur" dalam i-Akaun KWSP anda. Andaian harga: RM1.00 → 0.85 → 0.75 → 0.90, kemudian kembali RM1.00.</p>
        <div class="mr-out"></div>
      </div>
      ${kotak('amaran', '⚠️ Penting', 'Ini contoh andaian untuk faham konsep, bukan ramalan. Harga dana boleh terus turun. Simpanan Asas meningkat ikut umur, dan dividen KWSP tidak dikira. Kelayakan & had pelaburan tertakluk kepada syarat KWSP terkini.')}
      ${wa('kwsp', 'Nak mula RCA guna KWSP? Bincang dengan saya')}` },

    { t: 'Rumusan', h: `
      ${roda()}
      <div class="sc-rumus mr-rumus"><b>📉➡️📈 Merah jangan takut</b><div><span>1 Jangka Panjang</span><span>2 Labur Berkala</span><span>3 Semak 3 Bulan</span><span>4 Peluang</span><span>5 Ambil Untung</span></div><p>Pasaran merah = harga diskaun. Teruskan RCA, semak setiap 3 bulan.</p></div>
      <div class="eb-hero hijau">${HAFIZ()}${AINA()}</div>
      <p class="center"><b>"Saya tak jual masa merah. Saya tambah."</b>: Hafiz, 3 tahun kemudian 😄</p>
      ${kotak('amaran', '⚠️ Penafian', 'Pelaburan unit amanah mengandungi risiko. Harga unit & pengagihan boleh turun dan naik. Prestasi lalu bukan petunjuk prestasi akan datang. Baca prospektus / PHS sebelum melabur.')}
      ${wa('merah', 'Portfolio merah? Bincang dengan saya dulu sebelum jual')}`,
      kuiz: [
        { s: 'Bila harga dana turun tapi anda tak jual, kerugian itu ialah…', p: ['Rugi sebenar', 'Rugi atas kertas', 'Tiada kesan langsung', 'Hutang'], j: 1 },
        { s: 'Dengan RCA, bila harga turun anda akan dapat…', p: ['Kurang unit', 'Unit sama', 'Lebih banyak unit', 'Tiada unit'], j: 2 },
        { s: 'Ikut 5 Golden Rules, portfolio patut disemak…', p: ['Setiap hari', 'Setiap 3 bulan', '10 tahun sekali', 'Bila panik sahaja'], j: 1 },
        { s: 'Bila sasaran untung dicapai, apa patut dibuat?', p: ['Tunggu naik lagi selama-lamanya', 'Ambil sebahagian untung & susun semula', 'Jual semua & berhenti melabur', 'Pinjam duit untuk tambah'], j: 1 },
      ] },
  ],
};
