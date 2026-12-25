// Financial Apps – ebook & semakan untuk peserta taklimat penjawat awam (hash router, tanpa server)
import * as DB from './db.js?v=15';
import { KOD } from './kod-organisasi.js?v=1';
import * as TAX from './tax.js?v=1';
import { CSS as LAP_CSS, CSS_SP, laporanCbm, laporanSpekar, meter, analisis as analisisCbm, TAHAP as TAHAP_CBM, SEBAB, BAND } from './laporan.js?v=3';
import * as KH from './hutang.js?v=1';
import { EBOOK_HUTANG } from './ebook-hutang.js?v=1';
import { VIDEO_HUTANG } from './video-hutang.js?v=2';
import { PIRAMID, pasangPiramid } from './ebook-piramid.js?v=1';
import { SCAM, pasangScam } from './ebook-scam.js?v=2';
import * as POL from './polisi.js?v=3';

const CFG = window.EB_CONFIG || {};
const HARGA = CFG.harga || 999;
// Butang halaman Premium Akses (#/premium-akses). Tambah butang baru di sini (kunci: true = klien / RM999 sahaja).
const BUTANG = [
  { id: 'rancang', ikon: '📈', tajuk: 'Apps Kewangan Anda', sub: 'Bajet, hutang, simpanan & persaraan', href: '#/rancang', kunci: true, lebar: true },
  { id: 'polisi', ikon: '📜', tajuk: 'Polisi Takaful Saya', sub: 'Khairat Pusaka (Hibah Takaful) FWD', href: '#/polisi', kunci: true, lebar: true },
  { id: 'tax', ikon: '🧾', tajuk: 'Info Tax', sub: 'Faham cukai, pelepasan & dokumen', href: '#/tax', kunci: true },
  { id: 'resit', ikon: '📂', tajuk: 'Simpan Segala Resit Di Sini', sub: 'Resit untuk declare tax nanti', href: '#/resit', kunci: true },
  { id: 'taxsaya', ikon: '🧮', tajuk: 'Tax Saya', sub: 'Kira cukai & rekod resit anda', href: '#/tax-saya', kunci: true, lebar: true },
  { id: 'lindung', ikon: '🛡️', tajuk: 'Perlindungan Saya', sub: 'Jurang perlindungan keluarga', href: '#/perlindungan', kunci: true },
  { id: 'pencen', ikon: '🏛️', tajuk: 'Pencen Saya', sub: 'Anggaran pencen, ganjaran & GCR', href: '#/pencen', kunci: true },
  { id: 'buku', ikon: '📚', tajuk: 'Buku Digital Premium', sub: 'Banyak buku digital untuk anda akses', href: '#/premium', kunci: true, lebar: true },
  { id: 'snowball', ikon: '❄️', tajuk: 'Bola Salji Hutang', sub: 'Ebook kaedah Snowball', href: '#/ebook-hutang/snowball', kunci: true },
  { id: 'avalanche', ikon: '⛰️', tajuk: 'Runtuhan Faedah', sub: 'Ebook kaedah Avalanche', href: '#/ebook-hutang/avalanche', kunci: true },
  { id: 'bebashutang', ikon: '🧮', tajuk: 'Rancang Bebas Hutang', sub: 'Kalkulator Snowball vs Avalanche · ada video cara guna', href: '#/hutang', kunci: true, lebar: true },
  ...(CFG.butang || []),
];
const $app = document.getElementById('app');
// Susun butang: lebar → satu baris penuh; yang lain berpasangan 2 lajur
function susunButang(list, penuh) {
  const out = []; let pasang = [];
  const tutup = () => { if (pasang.length) out.push(`<div class="btg">${pasang.map(b => butangHtml(b, penuh)).join('')}</div>`); pasang = []; };
  list.forEach(b => { if (b.lebar) { tutup(); out.push(`<div class="btg satu">${butangHtml(b, penuh)}</div>`); } else pasang.push(b); });
  tutup(); return out.join('\n');
}
function butangHtml(b, penuh) {
  const kunci = b.kunci && !penuh;
  return `<a class="${b.id === 'rancang' ? 'rancang ' : ''}bt bt-${esc(b.id || 'x')}${kunci ? ' kunci' : ''}" href="${kunci || b.act ? '#' : esc(b.href)}" ${kunci ? `data-act="kunci" data-apa="${esc(b.tajuk)}"` : b.act ? `data-act="${b.act}"` : ''}${/^https?:/.test(b.href || '') && !kunci ? ' target="_blank" rel="noopener"' : ''}>
    <span class="ri">${b.ikon}</span><span class="tx"><b>${esc(b.tajuk)}</b><span class="s">${esc(b.sub)}</span></span><span class="ra">${kunci ? '🔒' : '›'}</span></a>`;
}
let me = null, semakan = null, flash = null, menungguDaftar = false;

// ---------- bantuan ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const go = h => { if (location.hash === h) route(); else location.hash = h; };
const setFlash = (msg, type = '') => { flash = { msg, type }; };
const digit = s => String(s || '').replace(/\D/g, '');
const fmtIc = ic => ic && ic.length === 12 ? `${ic.slice(0, 6)}-${ic.slice(6, 8)}-${ic.slice(8)}` : (ic || '');
const icTersembunyi = ic => ic && ic.length === 12 ? `${ic.slice(0, 6)}-**-${ic.slice(8)}` : '';
const rm = n => 'RM' + (Number(n) || 0).toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const toDate = t => !t ? null : t instanceof Date ? t : typeof t.toDate === 'function' ? t.toDate() : new Date(t.seconds ? t.seconds * 1000 : t);
const p2 = n => String(n).padStart(2, '0');
const tarikh = t => { const d = toDate(t); return d ? `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}` : ''; };
const isStaf = u => u && ['admin', 'penceramah'].includes(u.role);
const isAdmin = u => u && u.role === 'admin';
// Ejen (downline): panel terhad, client sendiri sahaja
const isEjen = u => u && u.role === 'ejen';
const isKerja = u => isStaf(u) || isEjen(u);
const bayarAktif = u => u?.akses === 'bayar' && toDate(u.aksesHingga) > new Date();
const aksesPenuh = u => isKerja(u) || u?.akses === 'klien' || bayarAktif(u);
// Client downline: semua WhatsApp ke no. ejen dia (kecuali Mohon Pembiayaan); tiada Ajak Rakan / Pengumuman / Mata
let ejenSaya = null;
const clientEjen = () => !!me?.ejen;
const noWa = t => { const d = digit(t); return d.startsWith('0') ? '6' + d : d; };
const waNo = () => noWa(ejenSaya?.telefon || CFG.whatsapp || '');
const waLink = teks => waNo() ? `https://wa.me/${waNo()}?text=${encodeURIComponent(teks)}` : '';

// Kiraan semakan (Kalkulator Gaji Bersih Sebenar)
export function kira(s) {
  const n = k => Number(s?.[k]) || 0;
  const A = n('pendapatan'), B = n('bersihSlip');
  const C = n('kereta') + n('kadKredit') + n('payLater') + n('lainLuar');
  const D = B - C;
  const pSlip = A ? B / A * 100 : 0, pSebenar = A ? D / A * 100 : 0;
  const zon = pSebenar >= 60 ? 'hijau' : pSebenar >= 40 ? 'kuning' : 'merah';
  return { A, B, C, D, potongan: A - B, pSlip, pSebenar, zon };
}
const ZON = { hijau: ['🟢 HIJAU', 'Ada ruang simpan dan melabur. Jaga kedudukan ini.'], kuning: ['🟡 KUNING', 'Masih ok, tetapi satu pinjaman lagi boleh tolak anda ke zon merah. Berhenti tambah hutang.'], merah: ['🔴 MERAH', 'Bahaya. Mulakan pelan penyelamat dalam ebook percuma anda (Bab 5).'] };
const pct = n => (Math.round(n * 10) / 10).toFixed(1) + '%';
const adaGaji = sm => !!sm && Number(sm.pendapatan) > 0;
const adaSpekar = sm => !!sm && Array.isArray(sm.spekar) && sm.spekar.length > 0;
const adaCbm = sm => !!sm && !!sm.cbm && !!sm.cbm.tarikh;

// Ulasan automatik Semakan Gaji
function ulasanGaji(sm, k) {
  const u = [];
  const potPct = k.A ? k.potongan / k.A * 100 : 0;
  u.push(k.pSlip < 40
    ? `Gaji bersih dalam slip ${pct(k.pSlip)} – <b>bawah had 40%</b>. Potongan baru melalui gaji tidak akan diluluskan.`
    : `Gaji bersih dalam slip ${pct(k.pSlip)} – lepas had 40% di atas kertas.`);
  if (potPct >= 50) u.push(`Potongan dalam slip sudah ${pct(potPct)} daripada pendapatan. Elak overlap dan pinjaman baru.`);
  if (k.C > 0) {
    const luar = [['ansuran kereta', sm.kereta], ['kad kredit', sm.kadKredit], ['PayLater', sm.payLater], ['lain-lain', sm.lainLuar]].filter(x => Number(x[1]) > 0).sort((a, b) => b[1] - a[1]);
    u.push(`Hutang luar slip ${rm(k.C)} sebulan (${pct(k.C / k.A * 100)} pendapatan) menjadikan gaji bersih <b>sebenar ${pct(k.pSebenar)}</b>. Terbesar: ${luar[0][0]} ${rm(luar[0][1])}.`);
  }
  u.push(`Zon ${ZON[k.zon][0]} – ${ZON[k.zon][1]}`);
  if (Number(sm.kadKredit) + Number(sm.payLater) > 0) u.push('Langsaikan kad kredit & PayLater dahulu – kadar faedahnya paling tinggi.');
  if (k.D < 1500) u.push(`Baki ${rm(k.D)} sebulan untuk makan, minyak, bil & anak sangat ketat. Bina dana kecemasan kecil dahulu.`);
  return u;
}

// SPEKAR: MM/YYYY → indeks bulan; 9999 = sampai pencen
const bulanIdx = t => { const m = String(t || '').match(/^(\d{1,2})\/(\d{4})$/); return m ? Number(m[2]) * 12 + Number(m[1]) - 1 : null; };
const sampaiPencen = t => /9999/.test(String(t || ''));
const fmtAkhir = t => sampaiPencen(t) ? 'Sampai pencen' : (t || '-');
const kini = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };
function tahunLahir(ic) {
  if (!ic || ic.length !== 12) return null;
  const yy = Number(ic.slice(0, 2)), now = new Date().getFullYear() % 100;
  return (yy > now ? 1900 : 2000) + yy;
}
function kiraSpekar(list, ic) {
  const n = kini(), lahir = tahunLahir(ic);
  const rows = (list || []).map(r => {
    const akhir = bulanIdx(r.akhir), pencen = sampaiPencen(r.akhir);
    const aktif = pencen || akhir == null || akhir >= n;
    const baki = !pencen && akhir != null && aktif ? akhir - n + 1 : null;
    return { ...r, nama: KOD[String(r.kod || '').toUpperCase()] || r.nama || 'Kod tidak dikenali', aktif, pencen, baki,
      anggaran: r.jenis === 'Pinjaman' && baki ? baki * Number(r.jumlah || 0) : 0,
      umurTamat: lahir && akhir != null && !pencen ? Math.floor(akhir / 12) - lahir : null };
  });
  const aktif = rows.filter(r => r.aktif);
  const pinjaman = aktif.filter(r => r.jenis === 'Pinjaman');
  return { rows, aktif, pinjaman, jumlah: aktif.reduce((a, r) => a + Number(r.jumlah || 0), 0),
    anggaran: pinjaman.reduce((a, r) => a + r.anggaran, 0), lahir,
    terlewat: pinjaman.filter(r => r.baki).sort((a, b) => b.baki - a.baki)[0] || null };
}
function ulasanSpekar(s, sm) {
  const u = [];
  u.push(`Jumlah potongan ANGKASA aktif <b>${rm(s.jumlah)}</b> sebulan daripada ${new Set(s.aktif.map(r => r.nama)).size} organisasi.`);
  if (adaGaji(sm)) u.push(`Ini ${pct(s.jumlah / Number(sm.pendapatan) * 100)} daripada jumlah pendapatan.`);
  if (s.pinjaman.length) {
    u.push(`${s.pinjaman.length} pinjaman aktif, anggaran baki keseluruhan ~${rm(s.anggaran)} (bayaran bulanan × bulan berbaki).`);
    const t = s.terlewat;
    if (t) u.push(`Pinjaman paling lama: ${esc(t.nama)} tamat ${t.akhir} (${t.baki} bulan lagi${t.umurTamat ? `, umur ~${t.umurTamat}` : ''}).`);
    s.pinjaman.filter(r => r.umurTamat && r.umurTamat >= 60).forEach(r => u.push(`⚠️ ${esc(r.nama)} tamat selepas umur pencen (${r.umurTamat}). Pendapatan pencen lebih rendah – rancang langsai awal.`));
  }
  const tamatPinjam = s.rows.filter(r => !r.aktif && r.jenis === 'Pinjaman');
  const ov = [...new Set(s.pinjaman.filter(r => tamatPinjam.some(x => x.nama === r.nama)).map(r => r.nama))];
  ov.forEach(n => u.push(`Ada pinjaman lama yang sudah tamat dan pinjaman baru dengan ${esc(n)} – kemungkinan <b>overlap</b>. Semak jumlah sebenar yang dibayar.`));
  const pencen = s.aktif.filter(r => r.pencen);
  if (pencen.length) u.push(`${pencen.length} potongan sampai pencen (${rm(pencen.reduce((a, r) => a + Number(r.jumlah || 0), 0))} sebulan) – yuran/simpanan.`);
  return u;
}
const senaraiUlasan = u => `<ul class="ulasan">${u.map(x => `<li>${x}</li>`).join('')}</ul>`;

// ---------- rangka halaman ----------
const T0 = performance.now(), STANDALONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function tutupSplash() {
  const s = document.getElementById('splash'); if (!s || s.dataset.t) return; s.dataset.t = 1;
  if (!STANDALONE) return s.remove();
  setTimeout(() => { s.classList.add('hilang'); setTimeout(() => s.remove(), 500); }, Math.max(0, 1200 - (performance.now() - T0)));
}
function paint({ title, body, back, cls = '', bare = false }) {
  const f = flash; flash = null; tutupSplash();
  document.body.className = cls;
  $app.innerHTML = bare ? body : `
<header class="top">
  ${back ? `<a class="bk" href="${esc(back)}" aria-label="Kembali">‹</a>` : '<img class="lg" src="icon.svg?v=2" alt="">'}
  <span class="tt">${esc(title)}</span>
  ${me ? `<span class="tr">
    ${isStaf(me) ? '<a class="chip" href="#/admin">Admin</a>' : isEjen(me) ? '<a class="chip" href="#/admin">Panel Ejen</a>' : ''}
    <button class="chip o" data-act="logout">Keluar</button></span>` : ''}
</header>
<main>
${f ? `<div class="flash ${esc(f.type)}">${esc(f.msg)}</div>` : ''}
${body}
</main>`;
  window.scrollTo(0, 0);
  pasang();
  if (kunciTunda) { const apa = kunciTunda; kunciTunda = null; ACTS.kunci({ apa }); }
}

// ---------- router ----------
const ROUTES = [];
const r = (pat, fn, guard = 'login') => ROUTES.push({ re: new RegExp('^' + pat.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn, guard });
let seq = 0;
let bersih = null; // fungsi kemas (cth tutup pembaca)
async function route() {
  const my = ++seq;
  if (bersih) { bersih(); bersih = null; }
  document.querySelector('.modal')?.remove();
  const h = (location.hash || '#/').slice(1) || '/';
  const [path, qs] = h.split('?');
  const q = Object.fromEntries(new URLSearchParams(qs || ''));
  if (!DB.dikonfigur) return paint({ title: CFG.namaApps, body: '<div class="card">Firebase belum ditetapkan. Isi <b>firebase-config.js</b>.</div>' });
  for (const rt of ROUTES) {
    const m = path.match(rt.re);
    if (!m) continue;
    if (rt.guard !== 'awam' && rt.guard !== 'lengkap' && !me) return go(DB.auth.currentUser ? '#/lengkap' : '#/login');
    if (me?.role === 'calon' && rt.guard !== 'awam') return paint(halamanCalon());
    if (rt.guard === 'staf' && !isStaf(me)) return go('#/');
    if (rt.guard === 'kerja' && !isKerja(me)) return go('#/');
    if (rt.guard === 'admin' && !isAdmin(me)) return go(isKerja(me) ? '#/admin' : '#/');
    const main = $app.querySelector('main'); if (main) main.style.opacity = .5;
    // Pengawas: jika sambungan tersangkut (cth iPhone selepas lama dibiar), jangan biar skrin pudar tanpa penjelasan
    const pengawas = setTimeout(() => {
      if (my !== seq) return;
      const mn = $app.querySelector('main'); if (!mn) return;
      mn.style.opacity = 1;
      if (!mn.querySelector('.flash.lambat')) mn.insertAdjacentHTML('afterbegin', `<div class="flash err lambat">⏳ Sambungan internet perlahan. <a href="#" data-act="cubaLagi"><b>Tekan untuk cuba semula</b></a></div>`);
      window.scrollTo(0, 0);
    }, 10000);
    try {
      const out = await rt.fn({ ...m.groups }, q);
      if (my === seq && out && out.body !== undefined) paint(out);
    } catch (e) {
      console.error(e);
      if (my === seq) paint({ title: 'Ralat', back: '#/', body: `<div class="flash err">${esc(DB.mesejRalat(e))}</div>` });
    } finally { clearTimeout(pengawas); if (my === seq) { const mn = $app.querySelector('main'); if (mn && mn.style.opacity === '0.5') mn.style.opacity = 1; } }
    return;
  }
  go(me ? '#/' : '#/login');
}

// ---------- borang & butang ----------
const FORMS = {}, ACTS = {};
function pasang() {
  $app.querySelectorAll('form[data-f]').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    if (f.dataset.confirm && !confirm(f.dataset.confirm)) return;
    const btn = f.querySelector('button[type=submit],button:not([type])');
    if (btn) { btn.disabled = true; btn.dataset.t = btn.textContent; btn.textContent = 'Sila tunggu…'; }
    try { await FORMS[f.dataset.f](Object.fromEntries(new FormData(f)), f); }
    catch (err) {
      console.error(err);
      if (btn) { btn.disabled = false; btn.textContent = btn.dataset.t; }
      const m = $app.querySelector('main'); m?.querySelector('.flash')?.remove();
      m?.insertAdjacentHTML('afterbegin', `<div class="flash err">${esc(DB.mesejRalat(err))}</div>`); window.scrollTo(0, 0);
    }
  }));
  $app.querySelectorAll('[data-kira]').forEach(f => { const up = () => kiraLangsung(f); f.addEventListener('input', up); up(); });
  $app.querySelectorAll('[data-cari]').forEach(i => i.addEventListener('input', () => {
    const t = i.value.toLowerCase().trim();
    $app.querySelectorAll(i.dataset.cari).forEach(el => { el.hidden = t && !el.dataset.teks.includes(t); });
  }));
}
document.addEventListener('click', async e => {
  const a = e.target.closest('[data-act]');
  if (!a) return;
  e.preventDefault();
  if (a.dataset.confirm && !confirm(a.dataset.confirm)) return;
  try { await ACTS[a.dataset.act](a.dataset, a); } catch (err) { console.error(err); alert(DB.mesejRalat(err)); }
});
ACTS.logout = () => DB.logout();
// Kembali ke apps selepas skrin dikunci / tukar aplikasi: muat semula halaman yang tersangkut
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && $app.querySelector('main')?.style.opacity === '0.5') route(); });
ACTS.tutupModal = () => document.querySelector('.modal')?.remove();

function modal(html) {
  document.querySelector('.modal')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" onclick="if(event.target===this)this.remove()"><div class="mbox">${html}
  <button class="btn o" data-act="tutupModal">Tutup</button></div></div>`);
}
// Mesej bila tekan sesuatu yang dikunci
ACTS.kunci = ({ apa }) => {
  const tamat = me?.akses === 'bayar' && !bayarAktif(me) ? `<p class="small warn">Akses bayaran anda telah tamat pada <b>${tarikh(me.aksesHingga)}</b>.</p>` : '';
  const pesan = `Salam, saya ${me?.nama || ''} (${icTersembunyi(me?.ic)}). Saya berminat`;
  const waTakaful = waLink(`${pesan} untuk subscribe plan takaful supaya dapat akses penuh ${CFG.namaApps}.`);
  const waBayar = waLink(`${pesan} untuk bayar RM${HARGA} akses ${CFG.namaApps} selama setahun.`);
  modal(`<div class="mic">🔒</div>
  <h3>${esc(apa || 'Kandungan ini dikunci')}</h3>${tamat}
  <p>Maaf, anda belum subscribe mana-mana <b>plan takaful</b> lagi.</p>
  <p>Jika nak, sila <b>subscribe sekali sahaja</b> atau <b>bayar RM${HARGA}</b> untuk akses selama <b>setahun</b>.</p>
  <ul class="ul">
    <li>Buku Digital Premium (semua ebook premium)</li><li>Apps Kewangan Anda</li><li>Info Tax</li><li>Tax Saya (kalkulator cukai)</li><li>Simpan resit cukai</li><li>Perlindungan Saya (jurang perlindungan keluarga)</li><li>Pencen Saya (anggaran pencen & ganjaran)</li><li>Polisi Takaful Saya (manfaat polisi & amanah untuk waris)</li><li>Ebook Snowball & Avalanche + kalkulator Rancang Bebas Hutang</li>
  </ul>
  ${waTakaful ? `<a class="btn" href="${esc(waTakaful)}" target="_blank" rel="noopener">Saya nak subscribe plan takaful</a>` : ''}
  ${CFG.pautanBayar ? `<a class="btn gold" href="${esc(CFG.pautanBayar)}" target="_blank" rel="noopener">Bayar RM${HARGA} (akses 1 tahun)</a>`
    : waBayar ? `<a class="btn gold" href="${esc(waBayar)}" target="_blank" rel="noopener">Bayar RM${HARGA} (akses 1 tahun)</a>` : ''}
  ${!waTakaful && !CFG.pautanBayar ? '<p class="small muted">Sila hubungi penceramah / pegawai anda untuk maklumat lanjut.</p>' : ''}`);
};
ACTS.fwd = () => {
  const wa = waLink(`Salam, saya ${me?.nama || ''}. Saya berminat nak tahu tentang polisi takaful bersama FWD Takaful.`);
  modal(`<div class="mic">🛡️</div><h3>Polisi Takaful bersama FWD Takaful</h3>
  <p>Butiran pelan akan dikongsi di sini tidak lama lagi.</p>
  ${wa ? `<a class="btn" href="${esc(wa)}" target="_blank" rel="noopener">Tanya melalui WhatsApp</a>` : ''}`);
};
ACTS.kunciPercuma = () => modal(`<div class="mic">📝</div><h3>Ebook percuma belum dibuka</h3>
  <p>Ebook percuma dibuka selepas <b>semakan gaji</b> anda direkod oleh penceramah.</p>
  <p class="small muted">Sila jumpa penceramah taklimat dan berikan No. IC anda: <b>${esc(fmtIc(me?.ic))}</b>. Selepas disemak, muat semula apps ini.</p>`);

// ================= AUTH =================
r('/login', () => me ? go('#/') : ({ title: CFG.namaApps, body: `
<div class="hero"><img src="icon.svg?v=2" alt=""><h1>${esc(CFG.namaApps)}</h1><p>Ebook & semakan kewangan untuk peserta taklimat penjawat awam.</p></div>
<form data-f="login" class="card">
  <h2>Log Masuk</h2>
  <label for="email">Email</label><input id="email" name="email" type="email" required autocomplete="email">
  <label for="password">Kata laluan</label><input id="password" name="password" type="password" required minlength="6" autocomplete="current-password">
  <button class="btn">LOG MASUK</button>
</form>
<p class="center small">Belum ada akaun? <b>Imbas QR semasa taklimat</b> untuk mendaftar.<br><a href="#" data-act="lupa">Lupa kata laluan?</a></p>
<p class="center small">Ejen takaful? <a href="#/daftar-ejen"><b>Daftar sebagai ejen</b></a></p>` }), 'awam');

// ================= EJEN (DOWNLINE): DAFTAR & MENUNGGU KELULUSAN =================
r('/daftar-ejen', () => me ? go('#/') : ({ title: 'Daftar Ejen', back: '#/login', body: `
<form data-f="daftarEjen" class="card">
  <h2>Daftar sebagai Ejen</h2>
  <p class="small muted">Untuk ejen takaful dalam pasukan. Selepas leader luluskan, anda dapat <b>Panel Ejen</b> (client sendiri, QR sendiri) dan <b>APA</b>.</p>
  <label for="e-nama">Nama penuh</label><input id="e-nama" name="nama" required minlength="2" maxlength="100" autocomplete="name">
  <label for="e-ic">No. IC</label><input id="e-ic" name="ic" required inputmode="numeric" placeholder="cth 900101-01-1234" maxlength="14">
  <label for="e-tel">No. telefon (WhatsApp client akan ke nombor ini)</label><input id="e-tel" name="telefon" type="tel" required inputmode="tel" placeholder="cth 0123456789">
  <div class="two"><div><label for="e-kod">Kod ejen</label><input id="e-kod" name="kod" maxlength="30"></div>
    <div><label for="e-up">Direkrut oleh</label><input id="e-up" name="perekrut" maxlength="80" placeholder="nama upline"></div></div>
  <label for="e-email">Email</label><input id="e-email" name="email" type="email" required autocomplete="email">
  <label for="e-pw">Kata laluan</label><input id="e-pw" name="password" type="password" required minlength="6" autocomplete="new-password">
  <label for="e-pw2">Ulang kata laluan</label><input id="e-pw2" name="password2" type="password" required minlength="6" autocomplete="new-password">
  <button class="btn gold">DAFTAR EJEN</button>
</form>
<p class="center small">Sudah ada akaun? <a href="#/login"><b>Log masuk</b></a></p>` }), 'awam');
FORMS.daftarEjen = async v => {
  const ic = digit(v.ic), telefon = digit(v.telefon);
  if (ic.length !== 12) throw { mesej: 'No. IC mesti 12 digit.' };
  if (telefon.length < 9 || telefon.length > 13) throw { mesej: 'No. telefon tidak sah.' };
  if (v.password !== v.password2) throw { mesej: 'Kata laluan tidak sama.' };
  menungguDaftar = true;
  try { await DB.daftarEjen({ nama: v.nama.trim(), ic, telefon, kod: (v.kod || '').trim(), perekrut: (v.perekrut || '').trim(), email: v.email.trim(), password: v.password }); }
  finally { menungguDaftar = false; }
  await muatMe(); go('#/');
};
const halamanCalon = () => ({ title: CFG.namaApps, body: `<div class="card center"><div class="mic">⏳</div><h2>Menunggu kelulusan</h2>
  <p>Hai <b>${esc(me.nama)}</b>, pendaftaran ejen anda telah diterima.</p>
  <p class="small">Leader perlu luluskan sebelum anda boleh guna Panel Ejen & APA. Buka semula apps selepas diluluskan.</p>
  <button class="btn o" data-act="cubaLagi">Semak semula</button></div>
<p class="center"><a href="#" data-act="logout">Log keluar</a></p>` });
ACTS.cubaLagi = async () => { await muatMe().catch(() => {}); route(); };

r('/daftar', async () => {
  if (me) return go('#/');
  if (await DB.adaAdmin().catch(() => true)) return { title: CFG.namaApps, back: '#/login', body: `<div class="card center"><div class="mic">📱</div><h2>Pendaftaran melalui QR</h2>
    <p>Pendaftaran ${esc(CFG.namaApps)} dibuat dengan <b>mengimbas QR</b> semasa taklimat. Selepas diluluskan, anda akan menerima pautan untuk menetapkan kata laluan melalui WhatsApp.</p>
    <a class="btn o" href="#/login">Log masuk</a></div>` };
  return { title: CFG.namaApps, back: '#/login', body: `
<form data-f="daftar" class="card">
  <h2>Daftar Akaun</h2>
  <p class="small muted">Untuk peserta taklimat. Akses <b>percuma</b> – ebook percuma dibuka selepas semakan dengan penceramah.</p>
  <label for="nama">Nama penuh</label><input id="nama" name="nama" required minlength="2" maxlength="100" autocomplete="name">
  <label for="telefon">No. telefon</label><input id="telefon" name="telefon" type="tel" required inputmode="tel" placeholder="cth 0123456789" autocomplete="tel">
  <label for="email">Email</label><input id="email" name="email" type="email" required autocomplete="email">
  <label for="ic">No. IC</label><input id="ic" name="ic" required inputmode="numeric" placeholder="cth 900101-01-1234" maxlength="14">
  <label for="jawatan">Jawatan</label><input id="jawatan" name="jawatan" required maxlength="100" placeholder="cth Guru DG41">
  <label for="agensi">Agensi / Jabatan</label><input id="agensi" name="agensi" required maxlength="150" placeholder="cth SK Taman Merdeka">
  <label for="password">Kata laluan</label><input id="password" name="password" type="password" required minlength="6" autocomplete="new-password">
  <label for="password2">Ulang kata laluan</label><input id="password2" name="password2" type="password" required minlength="6" autocomplete="new-password">
  <button class="btn">DAFTAR</button>
</form>
<p class="center">Sudah ada akaun? <a href="#/login"><b>Log masuk</b></a></p>` };
}, 'awam');

FORMS.login = async v => { await DB.login(v.email.trim(), v.password); };
// Akaun Firebase sudah wujud (cth apps Taklimat Agensi) tetapi belum ada profil apps ini
r('/lengkap', async () => {
  if (me) return go('#/');
  if (!DB.auth.currentUser) return go('#/login');
  if (await DB.adaAdmin().catch(() => true)) return { title: CFG.namaApps, body: `<div class="card center"><div class="mic">📱</div><h2>Akaun belum didaftarkan</h2>
    <p>Akaun <b>${esc(DB.auth.currentUser.email)}</b> belum didaftarkan dalam ${esc(CFG.namaApps)}.</p>
    <p class="small">Pendaftaran melalui <b>QR semasa taklimat</b>. Jika anda sudah menerima pautan pengaktifan melalui WhatsApp, buka pautan tersebut.</p></div>
    <p class="center"><a href="#" data-act="logout">Log keluar</a></p>` };
  return { title: CFG.namaApps, body: `
<form data-f="lengkap" class="card">
  <h2>Lengkapkan Maklumat</h2>
  <p class="small muted">Akaun <b>${esc(DB.auth.currentUser.email)}</b> belum ada maklumat untuk apps ini. Isi sekali sahaja.</p>
  <label for="nama">Nama penuh</label><input id="nama" name="nama" required minlength="2" maxlength="100" autocomplete="name">
  <label for="telefon">No. telefon</label><input id="telefon" name="telefon" type="tel" required inputmode="tel" placeholder="cth 0123456789">
  <label for="ic">No. IC</label><input id="ic" name="ic" required inputmode="numeric" placeholder="cth 900101-01-1234" maxlength="14">
  <label for="jawatan">Jawatan</label><input id="jawatan" name="jawatan" required maxlength="100">
  <label for="agensi">Agensi / Jabatan</label><input id="agensi" name="agensi" required maxlength="150">
  <button class="btn">SIMPAN</button>
</form>
<p class="center"><a href="#" data-act="logout">Log keluar</a></p>` };
}, 'lengkap');
FORMS.lengkap = async v => {
  const ic = digit(v.ic), telefon = digit(v.telefon);
  if (ic.length !== 12) throw { mesej: 'No. IC mesti 12 digit.' };
  if (telefon.length < 9 || telefon.length > 13) throw { mesej: 'No. telefon tidak sah.' };
  await DB.buatProfil(DB.auth.currentUser, { nama: v.nama.trim(), telefon, ic, jawatan: v.jawatan.trim(), agensi: v.agensi.trim() });
  await muatMe();
  setFlash(isAdmin(me) ? 'Maklumat disimpan. Anda pendaftar pertama – anda ialah ADMIN.' : 'Maklumat disimpan. Selamat datang!');
  go('#/');
};
FORMS.daftar = async v => {
  const ic = digit(v.ic), telefon = digit(v.telefon);
  if (ic.length !== 12) throw { mesej: 'No. IC mesti 12 digit.' };
  if (telefon.length < 9 || telefon.length > 13) throw { mesej: 'No. telefon tidak sah.' };
  if (v.password !== v.password2) throw { mesej: 'Kata laluan tidak sama.' };
  menungguDaftar = true;
  try {
    await DB.daftar({ nama: v.nama.trim(), telefon, email: v.email.trim(), ic, jawatan: v.jawatan.trim(), agensi: v.agensi.trim(), password: v.password });
  } finally { menungguDaftar = false; }
  await muatMe();
  setFlash(isAdmin(me) ? 'Akaun dicipta. Anda pendaftar pertama – anda ialah ADMIN.' : 'Pendaftaran berjaya. Selamat datang!');
  go('#/');
};
ACTS.lupa = async () => {
  const e = prompt('Masukkan email akaun anda:');
  if (!e) return;
  await DB.resetPassword(e.trim());
  alert('Pautan tetapan semula kata laluan telah dihantar ke email anda.');
};

// ================= DASHBOARD PESERTA =================
const kulit = (e, { kunci, label, lebar }) => `
<a class="ebk${kunci ? ' kunci' : ''}${lebar ? ' lebar' : ''}" href="${kunci ? '#' : `#/baca/${esc(e.id)}`}" ${kunci ? `data-act="${kunci}" data-apa="${esc(e.tajuk)}"` : ''}>
  <span class="cv">${e.cover ? `<img src="${e.cover}" alt="" draggable="false">` : '<span class="nocv">📘</span>'}${kunci ? '<span class="lk">🔒</span>' : ''}</span>
  <b>${esc(e.tajuk)}</b>
  <span class="s">${label}</span>
</a>`;

r('/', async () => {
  const penuh = aksesPenuh(me), sen = p => p.catch(e => { console.warn(e); return null; });
  const [ebooks, sm, ann, resit, lind, txs, log] = await Promise.all([DB.semuaEbook(), me.ic ? sen(DB.getSemakan(me.ic)) : null,
    sen(DB.pengumuman()), sen(DB.resitSenarai(me.id)), penuh ? sen(DB.lindung(me.id)) : null, penuh ? sen(DB.taxSaya(me.id)) : null, sen(DB.mataLog(me.id))]);
  const mata = mataTahun(log || []);
  semakan = sm;
  const siap = ebooks.filter(e => e.siap);
  const percuma = siap.filter(e => e.percuma), premium = siap.filter(e => !e.percuma);
  const k = adaGaji(sm) ? kira(sm) : null;
  const sp = adaSpekar(sm) ? kiraSpekar(sm.spekar, me.ic) : null;
  const cb = adaCbm(sm) ? sm.cbm : null, cbA = cb ? analisisCbm(cb) : null;
  const badge = me.akses === 'klien' ? '<span class="pill g">KLIEN TAKAFUL</span>'
    : bayarAktif(me) ? `<span class="pill g">AKSES PENUH · hingga ${tarikh(me.aksesHingga)}</span>`
    : isKerja(me) ? `<span class="pill b">${me.role.toUpperCase()}</span>` : '<span class="pill">AKSES PERCUMA</span>';
  return { title: CFG.namaApps, body: `${bannerHtml({ ann: clientEjen() ? null : ann, resit: resit || [], penuh, mata: clientEjen() ? 0 : mata })}${kadPasang()}
${isEjen(me) ? `<a class="bt bt-ejen satu" href="#/admin"><span class="ri">🧑‍💼</span><span class="tx"><b>PANEL EJEN</b><span class="s">Client saya · Semakan · Kelulusan · QR · APA</span></span><span class="ra">›</span></a>` : ''}
<section class="card profil">
  <div class="row1"><h2>Maklumat Saya</h2>${badge}</div>
  <dl>
    <dt>Nama</dt><dd>${esc(me.nama)}</dd>
    <dt>No. tel</dt><dd>${esc(me.telefon)}</dd>
    <dt>Email</dt><dd>${esc(me.email)}</dd>
    <dt>No. IC</dt><dd>${esc(fmtIc(me.ic))}</dd>
    <dt>Jawatan</dt><dd>${esc(me.jawatan)}</dd>
    <dt>Agensi</dt><dd>${esc(me.agensi)}</dd>
  </dl>
  <a class="small" href="#/profil">Kemas kini maklumat</a>
</section>
${langkahHtml({ sm, k, cb, cbA, penuh, percuma, lind, resit: resit || [], txs })}

<div class="duo">
  <section class="card kotak">
    <h3>1 · Semakan Gaji</h3>
    ${k ? `<a class="sm-ring z-${k.zon}" href="#/semakan">
        <span class="big">${pct(k.pSebenar)}</span><span class="s">gaji bersih sebenar</span>
        <span class="zon">${ZON[k.zon][0]}</span></a>
      <div class="kv"><span>Slip gaji</span><b>${pct(k.pSlip)}</b></div>
      <div class="kv"><span>Bersih sebenar</span><b>${rm(k.D)}</b></div>
      <a class="btn sm" href="#/semakan">Lihat ulasan</a>`
    : `<div class="belum">⏳<p><b>Belum disemak</b></p><p class="small muted">Bawa slip gaji kepada penceramah.</p></div>`}
  </section>
  <section class="card kotak">
    <h3>2 · SPEKAR</h3>
    ${sp ? `<a class="sm-ring sp" href="#/laporan/spekar">
        <span class="big">${rm(sp.jumlah)}</span><span class="s">potongan ANGKASA sebulan</span></a>
      <div class="kv"><span>Potongan aktif</span><b>${sp.aktif.length}</b></div>
      <div class="kv"><span>Pinjaman aktif</span><b>${sp.pinjaman.length}</b></div>
      <a class="btn sm" href="#/laporan/spekar">Lihat laporan</a>`
    : `<div class="belum">⏳<p><b>Belum disemak</b></p><p class="small muted">Penceramah akan semak SPEKAR anda.</p></div>`}
  </section>
</div>

<section class="card kotak cbmk">
  <h3>3 · Semakan CBM Anda</h3>
  ${cb ? `<a class="cbm-in" href="#/laporan/cbm">
      <span class="g">${meter(cb.skor, 230)}</span>
      <span class="t"><span class="pill" style="background:${TAHAP_CBM[cbA.tahap].c};color:#fff">${TAHAP_CBM[cbA.tahap].t}</span>
        <span class="small">${cb.skor != null ? `Skor <b>${cb.skor}</b> · ${esc(BAND.find(b => cb.skor >= b.min)?.t || '')}` : `Tiada skor: ${esc(SEBAB[cb.sebab]?.t || '-')}`}</span>
        <span class="tiny muted">${cbA.p.length} pinjaman · laporan ${esc(cb.tarikh)}</span>
        <span class="btn sm">Baca laporan saya</span></span></a>`
  : `<div class="belum">⏳<p><b>Belum disemak</b></p><p class="small muted">Bawa laporan CBM anda kepada penceramah.</p></div>`}
</section>

<section class="card">
  <h3>Ebook Percuma</h3>
  ${percuma.length ? percuma.map(e => kulit(e, { kunci: !sm && !penuh ? 'kunciPercuma' : '', label: !sm && !penuh ? 'Dibuka selepas semakan' : 'Baca sekarang ›', lebar: true })).join('')
    : '<p class="small muted">Belum ada ebook percuma.</p>'}
</section>

<a class="piramid-kad" href="#/piramid">
  <svg class="pk-pir" viewBox="0 0 60 54" aria-hidden="true">${['#1e3a8a', '#1769aa', '#0e8a80', '#3b8f2f', '#c08a12'].map((c, i) => {
    const yb = 52 - i * 10, yt = yb - 9, w = y => (y - 2) / 50 * 28;
    return `<path style="animation-delay:${i * .18}s" d="${i === 4 ? `M30 2 L${30 + w(yb)} ${yb} L${30 - w(yb)} ${yb}Z` : `M${30 - w(yt)} ${yt} L${30 + w(yt)} ${yt} L${30 + w(yb)} ${yb} L${30 - w(yb)} ${yb}Z`}" fill="${c}" stroke="#f3dc95" stroke-width=".8"/>`; }).join('')}</svg>
  <span class="tx"><small>EBOOK PERCUMA</small><b>PIRAMID KEWANGAN ISLAM</b><span class="hg">Cipta · Lindung · Kembang · Agih · Sucikan</span></span>
  <span class="ra">›</span>
</a>
<a class="scam-kad" href="#/scam">
  <svg class="sk-pr" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 6 C22 6 14 9 10 12 C10 32 18 46 30 54 C42 46 50 32 50 12 C46 9 38 6 30 6Z" fill="#c62828" stroke="#f3dc95" stroke-width="2"/><path d="M21 31 l6 6 l12 -13" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <span class="tx"><small>EBOOK PERCUMA</small><b>CARA KEBAL DARI SCAM</b><span class="hg">Emas · Pelaburan · Panggilan palsu · APK · 997</span></span>
  <span class="ra">›</span>
</a>
<a class="bt bt-biaya satu" href="${esc(waBiaya())}" target="_blank" rel="noopener">
  <span class="ri">💰</span><span class="tx"><b>Mohon Pembiayaan Peribadi</b><span class="s">Hubungi kami terus melalui WhatsApp</span></span><span class="ra">›</span>
</a>

${clientEjen() || isEjen(me) ? '' : `<a class="bt bt-ajak satu" href="#/ganjaran">
  <span class="ri">🎁</span><span class="tx"><b>Ajak Rakan & Ganjaran</b><span class="s">${mata ? `${mata} mata tahun ini · tebus hadiah` : 'Ajak rakan, kumpul mata, tebus hadiah'}</span></span><span class="ra">›</span>
</a>`}
<a class="bt bt-pakses satu${penuh ? '' : ' kunci'}" href="#/premium-akses">
  <span class="ri">⭐</span><span class="tx"><b>PREMIUM AKSES</b><span class="s">Khas untuk client takaful saya</span><span class="s s2">${penuh ? (me.akses === 'klien' ? '✅ Klien Takaful – akses tanpa had' : bayarAktif(me) ? `✅ AKTIF hingga ${tarikh(me.aksesHingga)}` : '✅ Akses penuh') : 'Lihat semua kemudahan premium'}</span></span><span class="ra">›</span>
</a>

<p class="tiny muted center">Ebook hanya boleh dibaca dalam apps ini. Tidak boleh dimuat turun atau dikongsi.</p>
${STANDALONE ? '' : '<p class="center small"><a href="#" data-act="caraPasang">📲 Pasang apps di telefon</a></p>'}` };
});

r('/premium-akses', () => {
  const penuh = aksesPenuh(me);
  const pesan = `Salam, saya ${me.nama} (${icTersembunyi(me.ic)}). Saya berminat`;
  const waTakaful = waLink(`${pesan} untuk subscribe plan takaful supaya dapat akses penuh ${CFG.namaApps}.`);
  const waBayar = waLink(`${pesan} untuk bayar RM${HARGA} akses ${CFG.namaApps} selama setahun.`);
  const tamat = me.akses === 'bayar' && !bayarAktif(me) ? `<p class="small warn">Akses bayaran anda telah tamat pada <b>${tarikh(me.aksesHingga)}</b>.</p>` : '';
  return { title: 'Premium Akses', back: '#/', body: `
<div class="card pa-hero${penuh ? ' aktif' : ''}"><span class="mic">⭐</span><h2>PREMIUM AKSES</h2><p class="small">Khas untuk client takaful saya</p>
  ${penuh ? `<p class="pa-status">${me.akses === 'klien' ? '✅ Klien Takaful – akses tanpa had' : bayarAktif(me) ? `✅ AKTIF hingga ${tarikh(me.aksesHingga)}` : '✅ Akses penuh'}</p>`
  : `${tamat}<div class="pa-kunci">🔒 Anda perlu <b>subscribe plan takaful</b> atau <b>bayar RM${HARGA}</b> (setahun) untuk akses semua kemudahan di bawah.</div>
  <div class="pa-btn">${waTakaful ? `<a class="btn" href="${esc(waTakaful)}" target="_blank" rel="noopener">Saya nak subscribe plan takaful</a>` : ''}${waBayar ? `<a class="btn gold" href="${esc(waBayar)}" target="_blank" rel="noopener">Bayar RM${HARGA} setahun</a>` : ''}</div>`}
</div>
${susunButang(BUTANG, penuh)}` };
});
r('/premium', async () => {
  if (kunciPenuh('Buku Digital Premium')) return;
  const premium = (await DB.semuaEbook()).filter(e => e.siap && !e.percuma);
  return { title: 'Buku Digital Premium', back: '#/premium-akses', body: `
<div class="card pr-hero"><span class="pill">📚 ${premium.length} buku</span><h2>Buku Digital Premium</h2><p class="small">Banyak buku digital untuk anda akses. Buku baharu ditambah dari semasa ke semasa.</p></div>
<div class="grid">${premium.map(e => kulit(e, { label: `${e.halaman} halaman` })).join('') || '<p class="small muted">Belum ada buku premium.</p>'}</div>
<p class="tiny muted center">Buku hanya boleh dibaca dalam apps ini. Tidak boleh dimuat turun atau dikongsi.</p>` };
});

r('/semakan', async () => {
  const sm = semakan || (await DB.getSemakan(me.ic));
  if (!adaGaji(sm)) return { title: 'Semakan Gaji', back: '#/', body: '<div class="card center">⏳<p><b>Belum disemak.</b></p><p class="small muted">Bawa slip gaji kepada penceramah taklimat.</p></div>' };
  const k = kira(sm);
  return { title: 'Semakan Gaji', back: '#/', body: `
<div class="card sm-head z-${k.zon}"><span class="zon">${ZON[k.zon][0]}</span><span class="big">${pct(k.pSebenar)}</span><span>gaji bersih sebenar</span><p class="small">${ZON[k.zon][1]}</p></div>
<div class="card"><h3>Ulasan</h3>${senaraiUlasan(ulasanGaji(sm, k))}</div>
${jadualSemakan(sm, k)}
${sm.catatan ? `<div class="card"><h3>Cadangan penceramah</h3><p class="pre">${esc(sm.catatan)}</p></div>` : ''}
<p class="tiny muted center">Disemak oleh ${esc(sm.penceramah || '-')} · ${tarikh(sm.updatedAt)}. Julat zon ialah panduan praktikal, bukan peraturan rasmi.</p>` };
});
const jadualSemakan = (sm, k) => `
<div class="card"><table class="tb">
  <tr><td>A · Jumlah pendapatan (gaji + elaun)</td><td>${rm(k.A)}</td></tr>
  <tr class="mu"><td>Potongan dalam slip</td><td>(${rm(k.potongan)})</td></tr>
  <tr><td>B · Gaji bersih dalam slip</td><td>${rm(k.B)}</td></tr>
  <tr class="mu"><td>Ansuran kereta (luar slip)</td><td>${rm(sm.kereta)}</td></tr>
  <tr class="mu"><td>Kad kredit</td><td>${rm(sm.kadKredit)}</td></tr>
  <tr class="mu"><td>PayLater</td><td>${rm(sm.payLater)}</td></tr>
  <tr class="mu"><td>Lain-lain luar slip</td><td>${rm(sm.lainLuar)}</td></tr>
  <tr><td>C · Jumlah luar slip</td><td>(${rm(k.C)})</td></tr>
  <tr class="tot"><td>D · Gaji bersih sebenar (B − C)</td><td>${rm(k.D)}</td></tr>
  <tr><td>% slip (B ÷ A)</td><td>${pct(k.pSlip)}</td></tr>
  <tr class="tot"><td>% sebenar (D ÷ A)</td><td>${pct(k.pSebenar)}</td></tr>
</table></div>`;

const jadualSpekar = (s, admin = false) => `
<div class="card scroll"><table class="tb sp">
  <tr class="hd"><td>Kod</td><td>Organisasi</td><td>Jumlah</td><td>Mula</td><td>Akhir</td>${admin ? '<td>Baki bln</td><td>Anggaran baki</td>' : ''}</tr>
  ${s.rows.map(r => `<tr class="${r.aktif ? '' : 'tamat'}"><td><b>${esc(r.kod)}</b></td><td>${esc(r.nama)}<div class="tiny muted">${esc(r.jenis || '')}${r.aktif ? '' : ' · tamat'}</div></td>
    <td>${rm(r.jumlah)}</td><td>${esc(r.mula || '-')}</td><td>${esc(fmtAkhir(r.akhir))}</td>
    ${admin ? `<td>${r.baki ?? '-'}</td><td>${r.anggaran ? rm(r.anggaran) : '-'}</td>` : ''}</tr>`).join('')}
  <tr class="tot"><td colspan="2">Jumlah potongan aktif</td><td>${rm(s.jumlah)}</td><td colspan="${admin ? 4 : 2}"></td></tr>
</table></div>`;
r('/spekar', () => go('#/laporan/spekar'));

// ================= LAPORAN BERGAMBAR (dalam apps sahaja, tiada muat turun) =================
const waPapar = () => { const x = '0' + digit(CFG.whatsapp).replace(/^60/, ''); return x.length > 3 ? `${x.slice(0, 3)}-${x.slice(3, 6)} ${x.slice(6)}` : ''; };
async function bina(jenis, sm, subjek) {
  const asas = { nama: subjek.nama, ic: subjek.ic, namaApps: CFG.namaApps, penulis: CFG.penulis, whatsapp: waPapar(),
    waUrl: waLink(`Salam, saya ${subjek.nama}. Saya nak bincang laporan semakan ${jenis.toUpperCase()} saya.`) };
  if (jenis === 'cbm') return adaCbm(sm) ? laporanCbm({ ...sm.cbm, ...asas }) : null;
  if (jenis === 'spekar' && adaSpekar(sm)) {
    return laporanSpekar(kiraSpekar(sm.spekar, subjek.ic), { ...asas, kini: kini(), gaji: adaGaji(sm) ? Number(sm.pendapatan) : null,
      tarikh: tarikh(sm.spekarAt || sm.updatedAt) });
  }
  return null;
}
const TAJUK_LAP = { cbm: 'Laporan Semakan CBM', spekar: 'Laporan Semakan SPEKAR' };
function paparLaporan(html, tajuk, back) {
  setTimeout(() => pasangLaporan(html), 0);
  return { bare: true, cls: 'baca lap', body: `
<header class="top"><a class="bk" href="${esc(back)}" aria-label="Tutup">‹</a><span class="tt">${esc(tajuk)}</span></header>
<div class="lapor" id="lapor"></div>
<p class="tiny center muted lapnota">Laporan ini untuk ${esc(me.nama)} sahaja. Tidak boleh dimuat turun atau dikongsi.</p>` };
}
function pasangLaporan(html) {
  const host = document.getElementById('lapor');
  if (!host || host.shadowRoot) return;
  const root = host.attachShadow({ mode: 'open' });
  const teks = esc(`${me.nama} · ${icTersembunyi(me.ic)} · ${me.telefon}`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="240"><text x="10" y="150" transform="rotate(-25 230 120)" font-family="sans-serif" font-size="15" font-weight="600" fill="rgba(20,33,61,0.09)">${teks}</text></svg>`;
  root.innerHTML = `<style>${LAP_CSS}${CSS_SP}.tera{background:url("data:image/svg+xml,${encodeURIComponent(svg)}") repeat}</style><div class="zoom">${html}</div>`;
  const z = root.querySelector('.zoom');
  const muat = () => { z.style.zoom = Math.min(1, (host.clientWidth - 4) / 794).toFixed(4); };
  muat(); window.addEventListener('resize', muat);
  root.addEventListener('contextmenu', e => e.preventDefault());
  root.addEventListener('dragstart', e => e.preventDefault());
  bersih = () => window.removeEventListener('resize', muat);
}
r('/laporan/:jenis', async ({ jenis }) => {
  if (!TAJUK_LAP[jenis]) return go('#/');
  const sm = await DB.getSemakan(me.ic).catch(() => null);
  const html = await bina(jenis, sm, me);
  if (!html) return { title: TAJUK_LAP[jenis], back: '#/', body: '<div class="card center">⏳<p><b>Belum disemak.</b></p><p class="small muted">Sila jumpa penceramah taklimat.</p></div>' };
  return paparLaporan(html, TAJUK_LAP[jenis], '#/');
});
r('/admin/laporan/:jenis/:ic', async ({ jenis, ic }) => {
  const [sm, p] = await Promise.all([DB.getSemakan(ic), DB.pesertaIkutIc(ic, isEjen(me) ? me.id : '').catch(() => null)]);
  const html = TAJUK_LAP[jenis] && await bina(jenis, sm, { nama: p?.nama || sm?.nama || 'Peserta', ic });
  if (!html) return { title: 'Laporan', back: `#/admin/semakan/${ic}`, body: '<div class="card">Belum ada data untuk laporan ini.</div>' };
  return paparLaporan(html, 'Pratonton · ' + TAJUK_LAP[jenis], `#/admin/semakan/${ic}`);
}, 'kerja');

r('/profil', () => ({ title: 'Maklumat Saya', back: '#/', body: `
<form data-f="profil" class="card">
  <label>Nama penuh</label><input name="nama" required value="${esc(me.nama)}">
  <label>No. telefon</label><input name="telefon" type="tel" required value="${esc(me.telefon)}">
  <label>Jawatan</label><input name="jawatan" required value="${esc(me.jawatan)}">
  <label>Agensi / Jabatan</label><input name="agensi" required value="${esc(me.agensi)}">
  <label>Email</label><input readonly value="${esc(me.email)}">
  <label>No. IC</label><input readonly value="${esc(fmtIc(me.ic))}">
  <p class="tiny muted">Email & No. IC tidak boleh diubah. Hubungi admin jika tersilap.</p>
  <button class="btn">SIMPAN</button>
</form>` }));
FORMS.profil = async v => {
  await DB.kemasProfil(me.id, { nama: v.nama.trim(), telefon: digit(v.telefon), jawatan: v.jawatan.trim(), agensi: v.agensi.trim() });
  await muatMe(); setFlash('Maklumat disimpan.'); go('#/');
};

// ================= RANCANG KEWANGAN (dikunci) =================
r('/rancang', () => {
  if (kunciPenuh('Apps Kewangan Anda')) return;
  return { bare: true, cls: 'penuh', body: `
<header class="top"><a class="bk" href="#/premium-akses" aria-label="Kembali">‹</a><span class="tt">Apps Kewangan Anda</span></header>
<iframe class="rframe" src="${esc(CFG.pautanRancang + (CFG.pautanRancang.includes('?') ? '&' : '?') + 'nama=' + encodeURIComponent(me.nama))}" title="Rancang Kewangan"></iframe>` };
});

// ================= PEMBACA EBOOK (dilindungi) =================
r('/baca/:id', async ({ id }) => {
  const e = await DB.getEbook(id);
  if (!e || !e.siap) return { title: 'Ebook', back: '#/', body: '<div class="card">Ebook tidak dijumpai.</div>' };
  const boleh = aksesPenuh(me) || (e.percuma && (semakan || await DB.getSemakan(me.ic).catch(() => null)));
  if (!boleh) { go('#/'); setTimeout(() => e.percuma ? ACTS.kunciPercuma() : ACTS.kunci({ apa: e.tajuk }), 50); return; }
  tandaBaca(e.id);
  const ar = `${e.w || 420} / ${e.h || 595}`;
  setTimeout(() => mulaPembaca(e), 0);
  return { bare: true, cls: 'baca', body: `
<header class="top"><a class="bk" href="#/" aria-label="Tutup">‹</a><span class="tt">${esc(e.tajuk)}</span><span class="tr tiny" id="pgn">1 / ${e.halaman}</span></header>
<div class="pembaca" id="pembaca">
  ${Array.from({ length: e.halaman }, (_, i) => `<div class="hal" data-n="${i + 1}" style="aspect-ratio:${ar}"><span class="ld">${i + 1}</span></div>`).join('')}
  <p class="tiny center muted">Hak cipta © ${esc(CFG.penulis)}. Dilesenkan kepada ${esc(me.nama)} sahaja.</p>
</div>` };
});

function tera(ctx, w, h) {
  const teks = `${me.nama} · ${icTersembunyi(me.ic)} · ${me.telefon}`;
  ctx.save();
  ctx.font = `600 ${Math.round(w / 34)}px system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(20,33,61,0.10)';
  ctx.translate(w / 2, h / 2); ctx.rotate(-Math.PI / 6);
  const step = Math.round(w / 4.2), lebar = ctx.measureText(teks).width + 60;
  for (let y = -h; y < h; y += step) for (let x = -w * 1.2 + ((y / step) % 2) * lebar / 2; x < w * 1.2; x += lebar) ctx.fillText(teks, x, y);
  ctx.restore();
  ctx.fillStyle = 'rgba(20,33,61,0.55)'; ctx.font = `${Math.round(w / 60)}px system-ui, sans-serif`; ctx.textAlign = 'center';
  ctx.fillText(`Dilesenkan kepada ${me.nama} (${me.email}). Dilarang kongsi / salin.`, w / 2, h - Math.round(w / 70));
}

function mulaPembaca(e) {
  const box = document.getElementById('pembaca');
  if (!box) return;
  const dimuat = new Set();
  const muat = async el => {
    const n = el.dataset.n;
    if (dimuat.has(n)) return; dimuat.add(n);
    try {
      const src = await DB.getHalaman(e.id, n);
      if (!src) throw new Error('tiada');
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0); tera(ctx, c.width, c.height);
        img.src = ''; // jangan simpan gambar asal dalam DOM
        el.replaceChildren(c);
      };
      img.src = src;
    } catch (err) { console.error(err); dimuat.delete(n); el.innerHTML = '<span class="ld">⚠︎ Gagal muat. Tatal semula.</span>'; }
  };
  const io = new IntersectionObserver(es => es.forEach(x => x.isIntersecting && muat(x.target)), { rootMargin: '1200px 0px' });
  const ioPg = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { const p = document.getElementById('pgn'); if (p) p.textContent = `${x.target.dataset.n} / ${e.halaman}`; } }), { threshold: 0.5 });
  box.querySelectorAll('.hal').forEach(h => { io.observe(h); ioPg.observe(h); });
  bersih = () => { io.disconnect(); ioPg.disconnect(); };
}

// ================= INFO TAX, KALKULATOR & SIMPAN RESIT (dikunci: klien / bayar) =================
let kunciTunda = null; // modal kunci dipapar selepas papan utama siap dilukis
const kunciPenuh = apa => { if (aksesPenuh(me)) return false; kunciTunda = apa; go('#/premium-akses'); return true; };
const rm0 = n => 'RM' + Math.round(Number(n) || 0).toLocaleString('en-MY');

r('/tax', () => {
  if (kunciPenuh('Info Tax')) return;
  const contoh = TAX.kalkulator({ gaji: 5000, elaun: 300, pencen: true, insurans: 2400, gayahidup: 2500, perubatan: 800, zakat: 300 });
  const maks = TAX.KADAR.at(-2)[0];
  return { title: 'Info Tax', back: '#/premium-akses', body: `
<div class="card taxhero"><span class="pill">TAHUN TAKSIRAN ${TAX.TT}</span><h2>Faham Cukai Pendapatan Anda</h2>
  <p class="small">Panduan ringkas untuk penjawat awam: bagaimana cukai dikira, apa yang boleh dituntut, dan dokumen yang perlu disimpan.</p>
  <div class="two"><a class="btn sm" href="#/tax-saya">🧮 Kira cukai saya</a><a class="btn sm gold" href="#/resit">📂 Simpan resit</a></div></div>

<div class="card"><h3>1 · Cukai dalam 1 minit</h3>
  <div class="aliran"><div><b>Pendapatan setahun</b><span>gaji + elaun + bonus</span></div><i>−</i>
  <div><b>Pelepasan</b><span>individu, insurans, perubatan…</span></div><i>=</i>
  <div><b>Pendapatan bercukai</b><span>× kadar cukai (0% – 30%)</span></div><i>−</i>
  <div><b>Rebat</b><span>RM400, zakat</span></div><i>=</i><div class="hj"><b>Cukai anda</b><span>dibayar melalui PCB (potongan gaji bulanan)</span></div></div>
  <div class="contoh-tax"><b>Contoh:</b> gaji RM5,000 + elaun RM300 sebulan, berpencen, insurans RM2,400, gaya hidup RM2,500, perubatan RM800, zakat RM300 setahun.
    <table class="tb"><tr><td>Pendapatan setahun</td><td>${rm(contoh.kasar)}</td></tr><tr><td>Tolak pelepasan</td><td>(${rm(contoh.pelepasan)})</td></tr>
    <tr><td>Pendapatan bercukai</td><td>${rm(contoh.bercukai)}</td></tr><tr><td>Cukai ikut kadar</td><td>${rm(contoh.sebelumRebat)}</td></tr>
    <tr><td>Tolak rebat zakat</td><td>(${rm(contoh.zakat + contoh.rebatDiri)})</td></tr><tr class="tot"><td>Cukai setahun</td><td>${rm(contoh.cukai)}</td></tr></table>
    <p class="tiny muted">Tanpa pelepasan tambahan & zakat, cukainya ${rm(contoh.cukai + contoh.jimat)}. Jimat <b>${rm(contoh.jimat)}</b>.</p></div>
</div>

<div class="card"><h3>2 · Kadar cukai (pemastautin)</h3>
  <div class="kadar">${TAX.KADAR.map(([atas, k], i) => { const bawah = i ? TAX.KADAR[i - 1][0] : 0; return `<div><span>${atas === Infinity ? `Atas ${rm0(bawah)}` : `${rm0(bawah + (i ? 1 : 0))} – ${rm0(atas)}`}</span><i><em style="width:${Math.max(4, k / 30 * 100)}%;background:hsl(${140 - k * 4.5},70%,45%)"></em></i><b>${k}%</b></div>`; }).join('')}</div>
  <p class="tiny muted">Kadar dikenakan berlapis: hanya bahagian pendapatan dalam setiap lapisan dikenakan kadar lapisan itu.</p></div>

<div class="card"><h3>3 · Rebat (tolak terus daripada cukai)</h3>
  <ul class="ul"><li><b>RM400</b> jika pendapatan bercukai RM35,000 ke bawah (+RM400 untuk pasangan dalam taksiran bersama).</li>
  <li><b>Zakat / fitrah</b>: tolak ringgit demi ringgit, sehingga jumlah cukai. Termasuk zakat melalui potongan gaji.</li></ul></div>

<div class="card"><h3>4 · Senarai pelepasan TT${TAX.TT}</h3>
  <p class="tiny muted">${esc(TAX.DISEMAK)}</p>
  <div class="pel">${TAX.PELEPASAN.filter(p => p.id !== 'lain').map(p => `<div class="pk${p.auto ? ' auto' : ''}">
    <div class="row1"><b>${esc(p.t)}</b><span class="had">${p.had ? rm0(p.had) : p.rebat ? 'Rebat' : p.potongan ? '≤10%' : ''}</span></div>
    <p>${esc(p.d)}</p>${p.dok ? `<p class="dok">📎 ${esc(p.dok)}</p>` : ''}
    <span class="tag">${p.auto ? 'Automatik / tiada resit' : 'Simpan resit'}</span></div>`).join('')}</div></div>

<div class="card"><h3>5 · Khas penjawat awam</h3>
  <ul class="ul"><li>Cukai dipotong setiap bulan melalui <b>PCB / MTD</b>. e-Filing menentukan sama ada anda kurang bayar atau dapat bayaran balik.</li>
  <li>Penjawat awam <b>berpencen</b> tidak mencarum KWSP, jadi pelepasan insurans hayat / takaful boleh dituntut <b>sehingga RM7,000</b>.</li>
  <li>Dapatkan <b>Borang EA</b> daripada jabatan sebelum mengisi e-Filing.</li></ul></div>

<div class="card"><h3>6 · Tarikh penting</h3>
  <div class="tkh"><div><b>30 Apr</b><span>Tarikh akhir Borang BE (+15 hari untuk e-Filing)</span></div>
  <div><b>31 Dis</b><span>Perbelanjaan mesti dibuat dalam tahun taksiran untuk dituntut</span></div>
  <div><b>7 tahun</b><span>Tempoh wajib simpan resit & dokumen sokongan</span></div></div></div>

<div class="card"><h3>7 · Kesilapan biasa (punca audit)</h3>
  <ul class="ul"><li>Tuntut tanpa resit, atau resit bukan atas nama sendiri.</li><li>Tuntut melebihi had pelepasan.</li>
  <li>Tuntut gajet / gim untuk orang lain di bawah gaya hidup diri.</li><li>Lupa tuntut zakat potongan gaji sebagai rebat.</li>
  <li>Isytihar insurans perubatan dalam ruangan insurans hayat (atau sebaliknya).</li></ul></div>
<p class="tiny muted center">Panduan umum, bukan nasihat cukai rasmi. Rujuk hasil.gov.my untuk pengesahan.</p>` };
});

// ---- Kalkulator ----
const KAL_MEDAN = [['insurans', 'Insurans hayat / takaful (setahun)'], ['insurans_med', 'Insurans pendidikan & perubatan'], ['perubatan', 'Perubatan diri / pasangan / anak'],
  ['ibubapa', 'Perubatan ibu bapa'], ['gayahidup', 'Gaya hidup (gajet, buku, internet)'], ['sukan', 'Sukan'], ['pendidikan', 'Yuran pendidikan sendiri'],
  ['taska', 'Taska / tadika'], ['sspn', 'SSPN (simpanan bersih)'], ['prs', 'PRS'], ['perkeso', 'PERKESO'], ['lain', 'Pelepasan lain'], ['derma', 'Derma diluluskan'], ['zakat', 'Zakat / fitrah']];
const PERIBADI = ['gaji', 'bonus', 'pencen', 'pasangan', 'anak', 'anakIpt'];
async function taxSayaMuat() {
  try { const x = await DB.taxSaya(me.id); if (x) return x; } catch (e) { console.warn(e); }
  try { return JSON.parse(localStorage.getItem('taxsaya:' + me.id) || 'null'); } catch { return null; }
}
let simpanTimer = null;
function taxSayaSimpan(f) {
  clearTimeout(simpanTimer);
  simpanTimer = setTimeout(async () => {
    const fd = new FormData(f), v = {};
    PERIBADI.forEach(k => { v[k] = k === 'pencen' || k === 'pasangan' ? fd.has(k) : (fd.get(k) || ''); });
    const tanda = document.getElementById('kalsimpan');
    try { await DB.taxSayaSimpan(me.id, v); localStorage.removeItem('taxsaya:' + me.id); }
    catch (e) { console.warn(e); localStorage.setItem('taxsaya:' + me.id, JSON.stringify(v)); }
    if (tanda) tanda.textContent = '✓ Maklumat disimpan';
  }, 600);
}
r('/kalkulator', () => { go('#/tax-saya'); });
r('/tax-saya', async () => {
  if (kunciPenuh('Tax Saya')) return;
  const [sm, simpan, resit] = await Promise.all([semakan || DB.getSemakan(me.ic).catch(() => null), taxSayaMuat(), DB.resitSenarai(me.id).catch(() => [])]);
  const p = simpan || {}, gaji = p.gaji !== undefined && p.gaji !== '' ? p.gaji : adaGaji(sm) ? Number(sm.pendapatan) : '';
  const rs = resit.filter(x => x.tahun === TAX.TT), jum = {};
  rs.forEach(x => { const k = PETA_KAL[x.kategori] || 'lain'; jum[k] = (jum[k] || 0) + Number(x.amaun || 0); });
  const nb = (n, l, v = '', x = '') => `<label>${l}</label><input name="${n}" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(v)}" ${x}>`;
  const cek = (k, def) => (simpan ? p[k] : def) ? 'checked' : '';
  return { title: 'Tax Saya', back: '#/premium-akses', body: `
<div class="card kalring" id="kalring"></div>
<form data-kal class="card" onsubmit="return false">
  <h2>Maklumat saya</h2>
  <p class="tiny muted">Disimpan dalam akaun anda – tak perlu isi semula. ${!simpan && gaji ? 'Gaji diisi daripada Semakan Gaji anda.' : ''} <span id="kalsimpan" class="ok"></span></p>
  <div class="two"><div>${nb('gaji', 'Gaji + elaun tetap sebulan (RM)', gaji, 'required')}</div><div>${nb('bonus', 'Bonus / lain setahun (RM)', p.bonus || '')}</div></div>
  <label class="cb"><input type="checkbox" name="pencen" ${cek('pencen', true)}> Penjawat awam berpencen (tiada KWSP)</label>
  <label class="cb"><input type="checkbox" name="pasangan" ${cek('pasangan', false)}> Pasangan tiada pendapatan / taksiran bersama</label>
  <div class="two"><div>${nb('anak', 'Anak bawah 18', p.anak || '')}</div><div>${nb('anakIpt', 'Anak di IPT (diploma+)', p.anakIpt || '')}</div></div>
  <h3>Pelepasan & rebat TT${TAX.TT} (RM)</h3>
  <div class="import">📂 ${rs.length ? `<b>${rs.length} resit</b> TT${TAX.TT} diimport automatik. Amaun melebihi had dikira ikut had sahaja.` : `Belum ada resit TT${TAX.TT}. Simpan resit dan jumlahnya masuk ke sini secara automatik.`} <a href="#/resit">Lihat resit ›</a></div>
  <div class="kal">${KAL_MEDAN.map(([n, l]) => `<div>${nb(n, l, jum[n] ? jum[n].toFixed(2) : '')}</div>`).join('')}</div>
</form>
<div class="card kalhasil" id="kalhasil"></div>
<p class="tiny muted center">Anggaran sahaja, bukan taksiran rasmi LHDN. <a href="#/tax">Faham cara kira ›</a></p>` };
});
function kiraKal(f) {
  const v = Object.fromEntries(new FormData(f)); v.pencen = !!v.pencen; v.pasangan = !!v.pasangan;
  const k = TAX.kalkulator(v), el = document.getElementById('kalhasil');
  if (!el) return;
  const top = document.getElementById('kalring');
  if (top) top.innerHTML = k.kasar ? `<div class="kh-top"><span>Anggaran cukai TT${TAX.TT}</span><b>${rm(k.cukai)}</b><span>≈ ${rm(k.sebulan)} sebulan · kadar efektif ${pct(k.efektif)}</span></div>
    <div class="kr3"><div><span>Pendapatan</span><b>${rm0(k.kasar)}</b></div><div><span>Pelepasan</span><b>${rm0(k.pelepasan)}</b></div><div><span>Jimat</span><b>${rm0(k.jimat)}</b></div></div>` : '<p class="muted center">Isi gaji untuk melihat anggaran cukai anda.</p>';
  el.innerHTML = k.kasar ? `<div class="kh-top"><span>Anggaran cukai setahun</span><b>${rm(k.cukai)}</b><span>≈ ${rm(k.sebulan)} sebulan · kadar efektif ${pct(k.efektif)}</span></div>
    ${k.jimat ? `<div class="jimat">💰 Anda jimat <b>${rm(k.jimat)}</b> dengan pelepasan & zakat</div>` : ''}
    <table class="tb"><tr><td>Pendapatan setahun</td><td>${rm(k.kasar)}</td></tr>
    ${k.L.map(([t, v]) => `<tr class="mu"><td>− ${esc(t)}</td><td>${rm(v)}</td></tr>`).join('')}
    ${k.derma ? `<tr class="mu"><td>− Derma</td><td>${rm(k.derma)}</td></tr>` : ''}
    <tr><td>Pendapatan bercukai</td><td>${rm(k.bercukai)}</td></tr><tr><td>Cukai ikut kadar (lapisan tertinggi ${k.kadarTertinggi}%)</td><td>${rm(k.sebelumRebat)}</td></tr>
    ${k.rebatDiri ? `<tr class="mu"><td>− Rebat RM400</td><td>${rm(k.rebatDiri)}</td></tr>` : ''}${k.zakat ? `<tr class="mu"><td>− Rebat zakat</td><td>${rm(k.zakat)}</td></tr>` : ''}
    <tr class="tot"><td>Cukai setahun</td><td>${rm(k.cukai)}</td></tr></table>
    <p class="tiny muted">Bandingkan dengan jumlah PCB dalam Borang EA: jika PCB lebih tinggi, anda mungkin dapat bayaran balik.</p>` : '<p class="muted">Isi gaji untuk melihat anggaran.</p>';
}
document.addEventListener('input', e => { const f = e.target.closest?.('form[data-kal]'); if (f) { kiraKal(f); if (PERIBADI.includes(e.target.name)) taxSayaSimpan(f); } });
document.addEventListener('change', e => { const f = e.target.closest?.('form[data-kal]'); if (f) { kiraKal(f); if (PERIBADI.includes(e.target.name)) taxSayaSimpan(f); } });
new MutationObserver(() => { const f = $app.querySelector('form[data-kal]:not([data-siap])'); if (f) { f.dataset.siap = 1; kiraKal(f); } }).observe($app, { childList: true });
const PETA_KAL = { perubatan: 'perubatan', ibubapa: 'ibubapa', gayahidup: 'gayahidup', sukan: 'sukan', pendidikan: 'pendidikan', taska: 'taska', sspn: 'sspn', prs: 'prs',
  perkeso: 'perkeso', insurans: 'insurans', insurans_med: 'insurans_med', zakat: 'zakat', derma: 'derma' };

// ---- Simpan Resit ----
const tahunIni = () => new Date().getFullYear();
r('/resit', async (_, q) => {
  if (!aksesPenuh(me)) {
    const ada = await DB.resitSenarai(me.id).catch(() => []);
    if (!ada.length) return kunciPenuh('Simpan Resit');
  }
  const semua = await DB.resitSenarai(me.id), tahunSet = [...new Set([tahunIni(), ...semua.map(x => x.tahun)])].sort((a, b) => b - a);
  const tahun = Number(q.tahun) || tahunIni(), senarai = semua.filter(x => x.tahun === tahun);
  const jum = {}; senarai.forEach(x => { jum[x.kategori] = (jum[x.kategori] || 0) + Number(x.amaun || 0); });
  const tuntut = Object.entries(jum).reduce((a, [k, v]) => { const p = TAX.katResit(k); return a + (p.had ? Math.min(v, p.had) : p.rebat || p.potongan ? 0 : v); }, 0);
  const adaImej = senarai.some(x => !x.arkib);
  return { title: 'Simpan Resit', back: '#/premium-akses', body: `
<div class="seg tahun">${tahunSet.map(t => `<a class="${t === tahun ? 'on' : ''}" href="#/resit?tahun=${t}">TT${t}</a>`).join('')}</div>
<div class="card rs-top"><div><span>Resit TT${tahun}</span><b>${senarai.length}</b></div><div><span>Jumlah</span><b>${rm0(senarai.reduce((a, x) => a + Number(x.amaun || 0), 0))}</b></div><div><span>Anggaran pelepasan</span><b>${rm0(tuntut)}</b></div></div>
${aksesPenuh(me) ? `<a class="btn gold" href="#/resit/baru">＋ Upload Resit</a>` : '<p class="small warn center">Akses anda telah tamat. Anda masih boleh melihat & memuat turun resit lama.</p>'}
${senarai.length ? `<button class="btn" data-act="pdfResit" data-tahun="${tahun}">📄 Buku Resit TT${tahun} (PDF)</button>` : ''}
${Object.keys(jum).length ? `<div class="card"><h3>Ikut kategori</h3>${Object.entries(jum).sort((a, b) => b[1] - a[1]).map(([k, v]) => { const p = TAX.katResit(k); const pc = p.had ? Math.min(100, v / p.had * 100) : 100;
  return `<div class="kt"><div class="row1"><b>${esc(p.t)}</b><span>${rm0(v)}${p.had ? ` / ${rm0(p.had)}` : ''}</span></div>${p.had ? `<i><em style="width:${pc}%" class="${v > p.had ? 'lebih' : ''}"></em></i>${v > p.had ? '<span class="tiny warn">Melebihi had – hanya had boleh dituntut</span>' : `<span class="tiny muted">Baki ruang ${rm0(p.had - v)}</span>`}` : `<span class="tiny muted">${p.rebat ? 'Rebat cukai' : p.potongan ? 'Potongan (had 10% pendapatan)' : ''}</span>`}</div>`; }).join('')}</div>` : ''}
<div class="card"><h3>Senarai resit</h3>${senarai.map(x => `<a class="li rs" href="#/resit/${x.id}">
  <div class="row1"><b>${esc(TAX.katResit(x.kategori).t)}</b><b>${rm(x.amaun)}</b></div>
  <div class="s">${esc(x.tarikh)}${x.untuk ? ` · ${esc(x.untuk)}` : ''}${x.catatan ? ` · ${esc(x.catatan)}` : ''}${x.arkib ? ' · <span class="pill">diarkib</span>' : ` · ${x.halaman} muka`}</div></a>`).join('') || '<p class="small muted">Belum ada resit untuk tahun ini.</p>'}</div>
${adaImej && tahun < tahunIni() ? `<div class="card arkib"><h3>Selesai e-Filing TT${tahun}?</h3>
  <p class="small">Muat turun Buku Resit PDF dan simpan baik-baik (LHDN boleh minta sehingga <b>7 tahun</b>). Kemudian kosongkan gambar resit di server untuk menjimatkan ruang. Ringkasan kekal.</p>
  <button class="btn o" data-act="arkibResit" data-tahun="${tahun}">Muat turun & kosongkan TT${tahun}</button></div>` : ''}
<p class="tiny muted center">Resit hanya boleh dilihat oleh anda. Admin & penceramah tidak boleh membukanya.</p>` };
});

r('/resit/baru', () => {
  if (kunciPenuh('Simpan Resit')) return;
  return { title: 'Upload Resit', back: '#/resit', body: `
<form data-f="resit" class="card">
  <label>Fail resit (JPEG, PNG atau PDF)</label>
  <input type="file" name="fail" accept="image/jpeg,image/png,application/pdf" required>
  <div id="pratonton" class="pratonton"></div>
  <label>Kategori</label>
  <select name="kategori" required><option value="">— pilih kategori —</option>${TAX.KATEGORI_RESIT.map(p => `<option value="${p.id}">${esc(p.t)}${p.had ? ` (had ${rm0(p.had)})` : ''}</option>`).join('')}</select>
  <div class="katinfo small" id="katinfo"></div>
  <div id="untukBox" hidden><label>Untuk siapa</label><select name="untuk"></select></div>
  <div class="two"><div><label>Tarikh resit</label><input name="tarikh" type="date" required value="${new Date().toISOString().slice(0, 10)}"></div>
    <div><label>Amaun (RM)</label><input name="amaun" type="number" step="0.01" min="0.01" inputmode="decimal" required></div></div>
  <label>Catatan (pilihan)</label><input name="catatan" maxlength="80" placeholder="cth Telefon bimbit, Klinik Gigi">
  <button class="btn">SIMPAN RESIT</button>
  <div id="kemajuan" class="small"></div>
</form>` };
});
document.addEventListener('change', async e => {
  const f = e.target.closest?.('form[data-f=resit]'); if (!f) return;
  if (e.target.name === 'kategori') {
    const p = TAX.katResit(e.target.value);
    f.querySelector('#katinfo').innerHTML = e.target.value ? `${esc(p.d)}${p.dok ? `<br>📎 ${esc(p.dok)}` : ''}` : '';
    const box = f.querySelector('#untukBox'); box.hidden = !p.untuk;
    box.querySelector('select').innerHTML = (p.untuk || []).map(u => `<option>${esc(u)}</option>`).join('');
  }
  if (e.target.name === 'fail' && e.target.files[0]) {
    const pv = f.querySelector('#pratonton'); pv.textContent = 'Memproses…';
    try { const imej = await jpegResit(e.target.files[0]); f._imej = imej; pv.innerHTML = imej.map(x => `<img src="${x}" alt="">`).join('') + `<span class="tiny muted">${imej.length} muka · ${Math.round(imej.reduce((a, x) => a + x.length, 0) * 0.75 / 1024)} KB</span>`; }
    catch (err) { console.error(err); f._imej = null; pv.textContent = '⚠️ Fail tidak dapat dibaca.'; }
  }
});
// Mampatkan kepada JPEG (gambar) / tukar setiap halaman PDF kepada JPEG
async function kanvasJpeg(c, had = 650000) {
  let q = 0.72, x = c.toDataURL('image/jpeg', q);
  while (x.length > had && q > 0.2) { q -= 0.1; x = c.toDataURL('image/jpeg', q); }
  return x;
}
async function jpegResit(file, { MAKS = 1400, had = 650000, hal = 10 } = {}) {
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
    const lib = await pdfjs(), doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise, out = [];
    for (let i = 1; i <= Math.min(doc.numPages, hal); i++) {
      const pg = await doc.getPage(i), v0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: Math.min(2.5, MAKS / v0.width) });
      const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      await pg.render({ canvasContext: ctx, viewport: vp }).promise; out.push(await kanvasJpeg(c, had));
    }
    return out;
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, MAKS / Math.max(img.naturalWidth, img.naturalHeight * 0.75));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
    return [await kanvasJpeg(c, had)];
  } finally { URL.revokeObjectURL(url); }
}
FORMS.resit = async (v, f) => {
  if (!f._imej?.length) throw { mesej: 'Sila pilih fail resit (tunggu pratonton keluar).' };
  const amaun = Number(v.amaun);
  if (!(amaun > 0)) throw { mesej: 'Isi amaun resit.' };
  const tahun = Number(String(v.tarikh).slice(0, 4));
  await DB.resitTambah(me.id, { kategori: v.kategori, untuk: v.untuk || '', tarikh: v.tarikh, tahun, amaun, catatan: (v.catatan || '').trim() }, f._imej);
  setFlash('Resit disimpan dan dimasukkan ke Buku Resit PDF.'); go(`#/resit?tahun=${tahun}`);
};

r('/resit/:id', async ({ id }) => {
  const x = (await DB.resitSenarai(me.id)).find(r => r.id === id);
  if (!x) return { title: 'Resit', back: '#/resit', body: '<div class="card">Resit tidak dijumpai.</div>' };
  const imej = x.arkib ? [] : await DB.resitImej(me.id, x), p = TAX.katResit(x.kategori);
  return { title: 'Resit', back: `#/resit?tahun=${x.tahun}`, body: `
<div class="card"><h2>${esc(p.t)}</h2><p><b>${rm(x.amaun)}</b> · ${esc(x.tarikh)}${x.untuk ? ` · ${esc(x.untuk)}` : ''}</p>${x.catatan ? `<p class="small">${esc(x.catatan)}</p>` : ''}
  ${x.arkib ? '<p class="small muted">Gambar resit ini telah dikosongkan dari server (diarkib). Rujuk Buku Resit PDF yang anda muat turun.</p>' : ''}</div>
<div class="rsimg">${imej.map(i => `<img src="${i}" alt="Resit">`).join('')}</div>
<form data-f="resitKemas" data-id="${esc(id)}" class="card"><h3>Betulkan</h3>
  <select name="kategori">${TAX.KATEGORI_RESIT.map(k => `<option value="${k.id}" ${k.id === x.kategori ? 'selected' : ''}>${esc(k.t)}</option>`).join('')}</select>
  <div class="two"><input name="tarikh" type="date" value="${esc(x.tarikh)}"><input name="amaun" type="number" step="0.01" min="0.01" value="${esc(x.amaun)}"></div>
  <input name="catatan" maxlength="80" value="${esc(x.catatan || '')}" placeholder="Catatan">
  <button class="btn sm">Simpan perubahan</button></form>
<button class="btn r" data-act="padamResit" data-id="${esc(id)}" data-confirm="Padam resit ini?">Padam resit</button>` };
});
FORMS.resitKemas = async (v, f) => {
  const tahun = Number(String(v.tarikh).slice(0, 4));
  await DB.resitKemas(me.id, f.dataset.id, { kategori: v.kategori, tarikh: v.tarikh, tahun, amaun: Number(v.amaun) || 0, catatan: (v.catatan || '').trim() });
  setFlash('Resit dikemas kini.'); go(`#/resit?tahun=${tahun}`);
};
ACTS.padamResit = async ({ id }) => { const x = (await DB.resitSenarai(me.id)).find(r => r.id === id); if (x) await DB.resitPadam(me.id, x); setFlash('Resit dipadam.'); go(`#/resit?tahun=${x?.tahun || ''}`); };

// ---- Buku Resit PDF (dijana dalam telefon) ----
let pdfLibMod = null;
async function pdfLibJs() {
  if (pdfLibMod) return pdfLibMod;
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  return (pdfLibMod = window.PDFLib);
}
const asc = s => String(s ?? '').replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').normalize('NFKD').replace(/[^\x20-\x7E]/g, '');
async function bukuResit(tahun, kemajuan) {
  const { PDFDocument, StandardFonts, rgb } = await pdfLibJs();
  const senarai = (await DB.resitSenarai(me.id)).filter(x => x.tahun === tahun)
    .sort((a, b) => TAX.KATEGORI_RESIT.findIndex(k => k.id === a.kategori) - TAX.KATEGORI_RESIT.findIndex(k => k.id === b.kategori) || String(a.tarikh).localeCompare(String(b.tarikh)));
  const doc = await PDFDocument.create(), F = await doc.embedFont(StandardFonts.Helvetica), B = await doc.embedFont(StandardFonts.HelveticaBold);
  const W = 595, H = 842, navy = rgb(0.08, 0.13, 0.24), kelabu = rgb(0.45, 0.48, 0.55);
  const tulis = (pg, t, x, y, o = {}) => pg.drawText(asc(t), { x, y, size: o.size || 10, font: o.b ? B : F, color: o.c || navy });
  // Muka 1: ringkasan
  let pg = doc.addPage([W, H]);
  pg.drawRectangle({ x: 0, y: H - 110, width: W, height: 110, color: navy });
  tulis(pg, `Buku Resit Cukai - Tahun Taksiran ${tahun}`, 40, H - 55, { size: 20, b: true, c: rgb(1, 1, 1) });
  tulis(pg, `${me.nama}  |  No. IC: ${fmtIc(me.ic)}`, 40, H - 80, { size: 11, c: rgb(1, 1, 1) });
  tulis(pg, `Dijana: ${tarikh(new Date())}  |  ${senarai.length} resit`, 40, H - 97, { size: 9, c: rgb(0.85, 0.87, 0.92) });
  let y = H - 150;
  tulis(pg, 'Ringkasan ikut kategori', 40, y, { size: 13, b: true }); y -= 22;
  [['Kategori', 40], ['Bil.', 330], ['Jumlah (RM)', 380], ['Had (RM)', 470]].forEach(([t, x]) => tulis(pg, t, x, y, { b: true, size: 9, c: kelabu })); y -= 6;
  pg.drawLine({ start: { x: 40, y }, end: { x: W - 40, y }, thickness: 0.7, color: kelabu }); y -= 16;
  const kump = {}; senarai.forEach(x => { (kump[x.kategori] ||= { n: 0, v: 0 }); kump[x.kategori].n++; kump[x.kategori].v += Number(x.amaun || 0); });
  for (const k of TAX.KATEGORI_RESIT.filter(k => kump[k.id])) {
    const j = kump[k.id];
    tulis(pg, k.t, 40, y); tulis(pg, String(j.n), 330, y); tulis(pg, j.v.toFixed(2), 380, y, { b: true });
    tulis(pg, k.had ? k.had.toFixed(0) : k.rebat ? 'rebat' : k.potongan ? '10%' : '-', 470, y); y -= 18;
    if (y < 120) { pg = doc.addPage([W, H]); y = H - 60; }
  }
  y -= 10; tulis(pg, 'Simpan dokumen ini sekurang-kurangnya 7 tahun. Had ikut senarai pelepasan LHDN; sahkan semasa e-Filing.', 40, y, { size: 8, c: kelabu });
  const arkib = senarai.filter(x => x.arkib);
  if (arkib.length) { y -= 14; tulis(pg, `${arkib.length} resit telah diarkib (gambar tidak lagi disimpan dalam apps).`, 40, y, { size: 8, c: kelabu }); }
  // Satu resit satu muka
  let n = 0;
  for (const x of senarai) {
    n++; kemajuan?.(n, senarai.length);
    if (x.arkib) continue;
    const imej = await DB.resitImej(me.id, x);
    for (const [i, src] of imej.entries()) {
      const p = doc.addPage([W, H]);
      p.drawRectangle({ x: 0, y: H - 64, width: W, height: 64, color: rgb(0.95, 0.96, 0.98) });
      tulis(p, `${TAX.katResit(x.kategori).t}  -  RM${Number(x.amaun).toFixed(2)}`, 30, H - 30, { size: 13, b: true });
      tulis(p, `${x.tarikh}${x.untuk ? `  |  ${x.untuk}` : ''}${x.catatan ? `  |  ${x.catatan}` : ''}${imej.length > 1 ? `  |  muka ${i + 1}/${imej.length}` : ''}`, 30, H - 50, { size: 9, c: kelabu });
      const jpg = await doc.embedJpg(src);
      const k = Math.min((W - 60) / jpg.width, (H - 110) / jpg.height);
      p.drawImage(jpg, { x: (W - jpg.width * k) / 2, y: (H - 80 - jpg.height * k), width: jpg.width * k, height: jpg.height * k });
      tulis(p, `${me.nama} | TT${tahun}`, 30, 18, { size: 7, c: kelabu });
    }
  }
  return new Blob([await doc.save()], { type: 'application/pdf' });
}
async function muatTurunPdf(blob, nama) {
  const fail = new File([blob], nama, { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  modal(`<div class="mic">📄</div><h3>${esc(nama)}</h3><p class="small muted">${Math.round(blob.size / 1024)} KB</p>
    <a class="btn" href="${url}" download="${esc(nama)}" id="dlPdf">Muat turun PDF</a>
    ${navigator.canShare?.({ files: [fail] }) ? '<button class="btn gold" id="sharePdf">Simpan ke Drive / Kongsi</button>' : ''}
    <a class="btn o" href="${url}" target="_blank" rel="noopener">Buka</a>`);
  document.getElementById('sharePdf')?.addEventListener('click', () => navigator.share({ files: [fail], title: nama }).catch(() => {}));
}
ACTS.pdfResit = async ({ tahun }, el) => {
  el.disabled = true; const t0 = el.textContent;
  try { const blob = await bukuResit(Number(tahun), (i, n) => { el.textContent = `Menjana PDF… ${i}/${n}`; }); await muatTurunPdf(blob, `Buku-Resit-TT${tahun}.pdf`); }
  finally { el.disabled = false; el.textContent = t0; }
};
ACTS.arkibResit = async ({ tahun }, el) => {
  el.disabled = true;
  try {
    const blob = await bukuResit(Number(tahun));
    await muatTurunPdf(blob, `Buku-Resit-TT${tahun}.pdf`);
    document.querySelector('.mbox')?.insertAdjacentHTML('beforeend', `<hr><p class="small"><b>Langkah 2:</b> selepas PDF selamat disimpan di telefon / Drive anda:</p>
      <button class="btn r" id="kosongkan">Saya sudah simpan PDF – kosongkan TT${tahun}</button>`);
    document.getElementById('kosongkan').addEventListener('click', async ev => {
      if (!confirm(`Gambar resit TT${tahun} akan dipadam dari server. Ringkasan kekal. Teruskan?`)) return;
      ev.target.disabled = true; ev.target.textContent = 'Mengosongkan…';
      await DB.resitArkib(me.id, (await DB.resitSenarai(me.id)).filter(x => x.tahun === Number(tahun)));
      document.querySelector('.modal')?.remove(); setFlash(`Resit TT${tahun} diarkib. Simpan PDF anda baik-baik.`); route();
    });
  } finally { el.disabled = false; }
};

// ---------- perlindungan (sukar salin / tangkap skrin) ----------
const tirai = document.getElementById('tirai');
const tutup = on => document.body.classList.toggle('tertutup', on);
document.addEventListener('contextmenu', e => { if (e.target.closest('.pembaca,.ebk,.cv,.lapor')) e.preventDefault(); });
document.addEventListener('dragstart', e => { if (e.target.closest('.pembaca,.ebk,.lapor')) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.body.classList.contains('baca')) tutup(document.hidden); });
window.addEventListener('blur', () => { if (document.body.classList.contains('baca')) tutup(true); });
window.addEventListener('focus', () => tutup(false));
document.addEventListener('keydown', e => {
  if (!document.body.classList.contains('baca')) return;
  const k = e.key?.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && ['p', 's', 'c', 'u', 'a'].includes(k)) { e.preventDefault(); }
  if (e.metaKey && e.shiftKey && ['3', '4', '5', 's'].includes(k)) { tutup(true); setTimeout(() => tutup(false), 1500); }
  if (k === 'printscreen') { tutup(true); navigator.clipboard?.writeText('').catch(() => {}); setTimeout(() => tutup(false), 1500); }
});
document.addEventListener('keyup', e => { if (e.key === 'PrintScreen' && document.body.classList.contains('baca')) { navigator.clipboard?.writeText('').catch(() => {}); } });
window.addEventListener('beforeprint', () => tutup(true));
window.addEventListener('afterprint', () => tutup(false));
tirai.addEventListener('click', () => tutup(false));

// ================= ADMIN / PENCERAMAH =================
const tabsAdmin = on => isEjen(me) ? `<nav class="tabs">
  <a href="#/admin" class="${on === 'p' ? 'on' : ''}">Client</a>
  <a href="#/admin/semakan" class="${on === 's' ? 'on' : ''}">+ Semakan</a>
  <a href="#/admin/kelulusan" class="${on === 'k' ? 'on' : ''}">Kelulusan</a>
  <a href="#/admin/qr" class="${on === 'q' ? 'on' : ''}">QR saya</a>
  <a href="${pautanApa()}">📊 APA</a>
</nav>` : `<nav class="tabs">
  <a href="#/admin" class="${on === 'p' ? 'on' : ''}">Peserta</a>
  <a href="#/admin/semakan" class="${on === 's' ? 'on' : ''}">+ Semakan</a>
  ${isAdmin(me) ? `<a href="#/admin/kelulusan" class="${on === 'k' ? 'on' : ''}">Kelulusan</a><a href="#/admin/ebook" class="${on === 'e' ? 'on' : ''}">Ebook</a><a href="#/admin/pengumuman" class="${on === 'i' ? 'on' : ''}">Info</a><a href="#/admin/ganjaran" class="${on === 'g' ? 'on' : ''}">Mata</a><a href="#/admin/ejen" class="${on === 'j' ? 'on' : ''}">Ejen</a><a href="${pautanApa()}">📊 APA</a>` : ''}
</nav>`;
// APA / MAPA (folder rekrut/, log masuk dikongsi)
const pautanApa = (h = '#/apa') => '#/apa' + (h === '#/apa' ? '' : '?h=' + encodeURIComponent(h.slice(1)));
let ejenCache = null;
const semuaEjen = async (segar = false) => (!segar && ejenCache) || (ejenCache = await DB.senaraiEjen().catch(() => []));
const namaEjen = (uid, L) => (L || ejenCache || []).find(e => e.id === uid)?.nama || '';
const aksesPill = u => u.akses === 'klien' ? '<span class="pill g">KLIEN</span>'
  : u.akses === 'bayar' ? (bayarAktif(u) ? `<span class="pill g">BAYAR · ${tarikh(u.aksesHingga)}</span>` : '<span class="pill r">BAYAR TAMAT</span>')
  : '<span class="pill">FREE</span>';

r('/admin', async (_, q) => {
  if (isEjen(me)) return panelEjen();
  const [semua, sms, ruang, ejL] = await Promise.all([DB.semuaPeserta(), DB.semuaSemakan(), isAdmin(me) ? DB.ruangSemua().catch(() => null) : null, isAdmin(me) ? semuaEjen(true) : []]);
  const ada = new Set(sms.map(s => s.ic));
  const ejAktif = ejL.filter(e => e.role === 'ejen');
  const ps = !q.ejen ? semua : semua.filter(p => q.ejen === 'saya' ? !p.ejen : p.ejen === q.ejen);
  ps.sort((a, b) => (toDate(b.createdAt) || 0) - (toDate(a.createdAt) || 0));
  const icDaftar = new Set(ps.map(p => p.ic));
  const tanpaAkaun = sms.filter(s => !icDaftar.has(s.ic));
  const n = { semua: ps.length, sm: ps.filter(p => ada.has(p.ic)).length, penuh: ps.filter(p => p.akses === 'klien' || bayarAktif(p)).length };
  return { title: 'Admin', back: '#/', body: `${tabsAdmin('p')}
<div class="stats"><div><b>${n.semua}</b><span>Peserta</span></div><div><b>${n.sm}</b><span>Disemak</span></div><div><b>${n.penuh}</b><span>Akses penuh</span></div></div>
${ruang != null ? (mb => `<div class="card ruang"><div class="row1"><b>Ruang resit peserta</b><span>${mb.toFixed(1)} MB / 1,024 MB</span></div>
  <i><em style="width:${Math.min(100, mb / 1024 * 100).toFixed(1)}%" class="${mb > 800 ? 'lebih' : ''}"></em></i>
  <span class="tiny muted">${mb > 800 ? '⚠️ Hampir penuh – naik taraf Firebase ke pelan Blaze.' : 'Pelan percuma Firebase: 1 GB (termasuk ebook). Resit lama diarkib oleh peserta selepas e-Filing.'}</span></div>`)(ruang / 1048576) : ''}
${ejAktif.length ? `<div class="seg ej-tapis"><a class="${!q.ejen ? 'on' : ''}" href="#/admin">Semua</a><a class="${q.ejen === 'saya' ? 'on' : ''}" href="#/admin?ejen=saya">Client saya</a>${ejAktif.map(e => `<a class="${q.ejen === e.id ? 'on' : ''}" href="#/admin?ejen=${e.id}">👤 ${esc(e.nama.split(' ')[0])}</a>`).join('')}</div>` : ''}
<input class="cari" data-cari=".li[data-teks]" placeholder="Cari nama, IC, agensi, telefon…">
${ps.map(p => `<a class="li" href="#/admin/peserta/${p.id}" data-teks="${esc([p.nama, p.ic, p.agensi, p.telefon, p.email, p.jawatan, namaEjen(p.ejen, ejL)].join(' ').toLowerCase())}">
  <div class="row1"><b>${esc(p.nama)}</b>${aksesPill(p)}</div>
  <div class="s">${esc(fmtIc(p.ic))} · ${esc(p.jawatan)} · ${esc(p.agensi)}</div>
  <div class="s">${ada.has(p.ic) ? '✅ Sudah disemak' : '⏳ Belum disemak'}${p.role !== 'peserta' ? ` · <b>${esc(p.role.toUpperCase())}</b>` : ''}${p.ejen ? ` · <span class="ej-lbl">👤 ${esc(namaEjen(p.ejen, ejL) || 'ejen')}</span>` : ''}</div>
</a>`).join('') || '<p class="muted">Belum ada peserta.</p>'}
${tanpaAkaun.length && !q.ejen ? `<h3>Semakan tanpa akaun (${tanpaAkaun.length})</h3>${tanpaAkaun.map(s => `<a class="li" href="#/admin/semakan/${s.ic}" data-teks="${esc((s.nama || '') + ' ' + s.ic)}">
  <b>${esc(s.nama || '(tiada nama)')}</b><div class="s">${esc(fmtIc(s.ic))} · belum daftar apps</div></a>`).join('')}` : ''}` };
}, 'kerja');

r('/admin/peserta/:uid', async ({ uid }) => {
  const p = await DB.getUser(uid);
  if (!p) return { title: 'Peserta', back: '#/admin', body: '<div class="card">Tidak dijumpai.</div>' };
  const sm = await DB.getSemakan(p.ic).catch(() => null);
  const ejL = isAdmin(me) ? await semuaEjen() : [];
  const k = adaGaji(sm) ? kira(sm) : null;
  const diri = p.id === me.id;
  return { title: p.nama, back: '#/admin', body: `
<div class="card"><div class="row1"><h2>${esc(p.nama)}</h2>${aksesPill(p)}</div>
  <dl><dt>No. tel</dt><dd><a href="https://wa.me/6${esc(digit(p.telefon).replace(/^6/, ''))}" target="_blank" rel="noopener">${esc(p.telefon)}</a></dd>
  <dt>Email</dt><dd>${esc(p.email)}</dd><dt>No. IC</dt><dd>${esc(fmtIc(p.ic))}</dd>
  <dt>Jawatan</dt><dd>${esc(p.jawatan)}</dd><dt>Agensi</dt><dd>${esc(p.agensi)}</dd>
  <dt>Daftar</dt><dd>${tarikh(p.createdAt)}</dd>${p.semakPilih?.length ? `<dt>Pilih semak</dt><dd>${p.semakPilih.map(k => SEMAK[k]).join(', ')}</dd>` : ''}
  ${p.rujukOleh ? `<dt>Dirujuk oleh</dt><dd>${(r => r ? `<a href="#/admin/peserta/${r.id}">${esc(r.nama)}</a>` : `kod ${esc(p.rujukOleh)}`)(await cariPerujuk(p.rujukOleh))}</dd>` : ''}
  ${isAdmin(me) ? `<dt>Mata ${tahunIni()}</dt><dd>${mataTahun(await DB.mataLog(p.id).catch(() => []))}</dd>` : ''}${p.aksesOleh ? `<dt>Akses oleh</dt><dd>${esc(p.aksesOleh)} · ${tarikh(p.aksesAt)}</dd>` : ''}</dl>
</div>
<div class="card"><h3>Semakan</h3>
  <p>1 · Gaji: ${k ? `<b class="z-t-${k.zon}">${ZON[k.zon][0]}</b> · sebenar ${pct(k.pSebenar)} · slip ${pct(k.pSlip)}` : '<span class="muted">belum</span>'}</p>
  <p>2 · SPEKAR: ${adaSpekar(sm) ? `<b>${rm(kiraSpekar(sm.spekar, p.ic).jumlah)}</b> sebulan · ${sm.spekar.length} baris` : '<span class="muted">belum</span>'}</p>
  <p>3 · CBM: ${adaCbm(sm) ? `<b>${sm.cbm.skor ?? 'Tiada skor'}</b> · ${TAHAP_CBM[analisisCbm(sm.cbm).tahap].t}` : '<span class="muted">belum</span>'}</p>
  <a class="btn sm" href="#/admin/semakan/${p.ic}">${sm ? 'Kemas kini semakan' : 'Isi semakan'}</a>
</div>
${isAdmin(me) && !diri && p.role === 'peserta' ? kadEjenPeserta(p, ejL) : ''}
${isKerja(me) && !isStaf(me) || isAdmin(me) && !diri ? `<div class="card"><h3>Akses</h3>
  <p class="pa-skrg">Status sekarang: <b>${p.akses === 'klien' ? '✅ KLIEN TAKAFUL (premium tanpa had)' : bayarAktif(p) ? `✅ PREMIUM BAYAR hingga ${tarikh(p.aksesHingga)}` : p.akses === 'bayar' ? '⚠️ BAYARAN TAMAT (kini FREE)' : '🔒 FREE'}</b></p>
  <p class="small muted">Klien takaful = akses penuh tanpa had masa. Bayar RM${HARGA} = akses penuh 1 tahun dari hari ini.</p>
  <button class="btn" data-act="akses" data-uid="${p.id}" data-v="klien" ${p.akses === 'klien' ? 'disabled' : ''}>Jadikan KLIEN TAKAFUL</button>
  <button class="btn gold" data-act="akses" data-uid="${p.id}" data-v="bayar" data-confirm="Rekod bayaran RM${HARGA}? Akses penuh 1 tahun bermula hari ini.">Rekod bayaran RM${HARGA} (1 tahun)</button>
  <button class="btn o" data-act="akses" data-uid="${p.id}" data-v="free" ${p.akses === 'free' ? 'disabled' : ''}>Tukar ke FREE</button>
</div>
${polisiAdminHtml(p.id, (await DB.polisi(p.id).catch(() => null))?.senarai || [])}` : ''}
${isAdmin(me) && !diri ? `
<div class="card"><h3>Peranan</h3>
  <div class="seg">${['peserta', 'penceramah', 'ejen', 'admin'].map(r => `<button class="${p.role === r ? 'on' : ''}" data-act="role" data-uid="${p.id}" data-v="${r}" data-confirm="Tukar peranan kepada ${r.toUpperCase()}?">${r}</button>`).join('')}</div>
  <p class="tiny muted">Penceramah boleh lihat peserta & isi semakan. Ejen urus client sendiri + APA. Admin boleh urus semua.</p>
</div>
<button class="btn r" data-act="padamPeserta" data-uid="${p.id}" data-confirm="Padam akaun ${esc(p.nama)} daripada apps? (Semakan dikekalkan)">Padam peserta</button>` : ''}` };
}, 'kerja');
// --- Panel Ejen: client sendiri sahaja ---
async function panelEjen() {
  const [ps, ms, ej] = await Promise.all([DB.pesertaEjen(me.id), DB.senaraiMohon(me.id).catch(() => []), DB.getEjen(me.id).catch(() => null)]);
  const sms = await Promise.all(ps.map(p => DB.getSemakan(p.ic).catch(() => null)));
  const ada = new Set(sms.filter(Boolean).map(s => s.ic));
  ps.sort((a, b) => (toDate(b.createdAt) || 0) - (toDate(a.createdAt) || 0));
  const baru = ms.filter(m => m.status === 'baru').length;
  const n = { semua: ps.length, sm: ps.filter(p => ada.has(p.ic)).length, penuh: ps.filter(p => p.akses === 'klien' || bayarAktif(p)).length };
  return { title: 'Panel Ejen', back: '#/', body: `${tabsAdmin('p')}
<a class="card ej-apa" href="${pautanApa()}"><span class="mic">📊</span><span><b>APA saya</b><span class="small">Pledge · Follow-up · Closed · ACE bulanan. Polisi client yang anda isi masuk automatik.</span></span><span class="ra">›</span></a>
${baru ? `<a class="flash" href="#/admin/kelulusan">📝 ${baru} borang QR baru menunggu kelulusan anda ›</a>` : ''}
<div class="stats"><div><b>${n.semua}</b><span>Client</span></div><div><b>${n.sm}</b><span>Disemak</span></div><div><b>${n.penuh}</b><span>Premium</span></div></div>
${ej && !digit(ej.telefon) ? '<div class="flash err">No. telefon ejen anda kosong. Client tidak dapat WhatsApp anda. Minta leader kemas kini.</div>' : ''}
<input class="cari" data-cari=".li[data-teks]" placeholder="Cari nama, IC, agensi, telefon…">
${ps.map(p => `<a class="li" href="#/admin/peserta/${p.id}" data-teks="${esc([p.nama, p.ic, p.agensi, p.telefon, p.email].join(' ').toLowerCase())}">
  <div class="row1"><b>${esc(p.nama)}</b>${aksesPill(p)}</div>
  <div class="s">${esc(fmtIc(p.ic))} · ${esc(p.jawatan)} · ${esc(p.agensi)}</div>
  <div class="s">${ada.has(p.ic) ? '✅ Sudah disemak' : '⏳ Belum disemak'}</div>
</a>`).join('') || `<div class="card center"><p><b>Belum ada client.</b></p><p class="small muted">Kongsi <b>QR saya</b> kepada bakal client. Borang mereka masuk ke tab Kelulusan anda.</p><a class="btn" href="#/admin/qr">📱 QR saya</a></div>`}` };
}
// --- Admin: tetapkan ejen bagi seorang peserta ---
const kadEjenPeserta = (p, ejL) => { const aktif = ejL.filter(e => e.role === 'ejen'); return `<div class="card"><h3>👤 Ejen client</h3>
  <p class="small">${p.ejen ? `Client ini di bawah ejen <b>${esc(namaEjen(p.ejen, ejL) || '(tidak dijumpai)')}</b>. WhatsApp & Amanah polisi guna maklumat ejen ini.` : 'Client anda sendiri (admin).'}</p>
  ${aktif.length ? `<select id="pilihEjen"><option value="">— Saya (admin) —</option>${aktif.map(e => `<option value="${e.id}" ${p.ejen === e.id ? 'selected' : ''}>${esc(e.nama)}${e.kod ? ' · ' + esc(e.kod) : ''}</option>`).join('')}</select>
  <button class="btn sm" data-act="tukarEjen" data-uid="${p.id}">Simpan ejen</button>` : '<p class="tiny muted">Belum ada ejen. Ejen daftar di halaman log masuk → "Daftar sebagai ejen", kemudian luluskan di tab Ejen.</p>'}</div>`; };
ACTS.tukarEjen = async ({ uid }) => {
  const v = document.getElementById('pilihEjen')?.value || '', p = await DB.getUser(uid);
  await DB.setEjenPeserta(uid, v);
  const sen = (await DB.polisi(uid).catch(() => null))?.senarai || [];
  if (sen.length) await segerakApa({ ...p, ejen: v }, sen).catch(e => console.warn(e));
  setFlash(v ? 'Ejen ditetapkan. Kes APA polisi client ini dipindah ke ejen tersebut.' : 'Client kini di bawah anda (admin).'); route();
};
ACTS.akses = async ({ uid, v }) => {
  await DB.setAkses(uid, v, me);
  let pesan = 'Akses dikemas kini.';
  if (!isAdmin(me)) { setFlash(pesan); return route(); }
  const p = v !== 'free' ? await DB.getUser(uid) : null, perujuk = p?.rujukOleh ? await cariPerujuk(p.rujukOleh) : null;
  if (perujuk && perujuk.id !== uid && await DB.beriMataRujuk(perujuk.id, uid, me).catch(e => { console.warn(e); return false; })) pesan += ` +30 mata untuk perujuk ${perujuk.nama}.`;
  setFlash(pesan); route();
};
ACTS.role = async ({ uid, v }) => {
  const p = await DB.getUser(uid);
  if (v === 'ejen' && p.role !== 'ejen') await DB.luluskanEjen(p);
  else if (p.role === 'ejen' && v !== 'ejen') { await DB.berhentiEjen(p); if (v !== 'peserta') await DB.setRole(uid, v); }
  else await DB.setRole(uid, v);
  ejenCache = null; setFlash('Peranan dikemas kini.'); route();
};
ACTS.padamPeserta = async ({ uid }) => { const p = await DB.getUser(uid); await DB.padamPeserta(p); setFlash('Peserta dipadam.'); go('#/admin'); };

// --- Semakan (penceramah isi) ---
r('/admin/semakan', () => ({ title: 'Semakan Baru', back: '#/admin', body: `${tabsAdmin('s')}
<form data-f="cariIc" class="card"><h2>Semakan Gaji, SPEKAR & CBM</h2>
  <label>No. IC peserta</label><input name="ic" required inputmode="numeric" maxlength="14" placeholder="cth 900101-01-1234" autofocus>
  <button class="btn">TERUSKAN</button>
  <p class="tiny muted">Peserta boleh disemak sebelum atau selepas mendaftar apps. Semakan dipadankan melalui No. IC.</p>
</form>` }), 'kerja');
FORMS.cariIc = async v => { const ic = digit(v.ic); if (ic.length !== 12) throw { mesej: 'No. IC mesti 12 digit.' }; go(`#/admin/semakan/${ic}`); };
const urusMohon = () => isAdmin(me) || isEjen(me);

const medan = (nama, label, sm, hint = '') => `<label>${label}</label><input name="${nama}" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(sm?.[nama] ?? '')}" ${hint}>`;
r('/admin/semakan/:ic', async ({ ic }) => {
  const [sm, p, mh] = await Promise.all([isEjen(me) ? DB.getSemakan(ic).catch(() => null) : DB.getSemakan(ic), DB.pesertaIkutIc(ic, isEjen(me) ? me.id : '').catch(() => null), urusMohon() ? DB.getMohon(ic).catch(() => null) : null]);
  if (isEjen(me) && !p && !mh) return { title: 'Semakan', back: '#/admin', body: `<div class="card center"><div class="mic">🔒</div><h2>Bukan client anda</h2><p class="small">No. IC ${esc(fmtIc(ic))} tiada dalam senarai client atau borang QR anda. Client perlu daftar melalui <b>QR saya</b>.</p><a class="btn o" href="#/admin/qr">📱 QR saya</a></div>` };
  borangCbm = mh?.cbmData || null;
  return { title: 'Semakan ' + fmtIc(ic), back: p ? `#/admin/peserta/${p.id}` : '#/admin', body: `
${mh?.slip?.length ? `<div class="card"><h3>📎 Slip gaji (borang QR)</h3><div class="rsimg">${mh.slip.map(s => `<img src="${s}" alt="Slip gaji">`).join('')}</div>
  <p class="tiny muted">Dipadam secara automatik selepas Semakan Gaji disimpan.</p></div>` : ''}
<div class="card">${p ? `<b>${esc(p.nama)}</b><div class="small muted">${esc(p.jawatan)} · ${esc(p.agensi)}</div>` : '<span class="pill">Belum daftar apps</span>'}
  <div class="small">No. IC: <b>${esc(fmtIc(ic))}</b></div></div>
${p ? '' : `<form data-f="namaSemakan" data-ic="${esc(ic)}" class="card"><label>Nama peserta (belum daftar apps)</label>
  <div class="two"><input name="nama" value="${esc(sm?.nama || '')}" placeholder="pilihan"><button class="btn sm" style="width:auto;margin:0">Simpan</button></div></form>`}

<form data-f="semakan" data-ic="${esc(ic)}" data-kira class="card">
  <h2>1 · Semakan Gaji</h2>
  <p class="tiny muted">Taip daripada slip gaji peserta.</p>
  ${medan('pendapatan', 'A · Jumlah pendapatan (gaji + elaun) RM', sm, 'required')}
  ${medan('bersihSlip', 'B · Gaji bersih dalam slip RM', sm, 'required')}
  <h3>Bayaran hutang luar slip (sebulan)</h3>
  ${medan('kereta', 'Ansuran kereta (bank) RM', sm)}
  ${medan('kadKredit', 'Kad kredit RM', sm)}
  ${medan('payLater', 'PayLater RM', sm)}
  ${medan('lainLuar', 'Lain-lain luar slip RM', sm)}
  <div class="live" id="live"></div>
  <label>Cadangan / catatan penceramah</label><textarea name="catatan" placeholder="cth Fokus langsaikan kad kredit dahulu (snowball)…">${esc(sm?.catatan || '')}</textarea>
  <button class="btn">SIMPAN SEMAKAN GAJI</button>
</form>
${adaGaji(sm) ? `<div class="card"><h3>Ulasan automatik (dilihat peserta)</h3>${senaraiUlasan(ulasanGaji(sm, kira(sm)))}</div>` : ''}

<form data-f="spekar" data-ic="${esc(ic)}" class="card">
  <h2>2 · SPEKAR</h2>
  <p class="tiny muted">Taip setiap potongan daripada penyata ANGKASA. Nama organisasi keluar sendiri ikut kod. Tanda "Pencen" jika tarikh akhir 9999.</p>
  <div id="baris">${(adaSpekar(sm) ? sm.spekar : [{}]).map(barisSpekar).join('')}</div>
  <button type="button" class="btn o sm" data-act="tambahBaris">＋ Tambah baris</button>
  <button class="btn">SIMPAN SPEKAR</button>
</form>
${adaSpekar(sm) ? (s => `${jadualSpekar(s, true)}<div class="card"><h3>Ulasan SPEKAR (admin sahaja)</h3>${senaraiUlasan(ulasanSpekar(s, sm))}
  <a class="btn o sm" href="#/admin/laporan/spekar/${esc(ic)}">Pratonton laporan SPEKAR</a></div>`)(kiraSpekar(sm.spekar, ic)) : ''}

<form data-f="cbm" data-ic="${esc(ic)}" class="card">
  <h2>3 · CBM</h2>
  <label class="btn gold upcbm">📄 Upload PDF CBM (isi automatik)<input type="file" accept="application/pdf" data-cbm-pdf data-ic="${esc(ic)}" hidden></label>
  ${borangCbm ? '<button type="button" class="btn sm" data-act="isiCbmBorang">📋 Isi dari borang QR peserta</button>' : ''}
  <div class="cbm-info small"></div>
  <p class="tiny muted">Atau taip sendiri daripada laporan CBM (ICR-S). PDF dibaca dalam telefon ini sahaja dan <b>tidak disimpan</b>.</p>
  <div class="two"><div><label>Tarikh laporan</label><input name="tarikh" placeholder="DD/MM/YYYY" maxlength="10" inputmode="numeric" value="${esc(sm?.cbm?.tarikh || '')}"></div>
    <div><label>Skor MySCoRE</label><input name="skor" type="number" min="300" max="850" placeholder="kosong jika '-'" value="${esc(sm?.cbm?.skor ?? '')}"></div></div>
  <label>Jika tiada skor ( - ), sebabnya</label>
  <select name="sebab"><option value="">—</option>${Object.entries(SEBAB).map(([k, v]) => `<option value="${k}" ${sm?.cbm?.sebab === k ? 'selected' : ''}>${esc(v.t)}</option>`).join('')}</select>
  <div class="two"><div><label>Bil. enquiry (12 bulan)</label><input name="enquiry" type="number" min="0" value="${esc(sm?.cbm?.enquiry ?? 0)}"></div>
    <div><label>Special Attention Account</label><input name="saa" type="number" min="0" value="${esc(sm?.cbm?.saa ?? 0)}"></div></div>
  <h3>Pinjaman (Section 3)</h3>
  <div id="bcbm">${(sm?.cbm?.pinjaman?.length ? sm.cbm.pinjaman : []).map(barisCbm).join('')}</div>
  <button type="button" class="btn o sm" data-act="tambahCbm">＋ Tambah pinjaman</button>
  <datalist id="dl-fas">${Object.keys(FAS_CBM).map(k => `<option value="${k}">${FAS_CBM[k]}</option>`).join('')}</datalist>
  <datalist id="dl-pemberi"><option value="OTH">Bukan bank</option><option value="COM">Bank perdagangan</option><option value="ISL">Bank Islam</option><option value="DFI">DFI</option></datalist>
  <button class="btn">SIMPAN CBM</button>
</form>
${adaCbm(sm) ? `<a class="btn o sm" href="#/admin/laporan/cbm/${esc(ic)}">Pratonton laporan CBM</a>` : ''}
${sm && isAdmin(me) ? `<button class="btn o r-o" data-act="padamSemakan" data-ic="${esc(ic)}" data-confirm="Padam semakan ini? Ebook percuma peserta akan dikunci semula.">Padam semakan</button>` : ''}` };
}, 'kerja');
const JENIS = ['Pinjaman', 'Yuran', 'Simpanan', 'Khairat / Takaful', 'Lain-lain'];
const barisSpekar = (r = {}) => `<div class="baris">
  <div class="two"><input name="kod" placeholder="Kod cth D0222" maxlength="6" value="${esc(r.kod || '')}" autocapitalize="characters">
    <select name="jenis">${JENIS.map(j => `<option ${j === (r.jenis || 'Pinjaman') ? 'selected' : ''}>${j}</option>`).join('')}</select></div>
  <div class="org tiny">${r.kod ? esc(KOD[String(r.kod).toUpperCase()] || '⚠️ Kod tidak dijumpai') : ''}</div>
  <div class="three"><input name="jumlah" type="number" step="0.01" min="0" inputmode="decimal" placeholder="RM" value="${esc(r.jumlah ?? '')}">
    <input name="mula" placeholder="Mula MM/YYYY" maxlength="7" inputmode="numeric" value="${esc(r.mula || '')}">
    <input name="akhir" placeholder="Akhir MM/YYYY" maxlength="7" inputmode="numeric" value="${esc(sampaiPencen(r.akhir) ? '' : (r.akhir || ''))}" ${sampaiPencen(r.akhir) ? 'disabled' : ''}></div>
  <div class="row1"><label class="cb"><input type="checkbox" name="pencen" ${sampaiPencen(r.akhir) ? 'checked' : ''}> Sampai pencen (9999)</label>
    <button type="button" class="chip r" data-act="buangBaris">Buang</button></div>
</div>`;
ACTS.tambahBaris = () => { document.getElementById('baris').insertAdjacentHTML('beforeend', barisSpekar()); };
ACTS.buangBaris = (d, el) => { const b = el.closest('.baris'); if (b.classList.contains('bcbm') || b.parentElement.children.length > 1) b.remove(); else b.querySelectorAll('input').forEach(i => { i.value = ''; i.checked = false; i.disabled = false; }); };
document.addEventListener('input', e => {
  const b = e.target.closest('.baris'); if (!b) return;
  if (e.target.name === 'kod') { const k = e.target.value.trim().toUpperCase(); b.querySelector('.org').textContent = k.length >= 5 ? (KOD[k] || '⚠️ Kod tidak dijumpai') : ''; }
  if (['mula', 'akhir'].includes(e.target.name)) { const v = e.target.value.replace(/[^\d]/g, '').slice(0, 6); e.target.value = v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v; }
});
document.addEventListener('change', e => {
  if (e.target.name !== 'pencen') return;
  const a = e.target.closest('.baris').querySelector('[name=akhir]'); a.disabled = e.target.checked; if (e.target.checked) a.value = '';
});
FORMS.spekar = async (v, f) => {
  const ic = f.dataset.ic, out = [];
  for (const b of f.querySelectorAll('.baris')) {
    const g = n => b.querySelector(`[name=${n}]`);
    const kod = g('kod').value.trim().toUpperCase(), jumlah = Number(g('jumlah').value) || 0;
    if (!kod && !jumlah) continue;
    if (!kod) throw { mesej: 'Ada baris tanpa kod.' };
    const mula = g('mula').value.trim(), akhir = g('pencen').checked ? '9999' : g('akhir').value.trim();
    for (const [t, n] of [[mula, 'mula'], [akhir, 'akhir']]) if (t && t !== '9999' && bulanIdx(t) == null) throw { mesej: `Tarikh ${n} ${kod} mesti format MM/YYYY.` };
    out.push({ kod, jenis: g('jenis').value, jumlah, mula, akhir });
  }
  if (!out.length) throw { mesej: 'Isi sekurang-kurangnya satu baris.' };
  await DB.simpanSpekar(ic, out, me);
  setFlash('SPEKAR disimpan. Ebook percuma peserta kini dibuka.');
  route();
};
const FAS_CBM = { OTLNFNCE: 'Pinjaman berjangka lain', PELNFNCE: 'Pinjaman peribadi', HSLNFNCE: 'Pinjaman perumahan', PCPASCAR: 'Pinjaman kenderaan', CRDTCARD: 'Kad kredit', OVRDRAFT: 'Overdraf' };
const parseConduct = t => String(t || '').trim().split(/[\s,]+/).filter(Boolean).slice(0, 12).map(x => /^\d+$/.test(x) ? Number(x) : null);
const chipConduct = arr => arr.map(n => `<i class="cc c${n == null ? 'x' : Math.min(n, 3)}">${n ?? '–'}</i>`).join('');
const barisCbm = (r = {}) => `<div class="baris bcbm">
  <div class="three"><input name="mula" placeholder="Tarikh MM/YYYY" maxlength="7" inputmode="numeric" value="${esc(r.mula || '')}">
    <select name="kapasiti">${['Own', 'Joint', 'Guarantor'].map(k => `<option ${k === (r.kapasiti || 'Own') ? 'selected' : ''}>${k}</option>`).join('')}</select>
    <input name="pemberi" list="dl-pemberi" placeholder="Lender cth OTH" value="${esc(r.pemberi || '')}"></div>
  <div class="three"><input name="fasiliti" list="dl-fas" placeholder="Facility cth OTLNFNCE" value="${esc(r.fasiliti || '')}" autocapitalize="characters">
    <input name="baki" type="number" step="0.01" min="0" placeholder="Baki RM" value="${esc(r.baki ?? '')}">
    <input name="had" type="number" step="0.01" min="0" placeholder="Had RM" value="${esc(r.had ?? '')}"></div>
  <input name="conduct" placeholder="Conduct 12 bulan (kiri = terkini), cth 0 0 1 2 0 …" value="${esc((r.conduct || []).map(n => n ?? '-').join(' '))}">
  <div class="cpv">${chipConduct(r.conduct || [])}</div>
  <div class="three"><input name="cagaran" placeholder="Col type cth Clean" value="${esc(r.cagaran || 'Clean')}">
    <input name="lgl" placeholder="LGL STS (kosong jika tiada)" value="${esc(r.lgl || '')}">
    <input name="lglTarikh" placeholder="Tarikh LGL (pilihan)" value="${esc(r.lglTarikh || '')}"></div>
  <div class="row1"><span></span><button type="button" class="chip r" data-act="buangBaris">Buang</button></div>
</div>`;
ACTS.tambahCbm = () => { document.getElementById('bcbm').insertAdjacentHTML('beforeend', barisCbm()); };
document.addEventListener('input', e => { if (e.target.name === 'conduct') e.target.closest('.bcbm').querySelector('.cpv').innerHTML = chipConduct(parseConduct(e.target.value)); });
document.addEventListener('change', async e => {
  const inp = e.target; if (!inp.matches?.('[data-cbm-pdf]') || !inp.files?.[0]) return;
  const f = inp.closest('form'), info = f.querySelector('.cbm-info'), fail = inp.files[0];
  info.className = 'cbm-info small'; info.textContent = 'Membaca PDF…';
  try {
    const [lib, { itemPdf, bacaCbm }] = await Promise.all([pdfjs(), import('./cbm-pdf.js?v=1')]);
    const r = bacaCbm(await itemPdf(lib, await fail.arrayBuffer()));
    if (!r.sah) throw { mesej: 'Fail ini bukan laporan CBM (ICR-S). Sila pilih PDF asal daripada CBM.' };
    isiCbm(f, r, inp.dataset.ic);
  } catch (err) {
    console.error(err);
    info.className = 'cbm-info small warn-box';
    info.textContent = err?.mesej || 'PDF tidak dapat dibaca. Pastikan ia PDF asal CBM (bukan gambar / scan), atau isi secara manual.';
  } finally { inp.value = ''; }
});
let borangCbm = null;
function isiCbm(f, r, ic) {
  const info = f.querySelector('.cbm-info');
  const set = (n, v) => { const el = f.querySelector(`[name=${n}]`); if (el) el.value = v ?? ''; };
  set('tarikh', r.tarikh); set('skor', r.skor ?? ''); set('sebab', r.sebab); set('enquiry', r.enquiry); set('saa', r.saa);
  document.getElementById('bcbm').innerHTML = (r.pinjaman || []).map(barisCbm).join('');
  const icLain = r.ic && r.ic !== ic;
  info.className = 'cbm-info small ' + (icLain ? 'warn-box' : 'ok-box');
  info.innerHTML = (icLain ? `⚠️ <b>No. IC dalam PDF (${esc(fmtIc(r.ic))}) tidak sama</b> dengan peserta ini. Pastikan PDF betul sebelum simpan.<br>` : '')
    + `✅ Dibaca: skor <b>${r.skor ?? '-'}</b>, <b>${(r.pinjaman || []).length}</b> pinjaman, ${r.enquiry} enquiry.`
    + (r.amaran?.length ? `<br>⚠️ ${r.amaran.map(esc).join(' ')}` : '') + '<br>Semak di bawah, kemudian tekan <b>SIMPAN CBM</b>.';
}
ACTS.isiCbmBorang = (_, el) => { const f = el.closest('form'); if (borangCbm) isiCbm(f, borangCbm, f.dataset.ic); };
FORMS.cbm = async (v, f) => {
  const ic = f.dataset.ic, tk = v.tarikh.trim();
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(tk)) throw { mesej: 'Tarikh laporan CBM mesti format DD/MM/YYYY.' };
  const skor = v.skor === '' ? null : Number(v.skor);
  if (skor != null && (skor < 300 || skor > 850)) throw { mesej: 'Skor MySCoRE mesti antara 300 hingga 850.' };
  if (skor == null && !v.sebab) throw { mesej: 'Pilih sebab tiada skor.' };
  const pinjaman = [];
  for (const b of f.querySelectorAll('.bcbm')) {
    const g = n => b.querySelector(`[name=${n}]`).value.trim();
    if (!g('fasiliti') && !g('baki') && !g('had')) continue;
    if (g('mula') && bulanIdx(g('mula')) == null) throw { mesej: 'Tarikh pinjaman CBM mesti format MM/YYYY.' };
    pinjaman.push({ mula: g('mula'), kapasiti: g('kapasiti'), pemberi: g('pemberi').toUpperCase(), fasiliti: g('fasiliti').toUpperCase(),
      baki: Number(g('baki')) || 0, had: Number(g('had')) || 0, cagaran: g('cagaran'), conduct: parseConduct(g('conduct')), lgl: g('lgl'), lglTarikh: g('lglTarikh') });
  }
  await DB.simpanCbm(ic, { tarikh: tk, skor, sebab: skor == null ? v.sebab : '', enquiry: Number(v.enquiry) || 0, saa: Number(v.saa) || 0, pinjaman }, me);
  if (urusMohon() && borangCbm) await DB.buangCbmMohon(ic).catch(() => {});
  setFlash('CBM disimpan. Ebook percuma peserta kini dibuka.');
  route();
};
document.addEventListener('input', e => {
  if (e.target.name !== 'tarikh' || !e.target.closest('form[data-f=cbm]')) return;
  const v = e.target.value.replace(/[^\d]/g, '').slice(0, 8);
  e.target.value = v.length > 4 ? `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}` : v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v;
});
FORMS.namaSemakan = async (v, f) => { await DB.simpanSemakan(f.dataset.ic, { nama: v.nama.trim() }, me); setFlash('Nama disimpan.'); route(); };

function kiraLangsung(f) {
  const v = Object.fromEntries(new FormData(f)), k = kira(v), el = f.querySelector('#live');
  if (!el) return;
  el.className = `live z-${k.zon}`;
  el.innerHTML = k.A ? `<div>C · Jumlah luar slip: <b>${rm(k.C)}</b></div><div>D · Gaji bersih sebenar: <b>${rm(k.D)}</b></div>
    <div>% slip: <b>${pct(k.pSlip)}</b> · % sebenar: <b>${pct(k.pSebenar)}</b></div><div class="zon">${ZON[k.zon][0]}</div>` : '<span class="muted">Isi A & B untuk kiraan.</span>';
}
FORMS.semakan = async (v, f) => {
  const ic = f.dataset.ic, num = k => Math.max(0, Number(v[k]) || 0);
  const data = { pendapatan: num('pendapatan'), bersihSlip: num('bersihSlip'), kereta: num('kereta'), kadKredit: num('kadKredit'), payLater: num('payLater'), lainLuar: num('lainLuar'), catatan: (v.catatan || '').trim(), gajiAt: new Date() };
  if (!data.pendapatan) throw { mesej: 'Isi jumlah pendapatan (A).' };
  if (data.bersihSlip > data.pendapatan) throw { mesej: 'Gaji bersih slip (B) tidak boleh melebihi pendapatan (A).' };
  await DB.simpanSemakan(ic, data, me);
  if (urusMohon() && f.closest('main')?.querySelector('img[alt="Slip gaji"]')) await DB.buangSlipMohon(ic).catch(() => {});
  setFlash('Semakan gaji disimpan. Ebook percuma peserta kini dibuka.');
  route();
};
ACTS.padamSemakan = async ({ ic }) => { await DB.padamSemakan(ic); setFlash('Semakan dipadam.'); go('#/admin'); };

// --- Ebook (admin) ---
r('/admin/ebook', async () => {
  const es = await DB.semuaEbook();
  return { title: 'Urus Ebook', back: '#/admin', body: `${tabsAdmin('e')}
<form data-f="muatNaik" class="card"><h2>Muat naik ebook (PDF)</h2>
  <p class="small muted">PDF ditukar kepada gambar halaman dan disimpan dalam Firebase (dilindungi). Fail PDF asal tidak disimpan dan tidak boleh dimuat turun peserta.</p>
  <input type="file" name="pdf" accept="application/pdf" multiple required>
  <label class="cb"><input type="checkbox" name="percuma"> Ebook PERCUMA (dibuka selepas semakan)</label>
  <button class="btn">MUAT NAIK</button>
  <div id="kemajuan" class="small"></div>
</form>
${es.map((e, i) => `<div class="li ebrow">
  ${e.cover ? `<img src="${e.cover}" alt="">` : '<span class="nocv">📘</span>'}
  <div class="f1"><b>${esc(e.tajuk)}</b><div class="s">${e.halaman} halaman · ${e.siap ? (e.percuma ? '<span class="pill g">PERCUMA</span>' : '<span class="pill">PREMIUM</span>') : '<span class="pill r">TIDAK LENGKAP</span>'}</div>
  <div class="acts">
    <button class="chip" data-act="susun" data-id="${e.id}" data-d="-1" ${i ? '' : 'disabled'}>↑</button>
    <button class="chip" data-act="susun" data-id="${e.id}" data-d="1" ${i < es.length - 1 ? '' : 'disabled'}>↓</button>
    <button class="chip" data-act="togolPercuma" data-id="${e.id}" data-v="${e.percuma ? '' : '1'}">${e.percuma ? 'Jadikan premium' : 'Jadikan percuma'}</button>
    <button class="chip" data-act="namaEbook" data-id="${e.id}" data-t="${esc(e.tajuk)}">Nama</button>
    ${e.siap ? `<a class="chip" href="#/baca/${e.id}">Baca</a>` : ''}
    <button class="chip r" data-act="padamEbook" data-id="${e.id}" data-confirm="Padam ebook ${esc(e.tajuk)}?">Padam</button>
  </div></div></div>`).join('') || '<p class="muted">Belum ada ebook.</p>'}` };
}, 'admin');

ACTS.togolPercuma = async ({ id, v }) => { await DB.kemasEbook(id, { percuma: !!v }); route(); };
ACTS.namaEbook = async ({ id, t }) => { const n = prompt('Nama ebook:', t); if (n && n.trim()) { await DB.kemasEbook(id, { tajuk: n.trim() }); route(); } };
ACTS.padamEbook = async ({ id }) => { await DB.padamEbook(await DB.getEbook(id)); setFlash('Ebook dipadam.'); route(); };
ACTS.susun = async ({ id, d }) => {
  const es = await DB.semuaEbook(), i = es.findIndex(e => e.id === id), j = i + Number(d);
  if (j < 0 || j >= es.length) return;
  [es[i], es[j]] = [es[j], es[i]];
  await Promise.all(es.map((e, n) => e.susunan === n ? null : DB.kemasEbook(e.id, { susunan: n })));
  route();
};

let pdfLib = null;
async function pdfjs() {
  if (pdfLib) return pdfLib;
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  pdfLib = window.pdfjsLib;
  pdfLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  return pdfLib;
}
async function jpeg(page, lebar, maks) {
  const v1 = page.getViewport({ scale: 1 });
  const vp = page.getViewport({ scale: lebar / v1.width });
  const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  let q = 0.82, url;
  do { url = c.toDataURL('image/jpeg', q); q -= 0.08; } while (url.length > maks && q > 0.3);
  return { url, w: v1.width, h: v1.height };
}
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'ebook';
FORMS.muatNaik = async (v, f) => {
  const fail = [...f.pdf.files], out = f.querySelector('#kemajuan');
  const lib = await pdfjs();
  const sedia = await DB.semuaEbook();
  let susunan = sedia.length;
  for (const [fi, file] of fail.entries()) {
    out.textContent = `Membaca ${file.name}…`;
    const pdf = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
    const meta = await pdf.getMetadata().catch(() => ({}));
    const tajuk = (meta?.info?.Title || file.name.replace(/\.pdf$/i, '').replace(/[_]+/g, ' ')).trim();
    const halaman = []; let w = 420, h = 595, cover = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      out.textContent = `(${fi + 1}/${fail.length}) ${tajuk}: menukar halaman ${i}/${pdf.numPages}…`;
      const pg = await pdf.getPage(i);
      const j = await jpeg(pg, 1100, 900000);
      halaman.push(j.url);
      if (i === 1) { w = j.w; h = j.h; cover = (await jpeg(pg, 320, 60000)).url; }
    }
    const id = `${slug(tajuk)}-${Math.random().toString(36).slice(2, 6)}`;
    await DB.muatNaikEbook({ id, tajuk, percuma: !!v.percuma, susunan: susunan++, cover, w, h }, halaman,
      (n, t) => { out.textContent = `(${fi + 1}/${fail.length}) ${tajuk}: memuat naik ${n}/${t}…`; });
  }
  setFlash(`${fail.length} ebook dimuat naik.`);
  route();
};

// ================= MULA =================
async function muatMe() {
  me = DB.auth.currentUser ? await DB.getUser(DB.auth.currentUser.uid) : null;
  ejenSaya = me?.ejen ? await DB.getEjen(me.ejen).catch(() => null) : null;
}
window.addEventListener('hashchange', route);
if (DB.dikonfigur) {
  DB.onAuth(async u => {
    if (menungguDaftar) return;
    semakan = null;
    await muatMe().catch(() => { me = null; });
    const awam = /^#\/(login|daftar|borang|aktif\/)/.test(location.hash);
    if (u && !me && !location.hash.startsWith('#/aktif/')) { go('#/lengkap'); return; }
    if (!u && !awam) { go('#/login'); return; }
    if (u && ['#/login', '#/daftar', '', '#/'].includes(location.hash)) { go('#/'); return; }
    route();
  });
} else route();
if ('serviceWorker' in navigator && !location.search.includes('emu')) navigator.serviceWorker.register('sw.js').catch(() => {});

// ================= PENDAFTARAN QR =================
const PERSETUJUAN = nama => `Saya, <b>${esc(nama || '…')}</b>, bersetuju:
  <ol><li>Maklumat dan salinan IC saya digunakan untuk pendaftaran ${esc(CFG.namaApps)} dan semakan kewangan (Semakan Gaji / SPEKAR / CBM) yang saya pilih.</li>
  <li>Penceramah boleh melihat laporan SPEKAR / CBM yang saya serahkan bagi tujuan semakan.</li>
  <li>Saya boleh dihubungi berkaitan perancangan kewangan, takaful dan pembiayaan.</li>
  <li>Maklumat saya disimpan dengan selamat dan tidak dikongsi kepada pihak lain tanpa kebenaran saya. Saya boleh menarik balik persetujuan ini pada bila-bila masa.</li></ol>`;
const SEMAK = { gaji: 'Semakan Gaji', spekar: 'SPEKAR', cbm: 'CBM' };
const gelaran = ic => ic && Number(String(ic).slice(-1)) % 2 === 0 ? 'Puan' : 'Encik';
const waPeserta = (tel, teks) => { let n = digit(tel); if (n.startsWith('0')) n = '6' + n; return `https://wa.me/${n}?text=${encodeURIComponent(teks)}`; };
const pautanApps = () => location.href.split('#')[0];

r('/borang', async (_, q) => { const ej = q.e ? await DB.getEjen(q.e).catch(() => null) : null; return { title: 'Daftar ' + CFG.namaApps, body: `
<div class="hero"><img src="icon.svg?v=2" alt=""><h1>${esc(CFG.namaApps)}</h1><p>Borang pendaftaran peserta taklimat</p></div>
${ej ? `<div class="card ej-borang">👤 Ejen anda: <b>${esc(ej.nama)}</b></div>` : ''}
<form data-f="borang" class="card borang" data-ref="${esc(ej ? '' : q.ref || '')}" data-e="${esc(ej ? q.e : '')}">
  <h2>1 · Maklumat diri</h2>
  <label for="b-nama">Nama penuh (seperti dalam IC)</label><input id="b-nama" name="nama" required minlength="2" maxlength="100" autocomplete="name">
  <label for="b-ic">No. IC</label><input id="b-ic" name="ic" required inputmode="numeric" maxlength="14" placeholder="cth 900101-01-1234">
  <label for="b-tel">No. telefon (WhatsApp)</label><input id="b-tel" name="telefon" type="tel" required inputmode="tel" placeholder="cth 0123456789">
  <label for="b-agensi">Nama agensi / jabatan</label><input id="b-agensi" name="agensi" required maxlength="150" placeholder="cth SK Taman Merdeka">
  <h2>2 · Saya nak semak</h2>
  <div class="semak3">${Object.entries(SEMAK).map(([k, t]) => `<label class="cb"><input type="checkbox" name="semak" value="${k}"> ${t}</label>`).join('')}</div>
  <div id="kotakSlip" hidden><label>Slip gaji terkini (gambar atau PDF)</label><input type="file" name="slip" accept="image/*,application/pdf"><div class="pv" data-pv="slip"></div></div>
  <div id="kotakCbm" hidden><label>Laporan CBM (PDF asal, pilihan)</label><input type="file" name="cbm" accept="application/pdf"><div class="small" id="cbmBorang"></div></div>
  <h2>3 · Salinan IC</h2>
  <div class="two"><div><label>IC depan</label><input type="file" name="icDepan" accept="image/*" required><div class="pv" data-pv="icDepan"></div></div>
    <div><label>IC belakang</label><input type="file" name="icBelakang" accept="image/*" required><div class="pv" data-pv="icBelakang"></div></div></div>
  <h2>4 · Persetujuan</h2>
  <div class="setuju" id="teksSetuju">${PERSETUJUAN('')}</div>
  <label>Tandatangan (guna jari)</label>
  <div class="ttd"><canvas id="ttd" width="600" height="220"></canvas><button type="button" class="chip" data-act="padamTtd">Padam</button></div>
  <label class="cb"><input type="checkbox" name="setuju" required> Saya telah membaca dan bersetuju dengan perkara di atas.</label>
  <button class="btn gold">HANTAR</button>
  <div class="small" id="kemajuan"></div>
</form>
<p class="tiny muted center">Maklumat anda hanya dilihat oleh ${ej ? 'ejen anda & admin' : 'admin'}. Gambar IC dipadam selepas pendaftaran diluluskan.</p>` }; }, 'awam');

// tandatangan dengan jari
let ttdAda = false;
new MutationObserver(() => {
  const c = $app.querySelector('#ttd:not([data-siap])'); if (!c) return;
  c.dataset.siap = 1; ttdAda = false;
  const x = c.getContext('2d'); x.lineWidth = 3.2; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#14213d';
  let lukis = false;
  const pt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  c.addEventListener('pointerdown', e => { lukis = true; c.setPointerCapture(e.pointerId); x.beginPath(); x.moveTo(...pt(e)); e.preventDefault(); });
  c.addEventListener('pointermove', e => { if (!lukis) return; x.lineTo(...pt(e)); x.stroke(); ttdAda = true; e.preventDefault(); });
  c.addEventListener('pointerup', () => { lukis = false; });
}).observe($app, { childList: true });
ACTS.padamTtd = () => { const c = document.getElementById('ttd'); c.getContext('2d').clearRect(0, 0, c.width, c.height); ttdAda = false; };

document.addEventListener('input', e => {
  const f = e.target.closest?.('form[data-f=borang]'); if (!f || e.target.name !== 'nama') return;
  f.querySelector('#teksSetuju').innerHTML = PERSETUJUAN(e.target.value.trim());
});
document.addEventListener('change', async e => {
  const f = e.target.closest?.('form[data-f=borang]'); if (!f) return;
  const t = e.target; f._p = f._p || {};
  if (t.name === 'semak') {
    const pilih = [...f.querySelectorAll('[name=semak]:checked')].map(x => x.value);
    f.querySelector('#kotakSlip').hidden = !pilih.includes('gaji'); f.querySelector('[name=slip]').required = pilih.includes('gaji');
    f.querySelector('#kotakCbm').hidden = !pilih.includes('cbm');
    return;
  }
  if (!t.files?.[0]) return;
  const file = t.files[0];
  if (t.name === 'cbm') {
    const info = f.querySelector('#cbmBorang'); info.textContent = 'Membaca PDF…';
    f._p.cbm = (async () => {
      const [lib, { itemPdf, bacaCbm }] = await Promise.all([pdfjs(), import('./cbm-pdf.js?v=1')]);
      const r = bacaCbm(await itemPdf(lib, await file.arrayBuffer()));
      if (!r.sah) { info.textContent = '⚠️ Fail ini bukan laporan CBM asal. Anda boleh teruskan tanpanya.'; return null; }
      info.textContent = `✅ Laporan CBM dibaca (${r.pinjaman.length} pinjaman).`;
      return JSON.parse(JSON.stringify(r));
    })().catch(err => { console.error(err); info.textContent = '⚠️ PDF tidak dapat dibaca. Anda boleh teruskan tanpanya.'; return null; });
    return;
  }
  const pv = f.querySelector(`[data-pv=${t.name}]`); if (pv) pv.textContent = 'Memproses…';
  const opsyen = t.name === 'slip' ? { MAKS: 1300, had: 240000, hal: 2 } : { MAKS: 1000, had: 160000, hal: 1 };
  f._p[t.name] = jpegResit(file, opsyen).then(im => { if (pv) pv.innerHTML = im.map(s => `<img src="${s}" alt="">`).join(''); return im; })
    .catch(err => { console.error(err); if (pv) pv.textContent = '⚠️ Fail tidak dapat dibaca.'; return null; });
});
FORMS.borang = async (v, f) => {
  const ic = digit(v.ic), telefon = digit(v.telefon), semak = [...f.querySelectorAll('[name=semak]:checked')].map(x => x.value);
  if (ic.length !== 12) throw { mesej: 'No. IC mesti 12 digit.' };
  if (telefon.length < 9 || telefon.length > 13) throw { mesej: 'No. telefon tidak sah.' };
  if (!semak.length) throw { mesej: 'Tandakan sekurang-kurangnya satu semakan.' };
  if (!ttdAda) throw { mesej: 'Sila tandatangan dalam kotak.' };
  const p = f._p || {}, out = f.querySelector('#kemajuan'); out.textContent = 'Menyediakan gambar…';
  const [icD, icB, slip, cbmData] = await Promise.all([p.icDepan, p.icBelakang, semak.includes('gaji') ? p.slip : null, semak.includes('cbm') ? p.cbm : null]);
  if (!icD?.[0] || !icB?.[0]) throw { mesej: 'Sila muat naik gambar IC depan dan belakang.' };
  if (semak.includes('gaji') && !slip?.length) throw { mesej: 'Sila muat naik slip gaji.' };
  const c = document.getElementById('ttd');
  const doc = { ic, nama: v.nama.trim(), telefon, agensi: v.agensi.trim(), semak, icDepan: icD[0], icBelakang: icB[0], ttd: c.toDataURL('image/png'), setuju: true };
  if (slip?.length) doc.slip = slip.slice(0, 2);
  if (cbmData) doc.cbmData = cbmData;
  if (f.dataset.ref) doc.ref = f.dataset.ref.slice(0, 19);
  if (f.dataset.e) doc.ejen = f.dataset.e;
  if (JSON.stringify(doc).length > 1000000) throw { mesej: 'Fail terlalu besar. Cuba gambar yang lebih kecil, atau slip gaji 1 muka sahaja.' };
  out.textContent = 'Menghantar…';
  await DB.hantarMohon(doc);
  sessionStorage.setItem('borangNama', doc.nama);
  go('#/borang/terima');
};
r('/borang/terima', () => ({ title: CFG.namaApps, body: `<div class="card center"><div class="mic">✅</div>
  <h2>Terima kasih${sessionStorage.getItem('borangNama') ? ', ' + esc(sessionStorage.getItem('borangNama')) : ''}!</h2>
  <p>Borang anda telah diterima dan <b>sedang disemak</b>.</p>
  <p class="small">Selepas diluluskan, anda akan menerima <b>pautan pengaktifan melalui WhatsApp</b> untuk menetapkan kata laluan.</p></div>` }), 'awam');

// Aktifkan akaun (pautan daripada admin)
r('/aktif/:t', async ({ t }) => {
  if (me) return go('#/');
  const a = await DB.getAktif(t).catch(() => null);
  if (!a) return { title: CFG.namaApps, body: '<div class="card center"><div class="mic">⚠️</div><h2>Pautan tidak sah</h2><p class="small">Sila semak pautan yang diterima, atau hubungi penceramah.</p></div>' };
  if (a.guna) return { title: CFG.namaApps, body: '<div class="card center"><div class="mic">✅</div><h2>Akaun sudah diaktifkan</h2><a class="btn" href="#/login">Log masuk</a></div>' };
  const u = DB.auth.currentUser;
  return { title: 'Aktifkan Akaun', body: `
<div class="hero"><img src="icon.svg?v=2" alt=""><h1>Selamat datang!</h1><p>Pendaftaran anda telah diluluskan.</p></div>
<form data-f="aktif" data-t="${esc(t)}" class="card">
  <dl><dt>Nama</dt><dd>${esc(a.nama)}</dd><dt>No. IC</dt><dd>${esc(icTersembunyi(a.ic))}</dd><dt>Agensi</dt><dd>${esc(a.agensi)}</dd></dl>
  <label for="a-jawatan">Jawatan</label><input id="a-jawatan" name="jawatan" required maxlength="100" placeholder="cth Guru DG41">
  ${u ? `<p class="small">Akaun: <b>${esc(u.email)}</b></p>` : `<label for="a-email">Email</label><input id="a-email" name="email" type="email" required autocomplete="email">
  <label for="a-pw">Tetapkan kata laluan</label><input id="a-pw" name="password" type="password" required minlength="6" autocomplete="new-password">
  <label for="a-pw2">Ulang kata laluan</label><input id="a-pw2" name="password2" type="password" required minlength="6" autocomplete="new-password">
  <p class="tiny muted">Jika email ini sudah ada akaun (cth apps Taklimat Agensi), masukkan kata laluan akaun tersebut.</p>`}
  <button class="btn gold">AKTIFKAN AKAUN</button>
</form>` };
}, 'awam');
FORMS.aktif = async (v, f) => {
  const t = f.dataset.t, a = await DB.getAktif(t);
  if (!a || a.guna) throw { mesej: 'Pautan tidak sah atau sudah digunakan.' };
  const prof = { nama: a.nama, telefon: a.telefon, ic: a.ic, jawatan: v.jawatan.trim(), agensi: a.agensi, token: t, semakPilih: a.semak || [], rujukOleh: a.ref || '', klien: !!a.klien, ejen: a.ejen || '' };
  menungguDaftar = true;
  try {
    if (DB.auth.currentUser) await DB.buatProfil(DB.auth.currentUser, prof);
    else {
      if (v.password !== v.password2) throw { mesej: 'Kata laluan tidak sama.' };
      await DB.daftar({ ...prof, email: v.email.trim(), password: v.password });
    }
  } finally { menungguDaftar = false; }
  await muatMe();
  setFlash('Akaun diaktifkan. Selamat datang!');
  go('#/');
};

// --- Admin: kelulusan & QR ---
r('/admin/kelulusan', async () => {
  const ej = isEjen(me);
  const [ms, ps, ejL] = await Promise.all([DB.senaraiMohon(ej ? me.id : ''), ej ? DB.pesertaEjen(me.id) : DB.semuaPeserta(), ej ? [] : semuaEjen()]);
  const aktif = new Set(ps.map(p => p.ic)), baru = ms.filter(m => m.status === 'baru'), lulus = ms.filter(m => m.status === 'lulus');
  const baris = m => `<a class="li" href="#/admin/kelulusan/${esc(m.ic)}" data-teks="${esc([m.nama, m.ic, m.agensi, m.telefon, namaEjen(m.ejen, ejL)].join(' ').toLowerCase())}">
    <div class="row1"><b>${esc(m.nama)}</b>${m.klien ? '<span class="pill kl">⭐ KLIEN</span>' : ''}${m.status === 'baru' ? '<span class="pill">BARU</span>' : aktif.has(m.ic) ? '<span class="pill g">AKTIF</span>' : '<span class="pill">BELUM AKTIF</span>'}</div>
    <div class="s">${esc(fmtIc(m.ic))} · ${esc(m.agensi)}</div><div class="s">Semak: ${(m.semak || []).map(k => SEMAK[k]).join(', ')} · ${tarikh(m.createdAt)}${m.ref ? ' · dirujuk' : ''}${!ej && m.ejen ? ` · <span class="ej-lbl">👤 ${esc(namaEjen(m.ejen, ejL) || 'ejen')}</span>` : ''}</div></a>`;
  return { title: 'Kelulusan', back: ej ? '#/admin' : '#/', body: `${tabsAdmin('k')}
${ej ? '' : '<a class="btn o sm" href="#/admin/qr">📱 QR & pautan borang</a>'}
<h3>Menunggu kelulusan (${baru.length})</h3>${baru.map(baris).join('') || '<p class="small muted">Tiada borang baru.</p>'}
${lulus.length ? `<h3>Diluluskan (${lulus.length})</h3><input class="cari" data-cari=".li[data-teks]" placeholder="Cari…">${lulus.map(baris).join('')}` : ''}` };
}, 'kerja');
r('/admin/kelulusan/:ic', async ({ ic }) => {
  const m = await DB.getMohon(ic).catch(() => null);
  if (!m) return { title: 'Kelulusan', back: '#/admin/kelulusan', body: '<div class="card">Borang tidak dijumpai.</div>' };
  const ejL = isAdmin(me) ? await semuaEjen() : [], ejAktif = ejL.filter(e => e.role === 'ejen');
  const uid = m.status === 'lulus' ? await DB.uidIc(ic).catch(() => null) : null;
  const kadKlien = uid ? `<div class="card kl-kad"><h3>⭐ Peserta sudah aktif</h3><p class="small">Tukar akses (klien takaful / RM${HARGA}) & isi Polisi Takaful di halaman peserta.</p><a class="btn" href="#/admin/peserta/${uid}">Buka halaman peserta</a></div>`
    : `<div class="card kl-kad"><h3>⭐ Klien takaful</h3>
  <p class="small">${m.klien ? '✅ <b>Ditandakan sebagai KLIEN TAKAFUL.</b> Bila peserta aktifkan akaun, Premium Akses terus terbuka (tanpa had masa).' : 'Jika peserta ini client takaful anda, tandakan sekarang. Bila dia aktifkan akaun, Premium Akses terus terbuka.'}</p>
  ${m.klien ? `<button class="btn o" data-act="klienMohon" data-ic="${esc(ic)}" data-v="0">Batal tanda klien</button>`
    : `<button class="btn gold" data-act="klienMohon" data-ic="${esc(ic)}" data-v="1">⭐ Tandakan sebagai KLIEN TAKAFUL</button>`}
  <p class="tiny muted">Polisi Takaful boleh diisi selepas peserta aktif (Admin → Peserta).</p></div>`;
  const url = m.token ? `${pautanApps()}#/aktif/${m.token}` : '';
  const pesan = `Tahniah ${gelaran(m.ic)} ${m.nama}, akaun ${CFG.namaApps} anda telah diluluskan. Tekan pautan ini untuk tetapkan kata laluan: ${url}`;
  return { title: m.nama, back: '#/admin/kelulusan', body: `
<div class="card"><div class="row1"><h2>${esc(m.nama)}</h2>${m.status === 'baru' ? '<span class="pill">BARU</span>' : '<span class="pill g">DILULUSKAN</span>'}</div>
  <dl><dt>No. IC</dt><dd>${esc(fmtIc(m.ic))}</dd><dt>No. tel</dt><dd><a href="${esc(waPeserta(m.telefon, ''))}" target="_blank" rel="noopener">${esc(m.telefon)}</a></dd>
  <dt>Agensi</dt><dd>${esc(m.agensi)}</dd><dt>Semak</dt><dd>${(m.semak || []).map(k => SEMAK[k]).join(', ')}</dd><dt>Dihantar</dt><dd>${tarikh(m.createdAt)}</dd>
  ${m.ref ? `<dt>Dirujuk</dt><dd>kod ${esc(m.ref)}</dd>` : ''}${m.lulusOleh ? `<dt>Diluluskan</dt><dd>${esc(m.lulusOleh)} · ${tarikh(m.lulusAt)}</dd>` : ''}</dl></div>
${m.icDepan ? `<div class="card"><h3>Salinan IC</h3><div class="icimg"><img src="${m.icDepan}" alt="IC depan"><img src="${m.icBelakang}" alt="IC belakang"></div>
  <p class="tiny muted">Dipadam secara automatik apabila diluluskan.</p></div>` : ''}
${m.slip?.length ? `<div class="card"><h3>Slip gaji</h3><div class="rsimg">${m.slip.map(s => `<img src="${s}" alt="Slip">`).join('')}</div>
  <a class="btn sm" href="#/admin/semakan/${esc(ic)}">Isi Semakan Gaji</a><p class="tiny muted">Dipadam selepas Semakan Gaji disimpan.</p></div>` : ''}
${m.cbmData ? `<div class="card"><h3>Laporan CBM (dibaca dari PDF)</h3><p class="small">Skor <b>${esc(m.cbmData.skor ?? '-')}</b> · ${m.cbmData.pinjaman?.length || 0} pinjaman · tarikh ${esc(m.cbmData.tarikh || '-')}</p>
  <a class="btn sm" href="#/admin/semakan/${esc(ic)}">Buka borang CBM</a></div>` : ''}
${kadKlien}
${isAdmin(me) && ejAktif.length && !uid ? `<div class="card"><h3>👤 Ejen</h3><p class="small">${m.ejen ? `Borang ini masuk melalui QR ejen <b>${esc(namaEjen(m.ejen, ejL))}</b>.` : 'Client anda sendiri (admin).'}</p>
  <select id="pilihEjenM"><option value="">— Saya (admin) —</option>${ejAktif.map(e => `<option value="${e.id}" ${m.ejen === e.id ? 'selected' : ''}>${esc(e.nama)}</option>`).join('')}</select>
  <button class="btn sm" data-act="tukarEjenMohon" data-ic="${esc(ic)}">Simpan ejen</button>
  <p class="tiny muted">Selepas peserta aktif, tukar ejen di halaman peserta.</p></div>` : ''}
<div class="card"><h3>Persetujuan & tandatangan</h3><div class="setuju small">${PERSETUJUAN(m.nama)}</div><img class="ttdimg" src="${m.ttd}" alt="Tandatangan"></div>
${m.status === 'baru' ? `<button class="btn gold" data-act="lulusMohon" data-ic="${esc(ic)}">✅ LULUSKAN</button>
<button class="btn r" data-act="tolakMohon" data-ic="${esc(ic)}" data-confirm="Tolak & padam borang ${esc(m.nama)}? Peserta boleh hantar semula.">Tolak</button>`
  : `<div class="card"><h3>Pautan pengaktifan</h3><input id="pautanAktif" readonly value="${esc(url)}" onclick="this.select()">
  <a class="btn" id="waAktif" href="${esc(waPeserta(m.telefon, pesan))}" target="_blank" rel="noopener">📲 Hantar melalui WhatsApp</a></div>`}` };
}, 'kerja');
ACTS.tukarEjenMohon = async ({ ic }) => {
  const v = document.getElementById('pilihEjenM')?.value || '', m = await DB.getMohon(ic);
  await DB.setEjenMohon(ic, v);
  if (m.token) await DB.setEjenAktif(m.token, v).catch(e => console.warn(e));
  setFlash('Ejen borang dikemas kini.'); route();
};
ACTS.lulusMohon = async ({ ic }) => { await DB.luluskanMohon(await DB.getMohon(ic), me); setFlash('Diluluskan. Hantar pautan pengaktifan kepada peserta melalui WhatsApp.'); route(); };
ACTS.klienMohon = async ({ ic, v }) => { await DB.klienMohon(await DB.getMohon(ic), v === '1'); setFlash(v === '1' ? 'Ditandakan sebagai klien takaful.' : 'Tanda klien dibatalkan.'); route(); };
ACTS.tolakMohon = async ({ ic }) => { await DB.tolakMohon(ic); setFlash('Borang ditolak.'); go('#/admin/kelulusan'); };
// pautan borang QR: ejen → #/borang?e=<uid ejen>; admin → #/borang (atau ?e= untuk QR seorang ejen)
const pautanBorang = e => `${pautanApps()}#/borang${e ? '?e=' + e : ''}`;

let qrLib = null;
async function qrcodeJs() {
  if (qrLib) return qrLib;
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  return (qrLib = window.qrcode);
}
r('/admin/qr', async (_, q) => {
  const e = isEjen(me) ? me.id : (q.e || ''), ej = e ? await DB.getEjen(e).catch(() => null) : null;
  const url = pautanBorang(e), qr = (await qrcodeJs())(0, 'M'); qr.addData(url); qr.make();
  return { title: e ? 'QR Ejen' : 'QR Pendaftaran', back: isEjen(me) ? '#/admin' : e ? `#/admin/ejen/${e}` : '#/admin/kelulusan', body: `${isEjen(me) ? tabsAdmin('q') : ''}
<div class="qrkad" id="qrkad"><img class="lg" src="icon.svg?v=2" alt=""><b>${esc(CFG.namaApps).toUpperCase()}</b><span>Imbas untuk daftar</span>
  <div class="qr">${qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true })}</div><small>${ej ? 'Ejen: ' + esc(ej.nama) : 'Semakan Gaji · SPEKAR · CBM'}</small></div>
<button class="btn gold" data-act="muatQr" data-e="${esc(e)}">⬇️ Muat turun QR (PNG)</button>
<label>Pautan borang</label><input readonly value="${esc(url)}" onclick="this.select()">
<p class="tiny muted">${e ? `Client yang daftar melalui QR / pautan ini terus masuk di bawah ${isEjen(me) ? 'anda' : 'ejen ini'}. Borang masuk ke tab Kelulusan ${isEjen(me) ? 'anda' : 'ejen (admin juga nampak)'}.` : 'Cetak QR ini atau paparkan di skrin semasa taklimat. Semua borang masuk ke tab Kelulusan.'}</p>` };
}, 'kerja');
ACTS.muatQr = async ({ e }) => {
  const ej = e ? await DB.getEjen(e).catch(() => null) : null;
  const url = pautanBorang(e), qr = (await qrcodeJs())(0, 'M'); qr.addData(url); qr.make();
  const n = qr.getModuleCount(), sel = 20, tepi = 80, w = n * sel + tepi * 2, h = w + 260;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = '#0a0a0f'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(tepi - 20, 170, n * sel + 40, n * sel + 40);
  x.fillStyle = '#000'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (qr.isDark(r, k)) x.fillRect(tepi + k * sel, 190 + r * sel, sel, sel);
  x.fillStyle = '#f5c542'; x.textAlign = 'center'; x.font = 'bold 64px sans-serif'; x.fillText(CFG.namaApps.toUpperCase(), w / 2, 95);
  x.font = '36px sans-serif'; x.fillText('Imbas untuk daftar', w / 2, 145); x.fillText(ej ? 'Ejen: ' + ej.nama : 'Semakan Gaji · SPEKAR · CBM', w / 2, h - 30);
  const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = ej ? `QR-${ej.nama.split(' ')[0]}.png` : 'QR-Daftar.png'; document.body.appendChild(a); a.click(); a.remove();
};

// --- Pasang apps (PWA) ---
let promptPasang = null;
const IOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptPasang = e; if (['', '#/'].includes(location.hash)) route(); });
const kadPasang = () => STANDALONE || localStorage.getItem('pasangTutup') || !(promptPasang || IOS) ? '' : `
<div class="card pasang"><img src="icon.svg?v=2" alt=""><div><b>Pasang ${esc(CFG.namaApps)} di telefon</b>
  <span class="small">${promptPasang ? 'Ikon di skrin utama, buka seperti apps biasa.' : 'Tekan <b>⬆️ Kongsi</b> di bawah, kemudian <b>"Add to Home Screen"</b>.'}</span></div>
  ${promptPasang ? '<button class="btn sm gold" data-act="pasang">Pasang</button>' : ''}<button class="x" data-act="tutupPasang" aria-label="Tutup">✕</button></div>`;
ACTS.pasang = async () => { if (!promptPasang) return ACTS.caraPasang(); promptPasang.prompt(); await promptPasang.userChoice.catch(() => {}); promptPasang = null; route(); };
ACTS.tutupPasang = () => { localStorage.setItem('pasangTutup', 1); route(); };
ACTS.caraPasang = () => promptPasang ? ACTS.pasang() : modal(`<img src="icon.svg?v=2" alt="" style="width:72px;border-radius:16px"><h3>Pasang ${esc(CFG.namaApps)}</h3>
  <p><b>iPhone (Safari):</b> tekan ⬆️ <b>Kongsi</b> → <b>Add to Home Screen</b> → Add.</p>
  <p><b>Android (Chrome):</b> tekan ⋮ menu → <b>Install app</b> / <b>Add to Home screen</b>.</p>`);

// ================= FASA 2: LANGKAH SETERUSNYA, PERLINDUNGAN SAYA & BANNER =================
function waBiaya() {
  const teks = `Salam, saya ${me.nama} (IC ****-${String(me.ic || '').slice(-4)}, ${me.agensi}). Saya ingin memohon pembiayaan peribadi.`;
  return CFG.whatsappBiaya ? `https://wa.me/${digit(CFG.whatsappBiaya)}?text=${encodeURIComponent(teks)}` : waLink(teks);
}
const kunciBaca = () => 'dibaca:' + (me?.id || '');
function tandaBaca(id) { try { const s = new Set(JSON.parse(localStorage.getItem(kunciBaca()) || '[]')); s.add(id); localStorage.setItem(kunciBaca(), JSON.stringify([...s])); } catch { /* storan penuh */ } }
const sudahBaca = () => { try { return new Set(JSON.parse(localStorage.getItem(kunciBaca()) || '[]')); } catch { return new Set(); } };

// --- Kad "Langkah Seterusnya Anda": peraturan tetap, 3 tindakan teratas ---
function langkahSenarai({ sm, k, cb, cbA, penuh, percuma, lind, resit, txs }) {
  const L = [], add = (ikon, teks, btn) => L.push({ ikon, teks, btn });
  const SIAP = { gaji: adaGaji, spekar: adaSpekar, cbm: adaCbm };
  const belum = (me.semakPilih || []).filter(x => SIAP[x] && !SIAP[x](sm));
  // 1 semakan dipilih dalam borang QR belum siap
  if (belum.length) add('⏳', `${belum.map(x => SEMAK[x]).join(' & ')} anda sedang diproses oleh penceramah.`);
  // 2 gaji bersih MERAH
  const ebGaji = percuma.find(e => /gaji\s*bersih/i.test(e.tajuk)) || percuma[0];
  if (k?.zon === 'merah' && ebGaji) add('📕', `Gaji bersih sebenar anda <b>${pct(k.pSebenar)}</b> (zon merah). Baca ebook ${esc(ebGaji.tajuk)} & senaraikan semua potongan.`, { t: 'Baca', href: `#/baca/${ebGaji.id}` });
  // 3 CBM ada tunggakan / tindakan undang-undang
  if (cb && (cbA.kini >= 1 || cbA.lgl.length || ['writeoff', 'bankrap', '90+'].includes(cb.sebab))) {
    const wa = waLink(`Salam, saya ${me.nama} (${icTersembunyi(me.ic)}). Laporan CBM saya ada tunggakan. Saya nak bincang pelan bayaran.`);
    add('⚠️', `Laporan CBM anda ada ${cbA.lgl.length ? 'tindakan undang-undang' : 'tunggakan'}. Bincang pelan bayaran dengan penceramah.`, wa && { t: 'WhatsApp', href: wa, luar: true });
  }
  // 4 gaji bersih MERAH / KUNING
  if (k && k.zon !== 'hijau' && waBiaya()) add('💰', 'Satukan hutang supaya gaji bersih lebih lega. Mohon pembiayaan peribadi.', { t: 'Mohon', href: waBiaya(), luar: true });
  if (penuh) {
    // 5 belum kira perlindungan
    if (!lind) add('🛡️', 'Kira jurang perlindungan keluarga anda.', { t: 'Kira', href: '#/perlindungan' });
    // 6 jurang perlindungan > RM100k
    else if (Number(lind.jurang) > 100000) add('🛡️', `Jurang perlindungan keluarga anda <b>${rm0(lind.jurang)}</b>. Lihat cara tutup jurang bersama FWD Takaful.`, { t: 'FWD', act: 'fwd' });
    // 7 tiada resit tahun semasa
    if (!resit.some(x => x.tahun === tahunIni())) add('📂', `Mula simpan resit ${tahunIni()} untuk tuntutan cukai.`, { t: 'Upload', href: '#/resit/baru' });
    // 8 belum isi Tax Saya
    if (!txs) add('🧮', 'Semak anggaran cukai anda.', { t: 'Tax Saya', href: '#/tax-saya' });
  } else add('⭐', 'Buka semua kemudahan dengan Premium Akses.', { t: 'Premium', href: '#/premium-akses' }); // 9
  // 10 ebook percuma belum dibaca
  if (sm || penuh) { const dibaca = sudahBaca(), x = percuma.find(e => !dibaca.has(e.id)); if (x) add('📘', `Baca ebook percuma anda: ${esc(x.tajuk)}.`, { t: 'Baca', href: `#/baca/${x.id}` }); }
  return L.slice(0, 3);
}
function langkahHtml(o) {
  const L = langkahSenarai(o);
  if (!L.length) return '';
  const btn = b => !b ? '' : b.act ? `<a class="chip lk-b" href="#" data-act="${b.act}">${esc(b.t)} ›</a>`
    : `<a class="chip lk-b" href="${esc(b.href)}"${b.luar ? ' target="_blank" rel="noopener"' : ''}>${esc(b.t)} ›</a>`;
  return `<section class="card langkah"><h3>🧭 Langkah Seterusnya Anda</h3>
  ${L.map((x, i) => `<div class="lk"><span class="lk-n">${i + 1}</span><span class="lk-t">${x.ikon} ${x.teks}</span>${btn(x.btn)}</div>`).join('')}</section>`;
}

// --- Banner: satu pada satu masa, ikut keutamaan; tutup = sembunyi untuk sesi ini sahaja ---
function bannerSenarai({ ann, resit, penuh, mata = 0 }, now = new Date()) {
  const B = [], th = now.getFullYear(), m = now.getMonth() + 1, hb = now.getDate(), HARI = 864e5;
  // 1 pengumuman admin
  if (ann?.tajuk && (!ann.tamat || now <= new Date(ann.tamat + 'T23:59:59')))
    B.push({ id: 'ann' + (toDate(ann.at)?.getTime() || ann.tajuk), cls: 'ann', ikon: '📢', tajuk: ann.tajuk, teks: ann.teks, href: ann.pautan, btn: 'Lihat' });
  // 2 akses premium (bayar) hampir tamat
  if (me.akses === 'bayar' && bayarAktif(me)) {
    const hari = Math.ceil((toDate(me.aksesHingga) - now) / HARI);
    if (hari <= 30) B.push({ id: 'tamat' + tarikh(me.aksesHingga), cls: 'tamat', ikon: '⏰', tajuk: `Premium Akses tamat dalam ${hari} hari`, teks: `Akses anda sah sehingga ${tarikh(me.aksesHingga)}. Sambung untuk terus guna semua kemudahan.`,
      href: waLink(`Salam, saya ${me.nama} (${icTersembunyi(me.ic)}). Saya nak sambung Premium Akses ${CFG.namaApps}.`), btn: 'Sambung' });
  }
  // 3 musim e-Filing Borang BE: 1 Mac – 15 Mei
  if ((m >= 3 && m <= 4) || (m === 5 && hb <= 15))
    B.push({ id: 'efiling' + th, cls: 'tax', ikon: '🧾', tajuk: `Musim e-Filing TT${th - 1}`, teks: 'Tarikh akhir e-Filing Borang BE ialah 15 Mei. Semak anggaran cukai & resit anda sekarang.', href: penuh ? '#/tax-saya' : '#/tax', btn: 'Semak' });
  // 4 mata ganjaran hampir luput: 1 Okt – 31 Dis
  if (m >= 10 && mata > 0) B.push({ id: 'mata' + th, cls: 'mata', ikon: '🎁', tajuk: `${mata} mata anda luput 31 Dis`, teks: 'Tebus hadiah sebelum hujung tahun. Mata tidak dibawa ke tahun hadapan.', href: '#/ganjaran', btn: 'Tebus' });
  if (penuh) {
    // 5 tiada resit baharu dalam 30 hari
    const akhir = Math.max(0, ...resit.map(x => toDate(x.createdAt)?.getTime() || 0));
    if (now - akhir > 30 * HARI) B.push({ id: 'resit', cls: 'resit', ikon: '📂', tajuk: 'Ada resit baharu?', teks: 'Tiada resit baharu dalam 30 hari. Simpan sekarang supaya tidak hilang semasa e-Filing.', href: '#/resit/baru', btn: 'Upload' });
  }
  // 6 arkib resit tahun lepas: Jun – Dis
  const lama = m >= 6 ? resit.filter(x => !x.arkib && x.tahun < th) : [];
  if (lama.length) { const t = Math.max(...lama.map(x => x.tahun)); B.push({ id: 'arkib' + t, cls: 'resit', ikon: '🗄️', tajuk: `Arkib resit TT${t}`, teks: 'Sudah selesai e-Filing? Muat turun Buku Resit PDF dan kosongkan gambar resit lama.', href: `#/resit?tahun=${t}`, btn: 'Arkib' }); }
  return B;
}
function bannerHtml(o) {
  const b = bannerSenarai(o).find(x => !sessionStorage.getItem('banner:' + x.id));
  if (!b) return '';
  const luar = /^https?:/.test(b.href || '');
  return `<div class="banner b-${b.cls}" data-banner="${esc(b.id)}"><span class="bi">${b.ikon}</span><div class="bt2"><b>${esc(b.tajuk)}</b>${b.teks ? `<span class="small">${esc(b.teks)}</span>` : ''}</div>
  ${b.href ? `<a class="chip" href="${esc(b.href)}"${luar ? ' target="_blank" rel="noopener"' : ''}>${esc(b.btn)}</a>` : ''}<button class="x" data-act="tutupBanner" data-id="${esc(b.id)}" aria-label="Tutup">✕</button></div>`;
}
ACTS.tutupBanner = ({ id }) => { sessionStorage.setItem('banner:' + id, 1); route(); };

// --- Admin: pengumuman ---
r('/admin/pengumuman', async () => {
  const [a, ej] = await Promise.all([DB.pengumuman().catch(() => null), DB.ejen().catch(() => null)]), aktif = a && new Date() <= new Date(a.tamat + 'T23:59:59');
  return { title: 'Pengumuman', back: '#/admin', body: `${tabsAdmin('i')}
${a ? `<div class="card"><h3>Pengumuman semasa ${aktif ? '<span class="pill g">AKTIF</span>' : '<span class="pill r">TAMAT</span>'}</h3>
  <div class="banner b-ann"><span class="bi">📢</span><div class="bt2"><b>${esc(a.tajuk)}</b>${a.teks ? `<span class="small">${esc(a.teks)}</span>` : ''}</div></div>
  <p class="tiny muted">Dipapar hingga ${esc(a.tamat.split('-').reverse().join('/'))}${a.pautan ? ` · pautan: ${esc(a.pautan)}` : ''} · ${esc(a.oleh || '')}</p>
  <button class="btn o r-o" data-act="padamPengumuman" data-confirm="Padam pengumuman ini?">Padam pengumuman</button></div>` : ''}
<form data-f="pengumuman" class="card"><h2>${a ? 'Ganti pengumuman' : 'Pengumuman baru'}</h2>
  <p class="small muted">Dipaparkan sebagai banner di papan utama semua peserta, setiap kali apps dibuka, sehingga tarikh tamat.</p>
  <label for="p-tajuk">Tajuk</label><input id="p-tajuk" name="tajuk" required maxlength="80" value="${esc(a?.tajuk || '')}" placeholder="cth Taklimat di SK Taman Merdeka">
  <label for="p-teks">Teks (pilihan)</label><textarea id="p-teks" name="teks" maxlength="300">${esc(a?.teks || '')}</textarea>
  <label for="p-pautan">Pautan (pilihan)</label><input id="p-pautan" name="pautan" maxlength="300" value="${esc(a?.pautan || '')}" placeholder="https://… atau #/tax">
  <label for="p-tamat">Papar sehingga</label><input id="p-tamat" name="tamat" type="date" required value="${esc(a?.tamat || '')}">
  <button class="btn gold">SIMPAN & PAPAR</button>
</form>
${ejenBorang(ej)}` };
}, 'admin');
FORMS.pengumuman = async v => {
  const pautan = (v.pautan || '').trim();
  if (pautan && !/^(https?:\/\/|#\/)/.test(pautan)) throw { mesej: 'Pautan mesti bermula dengan https:// atau #/' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.tamat)) throw { mesej: 'Pilih tarikh tamat.' };
  await DB.pengumumanSimpan({ tajuk: v.tajuk.trim(), teks: (v.teks || '').trim(), pautan, tamat: v.tamat }, me);
  setFlash('Pengumuman disimpan dan dipaparkan kepada peserta.'); route();
};
ACTS.padamPengumuman = async () => { await DB.pengumumanPadam(); setFlash('Pengumuman dipadam.'); route(); };

// --- Perlindungan Saya (premium) ---
// Andaian: ganti 70% pendapatan sehingga anak bongsu 21 tahun (5–20 tahun), RM50k setiap anak, RM10k kos akhir hayat
const LINDUNG = { ganti: 0.7, anak: 50000, akhir: 10000, umurSara: 21, min: 5, maks: 20 };
function kiraLindung(v) {
  const n = k => Math.max(0, Number(v?.[k]) || 0);
  const anak = Math.floor(n('anak')), tanggung = v?.status === 'kahwin' || !!v?.ibubapa;
  const tahun = anak > 0 ? Math.min(LINDUNG.maks, Math.max(LINDUNG.min, LINDUNG.umurSara - n('bongsu'))) : tanggung ? LINDUNG.min : 0;
  const pendapatan = n('gaji') * 12 * LINDUNG.ganti * tahun, pendidikan = anak * LINDUNG.anak;
  const perlu = pendapatan + n('hutang') + pendidikan + LINDUNG.akhir, ada = n('polisi') + n('simpanan');
  return { anak, tahun, pendapatan, hutang: n('hutang'), pendidikan, akhir: LINDUNG.akhir, perlu, polisi: n('polisi'), simpanan: n('simpanan'), ada, jurang: Math.max(0, perlu - ada) };
}
const MEDAN_L = ['status', 'anak', 'bongsu', 'ibubapa', 'gaji', 'hutang', 'polisi', 'simpanan'];
let hutangCbm = null;
r('/perlindungan', async () => {
  if (kunciPenuh('Perlindungan Saya')) return;
  const [sm, s] = await Promise.all([semakan || DB.getSemakan(me.ic).catch(() => null), DB.lindung(me.id).catch(() => null)]);
  const p = s || {}, cb = adaCbm(sm) ? sm.cbm : null;
  const pinj = cb ? (cb.pinjaman || []).filter(x => x.kapasiti !== 'Guarantor') : [];
  hutangCbm = cb ? Math.round(pinj.reduce((a, x) => a + (+x.baki || 0), 0)) : null;
  const gaji = p.gaji ?? (adaGaji(sm) ? Number(sm.pendapatan) : ''), hutang = p.hutang ?? (hutangCbm ?? '');
  const nb = (n, l, v, x = '') => `<label for="l-${n}">${l}</label><input id="l-${n}" name="${n}" type="number" step="1" min="0" inputmode="numeric" value="${esc(v ?? '')}" ${x}>`;
  return { title: 'Perlindungan Saya', back: '#/premium-akses', body: `
<div class="card lindung-hero"><span class="pill">🛡️ PERLINDUNGAN SAYA</span><h2>Berapa perlindungan saya perlu?</h2>
  <p class="small">Jika berlaku sesuatu kepada anda, berapa wang keluarga perlukan untuk teruskan hidup, langsaikan hutang dan sekolahkan anak?</p></div>
<form data-lindung class="card" onsubmit="return false">
  <p class="tiny muted">Disimpan dalam akaun anda. <span id="lsimpan" class="ok"></span></p>
  <h2>1 · Keluarga</h2>
  <label for="l-status">Status</label><select id="l-status" name="status"><option value="bujang" ${p.status === 'bujang' ? 'selected' : ''}>Bujang</option><option value="kahwin" ${p.status !== 'bujang' ? 'selected' : ''}>Berkahwin</option></select>
  <div class="two"><div>${nb('anak', 'Bilangan anak', p.anak ?? '')}</div><div>${nb('bongsu', 'Umur anak bongsu', p.bongsu ?? '')}</div></div>
  <label class="cb"><input type="checkbox" name="ibubapa" ${p.ibubapa ? 'checked' : ''}> Saya menanggung ibu bapa</label>
  <h2>2 · Pendapatan & hutang</h2>
  ${nb('gaji', 'Gaji + elaun sebulan (RM)', gaji, 'required')}
  ${!s && adaGaji(sm) ? '<p class="tiny muted">Diisi daripada Semakan Gaji anda.</p>' : ''}
  ${nb('hutang', 'Jumlah baki semua hutang (RM)', hutang)}
  ${hutangCbm != null ? `<p class="tiny muted">CBM: ${rm0(hutangCbm)} (${pinj.length} pinjaman, laporan ${esc(cb.tarikh)}). ${s && Number(p.hutang) !== hutangCbm ? '<a href="#" data-act="hutangCbm">Guna angka CBM</a>' : !s ? 'Diisi automatik.' : ''}</p>` : '<p class="tiny muted">Termasuk rumah, kereta, peribadi & kad kredit.</p>'}
  <h2>3 · Perlindungan sedia ada</h2>
  ${nb('polisi', 'Nilai perlindungan hayat / takaful sedia ada (RM)', p.polisi ?? '')}
  ${nb('simpanan', 'Simpanan yang boleh digunakan keluarga (RM)', p.simpanan ?? '')}
</form>
<div class="card lhasil" id="lhasil"></div>
<p class="tiny muted center">Anggaran panduan sahaja, bukan nasihat kewangan. Andaian: 70% pendapatan diganti sehingga anak bongsu berumur 21 tahun (min 5, maks 20 tahun; 5 tahun jika ada tanggungan tanpa anak), RM50,000 setiap anak untuk pendidikan, RM10,000 kos akhir hayat.</p>` };
});
function lukisLindung(f) {
  const v = Object.fromEntries(new FormData(f)), k = kiraLindung(v), el = document.getElementById('lhasil');
  if (!el) return k;
  const wa = waLink(`Salam, saya ${me.nama}. Jurang perlindungan keluarga saya dianggarkan ${rm0(k.jurang)}. Saya nak tahu cara tutup jurang ini bersama FWD Takaful.`);
  const bar = k.perlu ? Math.min(100, k.ada / k.perlu * 100) : 0;
  el.innerHTML = !Number(v.gaji) ? '<p class="muted center">Isi gaji untuk melihat keperluan perlindungan anda.</p>' : `
  <div class="lh-top ${k.jurang ? '' : 'cukup'}"><span>${k.jurang ? 'Jurang perlindungan anda' : 'Perlindungan anda mencukupi'}</span><b>${rm0(k.jurang)}</b>
    <span>Keperluan ${rm0(k.perlu)} · sedia ada ${rm0(k.ada)}</span><i><em style="width:${bar.toFixed(1)}%"></em></i></div>
  <table class="tb"><tr><td>Ganti pendapatan (70% × ${k.tahun} tahun)</td><td>${rm0(k.pendapatan)}</td></tr>
    <tr><td>Langsai hutang</td><td>${rm0(k.hutang)}</td></tr>
    <tr><td>Pendidikan anak (${k.anak} × RM50,000)</td><td>${rm0(k.pendidikan)}</td></tr>
    <tr><td>Kos akhir hayat</td><td>${rm0(k.akhir)}</td></tr>
    <tr class="tot"><td>Jumlah keperluan</td><td>${rm0(k.perlu)}</td></tr>
    <tr class="mu"><td>− Perlindungan sedia ada</td><td>${rm0(k.polisi)}</td></tr>
    <tr class="mu"><td>− Simpanan</td><td>${rm0(k.simpanan)}</td></tr>
    <tr class="tot"><td>Jurang</td><td>${rm0(k.jurang)}</td></tr></table>
  ${k.jurang ? (wa ? `<a class="btn gold" id="lfwd" href="${esc(wa)}" target="_blank" rel="noopener">🛡️ Tutup jurang ini bersama FWD Takaful</a>` : '') : '<p class="small ok">Tahniah! Semak semula setiap tahun atau bila keluarga bertambah.</p>'}`;
  return k;
}
let lindungTimer = null;
function simpanLindung(f) {
  clearTimeout(lindungTimer);
  lindungTimer = setTimeout(async () => {
    const fd = new FormData(f), v = {};
    MEDAN_L.forEach(k => { v[k] = k === 'ibubapa' ? fd.has(k) : k === 'status' ? fd.get(k) : (fd.get(k) === '' ? '' : Number(fd.get(k)) || 0); });
    v.jurang = kiraLindung(v).jurang;
    const t = document.getElementById('lsimpan');
    try { await DB.lindungSimpan(me.id, v); if (t) t.textContent = '✓ Disimpan'; } catch (e) { console.warn(e); if (t) t.textContent = '⚠️ Gagal simpan'; }
  }, 600);
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const f = e.target.closest?.('form[data-lindung]'); if (f) { lukisLindung(f); simpanLindung(f); } }));
new MutationObserver(() => { const f = $app.querySelector('form[data-lindung]:not([data-siap])'); if (f) { f.dataset.siap = 1; lukisLindung(f); } }).observe($app, { childList: true });
ACTS.hutangCbm = (_, el) => { const f = $app.querySelector('form[data-lindung]'); if (!f || hutangCbm == null) return; f.hutang.value = hutangCbm; el.remove(); lukisLindung(f); simpanLindung(f); };

// ================= FASA 3: AJAK RAKAN & MATA GANJARAN =================
// Rujukan ialah untuk apps. +30 mata bila rakan yang dirujuk dapat Premium Akses (klien / bayar) – disahkan admin.
// Mata ikut tahun kalendar, luput 31 Dis, tiada bawa ke hadapan. Tebus banyak kali dibenarkan.
const HADIAH = [
  { id: 'tumbler', t: 'Tumbler', sub: 'Botol minuman', mata: 30 },
  { id: 'luggage', t: 'Beg Luggage', sub: 'Beg bagasi beroda', mata: 100 },
  { id: 'emas025', t: 'Gold Bar 0.25 g', sub: 'OroDesign · emas 999.9', mata: 250 },
  { id: 'emas05', t: 'Gold Bar 0.5 g', sub: 'OroDesign · emas 999.9', mata: 500 },
];
const kodRujuk = u => String(u?.id || '').slice(0, 10);
const mataTahun = (log, th = tahunIni()) => log.filter(x => x.tahun === th).reduce((a, x) => a + (Number(x.mata) || 0), 0);
let perujukCache = null;
async function cariPerujuk(kod) {
  if (!kod || !isStaf(me)) return null;
  perujukCache = perujukCache || await DB.semuaPeserta().catch(() => []);
  let r = perujukCache.find(p => p.id.startsWith(kod));
  if (!r) { perujukCache = await DB.semuaPeserta().catch(() => []); r = perujukCache.find(p => p.id.startsWith(kod)); }
  return r || null;
}
// Ilustrasi hadiah (dilukis, generik)
function gambarHadiah(id) {
  const emas = (g, lebar) => `<svg viewBox="0 0 120 90" aria-hidden="true"><defs><linearGradient id="ge${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#f5c542"/><stop offset="1" stop-color="#a87800"/></linearGradient></defs>
    <ellipse cx="60" cy="80" rx="${lebar / 2 + 6}" ry="5" fill="#000" opacity=".12"/>
    <path d="M${60 - lebar / 2} 74 L${60 - lebar / 2 + 10} 22 H${60 + lebar / 2 - 10} L${60 + lebar / 2} 74 Z" fill="url(#ge${g})" stroke="#8a6200" stroke-width="1.5"/>
    <path d="M${60 - lebar / 2 + 16} 30 H${60 + lebar / 2 - 16} L${60 + lebar / 2 - 12} 66 H${60 - lebar / 2 + 12} Z" fill="none" stroke="#a87800" stroke-width="1" opacity=".7"/>
    <text x="60" y="44" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="700" fill="#6b4c00">FINE GOLD</text>
    <text x="60" y="55" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="800" fill="#6b4c00">999.9</text>
    <text x="60" y="64" text-anchor="middle" font-family="sans-serif" font-size="7" fill="#6b4c00">${g} g</text>
    <path d="M${60 - lebar / 2 + 14} 26 l6 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>`;
  return {
    tumbler: `<svg viewBox="0 0 120 90" aria-hidden="true"><defs><linearGradient id="gt" x1="0" x2="1"><stop offset="0" stop-color="#1b9e8a"/><stop offset=".5" stop-color="#4fd1b8"/><stop offset="1" stop-color="#127565"/></linearGradient></defs>
      <ellipse cx="60" cy="84" rx="22" ry="4" fill="#000" opacity=".12"/><rect x="42" y="14" width="36" height="9" rx="3" fill="#14213d"/><rect x="47" y="9" width="26" height="7" rx="3" fill="#2c3f6e"/>
      <path d="M43 23 H77 L73 82 H47 Z" fill="url(#gt)"/><rect x="45" y="40" width="30" height="12" fill="#fff" opacity=".25"/><path d="M50 27 L48 76" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/></svg>`,
    luggage: `<svg viewBox="0 0 120 90" aria-hidden="true"><ellipse cx="60" cy="86" rx="28" ry="3.5" fill="#000" opacity=".12"/>
      <path d="M50 22 V8 H70 V22" fill="none" stroke="#14213d" stroke-width="4" stroke-linejoin="round"/>
      <rect x="34" y="22" width="52" height="58" rx="8" fill="#2c3f6e"/><rect x="34" y="22" width="52" height="58" rx="8" fill="none" stroke="#14213d" stroke-width="2"/>
      ${[45, 56, 67, 78].map(x => `<rect x="${x - 2}" y="27" width="4" height="48" rx="2" fill="#4a64a8"/>`).join('')}
      <rect x="34" y="46" width="52" height="5" fill="#f5c542"/><circle cx="42" cy="83" r="4" fill="#14213d"/><circle cx="78" cy="83" r="4" fill="#14213d"/></svg>`,
    emas025: emas('0.25', 70), emas05: emas('0.5', 84),
  }[id] || '';
}

r('/ganjaran', async () => {
  if (clientEjen() || isEjen(me)) return go('#/');
  const [log, tebus] = await Promise.all([DB.mataLog(me.id).catch(() => []), DB.tebusSaya(me.id).catch(() => [])]);
  const th = tahunIni(), mata = mataTahun(log), rakan = log.filter(x => x.jenis === 'rujuk').length;
  const tunggu = tebus.filter(t => t.status === 'minta' && t.tahun === th).reduce((a, t) => a + t.mata, 0), baki = mata - tunggu;
  const url = `${pautanApps()}#/borang?ref=${kodRujuk(me)}`;
  const kongsi = `Salam! Saya guna ${CFG.namaApps} untuk semak gaji bersih, SPEKAR & CBM. Daftar di sini: ${url}`;
  tebus.sort((a, b) => (toDate(b.at) || 0) - (toDate(a.at) || 0));
  return { title: 'Ajak Rakan & Ganjaran', back: '#/', body: `
<div class="card gj-hero"><span class="pill">🎁 MATA ${th}</span><b class="gj-mata">${mata}</b><span>mata terkumpul${tunggu ? ` · ${tunggu} sedang ditebus` : ''}</span>
  <div class="kr3"><div><span>Rakan jadi Premium</span><b>${rakan}</b></div><div><span>Boleh ditebus</span><b>${baki}</b></div><div><span>Luput</span><b>31 Dis</b></div></div></div>
<div class="card"><h3>Pautan rujukan anda</h3>
  <input id="pautanRujuk" readonly value="${esc(url)}" onclick="this.select()">
  <div class="two"><a class="btn sm" id="kongsiWa" href="https://wa.me/?text=${encodeURIComponent(kongsi)}" target="_blank" rel="noopener">📲 Kongsi WhatsApp</a><button class="btn sm o" data-act="salinRujuk">📋 Salin</button></div>
  <ol class="small gj-cara"><li>Kongsi pautan kepada rakan penjawat awam.</li><li>Rakan isi borang pendaftaran melalui pautan anda.</li><li>Bila rakan dapat <b>Premium Akses</b>, anda dapat <b>+30 mata</b>.</li></ol></div>
<h3>Hadiah</h3>
<div class="gj-grid">${HADIAH.map(h => `<div class="gj-h"><div class="gj-img">${gambarHadiah(h.id)}</div><b>${esc(h.t)}</b><span class="tiny muted">${esc(h.sub)}</span>
  <span class="gj-kos">${h.mata} mata</span><button class="btn sm ${baki >= h.mata ? 'gold' : 'o'}" data-act="tebus" data-h="${h.id}" ${baki >= h.mata ? '' : 'disabled'}>${baki >= h.mata ? 'Tebus' : `Perlu ${h.mata - baki} lagi`}</button></div>`).join('')}</div>
${tebus.length ? `<div class="card"><h3>Sejarah tebusan</h3>${tebus.map(t => `<div class="row1 gj-sj"><span>${esc(t.t)} <span class="tiny muted">· ${t.mata} mata · ${tarikh(t.at)}</span></span>${t.status === 'serah' ? '<span class="pill g">Diserahkan</span>' : '<span class="pill">Diproses</span>'}</div>`).join('')}</div>` : ''}
<p class="tiny muted center">Mata dikira ikut tahun kalendar dan luput pada 31 Disember ${th}. Tiada bawa ke tahun hadapan. Hadiah boleh ditebus berulang kali selagi mata mencukupi. Gambar hadiah ialah ilustrasi.</p>` };
});
ACTS.salinRujuk = async (_, el) => { const i = document.getElementById('pautanRujuk'); i.select(); await navigator.clipboard?.writeText(i.value).catch(() => document.execCommand('copy')); el.textContent = '✓ Disalin'; };
ACTS.tebus = async ({ h }) => {
  const x = HADIAH.find(y => y.id === h); if (!x) return;
  const [log, tebus] = await Promise.all([DB.mataLog(me.id), DB.tebusSaya(me.id)]);
  const th = tahunIni(), baki = mataTahun(log) - tebus.filter(t => t.status === 'minta' && t.tahun === th).reduce((a, t) => a + t.mata, 0);
  if (baki < x.mata) return alert('Mata tidak mencukupi.');
  if (!confirm(`Tebus ${x.t} dengan ${x.mata} mata?`)) return;
  await DB.mintaTebus({ uid: me.id, nama: me.nama, telefon: me.telefon, hadiah: x.id, t: x.t, mata: x.mata, tahun: th });
  const wa = waLink(`Salam, saya ${me.nama} (${icTersembunyi(me.ic)}). Saya nak tebus ${x.t} (${x.mata} mata).`);
  await route();
  modal(`<div class="gj-img">${gambarHadiah(x.id)}</div><h3>Permintaan tebus ${esc(x.t)} dihantar</h3>
    <p class="small">Tekan butang di bawah untuk maklumkan melalui WhatsApp dan atur penyerahan hadiah.</p>
    ${wa ? `<a class="btn gold" id="waTebus" href="${esc(wa)}" target="_blank" rel="noopener">📲 Maklumkan melalui WhatsApp</a>` : ''}`);
};

// --- Admin: tebusan & perujuk terbanyak ---
r('/admin/ganjaran', async () => {
  const [ts, ps] = await Promise.all([DB.semuaTebus(), DB.semuaPeserta()]);
  perujukCache = ps;
  const minta = ts.filter(t => t.status === 'minta').sort((a, b) => (toDate(a.at) || 0) - (toDate(b.at) || 0));
  const serah = ts.filter(t => t.status === 'serah').sort((a, b) => (toDate(b.serahAt) || 0) - (toDate(a.serahAt) || 0));
  const baki = {}; for (const u of [...new Set(minta.map(t => t.uid))]) baki[u] = mataTahun(await DB.mataLog(u).catch(() => []));
  const kump = {};
  ps.filter(p => p.rujukOleh).forEach(p => { const k = kump[p.rujukOleh] ||= { daftar: 0, premium: 0 }; k.daftar++; if (p.akses === 'klien' || p.akses === 'bayar') k.premium++; });
  const top = Object.entries(kump).map(([kod, k]) => ({ ...k, kod, p: ps.find(x => x.id.startsWith(kod)) })).sort((a, b) => b.premium - a.premium || b.daftar - a.daftar);
  return { title: 'Mata Ganjaran', back: '#/admin', body: `${tabsAdmin('g')}
<h3>Tebusan menunggu (${minta.length})</h3>
${minta.map(t => `<div class="li"><div class="row1"><b>${esc(t.nama)}</b><span class="pill">${t.mata} mata</span></div>
  <div class="s">${esc(t.t)} · ${tarikh(t.at)} · baki mata ${t.tahun}: <b>${baki[t.uid] ?? '-'}</b>${(baki[t.uid] ?? 0) < t.mata ? ' <span class="warn">⚠️ tidak cukup</span>' : ''}</div>
  <div class="acts"><a class="chip" href="${esc(waPeserta(t.telefon, `Salam ${t.nama}, tentang tebusan ${t.t} anda.`))}" target="_blank" rel="noopener">WhatsApp</a>
  <button class="chip" data-act="serahTebus" data-id="${esc(t.id)}" data-confirm="Tanda ${esc(t.t)} telah diserahkan kepada ${esc(t.nama)}? ${t.mata} mata akan ditolak.">✅ Diserahkan</button>
  <button class="chip r" data-act="batalTebus" data-id="${esc(t.id)}" data-confirm="Batalkan permintaan ini?">Batal</button></div></div>`).join('') || '<p class="small muted">Tiada permintaan.</p>'}
<h3>Perujuk terbanyak</h3>
${top.map((x, i) => `<a class="li" href="${x.p ? `#/admin/peserta/${x.p.id}` : '#'}"><div class="row1"><b>${i + 1}. ${esc(x.p?.nama || 'kod ' + x.kod)}</b><span class="pill g">${x.premium} premium</span></div>
  <div class="s">${x.daftar} rakan daftar · ${x.premium * 30} mata dijana</div></a>`).join('') || '<p class="small muted">Belum ada rujukan.</p>'}
${serah.length ? `<h3>Sudah diserahkan (${serah.length})</h3>${serah.slice(0, 50).map(t => `<div class="li"><div class="row1"><b>${esc(t.nama)}</b><span class="pill g">Diserahkan</span></div>
  <div class="s">${esc(t.t)} · ${t.mata} mata · ${tarikh(t.serahAt)} oleh ${esc(t.serahOleh || '')}</div></div>`).join('')}` : ''}
<p class="tiny muted">+30 mata direkod automatik apabila anda jadikan rakan yang dirujuk KLIEN TAKAFUL atau rekod bayaran RM${HARGA}. Satu rakan dikira sekali sahaja.</p>` };
}, 'admin');
ACTS.serahTebus = async ({ id }) => {
  const t = (await DB.semuaTebus()).find(x => x.id === id); if (!t || t.status !== 'minta') return route();
  const baki = mataTahun(await DB.mataLog(t.uid));
  if (baki < t.mata && !confirm(`Baki mata ${t.nama} hanya ${baki}. Teruskan juga?`)) return;
  await DB.serahTebus(t, me); setFlash(`${t.t} ditanda diserahkan. ${t.mata} mata ditolak.`); route();
};
ACTS.batalTebus = async ({ id }) => { await DB.batalTebus(id); setFlash('Permintaan dibatalkan.'); route(); };

// ================= FASA 3: PENCEN SAYA (premium, penjawat berpencen sahaja) – ANGGARAN =================
// Formula (Portal Pencen JPA): pencen = bulan ÷ 600 × gaji akhir (maks 360 bulan = 60%); ganjaran = 7.5% × bulan × gaji akhir (maks 360 bulan);
// GCR = (gaji akhir + elaun tetap) ÷ 30 × hari cuti (maks 150). Bawah 10 tahun (120 bulan): tiada pencen bulanan, ganjaran sahaja.
// Bersara pilihan: umur ≥ 40 & ≥ 10 tahun. Pencen bulanan bersara pilihan mula umur 55 (lantikan ≥ 12/4/1991).
const PC = { maksBulan: 360, minBulan: 120, maksCuti: 150, wajib: 60 };
function lahirIc(ic) {
  const th = tahunLahir(ic); if (!th) return null;
  const d = new Date(th, Number(ic.slice(2, 4)) - 1, Number(ic.slice(4, 6)));
  return isNaN(d) || d.getMonth() !== Number(ic.slice(2, 4)) - 1 ? null : d;
}
const tambahTahun = (d, n) => new Date(d.getFullYear() + n, d.getMonth(), d.getDate());
const bezaBulan = (a, b) => (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()) - (b.getDate() < a.getDate() ? 1 : 0);
function kiraPencen(v, ic, umurBersara = Number(v.umur) || PC.wajib, kini = new Date()) {
  const lahir = lahirIc(ic), lantik = v.lantik ? new Date(v.lantik + 'T00:00:00') : null;
  if (!lahir || !lantik || isNaN(lantik)) return null;
  const bersara = tambahTahun(lahir, umurBersara), bulan = Math.max(0, bezaBulan(lantik, bersara)), kira = Math.min(bulan, PC.maksBulan);
  const tahunLagi = Math.max(0, Math.floor((bersara - kini) / (365.25 * 864e5)));
  const gajiAkhir = (Number(v.gaji) || 0) * Math.pow(1 + (Number(v.naik) || 0) / 100, tahunLagi), elaun = Number(v.elaun) || 0;
  const layak = bulan >= PC.minBulan, pilihan = umurBersara < PC.wajib;
  const bolehPilihan = !pilihan || (umurBersara >= 40 && layak);
  const awal = lantik < new Date('1991-04-12T00:00:00'), perempuan = Number(String(ic).slice(-1)) % 2 === 0;
  const umurMula = !pilihan ? umurBersara : Math.max(umurBersara, awal ? (perempuan ? 45 : 50) : 55);
  const pencenBln = layak ? kira / 600 * gajiAkhir : 0;
  return { lahir, lantik, bersara, umurBersara, bulan, kira, tahunLagi, gajiAkhir, elaun, layak, pilihan, bolehPilihan, umurMula, mula: tambahTahun(lahir, umurMula),
    pencen: pencenBln, peratus: layak ? kira / 600 * 100 : 0, ganjaran: 0.075 * kira * gajiAkhir,
    gcr: (gajiAkhir + elaun) / 30 * Math.min(Number(v.cuti) || 0, PC.maksCuti), jurang: gajiAkhir + elaun - pencenBln };
}
const MEDAN_P = ['skim', 'lantik', 'umur', 'gaji', 'naik', 'elaun', 'cuti'];
r('/pencen', async () => {
  if (kunciPenuh('Pencen Saya')) return;
  const [sm, s] = await Promise.all([semakan || DB.getSemakan(me.ic).catch(() => null), DB.pencen(me.id).catch(() => null)]);
  const p = s || {}, lahir = lahirIc(me.ic);
  const nb = (n, l, v, x = '') => `<label for="pc-${n}">${l}</label><input id="pc-${n}" name="${n}" type="number" min="0" inputmode="decimal" value="${esc(v ?? '')}" ${x}>`;
  return { title: 'Pencen Saya', back: '#/premium-akses', body: `
<div class="card pencen-hero"><span class="pill">🏛️ PENCEN SAYA · ANGGARAN</span><h2>Berapa pencen saya nanti?</h2>
  <p class="small">Anggaran pencen bulanan, ganjaran dan gantian cuti rehat (GCR) untuk penjawat awam dalam skim pencen.</p></div>
<form data-pencen class="card" onsubmit="return false">
  <p class="tiny muted">Disimpan dalam akaun anda. <span id="pcsimpan" class="ok"></span></p>
  <label>Adakah anda dalam skim pencen?</label>
  <div class="seg pc-skim"><label class="cb"><input type="radio" name="skim" value="ya" ${p.skim !== 'tidak' ? 'checked' : ''}> Ya, berpencen</label><label class="cb"><input type="radio" name="skim" value="tidak" ${p.skim === 'tidak' ? 'checked' : ''}> Tidak (KWSP)</label></div>
  <div id="pcMedan">
  <div class="two"><div><label>Tarikh lahir (dari IC)</label><input readonly value="${lahir ? tarikh(lahir) : '-'}"></div>
    <div><label for="pc-lantik">Tarikh lantikan berpencen</label><input id="pc-lantik" name="lantik" type="date" value="${esc(p.lantik || '')}"></div></div>
  <label for="pc-umur">Umur bersara</label><select id="pc-umur" name="umur">${Array.from({ length: 21 }, (_, i) => 60 - i).map(u => `<option value="${u}" ${Number(p.umur || 60) === u ? 'selected' : ''}>${u} tahun${u === 60 ? ' (wajib)' : ' (bersara awal / pilihan)'}</option>`).join('')}</select>
  <div class="two"><div>${nb('gaji', 'Gaji pokok sekarang (RM)', p.gaji ?? '', 'step="0.01"')}</div><div>${nb('naik', 'Kenaikan gaji setahun (%)', p.naik ?? 3, 'step="0.1" max="20"')}</div></div>
  <div class="two"><div>${nb('elaun', 'Elaun tetap sebulan (RM)', p.elaun ?? '', 'step="0.01"')}</div><div>${nb('cuti', 'Cuti rehat terkumpul (hari)', p.cuti ?? '', 'step="1" max="400"')}</div></div>
  <p class="tiny muted">Gaji pokok sahaja (bukan jumlah pendapatan)${adaGaji(sm) ? `. Jumlah pendapatan dalam Semakan Gaji anda: ${rm(sm.pendapatan)}` : ''}. GCR dikira maksimum 150 hari.</p>
  </div>
</form>
<div id="pchasil"></div>
<p class="tiny muted center"><b>ANGGARAN – rujuk JPA / KWAP untuk angka rasmi.</b> Formula: pencen = bulan perkhidmatan ÷ 600 × gaji akhir (maks 360 bulan, 60%); ganjaran = 7.5% × bulan × gaji akhir; GCR = (gaji akhir + elaun tetap) ÷ 30 × hari cuti (maks 150). Gaji akhir dianggar daripada kenaikan tahunan; pencen sebenar mungkin menggunakan gaji akhir bersamaan (SSPA).</p>` };
});
function lukisPencen(f) {
  const v = Object.fromEntries(new FormData(f)), el = document.getElementById('pchasil'); if (!el) return;
  f.querySelector('#pcMedan').hidden = v.skim === 'tidak';
  if (v.skim === 'tidak') { el.innerHTML = '<div class="card center"><div class="mic">ℹ️</div><p><b>Kalkulator ini untuk penjawat dalam skim pencen sahaja.</b></p><p class="small muted">Untuk ahli KWSP, rancang persaraan dalam Apps Kewangan Anda.</p><a class="btn sm" href="#/rancang">Apps Kewangan Anda</a></div>'; return; }
  const k = kiraPencen(v, me.ic);
  if (!k || !Number(v.gaji)) { el.innerHTML = '<div class="card"><p class="muted center">Isi tarikh lantikan dan gaji pokok untuk melihat anggaran.</p></div>'; return; }
  const banding = [...new Set([55, 58, 60, k.umurBersara])].sort((a, b) => a - b).map(u => ({ u, x: kiraPencen(v, me.ic, u) }));
  const wa = waLink(`Salam, saya ${me.nama}. Anggaran pencen saya ${rm0(k.pencen)} sebulan (jurang ${rm0(k.jurang)} berbanding gaji akhir). Saya nak rancang persaraan.`);
  el.innerHTML = `${!k.bolehPilihan ? `<div class="flash err">Bersara pilihan memerlukan umur sekurang-kurangnya 40 tahun dan 10 tahun perkhidmatan (anda: ${Math.floor(k.bulan / 12)} tahun ${k.bulan % 12} bulan).</div>` : ''}
<div class="card pc-top"><span class="pill">ANGGARAN</span><span>Pencen bulanan${k.pilihan ? ` (mula umur ${k.umurMula})` : ''}</span><b>${k.layak ? rm0(k.pencen) : 'Tidak layak'}</b>
  <span>${k.layak ? `${pct(k.peratus)} daripada gaji akhir ${rm0(k.gajiAkhir)}` : 'Perkhidmatan kurang 10 tahun: tiada pencen bulanan, ganjaran sahaja'}</span>
  <div class="kr3"><div><span>Ganjaran</span><b>${rm0(k.ganjaran)}</b></div><div><span>GCR</span><b>${rm0(k.gcr)}</b></div><div><span>Sekali bayar</span><b>${rm0(k.ganjaran + k.gcr)}</b></div></div></div>
<div class="card"><table class="tb">
  <tr><td>Tarikh bersara (umur ${k.umurBersara})</td><td>${tarikh(k.bersara)}</td></tr>
  <tr><td>Tempoh perkhidmatan</td><td>${Math.floor(k.bulan / 12)} thn ${k.bulan % 12} bln (${k.bulan} bulan)</td></tr>
  <tr class="mu"><td>Bulan dikira (maks 360)</td><td>${k.kira}</td></tr>
  <tr><td>Anggaran gaji akhir (${k.tahunLagi} tahun lagi)</td><td>${rm(k.gajiAkhir)}</td></tr>
  <tr><td>Pencen bulanan (${k.kira} ÷ 600 × gaji akhir)</td><td>${rm(k.pencen)}</td></tr>
  <tr><td>Ganjaran (7.5% × ${k.kira} × gaji akhir)</td><td>${rm(k.ganjaran)}</td></tr>
  <tr><td>GCR ((gaji akhir + elaun) ÷ 30 × ${Math.min(Number(v.cuti) || 0, PC.maksCuti)} hari)</td><td>${rm(k.gcr)}</td></tr>
  ${k.pilihan ? `<tr class="mu"><td>Ganjaran & GCR dibayar</td><td>${tarikh(k.bersara)}</td></tr><tr class="mu"><td>Pencen bulanan mula</td><td>${tarikh(k.mula)}</td></tr>` : ''}
</table></div>
<div class="card"><h3>Bandingkan umur bersara</h3><table class="tb pc-banding"><tr class="hd"><td>Umur</td><td>Bulan</td><td>Pencen</td><td>Ganjaran</td></tr>
  ${banding.map(({ u, x }) => `<tr class="${u === k.umurBersara ? 'tot' : ''}"><td>${u}</td><td>${x.kira}</td><td>${x.layak && x.bolehPilihan ? rm0(x.pencen) : '-'}</td><td>${x.bolehPilihan ? rm0(x.ganjaran) : '-'}</td></tr>`).join('')}</table></div>
${k.layak ? `<div class="card pc-jurang"><h3>Jurang pendapatan selepas bersara</h3>
  <p>Pendapatan bulanan turun daripada <b>${rm0(k.gajiAkhir + k.elaun)}</b> kepada <b>${rm0(k.pencen)}</b>: kurang <b class="warn">${rm0(k.jurang)}</b> sebulan (${pct(k.jurang / (k.gajiAkhir + k.elaun) * 100)}).</p>
  <div class="two"><a class="btn sm" href="#/rancang">📈 Rancang di Apps Kewangan</a>${wa ? `<a class="btn sm gold" id="pcfwd" href="${esc(wa)}" target="_blank" rel="noopener">🛡️ Bincang dengan kami</a>` : ''}</div></div>` : ''}`;
}
let pencenTimer = null;
function simpanPencen(f) {
  clearTimeout(pencenTimer);
  pencenTimer = setTimeout(async () => {
    const fd = new FormData(f), v = {};
    MEDAN_P.forEach(k => { const x = fd.get(k) ?? ''; v[k] = ['skim', 'lantik'].includes(k) ? x : (x === '' ? '' : Number(x) || 0); });
    const t = document.getElementById('pcsimpan');
    try { await DB.pencenSimpan(me.id, v); if (t) t.textContent = '✓ Disimpan'; } catch (e) { console.warn(e); if (t) t.textContent = '⚠️ Gagal simpan'; }
  }, 600);
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => { const f = e.target.closest?.('form[data-pencen]'); if (f) { lukisPencen(f); simpanPencen(f); } }));
new MutationObserver(() => { const f = $app.querySelector('form[data-pencen]:not([data-siap])'); if (f) { f.dataset.siap = 1; lukisPencen(f); } }).observe($app, { childList: true });

// ================= BEBAS HUTANG: EBOOK SNOWBALL / AVALANCHE + KALKULATOR + VIDEO KARTUN =================
// Data pemilik sahaja: eb_hutang/{uid} = { baca: {snowball, avalanche}, hutang: [...], lebih, sekali, bulanSekali, kaedah }.
// Sandaran tempatan (localStorage) supaya peserta tidak tersekat jika simpanan Firestore gagal (cth rules belum dipublish).
const bacaLokal = () => { try { return JSON.parse(localStorage.getItem(`bacaH:${me?.id}`) || '{}'); } catch { return {}; } };
const bacaGabung = d => ({ ...bacaLokal(), ...(d?.baca || {}) });
const sudahBacaH = d => { const b = bacaGabung(d); return !!(b.snowball && b.avalanche); };
const EBOOK_H = { ...EBOOK_HUTANG, piramid: PIRAMID, scam: SCAM };
r('/piramid', (_, q) => bacaEbookH('piramid', q));
r('/scam', (_, q) => bacaEbookH('scam', q));
r('/ebook-hutang/:id', ({ id }, q) => bacaEbookH(id, q));
async function bacaEbookH(id, q) {
  const e = EBOOK_H[id]; if (!e) return go('#/');
  if (!e.percuma && kunciPenuh(e.tajuk)) return;
  const asas = e.percuma ? `#/${id}` : `#/ebook-hutang/${id}`;
  const n = e.muka.length, m = Math.min(n, Math.max(1, Number(q.m) || 1)), mk = e.muka[m - 1];
  const d = m === n ? await DB.hutang(me.id).catch(() => null) : null, siap = !!bacaGabung(d)[id];
  return { title: e.tajuk, back: e.percuma ? '#/' : '#/premium-akses', body: `<div class="hb">
<div class="eb" ${id === 'piramid' ? 'data-pir' : id === 'scam' ? 'data-scam' : ''} style="--eb:${e.warna};--eb2:${e.warna2}">
  <div class="eb-atas"><span>${e.ikon} ${esc(e.tajuk)}</span><span>${m} / ${n}</span></div>
  <div class="eb-prog"><i style="width:${m / n * 100}%"></i></div>
  ${m === 1 ? `<div class="eb-kulit"><span class="ik">${e.ikon}</span><small>${e.label || `EBOOK ${id === 'snowball' ? '1' : '2'} · EDISI PENJAWAT AWAM`}</small><h1>${esc(e.tajuk)}</h1><p>${esc(e.sub)}</p></div>` : ''}
  <article class="eb-muka"><div class="eb-no">${String(m).padStart(2, '0')}</div><h2>${esc(mk.t)}</h2>${mk.h}</article>
  ${mk.kuiz ? `<form class="eb-kz" onsubmit="return false"><h3>🧠 KUIZ · ${mk.kuiz.length} SOALAN</h3><p class="small muted" style="margin:0">Pilih satu jawapan untuk setiap soalan. Kuiz ini pilihan, untuk uji kefahaman anda.</p>
    ${mk.kuiz.map((q0, k) => `<div class="sl"><b>${k + 1}. ${esc(q0.s)}</b>${q0.p.map((x, pi) => `<label><input type="radio" name="s${k}" value="${pi}"> ${esc(x)}</label>`).join('')}</div>`).join('')}
    <button type="button" class="btn" data-act="hantarKuiz" data-id="${id}">Hantar jawapan</button><div class="kz-out"></div></form>` : ''}
  <div class="eb-nav">
    ${m > 1 ? `<a class="btn o" href="${asas}?m=${m - 1}">← Sebelum</a>` : '<span></span>'}
    ${m < n ? `<a class="btn" href="${asas}?m=${m + 1}">Seterusnya →</a>`
      : `<button class="btn gold" data-act="habisBacaH" data-id="${id}">${siap ? '✅ Sudah dibaca – teruskan' : 'Saya dah habis baca ✓'}</button>`}
  </div>
</div></div>` };
}
ACTS.hantarKuiz = ({ id }, el) => {
  const f = el.closest('form'), soal = EBOOK_H[id].muka.at(-1).kuiz, out = f.querySelector('.kz-out');
  const jwp = soal.map((_, k) => f.querySelector(`input[name=s${k}]:checked`)?.value);
  const kosong = jwp.findIndex(x => x == null);
  if (kosong >= 0) { out.innerHTML = `<div class="kz-hasil gagal">Sila jawab soalan ${kosong + 1} dahulu.</div>`; return; }
  let betul = 0;
  soal.forEach((q0, k) => {
    f.querySelectorAll(`input[name=s${k}]`).forEach(i => i.closest('label').classList.remove('betul', 'salah'));
    const pilih = f.querySelector(`input[name=s${k}]:checked`), ok = Number(pilih.value) === q0.j;
    pilih.closest('label').classList.add(ok ? 'betul' : 'salah'); if (ok) betul++;
  });
  out.innerHTML = betul === soal.length ? `<div class="kz-hasil lulus"><b>${betul}/${soal.length} 🎉</b>Tahniah! Anda dah faham ${esc(EBOOK_H[id].faham || EBOOK_H[id].tajuk)}.</div>`
    : `<div class="kz-hasil gagal"><b>${betul}/${soal.length}</b>Hampir! Jawapan bertanda ✗ belum tepat. Tukar jawapan dan hantar sekali lagi.</div>`;
};
ACTS.kuiz = (_, el) => el.querySelector('span')?.classList.add('buka');
ACTS.habisBacaH = async ({ id }) => {
  if (EBOOK_H[id]?.percuma) { const b = { ...bacaLokal(), [id]: true }; try { localStorage.setItem(`bacaH:${me.id}`, JSON.stringify(b)); } catch { /* penuh */ } setFlash(`✅ Tahniah! Anda dah habis baca ${EBOOK_H[id].tajuk}.`); return go('#/'); }
  const lama = await DB.hutang(me.id).catch(() => null) || {};
  const baca = { ...bacaGabung(lama), [id]: true };
  try { localStorage.setItem(`bacaH:${me.id}`, JSON.stringify(baca)); } catch { /* storan penuh */ }
  await DB.hutangSimpan(me.id, { baca }).catch(e => console.warn('simpan tanda baca gagal', e));
  if (sudahBacaH({ baca })) { setFlash('🔓 Tahniah! Rancang Bebas Hutang kini terbuka.'); go('#/hutang'); }
  else { const lain = id === 'snowball' ? 'avalanche' : 'snowball'; setFlash(`✅ Selesai. Satu lagi: ${EBOOK_HUTANG[lain].tajuk}.`); go(`#/ebook-hutang/${lain}`); }
};

let pilihKaedah = 'avalanche';
const SUMBER_H = {
  spekar: 'Dari SPEKAR: baki = ansuran × bulan berbaki (termasuk keuntungan), jadi kadar 0%. Langsai awal biasanya dapat rebat.',
  cbm: 'Dari laporan CBM. Semak & lengkapkan kadar dan bayaran minimum.',
  gaji: 'Dari Semakan Gaji. Isi baki semasa dari penyata.',
};
function barisHutang(h = {}) {
  const flat = h.jenisKadar === 'flat', v = k => esc(h[k] ?? '');
  return `<div class="hrow">
    <div class="row1"><input name="nama" placeholder="Nama hutang (cth Koperasi / Kad Maybank)" value="${v('nama')}" aria-label="Nama hutang"><button type="button" class="x" data-act="buangHutang" aria-label="Buang">✕</button></div>
    <input type="hidden" name="sumber" value="${v('sumber')}">
    <div class="two"><div><label>Baki semasa (RM)</label><input name="baki" type="number" step="0.01" min="0" inputmode="decimal" value="${v('baki')}"></div>
      <div><label>Bayaran minimum / potongan sebulan (RM)</label><input name="minimum" type="number" step="0.01" min="0" inputmode="decimal" value="${v('minimum')}"></div></div>
    <div class="two"><div><label>Kadar setahun (%)</label><input name="kadar" type="number" step="0.01" min="0" inputmode="decimal" value="${v('kadar')}"></div>
      <div><label>Jenis kadar</label><select name="jenisKadar"><option value="berkurang" ${!flat ? 'selected' : ''}>Baki berkurang (kad, PTPTN)</option><option value="flat" ${flat ? 'selected' : ''}>Flat (koperasi, peribadi, kereta)</option></select></div></div>
    ${flat ? `<label>Tempoh asal pinjaman (tahun) – untuk tukar kadar flat kepada kadar sebenar</label><input name="tempoh" type="number" step="1" min="1" inputmode="numeric" value="${v('tempoh')}">
      <p class="tiny muted kef"></p>` : ''}
    ${SUMBER_H[h.sumber] ? `<p class="sumber">ℹ️ ${SUMBER_H[h.sumber]}</p>` : ''}
  </div>`;
}
function bacaHutang(f) {
  const g = nm => f.querySelector(`[name=${nm}]`)?.value ?? '';
  const hutang = [...f.querySelectorAll('.hrow')].map(r0 => {
    const q = nm => r0.querySelector(`[name=${nm}]`)?.value ?? '';
    return { nama: q('nama').trim().slice(0, 60), baki: q('baki'), minimum: q('minimum'), kadar: q('kadar'), jenisKadar: q('jenisKadar'), tempoh: q('tempoh'), sumber: q('sumber') };
  });
  return { hutang, lebih: g('lebih'), sekali: g('sekali'), bulanSekali: g('bulanSekali'), kaedah: pilihKaedah };
}
const FAS_H = { OTLNFNCE: 'Pinjaman peribadi', PELNFNCE: 'Pinjaman peribadi', HPCARLN: 'Pinjaman kereta', PCPASCAR: 'Pinjaman kereta', CRDTCARD: 'Kad kredit', OVRDRAFT: 'Overdraf', STLNFNCE: 'PTPTN / pinjaman pelajaran' };
// Senarai hutang daripada semakan (SPEKAR, CBM, Semakan Gaji). Pinjaman rumah tidak dimasukkan.
function hutangDariSemakan(sm) {
  const out = [], unik = n => { let x = n, i = 2; while (out.some(h => h.nama === x)) x = `${n} ${i++}`; return x; };
  const sp = adaSpekar(sm);
  if (sp) kiraSpekar(sm.spekar, me.ic).pinjaman.filter(r0 => r0.baki).forEach(r0 => out.push({
    nama: unik(`${r0.nama} (ANGKASA)`.slice(0, 60)), baki: Math.round(r0.anggaran), minimum: Number(r0.jumlah) || '', kadar: 0, jenisKadar: 'berkurang', tempoh: '', sumber: 'spekar' }));
  if (adaCbm(sm)) {
    const p = analisisCbm(sm.cbm).p.filter(x => x.kapasiti !== 'Guarantor' && Number(x.baki) > 0 && x.fasiliti !== 'HSLNFNCE'
      && !(sp && x.pemberi === 'OTH' && ['OTLNFNCE', 'PELNFNCE'].includes(x.fasiliti))); // koperasi sudah dari SPEKAR
    const kad = p.filter(x => x.fasiliti === 'CRDTCARD'), kereta = p.filter(x => ['HPCARLN', 'PCPASCAR'].includes(x.fasiliti));
    p.forEach(x => {
      const b = Math.round(Number(x.baki)), isKad = x.fasiliti === 'CRDTCARD', isKereta = kereta.includes(x), ptptn = x.fasiliti === 'STLNFNCE';
      const min = isKad ? (kad.length === 1 && Number(sm.kadKredit) ? Number(sm.kadKredit) : Math.round(Math.min(b, Math.max(50, b * 0.05))))
        : isKereta && kereta.length === 1 && Number(sm.kereta) ? Number(sm.kereta) : '';
      out.push({ nama: unik(FAS_H[x.fasiliti] || x.fasiliti || 'Pinjaman'), baki: b, minimum: min, kadar: isKad ? 18 : ptptn ? 1 : '', jenisKadar: isKad || ptptn ? 'berkurang' : 'flat', tempoh: '', sumber: 'cbm' });
    });
  }
  if (adaGaji(sm)) {
    const ada = re => out.some(h => re.test(h.nama));
    if (Number(sm.kadKredit) > 0 && !ada(/^Kad kredit/)) out.push({ nama: 'Kad kredit', baki: '', minimum: Number(sm.kadKredit), kadar: 18, jenisKadar: 'berkurang', tempoh: '', sumber: 'gaji' });
    if (Number(sm.payLater) > 0) out.push({ nama: 'PayLater', baki: '', minimum: Number(sm.payLater), kadar: 0, jenisKadar: 'berkurang', tempoh: '', sumber: 'gaji' });
    if (Number(sm.kereta) > 0 && !ada(/^Pinjaman kereta/)) out.push({ nama: 'Pinjaman kereta', baki: '', minimum: Number(sm.kereta), kadar: '', jenisKadar: 'flat', tempoh: '', sumber: 'gaji' });
  }
  return out;
}
let semakanH = null;
r('/hutang', async () => {
  if (kunciPenuh('Rancang Bebas Hutang')) return;
  const [d, sm] = await Promise.all([DB.hutang(me.id).catch(() => null), me.ic ? (semakan || DB.getSemakan(me.ic).catch(() => null)) : null]);
  let pl = null; try { pl = JSON.parse(localStorage.getItem(`pelanH:${me.id}`) || 'null'); } catch { /* rosak */ }
  const p = d?.hutang?.length ? d : { ...(pl || {}), ...(d || {}), hutang: pl?.hutang || [] };
  if (!sudahBacaH(p)) return { title: 'Rancang Bebas Hutang', back: '#/premium-akses', body: `<div class="hb">
<div class="card kunci-h"><div class="gembok">🔒</div><h2>Baca 2 ebook dahulu</h2>
  <p class="small">Sebelum merancang, faham dahulu dua kaedah langsai hutang. Setiap ebook ± 5 minit.</p>
  ${Object.values(EBOOK_HUTANG).map(e => `<a class="eb-pil ${bacaGabung(p)[e.id] ? 'siap' : ''}" href="#/ebook-hutang/${e.id}" style="--c:${e.warna}"><span>${e.ikon}</span><b>${esc(e.tajuk)}<small>${esc(e.sub)}</small></b><em>${bacaGabung(p)[e.id] ? '✅' : 'Baca ›'}</em></a>`).join('')}
</div></div>` };
  semakanH = sm;
  pilihKaedah = p.kaedah === 'snowball' ? 'snowball' : 'avalanche';
  const hs = p.hutang?.length ? p.hutang : [{}, {}];
  const bolehIsi = hutangDariSemakan(sm || null).length > 0;
  return { title: 'Rancang Bebas Hutang', back: '#/premium-akses', body: `<div class="hb">
${videoHtml()}
<div class="card hutang-hero"><span class="pill">❄️ SNOWBALL & ⛰️ AVALANCHE</span><h2>Bila saya bebas hutang?</h2>
  <p class="small">Bayar <b>minimum</b> untuk semua hutang, kemudian serang satu hutang dengan duit lebih. Bila hutang itu selesai, bayarannya <b>bergolek</b> ke hutang seterusnya.</p>
  <div class="two kaedah2"><div><b>❄️ Snowball</b><span>Baki paling kecil dahulu. Cepat nampak hasil, lebih semangat.</span></div>
    <div><b>⛰️ Avalanche</b><span>Kadar faedah paling tinggi dahulu. Jumlah faedah paling rendah.</span></div></div></div>
<form data-hutang class="card" onsubmit="return false">
  <p class="tiny muted">Disimpan dalam akaun anda sahaja. <span id="hsimpan" class="ok"></span></p>
  ${bolehIsi ? `<div class="isi-sm"><p><b>Ada semakan dengan kami?</b><br>Masukkan pinjaman SPEKAR, CBM & Semakan Gaji anda secara automatik.</p><button type="button" class="btn sm gold" data-act="isiHutangSemakan">📥 Isi dari semakan saya</button></div>` : ''}
  <h2>1 · Senarai hutang</h2>
  <div id="hrows">${hs.map(barisHutang).join('')}</div>
  <button type="button" class="btn o sm" data-act="tambahHutang">＋ Tambah hutang</button>
  <h2>2 · Duit untuk serang hutang</h2>
  <label for="h-lebih">Duit lebih setiap bulan, selain bayaran minimum (RM)</label><input id="h-lebih" name="lebih" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(p.lebih ?? '')}">
  <div class="two"><div><label for="h-sekali">Duit sekali gus – bonus / BKK / duit raya (RM)</label><input id="h-sekali" name="sekali" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(p.sekali ?? '')}"></div>
    <div><label for="h-bln">Masuk pada bulan ke-</label><input id="h-bln" name="bulanSekali" type="number" min="1" step="1" inputmode="numeric" value="${esc(p.bulanSekali || 1)}"></div></div>
</form>
<div id="huthasil"></div>
<p class="tiny muted center">Anggaran panduan sahaja. Faedah dikira bulanan atas baki. Pinjaman kadar flat ditukar kepada kadar sebenar anggaran; jumlah sebenar untuk langsai awal ikut penyata penyelesaian koperasi / bank (rebat / ibra').</p>
</div>` };
});
const formH = () => $app.querySelector('form[data-hutang]');
ACTS.tambahHutang = () => { formH().querySelector('#hrows').insertAdjacentHTML('beforeend', barisHutang({})); };
ACTS.buangHutang = (_, el) => { const f = formH(); el.closest('.hrow').remove(); lukisHutang(f); simpanHutang(f); };
ACTS.kaedah = ({ k }) => { pilihKaedah = k; const f = formH(); lukisHutang(f); simpanHutang(f); };
ACTS.isiHutangSemakan = () => {
  const f = formH(), d = bacaHutang(f), baru = hutangDariSemakan(semakanH);
  const kekal = d.hutang.filter(h => h.nama || Number(h.baki) > 0);
  const tambah = baru.filter(h => !kekal.some(x => x.nama === h.nama));
  if (kekal.length + tambah.length > 30) tambah.length = Math.max(0, 30 - kekal.length);
  f.querySelector('#hrows').innerHTML = [...kekal, ...tambah].map(barisHutang).join('') || barisHutang({});
  f.querySelector('.isi-sm')?.remove();
  lukisHutang(f); simpanHutang(f);
  const fl = document.createElement('div'); fl.className = 'flash';
  fl.textContent = tambah.length ? `${tambah.length} hutang dimasukkan dari semakan anda. Semak & lengkapkan ruang yang kosong.` : 'Semua hutang dari semakan sudah ada dalam senarai.';
  $app.querySelector('main .flash')?.remove(); $app.querySelector('main').prepend(fl); fl.scrollIntoView({ block: 'center' });
};
const WARNA_K = { minimum: '#9aa3ad', snowball: '#2563eb', avalanche: '#b8862b' };
function grafHutang(R) {
  const siri = ['minimum', 'snowball', 'avalanche'].map(k => ({ k, d: R[k].baki }));
  const maxN = Math.max(...siri.map(s => s.d.length - 1), 1), maxV = Math.max(...siri.map(s => s.d[0] || 0), 1);
  const W = 340, H = 190, L = 44, Rr = 10, T = 10, B = 24, pw = W - L - Rr, ph = H - T - B;
  const X = i => L + i / maxN * pw, Y = v => T + (1 - v / maxV) * ph;
  const grid = [0, 0.5, 1].map(f0 => `<line x1="${L}" x2="${W - Rr}" y1="${Y(maxV * f0)}" y2="${Y(maxV * f0)}" stroke="#e2ddd2"/><text x="${L - 5}" y="${Y(maxV * f0) + 4}" text-anchor="end" font-size="9" fill="#6b7385">${maxV * f0 >= 1000 ? Math.round(maxV * f0 / 1000) + 'k' : Math.round(maxV * f0)}</text>`).join('');
  const xl = [0, Math.round(maxN / 2), maxN].map((i, j) => `<text x="${X(i)}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][j]}" font-size="9" fill="#6b7385">${KH.labelBulan(i)}</text>`).join('');
  const lines = siri.map(s => `<path d="${s.d.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('')}" fill="none" stroke="${WARNA_K[s.k]}" stroke-width="${s.k === 'minimum' ? 1.8 : 2.6}" ${s.k === 'minimum' ? 'stroke-dasharray="4 3"' : ''} stroke-linejoin="round"/>`).join('');
  return `<div class="legend2"><span><i style="background:${WARNA_K.minimum}"></i>Minimum sahaja</span><span><i style="background:${WARNA_K.snowball}"></i>Snowball</span><span><i style="background:${WARNA_K.avalanche}"></i>Avalanche</span></div>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graf baki hutang">${grid}${xl}${lines}</svg>`;
}
function lukisHutang(f) {
  const el = document.getElementById('huthasil'); if (!el || !f) return;
  f.querySelectorAll('.hrow').forEach(r0 => { const t = r0.querySelector('.kef'); if (t) { const k = r0.querySelector('[name=kadar]').value, tm = r0.querySelector('[name=tempoh]').value; t.textContent = k && tm ? `≈ kadar sebenar ${KH.kadarEfektif(k, tm).toFixed(2)}% setahun` : ''; } });
  const v = bacaHutang(f), sah = v.hutang.filter(h => Number(h.baki) > 0);
  if (!sah.length) { el.innerHTML = '<div class="card"><p class="muted center">Isi baki, kadar & bayaran minimum sekurang-kurangnya satu hutang.</p></div>'; return; }
  const kurang = sah.filter(h => !(Number(h.minimum) > 0));
  if (kurang.length) { el.innerHTML = `<div class="card"><p class="warn center">Isi bayaran minimum untuk: ${kurang.map(h => esc(h.nama || 'hutang')).join(', ')}.</p></div>`; return; }
  const R = KH.bandingHutang(sah, v), S = R.snowball, A = R.avalanche, M = R.minimum;
  const tkh = x => x.bulan == null ? '—' : KH.labelBulan(x.bulan);
  const kolum = k => `<td class="${k === pilihKaedah ? 'on' : ''}">`;
  const jimat = x => M.bulan == null || x.bulan == null ? '' : `${rm0(M.faedah - x.faedah)}<small>${M.bulan - x.bulan} bulan lebih awal</small>`;
  let cadang = '';
  if (S.bulan != null && A.bulan != null) {
    const beza = S.faedah - A.faedah, awalS = S.susunan[0]?.bulan, awalA = A.susunan[0]?.bulan;
    cadang = beza > 1 ? `⛰️ <b>Avalanche</b> jimat <b>${rm0(beza)}</b> faedah berbanding Snowball.${awalS < awalA ? ` ❄️ Snowball pula langsaikan hutang pertama <b>${awalA - awalS} bulan lebih awal</b>, sesuai jika anda perlukan semangat.` : ''}`
      : 'Kedua-dua kaedah hampir sama untuk hutang anda. Pilih ❄️ <b>Snowball</b> untuk kemenangan awal.';
  }
  const X = R[pilihKaedah], nmK = pilihKaedah === 'snowball' ? 'Snowball' : 'Avalanche';
  el.innerHTML = `
  ${R.amaran.length ? `<div class="card amaran">⚠️ Bayaran minimum <b>${R.amaran.map(esc).join(', ')}</b> tidak cukup menampung faedah bulanan – hutang ini tidak akan habis dengan minimum sahaja.</div>` : ''}
  <div class="card hut-top"><span>Bebas hutang dengan ${pilihKaedah === 'snowball' ? '❄️' : '⛰️'} ${nmK}</span><b>${tkh(X)}</b><span>${X.bulan == null ? 'Bayaran tidak mencukupi – tambah duit lebih' : `${KH.tempohTeks(X.bulan)} lagi · faedah ${rm0(X.faedah)}`}</span></div>
  <div class="card"><h3>Perbandingan</h3><div class="scroll"><table class="tb banding">
    <tr class="hd"><td></td><td>Minimum</td>${kolum('snowball')}❄️ Snowball</td>${kolum('avalanche')}⛰️ Avalanche</td></tr>
    <tr><td>Bebas hutang</td><td>${tkh(M)}</td>${kolum('snowball')}${tkh(S)}</td>${kolum('avalanche')}${tkh(A)}</td></tr>
    <tr><td>Tempoh</td><td>${KH.tempohTeks(M.bulan)}</td>${kolum('snowball')}${KH.tempohTeks(S.bulan)}</td>${kolum('avalanche')}${KH.tempohTeks(A.bulan)}</td></tr>
    <tr><td>Jumlah faedah</td><td>${rm0(M.faedah)}</td>${kolum('snowball')}${rm0(S.faedah)}</td>${kolum('avalanche')}${rm0(A.faedah)}</td></tr>
    <tr><td>Jumlah dibayar</td><td>${rm0(M.bayar)}</td>${kolum('snowball')}${rm0(S.bayar)}</td>${kolum('avalanche')}${rm0(A.bayar)}</td></tr>
    <tr class="tot"><td>Jimat vs minimum</td><td>–</td>${kolum('snowball')}${jimat(S)}</td>${kolum('avalanche')}${jimat(A)}</td></tr>
  </table></div>${cadang ? `<div class="tip">${cadang}</div>` : ''}</div>
  <div class="seg kaedah"><button type="button" class="${pilihKaedah === 'snowball' ? 'on' : ''}" data-act="kaedah" data-k="snowball">❄️ Snowball</button><button type="button" class="${pilihKaedah === 'avalanche' ? 'on' : ''}" data-act="kaedah" data-k="avalanche">⛰️ Avalanche</button></div>
  <div class="card"><h3>Susunan langsai (${nmK})</h3>
    <ol class="susun">${X.susunan.map((s, i) => `<li><span class="no">${i + 1}</span><span class="nm"><b>${esc(s.nama)}</b><small>faedah ${rm0(s.faedah)}</small></span><span class="bl">${KH.labelBulan(s.bulan)}<small>bulan ke-${s.bulan}</small></span></li>`).join('') || '<li class="muted">Tiada hutang selesai dalam 50 tahun.</li>'}</ol></div>
  <div class="card"><h3>Baki hutang dari bulan ke bulan</h3>${grafHutang(R)}</div>
  <details class="card jadual"><summary>📅 Jadual bayaran bulanan (${nmK})</summary>
    <div class="scroll"><table class="tb jd"><tr class="hd"><td>Bulan</td>${X.hutang.map(h => `<td>${esc(h.nama)}</td>`).join('')}<td>Baki</td></tr>
    ${X.jadual.slice(0, 120).map(b => `<tr><td>${KH.labelBulan(b.bulan)}</td>${X.hutang.map(h => `<td>${b.bayar[h.i] ? rm0(b.bayar[h.i]) : '–'}</td>`).join('')}<td>${rm0(Object.values(b.baki).reduce((a, x) => a + x, 0))}</td></tr>`).join('')}
    </table></div>${X.jadual.length > 120 ? '<p class="tiny muted">10 tahun pertama ditunjukkan.</p>' : ''}</details>`;
}
let hutangTimer = null;
function simpanHutang(f) {
  clearTimeout(hutangTimer);
  hutangTimer = setTimeout(async () => {
    const v = bacaHutang(f), t = document.getElementById('hsimpan');
    try { localStorage.setItem(`pelanH:${me.id}`, JSON.stringify(v)); } catch { /* storan penuh */ }
    try { await DB.hutangSimpan(me.id, { ...v, hutang: v.hutang.slice(0, 30) }); if (t) t.textContent = '✓ Disimpan'; } catch (e) { console.warn(e); if (t) t.textContent = '⚠️ Disimpan dalam telefon ini sahaja'; }
  }, 700);
}
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const f = e.target.closest?.('form[data-hutang]'); if (!f) return;
  if (e.type === 'change' && e.target.tagName !== 'SELECT') return; // elak lukis semula semasa blur (butang hilang bawah jari)
  if (e.type === 'change' && e.target.name === 'jenisKadar') { const r0 = e.target.closest('.hrow'), d = bacaHutang(f), i = [...f.querySelectorAll('.hrow')].indexOf(r0); r0.outerHTML = barisHutang(d.hutang[i]); }
  lukisHutang(f); simpanHutang(f);
}));

// ---------- video kartun cara guna (bersuara) ----------
// Satu trek audio; jam video ikut audio.currentTime supaya babak & suara sentiasa selari. play() dipanggil terus dalam tekanan butang (syarat iPhone).
const V_MULA = VIDEO_HUTANG.reduce((a, v, i) => (a.push(i ? a[i - 1] + VIDEO_HUTANG[i - 1].d : 0), a), []);
const V_JUMLAH = VIDEO_HUTANG.reduce((a, v) => a + v.d, 0);
const mmss = ms => { const x = Math.round(ms / 1000); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; };
const vid = { t: 0, i: -1, main: false, tamat: false, raf: 0, last: 0, audio: null };
function videoHtml() {
  return `<div class="vid" id="vid">
  <div class="vid-stage">${VIDEO_HUTANG.map((v, i) => `<div class="sc${i ? '' : ' on'}">${v.s}</div>`).join('')}
    <button type="button" class="vid-play" data-act="vidMain" aria-label="Main video">▶</button><span class="vid-tag">🎬 Video bersuara 🔊 · ${mmss(V_JUMLAH)}</span></div>
  <div class="vid-prog">${VIDEO_HUTANG.map(() => '<i><b></b></i>').join('')}</div>
  <p class="vid-cap" aria-live="polite">${esc(VIDEO_HUTANG[0].c)}</p>
  <div class="vid-ctl"><button type="button" data-act="vidLangkah" data-d="-1" aria-label="Babak sebelum">⏮</button><button type="button" class="pp" data-act="vidMain">▶ Tonton dahulu</button>
    <button type="button" data-act="vidLangkah" data-d="1" aria-label="Babak seterusnya">⏭</button><button type="button" class="sv" data-act="vidSuara" aria-label="Senyap / buka suara">🔊</button></div>
  <p class="vid-masa">0:00 / ${mmss(V_JUMLAH)} · Pastikan telefon tidak dalam mod senyap</p>
</div>`;
}
const vidAudio = () => {
  if (!vid.audio) { const a = new Audio('suara/video-hutang.mp3?v=1'); a.preload = 'auto'; a.playsInline = true; vid.audio = a; }
  return vid.audio;
};
const babakPada = t => { let i = V_MULA.length - 1; while (i > 0 && t < V_MULA[i]) i--; return i; };
function vidLukis() {
  const el = document.getElementById('vid'); if (!el) return false;
  const i = babakPada(Math.min(vid.t, V_JUMLAH - 1));
  if (i !== vid.i) {
    vid.i = i;
    el.querySelectorAll('.sc').forEach((sc, j) => { sc.classList.remove('on'); if (j === i) { void sc.getBoundingClientRect(); sc.classList.add('on'); } });
    el.querySelector('.vid-cap').textContent = VIDEO_HUTANG[i].c;
  }
  el.querySelectorAll('.vid-prog b').forEach((b, j) => { b.style.width = `${Math.max(0, Math.min(1, (vid.t - V_MULA[j]) / VIDEO_HUTANG[j].d)) * 100}%`; });
  el.querySelector('.vid-masa').firstChild.textContent = `${mmss(vid.t)} / ${mmss(V_JUMLAH)} · Pastikan telefon tidak dalam mod senyap`;
  return true;
}
function vidUI() {
  const el = document.getElementById('vid'); if (!el) return;
  el.classList.toggle('main', vid.main);
  el.querySelector('.pp').textContent = vid.main ? '❚❚ Jeda' : vid.tamat ? '↻ Tonton semula' : vid.t > 0 ? '▶ Sambung' : '▶ Tonton dahulu';
  el.querySelector('.sv').textContent = vid.audio?.muted ? '🔇' : '🔊';
}
function vidJalan(now) {
  if (!vid.main) return;
  const a = vid.audio;
  const at = a && !a.paused && a.readyState >= 2 ? a.currentTime * 1000 : null;
  if (at != null && Math.abs(at - vid.t) < 1200) vid.t = at; // audio selari → jam ikut audio
  else { vid.t += now - vid.last; if (a && a.readyState >= 1 && at != null) try { a.currentTime = vid.t / 1000; } catch { /* cuba lagi */ } } // audio belum sedia / belum selari
  vid.last = now;
  if (vid.t >= V_JUMLAH) { vid.t = V_JUMLAH; vidLukis(); vidHenti(true); return; }
  if (!vidLukis()) return vidHenti();
  vid.raf = requestAnimationFrame(vidJalan);
}
function vidMainAudio() { const a = vidAudio(); try { a.currentTime = vid.t / 1000; } catch { /* belum dimuat */ } a.play()?.catch?.(e => console.warn('audio', e)); }
function vidHenti(tamat = false) {
  vid.main = false; cancelAnimationFrame(vid.raf); vid.audio?.pause();
  if (tamat) vid.tamat = true;
  vidUI();
}
ACTS.vidMain = () => {
  if (vid.main) return vidHenti();
  if (vid.tamat || vid.t >= V_JUMLAH) { vid.tamat = false; vid.t = 0; vid.i = -1; }
  vid.main = true; vidUI(); vidMainAudio();
  vid.last = performance.now(); vid.raf = requestAnimationFrame(vidJalan);
};
ACTS.vidLangkah = ({ d }) => {
  const i = Math.min(VIDEO_HUTANG.length - 1, Math.max(0, babakPada(Math.min(vid.t, V_JUMLAH - 1)) + Number(d)));
  vid.tamat = false; vid.t = V_MULA[i]; vid.i = -1; vidLukis();
  if (vid.main) vidMainAudio();
  vidUI();
};
ACTS.vidSuara = () => { const a = vidAudio(); a.muted = !a.muted; vidUI(); };
new MutationObserver(() => {
  const f = $app.querySelector('form[data-hutang]:not([data-siap])'); if (f) { f.dataset.siap = 1; lukisHutang(f); }
  const v = document.getElementById('vid');
  if (v && !v.dataset.siap) { v.dataset.siap = 1; vidHenti(); vid.t = 0; vid.i = 0; vid.tamat = false; bersih = () => vidHenti(); }
}).observe($app, { childList: true });

// ================= PIRAMID KEWANGAN ISLAM: pasang semakan & butang WhatsApp =================
new MutationObserver(() => {
  const e = $app.querySelector('.eb[data-pir]:not([data-siap])');
  if (e) { e.dataset.siap = 1; pasangPiramid(e, { wa: waNo(), nama: me?.nama || '' }); }
}).observe($app, { childList: true });
new MutationObserver(() => { $app.querySelectorAll('.eb[data-scam]:not([data-siap])').forEach(e => { e.dataset.siap = 1; pasangScam(e, { wa: waNo(), nama: me?.nama || '' }); }); }).observe($app, { childList: true });

// ================= POLISI TAKAFUL SAYA (premium; admin isi, klien baca) =================
const tarikhPanjang = s => { const d = s ? new Date(s + 'T00:00:00') : null; return d && !isNaN(d) ? d.toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
const ejenLalai = e => ({ nama: e?.nama || '', kod: e?.kod || '', telefon: e?.telefon || (CFG.whatsapp ? '+' + digit(CFG.whatsapp) : '') });
// Maklumat Amanah: ejen downline (eb_ejen) jika client ejen, jika tidak maklumat ejen admin (eb_meta/ejen)
const ejenPolisi = async p => p?.ejen ? (await DB.getEjen(p.ejen).catch(() => null)) || await DB.ejen().catch(() => null) : await DB.ejen().catch(() => null);
let polisiCache = null;
r('/polisi', async (_, q) => {
  if (kunciPenuh('Polisi Takaful Saya')) return;
  const [d, ej] = await Promise.all([DB.polisi(me.id).catch(() => null), ejenPolisi(me)]);
  const senarai = d?.senarai || [], ejen = ejenLalai(ej);
  const nota = isKerja(me) ? `<div class="card pl-admin"><b>📝 Untuk ${isEjen(me) ? 'ejen' : 'admin'}:</b> polisi client diisi di <b>${isEjen(me) ? 'Panel Ejen' : 'Admin'} → ${isEjen(me) ? 'Client' : 'Peserta'} → cari nama / No. IC client → kad "📜 Polisi Takaful" → ＋ Tambah polisi</b>. Halaman ini paparan client.<a class="btn sm" href="#/admin">Pergi ke senarai peserta</a></div>` : '';
  if (!senarai.length) {
    const wa = waLink(`Salam, saya ${me.nama}. Saya nak tahu tentang polisi Khairat Pusaka (Hibah Takaful) FWD / semak polisi saya.`);
    return { title: 'Polisi Takaful Saya', back: '#/premium-akses', body: `${nota}<div class="card center pl-tiada">${POL.GAMBAR.bintang}<h2>Polisi anda belum dimasukkan</h2>
  <p class="small">Jika anda sudah ada polisi takaful bersama kami, ejen akan memasukkan ringkasan polisi anda di sini. Anda boleh baca manfaat polisi & kongsi amanah dengan waris bila-bila masa.</p>
  ${wa ? `<a class="btn" href="${esc(wa)}" target="_blank" rel="noopener">💬 Hubungi ejen melalui WhatsApp</a>` : ''}</div>` };
  }
  const i = Math.min(senarai.length - 1, Math.max(0, Number(q.p) || 0)), p = senarai[i];
  polisiCache = { p, ejen, nama: me.nama };
  return { title: 'Polisi Takaful Saya', back: '#/premium-akses', body: `${nota}
${senarai.length > 1 ? `<div class="seg tahun">${senarai.map((x, j) => `<a class="${j === i ? 'on' : ''}" href="#/polisi?p=${j}">Polisi ${j + 1} · ${rm0(x.asas)}</a>`).join('')}</div>` : ''}
${POL.polisiHtml(p, { nama: me.nama, ic: fmtIc(me.ic), ejen, tarikhTeks: tarikhPanjang(p.tarikh) })}
<div class="pl-butang">
  <button class="btn gold" data-act="kongsiWaris">📲 Kongsi dengan waris (WhatsApp)</button>
  <button class="btn o" data-act="cetakPolisi">🖨️ Simpan PDF / cetak</button>
</div>
<p class="tiny muted center">Simpan dokumen ini bersama dokumen penting keluarga.</p>` };
});
ACTS.kongsiWaris = () => { if (!polisiCache) return; window.open(`https://wa.me/?text=${encodeURIComponent(POL.teksWaris(polisiCache.p, { nama: polisiCache.nama || me.nama, ejen: polisiCache.ejen }))}`, '_blank', 'noopener'); };
ACTS.cetakPolisi = () => { document.querySelectorAll('.pl-jadual').forEach(d => { d.open = true; }); document.body.classList.add('cetak-pl'); setTimeout(() => { window.print(); document.body.classList.remove('cetak-pl'); }, 50); };

new MutationObserver(() => { $app.querySelectorAll('.pl-hibah:not([data-siap])').forEach(e => { e.dataset.siap = 1; POL.pasangHibah(e); }); }).observe($app, { childList: true, subtree: true });
// --- Admin: lihat halaman polisi seperti yang client nampak ---
r('/admin/polisi-lihat/:uid', async ({ uid }, q) => {
  const [p, d] = await Promise.all([DB.getUser(uid), DB.polisi(uid).catch(() => null)]);
  if (!p) return go('#/admin');
  const ej = await ejenPolisi(p);
  const senarai = d?.senarai || [], ejen = ejenLalai(ej);
  if (!senarai.length) return go(`#/admin/peserta/${uid}`);
  const i = Math.min(senarai.length - 1, Math.max(0, Number(q.p) || 0)), x = senarai[i];
  polisiCache = { p: x, ejen, nama: p.nama };
  return { title: 'Paparan client', back: `#/admin/peserta/${uid}`, body: `
<div class="card pl-admin"><b>👁️ Paparan client: ${esc(p.nama)}</b>Ini yang client nampak dalam Polisi Takaful Saya.${(x.penerima || []).length ? '' : '<span class="warn">⚠️ Penerima hibah belum diisi: bahagian "Siapa terima & berapa" tidak dipapar kepada client.</span>'}<a class="btn sm o" href="#/admin/polisi/${uid}/${i}">✏️ Ubah polisi ini</a></div>
${senarai.length > 1 ? `<div class="seg tahun">${senarai.map((y, j) => `<a class="${j === i ? 'on' : ''}" href="#/admin/polisi-lihat/${uid}?p=${j}">Polisi ${j + 1} · ${rm0(y.asas)}</a>`).join('')}</div>` : ''}
${POL.polisiHtml(x, { nama: p.nama, ic: fmtIc(p.ic), ejen, tarikhTeks: tarikhPanjang(x.tarikh) })}
<div class="pl-butang">
  <button class="btn gold" data-act="kongsiWaris">📲 Kongsi dengan waris (WhatsApp)</button>
  <button class="btn o" data-act="cetakPolisi">🖨️ Simpan PDF / cetak</button>
</div>` };
}, 'kerja');

// --- Admin: isi polisi peserta ---
const polisiAdminHtml = (uid, senarai) => `<div class="card"><h3>📜 Polisi Takaful</h3>
  ${senarai.length ? senarai.map((x, i) => `<div class="li pl-li"><div class="row1"><b>${esc(POL.PRODUK[x.produk]?.nama || 'Polisi')} · ${rm0(x.asas)}</b><a class="chip" href="#/admin/polisi/${uid}/${i}">Ubah</a></div>
    <div class="s">${Number(x.ace) > 0 ? `📊 ACE ${rm0(x.ace)} · ` : '⚠️ ACE belum diisi (tak masuk APA) · '}${(x.penerima || []).length ? `👥 ${x.penerima.length} penerima · ` : '⚠️ Penerima hibah belum diisi · '}${x.haji > 0 ? `Haji & Umrah ${rm0(x.haji)} · ` : ''}${x.tarikh ? tarikh(new Date(x.tarikh + 'T00:00:00')) : ''}${x.sijil ? ` · ${esc(x.sijil)}` : ''}</div></div>`).join('') : '<p class="small muted">Belum ada polisi. Peserta (akses penuh) akan nampak halaman polisi selepas anda isi.</p>'}
  ${senarai.length ? `<a class="btn sm gold" href="#/admin/polisi-lihat/${uid}">👁️ Lihat macam client</a>` : ''}
  ${senarai.length < 5 ? `<a class="btn sm" href="#/admin/polisi/${uid}/baru">＋ Tambah polisi</a>` : ''}</div>`;
r('/admin/polisi/:uid/:i', async ({ uid, i }) => {
  const [p, d] = await Promise.all([DB.getUser(uid), DB.polisi(uid).catch(() => null)]);
  if (!p) return go('#/admin');
  const senarai = d?.senarai || [], baru = i === 'baru', x = baru ? { produk: 'khairat', asas: '', haji: '', tempoh: 20, m: {} } : senarai[Number(i)];
  if (!x) return go(`#/admin/peserta/${uid}`);
  const lalai = POL.nilaiLalai(x.asas, x.haji), P = POL.KHAIRAT;
  const baris = (k, t) => `<div class="pl-m"><label for="m-${k}">${esc(t)}</label><input id="m-${k}" name="m_${k}" type="number" min="0" step="1" inputmode="numeric" value="${esc(x.m?.[k] ?? '')}" placeholder="${lalai[k] ?? ''}" data-k="${k}"></div>`;
  return { title: 'Polisi · ' + p.nama, back: `#/admin/peserta/${uid}`, body: `
<form data-f="polisi" data-uid="${uid}" data-i="${esc(i)}" class="card">
  <h2>${baru ? 'Tambah polisi' : 'Ubah polisi'}</h2>
  <p class="small muted">${esc(p.nama)} · ${esc(fmtIc(p.ic))}</p>
  <label>Produk</label><select name="produk"><option value="khairat">Khairat Pusaka (Hibah Takaful) · FWD</option></select>
  <label for="pl-asas">Manfaat asas (RM)</label><input id="pl-asas" name="asas" type="number" min="1000" step="1" required inputmode="numeric" value="${esc(x.asas)}" placeholder="cth 60000">
  <label for="pl-haji">Perlindungan Haji & Umrah (RM, 0 jika tiada)</label><input id="pl-haji" name="haji" type="number" min="0" step="1" inputmode="numeric" value="${esc(x.haji)}" placeholder="cth 50000">
  <div class="two"><div><label for="pl-tarikh">Tarikh polisi</label><input id="pl-tarikh" name="tarikh" type="date" value="${esc(x.tarikh || '')}"></div>
    <div><label for="pl-tempoh">Tempoh (tahun)</label><input id="pl-tempoh" name="tempoh" type="number" min="1" max="80" step="1" value="${esc(x.tempoh || '')}"></div></div>
  <label for="pl-sijil">No. sijil (pilihan)</label><input id="pl-sijil" name="sijil" maxlength="40" value="${esc(x.sijil || '')}">
  <div class="pl-ace"><label for="pl-ace">📊 ACE (RM) · untuk APA</label><input id="pl-ace" name="ace" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(x.ace ?? '')}" placeholder="cth 1200">
    <p class="tiny muted">Bila disimpan, polisi ini masuk <b>APA ${esc(p.ejen ? (await DB.getEjen(p.ejen).catch(() => null))?.nama || 'ejen' : isEjen(me) ? 'anda' : 'admin')}</b> sebagai kes <b>Closed</b> pada bulan tarikh polisi, dan dikira dalam MAPA (group sale). Kosong = tidak masuk APA.</p></div>
  <div class="pl-pnf"><h4>👥 Penerima Hibah</h4><p class="tiny muted">Isi ikut sijil FWD. Jumlah peratus mesti 100%.</p>
    <div class="pn-list">${(x.penerima || []).map(barisPenerima).join('')}</div>
    <button type="button" class="btn sm o" data-act="tambahPenerima">＋ Tambah penerima</button>
    <p class="pn-jum tiny"></p></div>
  <details class="pl-laras"><summary>Laraskan manfaat (biarkan kosong = ikut kiraan automatik)</summary>
    <p class="tiny muted">Nilai kelabu ialah kiraan automatik daripada manfaat asas & Haji/Umrah. Isi hanya jika sijil klien berbeza.</p>
    <h4>Bahagian 1</h4>${P.utama.map(y => baris(y.k, y.tag + ' (' + y.x + '×)')).join('')}${P.lain.filter(y => y.v).map(y => baris(y.k, y.t)).join('')}
    <h4>Bahagian 2 · Haji & Umrah</h4>${P.haji.map(y => baris(y.k, y.t)).join('')}
  </details>
  <button class="btn gold">SIMPAN POLISI</button>
  ${baru ? '' : `<button type="button" class="btn r" data-act="padamPolisi" data-uid="${uid}" data-i="${esc(i)}" data-confirm="Padam polisi ini? Kes dalam APA juga dipadam.">Padam polisi</button>`}
</form>` };
}, 'kerja');
function barisPenerima(x = {}) {
  return `<div class="pn-row"><input class="pn-n" maxlength="80" placeholder="Nama penerima" value="${esc(x.n || '')}" aria-label="Nama penerima">
  <select class="pn-h" aria-label="Hubungan">${Object.entries(POL.HUBUNGAN).map(([k, v]) => `<option value="${k}" ${x.h === k ? 'selected' : ''}>${v[1]} ${v[0]}</option>`).join('')}</select>
  <input class="pn-p" type="number" min="1" max="100" step="0.5" inputmode="decimal" placeholder="%" value="${esc(x.p ?? '')}" aria-label="Peratus">
  <button type="button" class="pn-x" data-act="buangPenerima" aria-label="Buang">✕</button></div>`;
}
const jumPenerima = f => [...f.querySelectorAll('.pn-row')].reduce((t, r) => t + (Number(r.querySelector('.pn-p').value) || 0), 0);
function semakPenerima(f) {
  const el = f.querySelector('.pn-jum'); if (!el) return;
  const n = f.querySelectorAll('.pn-row').length, j = Math.round(jumPenerima(f) * 100) / 100;
  el.className = 'pn-jum tiny ' + (!n ? 'muted' : j === 100 ? 'ok' : 'warn');
  el.textContent = !n ? 'Belum ada penerima.' : j === 100 ? '✓ Jumlah: 100%' : `Jumlah: ${j}% (mesti 100%)`;
}
ACTS.tambahPenerima = (_, el) => { const f = el.closest('form'), l = f.querySelector('.pn-list'); if (l.children.length >= 10) return; l.insertAdjacentHTML('beforeend', barisPenerima()); l.lastElementChild.querySelector('.pn-n').focus(); semakPenerima(f); };
ACTS.buangPenerima = (_, el) => { const f = el.closest('form'); el.closest('.pn-row').remove(); semakPenerima(f); };
document.addEventListener('input', e => { const f = e.target.closest?.('form[data-f=polisi]'); if (f && e.target.classList.contains('pn-p')) semakPenerima(f); });
new MutationObserver(() => { const f = $app.querySelector('form[data-f=polisi]:not([data-pn])'); if (f) { f.dataset.pn = 1; semakPenerima(f); } }).observe($app, { childList: true });
// kemas kini nilai kelabu bila manfaat asas / haji berubah
document.addEventListener('input', e => {
  const f = e.target.closest?.('form[data-f=polisi]'); if (!f || !['asas', 'haji'].includes(e.target.name)) return;
  const l = POL.nilaiLalai(f.asas.value, f.haji.value);
  f.querySelectorAll('input[data-k]').forEach(i => { i.placeholder = l[i.dataset.k] ?? ''; });
});
FORMS.polisi = async (v, f) => {
  const uid = f.dataset.uid, i = f.dataset.i, asas = Number(v.asas) || 0, haji = Number(v.haji) || 0;
  if (asas < 1000) throw { mesej: 'Isi manfaat asas.' };
  const m = {}; Object.keys(v).filter(k => k.startsWith('m_') && v[k] !== '').forEach(k => { m[k.slice(2)] = Number(v[k]) || 0; });
  const penerima = [...f.querySelectorAll('.pn-row')].map(r => ({ n: r.querySelector('.pn-n').value.trim(), h: r.querySelector('.pn-h').value, p: Number(r.querySelector('.pn-p').value) || 0 })).filter(r => r.n || r.p);
  if (penerima.some(r => !r.n || r.p <= 0)) throw { mesej: 'Lengkapkan nama & peratus setiap penerima (atau buang baris kosong).' };
  if (penerima.length && Math.round(penerima.reduce((t, r) => t + r.p, 0) * 100) / 100 !== 100) throw { mesej: 'Jumlah peratus penerima hibah mesti 100%.' };
  const ace = Math.round((Number(v.ace) || 0) * 100) / 100;
  if (ace < 0) throw { mesej: 'ACE tidak sah.' };
  if (ace > 0 && !v.tarikh) throw { mesej: 'Isi tarikh polisi supaya ACE masuk bulan yang betul dalam APA.' };
  const senarai = [...((await DB.polisi(uid).catch(() => null))?.senarai || [])];
  const lama = i === 'baru' ? null : senarai[Number(i)];
  const x = { id: lama?.id || idPolisi(), produk: 'khairat', asas, haji, tarikh: v.tarikh || '', tempoh: Number(v.tempoh) || '', sijil: (v.sijil || '').trim(), ace, m, penerima: penerima.slice(0, 10) };
  if (i === 'baru') senarai.push(x); else senarai[Number(i)] = x;
  senarai.forEach(y => { y.id ||= idPolisi(); });
  await DB.polisiSimpan(uid, senarai.slice(0, 5), me);
  const apa = await segerakApa(await DB.getUser(uid), senarai.slice(0, 5)).then(() => true).catch(e => { console.warn(e); return false; });
  setFlash(`Polisi disimpan. Peserta boleh lihat di Polisi Takaful Saya.${ace > 0 ? (apa ? ' Kes Closed ACE ' + rm0(ace) + ' masuk APA.' : ' ⚠️ APA tidak dapat dikemas kini – simpan semula nanti.') : ''}`); go(`#/admin/peserta/${uid}`);
};
ACTS.padamPolisi = async ({ uid, i }) => {
  const senarai = [...((await DB.polisi(uid))?.senarai || [])]; senarai.splice(Number(i), 1);
  await DB.polisiSimpan(uid, senarai, me);
  await segerakApa(await DB.getUser(uid), senarai).catch(e => console.warn(e));
  setFlash('Polisi dipadam.'); go(`#/admin/peserta/${uid}`);
};
const idPolisi = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// Kes APA (rk_kes) bagi semua polisi client: masuk APA ejen client (atau admin jika client sendiri)
async function segerakApa(p, senarai) {
  const uidEjen = p.ejen || (isAdmin(me) ? me.id : await DB.adminUid());
  const nama = uidEjen === me.id ? me.nama : (await DB.getEjen(uidEjen).catch(() => null))?.nama || '';
  await DB.kesSegerak(p, senarai, { uid: uidEjen, nama }, isEjen(me) ? me.id : '');
}

// --- APA / MAPA dibuka dalam apps ini (bingkai rekrut/, log masuk dikongsi) ---
r('/apa', (_, q) => {
  if (!isAdmin(me) && !isEjen(me)) return go('#/');
  const h = /^\/[\w/-]*$/.test(q.h || '') ? q.h : '/apa', emu = new URLSearchParams(location.search).get('emu');
  const src = 'rekrut/?embed=1' + (emu ? '&emu=' + encodeURIComponent(emu) : '') + '#' + h;
  return { title: isAdmin(me) ? 'APA · MAPA' : 'APA Saya', back: '#/admin', cls: 'apa-mode', body: `<iframe class="apa-fr" src="${esc(src)}" title="APA"></iframe>` };
}, 'kerja');

// --- Admin: ejen (downline) – kelulusan, maklumat, QR & client ---
r('/admin/ejen', async () => {
  const [L, ps] = await Promise.all([semuaEjen(true), DB.semuaPeserta()]);
  const calon = L.filter(e => e.role === 'calon'), ejen = L.filter(e => e.role === 'ejen');
  const bil = uid => ps.filter(p => p.ejen === uid).length;
  return { title: 'Ejen', back: '#/admin', body: `${tabsAdmin('j')}
<div class="card small">Ejen daftar sendiri di halaman log masuk → <b>"Daftar sebagai ejen"</b>. Selepas diluluskan, ejen dapat Panel Ejen (client sendiri sahaja), QR sendiri dan APA. Group sale semua ejen dalam <a href="${pautanApa('#/pasukan')}"><b>MAPA</b></a>.</div>
<h3>Menunggu kelulusan (${calon.length})</h3>
${calon.map(e => `<div class="li"><div class="row1"><b>${esc(e.nama)}</b><span class="pill">CALON</span></div>
  <div class="s">${esc(e.telefon)} · ${esc(e.email)}${e.kod ? ' · kod ' + esc(e.kod) : ''}${e.perekrut ? ' · direkrut ' + esc(e.perekrut) : ''}</div>
  <div class="two"><button class="btn sm gold" data-act="lulusEjen" data-uid="${e.id}">✅ Luluskan</button><button class="btn sm r" data-act="tolakEjen" data-uid="${e.id}" data-confirm="Tolak ${esc(e.nama)} sebagai ejen? Akaun kekal sebagai peserta biasa.">Tolak</button></div></div>`).join('') || '<p class="small muted">Tiada.</p>'}
<h3>Ejen aktif (${ejen.length})</h3>
${ejen.map(e => `<a class="li" href="#/admin/ejen/${e.id}"><div class="row1"><b>${esc(e.nama)}</b><span class="pill b">${bil(e.id)} client</span></div>
  <div class="s">${esc(e.telefon)}${e.kod ? ' · kod ' + esc(e.kod) : ''}</div></a>`).join('') || '<p class="small muted">Belum ada ejen.</p>'}` };
}, 'admin');
ACTS.lulusEjen = async ({ uid }) => { await DB.luluskanEjen(await DB.getUser(uid)); ejenCache = null; setFlash('Ejen diluluskan. Dia boleh log masuk dan guna Panel Ejen & APA.'); route(); };
ACTS.tolakEjen = async ({ uid }) => { await DB.setRole(uid, 'peserta'); ejenCache = null; setFlash('Pendaftaran ejen ditolak.'); route(); };
r('/admin/ejen/:uid', async ({ uid }) => {
  const [u, ej, ps] = await Promise.all([DB.getUser(uid), DB.getEjen(uid).catch(() => null), DB.pesertaEjen(uid).catch(() => [])]);
  if (!u || u.role !== 'ejen') return go('#/admin/ejen');
  const e = ej || { nama: u.nama, kod: u.kod || '', telefon: u.telefon || '' };
  return { title: e.nama, back: '#/admin/ejen', body: `
<form data-f="ejenEdit" data-uid="${uid}" class="card"><h2>Maklumat ejen</h2>
  <p class="small muted">Dipapar kepada client ejen ini: butang WhatsApp, Amanah polisi & borang QR.</p>
  <label>Nama</label><input name="nama" required minlength="2" maxlength="80" value="${esc(e.nama)}">
  <div class="two"><div><label>Kod ejen</label><input name="kod" maxlength="30" value="${esc(e.kod)}"></div>
    <div><label>No. telefon (WhatsApp)</label><input name="telefon" maxlength="20" inputmode="tel" value="${esc(e.telefon)}"></div></div>
  <button class="btn">SIMPAN</button></form>
<a class="btn o" href="#/admin/qr?e=${uid}">📱 QR & pautan borang ejen ini</a>
<div class="card"><h3>Client (${ps.length})</h3>${ps.map(p => `<a class="li" href="#/admin/peserta/${p.id}"><div class="row1"><b>${esc(p.nama)}</b>${aksesPill(p)}</div><div class="s">${esc(fmtIc(p.ic))} · ${esc(p.agensi)}</div></a>`).join('') || '<p class="small muted">Belum ada client.</p>'}</div>
<button class="btn r" data-act="berhentiEjen" data-uid="${uid}" data-confirm="Tukar ${esc(e.nama)} kepada peserta biasa? Panel Ejen & APA ditutup. Client kekal dengan label ejen ini sehingga anda tukar.">Berhentikan ejen</button>` };
}, 'admin');
FORMS.ejenEdit = async (v, f) => {
  const telefon = digit(v.telefon);
  if (telefon && (telefon.length < 9 || telefon.length > 13)) throw { mesej: 'No. telefon tidak sah.' };
  await DB.ejenKemas(f.dataset.uid, { nama: v.nama.trim(), kod: (v.kod || '').trim(), telefon }); ejenCache = null; setFlash('Maklumat ejen disimpan.'); route();
};
ACTS.berhentiEjen = async ({ uid }) => { await DB.berhentiEjen(await DB.getUser(uid)); ejenCache = null; setFlash('Ejen diberhentikan.'); go('#/admin/ejen'); };

// --- Admin: maklumat ejen (Info) ---
const ejenBorang = e => `<form data-f="ejen" class="card"><h2>Maklumat ejen</h2>
  <p class="small muted">Dipapar dalam halaman <b>Amanah untuk waris</b> dalam Polisi Takaful Saya setiap klien.</p>
  <label for="ej-nama">Nama ejen</label><input id="ej-nama" name="nama" maxlength="80" value="${esc(e?.nama || '')}">
  <div class="two"><div><label for="ej-kod">Kod ejen</label><input id="ej-kod" name="kod" maxlength="30" value="${esc(e?.kod || '')}"></div>
    <div><label for="ej-tel">No. telefon</label><input id="ej-tel" name="telefon" maxlength="20" inputmode="tel" value="${esc(e?.telefon || '')}"></div></div>
  <button class="btn">SIMPAN MAKLUMAT EJEN</button></form>`;
FORMS.ejen = async v => { await DB.ejenSimpan({ nama: (v.nama || '').trim(), kod: (v.kod || '').trim(), telefon: (v.telefon || '').trim() }); setFlash('Maklumat ejen disimpan.'); route(); };
