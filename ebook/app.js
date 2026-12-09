// Financial Apps – ebook & semakan untuk peserta taklimat penjawat awam (hash router, tanpa server)
import * as DB from './db.js?v=4';
import { KOD } from './kod-organisasi.js?v=1';
import { CSS as LAP_CSS, CSS_SP, laporanCbm, laporanSpekar, meter, analisis as analisisCbm, TAHAP as TAHAP_CBM, SEBAB, BAND } from './laporan.js?v=1';
import { MANFAAT_ASAL } from './manfaat.js?v=1';

const CFG = window.EB_CONFIG || {};
const HARGA = CFG.harga || 999;
const $app = document.getElementById('app');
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
const bayarAktif = u => u?.akses === 'bayar' && toDate(u.aksesHingga) > new Date();
const aksesPenuh = u => isStaf(u) || u?.akses === 'klien' || bayarAktif(u);
const waLink = teks => CFG.whatsapp ? `https://wa.me/${digit(CFG.whatsapp)}?text=${encodeURIComponent(teks)}` : '';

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
function paint({ title, body, back, cls = '', bare = false }) {
  const f = flash; flash = null;
  document.body.className = cls;
  $app.innerHTML = bare ? body : `
<header class="top">
  ${back ? `<a class="bk" href="${esc(back)}" aria-label="Kembali">‹</a>` : '<img class="lg" src="icon.svg" alt="">'}
  <span class="tt">${esc(title)}</span>
  ${me ? `<span class="tr">
    ${isStaf(me) ? '<a class="chip" href="#/admin">Admin</a>' : ''}
    <button class="chip o" data-act="logout">Keluar</button></span>` : ''}
</header>
<main>
${f ? `<div class="flash ${esc(f.type)}">${esc(f.msg)}</div>` : ''}
${body}
</main>`;
  window.scrollTo(0, 0);
  pasang();
}

// ---------- router ----------
const ROUTES = [];
const r = (pat, fn, guard = 'login') => ROUTES.push({ re: new RegExp('^' + pat.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn, guard });
let seq = 0;
let bersih = null; // fungsi kemas (cth tutup pembaca)
async function route() {
  const my = ++seq;
  if (bersih) { bersih(); bersih = null; }
  const h = (location.hash || '#/').slice(1) || '/';
  const [path, qs] = h.split('?');
  const q = Object.fromEntries(new URLSearchParams(qs || ''));
  if (!DB.dikonfigur) return paint({ title: CFG.namaApps, body: '<div class="card">Firebase belum ditetapkan. Isi <b>firebase-config.js</b>.</div>' });
  for (const rt of ROUTES) {
    const m = path.match(rt.re);
    if (!m) continue;
    if (rt.guard !== 'awam' && rt.guard !== 'lengkap' && !me) return go(DB.auth.currentUser ? '#/lengkap' : '#/login');
    if (rt.guard === 'staf' && !isStaf(me)) return go('#/');
    if (rt.guard === 'admin' && !isAdmin(me)) return go('#/admin');
    const main = $app.querySelector('main'); if (main) main.style.opacity = .5;
    try {
      const out = await rt.fn({ ...m.groups }, q);
      if (my === seq && out && out.body !== undefined) paint(out);
    } catch (e) {
      console.error(e);
      if (my === seq) paint({ title: 'Ralat', back: '#/', body: `<div class="flash err">${esc(DB.mesejRalat(e))}</div>` });
    }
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
    <li>Semua ebook premium</li><li>Apps Rancang Kewangan</li>
  </ul>
  ${waTakaful ? `<a class="btn" href="${esc(waTakaful)}" target="_blank" rel="noopener">Saya nak subscribe plan takaful</a>` : ''}
  ${CFG.pautanBayar ? `<a class="btn gold" href="${esc(CFG.pautanBayar)}" target="_blank" rel="noopener">Bayar RM${HARGA} (akses 1 tahun)</a>`
    : waBayar ? `<a class="btn gold" href="${esc(waBayar)}" target="_blank" rel="noopener">Bayar RM${HARGA} (akses 1 tahun)</a>` : ''}
  ${!waTakaful && !CFG.pautanBayar ? '<p class="small muted">Sila hubungi penceramah / pegawai anda untuk maklumat lanjut.</p>' : ''}`);
};
ACTS.kunciPercuma = () => modal(`<div class="mic">📝</div><h3>Ebook percuma belum dibuka</h3>
  <p>Ebook percuma dibuka selepas <b>semakan gaji</b> anda direkod oleh penceramah.</p>
  <p class="small muted">Sila jumpa penceramah taklimat dan berikan No. IC anda: <b>${esc(fmtIc(me?.ic))}</b>. Selepas disemak, muat semula apps ini.</p>`);

// ================= AUTH =================
r('/login', () => me ? go('#/') : ({ title: CFG.namaApps, body: `
<div class="hero"><img src="icon.svg" alt=""><h1>${esc(CFG.namaApps)}</h1><p>Ebook & semakan kewangan untuk peserta taklimat penjawat awam.</p></div>
<form data-f="login" class="card">
  <h2>Log Masuk</h2>
  <label for="email">Email</label><input id="email" name="email" type="email" required autocomplete="email">
  <label for="password">Kata laluan</label><input id="password" name="password" type="password" required minlength="6" autocomplete="current-password">
  <button class="btn">LOG MASUK</button>
</form>
<p class="center">Belum ada akaun? <a href="#/daftar"><b>Daftar di sini</b></a><br><a href="#" data-act="lupa" class="small">Lupa kata laluan?</a></p>` }), 'awam');

r('/daftar', () => me ? go('#/') : ({ title: CFG.namaApps, back: '#/login', body: `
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
<p class="center">Sudah ada akaun? <a href="#/login"><b>Log masuk</b></a></p>` }), 'awam');

FORMS.login = async v => { await DB.login(v.email.trim(), v.password); };
// Akaun Firebase sudah wujud (cth apps Taklimat Agensi) tetapi belum ada profil apps ini
r('/lengkap', () => {
  if (me) return go('#/');
  if (!DB.auth.currentUser) return go('#/login');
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
  const [ebooks, sm] = await Promise.all([DB.semuaEbook(), me.ic ? DB.getSemakan(me.ic).catch(() => null) : null]);
  semakan = sm;
  const siap = ebooks.filter(e => e.siap);
  const percuma = siap.filter(e => e.percuma), premium = siap.filter(e => !e.percuma);
  const penuh = aksesPenuh(me);
  const k = adaGaji(sm) ? kira(sm) : null;
  const sp = adaSpekar(sm) ? kiraSpekar(sm.spekar, me.ic) : null;
  const cb = adaCbm(sm) ? sm.cbm : null, cbA = cb ? analisisCbm(cb) : null;
  const badge = me.akses === 'klien' ? '<span class="pill g">KLIEN TAKAFUL</span>'
    : bayarAktif(me) ? `<span class="pill g">AKSES PENUH · hingga ${tarikh(me.aksesHingga)}</span>`
    : isStaf(me) ? `<span class="pill b">${me.role.toUpperCase()}</span>` : '<span class="pill">AKSES PERCUMA</span>';
  return { title: CFG.namaApps, body: `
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

<a class="rancang${penuh ? '' : ' kunci'}" href="${penuh ? '#/rancang' : '#'}" ${penuh ? '' : 'data-act="kunci" data-apa="Rancang Kewangan Saya"'}>
  <span class="ri">📊</span><span><b>Rancang Kewangan Saya</b><span class="s">Bajet, hutang, simpanan & persaraan</span></span><span class="ra">${penuh ? '›' : '🔒'}</span>
</a>

<section>
  <div class="row1"><h3>Ebook Premium</h3>${penuh ? '' : `<span class="tiny muted">${premium.length} ebook dikunci</span>`}</div>
  <div class="grid">${premium.map(e => kulit(e, { kunci: penuh ? '' : 'kunci', label: penuh ? `${e.halaman} halaman` : `Klien / RM${HARGA}` })).join('') || '<p class="small muted">Belum ada ebook.</p>'}</div>
  ${penuh ? '' : `<div class="cta"><b>Buka semua ebook + Rancang Kewangan</b><span>Subscribe plan takaful sekali sahaja, atau RM${HARGA} untuk setahun.</span><button class="btn gold" data-act="kunci" data-apa="Akses penuh">Lihat pilihan</button></div>`}
</section>
<p class="tiny muted center">Ebook hanya boleh dibaca dalam apps ini. Tidak boleh dimuat turun atau dikongsi.</p>` };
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
async function manfaatGabung(semua = false) {
  const ubah = await DB.semuaManfaat().catch(() => ({}));
  const m = { ...MANFAAT_ASAL, ...ubah };
  return semua ? m : Object.fromEntries(Object.entries(m).filter(([, v]) => v.disahkan));
}
async function bina(jenis, sm, subjek, admin) {
  const asas = { nama: subjek.nama, ic: subjek.ic, namaApps: CFG.namaApps, penulis: CFG.penulis, whatsapp: waPapar(),
    waUrl: waLink(`Salam, saya ${subjek.nama}. Saya nak bincang laporan semakan ${jenis.toUpperCase()} saya.`) };
  if (jenis === 'cbm') return adaCbm(sm) ? laporanCbm({ ...sm.cbm, ...asas }) : null;
  if (jenis === 'spekar' && adaSpekar(sm)) {
    return laporanSpekar(kiraSpekar(sm.spekar, subjek.ic), { ...asas, kini: kini(), gaji: adaGaji(sm) ? Number(sm.pendapatan) : null,
      tarikh: tarikh(sm.spekarAt || sm.updatedAt), manfaat: await manfaatGabung(admin) });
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
  const html = await bina(jenis, sm, me, false);
  if (!html) return { title: TAJUK_LAP[jenis], back: '#/', body: '<div class="card center">⏳<p><b>Belum disemak.</b></p><p class="small muted">Sila jumpa penceramah taklimat.</p></div>' };
  return paparLaporan(html, TAJUK_LAP[jenis], '#/');
});
r('/admin/laporan/:jenis/:ic', async ({ jenis, ic }) => {
  const [sm, p] = await Promise.all([DB.getSemakan(ic), DB.pesertaIkutIc(ic)]);
  const html = TAJUK_LAP[jenis] && await bina(jenis, sm, { nama: p?.nama || sm?.nama || 'Peserta', ic }, true);
  if (!html) return { title: 'Laporan', back: `#/admin/semakan/${ic}`, body: '<div class="card">Belum ada data untuk laporan ini.</div>' };
  return paparLaporan(html, 'Pratonton · ' + TAJUK_LAP[jenis], `#/admin/semakan/${ic}`);
}, 'staf');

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
  if (!aksesPenuh(me)) { go('#/'); setTimeout(() => ACTS.kunci({ apa: 'Rancang Kewangan Saya' }), 50); return; }
  return { bare: true, cls: 'penuh', body: `
<header class="top"><a class="bk" href="#/" aria-label="Kembali">‹</a><span class="tt">Rancang Kewangan Saya</span></header>
<iframe class="rframe" src="${esc(CFG.pautanRancang + (CFG.pautanRancang.includes('?') ? '&' : '?') + 'nama=' + encodeURIComponent(me.nama))}" title="Rancang Kewangan"></iframe>` };
});

// ================= PEMBACA EBOOK (dilindungi) =================
r('/baca/:id', async ({ id }) => {
  const e = await DB.getEbook(id);
  if (!e || !e.siap) return { title: 'Ebook', back: '#/', body: '<div class="card">Ebook tidak dijumpai.</div>' };
  const boleh = aksesPenuh(me) || (e.percuma && (semakan || await DB.getSemakan(me.ic).catch(() => null)));
  if (!boleh) { go('#/'); setTimeout(() => e.percuma ? ACTS.kunciPercuma() : ACTS.kunci({ apa: e.tajuk }), 50); return; }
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
const tabsAdmin = on => `<nav class="tabs">
  <a href="#/admin" class="${on === 'p' ? 'on' : ''}">Peserta</a>
  <a href="#/admin/semakan" class="${on === 's' ? 'on' : ''}">+ Semakan</a>
  ${isAdmin(me) ? `<a href="#/admin/ebook" class="${on === 'e' ? 'on' : ''}">Ebook</a><a href="#/admin/manfaat" class="${on === 'm' ? 'on' : ''}">Manfaat</a>` : ''}
</nav>`;
const aksesPill = u => u.akses === 'klien' ? '<span class="pill g">KLIEN</span>'
  : u.akses === 'bayar' ? (bayarAktif(u) ? `<span class="pill g">BAYAR · ${tarikh(u.aksesHingga)}</span>` : '<span class="pill r">BAYAR TAMAT</span>')
  : '<span class="pill">FREE</span>';

r('/admin', async () => {
  const [ps, sms] = await Promise.all([DB.semuaPeserta(), DB.semuaSemakan()]);
  const ada = new Set(sms.map(s => s.ic));
  ps.sort((a, b) => (toDate(b.createdAt) || 0) - (toDate(a.createdAt) || 0));
  const icDaftar = new Set(ps.map(p => p.ic));
  const tanpaAkaun = sms.filter(s => !icDaftar.has(s.ic));
  const n = { semua: ps.length, sm: ps.filter(p => ada.has(p.ic)).length, penuh: ps.filter(p => p.akses === 'klien' || bayarAktif(p)).length };
  return { title: 'Admin', back: '#/', body: `${tabsAdmin('p')}
<div class="stats"><div><b>${n.semua}</b><span>Peserta</span></div><div><b>${n.sm}</b><span>Disemak</span></div><div><b>${n.penuh}</b><span>Akses penuh</span></div></div>
<input class="cari" data-cari=".li[data-teks]" placeholder="Cari nama, IC, agensi, telefon…">
${ps.map(p => `<a class="li" href="#/admin/peserta/${p.id}" data-teks="${esc([p.nama, p.ic, p.agensi, p.telefon, p.email, p.jawatan].join(' ').toLowerCase())}">
  <div class="row1"><b>${esc(p.nama)}</b>${aksesPill(p)}</div>
  <div class="s">${esc(fmtIc(p.ic))} · ${esc(p.jawatan)} · ${esc(p.agensi)}</div>
  <div class="s">${ada.has(p.ic) ? '✅ Sudah disemak' : '⏳ Belum disemak'}${p.role !== 'peserta' ? ` · <b>${esc(p.role.toUpperCase())}</b>` : ''}</div>
</a>`).join('') || '<p class="muted">Belum ada peserta.</p>'}
${tanpaAkaun.length ? `<h3>Semakan tanpa akaun (${tanpaAkaun.length})</h3>${tanpaAkaun.map(s => `<a class="li" href="#/admin/semakan/${s.ic}" data-teks="${esc((s.nama || '') + ' ' + s.ic)}">
  <b>${esc(s.nama || '(tiada nama)')}</b><div class="s">${esc(fmtIc(s.ic))} · belum daftar apps</div></a>`).join('')}` : ''}` };
}, 'staf');

r('/admin/peserta/:uid', async ({ uid }) => {
  const p = await DB.getUser(uid);
  if (!p) return { title: 'Peserta', back: '#/admin', body: '<div class="card">Tidak dijumpai.</div>' };
  const sm = await DB.getSemakan(p.ic);
  const k = adaGaji(sm) ? kira(sm) : null;
  const diri = p.id === me.id;
  return { title: p.nama, back: '#/admin', body: `
<div class="card"><div class="row1"><h2>${esc(p.nama)}</h2>${aksesPill(p)}</div>
  <dl><dt>No. tel</dt><dd><a href="https://wa.me/6${esc(digit(p.telefon).replace(/^6/, ''))}" target="_blank" rel="noopener">${esc(p.telefon)}</a></dd>
  <dt>Email</dt><dd>${esc(p.email)}</dd><dt>No. IC</dt><dd>${esc(fmtIc(p.ic))}</dd>
  <dt>Jawatan</dt><dd>${esc(p.jawatan)}</dd><dt>Agensi</dt><dd>${esc(p.agensi)}</dd>
  <dt>Daftar</dt><dd>${tarikh(p.createdAt)}</dd>${p.aksesOleh ? `<dt>Akses oleh</dt><dd>${esc(p.aksesOleh)} · ${tarikh(p.aksesAt)}</dd>` : ''}</dl>
</div>
<div class="card"><h3>Semakan</h3>
  <p>1 · Gaji: ${k ? `<b class="z-t-${k.zon}">${ZON[k.zon][0]}</b> · sebenar ${pct(k.pSebenar)} · slip ${pct(k.pSlip)}` : '<span class="muted">belum</span>'}</p>
  <p>2 · SPEKAR: ${adaSpekar(sm) ? `<b>${rm(kiraSpekar(sm.spekar, p.ic).jumlah)}</b> sebulan · ${sm.spekar.length} baris` : '<span class="muted">belum</span>'}</p>
  <p>3 · CBM: ${adaCbm(sm) ? `<b>${sm.cbm.skor ?? 'Tiada skor'}</b> · ${TAHAP_CBM[analisisCbm(sm.cbm).tahap].t}` : '<span class="muted">belum</span>'}</p>
  <a class="btn sm" href="#/admin/semakan/${p.ic}">${sm ? 'Kemas kini semakan' : 'Isi semakan'}</a>
</div>
${isAdmin(me) && !diri ? `<div class="card"><h3>Akses</h3>
  <p class="small muted">Klien takaful = akses penuh tanpa had masa. Bayar RM${HARGA} = akses penuh 1 tahun dari hari ini.</p>
  <button class="btn" data-act="akses" data-uid="${p.id}" data-v="klien" ${p.akses === 'klien' ? 'disabled' : ''}>Jadikan KLIEN TAKAFUL</button>
  <button class="btn gold" data-act="akses" data-uid="${p.id}" data-v="bayar" data-confirm="Rekod bayaran RM${HARGA}? Akses penuh 1 tahun bermula hari ini.">Rekod bayaran RM${HARGA} (1 tahun)</button>
  <button class="btn o" data-act="akses" data-uid="${p.id}" data-v="free" ${p.akses === 'free' ? 'disabled' : ''}>Tukar ke FREE</button>
</div>
<div class="card"><h3>Peranan</h3>
  <div class="seg">${['peserta', 'penceramah', 'admin'].map(r => `<button class="${p.role === r ? 'on' : ''}" data-act="role" data-uid="${p.id}" data-v="${r}" data-confirm="Tukar peranan kepada ${r.toUpperCase()}?">${r}</button>`).join('')}</div>
  <p class="tiny muted">Penceramah boleh lihat peserta & isi semakan. Admin boleh urus akses & ebook.</p>
</div>
<button class="btn r" data-act="padamPeserta" data-uid="${p.id}" data-confirm="Padam akaun ${esc(p.nama)} daripada apps? (Semakan dikekalkan)">Padam peserta</button>` : ''}` };
}, 'staf');
ACTS.akses = async ({ uid, v }) => { await DB.setAkses(uid, v, me); setFlash('Akses dikemas kini.'); route(); };
ACTS.role = async ({ uid, v }) => { await DB.setRole(uid, v); setFlash('Peranan dikemas kini.'); route(); };
ACTS.padamPeserta = async ({ uid }) => { const p = await DB.getUser(uid); await DB.padamPeserta(p); setFlash('Peserta dipadam.'); go('#/admin'); };

// --- Semakan (penceramah isi) ---
r('/admin/semakan', () => ({ title: 'Semakan Baru', back: '#/admin', body: `${tabsAdmin('s')}
<form data-f="cariIc" class="card"><h2>Semakan Gaji, SPEKAR & CBM</h2>
  <label>No. IC peserta</label><input name="ic" required inputmode="numeric" maxlength="14" placeholder="cth 900101-01-1234" autofocus>
  <button class="btn">TERUSKAN</button>
  <p class="tiny muted">Peserta boleh disemak sebelum atau selepas mendaftar apps. Semakan dipadankan melalui No. IC.</p>
</form>` }), 'staf');
FORMS.cariIc = async v => { const ic = digit(v.ic); if (ic.length !== 12) throw { mesej: 'No. IC mesti 12 digit.' }; go(`#/admin/semakan/${ic}`); };

const medan = (nama, label, sm, hint = '') => `<label>${label}</label><input name="${nama}" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(sm?.[nama] ?? '')}" ${hint}>`;
r('/admin/semakan/:ic', async ({ ic }) => {
  const [sm, p] = await Promise.all([DB.getSemakan(ic), DB.pesertaIkutIc(ic)]);
  return { title: 'Semakan ' + fmtIc(ic), back: p ? `#/admin/peserta/${p.id}` : '#/admin', body: `
<div class="card">${p ? `<b>${esc(p.nama)}</b><div class="small muted">${esc(p.jawatan)} · ${esc(p.agensi)}</div>` : '<span class="pill">Belum daftar apps</span>'}
  <div class="small">No. IC: <b>${esc(fmtIc(ic))}</b></div></div>
${p ? '' : `<form data-f="namaSemakan" data-ic="${esc(ic)}" class="card"><label>Nama peserta (belum daftar apps)</label>
  <div class="two"><input name="nama" value="${esc(sm?.nama || '')}" placeholder="pilihan"><button class="btn sm" style="width:auto;margin:0">Simpan</button></div></form>`}

<form data-f="semakan" data-ic="${esc(ic)}" data-kira class="card">
  <h2>1 · Semakan Gaji</h2>
  <p class="tiny muted">Taip daripada slip gaji peserta. Gambar slip tidak disimpan.</p>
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
  <p class="tiny muted">Taip daripada laporan CBM (ICR-S). Laporan asal tidak disimpan.</p>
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
}, 'staf');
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

// --- Manfaat organisasi SPEKAR (admin) ---
r('/admin/manfaat', async () => {
  const m = await manfaatGabung(true), ubah = await DB.semuaManfaat().catch(() => ({}));
  const senarai = Object.entries(m).sort(([a], [b]) => a.localeCompare(b));
  return { title: 'Manfaat Organisasi', back: '#/admin', body: `${tabsAdmin('m')}
<form data-f="cariKod" class="card"><h2>Manfaat organisasi SPEKAR</h2>
  <p class="small muted">Manfaat dipaparkan dalam Laporan SPEKAR peserta <b>hanya selepas ditanda "Disahkan"</b>. Yang belum disahkan disembunyikan.</p>
  <div class="two"><input name="kod" placeholder="Kod cth BL588" maxlength="6" required autocapitalize="characters"><button class="btn sm" style="width:auto;margin:0">Tambah / edit</button></div>
</form>
<input class="cari" data-cari=".li[data-teks]" placeholder="Cari kod atau nama…">
${senarai.map(([k, v]) => `<a class="li" href="#/admin/manfaat/${k}" data-teks="${esc((k + ' ' + (v.ringkas || '') + ' ' + (KOD[k] || '')).toLowerCase())}">
  <div class="row1"><b>${esc(k)} · ${esc(v.ringkas || KOD[k] || '')}</b>${v.disahkan ? '<span class="pill g">DISAHKAN</span>' : '<span class="pill r">BELUM DISAHKAN</span>'}</div>
  <div class="s">${(v.manfaat || []).length} manfaat${v.khairat ? ' · khairat/perlindungan' : ''}${ubah[k] ? ' · dipinda admin' : ''}</div></a>`).join('')}` };
}, 'admin');
FORMS.cariKod = async v => { const k = v.kod.trim().toUpperCase(); if (!/^[A-Z0-9]{4,6}$/.test(k)) throw { mesej: 'Kod tidak sah.' }; go(`#/admin/manfaat/${k}`); };
r('/admin/manfaat/:kod', async ({ kod }) => {
  const m = await manfaatGabung(true), ubah = await DB.semuaManfaat().catch(() => ({})), v = m[kod] || {};
  return { title: 'Manfaat ' + kod, back: '#/admin/manfaat', body: `
<form data-f="manfaat" data-kod="${esc(kod)}" class="card">
  <h2>${esc(kod)}</h2><p class="small muted">${esc(KOD[kod] || 'Kod tiada dalam senarai ANGKASA')}</p>
  <label>Nama ringkas</label><input name="ringkas" value="${esc(v.ringkas || KOD[kod] || '')}" maxlength="120">
  <label>Manfaat (satu baris = satu manfaat)</label><textarea name="manfaat" rows="7">${esc((v.manfaat || []).join('\n'))}</textarea>
  <label class="cb"><input type="checkbox" name="khairat" ${v.khairat ? 'checked' : ''}> Ada khairat / perlindungan (untuk amaran bertindih)</label>
  <label>Sumber (pautan)</label><input name="sumber" value="${esc(v.sumber || '')}" maxlength="300">
  ${v.sumber ? `<p class="tiny"><a href="${esc(v.sumber)}" target="_blank" rel="noopener">Buka sumber ›</a></p>` : ''}
  <label class="cb"><input type="checkbox" name="disahkan" ${v.disahkan ? 'checked' : ''}> <b>Disahkan</b> – paparkan kepada peserta</label>
  <button class="btn">SIMPAN</button>
</form>
${ubah[kod] ? `<button class="btn o" data-act="asalManfaat" data-kod="${esc(kod)}" data-confirm="Buang pindaan admin untuk ${esc(kod)}?">${MANFAAT_ASAL[kod] ? 'Kembalikan kepada senarai asal' : 'Padam'}</button>` : ''}` };
}, 'admin');
FORMS.manfaat = async (v, f) => {
  const kod = f.dataset.kod;
  await DB.simpanManfaat(kod, { ringkas: v.ringkas.trim(), manfaat: v.manfaat.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 20),
    khairat: !!v.khairat, sumber: v.sumber.trim(), disahkan: !!v.disahkan }, me);
  setFlash('Manfaat disimpan.'); go('#/admin/manfaat');
};
ACTS.asalManfaat = async ({ kod }) => { await DB.padamManfaat(kod); setFlash('Pindaan dibuang.'); go('#/admin/manfaat'); };

// ================= MULA =================
async function muatMe() { me = DB.auth.currentUser ? await DB.getUser(DB.auth.currentUser.uid) : null; }
window.addEventListener('hashchange', route);
if (DB.dikonfigur) {
  DB.onAuth(async u => {
    if (menungguDaftar) return;
    semakan = null;
    await muatMe().catch(() => { me = null; });
    if (u && !me) { go('#/lengkap'); return; }
    if (!u && !['#/login', '#/daftar'].includes(location.hash)) { go('#/login'); return; }
    if (u && ['#/login', '#/daftar', '', '#/'].includes(location.hash)) { go('#/'); return; }
    route();
  });
} else route();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
