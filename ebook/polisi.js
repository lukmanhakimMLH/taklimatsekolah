// Polisi Takaful dalam apps: Khairat Pusaka (Hibah Takaful) FWD.
// Admin isi manfaat asas & Haji/Umrah → manfaat lain dikira ikut nisbah ringkasan produk (boleh dilaras setiap satu).
// Semua gambar dilukis SVG (tiada gambar luar). Tiada data klien sebenar dalam fail ini.

const rm = n => 'RM' + Math.round(Number(n) || 0).toLocaleString('en-MY');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- gambar (SVG ringkas, warna-warni) ----------
const sv = (isi, bg) => `<svg viewBox="0 0 96 72" class="pl-gbr" aria-hidden="true"><rect width="96" height="72" rx="14" fill="${bg}"/>${isi}</svg>`;
export const GAMBAR = {
  kemalangan: sv(`<path d="M14 50 h60 v-10 l-8 -12 h-30 l-10 12 h-12z" fill="#e4572e"/><rect x="34" y="31" width="12" height="9" rx="2" fill="#cfe8ff"/><rect x="49" y="31" width="13" height="9" rx="2" fill="#cfe8ff"/>
    <circle cx="28" cy="52" r="7" fill="#2b2d42"/><circle cx="62" cy="52" r="7" fill="#2b2d42"/><circle cx="28" cy="52" r="3" fill="#ccc"/><circle cx="62" cy="52" r="3" fill="#ccc"/>
    <path d="M78 18 l4 8 8 -3 -5 7 6 5 -9 0 -1 9 -4 -8z" fill="#ffd166" class="pl-kelip"/>`, '#fff1ec'),
  awam: sv(`<rect x="14" y="16" width="62" height="36" rx="7" fill="#2f80c9"/><rect x="19" y="21" width="14" height="12" rx="2" fill="#dff1ff"/><rect x="36" y="21" width="14" height="12" rx="2" fill="#dff1ff"/><rect x="53" y="21" width="17" height="12" rx="2" fill="#dff1ff"/>
    <rect x="14" y="40" width="62" height="5" fill="#ffd166"/><circle cx="28" cy="54" r="6" fill="#2b2d42"/><circle cx="62" cy="54" r="6" fill="#2b2d42"/><rect x="80" y="20" width="8" height="32" rx="2" fill="#9aa3ad"/><rect x="81" y="24" width="6" height="6" fill="#ffd166"/>`, '#eaf4ff'),
  luar: sv(`<circle cx="48" cy="36" r="22" fill="#7cc4ff"/><path d="M34 28 q8 -6 14 0 t12 4 q-2 8 -10 6 t-10 4 q-8 -4 -6 -14z" fill="#56b04a"/>
    <g class="pl-terbang"><path d="M10 22 l26 6 8 -10 4 1 -4 12 14 4 4 -5 3 1 -2 8 -2 1 -6 -2 -12 -3 -6 11 -4 -1 3 -12 -24 -6z" fill="#fff" stroke="#6b4fd8" stroke-width="1.5"/></g>`, '#f1ecff'),
  nyamuk: sv(`<ellipse cx="48" cy="40" rx="15" ry="6" fill="#2b2d42"/><circle cx="31" cy="38" r="5" fill="#2b2d42"/><path d="M27 38 l-12 4" stroke="#2b2d42" stroke-width="1.6"/>
    <g class="pl-sayap"><ellipse cx="44" cy="26" rx="9" ry="13" fill="#bfe6f2" opacity=".9" transform="rotate(-25 44 26)"/><ellipse cx="54" cy="26" rx="9" ry="13" fill="#bfe6f2" opacity=".9" transform="rotate(25 54 26)"/></g>
    <path d="M40 45 l-6 14 M48 46 l0 15 M56 45 l6 14" stroke="#2b2d42" stroke-width="1.6" fill="none"/><text x="78" y="22" font-size="14">🚫</text>`, '#e9f7f4'),
  berjangkit: sv(`<rect x="14" y="36" width="66" height="10" rx="3" fill="#f2c94c"/><rect x="14" y="46" width="6" height="12" fill="#9aa3ad"/><rect x="74" y="46" width="6" height="12" fill="#9aa3ad"/>
    <rect x="18" y="28" width="18" height="10" rx="5" fill="#fff" stroke="#ddd"/><rect x="58" y="10" width="22" height="22" rx="4" fill="#fff" stroke="#e4572e" stroke-width="2"/><path d="M69 14 v14 M62 21 h14" stroke="#e4572e" stroke-width="4"/>`, '#fff8e5'),
  keluarga: sv(`${[[22, '#e4572e', 13], [40, '#2f80c9', 15], [60, '#d1477a', 11], [76, '#56b04a', 9]].map(([x, c, r]) => `<circle cx="${x}" cy="${46 - r * 1.6}" r="${r * .55}" fill="#e8b48a"/><path d="M${x - r * .9} 62 q0 -${r * 1.7} ${r * .9} -${r * 1.7} q${r * .9} 0 ${r * .9} ${r * 1.7}z" fill="${c}"/>`).join('')}
    <path d="M48 12 c-4 -6 -12 -2 -8 4 l8 8 8 -8 c4 -6 -4 -10 -8 -4z" fill="#e4572e" class="pl-denyut"/>`, '#fff0f4'),
  sokongan: sv(`<path d="M20 56 q6 -26 22 -30 q4 0 4 4 l-6 14 h14 q6 0 6 6 v6z" fill="#e8b48a"/><path d="M76 56 q-6 -26 -22 -30 q-4 0 -4 4 l6 14" fill="#d9a074"/>
    <circle cx="48" cy="16" r="8" fill="#f2c94c" class="pl-denyut"/><text x="48" y="20" text-anchor="middle" font-size="9" font-weight="900" fill="#7a5600">RM</text>`, '#fdf3e1'),
  simpanan: sv(`<ellipse cx="46" cy="42" rx="24" ry="17" fill="#f497b6"/><circle cx="70" cy="38" r="7" fill="#f497b6"/><circle cx="72" cy="37" r="1.6" fill="#2b2d42"/><rect x="40" y="24" width="12" height="3" rx="1.5" fill="#b0436a"/>
    <rect x="30" y="56" width="6" height="8" fill="#f497b6"/><rect x="54" y="56" width="6" height="8" fill="#f497b6"/>
    <g class="pl-jatuh"><circle cx="46" cy="12" r="6" fill="#f2c94c" stroke="#b8862b"/></g>`, '#fdeef4'),
  haji: `<svg viewBox="0 0 120 96" class="pl-kaabah" aria-hidden="true"><defs><linearGradient id="plLangit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d38b"/><stop offset="1" stop-color="#f9efd9"/></linearGradient></defs>
    <rect width="120" height="96" rx="16" fill="url(#plLangit)"/><circle cx="92" cy="22" r="10" fill="#fff6d6" class="pl-denyut"/>
    <rect x="34" y="30" width="52" height="50" fill="#1b1b1b"/><rect x="34" y="40" width="52" height="7" fill="#c9a24a"/><rect x="54" y="58" width="12" height="22" fill="#c9a24a" opacity=".85"/>
    <path d="M6 86 q54 -14 108 0 v10 h-108z" fill="#e9dcc0"/>${[16, 26, 96, 106].map((x, k) => `<circle cx="${x}" cy="${82 - k % 2 * 2}" r="3" fill="#fff"/><rect x="${x - 3}" y="${84 - k % 2 * 2}" width="6" height="8" rx="2" fill="#fff"/>`).join('')}</svg>`,
  bintang: `<svg viewBox="0 0 60 60" class="pl-bintang" aria-hidden="true"><g fill="none" stroke="#c9a24a" stroke-width="1.6"><rect x="16" y="16" width="28" height="28"/><rect x="16" y="16" width="28" height="28" transform="rotate(45 30 30)"/><circle cx="30" cy="30" r="7"/></g><circle cx="30" cy="30" r="2.6" fill="#c9a24a"/></svg>`,
};

// ---------- definisi produk ----------
export const KHAIRAT = {
  id: 'khairat', nama: 'Khairat Pusaka', jenis: 'Hibah Takaful', syarikat: 'FWD Takaful',
  utama: [
    { k: 'kemalangan', tag: 'KEMALANGAN', t: 'Meninggal dunia akibat kemalangan', x: 2, nota: '2 kali ganda manfaat asas', c: '#e4572e' },
    { k: 'awam', tag: 'KEMALANGAN AWAM', t: 'Kemalangan di pengangkutan awam, lif atau bangunan awam terbakar', x: 3, nota: '3 kali ganda manfaat asas', c: '#2f80c9' },
    { k: 'luar', tag: 'LUAR NEGARA', t: 'Kemalangan semasa berada di luar negara', x: 5, nota: '5 kali ganda, untuk perjalanan tidak melebihi 90 hari', c: '#6b4fd8' },
    { k: 'nyamuk', tag: 'PENYAKIT NYAMUK', t: 'Meninggal dunia akibat denggi, malaria, chikungunya dan lain-lain', x: 2, nota: 'Jika meninggal dalam 30 hari selepas disahkan', c: '#0e8a80' },
  ],
  lain: [
    { k: 'berjangkit', g: 'berjangkit', t: 'Wang tunai penyakit berjangkit', d: 'Jika disahkan denggi, TB, hepatitis, malaria, kolera, tifoid dan dimasukkan ke hospital 5 hari atau lebih.', v: 5000 },
    { k: 'keluarga', g: 'keluarga', t: 'Ahli keluarga meninggal akibat kemalangan', d: 'Sehingga 6 orang: 1 ibu/bapa, 1 pasangan dan 4 anak.', v: 15000, u: 'seorang' },
    { k: 'sokongan', g: 'sokongan', t: 'Sokongan untuk keluarga', d: 'Badal Haji RM2,000, kaunseling kesedihan (sehingga RM2,000) dan khidmat nasihat guaman (sehingga RM2,000).', v: 6000, u: 'sehingga' },
    { k: 'simpanan', g: 'simpanan', t: 'Nilai simpanan semasa matang', d: 'Selepas tempoh pelan, baki akaun simpanan dipulangkan kepada anda (jumlah tidak dijamin).', teks: 'Simpanan' },
  ],
  haji: [
    { k: 'h1', t: 'Meninggal dunia atas sebarang sebab', d: 'Bila-bila masa, di mana-mana sahaja.', x: 1 },
    { k: 'h2', t: 'Meninggal dunia atas sebab biasa semasa Haji/Umrah', x: 2 },
    { k: 'h3', t: 'Meninggal dunia akibat kemalangan semasa Haji/Umrah', x: 3 },
    { k: 'h4', t: 'Kemalangan di pengangkutan awam, lif, kereta atau bangunan semasa Haji/Umrah', x: 4 },
    { k: 'h5', t: 'Meninggal dunia akibat virus MERS', d: 'Semasa atau selepas pulang dari Haji/Umrah.', x: 2 },
    { k: 'h6', t: 'Pasangan meninggal dunia semasa Haji/Umrah', x: 0.5 },
    { k: 'h7', t: 'Wang tunai berkala', d: 'Dibayar setiap 2 tahun, bermula ulang tahun ke-2.', x: 0.03, u: 'setiap 2 tahun' },
    { k: 'h8', t: 'Elaun tunai semasa menunaikan Haji/Umrah', d: v => `Sekali setahun semasa menunaikan Haji/Umrah, sehingga 5 kali seumur hidup polisi (maksimum ${rm(v * 5)}).`, x: 0.04, u: 'setiap kali' },
  ],
};
export const PRODUK = { khairat: KHAIRAT };

// Nilai lalai setiap manfaat daripada manfaat asas & Haji/Umrah
export function nilaiLalai(asas, haji) {
  const A = Number(asas) || 0, H = Number(haji) || 0, m = {};
  KHAIRAT.utama.forEach(x => { m[x.k] = A * x.x; });
  KHAIRAT.lain.forEach(x => { if (x.v) m[x.k] = x.v; });
  KHAIRAT.haji.forEach(x => { m[x.k] = Math.round(H * x.x); });
  return m;
}
export const nilai = (p, k) => { const v = p.m?.[k]; return v === '' || v == null ? nilaiLalai(p.asas, p.haji)[k] : Number(v); };

// ---------- Penerima hibah: pecahan ikut kes ----------
export const HUBUNGAN = { isteri: ['Isteri', '👩'], suami: ['Suami', '👨'], anakL: ['Anak lelaki', '👦'], anakP: ['Anak perempuan', '👧'], ibu: ['Ibu', '👵'], bapa: ['Bapa', '👴'], adik: ['Adik-beradik', '🧑'], lain: ['Lain-lain', '🙂'] };
const WARNA = ['#1f6b55', '#b8893b', '#3f7fbf', '#c2477a', '#6b4fd8', '#e4572e', '#0e8a80', '#8a6d1f', '#4b5563', '#a3415a'];
export function senaraiKes(p) {
  const h1 = Number(p.haji) > 0 ? nilai(p, 'h1') : 0, asas = Number(p.asas) || 0, plus = h1 ? ` + Haji & Umrah ${rm(h1)}` : '';
  const k = [
    { ik: '🕊️', t: 'Sebab biasa', jum: asas + h1, asal: `Manfaat asas ${rm(asas)}${plus}` },
    { ik: '🚗', t: 'Kemalangan', jum: nilai(p, 'kemalangan') + h1, asal: `Kemalangan ${rm(nilai(p, 'kemalangan'))}${plus}` },
    { ik: '🚌', t: 'Kemalangan awam', jum: nilai(p, 'awam') + h1, asal: `Pengangkutan / bangunan awam ${rm(nilai(p, 'awam'))}${plus}` },
    { ik: '✈️', t: 'Luar negara', jum: nilai(p, 'luar') + h1, asal: `Kemalangan luar negara ${rm(nilai(p, 'luar'))}${plus}` },
  ];
  if (h1) k.push({ ik: '🕋', t: 'Semasa Haji/Umrah', jum: asas + nilai(p, 'h2'), asal: `Manfaat asas ${rm(asas)} + Haji & Umrah ${rm(nilai(p, 'h2'))} (berganda)` });
  return k;
}
const penerima = p => (p.penerima || []).filter(x => x && x.n && Number(x.p) > 0);
function donutSvg(pn) {
  const R = 70, C = 2 * Math.PI * R; let a = 0;
  return `<svg viewBox="0 0 200 200" class="pl-dn" aria-hidden="true"><circle cx="100" cy="100" r="${R}" fill="none" stroke="#eee6d3" stroke-width="26"/>${pn.map((x, i) => {
    const l = C * Number(x.p) / 100, s = `<circle class="pl-dn-s" cx="100" cy="100" r="${R}" fill="none" stroke="${WARNA[i % WARNA.length]}" stroke-width="26" style="--l:${(l - 2).toFixed(1)};--C:${C.toFixed(1)};--o:${(-a).toFixed(1)};--d:${(i * .35).toFixed(2)}s" transform="rotate(-90 100 100)"/>`; a += l; return s; }).join('')}</svg>`;
}
function hibahHtml(p, no) {
  const pn = penerima(p); if (!pn.length) return '';
  const K = senaraiKes(p), k0 = K[0];
  return `<section class="pl-bhg pl-hibah" data-kes='${esc(JSON.stringify(K.map(k => [k.jum, k.ik + ' ' + k.t, k.asal])))}'>
  <small class="pl-lbl">BAHAGIAN ${no}</small><h2>Siapa terima & berapa</h2><i class="pl-gold"></i>
  <p class="pl-hb-sub">Pilih kes untuk lihat berapa setiap penerima hibah akan terima.</p>
  <div class="pl-tab">${K.map((k, i) => `<button type="button" class="${i ? '' : 'on'}" data-i="${i}">${k.ik} ${esc(k.t)}</button>`).join('')}</div>
  <div class="pl-dnw">${donutSvg(pn)}<div class="pl-dn-t"><small>${k0.ik} ${esc(k0.t)}</small><b data-jum="${k0.jum}">${rm(k0.jum)}</b></div></div>
  <p class="pl-asal">${esc(k0.asal)}</p>
  <div class="pl-pen">${pn.map((x, i) => { const H = HUBUNGAN[x.h] || HUBUNGAN.lain; return `<div class="pl-pk" style="--c:${WARNA[i % WARNA.length]};--d:${(.3 + i * .18).toFixed(2)}s" data-p="${Number(x.p)}"><span class="pl-av">${H[1]}</span><div><b>${esc(x.n)}</b><small>${H[0]} · ${Number(x.p)}%</small><i style="--w:${Number(x.p)}%"></i></div><em>${rm(k0.jum * x.p / 100)}</em></div>`; }).join('')}</div>
  <details class="pl-jadual"><summary>📋 Jadual semua kes</summary><div class="pl-jw"><table><tr><th>Kes</th><th>Jumlah</th>${pn.map(x => `<th>${esc(x.n.split(' ').slice(0, 2).join(' '))}<br>${Number(x.p)}%</th>`).join('')}</tr>
    ${K.map(k => `<tr><td>${k.ik} ${esc(k.t)}</td><td><b>${rm(k.jum)}</b></td>${pn.map(x => `<td>${rm(k.jum * x.p / 100)}</td>`).join('')}</tr>`).join('')}</table></div></details>
  <p class="pl-nota2">* Anggaran sahaja. Amaun sebenar tertakluk kepada sijil & syarat ${esc(KHAIRAT.syarikat)}. Hibah dibayar terus kepada penerima, bukan melalui faraid.${Number(p.haji) > 0 ? ' Bonus tunai (wang tunai berkala & elaun Haji/Umrah) dibayar kepada pemegang polisi sendiri, bukan penerima hibah.' : ''}</p>
</section>`;
}
// Interaktif: tukar kes, kira naik, syiling terbang
export function pasangHibah(sec) {
  const K = JSON.parse(sec.dataset.kes || '[]'), kurang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const naik = (el, dari, ke) => {
    if (kurang) { el.textContent = rm(ke); return; }
    const t0 = performance.now(), T = 900;
    const f = t => { const x = Math.min(1, (t - t0) / T), e = 1 - Math.pow(1 - x, 3); el.textContent = rm(dari + (ke - dari) * e); if (x < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  const syiling = () => {
    if (kurang) return;
    const w = sec.querySelector('.pl-dnw'), r0 = w.getBoundingClientRect(), x0 = r0.left + r0.width / 2, y0 = r0.top + r0.height / 2;
    sec.querySelectorAll('.pl-pk .pl-av').forEach((av, i) => {
      const r = av.getBoundingClientRect();
      for (let k = 0; k < 3; k++) {
        const c = document.createElement('span'); c.className = 'pl-syl'; c.textContent = '🪙';
        c.style.cssText = `left:${x0 - r0.left + w.offsetLeft}px;top:${y0 - r0.top + w.offsetTop}px;--dx:${r.left + r.width / 2 - x0}px;--dy:${r.top + r.height / 2 - y0}px;animation-delay:${(i * .15 + k * .12).toFixed(2)}s`;
        sec.appendChild(c); setTimeout(() => c.remove(), 2200);
      }
    });
  };
  const pilih = (i, mula) => {
    const k = K[i]; if (!k) return;
    sec.querySelectorAll('.pl-tab button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
    const b = sec.querySelector('.pl-dn-t b'), lama = Number(b.dataset.jum) || 0;
    sec.querySelector('.pl-dn-t small').textContent = k[1]; sec.querySelector('.pl-asal').textContent = k[2];
    naik(b, mula ? 0 : lama, k[0]); b.dataset.jum = k[0];
    sec.querySelectorAll('.pl-pk').forEach(c => { const em = c.querySelector('em'), pc = Number(c.dataset.p); naik(em, mula ? 0 : lama * pc / 100, k[0] * pc / 100); });
    setTimeout(syiling, mula ? 700 : 50);
  };
  sec.querySelectorAll('.pl-tab button').forEach(btn => btn.addEventListener('click', () => pilih(+btn.dataset.i)));
  sec.classList.add('hidup'); pilih(0, true);
}

// ---------- halaman polisi (paparan klien & cetakan) ----------
// Bonus tunai (daripada perlindungan Haji & Umrah): wang tunai berkala setiap 2 tahun + elaun Haji/Umrah 5 kali
export function bonus(p) {
  const berkala = nilai(p, 'h7'), elaun = nilai(p, 'h8'), tempoh = Number(p.tempoh) || 0, kali = Math.floor(tempoh / 2);
  return { berkala, elaun, tempoh, kali, jumBerkala: berkala * kali, jumElaun: elaun * 5 };
}
function bonusHtml(p) {
  const b = bonus(p);
  return `<div class="pl-bonus"><h3>💰 Bonus tunai anda</h3>
  <div class="pl-bn"><span>🗓️</span><div><b>${rm(b.berkala)} setiap 2 tahun</b><small>Wang tunai berkala, bermula ulang tahun ke-2${b.kali ? ` · ${b.kali} kali dalam ${b.tempoh} tahun` : ''}</small></div><em>${b.kali ? rm(b.jumBerkala) : ''}${b.kali ? '<small>jumlah</small>' : ''}</em></div>
  <div class="pl-bn"><span>🕋</span><div><b>${rm(b.elaun)} setiap kali Haji/Umrah</b><small>Elaun tunai, sekali setahun, sehingga 5 kali seumur hidup polisi</small></div><em>${rm(b.jumElaun)}<small>maksimum</small></em></div>
  ${b.kali ? `<p class="pl-bn-jum">Jumlah bonus tunai boleh diterima: <b>sehingga ${rm(b.jumBerkala + b.jumElaun)}</b></p>` : ''}</div>`;
}
export function polisiHtml(p, { nama, ic, ejen = {}, tarikhTeks = '' } = {}) {
  const P = KHAIRAT, haji = Number(p.haji) > 0;
  const garis = v => v ? `<b>${esc(v)}</b>` : '<span class="pl-kosong"></span>';
  return `<div class="pl">
<section class="pl-kulit">
  ${GAMBAR.bintang}
  <h1><span>${esc(P.jenis.split(' ')[0])}</span>${esc(P.nama)}</h1>
  <p class="pl-sub">${esc(P.jenis)} · ${esc(P.syarikat)}</p>
  <p class="pl-moto">Hadiah terakhir untuk insan tersayang</p>
  <div class="pl-untuk"><small>DISEDIAKAN KHAS UNTUK</small>
    <div><span>Nama</span><b>${esc(nama)}</b></div>
    ${p.sijil ? `<div><span>No. sijil</span><b>${esc(p.sijil)}</b></div>` : ''}
    <div><span>Tarikh</span><b>${esc(tarikhTeks)}</b></div>
    ${p.tempoh ? `<div><span>Tempoh</span><b>${esc(p.tempoh)} tahun</b></div>` : ''}
  </div>
</section>

<section class="pl-bhg">
  <small class="pl-lbl">BAHAGIAN 1</small><h2>Manfaat Khairat Pusaka</h2><i class="pl-gold"></i>
  <div class="pl-hero"><b>${rm(p.asas)}</b><div><strong>Meninggal dunia atau hilang upaya kekal</strong><span>Atas sebab biasa (sakit, usia dan sebagainya). Dibayar sekali gus kepada waris, bersama nilai simpanan dalam akaun.</span></div></div>
  <div class="pl-grid">${P.utama.map((x, i) => `<div class="pl-kad" style="--c:${x.c};--d:${i * .12}s">${GAMBAR[x.k]}<small>${x.tag}</small><span>${esc(x.t)}</span><b>${rm(nilai(p, x.k))}</b><em>${esc(x.nota)}</em></div>`).join('')}</div>
  ${haji ? `<div class="pl-tambah"><b>+ ${rm(nilai(p, 'h1'))} tambahan</b> untuk kematian atas <b>sebarang sebab</b>, daripada perlindungan Haji & Umrah yang turut diambil (lihat Bahagian 2).</div>` : ''}
  ${haji ? bonusHtml(p) : ''}
  <h3 class="pl-h3">Manfaat lain</h3>
  <ol class="pl-list">${P.lain.map(x => `<li>${GAMBAR[x.g]}<div><b>${esc(x.t)}</b><span>${esc(x.d)}</span></div><em>${x.teks ? x.teks : rm(nilai(p, x.k))}${x.u ? `<small>${x.u}</small>` : ''}</em></li>`).join('')}</ol>
</section>

${haji ? `<section class="pl-bhg">
  <small class="pl-lbl">BAHAGIAN 2</small><h2>Perlindungan Haji & Umrah</h2><i class="pl-gold"></i>
  <div class="pl-haji-hero">${GAMBAR.haji}<p>Perlindungan tambahan bernilai <b>${rm(p.haji)}</b> yang melindungi sepanjang hayat pelan, dengan manfaat berganda ketika menunaikan Haji atau Umrah.</p></div>
  <ol class="pl-num">${P.haji.map((x, i) => `<li><span>${i + 1}</span><div><b>${esc(x.t)}</b>${x.d ? `<small>${esc(typeof x.d === 'function' ? x.d(nilai(p, x.k)) : x.d)}</small>` : ''}</div><em>${rm(nilai(p, x.k))}${x.u ? `<small>${x.u}</small>` : ''}</em></li>`).join('')}</ol>
</section>` : ''}

${hibahHtml(p, haji ? 3 : 2)}

<p class="pl-nota">Perkara penting: Manfaat kematian tidak dibayar jika berlaku bunuh diri dalam tempoh setahun pertama. Perlindungan hilang upaya kekal dan manfaat kemalangan berganda terpakai sehingga umur 75 tahun. Jumlah simpanan semasa matang bergantung kepada prestasi dana dan tidak dijamin. Ringkasan untuk rujukan mudah; manfaat penuh tertakluk kepada sijil dan Helaian Pendedahan Produk (PDS).</p>

<section class="pl-bhg pl-amanah-s">
  <small class="pl-lbl">PESANAN TERAKHIR</small><h2>Amanah untuk waris saya</h2><i class="pl-gold"></i>
  <div class="pl-amanah">
    <p class="pl-bis">Dengan nama Allah Yang Maha Pemurah lagi Maha Penyayang</p>
    <p>Saya, ${garis(nama)}, No. Kad Pengenalan ${garis(ic)}, dengan ini mengesahkan bahawa saya telah mengambil polisi <b>${esc(P.nama)}</b> melalui ejen ${garis(ejen.nama)} (Kod Ejen: ${garis(ejen.kod)}) dengan rela hati dan sukarela.</p>
    <p>Sekiranya berlaku sesuatu kepada diri saya, saya meminta kepada waris saya agar menghubungi ejen saya di talian ${garis(ejen.telefon)} untuk membuat tuntutan bagi pihak saya.</p>
    <p class="pl-doa">Semoga hadiah terakhir saya ini<br>memberi manfaat kepada insan-insan yang saya sayangi.</p>
    <div class="pl-ttd"><span>Tandatangan</span><span>Tarikh</span></div>
  </div>
  <div class="pl-ejen"><small>UNTUK WARIS: HUBUNGI EJEN INI</small>
    <div><span>Nama ejen</span>${garis(ejen.nama)}</div><div><span>Kod ejen</span>${garis(ejen.kod)}</div><div><span>No. telefon</span>${garis(ejen.telefon)}</div></div>
</section>
</div>`;
}

export function teksWaris(p, { nama, ejen = {} }) {
  const haji = Number(p.haji) > 0;
  return `Assalamualaikum. Ini maklumat penting daripada ${nama}.

Saya ada polisi ${KHAIRAT.nama} (${KHAIRAT.jenis}) ${KHAIRAT.syarikat}${p.sijil ? `, no. sijil ${p.sijil}` : ''}.
• Manfaat asas: ${rm(p.asas)} (meninggal dunia / hilang upaya kekal)
• Kemalangan: ${rm(nilai(p, 'kemalangan'))}${haji ? `\n• Tambahan Haji & Umrah: ${rm(nilai(p, 'h1'))}\n• Bonus tunai: ${rm(nilai(p, 'h7'))} setiap 2 tahun + elaun Haji/Umrah ${rm(nilai(p, 'h8'))} (sehingga 5 kali)` : ''}

${penerima(p).length ? `Penerima hibah:
${penerima(p).map(x => `• ${x.n} (${(HUBUNGAN[x.h] || HUBUNGAN.lain)[0]}) ${Number(x.p)}%`).join('\n')}

Anggaran yang diterima:
${senaraiKes(p).map(k => `${k.ik} ${k.t}: ${rm(k.jum)} → ${penerima(p).map(x => rm(k.jum * x.p / 100)).join(' / ')}`).join('\n')}

` : ''}Sekiranya berlaku sesuatu kepada saya, sila hubungi ejen saya untuk membuat tuntutan:
${ejen.nama ? `${ejen.nama}${ejen.kod ? ` (Kod Ejen: ${ejen.kod})` : ''}\n` : ''}${ejen.telefon ? `Tel: ${ejen.telefon}` : ''}

Simpan mesej ini bersama dokumen penting keluarga.`;
}
