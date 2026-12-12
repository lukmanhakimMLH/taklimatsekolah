// Video kartun "Cara guna Rancang Bebas Hutang": babak SVG beranimasi (CSS) + kapsyen + suara Cikgu Aina.
// Suara: satu trek suara/video-hutang.mp3 (dijana daripada kapsyen c). d = tempoh babak (ms) ikut trek audio.
// Kalau ubah kapsyen, jana semula trek suara & kemas kini d.
// Tiada fail video: animasi bermula bila babak diberi kelas .on; masa video ikut audio supaya sentiasa selari.
import { AINA } from './ebook-hutang.js?v=1';

const W = (isi, bg = '#e8f3ff') => `<svg viewBox="0 0 320 180" role="img" aria-hidden="true"><rect width="320" height="180" fill="${bg}"/>${isi}</svg>`;
const watak = (x, y, s = 74, o = {}) => `<g transform="translate(${x},${y})">${AINA({ s, ...o })}</g>`;
const awan = (x, y, t, w = 120) => `<g class="v-pop" style="animation-delay:.5s"><rect x="${x}" y="${y}" width="${w}" height="34" rx="12" fill="#fff" stroke="#b9d3ee"/>
  <path d="M${x + 14} ${y + 34} l-8 10 l18 -10z" fill="#fff" stroke="#b9d3ee"/><text x="${x + w / 2}" y="${y + 22}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1b2333">${t}</text></g>`;
const kertas = (x, y, ikon, t, c, d) => `<g class="v-terbang" style="animation-delay:${d}s"><rect x="${x}" y="${y}" width="58" height="66" rx="6" fill="#fff" stroke="${c}" stroke-width="2"/>
  <rect x="${x}" y="${y}" width="58" height="14" rx="6" fill="${c}"/><text x="${x + 29}" y="${y + 42}" text-anchor="middle" font-size="20">${ikon}</text>
  <text x="${x + 29}" y="${y + 60}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1b2333">${t}</text></g>`;
const medan = (x, y, l, v, d) => `<g><text x="${x}" y="${y - 4}" font-size="8.5" fill="#6b7385">${l}</text><rect x="${x}" y="${y}" width="78" height="22" rx="5" fill="#fff" stroke="#cfd6e4"/>
  <text x="${x + 6}" y="${y + 15}" font-size="11" font-weight="800" fill="#1b2333" class="v-taip" style="animation-delay:${d}s">${v}</text>
  <rect x="${x + 4}" y="${y + 4}" width="1.5" height="14" fill="#2f80c9" class="v-kursor" style="animation-delay:${d}s"/></g>`;

export const VIDEO_HUTANG = [
  { d: 10200, c: 'Hai! Saya Cikgu Aina. Jom saya tunjuk cara guna kalkulator Rancang Bebas Hutang. Satu minit sahaja!',
    s: W(`<circle cx="270" cy="34" r="18" fill="#ffd66b" class="v-denyut"/>
      <path d="M0 150 Q160 120 320 150 L320 180 L0 180z" fill="#cfe6fb"/>
      ${watak(28, 46, 92)}<g class="v-lambai" style="transform-box:view-box;transform-origin:100px 128px"><circle cx="118" cy="104" r="8" fill="#e8b48a"/></g>
      ${awan(130, 40, 'Hai! 👋 Jom mula', 130)}
      <text x="195" y="120" text-anchor="middle" font-size="14" font-weight="900" fill="#14213d" class="v-pop" style="animation-delay:1.1s">Rancang Bebas Hutang</text>
      <text x="195" y="138" text-anchor="middle" font-size="10.5" fill="#2f80c9" class="v-pop" style="animation-delay:1.4s">❄️ Snowball · ⛰️ Avalanche</text>`) },

  { d: 14600, c: 'Langkah satu: sediakan dokumen hutang anda. Slip gaji, laporan SPEKAR, laporan CBM, dan penyata kad kredit atau PayLater.',
    s: W(`${watak(10, 60, 74)}
      ${kertas(96, 26, '🧾', 'Slip gaji', '#1f7a4d', .2)}${kertas(150, 40, '🏢', 'SPEKAR', '#2f80c9', .6)}
      ${kertas(204, 26, '📊', 'CBM', '#b8862b', 1)}${kertas(258, 40, '💳', 'Kad/PayLater', '#d1477a', 1.4)}
      <text x="200" y="140" text-anchor="middle" font-size="13" font-weight="900" fill="#14213d" class="v-pop" style="animation-delay:2s">1 · Kumpul dokumen</text>`, '#f1f7ee') },

  { d: 13280, c: 'Dah buat semakan dengan kami? Tekan butang Isi dari semakan saya. Pinjaman SPEKAR, CBM dan kad kredit akan masuk sendiri.',
    s: W(`<rect x="104" y="10" width="112" height="164" rx="16" fill="#14213d"/><rect x="110" y="22" width="100" height="144" rx="8" fill="#fff"/>
      <g class="v-tekan" style="animation-delay:1.3s"><rect x="118" y="32" width="84" height="22" rx="11" fill="#d4a017"/><text x="160" y="47" text-anchor="middle" font-size="8.5" font-weight="900" fill="#2b1d00">📥 Isi dari semakan saya</text></g>
      ${[['🏢 Koperasi (ANGKASA)', '#0b6e4f', 2.2], ['💳 Kad kredit', '#d1477a', 2.6], ['🛒 PayLater', '#f97316', 3]].map(([t, c, d], i) => `<g class="v-masuk" style="animation-delay:${d}s"><rect x="116" y="${64 + i * 30}" width="88" height="24" rx="6" fill="#f6f3ec" stroke="${c}"/><text x="122" y="${80 + i * 30}" font-size="8.5" font-weight="800" fill="#1b2333">${t}</text></g>`).join('')}
      <text x="250" y="86" font-size="34" class="v-jari">👆</text>
      ${watak(6, 70, 70)}`, '#fdf5e4') },

  { d: 16420, c: 'Langkah dua: untuk setiap hutang, isi baki, bayaran minimum dan kadar faedah. Pinjaman koperasi dan peribadi biasanya kadar flat. Pilih flat, dan isi tempoh pinjaman.',
    s: W(`<rect x="20" y="16" width="280" height="148" rx="14" fill="#fff" stroke="#e2ddd2"/>
      <text x="34" y="38" font-size="12" font-weight="900" fill="#14213d">🏢 Pinjaman koperasi</text>
      ${medan(34, 58, 'Baki semasa (RM)', '12,000', .6)}${medan(124, 58, 'Bayaran minimum (RM)', '300', 1.6)}${medan(214, 58, 'Kadar setahun (%)', '4.5', 2.6)}
      ${medan(34, 112, 'Jenis kadar', 'Flat', 3.4)}${medan(124, 112, 'Tempoh (tahun)', '5', 4.2)}
      <g class="v-pop" style="animation-delay:5s"><rect x="210" y="110" width="80" height="26" rx="13" fill="#e3f3ea"/><text x="250" y="127" text-anchor="middle" font-size="9" font-weight="800" fill="#1f7a4d">≈ 8.85% sebenar</text></g>
      <text x="160" y="156" text-anchor="middle" font-size="10" fill="#6b7385">2 · Isi setiap hutang</text>`, '#eef2f8') },

  { d: 14020, c: 'Langkah tiga: isi duit lebih setiap bulan, walau seratus ringgit pun berkesan. Ada bonus atau Bantuan Khas Kewangan? Isi sebagai duit sekali gus.',
    s: W(`<path d="M120 60 h80 v86 q0 18 -18 18 h-44 q-18 0 -18 -18z" fill="#e8f3ff" stroke="#2f80c9" stroke-width="3"/>
      <rect x="114" y="52" width="92" height="12" rx="6" fill="#2f80c9"/>
      <rect x="124" y="126" width="72" height="34" rx="4" fill="#ffe08a" class="v-isi"/>
      ${[0, .5, 1, 1.5, 2].map((d, i) => `<g class="v-jatuh" style="animation-delay:${d}s"><circle cx="${140 + (i % 3) * 20}" cy="20" r="9" fill="#f2c94c" stroke="#b8860b" stroke-width="2"/><text x="${140 + (i % 3) * 20}" y="24" text-anchor="middle" font-size="9" font-weight="900" fill="#7a5600">RM</text></g>`).join('')}
      <text x="160" y="100" text-anchor="middle" font-size="11" font-weight="900" fill="#14213d">+RM200 / bulan</text>
      <g class="v-pop" style="animation-delay:2.8s"><rect x="226" y="70" width="80" height="44" rx="10" fill="#fff" stroke="#d1477a"/><text x="266" y="90" text-anchor="middle" font-size="16">🧧</text><text x="266" y="106" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1b2333">Bonus / BKK</text></g>
      ${watak(14, 64, 70)}
      <text x="160" y="176" text-anchor="middle" font-size="10" fill="#6b7385">3 · Duit untuk serang hutang</text>`, '#fff8e8') },

  { d: 11120, c: 'Langkah empat: tengok keputusan. Pilih Snowball untuk kemenangan cepat, atau Avalanche untuk jimat faedah paling banyak.',
    s: W(`<text x="20" y="28" font-size="12" font-weight="900" fill="#14213d">Bila saya bebas hutang?</text>
      ${[['Minimum sahaja', 280, '#9aa3ad', '62 bulan', 0], ['❄️ Snowball', 135, '#2563eb', '30 bulan', .5], ['⛰️ Avalanche', 135, '#b8862b', '30 bulan · faedah paling rendah', 1]].map(([l, w, c, t, d], i) => `
        <text x="20" y="${56 + i * 38}" font-size="10" font-weight="800" fill="#1b2333">${l}</text>
        <rect x="20" y="${61 + i * 38}" width="${w}" height="14" rx="7" fill="${c}" class="v-bar" style="animation-delay:${d}s"/>
        <text x="${w + 26}" y="${72 + i * 38}" font-size="9.5" font-weight="800" fill="${c}" class="v-pop" style="animation-delay:${d + .8}s">${t}</text>`).join('')}
      <text x="272" y="62" font-size="30" class="v-pop" style="animation-delay:2.2s">🏆</text>`, '#f6f3ec') },

  { d: 12150, c: 'Ikut susunan langsai setiap bulan. Bila satu hutang habis, bayarannya bergolek ke hutang seterusnya, sampai anda bebas hutang!',
    s: W(`<path d="M0 60 Q160 120 320 170 L320 180 L0 180z" fill="#cfe6fb"/>
      ${[['PayLater', 70, 78, .9], ['Kad', 150, 104, 1.8], ['Koperasi', 230, 132, 2.7]].map(([t, x, y, d]) => `<g class="v-tumbang" style="animation-delay:${d}s;transform-origin:50% 100%"><rect x="${x}" y="${y}" width="40" height="30" rx="4" fill="#fff" stroke="#c62828" stroke-width="2"/><text x="${x + 20}" y="${y + 19}" text-anchor="middle" font-size="8" font-weight="800" fill="#c62828">${t}</text></g>`).join('')}
      <g class="v-golek"><circle r="10" fill="#fff" stroke="#7cb3e6" stroke-width="3"/></g>
      <g class="v-pop" style="animation-delay:3.4s"><rect x="74" y="16" width="172" height="38" rx="19" fill="#1f7a4d"/><text x="160" y="40" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">🎉 BEBAS HUTANG!</text></g>
      ${watak(6, 84, 64)}`) },
];
