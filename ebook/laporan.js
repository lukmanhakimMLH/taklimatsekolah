// Laporan bergambar (CBM & SPEKAR) – dipaparkan dalam apps sahaja (Shadow DOM), tiada fail PDF dijana.
const BLN = ['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'];
const rm = n => 'RM' + Number(n || 0).toLocaleString('en-MY', { maximumFractionDigits: 0 });
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const BAND = [
  { min: 727, max: 850, g: '1', t: 'Sangat Baik', c: '#1b9e5a' },
  { min: 650, max: 726, g: '2–5', t: 'Baik', c: '#5cc46f' },
  { min: 615, max: 649, g: '6–7', t: 'Sederhana', c: '#b7d33b' },
  { min: 578, max: 614, g: '8–9', t: 'Perlu Perhatian', c: '#f9c22e' },
  { min: 558, max: 577, g: '10', t: 'Berisiko', c: '#f6852a' },
  { min: 300, max: 557, g: '11–15', t: 'Risiko Tinggi', c: '#e5383b' },
];
export const SEBAB = {
  '90+': { t: 'Tunggakan 3 bulan ke atas', d: 'Ada akaun yang sedang tertunggak 90 hari atau lebih pada bulan terkini.' },
  writeoff: { t: 'Hutang dihapus kira', d: 'Pemberi pinjam sudah hapus kira (write-off) hutang sebagai hutang lapuk.' },
  bankrap: { t: 'Status muflis', d: 'Rekod kebankrapan wujud atas nama ini.' },
  tiada: { t: 'Tiada rekod pinjaman', d: 'Belum ada sejarah pinjaman yang cukup untuk dikira. Ini neutral, bukan buruk.' },
};
const FAS = { OTLNFNCE: 'Pinjaman peribadi', HSLNFNCE: 'Pinjaman perumahan', HPCARLN: 'Sewa beli kenderaan', CRDTCARD: 'Kad kredit', PCPASCAR: 'Pinjaman kereta', OVRDRAFT: 'Overdraf', PELNFNCE: 'Pinjaman peribadi', STLNFNCE: 'Pinjaman pelajaran' };
const PEMBERI = { OTH: 'Bukan bank (koperasi / syarikat kredit)', COM: 'Bank perdagangan', ISL: 'Bank Islam', DFI: 'Institusi kewangan pembangunan' };
const KAP = { Own: 'Pinjaman sendiri', Joint: 'Pinjaman bersama', Guarantor: 'Penjamin' };

export const pangkat = ic => (parseInt(String(ic).replace(/\D/g, '').slice(-1), 10) % 2 ? 'Encik' : 'Puan');
const band = s => BAND.find(b => s >= b.min) || BAND[BAND.length - 1];
const warnaConduct = n => n == null ? '#c5cbd9' : n <= 0 ? '#2fbf71' : n === 1 ? '#f9c22e' : n === 2 ? '#f6852a' : '#e5383b';

// ---------- ikon ----------
const I = {
  meter: '<path d="M4 15a8 8 0 1 1 16 0"/><path d="M12 15l4-5"/><circle cx="12" cy="15" r="1.4" fill="currentColor"/>',
  list: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  gavel: '<path d="M14 4l6 6M11 7l6 6M12.5 5.5l-4 4 6 6 4-4M9.5 12.5L4 18l2 2 5.5-5.5"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5"/><circle cx="12" cy="18" r="0.6" fill="currentColor"/>',
  hand: '<path d="M3 12l4-4 5 3 5-3 4 4-9 7z"/><path d="M8 13l3 2M10 11.5l3 2"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  stop: '<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',
  up: '<path d="M4 18l6-6 4 4 6-8"/><path d="M15 8h5v5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
};
export const ik = (n, s = 22, c = 'currentColor', w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;

// ---------- meter skor ----------
const pt = (cx, cy, r, a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
const sudut = s => Math.PI * (1 - (s - 300) / 550);
function arka(cx, cy, r, s0, s1) {
  const [x0, y0] = pt(cx, cy, r, sudut(s0)), [x1, y1] = pt(cx, cy, r, sudut(s1));
  return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}
export function meter(skor, w = 300) {
  const cx = 150, cy = 150, r = 115;
  const seg = [...BAND].reverse().map(b => `<path d="${arka(cx, cy, r, Math.max(300, b.min) + 1.5, b.max - 1.5)}" stroke="${b.c}" stroke-width="30" fill="none"/>`).join('');
  const tik = [300, 558, 615, 650, 727, 850].map(v => { const [x, y] = pt(cx, cy, r + 30, sudut(v)); return `<text x="${x.toFixed(0)}" y="${(y + 4).toFixed(0)}" font-size="11" fill="#7a849e" text-anchor="middle" font-weight="600">${v}</text>`; }).join('');
  let tengah;
  if (skor == null) {
    tengah = `<circle cx="${cx}" cy="${cy - 30}" r="40" fill="#fff0f0" stroke="#e5383b" stroke-width="3" stroke-dasharray="6 5"/>
      <text x="${cx}" y="${cy - 20}" text-anchor="middle" font-size="34" font-weight="800" fill="#e5383b">—</text>
      <text x="${cx}" y="${cy + 36}" text-anchor="middle" font-size="14" font-weight="800" fill="#e5383b" letter-spacing="1.5">TIADA SKOR</text>`;
  } else {
    const a = sudut(Math.min(850, Math.max(300, skor))), [x, y] = pt(cx, cy, r - 30, a), b = band(skor);
    tengah = `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#14213d" stroke-width="6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="11" fill="#14213d"/>
      <text x="${cx}" y="${cy - 42}" text-anchor="middle" font-size="40" font-weight="800" fill="${b.c}">${skor}</text>
      <text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="13" font-weight="800" fill="${b.c}">GRED ${b.g} · ${b.t.toUpperCase()}</text>`;
  }
  return `<svg width="${w}" viewBox="-22 0 344 200">${seg}${tik}${tengah}</svg>`;
}

// ---------- analisis ----------
export function analisis(d) {
  const p = d.pinjaman || [];
  const maxC = Math.max(0, ...p.map(x => Math.max(0, ...(x.conduct || []))));
  const kini = Math.max(0, ...p.map(x => (x.conduct || [0])[0] || 0));
  const lgl = p.filter(x => x.lgl);
  const lebih = p.filter(x => x.had && x.baki > x.had);
  const jamin = p.filter(x => x.kapasiti === 'Guarantor');
  const baki = p.reduce((a, x) => a + (+x.baki || 0), 0);
  let tahap;
  if (lgl.length || ['writeoff', 'bankrap'].includes(d.sebab)) tahap = 'kritikal';
  else if (kini >= 3 || d.sebab === '90+') tahap = 'tinggi';
  else if (maxC >= 1 || (d.skor != null && d.skor < 615) || d.saa) tahap = 'sederhana';
  else tahap = 'baik';
  const semak = [
    { s: 'Ada skor kredit?', ok: d.skor != null || d.sebab === 'tiada', j: d.skor != null ? `${d.skor} (Gred ${band(d.skor).g})` : (SEBAB[d.sebab]?.t || 'Tiada') },
    { s: 'Bebas tindakan mahkamah?', ok: !lgl.length, j: lgl.length ? `${lgl.length} akaun ada tindakan` : 'Tiada' },
    { s: 'Bayar ikut jadual 12 bulan?', ok: maxC === 0, j: maxC === 0 ? 'Semua bulan bersih' : `Tunggakan paling teruk ${maxC} bulan` },
    { s: 'Baki tidak melebihi had?', ok: !lebih.length, j: lebih.length ? `${lebih.length} akaun melebihi had` : 'OK' },
    { s: 'Tiada jadi penjamin?', ok: !jamin.length, j: jamin.length ? `${jamin.length} akaun` : 'Tiada' },
    { s: 'Tiada Special Attention Account?', ok: !d.saa, j: d.saa ? `${d.saa} akaun` : 'Tiada' },
    { s: 'Semakan (enquiry) terkawal?', ok: (d.enquiry || 0) <= 3, j: `${d.enquiry || 0} semakan dalam 12 bulan` },
  ];
  return { p, maxC, kini, lgl, lebih, jamin, baki, tahap, semak };
}

export const TAHAP = {
  kritikal: { t: 'Perlu Tindakan Segera', c: '#e5383b', bg: '#fff0f0' },
  tinggi: { t: 'Risiko Tinggi', c: '#f6852a', bg: '#fff5ec' },
  sederhana: { t: 'Perlu Perhatian', c: '#e0a800', bg: '#fffaea' },
  baik: { t: 'Rekod Sihat', c: '#1b9e5a', bg: '#ecfbf2' },
};

function labelBulan(tarikh, n) {
  const [dd, mm, yy] = String(tarikh).split('/').map(Number);
  const out = [];
  for (let i = 0; i < n; i++) { const m = (mm - 1 - i + 1200) % 12, y = yy - Math.floor((i - (mm - 1) + 11) / 12); out.push(`${BLN[m]} ${String(y).slice(-2)}`); }
  return out;
}


// ---------- binaan dikongsi ----------
export const icTopeng = ic => { const s = String(ic || '').replace(/\D/g, ''); return s.length === 12 ? `${s.slice(0, 6)}-${s.slice(6, 8)}-XXXX` : s; };
const halaman = (judul, P, nama, jum) => (n, isi, kelas = '') => `<section class="page ${kelas}">${isi}<div class="tera"></div><footer><span>${judul} · ${P} ${nama}</span><span>${n} / ${jum}</span></footer></section>`;
const tajuk = (no, t, sub, c) => `<div class="h"><div class="hn" style="background:${c}">${no}</div><div><h2>${t}</h2><p>${sub}</p></div></div>`;
const hero = (apa, P, nama, icMask, meta, namaApps) => `
  <div class="hero">
    <div class="hero-bg"></div>
    <div class="brand">${ik('shield', 20, '#fff')} <span>${esc((namaApps || 'Financial Apps').toUpperCase())}</span></div>
    <h1>Laporan Semakan<br><b>${apa}</b> Anda</h1>
    <p class="untuk">Disediakan khas untuk</p>
    <div class="nama">${P} ${nama}</div>
    <div class="meta"><span>No. IC: ${icMask}</span><span>${meta}</span></div>
  </div>`;
const cta = d => d.waUrl ? `<a class="cta" href="${esc(d.waUrl)}" target="_blank" rel="noopener">
    <div>${ik('phone', 26, '#fff')}</div>
    <div><b>Perlukan bantuan menyusun pelan ini?</b><span>WhatsApp ${esc(d.penulis || 'kami')}${d.whatsapp ? ` di ${esc(d.whatsapp)}` : ''} untuk sesi perbincangan.</span></div>
  </a>` : '';

// ---------- laporan CBM ----------
export function laporanCbm(d) {
  const P = pangkat(d.ic), nama = esc(d.nama), A = analisis(d), T = TAHAP[A.tahap];
  const icMask = esc(icTopeng(d.ic));
  const pg = halaman('Laporan Semakan CBM', P, nama, 4);

  // ===== Muka 1: Kulit =====
  const skorTeks = d.skor != null ? `${d.skor}` : '—';
  const m1 = `
  ${hero('CBM', P, nama, icMask, `Tarikh laporan CBM: ${esc(d.tarikh)}`, d.namaApps)}
  <div class="cover-card">
    <div class="gauge">${meter(d.skor, 330)}<div class="glabel">Skor Kredit MySCoRE</div></div>
    <div class="status" style="--c:${T.c};--bg:${T.bg}">
      <div class="pill">${ik(A.tahap === 'baik' ? 'check' : 'alert', 18, '#fff', 2.6)} ${T.t}</div>
      <p>${d.skor == null ? `Skor ${P} tidak dapat dikira kerana <b>${(SEBAB[d.sebab]?.t || '').toLowerCase()}</b>.` : `Skor ${P} berada dalam kategori <b>${band(d.skor).t}</b>.`}</p>
    </div>
  </div>
  <div class="tiles">
    <div class="tile" style="--c:#4361ee">${ik('meter', 26, '#4361ee')}<b>${skorTeks}</b><span>Skor kredit</span></div>
    <div class="tile" style="--c:#7b2cbf">${ik('list', 26, '#7b2cbf')}<b>${A.p.length}</b><span>Pinjaman aktif</span></div>
    <div class="tile" style="--c:#f6852a">${ik('cal', 26, '#f6852a')}<b>${A.kini} bln</b><span>Tunggakan terkini</span></div>
    <div class="tile" style="--c:#e5383b">${ik('gavel', 26, '#e5383b')}<b>${A.lgl.length ? 'Ada' : 'Tiada'}</b><span>Tindakan mahkamah</span></div>
  </div>
  <div class="isi">
    <h3>Dalam laporan ini</h3>
    <div class="isi-row">
      <div><i style="background:#4361ee">1</i><b>Cara Membaca CBM</b><span>Bahagian penting yang ${P} perlu tahu</span></div>
      <div><i style="background:#7b2cbf">2</i><b>Keputusan ${P}</b><span>Apa yang laporan ${P} tunjukkan</span></div>
      <div><i style="background:#1b9e5a">3</i><b>Pelan Tindakan</b><span>Langkah seterusnya, satu demi satu</span></div>
    </div>
  </div>`;

  // ===== Muka 2: Cara membaca =====
  const skala = [...BAND].reverse().map(b => `<div style="flex:1;background:${b.c}"><b>${b.min === 300 ? '300' : b.min}</b><span>Gred ${b.g}</span><em>${b.t}</em></div>`).join('');
  const m2 = `
  ${tajuk(1, 'Cara Membaca Laporan CBM', `${P} tidak perlu baca semua 5 muka surat. Fokus pada 4 perkara ini sahaja.`, '#4361ee')}
  <div class="anat">
    <div class="ac" style="--c:#4361ee">
      <div class="ah">${ik('meter', 22, '#fff')}<span>A</span></div>
      <h4>Skor MySCoRE <small>Section 1</small></h4>
      <p>Markah kredit dari <b>300 hingga 850</b>. Lebih tinggi, lebih mudah bank luluskan pinjaman. Gred <b>1 terbaik</b>, gred <b>15 paling teruk</b>.</p>
    </div>
    <div class="ac" style="--c:#7b2cbf">
      <div class="ah">${ik('list', 22, '#fff')}<span>B</span></div>
      <h4>Senarai Pinjaman <small>Section 3</small></h4>
      <p>Satu baris untuk setiap pinjaman. Lihat <b>baki hutang</b>, <b>had asal</b>, dan peranan ${P}: peminjam sendiri atau <b>penjamin</b>.</p>
    </div>
    <div class="ac" style="--c:#f6852a">
      <div class="ah">${ik('cal', 22, '#fff')}<span>C</span></div>
      <h4>Rekod Bayaran 12 Bulan <small>Conduct</small></h4>
      <p>12 kotak kecil. Nombor dalam kotak ialah <b>berapa bulan tertunggak</b>. Kotak paling kiri ialah bulan terkini.</p>
    </div>
    <div class="ac" style="--c:#e5383b">
      <div class="ah">${ik('gavel', 22, '#fff')}<span>D</span></div>
      <h4>Status Undang-undang <small>LGL STS</small></h4>
      <p>Lajur hujung kanan. Kalau <b>kosong</b>, bagus. Kalau ada tulisan, pemberi pinjam sudah bawa kes ke <b>mahkamah</b>.</p>
    </div>
  </div>

  <div class="box">
    <h3><span class="dot" style="background:#4361ee">A</span> Skala skor kredit</h3>
    <div class="skala">${skala}</div>
    <div class="skala-ax"><span>← Risiko tinggi</span><span>Risiko rendah →</span></div>
    <div class="nota">${ik('alert', 18, '#e5383b')}<p><b>Skor kosong ( — ) bukan tanda baik.</b> Ia muncul kerana salah satu sebab ini:</p></div>
    <div class="sebab">
      ${Object.entries(SEBAB).map(([k, v]) => `<div class="${k === 'tiada' ? 'neu' : 'bad'}"><b>${v.t}</b><span>${k === 'tiada' ? 'Neutral' : 'Bendera merah'}</span></div>`).join('')}
    </div>
  </div>

  <div class="box">
    <h3><span class="dot" style="background:#f6852a">C</span> Cara baca kotak Conduct</h3>
    <div class="cond-demo">
      <div class="cd-arrow">Bulan terkini ${ik('up', 16, '#7a849e')}</div>
      <div class="cd-row">${[0, 0, 1, 2, 3, 4].map(n => `<div style="background:${warnaConduct(n)}">${n}</div>`).join('')}</div>
    </div>
    <div class="legend">
      <div><i style="background:#2fbf71">0</i><span><b>Bayar ikut jadual</b><br>Tiada tunggakan</span></div>
      <div><i style="background:#f9c22e">1</i><span><b>Lewat 1 bulan</b><br>Masih boleh dikejar</span></div>
      <div><i style="background:#f6852a">2</i><span><b>Lewat 2 bulan</b><br>Amaran</span></div>
      <div><i style="background:#e5383b">3+</i><span><b>Gagal bayar</b><br>Bank anggap serius</span></div>
    </div>
    <p class="tip">${ik('search', 16, '#4361ee')}<span><b>Petua:</b> kalau nombor <b>naik setiap bulan</b> (contoh 1, 2, 3, 4), maksudnya tiada bayaran langsung dibuat dalam tempoh itu.</span></p>
  </div>

  <div class="mini">
    <div>${ik('search', 20, '#4361ee')}<b>Enquiry</b><span>Siapa yang semak rekod ${P}. Terlalu banyak dalam masa singkat nampak seperti terdesak cari pinjaman.</span></div>
    <div>${ik('flag', 20, '#7b2cbf')}<b>Special Attention</b><span>Akaun dalam pemantauan khas bank. Sebaik-baiknya kosong.</span></div>
    <div>${ik('doc', 20, '#1b9e5a')}<b>Credit Application</b><span>Permohonan pinjaman 12 bulan lepas: lulus, ditolak atau dalam proses.</span></div>
  </div>`;

  // ===== Muka 3: Keputusan =====
  const kad = A.p.map((x, i) => {
    const lab = labelBulan(d.tarikh, (x.conduct || []).length);
    const maxV = Math.max(x.had || 0, x.baki || 0) || 1;
    const lebih = x.had && x.baki > x.had;
    return `<div class="loan">
      <div class="lh">
        <div class="lt"><span class="no">${i + 1}</span><div><b>${FAS[x.fasiliti] || esc(x.fasiliti)}</b><small>${esc(x.fasiliti)} · dibuka ${esc(x.mula)} · ${x.cagaran === 'Clean' ? 'tanpa cagaran' : esc(x.cagaran)}</small></div></div>
        <div class="tags"><span>${KAP[x.kapasiti] || esc(x.kapasiti)}</span><span>${PEMBERI[x.pemberi] || esc(x.pemberi)}</span></div>
      </div>
      <div class="bars">
        <div class="bar"><label>Had asal</label><div class="trk"><div style="width:${(x.had / maxV * 100).toFixed(1)}%;background:#4361ee"></div></div><b>${rm(x.had)}</b></div>
        <div class="bar"><label>Baki sekarang</label><div class="trk"><div style="width:${(x.baki / maxV * 100).toFixed(1)}%;background:${lebih ? '#e5383b' : '#2fbf71'}"></div></div><b style="color:${lebih ? '#e5383b' : '#14213d'}">${rm(x.baki)}</b></div>
        ${lebih ? `<p class="warn">${ik('up', 16, '#e5383b')}<span>Hutang sudah <b>${rm(x.baki - x.had)} lebih tinggi</b> daripada jumlah asal. Faedah dan caj lewat terus bertambah.</span></p>` : ''}
      </div>
      <div class="cond">
        <label>Rekod bayaran 12 bulan <small>(kiri = terkini)</small></label>
        <div class="cgrid">${(x.conduct || []).map((n, j) => `<div><i style="background:${warnaConduct(n)}">${n ?? '–'}</i><span>${lab[j]}</span></div>`).join('')}</div>
      </div>
      ${x.lgl ? `<div class="legal">${ik('gavel', 22, '#fff')}<div><b>Tindakan mahkamah: ${esc(x.lgl)}</b><span>Pemberi pinjam sudah mendapat <b>penghakiman</b> mahkamah terhadap hutang ini${x.lglTarikh ? ` (dikemas kini ${esc(x.lglTarikh)})` : ''}.</span></div></div>` : ''}
    </div>`;
  }).join('');

  const turun = A.p.find(x => (x.conduct || []).length > 2 && x.conduct.every((n, i, a) => i === 0 || a[i - 1] >= n) && x.conduct[0] >= 3);
  const huraian = [];
  if (d.skor == null) huraian.push(`Skor ${P} tertulis <b>“—”</b>. Sebabnya: <b>${SEBAB[d.sebab]?.t || '-'}</b>. ${SEBAB[d.sebab]?.d || ''}`);
  else huraian.push(`Skor ${P} ialah <b>${d.skor}</b>, gred <b>${band(d.skor).g}</b> (${band(d.skor).t}).`);
  if (turun) huraian.push(`Kotak conduct menunjukkan ${turun.conduct.slice(0, 3).join(', ')} … ${turun.conduct.at(-1)}. Nombor yang naik setiap bulan bermaksud <b>tiada bayaran dibuat selama lebih kurang ${turun.conduct[0]} bulan</b>.`);
  if (A.lebih.length) huraian.push(`Baki hutang sudah <b>melebihi had asal</b>. Ini tanda caj lewat dan faedah sedang bertambah.`);
  if (A.lgl.length) huraian.push(`Status <b>${esc(A.lgl[0].lgl)}</b> bermaksud kes ini sudah dibicarakan dan mahkamah memutuskan ${P} perlu membayar.`);
  if (!d.enquiry) huraian.push(`Tiada bank atau institusi lain menyemak rekod ${P} dalam 12 bulan lepas.`);

  const m3 = `
  ${tajuk(2, `Keputusan ${P}`, 'Apa yang laporan CBM ini tunjukkan, dalam bahasa mudah.', '#7b2cbf')}
  <div class="sum" style="--c:${T.c};--bg:${T.bg}">
    <div class="sum-g">${meter(d.skor, 170)}</div>
    <ul>${huraian.map(h => `<li>${h}</li>`).join('')}</ul>
  </div>
  ${kad}
  <div class="box">
    <h3>Semakan pantas 7 perkara</h3>
    <div class="chk">${A.semak.map(s => `<div class="${s.ok ? 'good' : 'bad'}"><i>${ik(s.ok ? 'check' : 'x', 14, '#fff', 3)}</i><b>${s.s}</b><span>${s.j}</span></div>`).join('')}</div>
  </div>`;

  // ===== Muka 4: Kesimpulan =====
  const kritikal = A.tahap === 'kritikal';
  const langkah = kritikal ? [
    { i: 'doc', c: '#4361ee', t: 'Dapatkan penyata baki terkini', d: `Hubungi pemberi pinjam (atau peguam mereka). Minta penyata baki penuh, termasuk faedah dan kos guaman, serta salinan penghakiman.` },
    { i: 'hand', c: '#7b2cbf', t: 'Berunding penyelesaian', d: `Tawarkan sama ada bayaran penuh dengan diskaun, atau pelan ansuran yang ${P} mampu. Pastikan persetujuan dibuat <b>secara bertulis</b>.` },
    { i: 'shield', c: '#1b9e5a', t: 'Semak kelayakan bantuan AKPK', d: `Khidmat nasihat dan pengurusan hutang AKPK adalah percuma. Mereka boleh bantu susun semula hutang ${P}.` },
    { i: 'check', c: '#f6852a', t: 'Minta surat penyelesaian', d: `Selepas selesai, minta surat pengesahan dan pastikan rekod dalam CCRIS dikemas kini. Simpan semua resit.` },
    { i: 'up', c: '#e5383b', t: 'Bina semula rekod', d: `Bayar semua komitmen lain tepat pada masa. Skor akan pulih sedikit demi sedikit apabila 12 bulan rekod baru menjadi bersih.` },
  ] : A.tahap === 'baik' ? [
    { i: 'check', c: '#1b9e5a', t: 'Kekalkan bayaran tepat masa', d: 'Rekod 12 bulan yang bersih ialah faktor terbesar skor kredit.' },
    { i: 'search', c: '#4361ee', t: 'Hadkan permohonan baru', d: 'Mohon pinjaman hanya bila perlu. Terlalu banyak semakan akan menurunkan markah.' },
    { i: 'meter', c: '#7b2cbf', t: 'Semak CBM setiap tahun', d: 'Pastikan tiada rekod yang salah atas nama anda.' },
  ] : [
    { i: 'cal', c: '#f6852a', t: 'Langsaikan tunggakan dahulu', d: 'Bayar bulan yang tertunggak supaya kotak conduct kembali kepada 0.' },
    { i: 'hand', c: '#7b2cbf', t: 'Berunding jika tidak mampu', d: 'Minta penstrukturan semula daripada pemberi pinjam sebelum kes dibawa ke mahkamah.' },
    { i: 'shield', c: '#1b9e5a', t: 'Dapatkan nasihat AKPK', d: 'Khidmat nasihat hutang AKPK adalah percuma.' },
  ];
  const elak = kritikal ? [
    'Mohon pinjaman baru sekarang. Hampir pasti ditolak dan menambah rekod enquiry.',
    'Abaikan surat daripada mahkamah atau peguam. Tindakan seterusnya boleh melibatkan perintah garnisi atau penyitaan.',
    'Ambil pinjaman daripada pemberi pinjam wang tidak berlesen untuk tutup hutang ini.',
  ] : ['Lewat bayar walaupun sebulan.', 'Jadi penjamin tanpa faham risikonya.', 'Mohon banyak pinjaman serentak.'];

  const kesimpulan = kritikal
    ? `Rekod kredit ${P} berada pada tahap <b>kritikal</b>. Dengan penghakiman mahkamah dan tunggakan berterusan, peluang untuk mendapat pinjaman baru sangat tipis buat masa ini. Berita baiknya, keadaan ini <b>boleh dipulihkan</b> jika ${P} mula berunding dan menyelesaikan hutang ini sekarang.`
    : A.tahap === 'baik' ? `Rekod kredit ${P} <b>sihat</b>. Teruskan disiplin bayaran yang sama.`
    : `Rekod kredit ${P} <b>perlu perhatian</b>. Selesaikan tunggakan secepat mungkin sebelum ia menjadi lebih serius.`;

  const m4 = `
  ${tajuk(3, 'Kesimpulan & Pelan Tindakan', `Apa yang ${P} perlu buat, mengikut turutan.`, '#1b9e5a')}
  <div class="verdict" style="--c:${T.c};--bg:${T.bg}">
    <div class="vb">${ik(kritikal ? 'alert' : 'shield', 34, '#fff')}</div>
    <div><span class="vt">${T.t}</span><p>${kesimpulan}</p></div>
  </div>
  <div class="steps">${langkah.map((s, i) => `<div class="st"><div class="sn" style="background:${s.c}">${ik(s.i, 22, '#fff')}<em>${i + 1}</em></div><div><b>${s.t}</b><p>${s.d}</p></div></div>`).join('')}</div>
  <div class="two">
    <div class="box avoid"><h3>${ik('stop', 20, '#e5383b')} Elakkan</h3><ul>${elak.map(e => `<li>${e}</li>`).join('')}</ul></div>
    <div class="box kp">
      <h3>${ik('book', 20, '#1b9e5a')} Untuk penjawat awam</h3>
      <p>Hutang yang tertunggak lama dan sampai ke mahkamah boleh dilihat sebagai <b>keterhutangan serius</b> dan boleh membawa kepada tindakan tatatertib. Menyelesaikannya lebih awal melindungi kerjaya ${P}.</p>
    </div>
  </div>
  ${cta(d)}
  <p class="disc">Laporan ini ialah ringkasan berdasarkan laporan CBM ${P} bertarikh ${esc(d.tarikh)} dan bertujuan sebagai panduan sahaja. Ia bukan nasihat undang-undang.</p>`;

  return pg(1, m1, 'cover') + pg(2, m2) + pg(3, m3) + pg(4, m4);
}

export const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
:host{display:block}.zoom{font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,'DejaVu Sans',sans-serif;color:#14213d;user-select:none;-webkit-user-select:none}
.page{width:210mm;min-height:297mm;margin:0 auto 14px;box-shadow:0 2px 12px rgba(0,0,0,.35);position:relative;overflow:hidden;background:#f7f8fc;padding:13mm 14mm 17mm;page-break-after:always;display:flex;flex-direction:column;gap:4mm}
.tera{position:absolute;inset:0;pointer-events:none;z-index:5}
footer{position:absolute;left:14mm;right:14mm;bottom:7mm;display:flex;justify-content:space-between;font-size:8.5pt;color:#9aa3ba;border-top:1px solid #e1e5f0;padding-top:2.5mm}
b{font-weight:700}
small{font-weight:500;color:#7a849e}
/* kulit */
.cover{padding:0 0 16mm;gap:0}
.hero{position:relative;color:#fff;padding:14mm 14mm 34mm;overflow:hidden}
.hero-bg{position:absolute;inset:0;background:linear-gradient(135deg,#14213d 0%,#3a0ca3 55%,#7209b7 100%)}
.hero-bg:before,.hero-bg:after{content:'';position:absolute;border-radius:50%}
.hero-bg:before{width:120mm;height:120mm;right:-35mm;top:-50mm;background:radial-gradient(circle,#f72585aa,transparent 65%)}
.hero-bg:after{width:90mm;height:90mm;left:-30mm;bottom:-45mm;background:radial-gradient(circle,#4cc9f099,transparent 65%)}
.hero>*:not(.hero-bg){position:relative}
.brand{display:flex;align-items:center;gap:2mm;font-size:9pt;font-weight:800;letter-spacing:2px;opacity:.9}
.hero h1{font-size:32pt;line-height:1.08;font-weight:500;margin-top:12mm}
.hero h1 b{font-weight:900;background:linear-gradient(90deg,#ffd166,#f72585);-webkit-background-clip:text;color:transparent}
.untuk{margin-top:7mm;font-size:10pt;opacity:.75}
.nama{font-size:19pt;font-weight:800;margin-top:1mm}
.meta{display:flex;gap:6mm;margin-top:3mm;font-size:9pt;opacity:.8}
.cover-card{margin:-24mm 14mm 0;background:#fff;border-radius:6mm;box-shadow:0 6mm 14mm #14213d22;display:flex;align-items:center;gap:6mm;padding:6mm 8mm;position:relative}
.gauge{text-align:center}
.glabel{font-size:9pt;font-weight:700;color:#7a849e;margin-top:-1mm;letter-spacing:.5px}
.status{flex:1}
.pill{display:inline-flex;align-items:center;gap:2mm;background:var(--c);color:#fff;font-weight:800;font-size:11pt;padding:2.5mm 5mm;border-radius:20mm}
.status p{margin-top:4mm;font-size:10.5pt;line-height:1.5;color:#3b4766}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin:7mm 14mm 0}
.tile{background:#fff;border-radius:4mm;padding:5mm 4mm;display:flex;flex-direction:column;gap:1.5mm;border-bottom:1.5mm solid var(--c)}
.tile b{font-size:17pt;font-weight:800}
.tile span{font-size:8.5pt;color:#7a849e;font-weight:600}
.isi{margin:7mm 14mm 0;background:#fff;border-radius:5mm;padding:6mm}
.isi h3{font-size:11pt;margin-bottom:4mm}
.isi-row{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}
.isi-row div{display:flex;flex-direction:column;gap:1mm;font-size:10pt}
.isi-row i{font-style:normal;width:9mm;height:9mm;border-radius:50%;color:#fff;font-weight:800;display:grid;place-items:center;margin-bottom:1.5mm}
.isi-row span{font-size:8.5pt;color:#7a849e}
/* tajuk */
.h{display:flex;align-items:center;gap:4mm}
.hn{width:13mm;height:13mm;border-radius:4mm;color:#fff;font-size:18pt;font-weight:900;display:grid;place-items:center;flex:none}
.h h2{font-size:19pt;font-weight:900;letter-spacing:-.3px}
.h p{font-size:10pt;color:#7a849e;margin-top:.5mm}
.box{background:#fff;border-radius:5mm;padding:4mm 6mm}
.box h3{font-size:11.5pt;font-weight:800;display:flex;align-items:center;gap:2.5mm;margin-bottom:3.5mm}
.dot{width:7mm;height:7mm;border-radius:50%;color:#fff;font-size:9pt;display:grid;place-items:center}
/* anatomi */
.anat{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.ac{background:#fff;border-radius:5mm;padding:4mm 5mm;border-top:1.6mm solid var(--c);position:relative}
.ah{position:absolute;right:5mm;top:5mm;display:flex;align-items:center;gap:1.5mm;background:var(--c);border-radius:3mm;padding:1.5mm 2.5mm;color:#fff;font-weight:900;font-size:11pt}
.ac h4{font-size:11.5pt;font-weight:800;display:flex;flex-direction:column;padding-right:20mm}
.ac h4 small{font-size:8pt;text-transform:uppercase;letter-spacing:1px;color:var(--c);font-weight:800;margin-top:.5mm}
.ac p{font-size:9.3pt;line-height:1.5;color:#3b4766;margin-top:2.5mm}
.skala{display:flex;border-radius:3mm;overflow:hidden;color:#fff}
.skala div{padding:2.5mm 1.5mm;display:flex;flex-direction:column;gap:.3mm;min-width:0}
.skala b{font-size:10pt}.skala span{font-size:7.5pt;opacity:.95}.skala em{font-style:normal;font-size:7.5pt;font-weight:700;white-space:nowrap}
.skala-ax{display:flex;justify-content:space-between;font-size:8pt;color:#7a849e;margin-top:1.5mm;font-weight:600}
.nota{display:flex;align-items:center;gap:2mm;margin-top:4mm;font-size:9.5pt}
.sebab{display:grid;grid-template-columns:repeat(4,1fr);gap:2.5mm;margin-top:2.5mm}
.sebab div{border-radius:3mm;padding:2.5mm 3mm;display:flex;flex-direction:column;gap:.5mm;font-size:8.8pt}
.sebab span{font-size:7.5pt;font-weight:800;text-transform:uppercase;letter-spacing:.5px}
.sebab .bad{background:#fff0f0;color:#9d1c1f}.sebab .neu{background:#eef1f8;color:#3b4766}
.cond-demo{display:flex;align-items:center;gap:4mm}
.cd-arrow{font-size:8.5pt;font-weight:700;color:#7a849e;display:flex;align-items:center;gap:1mm;transform:none}
.cd-row{display:flex;gap:1.5mm}
.cd-row div{width:10mm;height:10mm;border-radius:2mm;color:#fff;font-weight:800;display:grid;place-items:center;font-size:11pt}
.legend{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin-top:4mm}
.legend div{display:flex;gap:2mm;align-items:flex-start;font-size:8.5pt;line-height:1.35;color:#3b4766}
.legend i{font-style:normal;flex:none;width:8mm;height:8mm;border-radius:2mm;color:#fff;font-weight:800;display:grid;place-items:center;font-size:9pt}
.tip{margin-top:4mm;background:#eef2ff;border-radius:3mm;padding:3mm 4mm;font-size:9.3pt;display:flex;gap:2mm;align-items:center;color:#2b3a67}
.mini{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}
.mini div{background:#fff;border-radius:4mm;padding:3mm 4mm;display:flex;flex-direction:column;gap:1.2mm}
.mini b{font-size:10pt}.mini span{font-size:8.5pt;line-height:1.45;color:#5b6684}
/* keputusan */
.sum{background:var(--bg);border:1px solid color-mix(in srgb,var(--c) 30%,transparent);border-radius:5mm;padding:4mm 6mm;display:flex;gap:5mm;align-items:center}
.sum-g{flex:none}
.sum ul{list-style:none;display:flex;flex-direction:column;gap:2mm}
.sum li{font-size:9.6pt;line-height:1.5;padding-left:5mm;position:relative;color:#2b3654}
.sum li:before{content:'';position:absolute;left:0;top:2mm;width:2mm;height:2mm;border-radius:50%;background:var(--c)}
.loan{background:#fff;border-radius:5mm;padding:5mm 6mm;display:flex;flex-direction:column;gap:4mm}
.lh{display:flex;justify-content:space-between;align-items:flex-start;gap:4mm}
.lt{display:flex;gap:3mm;align-items:center}
.lt b{font-size:12pt;display:block}.lt small{font-size:8.5pt}
.no{width:9mm;height:9mm;border-radius:3mm;background:#7b2cbf;color:#fff;font-weight:900;display:grid;place-items:center}
.tags{display:flex;gap:2mm;flex-wrap:wrap;justify-content:flex-end}
.tags span{background:#f1ecff;color:#5a189a;border-radius:10mm;padding:1.2mm 3mm;font-size:8pt;font-weight:700}
.bar{display:grid;grid-template-columns:28mm 1fr 24mm;align-items:center;gap:3mm;margin-bottom:2mm}
.bar label{font-size:9pt;color:#5b6684;font-weight:600}
.trk{height:5mm;background:#eef1f8;border-radius:3mm;overflow:hidden}.trk div{height:100%;border-radius:3mm}
.bar b{text-align:right;font-size:10.5pt}
.warn{display:flex;gap:2mm;align-items:center;background:#fff0f0;color:#9d1c1f;border-radius:3mm;padding:2.5mm 3.5mm;font-size:9pt}
.cond label{font-size:9pt;font-weight:700;color:#3b4766}
.cgrid{display:grid;grid-template-columns:repeat(12,1fr);gap:1.5mm;margin-top:2mm}
.cgrid div{display:flex;flex-direction:column;align-items:center;gap:1mm}
.cgrid i{font-style:normal;width:100%;aspect-ratio:1;border-radius:2mm;color:#fff;font-weight:800;display:grid;place-items:center;font-size:10.5pt}
.cgrid span{font-size:6.8pt;color:#7a849e;font-weight:600;white-space:nowrap}
.legal{display:flex;gap:3.5mm;align-items:center;background:linear-gradient(90deg,#e5383b,#b5179e);color:#fff;border-radius:4mm;padding:3.5mm 4.5mm}
.legal>div>b{display:block;font-size:10.5pt}.legal>div>span{display:block;font-size:9pt;opacity:.95}
.chk{display:grid;grid-template-columns:1fr 1fr;gap:2.2mm 5mm}
.chk div{display:grid;grid-template-columns:6mm 1fr;column-gap:2.5mm;align-items:center}
.chk i{grid-row:span 2;width:6mm;height:6mm;border-radius:50%;display:grid;place-items:center}
.chk .good i{background:#2fbf71}.chk .bad i{background:#e5383b}
.chk b{font-size:9pt;line-height:1.3}.chk span{font-size:8pt;color:#7a849e}
.chk .bad span{color:#c1272d;font-weight:600}
/* kesimpulan */
.verdict{display:flex;gap:5mm;align-items:center;background:var(--bg);border-radius:5mm;padding:5mm 6mm;border-left:2mm solid var(--c)}
.vb{flex:none;width:17mm;height:17mm;border-radius:5mm;background:var(--c);display:grid;place-items:center}
.vt{display:inline-block;font-size:8.5pt;font-weight:900;letter-spacing:1px;text-transform:uppercase;color:var(--c)}
.verdict p{font-size:10.3pt;line-height:1.55;margin-top:1mm;color:#2b3654}
.steps{background:#fff;border-radius:5mm;padding:5mm 6mm;display:flex;flex-direction:column;gap:0;position:relative}
.st{display:flex;gap:4mm;position:relative;padding-bottom:4mm}
.st:last-child{padding-bottom:0}
.st:not(:last-child):before{content:'';position:absolute;left:6mm;top:12mm;bottom:0;border-left:.6mm dashed #cfd5e6}
.sn{flex:none;width:12mm;height:12mm;border-radius:50%;display:grid;place-items:center;position:relative}
.sn em{position:absolute;right:-1.2mm;top:-1.2mm;width:5mm;height:5mm;border-radius:50%;background:#14213d;color:#fff;font-size:7pt;font-style:normal;font-weight:800;display:grid;place-items:center;border:.5mm solid #fff}
.st>div>b{font-size:10.8pt}.st p{font-size:9.2pt;line-height:1.5;color:#4a5575;margin-top:.5mm}
.two{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.avoid{border-top:1.5mm solid #e5383b}.kp{border-top:1.5mm solid #1b9e5a}
.avoid ul{padding-left:4.5mm;display:flex;flex-direction:column;gap:1.8mm}
.avoid li{font-size:9pt;line-height:1.45;color:#4a5575}
.kp p{font-size:9.2pt;line-height:1.55;color:#4a5575}
.cta{text-decoration:none;display:flex;gap:4mm;align-items:center;background:linear-gradient(135deg,#14213d,#3a0ca3 60%,#7209b7);color:#fff;border-radius:5mm;padding:5mm 6mm}
.cta>div:first-child{width:13mm;height:13mm;border-radius:50%;background:#25d366;display:grid;place-items:center;flex:none}
.cta b{display:block;font-size:11pt}.cta span{font-size:9pt;opacity:.85}
.disc{font-size:7.8pt;color:#9aa3ba;text-align:center;line-height:1.4}
`;

// =====================================================================
//  LAPORAN SPEKAR
// =====================================================================
export const WARNA_JENIS = { 'Pinjaman': '#7b2cbf', 'Yuran': '#4361ee', 'Simpanan': '#1b9e5a', 'Khairat / Takaful': '#f6852a', 'Lain-lain': '#7a849e' };
const DESK_JENIS = {
  'Pinjaman': 'Hutang yang dibayar balik setiap bulan hingga tarikh akhir.',
  'Yuran': 'Yuran keahlian kesatuan, koperasi atau persatuan.',
  'Simpanan': 'Wang anda sendiri yang disimpan, contohnya modal syer koperasi.',
  'Khairat / Takaful': 'Perlindungan kematian, hospital atau takaful.',
  'Lain-lain': 'Potongan lain melalui ANGKASA.',
};
const jenisOf = r => WARNA_JENIS[r.jenis] ? r.jenis : 'Lain-lain';
const idxBulan = t => { const m = String(t || '').match(/^(\d{1,2})\/(\d{4})$/); return m ? Number(m[2]) * 12 + Number(m[1]) - 1 : null; };
const fmtIdx = i => `${String(i % 12 + 1).padStart(2, '0')}/${Math.floor(i / 12)}`;
const blnTeks = i => `${BLN[i % 12]} ${Math.floor(i / 12)}`;

function donut(seg, w, tengah) {
  const tot = seg.reduce((a, x) => a + x.v, 0) || 1, r = 70, c = 2 * Math.PI * r;
  let off = 0;
  const arcs = seg.filter(x => x.v > 0).map(x => { const l = x.v / tot * c; const el = `<circle r="${r}" cx="100" cy="100" fill="none" stroke="${x.c}" stroke-width="30" stroke-dasharray="${(l - 2).toFixed(1)} ${(c - l + 2).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 100 100)"/>`; off += l; return el; }).join('');
  return `<svg width="${w}" viewBox="0 0 200 200"><circle r="${r}" cx="100" cy="100" fill="none" stroke="#eef1f8" stroke-width="30"/>${arcs}${tengah}</svg>`;
}

export function analisisSpekar(s, d) {
  const n = d.kini, lahir = s.lahir, pencenIdx = lahir ? (lahir + 60) * 12 : null;
  const aktif = s.aktif, pinjaman = s.pinjaman, tamat = s.rows.filter(r => !r.aktif);
  const ikutJenis = Object.keys(WARNA_JENIS).map(j => ({ j, c: WARNA_JENIS[j], v: aktif.filter(r => jenisOf(r) === j).reduce((a, r) => a + Number(r.jumlah || 0), 0) }));
  const overlap = [...new Set(pinjaman.filter(r => tamat.some(x => x.nama === r.nama && x.jenis === 'Pinjaman')).map(r => r.nama))];
  const lepasPencen = pinjaman.filter(r => r.umurTamat && r.umurTamat >= 60);
  const bukanPinjam = aktif.filter(r => r.jenis !== 'Pinjaman');
  const M = d.manfaat || {};
  const perlindungan = [...new Set(bukanPinjam.filter(r => r.jenis === 'Khairat / Takaful' || (M[String(r.kod).toUpperCase()]?.khairat)).map(r => String(r.kod).toUpperCase()))];
  const setahunBukanPinjam = bukanPinjam.reduce((a, r) => a + Number(r.jumlah || 0), 0) * 12;
  const lega = pinjaman.filter(r => r.baki).sort((a, b) => idxBulan(a.akhir) - idxBulan(b.akhir));
  const pGaji = d.gaji ? s.jumlah / d.gaji * 100 : null;
  let tahap = 'baik';
  if (pGaji != null && pGaji >= 40) tahap = 'tinggi';
  else if ((pGaji != null && pGaji >= 25) || pinjaman.length >= 3 || lepasPencen.length || overlap.length) tahap = 'sederhana';
  return { n, pencenIdx, aktif, pinjaman, tamat, ikutJenis, overlap, lepasPencen, bukanPinjam, perlindungan, setahunBukanPinjam, lega, pGaji, tahap };
}
const TAHAP_SP = {
  tinggi: { t: 'Potongan Tinggi', c: '#e5383b', bg: '#fff0f0' },
  sederhana: { t: 'Perlu Perhatian', c: '#e0a800', bg: '#fffaea' },
  baik: { t: 'Terkawal', c: '#1b9e5a', bg: '#ecfbf2' },
};

export function laporanSpekar(s, d) {
  const P = pangkat(d.ic), nama = esc(d.nama), A = analisisSpekar(s, d), T = TAHAP_SP[A.tahap];
  const pg = halaman('Laporan Semakan SPEKAR', P, nama, 5);
  const M = d.manfaat || {};
  const pc = v => (Math.round(v * 10) / 10).toFixed(1) + '%';

  // ===== 1: kulit =====
  const tengah = `<text x="100" y="${A.pGaji != null ? 94 : 100}" text-anchor="middle" font-size="22" font-weight="800" fill="#14213d">${rm(s.jumlah)}</text>
    <text x="100" y="${A.pGaji != null ? 113 : 120}" text-anchor="middle" font-size="10" font-weight="600" fill="#7a849e">sebulan</text>
    ${A.pGaji != null ? `<text x="100" y="134" text-anchor="middle" font-size="13" font-weight="800" fill="${T.c}">${pc(A.pGaji)} gaji</text>` : ''}`;
  const m1 = `
  ${hero('SPEKAR', P, nama, esc(icTopeng(d.ic)), `Tarikh semakan: ${esc(d.tarikh)}`, d.namaApps)}
  <div class="cover-card">
    <div class="gauge">${donut(A.ikutJenis, 230, tengah)}<div class="glabel">Potongan ANGKASA aktif</div></div>
    <div class="status" style="--c:${T.c};--bg:${T.bg}">
      <div class="pill">${ik(A.tahap === 'baik' ? 'check' : 'alert', 18, '#fff', 2.6)} ${T.t}</div>
      <p>${A.pGaji != null ? `Potongan ANGKASA ${P} ialah <b>${pc(A.pGaji)}</b> daripada jumlah pendapatan.` : `Jumlah potongan ANGKASA ${P} ialah <b>${rm(s.jumlah)}</b> sebulan.`}</p>
      <div class="leg">${A.ikutJenis.filter(x => x.v).map(x => `<span><i style="background:${x.c}"></i>${x.j} <b>${rm(x.v)}</b></span>`).join('')}</div>
    </div>
  </div>
  <div class="tiles">
    <div class="tile" style="--c:#4361ee">${ik('list', 26, '#4361ee')}<b>${A.aktif.length}</b><span>Potongan aktif</span></div>
    <div class="tile" style="--c:#7b2cbf">${ik('doc', 26, '#7b2cbf')}<b>${A.pinjaman.length}</b><span>Pinjaman aktif</span></div>
    <div class="tile" style="--c:#e5383b">${ik('up', 26, '#e5383b')}<b class="sm">${rm(s.anggaran)}</b><span>Anggaran baki pinjaman</span></div>
    <div class="tile" style="--c:#f6852a">${ik('shield', 26, '#f6852a')}<b class="sm">${rm(A.setahunBukanPinjam)}</b><span>Yuran & khairat setahun</span></div>
  </div>
  <div class="isi">
    <h3>Dalam laporan ini</h3>
    <div class="isi-row q">
      <div><i style="background:#4361ee">1</i><b>Cara Membaca SPEKAR</b><span>Maksud kod, tarikh & 9999</span></div>
      <div><i style="background:#7b2cbf">2</i><b>Keputusan ${P}</b><span>Setiap potongan & bila tamat</span></div>
      <div><i style="background:#f6852a">3</i><b>Manfaat ${P}</b><span>Apa yang ${P} dapat daripada yuran</span></div>
      <div><i style="background:#1b9e5a">4</i><b>Pelan Tindakan</b><span>Langkah seterusnya</span></div>
    </div>
  </div>`;

  // ===== 2: cara baca =====
  const m2 = `
  ${tajuk(1, 'Cara Membaca SPEKAR', `SPEKAR ialah penyata potongan gaji ${P} melalui ANGKASA. Setiap baris = satu potongan.`, '#4361ee')}
  <div class="contoh">
    <div class="ch"><span>Kod</span><span>Organisasi</span><span>Jumlah</span><span>Mula</span><span>Akhir</span></div>
    <div class="cr"><span class="k">D0222</span><span>KOPERASI WAWASAN …</span><span>350.00</span><span>01/2022</span><span>12/2031</span></div>
    <div class="cr"><span class="k">BL588</span><span>KESATUAN GURU-GURU …</span><span>16.00</span><span>03/2010</span><span class="k">9999</span></div>
    <div class="cl"><span style="left:2%">A</span><span style="left:46%">B</span><span style="left:66%">C</span><span style="left:88%">D</span></div>
  </div>
  <div class="anat">
    <div class="ac" style="--c:#4361ee"><div class="ah">${ik('search', 22, '#fff')}<span>A</span></div><h4>Kod Organisasi <small>Kod 5 aksara</small></h4>
      <p>Setiap koperasi, kesatuan atau syarikat ada kod sendiri. Apps ini terus tukar kod kepada <b>nama penuh organisasi</b>.</p></div>
    <div class="ac" style="--c:#7b2cbf"><div class="ah">${ik('list', 22, '#fff')}<span>B</span></div><h4>Jumlah <small>Potongan sebulan</small></h4>
      <p>Amaun yang dipotong <b>terus daripada gaji</b> setiap bulan sebelum gaji masuk ke akaun ${P}.</p></div>
    <div class="ac" style="--c:#f6852a"><div class="ah">${ik('cal', 22, '#fff')}<span>C</span></div><h4>Tarikh Mula & Akhir <small>Format bulan/tahun</small></h4>
      <p>Bila potongan bermula dan bila ia <b>berhenti</b>. Jika tarikh akhir sudah lepas, potongan itu sudah tamat.</p></div>
    <div class="ac" style="--c:#e5383b"><div class="ah">${ik('flag', 22, '#fff')}<span>D</span></div><h4>9999 <small>Sampai pencen</small></h4>
      <p>Tiada tarikh tamat. Potongan berjalan <b>sehingga ${P} bersara</b> atau berhenti menjadi ahli.</p></div>
  </div>
  <div class="box">
    <h3>5 jenis potongan dalam SPEKAR</h3>
    <div class="jenis">${Object.entries(WARNA_JENIS).map(([j, c]) => `<div style="--c:${c}"><i></i><b>${j}</b><span>${DESK_JENIS[j]}</span></div>`).join('')}</div>
  </div>
  <div class="mini">
    <div>${ik('alert', 20, '#e5383b')}<b>Overlap</b><span>Pinjaman baru dibuat dengan organisasi yang sama sebelum atau sejurus pinjaman lama tamat. Hutang bergolek dan tempohnya makin panjang.</span></div>
    <div>${ik('cal', 20, '#f6852a')}<b>Tamat selepas pencen</b><span>Pinjaman yang tamat selepas umur 60. Ansuran perlu dibayar dengan pencen yang lebih kecil.</span></div>
    <div>${ik('search', 20, '#4361ee')}<b>Bukan semua hutang</b><span>SPEKAR tidak tunjuk pinjaman bank, kereta dan kad kredit. Semak juga slip gaji & CBM.</span></div>
  </div>`;

  // ===== 3: keputusan =====
  const huraian = [`${P} ada <b>${A.aktif.length} potongan aktif</b> berjumlah <b>${rm(s.jumlah)}</b> sebulan${A.pGaji != null ? `, iaitu <b>${pc(A.pGaji)}</b> daripada pendapatan` : ''}.`];
  if (A.pinjaman.length) huraian.push(`<b>${A.pinjaman.length} pinjaman</b> masih berjalan. Anggaran baki keseluruhan lebih kurang <b>${rm(s.anggaran)}</b> (ansuran × bulan berbaki).`);
  if (s.terlewat) huraian.push(`Pinjaman paling lama tamat pada <b>${esc(s.terlewat.akhir)}</b> (${s.terlewat.baki} bulan lagi${s.terlewat.umurTamat ? `, ketika umur ${P} ~${s.terlewat.umurTamat} tahun` : ''}).`);
  A.overlap.forEach(o => huraian.push(`Ada tanda <b>overlap</b> dengan ${esc(o)}: pinjaman lama sudah tamat dan pinjaman baru diambil semula.`));
  A.lepasPencen.forEach(r => huraian.push(`Pinjaman ${esc(r.nama)} tamat <b>selepas umur pencen</b> (${r.umurTamat} tahun).`));
  const pencenN = A.aktif.filter(r => r.pencen);
  if (pencenN.length) huraian.push(`${pencenN.length} potongan berjalan <b>sampai pencen</b> (${rm(pencenN.reduce((a, r) => a + Number(r.jumlah || 0), 0))} sebulan).`);

  const kad = A.aktif.slice().sort((a, b) => (b.jenis === 'Pinjaman') - (a.jenis === 'Pinjaman') || Number(b.jumlah) - Number(a.jumlah)).map(r => {
    const c = WARNA_JENIS[jenisOf(r)], mu = idxBulan(r.mula), ak = r.pencen ? A.pencenIdx : idxBulan(r.akhir);
    const pct = mu != null && ak != null && ak > mu ? Math.min(100, Math.max(0, (A.n - mu) / (ak - mu) * 100)) : null;
    const tags = [];
    if (A.overlap.includes(r.nama) && r.jenis === 'Pinjaman') tags.push('<em class="bad">Overlap</em>');
    if (r.umurTamat && r.umurTamat >= 60) tags.push('<em class="bad">Lepas pencen</em>');
    return `<div class="sp" style="--c:${c}">
      <div class="sp1"><span class="kd">${esc(r.kod)}</span><div class="sn2"><b>${esc(r.nama)}</b><small>${esc(jenisOf(r))}${tags.length ? ' ' + tags.join('') : ''}</small></div><b class="amt">${rm(r.jumlah)}<small>/bln</small></b></div>
      <div class="tl"><span>${esc(r.mula || '–')}</span><div class="trk2">${pct != null ? `<div style="width:${pct.toFixed(1)}%"></div><i style="left:${pct.toFixed(1)}%"></i>` : ''}</div><span>${r.pencen ? 'Pencen' : esc(r.akhir || '–')}</span></div>
      <div class="sp3">${r.pencen ? 'Berjalan sampai pencen' : r.baki ? `<b>${r.baki} bulan</b> lagi${r.umurTamat ? ` · tamat umur ~${r.umurTamat}` : ''}${r.anggaran ? ` · anggaran baki <b>${rm(r.anggaran)}</b>` : ''}` : 'Tiada tarikh akhir'}</div>
    </div>`;
  }).join('');
  const tamatList = A.tamat.length ? `<div class="box tamat"><h3>${ik('check', 18, '#1b9e5a')} Potongan yang sudah tamat (${A.tamat.length})</h3><div class="tg">${A.tamat.map(r => `<span>${esc(r.kod)} · ${esc(r.nama)} · tamat ${esc(r.akhir)}</span>`).join('')}</div></div>` : '';

  let kum = 0;
  const legaHtml = A.lega.length ? `<div class="box"><h3>${ik('up', 18, '#1b9e5a')} Bila gaji ${P} akan lega</h3><div class="lega">${A.lega.map(r => { kum += Number(r.jumlah || 0); return `<div><i></i><b>${blnTeks(idxBulan(r.akhir) + 1)}</b><span>${esc(r.nama)} tamat</span><em>+${rm(kum)}/bln</em></div>`; }).join('')}</div></div>` : '';

  const m3 = `
  ${tajuk(2, `Keputusan ${P}`, 'Setiap potongan, berapa lama lagi, dan bila ia tamat.', '#7b2cbf')}
  <div class="sum" style="--c:${T.c};--bg:${T.bg}"><ul>${huraian.map(h => `<li>${h}</li>`).join('')}</ul></div>
  <div class="box"><h3>Pecahan potongan sebulan</h3>
    <div class="stack">${A.ikutJenis.filter(x => x.v).map(x => `<div style="flex:${x.v};background:${x.c}" title="${x.j}"></div>`).join('')}</div>
    <div class="leg">${A.ikutJenis.filter(x => x.v).map(x => `<span><i style="background:${x.c}"></i>${x.j} <b>${rm(x.v)}</b></span>`).join('')}</div>
  </div>
  <div class="sps">${kad}</div>
  ${legaHtml}
  ${tamatList}`;

  // ===== 4: manfaat =====
  const kumpul = {};
  A.bukanPinjam.forEach(r => { const k = String(r.kod).toUpperCase(); (kumpul[k] ||= { kod: k, nama: r.nama, jenis: jenisOf(r), jumlah: 0 }).jumlah += Number(r.jumlah || 0); });
  const mf = Object.values(kumpul).sort((a, b) => b.jumlah - a.jumlah).map(x => {
    const e = M[x.kod], c = WARNA_JENIS[x.jenis];
    return `<div class="mf" style="--c:${c}">
      <div class="mf1"><div><span class="kd">${esc(x.kod)}</span><b>${esc(e?.ringkas || x.nama)}</b>${e?.ringkas && e.ringkas !== x.nama ? `<small>${esc(x.nama)}</small>` : ''}</div>
        <div class="mfr"><b>${rm(x.jumlah)}<small>/bln</small></b><span>${rm(x.jumlah * 12)} setahun</span></div></div>
      ${e?.manfaat?.length ? `<ul class="mfl">${e.manfaat.map(t => `<li>${ik('check', 14, c, 3)}<span>${esc(t)}</span></li>`).join('')}</ul>${e.disahkan ? '' : '<p class="mfx">Belum disahkan admin. Tidak dipaparkan kepada peserta.</p>'}`
        : `<p class="mfn">${ik('search', 16, '#7a849e')}<span>Maklumat manfaat belum tersedia. Semak terus dengan organisasi: <b>apa yang dilindungi, berapa nilainya, dan cara menuntut</b>.</span></p>`}
    </div>`;
  }).join('');
  const m4 = `
  ${tajuk(3, `Manfaat Yang ${P} Bayar`, `Yuran, simpanan dan khairat bukan hutang. ${P} bayar untuk mendapat sesuatu: pastikan ${P} tahu apa.`, '#f6852a')}
  <div class="tiles t3">
    <div class="tile" style="--c:#f6852a">${ik('shield', 26, '#f6852a')}<b>${Object.keys(kumpul).length}</b><span>Organisasi (bukan pinjaman)</span></div>
    <div class="tile" style="--c:#4361ee">${ik('cal', 26, '#4361ee')}<b class="sm">${rm(A.setahunBukanPinjam / 12)}</b><span>Sebulan</span></div>
    <div class="tile" style="--c:#7b2cbf">${ik('up', 26, '#7b2cbf')}<b class="sm">${rm(A.setahunBukanPinjam)}</b><span>Setahun</span></div>
  </div>
  ${A.perlindungan.length >= 2 ? `<div class="legal amber">${ik('alert', 22, '#fff')}<div><b>Perlindungan mungkin bertindih</b><span>${P} membayar khairat atau perlindungan di <b>${A.perlindungan.length} tempat</b> (${A.perlindungan.join(', ')}). Semak sama ada manfaatnya sama. Jika ya, ${P} mungkin boleh jimat.</span></div></div>` : ''}
  ${mf || `<div class="box"><p>${P} tiada potongan yuran, simpanan atau khairat yang aktif.</p></div>`}
  <div class="tip">${ik('book', 16, '#4361ee')}<span><b>Penting:</b> beritahu pasangan atau waris tentang keahlian ini. Banyak manfaat khairat <b>tidak dituntut</b> kerana keluarga tidak tahu.</span></div>`;

  // ===== 5: kesimpulan =====
  const L = [];
  const kecil = A.pinjaman.filter(r => r.anggaran).sort((a, b) => a.anggaran - b.anggaran)[0];
  if (kecil) L.push({ i: 'up', c: '#7b2cbf', t: 'Langsaikan pinjaman paling kecil dahulu', d: `Mulakan dengan <b>${esc(kecil.nama)}</b> (anggaran baki ${rm(kecil.anggaran)}). Bila selesai, salurkan ansurannya ${rm(kecil.jumlah)} ke pinjaman seterusnya.` });
  if (A.overlap.length) L.push({ i: 'stop', c: '#e5383b', t: 'Hentikan kitaran overlap', d: `Jangan ambil pinjaman baru atau top-up dengan ${esc(A.overlap.join(', '))} untuk menutup hutang lain.` });
  if (A.lepasPencen.length) L.push({ i: 'cal', c: '#f6852a', t: 'Langsai sebelum pencen', d: `${esc(A.lepasPencen.map(r => r.nama).join(', '))} akan tamat selepas umur 60. Rancang bayaran tambahan supaya selesai sebelum bersara.` });
  if (A.perlindungan.length >= 2) L.push({ i: 'shield', c: '#f6852a', t: 'Semak perlindungan bertindih', d: `Bandingkan manfaat khairat di ${A.perlindungan.length} tempat. Kekalkan yang paling bernilai.` });
  if (A.bukanPinjam.length) L.push({ i: 'doc', c: '#4361ee', t: 'Tahu dan tuntut manfaat', d: `Simpan nombor keahlian dan cara tuntutan setiap organisasi. Kongsikan dengan waris.` });
  if (A.lega.length) L.push({ i: 'check', c: '#1b9e5a', t: `Rancang bila gaji lega (${blnTeks(idxBulan(A.lega[0].akhir) + 1)})`, d: `Bila pinjaman pertama tamat, terus salurkan ${rm(A.lega[0].jumlah)} sebulan itu ke simpanan atau pinjaman lain. Jangan ambil pinjaman baru.` });
  if (!L.length) L.push({ i: 'meter', c: '#1b9e5a', t: 'Semak SPEKAR setiap tahun', d: `Pastikan tiada potongan yang ${P} tidak kenali.` });
  const kes = A.tahap === 'tinggi' ? `Potongan ANGKASA ${P} <b>tinggi</b>. Ruang gaji untuk keperluan harian dan simpanan sudah sempit. Fokus utama sekarang: <b>jangan tambah pinjaman</b> dan mula langsaikan satu demi satu.`
    : A.tahap === 'sederhana' ? `Potongan ANGKASA ${P} <b>perlu perhatian</b>. Masih terkawal, tetapi ada perkara yang patut dibetulkan sebelum ia menjadi beban.`
    : `Potongan ANGKASA ${P} <b>terkawal</b>. Teruskan disiplin ini dan pastikan ${P} tahu manfaat setiap yuran yang dibayar.`;
  const m5 = `
  ${tajuk(4, 'Kesimpulan & Pelan Tindakan', `Apa yang ${P} perlu buat, mengikut turutan.`, '#1b9e5a')}
  <div class="verdict" style="--c:${T.c};--bg:${T.bg}"><div class="vb">${ik(A.tahap === 'baik' ? 'shield' : 'alert', 34, '#fff')}</div><div><span class="vt">${T.t}</span><p>${kes}</p></div></div>
  <div class="steps">${L.map((x, i) => `<div class="st"><div class="sn" style="background:${x.c}">${ik(x.i, 22, '#fff')}<em>${i + 1}</em></div><div><b>${x.t}</b><p>${x.d}</p></div></div>`).join('')}</div>
  <div class="two">
    <div class="box avoid"><h3>${ik('stop', 20, '#e5383b')} Elakkan</h3><ul>
      <li>Top-up pinjaman koperasi untuk menutup hutang lain.</li>
      <li>Ambil pinjaman baru sebelum yang lama tamat.</li>
      <li>Berhenti yuran khairat tanpa perlindungan pengganti.</li></ul></div>
    <div class="box kp"><h3>${ik('book', 20, '#1b9e5a')} Ingat</h3><p>SPEKAR hanya sebahagian daripada gambaran. Gabungkan dengan <b>Semakan Gaji</b> dan <b>Semakan CBM</b> untuk melihat semua komitmen ${P}.</p></div>
  </div>
  ${cta(d)}
  <p class="disc">Laporan ini berdasarkan penyata SPEKAR ${P} seperti yang direkod pada ${esc(d.tarikh)}. Anggaran baki ialah ansuran × bulan berbaki, bukan baki rasmi. Rujuk penyata rasmi organisasi untuk pengesahan.</p>`;

  return pg(1, m1, 'cover') + pg(2, m2) + pg(3, m3) + pg(4, m4) + pg(5, m5);
}

export const CSS_SP = `
.leg{display:flex;flex-wrap:wrap;gap:1.5mm 4mm;margin-top:3mm;font-size:8.5pt;color:#3b4766}
.leg span{display:flex;align-items:center;gap:1.5mm}.leg i{width:3mm;height:3mm;border-radius:1mm;display:inline-block}
.tile b.sm{font-size:13pt}
.isi-row.q{grid-template-columns:repeat(4,1fr)}
.tiles.t3{grid-template-columns:repeat(3,1fr);margin:0}
.contoh{background:#fff;border-radius:5mm;padding:4mm 5mm 7mm;font-size:8.5pt;position:relative;font-family:'JetBrains Mono','DejaVu Sans Mono',monospace}
.contoh .ch,.contoh .cr{display:grid;grid-template-columns:14% 40% 13% 16% 17%;padding:1.8mm 2mm}
.contoh .ch{background:#14213d;color:#fff;border-radius:2mm;font-weight:700;font-family:Inter,system-ui,sans-serif}
.contoh .cr{border-bottom:1px dashed #dfe3ee}.contoh .k{font-weight:800;color:#3a0ca3}
.contoh .cl{position:relative;height:5mm;margin-top:1.5mm}
.contoh .cl span{position:absolute;width:6mm;height:6mm;border-radius:50%;background:#4361ee;color:#fff;font-weight:800;display:grid;place-items:center;font-family:Inter,system-ui,sans-serif;font-size:8pt}
.contoh .cl span:nth-child(2){background:#7b2cbf}.contoh .cl span:nth-child(3){background:#f6852a}.contoh .cl span:nth-child(4){background:#e5383b}
.jenis{display:grid;grid-template-columns:repeat(5,1fr);gap:3mm}
.jenis div{border-radius:3mm;padding:3mm;background:color-mix(in srgb,var(--c) 10%,#fff);display:flex;flex-direction:column;gap:1mm}
.jenis i{width:6mm;height:1.6mm;border-radius:1mm;background:var(--c)}
.jenis b{font-size:9pt;color:var(--c)}.jenis span{font-size:7.8pt;line-height:1.4;color:#4a5575}
.stack{display:flex;height:7mm;border-radius:3mm;overflow:hidden;gap:.6mm}
.sps{display:flex;flex-direction:column;gap:2.5mm}
.sp{background:#fff;border-radius:4mm;padding:3.5mm 5mm;border-left:1.6mm solid var(--c);display:flex;flex-direction:column;gap:2mm;break-inside:avoid}
.sp1{display:flex;align-items:center;gap:3mm}
.kd{font-family:'JetBrains Mono','DejaVu Sans Mono',monospace;font-size:8pt;font-weight:800;background:#14213d;color:#fff;border-radius:1.5mm;padding:.8mm 1.8mm;flex:none}
.sn2{flex:1;min-width:0}.sn2 b{font-size:9.8pt;display:block}.sn2 small{font-size:8pt;color:var(--c);font-weight:700}
.sn2 em,.sp em.bad{font-style:normal;background:#e5383b;color:#fff;border-radius:5mm;padding:.3mm 2mm;margin-left:1.5mm;font-size:7pt}
.amt{font-size:12pt;white-space:nowrap}.amt small{font-size:7.5pt;color:#7a849e}
.tl{display:grid;grid-template-columns:auto 1fr auto;gap:3mm;align-items:center;font-size:7.8pt;color:#7a849e;font-weight:600}
.trk2{height:2.6mm;background:#eef1f8;border-radius:2mm;position:relative}
.trk2 div{height:100%;border-radius:2mm;background:var(--c)}
.trk2 i{position:absolute;top:50%;width:4mm;height:4mm;border-radius:50%;background:#fff;border:1mm solid var(--c);transform:translate(-50%,-50%)}
.sp3{font-size:8.5pt;color:#4a5575}
.lega{display:flex;flex-direction:column;gap:2mm}
.lega div{display:grid;grid-template-columns:4mm 24mm 1fr auto;align-items:center;gap:3mm;font-size:9pt}
.lega i{width:3mm;height:3mm;border-radius:50%;background:#1b9e5a}
.lega em{font-style:normal;font-weight:800;color:#1b9e5a}
.tamat .tg{display:flex;flex-wrap:wrap;gap:2mm}.tamat .tg span{background:#ecfbf2;color:#14633a;border-radius:2mm;padding:1.2mm 2.5mm;font-size:8pt}
.legal.amber{background:linear-gradient(90deg,#f6852a,#e0a800)}
.mf{background:#fff;border-radius:4mm;padding:4mm 5mm;border-top:1.4mm solid var(--c);break-inside:avoid}
.mf1{display:flex;justify-content:space-between;gap:4mm;align-items:flex-start}
.mf1>div:first-child{display:flex;flex-direction:column;gap:1mm}
.mf1 .kd{align-self:flex-start}.mf1 b{font-size:10.5pt}.mf1 small{font-size:8pt;color:#7a849e}
.mfr{text-align:right;flex:none}.mfr b{display:block;font-size:12pt}.mfr span{font-size:8pt;color:#7a849e}
.mfl{list-style:none;margin-top:2.5mm;display:grid;grid-template-columns:1fr 1fr;gap:1.5mm 4mm}
.mfl li{display:flex;gap:1.5mm;align-items:flex-start;font-size:8.8pt;line-height:1.4;color:#3b4766}
.mfl svg{flex:none;margin-top:.5mm}
.mfn{display:flex;gap:2mm;align-items:flex-start;margin-top:2.5mm;font-size:8.8pt;color:#5b6684;background:#f4f6fb;border-radius:2.5mm;padding:2.5mm 3mm}
.mfx{font-size:7.5pt;color:#c1272d;margin-top:1.5mm;font-weight:700}
`;
