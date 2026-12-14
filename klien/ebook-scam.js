// Ebook "Cara Kebal Dari Scam" – apps klien Bijak Kewangan (baca sahaja, kuiz pilihan).
// Cerita + fakta + permainan "Scam atau Bukan?". Semua gambar SVG/CSS bergerak (SMIL supaya jalan di iPhone).
import { AINA, HAFIZ } from './ebook-hutang.js';

const kotak = (jenis, tajuk, isi) => `<div class="eb-k ${jenis}"><b>${tajuk}</b><div>${isi}</div></div>`;
const wa = (topik, teks) => `<a class="pr-wa" data-wa="${topik}" href="#" target="_blank" rel="noopener"><span>💬</span><b>${teks}</b><em>WhatsApp ›</em></a>`;
const luar = (href, ikon, teks, sub) => `<a class="sc-luar" href="${href}" target="_blank" rel="noopener"><span>${ikon}</span><b>${teks}<small>${sub}</small></b><em>↗</em></a>`;
const pita = (c, t) => `<div class="pr-pita" style="--c:${c}">${t}</div>`;

// ---------- 1. Penipu memancing ----------
const pancing = (() => {
  const umpan = [[46, 'Untung 5%', 'sebulan!', 96], [124, 'Akaun anda', 'dibekukan!', 70], [200, 'Kerja mudah', 'RM300/hari', 104], [276, 'Sayang,', 'tolong saya…', 80]];
  return `<svg viewBox="0 0 320 210" class="pr-gbr" role="img" aria-label="Penipu memancing mangsa dengan umpan">
  <defs><linearGradient id="scAir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2a4a"/><stop offset=".45" stop-color="#16406b"/><stop offset="1" stop-color="#0c2440"/></linearGradient></defs>
  <rect width="320" height="210" rx="16" fill="url(#scAir)"/>
  <path d="M0 74 Q40 66 80 74 T160 74 T240 74 T320 74" stroke="#5fb3e8" stroke-width="2" fill="none" opacity=".6"><animate attributeName="d" values="M0 74 Q40 66 80 74 T160 74 T240 74 T320 74;M0 74 Q40 82 80 74 T160 74 T240 74 T320 74;M0 74 Q40 66 80 74 T160 74 T240 74 T320 74" dur="3s" repeatCount="indefinite"/></path>
  ${umpan.map(([x, a, b, y], k) => `<g><animateTransform attributeName="transform" type="rotate" values="-7 ${x} 0;7 ${x} 0;-7 ${x} 0" dur="${2.6 + k * .4}s" repeatCount="indefinite"/>
    <line x1="${x}" y1="0" x2="${x}" y2="${y}" stroke="#cfd8e3" stroke-width="1.2"/>
    <path d="M${x} ${y} v10 q0 8 -7 8 q-6 0 -6 -6" stroke="#cfd8e3" stroke-width="2" fill="none"/>
    <rect x="${x - 34}" y="${y + 18}" width="68" height="30" rx="8" fill="#f2c94c"/><text x="${x}" y="${y + 30}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#5a3d00">${a}</text><text x="${x}" y="${y + 42}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#5a3d00">${b}</text></g>`).join('')}
  ${[[150, 0, 9], [178, 2.5, 11], [196, 5, 8]].map(([y, l, d]) => `<text y="${y}" font-size="18">🐟<animateTransform attributeName="transform" type="translate" values="-30 0;350 0" dur="${d}s" begin="-${l}s" repeatCount="indefinite"/></text>`).join('')}
  <g transform="translate(160 186)"><circle r="18" fill="none" stroke="#7ee0a6" stroke-width="2.5"><animate attributeName="r" values="16;24;16" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.2;1" dur="2s" repeatCount="indefinite"/></circle>
    <text y="6" text-anchor="middle" font-size="18">🐠</text><text x="26" y="4" font-size="9" font-weight="900" fill="#7ee0a6">ANDA 🛡️</text></g>
</svg>`;
})();

// ---------- 2. Sembang kumpulan "emas" ----------
const chat = `<div class="sc-chat">
  <div class="sc-ch-atas"><span>💰</span><b>Komuniti Emas Barakah<small>1,024 ahli</small></b></div>
  ${[['k', 'Admin Kak Ros', 'Assalamualaikum! Promo <b>Simpanan Emas Barakah</b>: simpan RM10,000, dapat <b>dividen 3% sebulan</b> 🥇'],
    ['k', 'Admin Kak Ros', 'Emas disimpan selamat dalam <b>vault syarikat</b>. Tak perlu ambil, nanti hilang 😉'],
    ['k', 'Puan Mira', 'Alhamdulillah dividen bulan ni masuk RM300 🥰🥰'],
    ['k', 'Admin Kak Ros', 'Ajak 3 kawan dapat <b>bonus 1%</b>! Slot promo tinggal 5 je tau ⏰'],
    ['s', 'Puan Salmah', 'Saya nak join kak. Transfer ke akaun mana?'],
    ['k', 'Admin Kak Ros', 'Akaun peribadi saya ya, nanti saya proses cepat 🙏']]
    .map(([s, n, t], k) => `<div class="sc-bb ${s}" style="--d:${0.3 + k * 0.75}s"><small>${n}</small>${t}</div>`).join('')}
  <div class="sc-taip" style="--d:${0.3 + 6 * 0.75}s"><i></i><i></i><i></i></div>
</div>`;

// ---------- 2b. Beli emas dapat emas vs pusing sana sini ----------
const duaLorong = `<svg viewBox="0 0 320 236" class="pr-gbr" role="img" aria-label="Emas sebenar terus ke tangan, skim emas berpusing">
  <rect width="320" height="236" rx="16" fill="#fffaf0"/>
  <rect x="10" y="10" width="300" height="88" rx="12" fill="#e8f6ee" stroke="#1f8a5b" stroke-width="1.5"/>
  <text x="22" y="30" font-size="11.5" font-weight="900" fill="#0b6e4f">✅ BELI EMAS, DAPAT EMAS</text>
  <line x1="44" y1="66" x2="268" y2="66" stroke="#1f8a5b" stroke-width="3" stroke-dasharray="5 5"><animate attributeName="stroke-dashoffset" from="20" to="0" dur=".7s" repeatCount="indefinite"/></line>
  <text x="34" y="74" text-anchor="middle" font-size="22">💵</text><text x="34" y="92" text-anchor="middle" font-size="8.5" fill="#3d4556">anda bayar</text>
  <text x="156" y="74" text-anchor="middle" font-size="22">🏪</text><text x="156" y="92" text-anchor="middle" font-size="8.5" fill="#3d4556">penjual sah</text>
  <text x="280" y="74" text-anchor="middle" font-size="22">🥇<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;.55;.65;1" dur="3s" repeatCount="indefinite"/></text><text x="276" y="92" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0b6e4f">di tangan anda</text>
  <circle r="6" fill="#f2c94c" stroke="#b8862b" stroke-width="2"><animateMotion dur="3s" repeatCount="indefinite" path="M44 62 L268 62" keyPoints="0;1;1" keyTimes="0;.6;1"/></circle>

  <rect x="10" y="108" width="300" height="118" rx="12" fill="#fdecea" stroke="#c62828" stroke-width="1.5"/>
  <text x="22" y="124" font-size="11.5" font-weight="900" fill="#c62828">❌ SKIM EMAS: PUSING SANA SINI</text>
  <text x="34" y="176" text-anchor="middle" font-size="22">💵</text><text x="34" y="194" text-anchor="middle" font-size="8.5" fill="#3d4556">anda bayar</text>
  <circle cx="170" cy="172" r="38" fill="none" stroke="#e9a0a0" stroke-width="3" stroke-dasharray="4 5"/>
  <text x="170" y="153" text-anchor="middle" font-size="9" font-weight="800" fill="#c62828">"vault"</text>
  <text x="216" y="176" text-anchor="middle" font-size="9" font-weight="800" fill="#c62828">upline</text>
  <text x="170" y="220" text-anchor="middle" font-size="9" font-weight="800" fill="#c62828">ahli baru</text>
  <text x="124" y="176" text-anchor="middle" font-size="9" font-weight="800" fill="#c62828">"dividen"</text>
  <text x="170" y="177" text-anchor="middle" font-size="18">🏢</text>
  <circle r="6" fill="#f2c94c" stroke="#b8862b" stroke-width="2"><animateMotion dur="4s" repeatCount="indefinite" path="M44 172 L132 172 A38 38 0 1 1 132 172.1 A38 38 0 1 1 132 172.2"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;.85;1" dur="4s" repeatCount="indefinite"/></circle>
  <text x="282" y="178" text-anchor="middle" font-size="22" opacity=".35">🥇</text><text x="282" y="178" text-anchor="middle" font-size="22" font-weight="900" fill="#c62828">?</text>
  <text x="276" y="196" text-anchor="middle" font-size="8.5" fill="#c62828" font-weight="800">tak pernah sampai</text>
</svg>`;

// ---------- 3. Telefon berdering ----------
const telefon = `<div class="sc-telhero">
  <svg viewBox="0 0 120 200" class="sc-tel" aria-hidden="true">
    ${[0, .6].map(l => `<path d="M100 40 q14 14 0 28" stroke="#c62828" stroke-width="3" fill="none" stroke-linecap="round"><animate attributeName="opacity" values="0;1;0" dur="1.2s" begin="${l}s" repeatCount="indefinite"/></path><path d="M20 40 q-14 14 0 28" stroke="#c62828" stroke-width="3" fill="none" stroke-linecap="round"><animate attributeName="opacity" values="0;1;0" dur="1.2s" begin="${l}s" repeatCount="indefinite"/></path>`).join('')}
    <g class="sc-gegar"><rect x="26" y="10" width="68" height="132" rx="12" fill="#1b2333"/><rect x="31" y="20" width="58" height="108" rx="6" fill="#2b3a55"/>
      <text x="60" y="44" text-anchor="middle" font-size="7" fill="#9fb3d1">Panggilan masuk</text>
      <text x="60" y="66" text-anchor="middle" font-size="18">👮</text>
      <text x="60" y="82" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff">"Pegawai Polis"</text>
      <text x="60" y="93" text-anchor="middle" font-size="6.5" fill="#9fb3d1">+603-XXXX XXXX</text>
      <circle cx="44" cy="114" r="8" fill="#c62828"/><circle cx="76" cy="114" r="8" fill="#1f8a5b"><animate attributeName="r" values="8;10;8" dur=".8s" repeatCount="indefinite"/></circle></g>
    <text x="60" y="170" text-anchor="middle" font-size="9" font-weight="800" fill="#c62828">"Akaun anda terlibat</text><text x="60" y="182" text-anchor="middle" font-size="9" font-weight="800" fill="#c62828">kes pengubahan wang!"</text>
  </svg>
  <div class="sc-tekan"><small>TAHAP TEKANAN</small>${[['Pos Laju / bank: "Ada bungkusan / kad kredit atas nama anda"', 25], ['Disambung ke "polis": "Ada dadah / kes jenayah"', 50], ['"Waran tangkap dikeluarkan! Jangan beritahu sesiapa"', 78], ['"Pindah duit ke AKAUN SELAMAT / beri TAC / install app"', 100]]
    .map(([t, w], k) => `<div style="--w:${w}%;--d:${0.3 + k * .7}s"><i></i><span>${t}</span></div>`).join('')}</div>
</div>`;

// ---------- 4. Tangga deposit kerja mudah ----------
const tangga = (() => {
  const st = [['RM15', 'dapat! ✅', '#1f8a5b'], ['RM100', '→ RM130 ✅', '#1f8a5b'], ['RM1,000', '"task combo"', '#e08a00'], ['RM3,000', '"error sistem"', '#c62828'], ['RM8,000', '"cukai keluar"', '#c62828']];
  const x = i => 18 + i * 58, y = i => 158 - i * 26;
  const jalan = st.map((_, i) => `${i ? 'L' : 'M'}${x(i) + 26} ${y(i) - 12} L${x(i) + 50} ${y(i) - 12}`).join(' ');
  return `<svg viewBox="0 0 320 200" class="pr-gbr" role="img" aria-label="Deposit makin besar, duit tak boleh dikeluarkan">
  <rect width="320" height="200" rx="16" fill="#fff6e8"/>
  ${st.map(([a, b, c], i) => `<g class="pr-muncul" style="--d:${i * .35}s"><rect x="${x(i)}" y="${y(i)}" width="54" height="${200 - y(i) - 10}" rx="6" fill="${c}" opacity="${0.55 + i * .1}"/>
    <text x="${x(i) + 27}" y="${y(i) + 15}" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">${a}</text><text x="${x(i) + 27}" y="${y(i) + 27}" text-anchor="middle" font-size="7.5" fill="#fff">${b}</text></g>`).join('')}
  <text font-size="16">🧍<animateMotion dur="6s" repeatCount="indefinite" path="${jalan}"/></text>
  <g transform="translate(70 76)"><rect x="-44" y="-16" width="88" height="30" rx="15" fill="#1b2333"/><text x="0" y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">Keluarkan 🔒</text>
    <animateTransform attributeName="transform" type="translate" values="70 76;74 76;66 76;70 76" dur=".5s" begin="0s;4.5s" repeatCount="indefinite"/></g>
  <text x="18" y="22" font-size="10" font-weight="800" fill="#7a4a00">Mula-mula dibayar. Lepas tu, kena "top up" lagi…</text>
</svg>`;
})();

const hati = `<svg viewBox="0 0 320 140" class="pr-gbr" role="img" aria-label="Love scam: hati retak">
  <rect width="320" height="140" rx="16" fill="#fdeef3"/>
  <g transform="translate(66 74)">
    <g><path d="M0 22 C-34 0 -30 -30 -12 -30 C-4 -30 0 -22 0 -18 C0 -22 4 -30 12 -30 C30 -30 34 0 0 22Z" fill="#d1477a"/>
      <animateTransform attributeName="transform" type="scale" values="1;1.12;1" dur="1s" repeatCount="indefinite"/></g>
    <path d="M0 -18 L-6 -6 L4 2 L-4 14" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="40" stroke-dashoffset="40"><animate attributeName="stroke-dashoffset" values="40;40;0;0" keyTimes="0;.5;.7;1" dur="4s" repeatCount="indefinite"/></path></g>
  ${[['Minggu 1–6:', '#8a1c48', 800], ['"Saya jurutera di pelantar minyak 💕"', '#8a1c48', 400], ['Minggu 7:', '#8a1c48', 800], ['"Hadiah awak tersangkut di kastam,', '#8a1c48', 400], ['tolong bayar cukai dulu…"', '#8a1c48', 400], ['Minggu 8: dia hilang. Duit pun hilang.', '#c62828', 900]]
    .map(([t, c, w], k) => `<text x="132" y="${28 + k * 18}" font-size="9.5" font-weight="${w}" fill="${c}">${t}</text>`).join('')}
</svg>`;

// ---------- 5. Telefon dijangkiti APK ----------
const apk = `<svg viewBox="0 0 320 210" class="pr-gbr" role="img" aria-label="Fail APK mengambil alih telefon dan mengosongkan akaun">
  <rect width="320" height="210" rx="16" fill="#eef1f7"/>
  <rect x="24" y="14" width="120" height="184" rx="16" fill="#1b2333"/><rect x="30" y="26" width="108" height="160" rx="8" fill="#e9eef5"/>
  <clipPath id="scSkrin"><rect x="30" y="26" width="108" height="160" rx="8"/></clipPath>
  <g clip-path="url(#scSkrin)">
    <rect x="30" y="26" width="108" height="18" fill="#128c4a"/><text x="38" y="38" font-size="8" font-weight="800" fill="#fff">Mak Long</text>
    <rect x="36" y="52" width="92" height="40" rx="8" fill="#fff"/><text x="42" y="66" font-size="7.5" fill="#1b2333">Jemputan kahwin 💍</text>
    <rect x="42" y="72" width="80" height="14" rx="4" fill="#fde7e7"/><text x="46" y="82" font-size="7.5" font-weight="800" fill="#c62828">📎 kad_kahwin.apk</text>
    <text x="96" y="96" font-size="16">👆<animateTransform attributeName="transform" type="translate" values="10 20;0 -10;0 -10;10 20" keyTimes="0;.25;.35;1" dur="6s" repeatCount="indefinite"/></text>
    <circle cx="84" cy="80" r="0" fill="#c62828" opacity=".85"><animate attributeName="r" values="0;0;150;150" keyTimes="0;.35;.65;1" dur="6s" repeatCount="indefinite"/></circle>
    <text x="84" y="140" text-anchor="middle" font-size="22" opacity="0">☠️<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;.55;.65;1" dur="6s" repeatCount="indefinite"/></text>
    <text x="84" y="160" text-anchor="middle" font-size="8" font-weight="800" fill="#fff" opacity="0">telefon dikawal penipu<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;.55;.65;1" dur="6s" repeatCount="indefinite"/></text>
  </g>
  <text x="160" y="40" font-size="10.5" font-weight="900" fill="#1b2333">Apa APK palsu boleh buat:</text>
  ${['📩 baca SMS & TAC anda', '👀 lihat skrin anda', '🔑 curi kata laluan', '💸 buat pindahan wang'].map((t, k) => `<text x="160" y="${62 + k * 18}" font-size="10" fill="#3d4556" opacity="0">${t}<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;${(.45 + k * .08).toFixed(2)};${(.5 + k * .08).toFixed(2)};1" dur="6s" repeatCount="indefinite"/></text>`).join('')}
  <rect x="160" y="146" width="140" height="44" rx="10" fill="#fff" stroke="#c62828" stroke-width="1.5"/>
  <text x="170" y="162" font-size="8.5" fill="#6b7385">Baki akaun</text>
  <text x="170" y="180" font-size="13" font-weight="900" fill="#0b6e4f">RM12,480.00<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.7;.72;1" dur="6s" repeatCount="indefinite"/></text>
  <text x="170" y="180" font-size="13" font-weight="900" fill="#c62828" opacity="0">RM0.00<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;.72;.74;1" dur="6s" repeatCount="indefinite"/></text>
</svg>`;

// ---------- 6. Siren ----------
const siren = `<div class="sc-siren"><div class="sc-cahaya"></div><span>🚨</span></div>`;

// ---------- 7. Permainan Scam atau Bukan ----------
const UJI = [
  ['📱', 'Mesej WhatsApp: "Pelaburan emas, untung 4% sebulan DIJAMIN. Emas disimpan dalam vault syarikat."', 1, 'Emas tidak menghasilkan dividen tetap. Pulangan "dijamin" + emas tak diserah = tanda skim.'],
  ['🏪', 'Anda beli jongkong emas 999.9 di kedai berdaftar, bayar harga semasa, terima emas & resit serta-merta.', 0, 'Beli emas, dapat emas. Serahan segera, harga ikut pasaran, ada resit.'],
  ['📞', '"Pegawai bank" telefon: "Akaun anda digodam. Sila beri nombor TAC untuk kami sekat."', 1, 'Bank tidak akan minta TAC / kata laluan. Letak telefon, hubungi nombor rasmi bank sendiri.'],
  ['🧾', 'Perunding unit amanah berdaftar FiMM terangkan risiko, tiada pulangan dijamin, bayaran terus ke akaun syarikat pengurusan dana.', 0, 'Ini cara yang betul: perunding berdaftar, risiko diterangkan, bayar ke akaun syarikat, bukan akaun peribadi.'],
  ['💼', 'Kerja part-time: "Like video dapat RM15. Untuk task VIP, deposit RM200 dulu."', 1, 'Kerja sebenar tak pernah minta pekerja bayar deposit. Ini task scam.'],
  ['💬', 'Kawan lama mesej dari nombor baru: "Aku kecemasan, pinjam RM500. Transfer ke akaun adik aku."', 1, 'Akaun mungkin diambil alih atau menyamar. Telefon kawan itu di nombor lama untuk sahkan.'],
];
const uji = `<div class="sc-uji" data-sc-uji>
  <div class="sc-skor">Markah: <b>0</b> / ${UJI.length}</div>
  ${UJI.map(([i, t, j, k], n) => `<div class="sc-kad" data-j="${j}"><div class="sc-q"><span>${i}</span><p>${t}</p></div>
    <div class="sc-pilih"><button type="button" data-sc="1">🚨 SCAM</button><button type="button" data-sc="0">✅ SELAMAT</button></div>
    <div class="sc-jaw" hidden><b></b>${k}</div></div>`).join('')}
  <div class="sc-akhir" hidden></div>
</div>`;

// ---------- 8. Kanta pembesar ----------
const kanta = `<svg viewBox="0 0 320 130" class="pr-gbr" role="img" aria-label="Semak dahulu sebelum bayar">
  <rect width="320" height="130" rx="16" fill="#eef6ff"/>
  <rect x="20" y="16" width="190" height="100" rx="10" fill="#fff" stroke="#c9d6ea"/>
  ${[['Syarikat:', 'Emas Barakah Sdn Bhd', 0], ['Lesen SC / BNM:', 'TIADA ⚠️', 1], ['Akaun bayaran:', 'akaun peribadi ⚠️', 1], ['Senarai amaran:', 'ADA ⚠️', 1]]
    .map(([a, b, m], k) => `<text x="30" y="${38 + k * 22}" font-size="9" fill="#6b7385">${a}</text><text x="104" y="${38 + k * 22}" font-size="9" font-weight="800" fill="${m ? '#c62828' : '#1b2333'}">${b}</text>`).join('')}
  <g><circle r="22" fill="rgba(47,128,201,.12)" stroke="#1d5fa8" stroke-width="4"/><line x1="16" y1="16" x2="34" y2="34" stroke="#1d5fa8" stroke-width="7" stroke-linecap="round"/>
    <animateMotion dur="5s" repeatCount="indefinite" path="M70 36 L160 58 L90 80 L170 102 L70 36"/></g>
  <text x="264" y="58" text-anchor="middle" font-size="30">🛑</text><text x="264" y="84" text-anchor="middle" font-size="10" font-weight="900" fill="#c62828">JANGAN</text><text x="264" y="98" text-anchor="middle" font-size="10" font-weight="900" fill="#c62828">BAYAR</text>
</svg>`;

// ---------- 9. Jam masa emas ----------
const jam = `<svg viewBox="0 0 320 130" class="pr-gbr" role="img" aria-label="Bertindak segera">
  <rect width="320" height="130" rx="16" fill="#fff4e5"/>
  <g transform="translate(66 68)"><circle r="44" fill="#fff" stroke="#c62828" stroke-width="5"/><rect x="-8" y="-58" width="16" height="10" rx="3" fill="#c62828"/>
    ${Array.from({ length: 12 }, (_, k) => `<line x1="0" y1="-36" x2="0" y2="-30" stroke="#1b2333" stroke-width="2" transform="rotate(${k * 30})"/>`).join('')}
    <line x1="0" y1="0" x2="0" y2="-32" stroke="#c62828" stroke-width="3" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="4s" repeatCount="indefinite"/></line>
    <circle r="4" fill="#1b2333"/></g>
  <text x="130" y="48" font-size="13" font-weight="900" fill="#c62828">Setiap minit penting!</text>
  <text x="130" y="70" font-size="10.5" fill="#3d4556">Lagi cepat lapor, lagi besar</text>
  <text x="130" y="84" font-size="10.5" fill="#3d4556">peluang wang disekat sebelum</text>
  <text x="130" y="98" font-size="10.5" fill="#3d4556">dipindah keluar oleh penipu.</text>
  <g transform="translate(168 116)"><rect x="-36" y="-14" width="72" height="22" rx="11" fill="#c62828"/><text y="2" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">☎️ 997</text>
    <animateTransform attributeName="transform" type="scale" additive="sum" values="1;1.08;1" dur="1s" repeatCount="indefinite"/></g>
</svg>`;

export function pasangScam(root, { wa: no = '', nama = '' } = {}) {
  const mesej = {
    scam: `Salam, saya ${nama}. Saya baca ebook Cara Kebal Dari Scam. Saya nak tanya tentang satu tawaran pelaburan sebelum saya bayar.`,
    umum: `Salam, saya ${nama}. Saya nak tanya tentang pelaburan yang selamat & berlesen.`,
  };
  root.querySelectorAll('[data-wa]').forEach(a => { a.href = `https://wa.me/${no}?text=${encodeURIComponent(mesej[a.dataset.wa] || mesej.umum)}`; });
  const u = root.querySelector('[data-sc-uji]'); if (!u) return;
  let skor = 0, siap = 0;
  u.addEventListener('click', e => {
    const b = e.target.closest('button[data-sc]'); if (!b) return;
    const kad = b.closest('.sc-kad'); if (kad.classList.contains('dijawab')) return;
    const betul = b.dataset.sc === kad.dataset.j;
    kad.classList.add('dijawab', betul ? 'betul' : 'salah'); b.classList.add('dipilih');
    const j = kad.querySelector('.sc-jaw'); j.hidden = false;
    j.querySelector('b').textContent = `${betul ? '✅ Betul!' : '❌ Salah.'} Ini ${kad.dataset.j === '1' ? 'SCAM' : 'SELAMAT'}. `;
    skor += betul; siap++;
    u.querySelector('.sc-skor b').textContent = skor;
    if (siap === UJI.length) {
      const a = u.querySelector('.sc-akhir'); a.hidden = false;
      a.innerHTML = skor === UJI.length ? `<b>${skor}/${UJI.length} 🛡️ Tahniah! Anda kebal scam!</b><span>Kongsi ilmu ini dengan keluarga anda.</span>`
        : `<b>${skor}/${UJI.length}</b><span>${skor >= 4 ? 'Hampir kebal! ' : ''}Baca semula tanda-tanda bahaya di muka sebelum ini.</span>`;
      a.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}

// ========================= EBOOK =========================
export const SCAM = {
  id: 'scam', tajuk: 'Cara Kebal Dari Scam', sub: 'Kenali helah penipu, semak dulu, baru bayar', ikon: '🛡️', warna: '#8a1c1c', warna2: '#e0662a',
  label: 'EBOOK · BIJAK KEWANGAN', faham: 'cara mengelak scam', balik: '#/', kuizPilihan: true, pasang: pasangScam,
  muka: [
    { t: 'Kenapa orang bijak pun kena scam?', h: `
      ${pancing}
      <div class="eb-hero biru">${HAFIZ()}<div><p class="eb-q">"Saya takkan kena scam. Saya bukan orang bodoh."</p></div></div>
      <div class="eb-hero emas">${AINA()}<div><p class="eb-q">"Penipu tak cari orang bodoh, Hafiz. Dia cari orang yang sedang <b>emosi</b>."</p></div></div>
      <p class="eb-besar">Menurut statistik PDRM, kerugian akibat jenayah penipuan di Malaysia mencecah <b>lebih RM1 bilion setahun</b> dalam beberapa tahun kebelakangan ini. Mangsanya termasuk guru, doktor, pesara dan peniaga.</p>
      <h4>4 butang emosi yang penipu tekan</h4>
      <div class="pr-4">${[['🤑', 'Tamak', '"Untung 5% sebulan, dijamin!"'], ['😱', 'Takut', '"Akaun anda dibekukan / waran tangkap!"'], ['❤️', 'Sayang', '"Sayang, saya perlukan bantuan…"'], ['⏰', 'Terdesak', '"Tawaran tamat malam ni!"']]
        .map(([i, t, d], k) => `<div style="--d:${k * .18}s"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      ${kotak('ingat', '🧠 Peraturan emas', 'Bila emosi naik, <b>berhenti dahulu</b>. Penipu mahu anda bertindak <b>sebelum sempat berfikir</b>.')}` },

    { t: 'Cerita 1 · Emas yang tak pernah sampai', h: `
      ${pita('#b8862b', '🥇 PENIPUAN PELABURAN EMAS')}
      <p>Puan Salmah, 52 tahun, nampak iklan "simpanan emas patuh Syariah" di Facebook. Dia dimasukkan ke dalam satu kumpulan WhatsApp…</p>
      ${chat}
      <p>Enam bulan pertama, "dividen" masuk setiap bulan. Puan Salmah tambah lagi RM20,000 dan ajak adik-beradik. Bulan ke-7, kumpulan senyap. Laman web hilang. <b>Emas tak pernah wujud</b>. "Dividen" tadi sebenarnya duit ahli baru.</p>
      <h4>Beli emas, dapat emas. Tiada pusing sana sini.</h4>
      ${duaLorong}
      <div class="sc-fakta">${[
        ['🥇', 'Emas tidak beranak', 'Emas tidak menghasilkan dividen atau "sewa" bulanan. Untung emas hanya datang daripada <b>kenaikan harga</b> emas, dan harga boleh turun.'],
        ['🤝', 'Serahan mesti segera', 'Parameter pelaburan emas Muzakarah Jawatankuasa Fatwa Kebangsaan (2011): jual beli emas memerlukan serahan (<i>taqabudh</i>) segera, tidak boleh bertangguh.'],
        ['🚫', 'Skim ajak kawan', 'Skim yang bayar komisen kerana merekrut ahli baru boleh menjadi kesalahan di bawah <b>Akta Jualan Langsung dan Skim Anti-Piramid 1993</b>.']]
        .map(([i, t, d], k) => `<div style="--d:${k * .2}s"><span>${i}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}</div>
      <h4>✅ Semak sebelum beli emas</h4>
      <div class="eb-cek">${['Penjual jelas & berdaftar (kedai fizikal / institusi berlesen)', 'Anda terima emas fizikal, atau berhak tuntut emas itu bila-bila masa', 'Harga ikut harga pasaran semasa, beza harga beli & jual jelas', 'TIADA pulangan tetap / dijamin', 'TIADA komisen ajak kawan', 'Bayar ke akaun syarikat, bukan akaun peribadi + ada resit'].map(x => `<div>☑️ ${x}</div>`).join('')}</div>` },

    { t: 'Cerita 2 · "Ini polis, akaun anda terlibat…"', h: `
      ${pita('#1d5fa8', '📞 PENIPUAN PANGGILAN (MACAU SCAM)')}
      ${telefon}
      <p>Encik Rahman, pesara guru, menerima panggilan "Pos Laju". Talian disambung kepada "Inspektor Azman" yang menunjukkan "waran tangkap" melalui WhatsApp. Selama 3 jam, dia dilarang meletakkan telefon. Akhirnya simpanan RM180,000 dipindah ke "akaun selamat".</p>
      ${kotak('amaran', '🛑 Fakta penting', 'Polis, mahkamah, LHDN, Bank Negara dan bank <b>tidak akan</b>:<br>• minta anda pindah wang ke "akaun selamat"<br>• minta nombor TAC / OTP / kata laluan<br>• minta anda pasang aplikasi melalui pautan<br>• melarang anda bercakap dengan keluarga')}
      <h4>Apa nak buat?</h4>
      <div class="pr-minggu">${[['1', 'Letak telefon', '#1d5fa8', 'Anda tidak wajib teruskan panggilan. Pihak berkuasa sebenar boleh hubungi anda semula secara rasmi.'],
        ['2', 'Hubungi sendiri', '#0e8a80', 'Cari nombor rasmi agensi / bank sendiri. Jangan guna nombor yang diberi pemanggil.'],
        ['3', 'Beritahu keluarga', '#b8862b', 'Penipu mahu anda berahsia. Bercerita kepada orang lain mematahkan helah itu.']]
        .map(([n, t, c, d], k) => `<div style="--c:${c};--d:${k * .2}s"><span>${n}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}</div>` },

    { t: 'Cerita 3 · Kerja mudah & cinta palsu', h: `
      ${pita('#e08a00', '💼 TASK SCAM · KERJA SAMBILAN')}
      ${tangga}
      <p>Aiman, 24 tahun, dapat mesej: "Like & follow video, dapat RM15 setiap task." Betul, RM15 masuk! Kemudian "task VIP" perlukan deposit RM100, dapat semula RM130. Lepas itu "task combo" RM1,000… tiba-tiba "error sistem", kena top up RM3,000 untuk keluarkan duit. Duit tak pernah keluar.</p>
      ${kotak('amaran', '🛑 Fakta', 'Majikan sebenar <b>tidak pernah</b> minta pekerja bayar deposit, yuran atau "top up" untuk mula bekerja atau untuk keluarkan gaji.')}
      ${pita('#d1477a', '💔 LOVE SCAM · CINTA PALSU')}
      ${hati}
      <div class="eb-5">${[['📸', 'Gambar terlalu sempurna', 'Selalunya dicuri dari akaun orang lain. Cuba carian gambar terbalik (reverse image search).'], ['🌍', 'Kerja di luar negara', 'Jurutera minyak, doktor misi PBB, tentera. Alasan untuk tak boleh jumpa / video call.'], ['🎁', 'Hadiah tersangkut di kastam', 'Minta bayar "cukai", "denda" atau "yuran pelepasan".']]
        .map(([i, t, d]) => `<div><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      ${kotak('ingat', '💡 Peraturan mudah', 'Tak pernah jumpa depan-depan? <b>Jangan pernah</b> pindahkan wang.')}` },

    { t: 'Cerita 4 · Satu klik, akaun kosong', h: `
      ${pita('#5b2bb5', '📲 PAUTAN PALSU & FAIL APK')}
      ${apk}
      <p>Mak Cik Zainab terima "kad jemputan kahwin" di WhatsApp daripada nombor yang tidak dikenali. Dia tekan fail itu dan ikut arahan "benarkan". Malam itu, RM12,480 hilang dari akaunnya, walaupun telefon tak pernah lepas dari tangan.</p>
      <div class="sc-fakta">${[
        ['🧩', 'APK = aplikasi', 'Fail .apk ialah aplikasi Android. APK palsu boleh baca SMS (termasuk TAC) dan mengawal telefon dari jauh.'],
        ['🔗', 'Bank tak hantar pautan', 'Bank di Malaysia tidak lagi menghantar pautan (link) dalam SMS kepada pelanggan. SMS bank yang ada link = palsu.'],
        ['🎭', 'Video selebriti palsu', 'Iklan pelaburan yang guna wajah tokoh / selebriti boleh dibuat dengan teknologi <i>deepfake</i>. Jangan percaya.']]
        .map(([i, t, d], k) => `<div style="--d:${k * .2}s"><span>${i}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}</div>
      <h4>Kunci telefon anda</h4>
      <div class="eb-cek">${['Pasang aplikasi dari Play Store / App Store sahaja', 'Matikan tetapan "Install unknown apps"', 'Aktifkan notifikasi setiap transaksi bank', 'Tahu di mana butang <b>kill switch</b> (bekukan akaun) dalam app bank anda', 'Taip sendiri alamat laman bank, jangan tekan link'].map(x => `<div>🔐 ${x}</div>`).join('')}</div>` },

    { t: '7 tanda bahaya', h: `
      ${siren}
      <p>Semua scam nampak berbeza, tapi <b>polanya sama</b>. Satu tanda pun dah cukup untuk anda berhenti.</p>
      <div class="sc-tanda">${[['💰', 'Pulangan tinggi & DIJAMIN', '"5% sebulan", "untung tanpa risiko". Pelaburan sebenar ada risiko.'],
        ['⏰', 'Desakan masa', '"Slot terhad", "hari ini sahaja", "cepat sebelum ditutup".'],
        ['🤫', 'Disuruh berahsia', '"Jangan beritahu bank / keluarga". Pelaburan sah tak takut disemak.'],
        ['👤', 'Bayar ke akaun peribadi', 'Atau akaun syarikat lain yang tiada kaitan dengan nama tawaran.'],
        ['🔁', 'Ajak kawan dapat komisen', 'Duit "untung" sebenarnya datang daripada ahli baru.'],
        ['🔑', 'Minta TAC / kata laluan / pasang app', 'Tiada pihak sah yang perlukan maklumat ini.'],
        ['🧾', 'Nak keluar duit, kena bayar dulu', '"Cukai", "yuran pengeluaran", "deposit pengesahan".']]
        .map(([i, t, d], k) => `<div style="--d:${k * .15}s"><em>${k + 1}</em><span>${i}</span><b>${t}<small>${d}</small></b></div>`).join('')}</div>
      <div class="sc-formula"><span>Pulangan tinggi</span><i>+</i><span>Dijamin</span><i>+</i><span>Desakan</span><i>=</i><b>SCAM</b></div>
      ${kotak('tip', '✅ Ingat', 'Pelaburan sah di Malaysia mesti dilesenkan oleh <b>Suruhanjaya Sekuriti (SC)</b> atau <b>Bank Negara (BNM)</b>. Dana unit amanah diluluskan SC, dan perundingnya berdaftar dengan <b>FiMM</b>.')}` },

    { t: 'Uji diri: Scam atau bukan?', h: `
      <p>Baca setiap situasi dan pilih <b>SCAM</b> atau <b>SELAMAT</b>. Jawapan dan sebabnya akan terus keluar.</p>
      ${uji}` },

    { t: 'Semak dulu, baru bayar', h: `
      ${kanta}
      <p>Sebelum pindah walau RM1, luangkan <b>5 minit</b> untuk semak. Semua semakan ini <b>percuma</b>.</p>
      <div class="sc-luar-g">
        ${luar('https://semakmule.rmp.gov.my', '🔍', 'Semak Mule (PDRM)', 'Semak no. akaun bank / telefon sama ada pernah dilapor terlibat penipuan')}
        ${luar('https://www.bnm.gov.my/financial-consumer-alert-list', '🏦', 'Senarai Amaran Pengguna Kewangan (BNM)', 'Syarikat / laman yang tidak dilesenkan oleh Bank Negara')}
        ${luar('https://www.sc.com.my', '📈', 'Suruhanjaya Sekuriti (SC)', 'Cari "Investor Alert List" & senarai pemegang lesen')}
        ${luar('https://www.fimm.com.my', '🧾', 'FiMM', 'Semak perunding unit amanah berdaftar')}
      </div>
      <div class="pr-3">${[['⏳', 'Tunggu 24 jam', 'Tawaran sah masih ada esok'], ['🗣️', 'Tanya 1 orang', 'Pasangan, anak, atau perunding anda'], ['☎️', 'Hubungi 997', 'Pusat Respons Scam Kebangsaan (NSRC)']]
        .map(([i, t, d], k) => `<div style="--d:${k * .2}s"><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      ${wa('scam', 'Ragu-ragu dengan satu tawaran pelaburan? Tanya saya dulu')}` },

    { t: 'Kalau dah terkena: bertindak segera', h: `
      ${jam}
      <div class="pr-minggu">${[['1', 'Hubungi bank & 997 SEGERA', '#c62828', 'Minta transaksi disekat. Guna <b>kill switch</b> dalam app bank untuk bekukan akaun jika perlu. NSRC 997 menyelaras dengan bank & polis.'],
        ['2', 'Putuskan penipu', '#5b2bb5', 'Jika ada APK: matikan data / Wi-Fi, buang app itu, tukar kata laluan perbankan dari peranti lain.'],
        ['3', 'Buat laporan polis', '#1d5fa8', 'Di balai polis atau secara dalam talian. Laporan polis diperlukan untuk urusan bank.'],
        ['4', 'Simpan semua bukti', '#0e8a80', 'Tangkap layar chat, nombor akaun, resit pindahan, nombor telefon penipu.'],
        ['5', 'Awas scam kedua', '#b8862b', 'Ada penipu mengaku boleh "dapatkan semula duit anda" dengan bayaran. Itu scam juga.']]
        .map(([n, t, c, d], k) => `<div style="--c:${c};--d:${k * .15}s"><span>${n}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}</div>
      ${kotak('tip', '🤍 Jangan malu', 'Ramai orang bijak pernah tertipu. Bercerita dengan keluarga bukan aib. Ia menyelamatkan orang lain daripada jadi mangsa seterusnya.')}
      <div class="sc-rumus"><b>🛡️ 3 langkah kebal scam</b><div><span>✋ BERHENTI</span><span>🧠 FIKIR</span><span>🔍 SEMAK</span></div><p>Beli emas, dapat emas. Untung dijamin, itu tanda bahaya.</p></div>
      <div class="eb-hero hijau">${HAFIZ()}${AINA()}</div>`,
      kuiz: [
        { s: 'Pelaburan emas fizikal biasanya untung melalui…', p: ['Dividen tetap setiap bulan', 'Kenaikan harga emas', 'Komisen ajak kawan', 'Bonus simpan di vault'], j: 1 },
        { s: '"Pegawai bank" minta TAC melalui telefon. Apa patut dibuat?', p: ['Beri cepat supaya akaun selamat', 'Letak telefon & hubungi nombor rasmi bank sendiri', 'Beri separuh nombor sahaja', 'Tunggu dia telefon semula'], j: 1 },
        { s: 'Nombor Pusat Respons Scam Kebangsaan (NSRC) ialah…', p: ['999', '997', '991', '15999'], j: 1 },
        { s: 'Mana satu tanda bahaya scam?', p: ['Risiko pelaburan diterangkan', 'Bayar ke akaun syarikat berlesen', 'Untung tinggi dijamin & disuruh cepat', 'Ada resit rasmi'], j: 2 },
      ] },
  ],
};
