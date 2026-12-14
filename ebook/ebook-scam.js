// Ebook "Cara Kebal Dari Scam" – EDISI PENJAWAT AWAM. Percuma, baca sahaja, semakan & kuiz pilihan.
// Gambar dilukis dengan SVG/CSS & bergerak (SMIL + CSS supaya jalan di iPhone).
// Fakta rasmi: PDRM (kenyataan KPN, Jun 2026), NSRC 997 (portal malaysia.gov.my), Semak Mule PDRM, Suruhanjaya Sekuriti.
import { AINA, HAFIZ } from './ebook-hutang.js?v=1';

const kotak = (jenis, tajuk, isi) => `<div class="eb-k ${jenis}"><b>${tajuk}</b><div>${isi}</div></div>`;
const wa = (topik, teks) => `<a class="pr-wa" data-wa="${topik}" href="#" target="_blank" rel="noopener"><span>💬</span><b>${teks}</b><em>WhatsApp ›</em></a>`;
const merah = senarai => `<ul class="sc-merah">${senarai.map((x, i) => `<li style="--d:${(i * .12).toFixed(2)}s"><span>🚩</span><span>${x}</span></li>`).join('')}</ul>`;
const hijau = senarai => `<ul class="sc-hijau">${senarai.map((x, i) => `<li style="--d:${(i * .12).toFixed(2)}s"><span>✅</span><span>${x}</span></li>`).join('')}</ul>`;
const cerita = (watak, warna, teks) => `<div class="eb-hero ${warna}">${watak}<div><p class="eb-q">${teks}</p></div></div>`;
const sembang = (baris) => `<div class="sc-chat">${baris.map(([siapa, t], i) => `<div class="${siapa}" style="--d:${(0.3 + i * 0.7).toFixed(1)}s">${t}</div>`).join('')}</div>`;

// ---------- gambar ----------
// Perisai ditembak 3 anak panah: TAKUT · TAMAK · TERDESAK (anak panah melantun)
const perisai = `<svg viewBox="0 0 320 190" class="pr-gbr" role="img" aria-label="Perisai menangkis anak panah takut, tamak dan terdesak">
  <defs><linearGradient id="scPr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2bb5a8"/><stop offset="1" stop-color="#0b5d55"/></linearGradient></defs>
  <rect width="320" height="190" rx="16" fill="#0f1f3d"/>
  ${[[40, 30, 1.2], [270, 40, 0], [60, 160, 2.1], [280, 150, .6], [160, 14, 1.7]].map(([x, y, l]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#f3dc95" class="pr-kelip" style="animation-delay:${l}s"/>`).join('')}
  <g class="pr-nadi"><path d="M160 34 C134 34 110 42 100 52 C100 104 124 140 160 160 C196 140 220 104 220 52 C210 42 186 34 160 34Z" fill="url(#scPr)" stroke="#f3dc95" stroke-width="3"/>
  <path d="M138 96 l16 16 l30 -34" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
  ${[['TAKUT', '#e4572e', 0, 40, 60], ['TAMAK', '#f2c94c', 1, 280, 70], ['TERDESAK', '#9b8cff', 2, 40, 140]].map(([t, c, i, x, y]) => {
    const kiri = x < 160, tx = kiri ? 92 : 228, arah = kiri ? 1 : -1;
    return `<g><g><path d="M${x - 26 * arah} ${y} h${24 * arah}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M${x} ${y} l${-8 * arah} -6 v12z" fill="${c}"/>
      <text x="${x - 14 * arah}" y="${y - 9}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${c}">${t}</text>
      <animateTransform attributeName="transform" type="translate" values="0 0; ${tx - x} 0; ${(tx - x) * .55} ${i === 1 ? -26 : 22}; 0 0" keyTimes="0;.45;.7;1" dur="2.6s" begin="${i * .5}s" repeatCount="indefinite"/></g></g>`; }).join('')}
  <text x="160" y="182" text-anchor="middle" font-size="10.5" font-weight="700" fill="#f3dc95">Scam menyerang emosi. Ilmu ialah perisai.</text>
</svg>`;

// Graf bar kerugian scam 2024 → 2025 (PDRM)
const grafRugi = `<div class="sc-graf">
  <div><span>2024</span><i><b style="--w:53%;--c:#e4a62e">RM1.57 bilion</b></i><small>35,368 kes</small></div>
  <div><span>2025</span><i><b style="--w:100%;--c:#c62828">RM2.97 bilion</b></i><small>66,204 kes (+87%)</small></div>
  <p>≈ <b>RM8 juta</b> hilang <b>setiap hari</b> pada 2025. Kerugian paling besar: <b>pelaburan tidak wujud</b> (RM1.47 bilion).</p></div>`;

// Emas betul vs emas scam
const emas = `<svg viewBox="0 0 320 200" class="pr-gbr" role="img" aria-label="Beli emas dapat emas berbanding skim emas palsu">
  <rect width="320" height="200" rx="16" fill="#fbf6ea"/>
  <rect x="10" y="10" width="146" height="180" rx="12" fill="#eaf7ef"/><rect x="164" y="10" width="146" height="180" rx="12" fill="#fdecec"/>
  <text x="83" y="30" text-anchor="middle" font-size="11" font-weight="900" fill="#0b6e4f">✅ EMAS SEBENAR</text>
  <text x="237" y="30" text-anchor="middle" font-size="11" font-weight="900" fill="#c62828">🚩 SKIM EMAS</text>
  <text x="40" y="70" font-size="26">💵</text><text x="102" y="70" font-size="26">🧑</text>
  <g><text x="48" y="74" font-size="22">🪙</text><animateTransform attributeName="transform" type="translate" values="0 0;60 -2;60 -2" keyTimes="0;.5;1" dur="2.4s" repeatCount="indefinite"/></g>
  <text x="83" y="104" text-anchor="middle" font-size="9.5" fill="#1b2333">Bayar → emas di tangan</text>
  <text x="83" y="118" text-anchor="middle" font-size="9.5" fill="#1b2333">serta-merta</text>
  <rect x="24" y="132" width="118" height="44" rx="8" fill="#fff" stroke="#0b6e4f"/>
  <text x="83" y="149" text-anchor="middle" font-size="9" font-weight="700" fill="#0b6e4f">Harga ikut pasaran</text>
  <text x="83" y="164" text-anchor="middle" font-size="9" font-weight="700" fill="#0b6e4f">Tiada "untung tetap"</text>
  <text x="190" y="70" font-size="26">💵</text>
  <g><text x="236" y="70" font-size="24">📄</text><animate attributeName="opacity" values="0;1;1;0" dur="2.4s" repeatCount="indefinite"/></g>
  <g><text x="276" y="70" font-size="24">💸</text><animateTransform attributeName="transform" type="translate" values="0 0;10 -30" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="2.4s" repeatCount="indefinite"/></g>
  <text x="237" y="104" text-anchor="middle" font-size="9.5" fill="#1b2333">Bayar → dapat "sijil"</text>
  <text x="237" y="118" text-anchor="middle" font-size="9.5" fill="#1b2333">emas "disimpan" syarikat</text>
  <rect x="178" y="132" width="118" height="44" rx="8" fill="#fff" stroke="#c62828"/>
  <text x="237" y="149" text-anchor="middle" font-size="9" font-weight="700" fill="#c62828">"Untung 5% sebulan!"</text>
  <text x="237" y="164" text-anchor="middle" font-size="9" font-weight="700" fill="#c62828">Bonus ajak kawan</text>
</svg>`;

// Skim Ponzi: piramid orang; barisan bawah lari, piramid bergoyang & runtuh
const ponzi = `<svg viewBox="0 0 320 200" class="pr-gbr" role="img" aria-label="Skim Ponzi runtuh apabila tiada ahli baharu">
  <rect width="320" height="200" rx="16" fill="#f4f1ea"/>
  <text x="160" y="20" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1b2333">Duit ahli baharu bayar "untung" ahli lama</text>
  ${[1, 2, 3, 4].map((n, r) => Array.from({ length: n }, (_, k) => {
    const x = 160 - (n - 1) * 28 + k * 56, y = 52 + r * 32, bawah = r === 3;
    const gerak = bawah ? `0 0;0 0;${(k - 1.5) * 30} 24;${(k - 1.5) * 30} 24` : `0 0;0 0;0 ${(3 - r) * 12 + 20};0 ${(3 - r) * 12 + 20}`;
    return `<g><text x="${x}" y="${y}" text-anchor="middle" font-size="22">${r === 0 ? '😎' : bawah ? '😟' : '🙂'}</text>
      <animateTransform attributeName="transform" type="translate" values="${gerak}" keyTimes="0;.5;.72;1" dur="5s" repeatCount="indefinite"/>${bawah ? '<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.72;1" dur="5s" repeatCount="indefinite"/>' : ''}</g>`; }).join('')).join('')}
  ${[0, 1, 2].map(r => `<line x1="${160 - (r + 1) * 28 - 14}" y1="${58 + r * 32}" x2="${160 + (r + 1) * 28 + 14}" y2="${58 + r * 32}" stroke="#c08a12" stroke-width="2" opacity=".5"/>`).join('')}
  <g opacity="0"><rect x="86" y="168" width="148" height="24" rx="12" fill="#c62828"/><text x="160" y="184" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fff">💥 Tiada ahli baru: RUNTUH</text>
    <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;.68;.76;1" dur="5s" repeatCount="indefinite"/></g>
</svg>`;

// Telefon berdering: "Pegawai Mahkamah"
const telefon = `<svg viewBox="0 0 320 170" class="pr-gbr" role="img" aria-label="Panggilan palsu kononnya daripada pihak berkuasa">
  <rect width="320" height="170" rx="16" fill="#0f1f3d"/>
  <g transform="translate(40 22)"><g><rect width="74" height="128" rx="12" fill="#1b2333" stroke="#9aa3ad" stroke-width="2"/><rect x="6" y="14" width="62" height="96" rx="4" fill="#24408f"/>
    <text x="37" y="46" text-anchor="middle" font-size="18">📞</text><text x="37" y="66" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff">"PEGAWAI</text><text x="37" y="76" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff">MAHKAMAH"</text>
    <text x="37" y="96" text-anchor="middle" font-size="7" fill="#ffb4b4">Nombor tidak dikenali</text>
    <animateTransform attributeName="transform" type="rotate" values="0 37 64;-6 37 64;6 37 64;-6 37 64;0 37 64;0 37 64" keyTimes="0;.08;.16;.24;.32;1" dur="1.6s" repeatCount="indefinite"/></g>
    ${[0, 1, 2].map(i => `<path d="M${84 + i * 10} ${40 - i * 6} q${10 + i * 4} 24 0 ${48 + i * 12}" stroke="#f3dc95" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;1;0" dur="1.2s" begin="${i * .2}s" repeatCount="indefinite"/></path>`).join('')}</g>
  ${[['"Akaun anda terlibat', 'pengubahan wang haram"', 28], ['"Waran tangkap akan', 'dikeluarkan hari ini"', 72], ['"Pindah duit ke', 'akaun selamat SEKARANG"', 116]].map(([a, b, y], i) => `<g class="pr-muncul" style="--d:${(0.4 + i * 0.9).toFixed(1)}s"><rect x="150" y="${y}" width="160" height="38" rx="10" fill="${i === 2 ? '#c62828' : '#fff'}"/>
    <text x="230" y="${y + 16}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${i === 2 ? '#fff' : '#1b2333'}">${a}</text><text x="230" y="${y + 29}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${i === 2 ? '#fff' : '#1b2333'}">${b}</text></g>`).join('')}
</svg>`;

// Pinjaman: "Bayar fi dulu" → duit hilang, pinjaman tak pernah sampai
const pinjam = `<svg viewBox="0 0 320 150" class="pr-gbr" role="img" aria-label="Pinjaman palsu meminta bayaran pendahuluan">
  <rect width="320" height="150" rx="16" fill="#fff8e6"/>
  ${[['📱', 'Iklan: "Lulus 1 jam!', 'Tanpa semakan CCRIS"', 40], ['💳', '"Bayar fi proses', 'RM300 dulu"', 130], ['❓', '"Bayar insurans pula', 'RM800…"', 220]].map(([ik, a, b, x], i) => `
  <g class="pr-muncul" style="--d:${(0.3 + i * 0.8).toFixed(1)}s"><circle cx="${x + 20}" cy="44" r="24" fill="${i ? '#fde8e8' : '#e8f0ff'}"/><text x="${x + 20}" y="53" text-anchor="middle" font-size="24">${ik}</text>
  <text x="${x + 20}" y="88" text-anchor="middle" font-size="9" font-weight="700" fill="#1b2333">${a}</text><text x="${x + 20}" y="100" text-anchor="middle" font-size="9" font-weight="700" fill="#1b2333">${b}</text></g>
  ${i < 2 ? `<path d="M${x + 50} 44 h36" stroke="#c08a12" stroke-width="3" stroke-dasharray="4 4"><animate attributeName="stroke-dashoffset" from="16" to="0" dur=".8s" repeatCount="indefinite"/></path>` : ''}`).join('')}
  <g class="pr-muncul" style="--d:2.8s"><rect x="40" y="114" width="240" height="26" rx="13" fill="#c62828"/><text x="160" y="131" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">Pinjaman tak pernah masuk. Duit fi hilang.</text></g>
</svg>`;

// APK: kad jemputan kahwin .apk, pepijat merayap, OTP dicuri
const apk = `<svg viewBox="0 0 320 180" class="pr-gbr" role="img" aria-label="Fail APK palsu mencuri kod OTP">
  <rect width="320" height="180" rx="16" fill="#e9f7ef"/>
  <g transform="translate(24 14)"><rect width="110" height="152" rx="14" fill="#1b2333"/><rect x="7" y="16" width="96" height="120" rx="6" fill="#dcf8c6"/>
    <rect x="13" y="26" width="80" height="30" rx="6" fill="#fff"/><text x="53" y="38" text-anchor="middle" font-size="7.5" font-weight="700" fill="#1b2333">📎 Jemputan_Kahwin</text><text x="53" y="50" text-anchor="middle" font-size="9" font-weight="900" fill="#c62828">.apk</text>
    <rect x="13" y="62" width="80" height="22" rx="6" fill="#fff"/><text x="53" y="76" text-anchor="middle" font-size="7.5" fill="#1b2333">"Jemput datang ya 😊"</text>
    <g><text x="20" y="120" font-size="16">🐛</text><animateTransform attributeName="transform" type="translate" values="0 0;56 -14;20 -40;0 0" dur="4s" repeatCount="indefinite"/></g></g>
  <g class="pr-muncul" style="--d:.8s"><rect x="150" y="24" width="156" height="40" rx="10" fill="#fff"/><text x="228" y="41" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1b2333">Pasang aplikasi ini?</text><text x="228" y="55" text-anchor="middle" font-size="8.5" fill="#c62828">Benarkan: baca SMS, kawal skrin</text></g>
  <g class="pr-muncul" style="--d:1.8s"><rect x="150" y="74" width="156" height="40" rx="10" fill="#fff"/><text x="228" y="91" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1b2333">SMS: TAC 482913</text><text x="228" y="105" text-anchor="middle" font-size="8.5" fill="#c62828">→ dihantar terus ke scammer</text></g>
  <g class="pr-muncul" style="--d:2.8s"><rect x="150" y="124" width="156" height="40" rx="10" fill="#c62828"/><text x="228" y="141" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fff">Akaun bank dikosongkan</text><text x="228" y="155" text-anchor="middle" font-size="8.5" fill="#ffe1e1">tanpa anda sedar</text></g>
</svg>`;

// Akaun keldai: duit masuk & keluar akaun anda → gari
const keldai = `<svg viewBox="0 0 320 150" class="pr-gbr" role="img" aria-label="Akaun keldai digunakan untuk memindahkan wang scam">
  <rect width="320" height="150" rx="16" fill="#f4f1ea"/>
  <text x="40" y="74" text-anchor="middle" font-size="28">😢</text><text x="40" y="96" text-anchor="middle" font-size="9" font-weight="700" fill="#1b2333">Mangsa</text>
  <rect x="122" y="44" width="76" height="48" rx="10" fill="#fff" stroke="#c08a12" stroke-width="2"/><text x="160" y="66" text-anchor="middle" font-size="18">🏦</text><text x="160" y="84" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1b2333">AKAUN ANDA</text>
  <text x="280" y="74" text-anchor="middle" font-size="28">🦹</text><text x="280" y="96" text-anchor="middle" font-size="9" font-weight="700" fill="#1b2333">Sindiket</text>
  ${[0, 1].map(i => `<g><text x="${i ? 206 : 70}" y="72" font-size="16">💸</text><animateTransform attributeName="transform" type="translate" values="0 0;44 0" dur="1.4s" begin="${i * .7}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" dur="1.4s" begin="${i * .7}s" repeatCount="indefinite"/></g>`).join('')}
  <g class="pr-muncul" style="--d:1.6s"><rect x="70" y="112" width="180" height="28" rx="14" fill="#1b2333"/><text x="160" y="130" text-anchor="middle" font-size="10.5" font-weight="900" fill="#f3dc95">⛓️ Siasatan polis: nama ANDA</text></g>
</svg>`;

// Jam emas: 1–2 jam pertama paling kritikal
const jam = `<svg viewBox="0 0 320 160" class="pr-gbr" role="img" aria-label="Bertindak segera dalam jam pertama">
  <rect width="320" height="160" rx="16" fill="#0f1f3d"/>
  <g transform="translate(80 80)"><circle r="52" fill="#fff" stroke="#c62828" stroke-width="6"/>
    <path d="M0 0 L0 -52 A52 52 0 0 1 45 -26 Z" fill="#c62828" opacity=".25"/>
    ${Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="-44" x2="0" y2="-38" stroke="#1b2333" stroke-width="2" transform="rotate(${i * 30})"/>`).join('')}
    <line x1="0" y1="0" x2="0" y2="-26" stroke="#1b2333" stroke-width="4" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="12s" repeatCount="indefinite"/></line>
    <line x1="0" y1="0" x2="0" y2="-40" stroke="#c62828" stroke-width="2.5" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="2s" repeatCount="indefinite"/></line>
    <circle r="4" fill="#1b2333"/></g>
  <text x="222" y="58" text-anchor="middle" font-size="13" font-weight="900" fill="#f3dc95">1–2 JAM PERTAMA</text>
  <text x="222" y="78" text-anchor="middle" font-size="10.5" fill="#fff">paling kritikal untuk</text>
  <text x="222" y="94" text-anchor="middle" font-size="10.5" fill="#fff">sekat duit dipindahkan</text>
  <g class="pr-nadi"><rect x="168" y="108" width="108" height="34" rx="17" fill="#c62828"/><text x="222" y="130" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">📞 997</text></g>
</svg>`;

// ---------- semakan tahap kebal (interaktif) ----------
export const SEMAK_SCAM = [
  'Saya tidak pernah beri TAC / OTP / kata laluan kepada sesiapa',
  'Saya tidak pasang aplikasi (APK) daripada pautan WhatsApp / SMS',
  'Saya semak syarikat pelaburan dalam Senarai Amaran Pelabur Suruhanjaya Sekuriti',
  'Saya tahu pelaburan "untung tetap tinggi" ialah tanda bahaya',
  'Saya letak telefon & hubungi sendiri jika "pihak berkuasa" telefon minta duit',
  'Saya tidak bayar "fi proses" untuk dapatkan pinjaman',
  'Saya tidak pinjamkan akaun bank / kad ATM kepada orang lain',
  'Saya semak nombor / akaun di Semak Mule sebelum pindah duit',
  'Saya simpan nombor 997 dalam telefon',
  'Keluarga saya (ibu bapa / pasangan) tahu tanda-tanda scam',
];
export const TAHAP_SCAM = [
  [0, '🔴', 'Mudah terdedah', 'Mulakan dengan 3 perkara: rahsiakan OTP, jangan pasang APK, simpan nombor 997. Baca semula muka 2 hingga 8.'],
  [4, '🟠', 'Separuh kebal', 'Anda dah tahu asasnya. Kukuhkan lagi: semak setiap tawaran pelaburan & akaun penerima sebelum bayar.'],
  [7, '🟡', 'Hampir kebal', 'Bagus! Lengkapkan baki tanda & kongsi ilmu ini dengan keluarga, terutama ibu bapa.'],
  [10, '🟢', 'KEBAL SCAM', 'MasyaAllah! Anda kebal. Jadilah perisai untuk keluarga & rakan sepejabat: kongsi ebook ini.'],
];

export function pasangScam(root, { wa = '', nama = '' } = {}) {
  const mesej = {
    tawaran: `Salam, saya ${nama}. Saya baca ebook Cara Kebal Dari Scam. Saya nak minta pandangan tentang satu tawaran pelaburan / emas yang saya terima.`,
    umum: `Salam, saya ${nama}. Saya baru habis semak tahap kebal scam saya dan nak berbincang.`,
  };
  root.querySelectorAll('[data-wa]').forEach(a => { a.href = `https://wa.me/${wa}?text=${encodeURIComponent(mesej[a.dataset.wa] || mesej.umum)}`; });
  const f = root.querySelector('[data-kebal]'); if (!f) return;
  const kira = () => {
    const n = f.querySelectorAll('input:checked').length, t = [...TAHAP_SCAM].reverse().find(x => n >= x[0]);
    f.querySelector('.sc-jarum').style.setProperty('--r', `${-90 + n * 18}deg`);
    f.querySelector('.sc-hasil').innerHTML = `<b>${t[1]} ${t[2]}</b><span>${n}/10 ditanda</span><p>${t[3]}</p>`;
    f.querySelector('.sc-hasil').className = 'sc-hasil t' + TAHAP_SCAM.indexOf(t);
  };
  f.addEventListener('change', kira); kira();
}
const meter = `<svg viewBox="0 0 220 124" class="sc-meter" aria-hidden="true">
  ${[['#c62828', 180, 135], ['#e4572e', 135, 99], ['#f2c94c', 99, 54], ['#0f9d58', 54, 0]].map(([c, a1, a2]) => {
    const p = a => [110 + 90 * Math.cos(a * Math.PI / 180), 112 - 90 * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(1)).join(' ');
    return `<path d="M${p(a1)} A90 90 0 0 1 ${p(a2)}" stroke="${c}" stroke-width="18" fill="none"/>`; }).join('')}
  <g class="sc-jarum"><line x1="110" y1="112" x2="110" y2="34" stroke="#1b2333" stroke-width="5" stroke-linecap="round"/></g><circle cx="110" cy="112" r="9" fill="#1b2333"/>
  <text x="22" y="122" font-size="10" font-weight="800" fill="#c62828">LEMAH</text><text x="198" y="122" text-anchor="end" font-size="10" font-weight="800" fill="#0f9d58">KEBAL</text>
</svg>`;

// ========================= EBOOK =========================
export const SCAM = {
  id: 'scam', tajuk: 'Cara Kebal Dari Scam', sub: 'Kenali taktik penipu sebelum duit hilang', ikon: '🛡️', warna: '#8b1e2d', warna2: '#c08a12',
  label: 'EBOOK PERCUMA · EDISI PENJAWAT AWAM', faham: 'cara kebal dari scam', balik: '#/', kuizPilihan: true, percuma: true,
  muka: [
    { t: 'Kenapa penjawat awam jadi sasaran?', h: `
      ${perisai}
      ${cerita(AINA(), 'emas', '"Saya ingat scam ni kena orang lain je. Rupanya kawan sebilik guru saya hilang RM38,000 sebab satu panggilan."')}
      <p>Scam di Malaysia bukan lagi kes terpencil. Menurut <b>PDRM</b>:</p>
      ${grafRugi}
      <p>Penjawat awam jadi sasaran kerana:</p>
      ${merah(['<b>Gaji tetap & stabil</b>: penipu tahu ada duit masuk setiap bulan', '<b>Layak pinjaman potongan gaji</b>: jadi umpan "pinjaman lulus segera"', '<b>Data mudah didapati</b>: nama, jabatan & nombor telefon tersebar dalam kumpulan WhatsApp', '<b>Hormat pihak berkuasa</b>: mudah panik bila "polis" atau "mahkamah" telefon'])}
      ${kotak('ingat', '🎯 Formula scam: 3T', 'Semua scam menekan satu daripada 3 emosi: <b>TAKUT</b> (ditangkap, akaun dibeku), <b>TAMAK</b> (untung besar, cepat) atau <b>TERDESAK</b> (perlu duit segera). Bila rasa salah satu, <b>BERHENTI dulu</b>.')}` },

    { t: 'Pelaburan emas: beli emas, dapat emas', h: `
      ${emas}
      ${cerita(HAFIZ({ senyum: false }), 'biru', '"Kawan ajak masuk akaun emas. Beli RM10,000, dapat untung 5% sebulan. Emas disimpan dalam vault syarikat. Dah ramai join, siap ada gambar kereta mewah…"')}
      ${cerita(AINA(), 'emas', '"Hafiz, emas tu barang. Beli emas, dapat emas. Kalau emas tak sampai ke tangan, tapi untung tetap masuk setiap bulan, itu bukan emas. Itu skim."')}
      <p><b>Fakta:</b> harga emas naik turun ikut pasaran dunia. Tiada siapa boleh <b>menjamin untung tetap</b> setiap bulan daripada emas. Untung 5% sebulan = <b>60% setahun</b>, jauh melebihi kenaikan biasa harga emas.</p>
      ${kotak('tip', '☪️ Syariah: serah terima mesti segera', 'Emas & wang ialah barang ribawi. Menurut <b>Parameter Pelaburan Emas</b> (Muzakarah Jawatankuasa Fatwa Kebangsaan), jual beli emas mesti <b>serah terima dalam majlis akad</b> (lani, tunai). Tangguh serahan emas = tidak sah. "Bayar sekarang, emas sampai 6 bulan lagi" bercanggah dengan syarat ini.')}
      <p><b>5 soalan sebelum beli emas:</b></p>
      ${hijau(['Adakah saya <b>terima emas fizikal</b> (atau pemilikan jelas di bank berlesen) <b>serta-merta</b>?', 'Adakah harga <b>ikut harga pasaran semasa</b>, bukan "harga istimewa" jauh lebih murah?', 'Adakah saya boleh <b>jual balik / tebus</b> bila-bila masa ke kedai lain?', 'Adakah tawaran ini <b>tiada janji untung tetap</b>?', 'Adakah saya <b>tak perlu ajak orang lain</b> untuk dapat bonus?'])}
      ${kotak('amaran', '🚩 Jika satu jawapan "TIDAK"', 'Berhenti & semak dahulu. Skim emas palsu biasanya: untung tetap bulanan, emas "disimpan" syarikat, bonus ajak kawan (MLM), dan desakan "slot terhad, bayar hari ini".')}
      ${wa('tawaran', 'Minta pandangan tentang tawaran yang saya terima')}` },

    { t: 'Skim cepat kaya: forex, crypto & "geran"', h: `
      ${ponzi}
      <p>Skim Ponzi tiada perniagaan sebenar. <b>Duit ahli baharu digunakan untuk bayar "untung" ahli lama.</b> Bila ahli baharu berkurang, skim runtuh dan majoriti hilang modal.</p>
      <div class="sc-kira"><div><span>Janji</span><b>2% seminggu</b></div><div><span>Setahun</span><b>≈ 180%</b></div><div><span>Simpanan tetap bank</span><b>≈ 3% setahun</b></div></div>
      <p>Pada 2025, <b>pelaburan tidak wujud</b> mencatat kerugian paling tinggi di Malaysia: <b>RM1.47 bilion</b> (PDRM).</p>
      ${merah(['Janji <b>untung tetap tinggi</b> & "tanpa risiko"', 'Bayaran awal kecil <b>memang dibayar</b> supaya anda percaya & tambah modal', 'Bonus besar untuk <b>ajak kawan / downline</b>', 'Akaun penerima ialah <b>akaun individu</b>, bukan akaun syarikat', 'Kumpulan Telegram / WhatsApp penuh "testimoni" & tangkap layar untung', 'Tak boleh keluarkan duit: "perlu bayar cukai / fi pengeluaran dulu"'])}
      ${kotak('tip', '🔍 Semak dahulu', 'Semak nama syarikat & laman web dalam <b>Senarai Amaran Pelabur, Suruhanjaya Sekuriti (sc.com.my)</b>. Syarikat yang tiada lesen untuk urusan pelaburan pasaran modal = jangan sentuh.')}` },

    { t: 'Panggilan "Polis, Mahkamah, LHDN"', h: `
      ${telefon}
      ${cerita(AINA({ senyum: false }), 'emas', '"Telefon berbunyi masa saya di kelas. Katanya dari mahkamah, akaun saya terlibat kes dadah. Lepas tu disambung ke \'pegawai polis\'. Saya menggeletar…"')}
      ${sembang([['dia', '📞 "Puan jangan beritahu sesiapa, ini kes sulit."'], ['dia', '📞 "Untuk buktikan puan tak bersalah, pindahkan semua simpanan ke akaun selamat kerajaan."'], ['saya', '🙅‍♀️ "Saya akan hubungi balai polis sendiri. Assalamualaikum."']])}
      <p><b>Fakta:</b> polis, mahkamah, LHDN atau mana-mana agensi kerajaan <b>tidak pernah</b> meminta anda memindahkan wang ke "akaun selamat" melalui telefon, dan <b>tidak pernah</b> menyuruh anda merahsiakannya daripada keluarga.</p>
      ${merah(['Panggilan disambung dari satu "pegawai" ke "pegawai" lain', 'Anda diugut: waran tangkap, akaun dibeku, gaji dipotong', 'Diminta <b>rahsiakan</b> & jangan letak telefon', 'Diminta beri butiran akaun, TAC atau pasang aplikasi'])}
      ${kotak('ingat', '✋ Langkah selamat', '<b>Letak telefon.</b> Cari sendiri nombor rasmi agensi tersebut dan hubungi semula. Ragu-ragu? Telefon <b>997</b>.')}` },

    { t: 'Pinjaman "lulus segera"', h: `
      ${pinjam}
      ${cerita(HAFIZ({ senyum: false }), 'biru', '"Gaji bersih tinggal sikit. Nampak iklan Facebook: pinjaman potongan gaji penjawat awam, lulus 1 jam, blacklist pun boleh. Mereka minta RM300 fi guaman dulu…"')}
      <p><b>Fakta:</b> institusi pinjaman yang sah (bank, koperasi berdaftar) <b>tidak meminta anda membayar fi dahulu ke akaun peribadi</b> sebelum pinjaman diluluskan. Caj yang sah biasanya ditolak daripada jumlah pinjaman & dinyatakan dalam perjanjian.</p>
      ${merah(['"Lulus segera tanpa semakan CCRIS / CTOS"', 'Diminta bayar <b>fi proses, insurans, duti setem, cukai</b> sebelum duit dimasukkan', 'Bayaran ke <b>akaun individu</b>', 'Hanya berurusan melalui WhatsApp, tiada pejabat / lesen', 'Selepas bayar satu fi, muncul fi baru'])}
      ${kotak('tip', '💡 Gaji bersih ketat?', 'Pinjaman baharu bukan selalu jawapannya. Semak gaji bersih sebenar & susun semula hutang dahulu dengan <b>Rancang Bebas Hutang</b>.')}
      <div class="pr-alat-g"><a class="pr-alat" href="#/semakan"><span>📊</span><b>Semakan Gaji saya</b><em>›</em></a></div>` },

    { t: 'Pautan, APK & OTP', h: `
      ${apk}
      <p>Taktik paling biasa sekarang: fail <b>APK</b> (aplikasi Android) dihantar melalui WhatsApp, menyamar sebagai <b>kad jemputan kahwin</b>, <b>gambar bungkusan</b>, <b>saman trafik</b> atau <b>borang bantuan kerajaan</b>. Bila dipasang, aplikasi ini boleh <b>membaca SMS (termasuk TAC)</b> dan mengawal telefon.</p>
      ${merah(['Fail berakhir dengan <b>.apk</b> dalam WhatsApp / Telegram', 'Pautan pendek pelik atau ejaan laman web hampir sama dengan laman rasmi', 'SMS "bungkusan tertahan, bayar RM2.50"', 'Sesiapa minta <b>TAC / OTP</b>: bank tidak akan memintanya'])}
      ${hijau(['Pasang aplikasi <b>hanya dari Play Store / App Store</b>', 'Matikan tetapan <b>"Install unknown apps"</b> di Android', 'Aktifkan pengesahan dalam aplikasi bank (contoh: kelulusan dalam aplikasi) jika ada', 'Taip sendiri alamat laman web bank, jangan tekan pautan dalam SMS', 'Kemas kini telefon & aplikasi bank'])}
      ${kotak('ingat', '🔐 OTP = kunci rumah', 'TAC / OTP ialah kunci kepada duit anda. <b>Bank, polis atau sesiapa pun tidak perlu tahu.</b> Beri OTP = beri kunci rumah kepada pencuri.')}` },

    { t: 'Kerja part-time & akaun keldai', h: `
      ${keldai}
      ${sembang([['dia', '💬 "Kerja sambilan: like video TikTok, RM50 sehari! Sesuai untuk cikgu."'], ['dia', '💬 "Tugasan VIP: deposit RM500, dapat balik RM650."'], ['dia', '💬 "Akaun dibeku, tambah RM2,000 untuk keluarkan duit…"']])}
      <p><b>Scam kerja</b>: awal-awal anda memang dibayar sedikit. Kemudian anda diminta <b>deposit</b> untuk "tugasan" lebih besar. Duit tidak kembali.</p>
      <p><b>Akaun keldai</b>: penipu minta "pinjam" atau "sewa" akaun bank anda untuk terima duit, kononnya untuk bisnes. Sebenarnya akaun anda digunakan untuk <b>memindahkan duit mangsa scam</b>. Bila polis siasat, <b>nama anda yang keluar</b>.</p>
      ${kotak('amaran', '⚠️ Akaun keldai = boleh didakwa', 'Membenarkan akaun bank anda digunakan oleh orang lain untuk menerima wang hasil penipuan boleh menyebabkan anda <b>disiasat & didakwa</b>, akaun dibekukan dan rekod kerjaya terjejas. Jangan pinjamkan akaun, kad ATM atau maklumat perbankan internet.')}
      ${hijau(['Kerja sebenar <b>tidak minta anda bayar</b> untuk mula bekerja', 'Jangan beri kad ATM / ID perbankan kepada sesiapa', 'Semak nombor telefon & akaun dalam <b>Semak Mule (PDRM)</b>'])}` },

    { t: 'Dah terkena? Bertindak segera', h: `
      ${jam}
      <p>Malu dan panik buat ramai mangsa tunggu terlalu lama. Duit scam dipindah dengan pantas ke banyak akaun. Menteri Dalam Negeri menegaskan <b>1 hingga 2 jam pertama paling kritikal</b>.</p>
      <div class="sc-langkah">${[
        ['📞', 'Telefon 997 SEGERA', 'Pusat Respons Scam Kebangsaan (NSRC), <b>24 jam, 7 hari</b>. Laporan melalui 997 membantu menyekat aliran wang ke akaun penipu.'],
        ['🏦', 'Hubungi bank anda', 'Minta sekat kad / akaun & perbankan internet. Tukar kata laluan.'],
        ['👮', 'Buat laporan polis', 'Di balai berhampiran. Simpan nombor laporan untuk urusan bank & majikan.'],
        ['📸', 'Simpan bukti', 'Tangkap layar perbualan, resit pindahan, nombor telefon & nombor akaun penipu.'],
        ['📱', 'Bersihkan telefon', 'Jika pernah pasang APK: putuskan internet, buang aplikasi tersebut & dapatkan bantuan teknikal.'],
      ].map(([ik, t, d], i) => `<div style="--d:${(i * .15).toFixed(2)}s"><span>${i + 1}</span><div><b>${ik} ${t}</b><p>${d}</p></div></div>`).join('')}</div>
      ${kotak('tip', '🔎 Sebelum pindah duit: Semak Mule', 'Semak nombor akaun bank & nombor telefon penerima di <b>semakmule.rmp.gov.my</b> (PDRM). Jika pernah dilaporkan terlibat penipuan, jangan teruskan.')}
      ${kotak('ingat', '🤝 Jangan malu', 'Mangsa scam termasuk doktor, pensyarah & pegawai kanan. Yang penting: <b>lapor cepat</b> supaya peluang menyelamatkan wang lebih tinggi & orang lain tidak jadi mangsa.')}` },

    { t: 'Semak tahap kebal anda', h: `
      <p>Tandakan apa yang <b>sudah</b> anda amalkan. Jarum meter akan bergerak ikut tahap kebal anda.</p>
      <form class="sc-semak" data-kebal onsubmit="return false">
        <div class="sc-mw">${meter}</div>
        <div class="sc-hasil"></div>
        <fieldset>${SEMAK_SCAM.map((x, i) => `<label><input type="checkbox" name="k${i}"><span>${x}</span></label>`).join('')}</fieldset>
      </form>
      <p class="tiny muted center">Semakan ini tidak disimpan & tidak dihantar ke mana-mana.</p>
      <div class="sc-rumus">${[['🛑', 'BERHENTI', 'bila rasa takut, tamak atau terdesak'], ['🔍', 'SEMAK', 'SC, Semak Mule, nombor rasmi agensi'], ['🔐', 'RAHSIA', 'TAC, OTP & kata laluan'], ['📞', '997', 'lapor segera jika terkena']]
        .map(([i, t, d], k) => `<div style="--d:${(k * .15).toFixed(2)}s"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      <div class="eb-hero hijau">${HAFIZ()}${AINA()}</div>
      <p class="center"><b>Beli emas, dapat emas. Untung tetap tinggi, lari.</b> Kongsi ilmu ini dengan keluarga, terutama ibu bapa. 🤲</p>
      ${wa('umum', 'Bincang hasil semakan dengan saya')}`,
      kuiz: [
        { s: 'Tawaran emas yang sah ialah…', p: ['Untung tetap 5% sebulan, emas disimpan syarikat', 'Bayar & terima emas (atau pemilikan jelas) serta-merta, harga ikut pasaran', 'Dapat komisen bila ajak kawan beli', 'Bayar sekarang, emas dihantar 6 bulan lagi'], j: 1 },
        { s: '"Pegawai polis" telefon minta anda pindahkan simpanan ke akaun selamat. Anda patut…', p: ['Ikut arahan supaya tak ditangkap', 'Letak telefon & hubungi 997 / balai polis sendiri', 'Beri nombor akaun untuk disemak', 'Pindah separuh dahulu'], j: 1 },
        { s: 'Pinjaman "lulus segera" minta bayar fi proses ke akaun individu dahulu. Ini…', p: ['Prosedur biasa', 'Tanda scam', 'Syarat undang-undang', 'Tanda pinjaman koperasi'], j: 1 },
        { s: 'Jika terkena scam, nombor yang perlu dihubungi segera ialah…', p: ['999', '997', '991', '15999'], j: 1 },
        { s: 'Kawan minta pinjam akaun bank anda untuk "terima duit bisnes". Risikonya…', p: ['Tiada risiko', 'Dapat komisen percuma', 'Akaun boleh jadi akaun keldai & anda disiasat', 'Akaun bank jadi lebih aktif'], j: 2 },
      ] },
  ],
};
