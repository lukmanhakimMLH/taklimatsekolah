// Ebook "Bola Salji Hutang" (Snowball) & "Runtuhan Faedah" (Avalanche) – edisi penjawat awam.
// Infografik dilukis dengan SVG / CSS (tiada gambar luar). Semua nombor contoh dikira dengan ebook/hutang.js
// (faedah bulanan atas baki, bayaran minimum tetap).

const rm = n => 'RM' + Number(n).toLocaleString('en-MY');

// ---------- watak & ikon (SVG ringkas, gaya rata) ----------
const orang = ({ kulit = '#e8b48a', baju = '#2f80c9', tudung = '', rambut = '#2b1d14', senyum = true, s = 90 } = {}) => `
<svg viewBox="0 0 100 120" width="${s}" height="${s * 1.2}" aria-hidden="true">
  <ellipse cx="50" cy="116" rx="30" ry="4" fill="#000" opacity=".08"/>
  <path d="M18 116c0-22 14-36 32-36s32 14 32 36z" fill="${baju}"/>
  ${tudung ? `<path d="M24 52c0-18 12-30 26-30s26 12 26 30c0 10-4 22-8 30H32c-4-8-8-20-8-30z" fill="${tudung}"/>` : ''}
  <circle cx="50" cy="50" r="20" fill="${kulit}"/>
  ${tudung ? `<path d="M30 46c2-14 10-20 20-20s18 6 20 20c-6-6-12-8-20-8s-14 2-20 8z" fill="${tudung}"/>`
    : `<path d="M30 48c0-14 9-20 20-20s20 6 20 18c-6-5-14-7-22-6-7 1-12 4-18 8z" fill="${rambut}"/>`}
  <circle cx="43" cy="52" r="2.2" fill="#2b1d14"/><circle cx="57" cy="52" r="2.2" fill="#2b1d14"/>
  ${senyum ? '<path d="M43 60q7 6 14 0" stroke="#7a3b22" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
    : '<path d="M43 63q7-5 14 0" stroke="#7a3b22" stroke-width="2.2" fill="none" stroke-linecap="round"/>'}
</svg>`;
export const AINA = o => orang({ tudung: '#d1477a', baju: '#7b5cff', ...o });
export const HAFIZ = o => orang({ baju: '#0b6e4f', rambut: '#1b1b1b', kulit: '#c98d62', ...o });

const kotak = (jenis, tajuk, isi) => `<div class="eb-k ${jenis}"><b>${tajuk}</b><div>${isi}</div></div>`;
const langkah = (n, tajuk) => `<div class="eb-lk"><span>${n}</span><b>${tajuk}</b></div>`;

// bar mendatar
function bar(rows, { maks, warna = '#2f80c9', unit = rm } = {}) {
  const M = maks || Math.max(...rows.map(r => r.v));
  return `<div class="eb-bar">${rows.map(r => `<div class="r"><span class="l">${r.l}</span>
    <span class="t"><i style="width:${Math.max(4, r.v / M * 100).toFixed(1)}%;background:${r.c || warna}"></i></span><span class="v">${r.t ?? unit(r.v)}</span></div>`).join('')}</div>`;
}

// garis masa langsai (bulan)
function garisMasa(items, maks, warna) {
  const W = 320, L = 36, R = 36, X = b => L + b / maks * (W - L - R);
  return `<svg viewBox="0 0 ${W} 112" class="eb-gm" role="img" aria-label="Garis masa langsai hutang">
    <line x1="${L}" x2="${W - R}" y1="56" y2="56" stroke="#d9d3c4" stroke-width="6" stroke-linecap="round"/>
    <line x1="${L}" x2="${X(items.at(-1).b)}" y1="56" y2="56" stroke="${warna}" stroke-width="6" stroke-linecap="round" class="eb-lukis"/>
    ${items.map((it, i) => { const x = X(it.b), atas = i % 2 === 0; return `
      <circle cx="${x}" cy="56" r="9" fill="#fff" stroke="${it.c}" stroke-width="4"/>
      <text x="${x}" y="60" text-anchor="middle" font-size="9" font-weight="800" fill="${it.c}">✓</text>
      <text x="${x}" y="${atas ? 30 : 86}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1b2333">${it.n}</text>
      <text x="${x}" y="${atas ? 42 : 98}" text-anchor="middle" font-size="9.5" fill="#6b7385">bulan ${it.b}</text>`; }).join('')}
    <text x="${L}" y="78" text-anchor="middle" font-size="9.5" fill="#6b7385">Mula</text><circle cx="${L}" cy="56" r="4" fill="#9aa3ad"/>
  </svg>`;
}

// ========================= EBOOK 1: SNOWBALL =========================
// Cikgu Aina – guru DG41, gaji kasar RM4,200
const AINA_H = [
  { n: 'PayLater', b: 600, k: '0%', m: 100, c: '#f97316' },
  { n: 'Kad kredit', b: 3000, k: '18%', m: 150, c: '#d1477a' },
  { n: 'PTPTN', b: 9000, k: '1%', m: 150, c: '#2f80c9' },
  { n: 'Pinjaman koperasi', b: 12000, k: '8%*', m: 300, c: '#0b6e4f' },
];

const SNOWBALL = {
  id: 'snowball', tajuk: 'Bola Salji Hutang', sub: 'Kaedah Snowball – langsai hutang paling kecil dahulu', ikon: '❄️', warna: '#2f80c9', warna2: '#7cc4ff',
  muka: [
    { t: 'Kenapa hutang rasa tak habis-habis?', h: `
      <div class="eb-hero biru">${AINA({ senyum: false })}
        <div><p class="eb-q">"Gaji masuk hujung bulan. Lepas potongan ANGKASA dan bayar kad, tinggal sikit sangat."</p><p class="tiny">– Cikgu Aina, guru DG41, gaji RM4,200</p></div></div>
      <p>Kalau ayat ni bunyi macam anda, anda tak keseorangan. Ramai penjawat awam bayar hutang setiap bulan, tapi bakinya macam tak bergerak.</p>
      <p>Puncanya selalu sama: <b>bayar minimum sahaja, untuk semua hutang, sama rata.</b> Duit habis, tapi tiada satu hutang pun yang betul-betul selesai.</p>
      <div class="eb-banding">
        <div class="merah"><span>Kad kredit ${rm(3000)} (18%)</span><b>bayar ${rm(60)}/bulan</b><em>7 tahun 10 bulan</em><small>faedah ${rm(2587)}</small></div>
        <div class="hijau"><span>Kad kredit sama</span><b>bayar ${rm(150)}/bulan</b><em>2 tahun</em><small>faedah ${rm(593)}</small></div>
      </div>
      ${kotak('ingat', '💡 Intipati', 'Masalah bukan sebab anda tak bayar. Masalahnya, <b>tiada strategi</b>. Ebook ini ajar satu strategi paling mudah: <b>Snowball</b>.')}` },

    { t: 'Gaji bersih 40%: kenapa penting untuk kita', h: `
      <p>Penjawat awam ada satu kelebihan dan satu perangkap: <b>potongan gaji</b>.</p>
      <div class="eb-dua"><div class="pro"><b>👍 Kelebihan</b><p>Pinjaman koperasi dipotong terus melalui <b>ANGKASA</b>. Senang lulus, tak pernah lupa bayar.</p></div>
        <div class="kon"><b>👎 Perangkap</b><p>Sebab senang, ramai ambil pinjaman <b>bertindih</b> (overlap) sampai gaji bersih tinggal sedikit.</p></div></div>
      <p>Peraturan potongan gaji kerajaan menetapkan <b>gaji bersih sekurang-kurangnya 40%</b> daripada jumlah pendapatan. Tapi slip gaji tak tunjuk kad kredit, PayLater dan ansuran kereta yang anda bayar sendiri.</p>
      ${kotak('amaran', '⚠️ Gaji bersih "sebenar"', 'Slip tunjuk 45%? Tolak lagi kad kredit, PayLater & kereta, mungkin tinggal 25%. Semak dalam <b>Semakan Gaji</b> di laman utama apps ini.')}
      ${kotak('tip', '🎯 Matlamat', 'Setiap hutang yang selesai = gaji bersih naik semula. Snowball bantu anda capai kemenangan pertama dengan cepat.')}` },

    { t: 'Apa itu kaedah Snowball?', h: `
      <div class="eb-salji" aria-hidden="true">
        <svg viewBox="0 0 320 130"><path d="M0 120 Q160 40 320 18 L320 130 L0 130z" fill="#e8f3ff"/>
          <g class="bola"><circle cx="0" cy="0" r="10" fill="#fff" stroke="#9cc8f0" stroke-width="2"/></g>
          <circle cx="60" cy="98" r="7" fill="#fff" stroke="#9cc8f0" stroke-width="2"/><circle cx="150" cy="70" r="13" fill="#fff" stroke="#9cc8f0" stroke-width="2"/>
          <circle cx="250" cy="40" r="22" fill="#fff" stroke="#9cc8f0" stroke-width="2"/>
          <text x="60" y="122" font-size="10" text-anchor="middle" fill="#2f80c9">kecil</text><text x="250" y="78" font-size="10" text-anchor="middle" fill="#2f80c9">BESAR</text></svg>
      </div>
      <p>Bayangkan bola salji kecil di atas bukit. Bila bergolek, ia kutip salji dan jadi makin besar, makin laju.</p>
      <p><b>Snowball</b> guna idea yang sama untuk hutang:</p>
      <ol class="eb-ol"><li>Bayar <b>minimum</b> untuk semua hutang.</li><li>Semua duit lebih, serang <b>hutang yang bakinya paling kecil</b>.</li>
        <li>Bila hutang itu habis, bayarannya <b>bergolek</b> ke hutang kecil seterusnya.</li></ol>
      <p>Setiap kali satu hutang selesai, "bola" bayaran anda jadi lebih besar, sampai hutang paling besar pun tumbang.</p>
      ${kotak('tip', '🧠 Kenapa ia berkesan', 'Otak kita suka <b>kemenangan cepat</b>. Bila nampak satu hutang hilang dalam masa 2 bulan, semangat naik, dan kita lebih konsisten.')}` },

    { t: 'Langkah 1: Senaraikan semua hutang', h: `
      ${langkah(1, 'Kumpul semua dokumen. Tulis setiap hutang.')}
      <div class="eb-4">${[['🧾', 'Slip gaji'], ['🏢', 'Laporan SPEKAR (ANGKASA)'], ['📊', 'Laporan CBM / CCRIS'], ['💳', 'Penyata kad & app PayLater']].map(([i, t]) => `<div><span>${i}</span>${t}</div>`).join('')}</div>
      <p>Jangan tinggal satu pun, termasuk PayLater, ansuran telefon, PTPTN dan hutang keluarga. Untuk setiap hutang, catat <b>baki</b>, <b>kadar faedah</b> dan <b>bayaran minimum</b>.</p>
      <p class="tiny muted" style="margin-top:12px">Contoh senarai hutang Cikgu Aina:</p>
      <table class="eb-tb"><tr><th>Hutang</th><th>Baki</th><th>Kadar</th><th>Minimum</th></tr>
        ${AINA_H.map(h => `<tr><td><i style="background:${h.c}"></i>${h.n}</td><td>${rm(h.b)}</td><td>${h.k}</td><td>${rm(h.m)}</td></tr>`).join('')}
        <tr class="j"><td>Jumlah</td><td>${rm(24600)}</td><td></td><td>${rm(700)}</td></tr></table>
      <p class="tiny muted">* Kadar flat koperasi ditukar kepada kadar sebenar (lihat Ebook 2).</p>
      ${kotak('tip', '📲 Jimat masa', 'Dah buat semakan SPEKAR / CBM dengan kami? Dalam kalkulator, tekan <b>"Isi dari semakan saya"</b>. Pinjaman anda dimasukkan sendiri.')}` },

    { t: 'Langkah 2: Susun dari baki paling kecil', h: `
      ${langkah(2, 'Abaikan kadar faedah. Susun ikut BAKI, kecil ke besar.')}
      ${bar([...AINA_H].sort((a, b) => a.b - b.b).map((h, i) => ({ l: `${i + 1}. ${h.n}`, v: h.b, c: h.c })))}
      <p>Sasaran pertama Cikgu Aina ialah <b>PayLater ${rm(600)}</b>. Kecil, cepat habis, dan terus beri semangat.</p>
      <p>Perasan tak? Kad kredit (18%) bukan nombor satu. Dalam Snowball, kita sengaja pilih <b>kemenangan cepat</b> dahulu. Kaedah yang ikut kadar faedah ialah Avalanche (Ebook 2).</p>
      ${kotak('tip', '✏️ Tip', 'Kalau dua hutang bakinya hampir sama, dahulukan yang kadar faedahnya lebih tinggi.')}` },

    { t: 'Langkah 3: Minimum semua, duit lebih ke sasaran', h: `
      ${langkah(3, 'Tetapkan bajet hutang bulanan. Jangan kurangkan walaupun satu hutang dah habis.')}
      <div class="eb-bajet"><div class="m"><b>${rm(700)}</b><span>jumlah minimum</span></div><i>+</i><div class="l"><b>${rm(200)}</b><span>duit lebih</span></div><i>=</i><div class="j"><b>${rm(900)}</b><span>bajet hutang sebulan</span></div></div>
      <p>Bulan pertama, Cikgu Aina bayar:</p>
      ${bar([{ l: 'PayLater', v: 300, c: '#f97316', t: `${rm(300)} 🎯` }, { l: 'Kad kredit', v: 150, c: '#d1477a' }, { l: 'PTPTN', v: 150, c: '#2f80c9' }, { l: 'Koperasi', v: 300, c: '#0b6e4f' }], { maks: 300 })}
      <p>PayLater dapat ${rm(100)} minimum + ${rm(200)} duit lebih. Hutang lain dapat minimum sahaja. Hasilnya, <b>PayLater selesai dalam bulan ke-2.</b> 🎉</p>
      ${kotak('ingat', '🔑 Rahsia utama', `Bajet <b>${rm(900)}</b> kekal setiap bulan sampai semua hutang habis. Bila PayLater selesai, ${rm(300)} itu <b>tak dibelanjakan</b>. Ia bergolek ke hutang seterusnya.`)}` },

    { t: 'Langkah 4: Biar bayaran bergolek', h: `
      ${langkah(4, 'Hutang habis? Pindahkan seluruh bayarannya ke sasaran seterusnya.')}
      <div class="eb-golek">
        ${[['PayLater', 300, '#f97316', 'bulan 1–2'], ['Kad kredit', 450, '#d1477a', '150 + 300'], ['PTPTN', 600, '#2f80c9', '150 + 450'], ['Koperasi', 900, '#0b6e4f', '300 + 600']]
          .map(([n, v, c, s], i) => `<div class="g" style="--c:${c}"><span class="bl" style="width:${40 + v / 900 * 26}px;height:${40 + v / 900 * 26}px">${rm(v)}</span><b>${n}</b><small>${s}</small></div>${i < 3 ? '<em>➜</em>' : ''}`).join('')}
      </div>
      <p>Lihat bola itu membesar: dari <b>${rm(300)}</b> sebulan untuk PayLater, sampai <b>${rm(900)}</b> sebulan untuk pinjaman koperasi.</p>
      ${kotak('amaran', '🏢 Pinjaman koperasi (ANGKASA)', 'Potongan gaji koperasi tetap setiap bulan. Banyak koperasi hanya terima <b>langsai penuh</b>. Kumpul "bola" bayaran dalam akaun simpanan, kemudian minta <b>penyata penyelesaian</b> dan langsai sekali gus. Anda dapat <b>rebat (ibra\')</b> atas keuntungan yang belum dikenakan.')}
      ${kotak('tip', '📌 Ingat', 'Kenaikan gaji tahunan, bonus atau Bantuan Khas Kewangan kerajaan? Masukkan ke dalam "bola" juga.')}` },

    { t: 'Kisah penuh Cikgu Aina', h: `
      <div class="eb-hero biru">${AINA()}<div><p class="eb-q">"Bulan ke-2 PayLater dah tiada. Masa tu baru saya percaya benda ni jalan."</p></div></div>
      ${garisMasa([{ n: 'PayLater', b: 2, c: '#f97316' }, { n: 'Kad kredit', b: 9, c: '#d1477a' }, { n: 'PTPTN', b: 22, c: '#2f80c9' }, { n: 'Koperasi', b: 30, c: '#0b6e4f' }], 30, '#2f80c9')}
      <div class="eb-banding">
        <div class="merah"><span>Bayar minimum sahaja</span><b>62 bulan</b><em>5 tahun 2 bulan</em><small>faedah ${rm(2834)}</small></div>
        <div class="hijau"><span>Snowball (+${rm(200)} sebulan)</span><b>30 bulan</b><em>2 tahun 6 bulan</em><small>faedah ${rm(1949)}</small></div>
      </div>
      <p class="eb-besar">Bebas hutang <b>32 bulan lebih awal</b> dan jimat <b>${rm(885)}</b> faedah, hanya dengan tambah ${rm(200)} sebulan dan ikut susunan yang betul.</p>
      <p>Bonus paling besar: bila koperasi selesai, potongan ANGKASA ${rm(300)} hilang dan <b>gaji bersih Cikgu Aina naik</b>.</p>` },

    { t: 'Kelebihan, kelemahan & siapa yang sesuai', h: `
      <div class="eb-dua"><div class="pro"><b>👍 Kelebihan</b><ul><li>Kemenangan pertama cepat</li><li>Mudah faham, tak perlu kira kadar</li><li>Bilangan hutang cepat berkurang, kepala kurang serabut</li><li>Bagus untuk bina disiplin</li></ul></div>
        <div class="kon"><b>👎 Kelemahan</b><ul><li>Jumlah faedah mungkin <b>lebih tinggi</b> daripada Avalanche</li><li>Hutang besar berfaedah tinggi dibiar lebih lama</li></ul></div></div>
      <h4>Snowball sesuai untuk anda jika…</h4>
      <div class="eb-cek">${['Anda ada banyak hutang kecil (PayLater, ansuran telefon, kad)', 'Anda pernah cuba langsai hutang tapi putus asa', 'Anda perlukan bukti cepat yang usaha anda berhasil', 'Beza kadar faedah antara hutang tidak besar'].map(x => `<div>✅ ${x}</div>`).join('')}</div>
      ${kotak('ingat', '💬 Kata kunci', 'Kaedah terbaik ialah kaedah yang <b>anda boleh teruskan</b> sampai habis.')}` },

    { t: 'Jangan terjebak semula', h: `
      <div class="eb-5">${[['🔁', 'Tolak pinjaman overlap', 'Ambil pinjaman koperasi baru untuk tutup yang lama = tempoh bermula semula & caj baru.'], ['🛑', 'Padam app PayLater', 'Satu klik "beli sekarang" boleh rosakkan pelan berbulan-bulan.'],
        ['🛟', 'Dana kecemasan RM1,000', 'Supaya kereta rosak tak buat anda berhutang semula.'], ['📆', 'Auto-debit hari gaji', 'Bayar hutang dahulu, baru belanja.'], ['🎉', 'Raikan setiap kemenangan', 'Hutang habis? Hadiahkan diri sesuatu yang kecil (bukan berhutang!).']]
        .map(([i, t, d]) => `<div><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      <h4>Semak kefahaman</h4>
      <div class="eb-kuiz">
        <p data-act="kuiz"><b>1.</b> Dalam Snowball, hutang mana diserang dahulu? <span>Baki paling kecil</span></p>
        <p data-act="kuiz"><b>2.</b> Hutang pertama habis. Apa jadi pada bayarannya? <span>Bergolek ke hutang seterusnya</span></p>
        <p data-act="kuiz"><b>3.</b> Bolehkah bajet hutang dikurangkan bila satu hutang habis? <span>Tidak – kekalkan</span></p>
      </div>
      <p class="tiny muted">Tekan soalan untuk lihat jawapan.</p>` },
  ],
};

// ========================= EBOOK 2: AVALANCHE =========================
// Encik Hafiz – Penolong Pegawai Tadbir N29, gaji kasar RM4,800
const HAFIZ_H = [
  { n: 'Kad kredit A', b: 8000, k: 18, m: 320, c: '#c62828' },
  { n: 'Kad kredit B', b: 2500, k: 15, m: 100, c: '#ef6c00' },
  { n: 'Pinjaman koperasi', b: 20000, k: 9, m: 500, c: '#b8862b' },
  { n: 'Pinjaman kereta', b: 18000, k: 4.5, m: 450, c: '#2f80c9' },
];

const AVALANCHE = {
  id: 'avalanche', tajuk: 'Runtuhan Faedah', sub: 'Kaedah Avalanche – langsai hutang faedah paling tinggi dahulu', ikon: '⛰️', warna: '#b8862b', warna2: '#f2c94c',
  muka: [
    { t: 'Musuh sebenar: faedah', h: `
      <div class="eb-hero emas">${HAFIZ({ senyum: false })}<div><p class="eb-q">"Saya bayar ${rm(320)} sebulan untuk kad, tapi baki macam tak turun."</p><p class="tiny">– Encik Hafiz, Penolong Pegawai Tadbir N29, gaji RM4,800</p></div></div>
      <p>Setiap bulan, bank kira faedah atas baki hutang anda <b>sebelum</b> bayaran anda mengurangkan baki.</p>
      <div class="eb-bocor">
        <div><b>${rm(320)}</b><span>bayaran Encik Hafiz</span></div>
        <div class="f"><b>− ${rm(120)}</b><span>dimakan faedah 18%</span></div>
        <div class="p"><b>= ${rm(200)}</b><span>baru kurangkan baki</span></div>
      </div>
      <p>Lebih <b>sepertiga</b> bayaran hilang kepada faedah. Inilah sebabnya baki kad kredit lambat turun.</p>
      ${kotak('ingat', '💡 Intipati', 'Hutang yang paling mahal ialah hutang yang <b>kadar faedahnya paling tinggi</b>, bukan semestinya yang bakinya paling besar.')}` },

    { t: 'Apa itu kaedah Avalanche?', h: `
      <div class="eb-gunung" aria-hidden="true"><svg viewBox="0 0 320 120">
        <path d="M10 112 L110 22 L170 78 L210 46 L310 112z" fill="#f4ead2"/><path d="M110 22 L130 40 L118 44 L110 34 L100 46 L92 40z" fill="#fff"/>
        <g class="runtuh"><circle cx="122" cy="40" r="5" fill="#fff"/><circle cx="134" cy="50" r="7" fill="#fff"/><circle cx="148" cy="62" r="9" fill="#fff"/></g>
        <text x="110" y="14" text-anchor="middle" font-size="10" fill="#b8862b" font-weight="700">18% ← serang dahulu</text></svg></div>
      <p>Avalanche bermaksud runtuhan salji dari puncak paling tinggi. Kita serang hutang dari <b>kadar faedah paling tinggi</b> dahulu.</p>
      <ol class="eb-ol"><li>Bayar <b>minimum</b> untuk semua hutang.</li><li>Semua duit lebih, serang hutang dengan <b>kadar faedah tertinggi</b>.</li>
        <li>Bila habis, bayarannya bergolek ke kadar tertinggi seterusnya.</li></ol>
      ${kotak('tip', '🧮 Kenapa ia jimat', 'Setiap ringgit yang langsaikan hutang 18% "selamatkan" anda daripada faedah 18%. Ringgit yang sama pada hutang 4.5% cuma selamatkan 4.5%.')}` },

    { t: 'Faham kadar: flat vs baki berkurang', h: `
      <p>Sebelum susun hutang, pastikan anda bandingkan kadar dengan cara yang sama.</p>
      <div class="eb-dua"><div class="kon"><b>Kadar FLAT</b><span class="tiny">koperasi (ANGKASA), pinjaman peribadi bank, kereta</span><p>Faedah dikira atas <b>pinjaman asal</b> sepanjang tempoh, walaupun baki dah berkurang.</p></div>
        <div class="pro"><b>Baki BERKURANG</b><span class="tiny">kad kredit, rumah, PTPTN</span><p>Faedah dikira atas <b>baki semasa</b>. Baki turun, faedah turun.</p></div></div>
      <div class="eb-flat"><span>4.5% flat</span><i>≈</i><b>8.9% sebenar</b><small>(tempoh 5 tahun)</small></div>
      <p>Jadi pinjaman koperasi <b>4.5% flat</b> sebenarnya lebih mahal daripada yang disangka. Kalkulator dalam apps ini tukar kadar flat kepada kadar sebenar secara automatik bila anda isi tempoh pinjaman.</p>
      ${kotak('amaran', '⚠️ Langsai awal: rebat (ibra\')', 'Untuk pinjaman flat, baki dalam SPEKAR (ansuran × bulan berbaki) <b>termasuk keuntungan</b> yang belum dikenakan. Bila langsai awal, anda layak dapat <b>rebat</b>. Minta penyata penyelesaian daripada koperasi / bank untuk jumlah sebenar.')}` },

    { t: 'Langkah: Susun ikut kadar tertinggi', h: `
      ${langkah(1, 'Senaraikan semua hutang (sama seperti Snowball).')}
      ${langkah(2, 'Susun ikut KADAR FAEDAH, tinggi ke rendah.')}
      ${bar([...HAFIZ_H].sort((a, b) => b.k - a.k).map((h, i) => ({ l: `${i + 1}. ${h.n}`, v: h.k, c: h.c, t: `${h.k}%` })), { maks: 18 })}
      ${langkah(3, 'Bayar minimum semua, duit lebih ke nombor 1.')}
      <table class="eb-tb"><tr><th>Hutang</th><th>Baki</th><th>Minimum</th></tr>
        ${HAFIZ_H.map(h => `<tr><td><i style="background:${h.c}"></i>${h.n}</td><td>${rm(h.b)}</td><td>${rm(h.m)}</td></tr>`).join('')}
        <tr class="j"><td>Jumlah</td><td>${rm(48500)}</td><td>${rm(1370)}</td></tr></table>
      <p>Encik Hafiz tambah <b>${rm(300)}</b> sebulan. Bajet hutangnya: <b>${rm(1670)}</b> sebulan, tetap sampai habis.</p>` },

    { t: 'Kisah penuh Encik Hafiz', h: `
      <div class="eb-hero emas">${HAFIZ()}<div><p class="eb-q">"Kad kredit 18% tu yang paling sakit. Bila dia habis, terus rasa ringan."</p></div></div>
      ${garisMasa([{ n: 'Kad A', b: 15, c: '#c62828' }, { n: 'Kad B', b: 17, c: '#ef6c00' }, { n: 'Koperasi', b: 29, c: '#b8862b' }, { n: 'Kereta', b: 33, c: '#2f80c9' }], 33, '#b8862b')}
      <div class="eb-banding">
        <div class="merah"><span>Bayar minimum sahaja</span><b>48 bulan</b><em>4 tahun</em><small>faedah ${rm(8025)}</small></div>
        <div class="hijau"><span>Avalanche (+${rm(300)} sebulan)</span><b>33 bulan</b><em>2 tahun 9 bulan</em><small>faedah ${rm(5557)}</small></div>
      </div>
      <p class="eb-besar">Bebas <b>15 bulan lebih awal</b> dan jimat <b>${rm(2468)}</b> faedah.</p>` },

    { t: 'Snowball vs Avalanche', h: `
      <p>Hutang Encik Hafiz yang sama, dengan ${rm(300)} duit lebih, tapi dua susunan berbeza:</p>
      <table class="eb-vs"><tr><th></th><th>❄️ Snowball</th><th>⛰️ Avalanche</th></tr>
        <tr><td>Hutang pertama habis</td><td class="w">bulan 7</td><td>bulan 15</td></tr>
        <tr><td>Bebas hutang</td><td>bulan 33</td><td>bulan 33</td></tr>
        <tr><td>Jumlah faedah</td><td>${rm(5871)}</td><td class="w">${rm(5557)}</td></tr>
        <tr><td>Rasa</td><td>Cepat nampak hasil</td><td>Paling jimat</td></tr></table>
      ${bar([{ l: 'Minimum sahaja', v: 8025, c: '#9aa3ad' }, { l: '❄️ Snowball', v: 5871, c: '#2f80c9' }, { l: '⛰️ Avalanche', v: 5557, c: '#b8862b' }], { maks: 8025 })}
      <p class="tiny muted">Jumlah faedah dibayar</p>
      ${kotak('ingat', '🔑 Kesimpulan', 'Kedua-dua kaedah <b>jauh lebih baik</b> daripada bayar minimum. Beza antara keduanya biasanya kecil. Yang penting: <b>mula, dan teruskan</b>.')}` },

    { t: 'Mana satu sesuai dengan anda?', h: `
      <div class="eb-carta">
        <div class="s">Ada hutang berfaedah tinggi (kad kredit 15–18%)?</div>
        <div class="c2"><div><em>YA</em><div class="s">Anda disiplin & sabar tunggu hasil?</div>
          <div class="c2"><div><em>YA</em><div class="h emas">⛰️ Avalanche</div></div><div><em>TIDAK</em><div class="h biru">❄️ Snowball</div></div></div></div>
          <div><em>TIDAK</em><div class="h biru">❄️ Snowball<small>beza faedah kecil, pilih yang beri semangat</small></div></div></div>
      </div>
      ${kotak('tip', '🤝 Gabungan', 'Ramai guna gabungan: langsaikan 1–2 hutang kecil dahulu untuk semangat (Snowball), kemudian tukar ke Avalanche untuk hutang besar.')}` },

    { t: 'Cari "duit lebih" setiap bulan', h: `
      <p>Kedua-dua kaedah jadi lebih laju bila ada duit lebih. Ini 5 cara realistik untuk penjawat awam:</p>
      <div class="eb-5">${[['🍱', 'Bawa bekal ke pejabat / sekolah', 'jimat ± RM150 sebulan'], ['📺', 'Semak langganan', 'Netflix, Spotify, app yang tak guna: ± RM60'], ['📈', 'Kenaikan gaji tahunan', 'jangan naikkan gaya hidup – terus masuk "bola"'],
        ['🧧', 'Bonus, BKK, duit raya, cukai balik', 'masukkan sebagai "duit sekali gus" dalam kalkulator'], ['💼', 'Pendapatan sampingan', 'tuisyen, jualan online: walau RM200 sebulan beri kesan besar']]
        .map(([i, t, d]) => `<div><span>${i}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>
      ${bar([{ l: '+RM0', v: 48, c: '#9aa3ad', t: '48 bulan' }, { l: '+RM300', v: 33, c: '#b8862b', t: '33 bulan' }], { maks: 48 })}
      <p class="tiny muted">Tempoh bebas hutang Encik Hafiz</p>` },

    { t: 'Sedia guna kalkulator', h: `
      <div class="eb-hero hijau">${HAFIZ()}${AINA()}</div>
      <p>Tahniah! Anda dah faham kedua-dua kaedah. Sekarang masa untuk rancang hutang <b>anda sendiri</b>.</p>
      <h4>Sediakan maklumat ini:</h4>
      <div class="eb-cek">${['Baki semasa setiap hutang (penyata, SPEKAR, CBM)', 'Kadar faedah & jenis (flat atau baki berkurang)', 'Bayaran minimum / potongan gaji sebulan', 'Berapa duit lebih yang realistik setiap bulan', 'Duit sekali gus yang dijangka (bonus, BKK, duit raya)'].map(x => `<div>☐ ${x}</div>`).join('')}</div>
      ${kotak('ingat', '🚀 Langkah seterusnya', 'Tekan "Saya dah habis baca" di bawah. Bila kedua-dua ebook selesai, <b>Rancang Bebas Hutang</b> akan terbuka. Ada video kartun cara guna di dalamnya.')}` },
  ],
};

export const EBOOK_HUTANG = { snowball: SNOWBALL, avalanche: AVALANCHE };
