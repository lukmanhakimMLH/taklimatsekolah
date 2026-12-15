// PREMIUM AKSES – apps klien Bijak Kewangan.
// Info Tax, Tax Saya, Simpan Resit & Perlindungan Saya disalin dari apps Ebook (../ebook/app.js);
// Kira DSR & Rancang Bebas Hutang (Snowball / Avalanche) baru. Data dalam ut_premium/{IC}/… – klien sendiri sahaja.
import {
  doc, getDoc, setDoc, getDocs, collection, deleteDoc, updateDoc, writeBatch, serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import * as TAX from '../ebook/tax.js';
import * as K from './kira-hutang.js';
import { EBOOK_HUTANG } from './ebook-hutang.js';
import { videoHtml, pasangVideo } from './video-hutang.js';
import { ytHtml, pasangYT } from './yt-player.js';
import { PIRAMID, pasangPiramid } from './ebook-piramid.js';
import { SCAM } from './ebook-scam.js';
import { MERAH } from './ebook-merah.js';
const EBOOK = { ...EBOOK_HUTANG, piramid: { ...PIRAMID, pasang: pasangPiramid, balik: '#/premium' }, scam: SCAM, merah: MERAH };

// Apps klien untuk pekerja SWASTA (mencarum KWSP): teks pelepasan penjawat awam ditukar.
const UBAH_PEL = {
  insurans: 'Premium insurans hayat / takaful keluarga (diri, pasangan, anak). Had RM3,000 – berasingan daripada had KWSP RM4,000.',
  kwsp: 'Caruman KWSP bahagian anda (wajib 11% + sukarela). Lihat penyata KWSP / Borang EA.',
};
const PEL = TAX.PELEPASAN.map(p => UBAH_PEL[p.id] ? { ...p, d: UBAH_PEL[p.id] } : p);
const KAT_RESIT = PEL.filter(p => p.resit);
const katResit = id => PEL.find(p => p.id === id) || PEL.find(p => p.id === 'lain');
const kiraTax = v => TAX.kalkulator({ ...v, pencen: false });
const WHATSAPP = '60197784918'; // nombor asal (leader); klien downline guna nombor ejen masing-masing (ut_klien.ejenWa)
const waNo = () => (/^60\d{8,11}$/.test(C?.wa || '') ? C.wa : WHATSAPP);
const RANCANG = 'https://lukmanhakimmlh.github.io/BIJAKKEWANGAN/';

let C = null; // { fs, ic, nama, root }
let flash = '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rm = n => 'RM' + (Number(n) || 0).toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const rm0 = n => 'RM' + Math.round(Number(n) || 0).toLocaleString('en-MY');
const pct = n => (Math.round(n * 10) / 10).toFixed(1) + '%';
const p2 = x => String(x).padStart(2, '0');
const tarikh = d => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`;
const fmtIc = ic => ic && ic.length === 12 ? `${ic.slice(0, 6)}-${ic.slice(6, 8)}-${ic.slice(8)}` : (ic || '');
const tahunIni = () => new Date().getFullYear();
const pv = () => C.root.querySelector('.pv') || document.body;
const go = h => { if (location.hash === h) papar(); else location.hash = h; };

// ---------------- data ----------------
const dRef = j => doc(C.fs, 'ut_premium', C.ic, 'data', j);
const muat = async j => { try { const s = await getDoc(dRef(j)); return s.exists() ? s.data() : null; } catch (e) { console.warn(e); return null; } };
const timers = {};
function simpanLewat(j, v, tanda) {
  clearTimeout(timers[j]);
  timers[j] = setTimeout(async () => {
    const t = document.getElementById(tanda);
    try { await setDoc(dRef(j), { ...v, updatedAt: serverTimestamp() }); if (t) t.textContent = '✓ Disimpan'; }
    catch (e) { console.warn(e); if (t) t.textContent = '⚠️ Gagal simpan'; }
  }, 600);
}
const rCol = () => collection(C.fs, 'ut_premium', C.ic, 'resit');
const resitSenarai = async () => (await getDocs(rCol())).docs.map(s => ({ id: s.id, ...s.data() })).sort((a, b) => String(b.tarikh).localeCompare(String(a.tarikh)));
async function resitTambah(meta, imej) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  for (let i = 0; i < imej.length; i++) await setDoc(doc(rCol(), id, 'hal', String(i + 1)), { img: imej[i] });
  await setDoc(doc(rCol(), id), { ...meta, halaman: imej.length, bytes: imej.reduce((a, x) => a + x.length, 0), arkib: false, createdAt: serverTimestamp() });
}
const resitKemas = (id, v) => updateDoc(doc(rCol(), id), v);
async function resitImej(r) {
  const out = [];
  for (let i = 1; i <= (r.halaman || 0); i++) { const x = (await getDoc(doc(rCol(), r.id, 'hal', String(i)))).data()?.img; if (x) out.push(x); }
  return out;
}
async function buangImej(r) { const b = writeBatch(C.fs); for (let i = 1; i <= (r.halaman || 0); i++) b.delete(doc(rCol(), r.id, 'hal', String(i))); await b.commit(); }
async function resitPadam(r) { await buangImej(r); await deleteDoc(doc(rCol(), r.id)); }
async function resitArkib(senarai) { for (const r of senarai.filter(x => !x.arkib)) { await buangImej(r); await updateDoc(doc(rCol(), r.id), { arkib: true, halaman: 0, bytes: 0 }); } }

// ---------------- router ----------------
const ROUTES = [];
const r = (pola, fn) => ROUTES.push([new RegExp('^' + pola.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn]);

export function mula(ctx) {
  C = ctx;
  if (C.root.dataset.premium) return;
  C.root.dataset.premium = 1;
  C.root.addEventListener('click', async e => {
    const el = e.target.closest('[data-act]'); if (!el || !C.root.contains(el)) return;
    e.preventDefault();
    if (el.dataset.confirm && !confirm(el.dataset.confirm)) return;
    try { await ACTS[el.dataset.act]?.({ ...el.dataset }, el); } catch (err) { console.error(err); alert(err.mesej || err.message || err); }
  });
  C.root.addEventListener('submit', async e => {
    const f = e.target.closest('form[data-f]'); if (!f) return;
    e.preventDefault();
    const btn = f.querySelector('button:not([type=button])'), t0 = btn?.textContent;
    if (btn) { btn.disabled = true; btn.textContent = 'Sila tunggu…'; }
    try { await FORMS[f.dataset.f](Object.fromEntries(new FormData(f)), f); }
    catch (err) { console.error(err); const m = f.querySelector('#kemajuan'); if (m) m.innerHTML = `<span class="warn">${esc(err.mesej || err.message || err)}</span>`; else alert(err.mesej || err.message); }
    finally { if (btn) { btn.disabled = false; btn.textContent = t0; } }
  });
  ['input', 'change'].forEach(ev => C.root.addEventListener(ev, e => {
    const f = e.target.closest?.('form'); if (!f) return;
    // 'change' pada kotak teks/nombor berlaku semasa hilang fokus (cth ketika klik butang) – sudah diurus oleh 'input'.
    // Jika dilukis semula di sini, butang yang sedang diklik diganti dan klik itu hilang.
    if (ev === 'change' && e.target.matches('input:not([type=checkbox]):not([type=radio]):not([type=file])')) return;
    if (f.matches('[data-kal]')) { kiraKal(f); if (PERIBADI.includes(e.target.name)) simpanKal(f); }
    else if (f.matches('[data-lindung]')) { lukisLindung(f); simpanLindung(f); }
    else if (f.matches('[data-dsr]')) { if (ev === 'change' && e.target.name === 'jenis') lukisBarisDsr(f, true); lukisDsr(f); simpanLewat('dsr', bacaDsr(f), 'dsimpan'); }
    else if (f.matches('[data-hutang]')) { if (ev === 'change' && e.target.name === 'jenisKadar') lukisBarisHutang(f, true); lukisHutang(f); simpanLewat('hutang', bacaHutang(f), 'hsimpan'); }
    else if (ev === 'change' && f.matches('[data-f=resit]')) ubahResit(e, f);
  }));
}

export async function papar() {
  const h = (location.hash.slice(1) || '/premium').split('?'), path = h[0], q = Object.fromEntries(new URLSearchParams(h[1] || ''));
  const m = ROUTES.map(([re, fn]) => [path.match(re), fn]).find(([x]) => x);
  if (!m) return go('#/premium');
  C.root.innerHTML = '<div class="pv"><div class="pvb"><p class="muted center" style="padding:40px 0">Memuatkan…</p></div></div>';
  const v = await m[1](m[0].groups || {}, q);
  if (!v) return;
  const f = flash; flash = '';
  C.root.innerHTML = `<div class="pv${v.cls ? ' ' + v.cls : ''}">
    <div class="pv-top"><a class="bk" href="${v.back || '#/premium'}" aria-label="Kembali">‹</a><span class="tt">${esc(v.title)}</span></div>
    <div class="pvb">${f ? `<div class="flash">${esc(f)}</div>` : ''}${v.body}</div></div>`;
  window.scrollTo(0, 0);
  v.after?.();
}

// ---------------- MENU PREMIUM ----------------
const BUTANG = [
  { id: 'rancang', ikon: '📈', tajuk: 'Apps Kewangan Anda', sub: 'Bajet, hutang, simpanan & persaraan', href: '#/rancang', lebar: true },
  { id: 'tax', ikon: '🧾', tajuk: 'Info Tax', sub: 'Faham cukai, pelepasan & dokumen', href: '#/tax' },
  { id: 'resit', ikon: '📂', tajuk: 'Simpan Segala Resit Di Sini', sub: 'Resit untuk declare tax nanti', href: '#/resit' },
  { id: 'taxsaya', ikon: '🧮', tajuk: 'Tax Saya', sub: 'Kira cukai & rekod resit anda', href: '#/tax-saya', lebar: true },
  { id: 'lindung', ikon: '🛡️', tajuk: 'Perlindungan Saya', sub: 'Jurang perlindungan keluarga', href: '#/perlindungan' },
  { id: 'dsr', ikon: '📊', tajuk: 'Kira DSR', sub: 'Nisbah hutang & kelayakan pinjaman', href: '#/dsr' },
  { id: 'ebsnow', ikon: '📘', tajuk: 'Ebook: Bola Salji Hutang', sub: 'Kaedah Snowball', href: '#/ebook/snowball' },
  { id: 'ebaval', ikon: '📙', tajuk: 'Ebook: Runtuhan Faedah', sub: 'Kaedah Avalanche', href: '#/ebook/avalanche' },
  { id: 'hutang', ikon: '❄️', tajuk: 'Rancang Bebas Hutang', sub: 'Snowball & Avalanche – bila hutang habis', href: '#/hutang', lebar: true },
];
const sudahBaca = e => !!(e?.snowball && e?.avalanche);
const butangHtml = b => `<a class="bt bt-${b.id}" href="${b.href}"><span class="ri">${b.ikon}</span><span class="tx"><b>${esc(b.tajuk)}</b><span class="s">${esc(b.sub)}</span></span><span class="ra">›</span></a>`;
function susunButang(list) {
  const out = []; let pasang = [];
  const tutup = () => { if (pasang.length) out.push(`<div class="btg">${pasang.map(butangHtml).join('')}</div>`); pasang = []; };
  list.forEach(b => { if (b.lebar) { tutup(); out.push(`<div class="btg satu">${butangHtml(b)}</div>`); } else pasang.push(b); });
  tutup(); return out.join('');
}
const KAD_PIRAMID = `<a class="piramid-kad" href="#/ebook/piramid">
      <svg class="pk-pir" viewBox="0 0 60 54" aria-hidden="true">${['#1e3a8a', '#1769aa', '#0e8a80', '#3b8f2f', '#c08a12'].map((c, i) => {
        const yb = 52 - i * 10, yt = yb - 9, w = y => (y - 2) / 50 * 28;
        return `<path style="animation-delay:${i * .18}s" d="${i === 4 ? `M30 2 L${30 + w(yb)} ${yb} L${30 - w(yb)} ${yb}Z` : `M${30 - w(yt)} ${yt} L${30 + w(yt)} ${yt} L${30 + w(yb)} ${yb} L${30 - w(yb)} ${yb}Z`}" fill="${c}" stroke="#f3dc95" stroke-width=".8"/>`; }).join('')}</svg>
      <span class="tx"><small>EBOOK PERCUMA</small><b>PIRAMID KEWANGAN ISLAM</b><span class="hg">Cipta · Lindung · Kembang · Agih · Sucikan</span></span>
      <span class="ra">›</span>
    </a>`;
r('/premium', async () => {
  const eb = await muat('ebook') || {};
  const B = BUTANG.map(b => b.id === 'ebsnow' ? { ...b, sub: eb.snowball ? '✅ Sudah dibaca' : 'Kaedah Snowball · wajib baca' }
    : b.id === 'ebaval' ? { ...b, sub: eb.avalanche ? '✅ Sudah dibaca' : 'Kaedah Avalanche · wajib baca' }
    : b.id === 'hutang' && !sudahBaca(eb) ? { ...b, ikon: '🔒', sub: 'Baca kedua-dua ebook di atas untuk buka' } : b);
  return { title: 'Premium Akses', back: '#/', body: `
<div class="btg satu"><div class="bt bt-pakses"><span class="ri">⭐</span><span class="tx"><b>PREMIUM AKSES</b><span class="s">✅ Akses penuh – klien Bijak Kewangan</span></span><span class="ra">✓</span></div></div>
${KAD_PIRAMID}
<a class="fcpo-kad" href="#/fcpo"><span class="ik">🌴</span><span class="tx"><small>RUANG BELAJAR</small><b>BELAJAR FCPO</b><span class="hg"><s>RM1,999</s> <em>PERCUMA</em></span></span><span class="ra">›</span></a>
${susunButang(B)}
<p class="tiny muted center">Maklumat yang anda isi di sini hanya boleh dilihat oleh anda.</p>` };
});

// ---------------- APPS KEWANGAN ANDA ----------------
r('/rancang', () => ({ title: 'Apps Kewangan Anda', cls: 'penuh', body: `<iframe class="rframe" src="${esc(RANCANG + '?nama=' + encodeURIComponent(C.nama))}" title="Rancang Kewangan"></iframe>` }));

// ================= INFO TAX (disalin dari apps Ebook) =================
r('/tax', () => {
  const contoh = kiraTax({ gaji: 5000, elaun: 300, insurans: 2400, gayahidup: 2500, perubatan: 800, zakat: 300 });
  return { title: 'Info Tax', body: `
<div class="card taxhero"><span class="pill">TAHUN TAKSIRAN ${TAX.TT}</span><h2>Faham Cukai Pendapatan Anda</h2>
  <p class="small">Panduan ringkas: bagaimana cukai dikira, apa yang boleh dituntut, dan dokumen yang perlu disimpan.</p>
  <div class="two"><a class="btn sm" href="#/tax-saya">🧮 Kira cukai saya</a><a class="btn sm gold" href="#/resit">📂 Simpan resit</a></div></div>

<div class="card"><h3>1 · Cukai dalam 1 minit</h3>
  <div class="aliran"><div><b>Pendapatan setahun</b><span>gaji + elaun + bonus</span></div><i>−</i>
  <div><b>Pelepasan</b><span>individu, insurans, perubatan…</span></div><i>=</i>
  <div><b>Pendapatan bercukai</b><span>× kadar cukai (0% – 30%)</span></div><i>−</i>
  <div><b>Rebat</b><span>RM400, zakat</span></div><i>=</i><div class="hj"><b>Cukai anda</b><span>dibayar melalui PCB (potongan gaji bulanan)</span></div></div>
  <div class="contoh-tax"><b>Contoh:</b> gaji RM5,000 + elaun RM300 sebulan, KWSP 11% (RM6,600 setahun, had pelepasan RM4,000), insurans RM2,400, gaya hidup RM2,500, perubatan RM800, zakat RM300 setahun.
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
  <div class="pel">${PEL.filter(p => p.id !== 'lain').map(p => `<div class="pk${p.auto ? ' auto' : ''}">
    <div class="row1"><b>${esc(p.t)}</b><span class="had">${p.had ? rm0(p.had) : p.rebat ? 'Rebat' : p.potongan ? '≤10%' : ''}</span></div>
    <p>${esc(p.d)}</p>${p.dok ? `<p class="dok">📎 ${esc(p.dok)}</p>` : ''}
    <span class="tag">${p.auto ? 'Automatik / tiada resit' : 'Simpan resit'}</span></div>`).join('')}</div></div>

<div class="card"><h3>5 · Khas pekerja swasta</h3>
  <ul class="ul"><li>Majikan memotong cukai setiap bulan melalui <b>PCB / MTD</b>. e-Filing menentukan sama ada anda kurang bayar atau dapat bayaran balik.</li>
  <li>Caruman <b>KWSP</b> bahagian anda boleh dituntut sehingga <b>RM4,000</b>, dan insurans hayat / takaful <b>RM3,000</b> lagi (had berasingan).</li>
  <li><b>Bonus, komisen, OT & elaun</b> juga dikenakan cukai – masukkan dalam pendapatan setahun.</li>
  <li>Isi <b>Borang TP1</b> kepada majikan untuk masukkan pelepasan (insurans, perubatan, gaya hidup…) supaya PCB bulanan dikurangkan terus.</li>
  <li>Majikan wajib beri <b>Borang EA</b> sebelum <b>28 Februari</b> setiap tahun – gunakan untuk e-Filing.</li></ul></div>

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

// ================= TAX SAYA (disalin dari apps Ebook) =================
const KAL_MEDAN = [['kwsp', 'KWSP bahagian anda (setahun) – kosong = anggaran 11%'], ['insurans', 'Insurans hayat / takaful (setahun)'], ['insurans_med', 'Insurans pendidikan & perubatan'], ['perubatan', 'Perubatan diri / pasangan / anak'],
  ['ibubapa', 'Perubatan ibu bapa'], ['gayahidup', 'Gaya hidup (gajet, buku, internet)'], ['sukan', 'Sukan'], ['pendidikan', 'Yuran pendidikan sendiri'],
  ['taska', 'Taska / tadika'], ['sspn', 'SSPN (simpanan bersih)'], ['prs', 'PRS'], ['perkeso', 'PERKESO + SIP / EIS (setahun)'], ['lain', 'Pelepasan lain'], ['derma', 'Derma diluluskan'], ['zakat', 'Zakat / fitrah']];
const PERIBADI = ['gaji', 'bonus', 'pasangan', 'anak', 'anakIpt'];
const PETA_KAL = { perubatan: 'perubatan', ibubapa: 'ibubapa', gayahidup: 'gayahidup', sukan: 'sukan', pendidikan: 'pendidikan', taska: 'taska', sspn: 'sspn', prs: 'prs',
  perkeso: 'perkeso', insurans: 'insurans', insurans_med: 'insurans_med', zakat: 'zakat', derma: 'derma' };
function simpanKal(f) {
  const fd = new FormData(f), v = {};
  PERIBADI.forEach(k => { v[k] = k === 'pasangan' ? fd.has(k) : (fd.get(k) || ''); });
  simpanLewat('tax', v, 'kalsimpan');
}
r('/tax-saya', async () => {
  const [simpan, resit] = await Promise.all([muat('tax'), resitSenarai().catch(() => [])]);
  const p = simpan || {};
  const rs = resit.filter(x => x.tahun === TAX.TT), jum = {};
  rs.forEach(x => { const k = PETA_KAL[x.kategori] || 'lain'; jum[k] = (jum[k] || 0) + Number(x.amaun || 0); });
  const nb = (nm, l, v = '', x = '') => `<label>${l}</label><input name="${nm}" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(v)}" ${x}>`;
  const cek = (k, def) => (simpan ? p[k] : def) ? 'checked' : '';
  return { title: 'Tax Saya', body: `
<div class="card kalring" id="kalring"></div>
<form data-kal class="card" onsubmit="return false">
  <h2>Maklumat saya</h2>
  <p class="tiny muted">Disimpan dalam akaun anda – tak perlu isi semula. <span id="kalsimpan" class="ok"></span></p>
  <div class="two"><div>${nb('gaji', 'Gaji + elaun tetap sebulan (RM)', p.gaji || '', 'required')}</div><div>${nb('bonus', 'Bonus, komisen & OT setahun (RM)', p.bonus || '')}</div></div>
  <label class="cb"><input type="checkbox" name="pasangan" ${cek('pasangan', false)}> Pasangan tiada pendapatan / taksiran bersama</label>
  <div class="two"><div>${nb('anak', 'Anak bawah 18', p.anak || '')}</div><div>${nb('anakIpt', 'Anak di IPT (diploma+)', p.anakIpt || '')}</div></div>
  <h3>Pelepasan & rebat TT${TAX.TT} (RM)</h3>
  <div class="import">📂 ${rs.length ? `<b>${rs.length} resit</b> TT${TAX.TT} diimport automatik. Amaun melebihi had dikira ikut had sahaja.` : `Belum ada resit TT${TAX.TT}. Simpan resit dan jumlahnya masuk ke sini secara automatik.`} <a href="#/resit">Lihat resit ›</a></div>
  <div class="kal">${KAL_MEDAN.map(([nm, l]) => `<div>${nb(nm, l, jum[nm] ? jum[nm].toFixed(2) : '')}</div>`).join('')}</div>
</form>
<div class="card kalhasil" id="kalhasil"></div>
<p class="tiny muted center">Anggaran sahaja, bukan taksiran rasmi LHDN. <a href="#/tax">Faham cara kira ›</a></p>`,
  after: () => kiraKal(C.root.querySelector('form[data-kal]')) };
});
function kiraKal(f) {
  const v = Object.fromEntries(new FormData(f)); v.pasangan = !!v.pasangan;
  const k = kiraTax(v), el = document.getElementById('kalhasil');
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

// ================= SIMPAN RESIT (disalin dari apps Ebook) =================
r('/resit', async (_, q) => {
  const semua = await resitSenarai(), tahunSet = [...new Set([tahunIni(), ...semua.map(x => x.tahun)])].sort((a, b) => b - a);
  const tahun = Number(q.tahun) || tahunIni(), senarai = semua.filter(x => x.tahun === tahun);
  const jum = {}; senarai.forEach(x => { jum[x.kategori] = (jum[x.kategori] || 0) + Number(x.amaun || 0); });
  const tuntut = Object.entries(jum).reduce((a, [k, v]) => { const p = katResit(k); return a + (p.had ? Math.min(v, p.had) : p.rebat || p.potongan ? 0 : v); }, 0);
  const adaImej = senarai.some(x => !x.arkib);
  return { title: 'Simpan Resit', body: `
<div class="seg tahun">${tahunSet.map(t => `<a class="${t === tahun ? 'on' : ''}" href="#/resit?tahun=${t}">TT${t}</a>`).join('')}</div>
<div class="card rs-top"><div><span>Resit TT${tahun}</span><b>${senarai.length}</b></div><div><span>Jumlah</span><b>${rm0(senarai.reduce((a, x) => a + Number(x.amaun || 0), 0))}</b></div><div><span>Anggaran pelepasan</span><b>${rm0(tuntut)}</b></div></div>
<a class="btn gold" href="#/resit/baru">＋ Upload Resit</a>
${senarai.length ? `<button class="btn" data-act="pdfResit" data-tahun="${tahun}">📄 Buku Resit TT${tahun} (PDF)</button>` : ''}
${Object.keys(jum).length ? `<div class="card"><h3>Ikut kategori</h3>${Object.entries(jum).sort((a, b) => b[1] - a[1]).map(([k, v]) => { const p = katResit(k); const pc = p.had ? Math.min(100, v / p.had * 100) : 100;
  return `<div class="kt"><div class="row1"><b>${esc(p.t)}</b><span>${rm0(v)}${p.had ? ` / ${rm0(p.had)}` : ''}</span></div>${p.had ? `<i><em style="width:${pc}%" class="${v > p.had ? 'lebih' : ''}"></em></i>${v > p.had ? '<span class="tiny warn">Melebihi had – hanya had boleh dituntut</span>' : `<span class="tiny muted">Baki ruang ${rm0(p.had - v)}</span>`}` : `<span class="tiny muted">${p.rebat ? 'Rebat cukai' : p.potongan ? 'Potongan (had 10% pendapatan)' : ''}</span>`}</div>`; }).join('')}</div>` : ''}
<div class="card"><h3>Senarai resit</h3>${senarai.map(x => `<a class="li rs" href="#/resit/${x.id}">
  <div class="row1"><b>${esc(katResit(x.kategori).t)}</b><b>${rm(x.amaun)}</b></div>
  <div class="s">${esc(x.tarikh)}${x.untuk ? ` · ${esc(x.untuk)}` : ''}${x.catatan ? ` · ${esc(x.catatan)}` : ''}${x.arkib ? ' · <span class="pill">diarkib</span>' : ` · ${x.halaman} muka`}</div></a>`).join('') || '<p class="small muted">Belum ada resit untuk tahun ini.</p>'}</div>
${adaImej && tahun < tahunIni() ? `<div class="card arkib"><h3>Selesai e-Filing TT${tahun}?</h3>
  <p class="small">Muat turun Buku Resit PDF dan simpan baik-baik (LHDN boleh minta sehingga <b>7 tahun</b>). Kemudian kosongkan gambar resit di server untuk menjimatkan ruang. Ringkasan kekal.</p>
  <button class="btn o" data-act="arkibResit" data-tahun="${tahun}">Muat turun & kosongkan TT${tahun}</button></div>` : ''}
<p class="tiny muted center">Resit hanya boleh dilihat oleh anda. Agent tidak boleh membukanya.</p>` };
});
r('/resit/baru', () => ({ title: 'Upload Resit', back: '#/resit', body: `
<form data-f="resit" class="card">
  <label>Fail resit (JPEG, PNG atau PDF)</label>
  <input type="file" name="fail" accept="image/jpeg,image/png,application/pdf" required>
  <div id="pratonton" class="pratonton"></div>
  <label>Kategori</label>
  <select name="kategori" required><option value="">— pilih kategori —</option>${KAT_RESIT.map(p => `<option value="${p.id}">${esc(p.t)}${p.had ? ` (had ${rm0(p.had)})` : ''}</option>`).join('')}</select>
  <div class="katinfo small" id="katinfo"></div>
  <div id="untukBox" hidden><label>Untuk siapa</label><select name="untuk"></select></div>
  <div class="two"><div><label>Tarikh resit</label><input name="tarikh" type="date" required value="${new Date().toISOString().slice(0, 10)}"></div>
    <div><label>Amaun (RM)</label><input name="amaun" type="number" step="0.01" min="0.01" inputmode="decimal" required></div></div>
  <label>Catatan (pilihan)</label><input name="catatan" maxlength="80" placeholder="cth Telefon bimbit, Klinik Gigi">
  <button class="btn">SIMPAN RESIT</button>
  <div id="kemajuan" class="small"></div>
</form>` }));
async function ubahResit(e, f) {
  if (e.target.name === 'kategori') {
    const p = katResit(e.target.value);
    f.querySelector('#katinfo').innerHTML = e.target.value ? `${esc(p.d)}${p.dok ? `<br>📎 ${esc(p.dok)}` : ''}` : '';
    const box = f.querySelector('#untukBox'); box.hidden = !p.untuk;
    box.querySelector('select').innerHTML = (p.untuk || []).map(u => `<option>${esc(u)}</option>`).join('');
  }
  if (e.target.name === 'fail' && e.target.files[0]) {
    const pvw = f.querySelector('#pratonton'); pvw.textContent = 'Memproses…';
    try { const imej = await jpegResit(e.target.files[0]); f._imej = imej; pvw.innerHTML = imej.map(x => `<img src="${x}" alt="">`).join('') + `<span class="tiny muted">${imej.length} muka · ${Math.round(imej.reduce((a, x) => a + x.length, 0) * 0.75 / 1024)} KB</span>`; }
    catch (err) { console.error(err); f._imej = null; pvw.textContent = '⚠️ Fail tidak dapat dibaca.'; }
  }
}
let pdfLib = null, pdfLibMod = null;
const muatSkrip = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
async function pdfjs() {
  if (pdfLib) return pdfLib;
  await muatSkrip('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
  pdfLib = window.pdfjsLib; pdfLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  return pdfLib;
}
async function pdfLibJs() { if (pdfLibMod) return pdfLibMod; await muatSkrip('https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js'); return (pdfLibMod = window.PDFLib); }
async function kanvasJpeg(c, had = 650000) { let q = 0.72, x = c.toDataURL('image/jpeg', q); while (x.length > had && q > 0.2) { q -= 0.1; x = c.toDataURL('image/jpeg', q); } return x; }
async function jpegResit(file, { MAKS = 1400, had = 650000, hal = 10 } = {}) {
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
    const lib = await pdfjs(), d = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise, out = [];
    for (let i = 1; i <= Math.min(d.numPages, hal); i++) {
      const pg = await d.getPage(i), v0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: Math.min(2.5, MAKS / v0.width) });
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
const FORMS = {}, ACTS = {};
FORMS.resit = async (v, f) => {
  if (!f._imej?.length) throw { mesej: 'Sila pilih fail resit (tunggu pratonton keluar).' };
  const amaun = Number(v.amaun);
  if (!(amaun > 0)) throw { mesej: 'Isi amaun resit.' };
  const tahun = Number(String(v.tarikh).slice(0, 4));
  await resitTambah({ kategori: v.kategori, untuk: v.untuk || '', tarikh: v.tarikh, tahun, amaun, catatan: (v.catatan || '').trim() }, f._imej);
  flash = 'Resit disimpan dan dimasukkan ke Buku Resit PDF.'; go(`#/resit?tahun=${tahun}`);
};
r('/resit/:id', async ({ id }) => {
  const x = (await resitSenarai()).find(y => y.id === id);
  if (!x) return { title: 'Resit', back: '#/resit', body: '<div class="card">Resit tidak dijumpai.</div>' };
  const imej = x.arkib ? [] : await resitImej(x), p = katResit(x.kategori);
  return { title: 'Resit', back: `#/resit?tahun=${x.tahun}`, body: `
<div class="card"><h2>${esc(p.t)}</h2><p><b>${rm(x.amaun)}</b> · ${esc(x.tarikh)}${x.untuk ? ` · ${esc(x.untuk)}` : ''}</p>${x.catatan ? `<p class="small">${esc(x.catatan)}</p>` : ''}
  ${x.arkib ? '<p class="small muted">Gambar resit ini telah dikosongkan dari server (diarkib). Rujuk Buku Resit PDF yang anda muat turun.</p>' : ''}</div>
<div class="rsimg">${imej.map(i => `<img src="${i}" alt="Resit">`).join('')}</div>
<form data-f="resitKemas" data-id="${esc(id)}" class="card"><h3>Betulkan</h3>
  <select name="kategori">${KAT_RESIT.map(k => `<option value="${k.id}" ${k.id === x.kategori ? 'selected' : ''}>${esc(k.t)}</option>`).join('')}</select>
  <div class="two"><input name="tarikh" type="date" value="${esc(x.tarikh)}"><input name="amaun" type="number" step="0.01" min="0.01" value="${esc(x.amaun)}"></div>
  <input name="catatan" maxlength="80" value="${esc(x.catatan || '')}" placeholder="Catatan">
  <button class="btn sm">Simpan perubahan</button></form>
<button class="btn r" data-act="padamResit" data-id="${esc(id)}" data-confirm="Padam resit ini?">Padam resit</button>` };
});
FORMS.resitKemas = async (v, f) => {
  const tahun = Number(String(v.tarikh).slice(0, 4));
  await resitKemas(f.dataset.id, { kategori: v.kategori, tarikh: v.tarikh, tahun, amaun: Number(v.amaun) || 0, catatan: (v.catatan || '').trim() });
  flash = 'Resit dikemas kini.'; go(`#/resit?tahun=${tahun}`);
};
ACTS.padamResit = async ({ id }) => { const x = (await resitSenarai()).find(y => y.id === id); if (x) await resitPadam(x); flash = 'Resit dipadam.'; go(`#/resit?tahun=${x?.tahun || ''}`); };
const asc = s => String(s ?? '').replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').normalize('NFKD').replace(/[^\x20-\x7E]/g, '');
async function bukuResit(tahun, kemajuan) {
  const { PDFDocument, StandardFonts, rgb } = await pdfLibJs();
  const senarai = (await resitSenarai()).filter(x => x.tahun === tahun)
    .sort((a, b) => KAT_RESIT.findIndex(k => k.id === a.kategori) - KAT_RESIT.findIndex(k => k.id === b.kategori) || String(a.tarikh).localeCompare(String(b.tarikh)));
  const d = await PDFDocument.create(), F = await d.embedFont(StandardFonts.Helvetica), B = await d.embedFont(StandardFonts.HelveticaBold);
  const W = 595, H = 842, hijau = rgb(0.04, 0.27, 0.19), kelabu = rgb(0.45, 0.48, 0.55);
  const tulis = (pg, t, x, y, o = {}) => pg.drawText(asc(t), { x, y, size: o.size || 10, font: o.b ? B : F, color: o.c || hijau });
  let pg = d.addPage([W, H]);
  pg.drawRectangle({ x: 0, y: H - 110, width: W, height: 110, color: hijau });
  tulis(pg, `Buku Resit Cukai - Tahun Taksiran ${tahun}`, 40, H - 55, { size: 20, b: true, c: rgb(1, 1, 1) });
  tulis(pg, `${C.nama}  |  No. IC: ${fmtIc(C.ic)}`, 40, H - 80, { size: 11, c: rgb(1, 1, 1) });
  tulis(pg, `Dijana: ${tarikh(new Date())}  |  ${senarai.length} resit  |  Bijak Kewangan`, 40, H - 97, { size: 9, c: rgb(0.91, 0.82, 0.55) });
  let y = H - 150;
  tulis(pg, 'Ringkasan ikut kategori', 40, y, { size: 13, b: true }); y -= 22;
  [['Kategori', 40], ['Bil.', 330], ['Jumlah (RM)', 380], ['Had (RM)', 470]].forEach(([t, x]) => tulis(pg, t, x, y, { b: true, size: 9, c: kelabu })); y -= 6;
  pg.drawLine({ start: { x: 40, y }, end: { x: W - 40, y }, thickness: 0.7, color: kelabu }); y -= 16;
  const kump = {}; senarai.forEach(x => { (kump[x.kategori] ||= { n: 0, v: 0 }); kump[x.kategori].n++; kump[x.kategori].v += Number(x.amaun || 0); });
  for (const k of KAT_RESIT.filter(k => kump[k.id])) {
    const j = kump[k.id];
    tulis(pg, k.t, 40, y); tulis(pg, String(j.n), 330, y); tulis(pg, j.v.toFixed(2), 380, y, { b: true });
    tulis(pg, k.had ? k.had.toFixed(0) : k.rebat ? 'rebat' : k.potongan ? '10%' : '-', 470, y); y -= 18;
    if (y < 120) { pg = d.addPage([W, H]); y = H - 60; }
  }
  y -= 10; tulis(pg, 'Simpan dokumen ini sekurang-kurangnya 7 tahun. Had ikut senarai pelepasan LHDN; sahkan semasa e-Filing.', 40, y, { size: 8, c: kelabu });
  const arkib = senarai.filter(x => x.arkib);
  if (arkib.length) { y -= 14; tulis(pg, `${arkib.length} resit telah diarkib (gambar tidak lagi disimpan dalam apps).`, 40, y, { size: 8, c: kelabu }); }
  let i0 = 0;
  for (const x of senarai) {
    i0++; kemajuan?.(i0, senarai.length);
    if (x.arkib) continue;
    const imej = await resitImej(x);
    for (const [i, src] of imej.entries()) {
      const p = d.addPage([W, H]);
      p.drawRectangle({ x: 0, y: H - 64, width: W, height: 64, color: rgb(0.95, 0.96, 0.95) });
      tulis(p, `${katResit(x.kategori).t}  -  RM${Number(x.amaun).toFixed(2)}`, 30, H - 30, { size: 13, b: true });
      tulis(p, `${x.tarikh}${x.untuk ? `  |  ${x.untuk}` : ''}${x.catatan ? `  |  ${x.catatan}` : ''}${imej.length > 1 ? `  |  muka ${i + 1}/${imej.length}` : ''}`, 30, H - 50, { size: 9, c: kelabu });
      const jpg = await d.embedJpg(src);
      const k = Math.min((W - 60) / jpg.width, (H - 110) / jpg.height);
      p.drawImage(jpg, { x: (W - jpg.width * k) / 2, y: (H - 80 - jpg.height * k), width: jpg.width * k, height: jpg.height * k });
      tulis(p, `${C.nama} | TT${tahun}`, 30, 18, { size: 7, c: kelabu });
    }
  }
  return new Blob([await d.save()], { type: 'application/pdf' });
}
function modal(html) {
  pv().querySelector('.modal')?.remove();
  pv().insertAdjacentHTML('beforeend', `<div class="modal" onclick="if(event.target===this)this.remove()"><div class="mbox">${html}
  <button class="btn o" onclick="this.closest('.modal').remove()">Tutup</button></div></div>`);
}
async function muatTurunPdf(blob, nama) {
  const fail = new File([blob], nama, { type: 'application/pdf' }), url = URL.createObjectURL(blob);
  modal(`<div class="mic">📄</div><h3>${esc(nama)}</h3><p class="small muted">${Math.round(blob.size / 1024)} KB</p>
    <a class="btn" href="${url}" download="${esc(nama)}">Muat turun PDF</a>
    ${navigator.canShare?.({ files: [fail] }) ? '<button class="btn gold" id="sharePdf">Simpan ke Drive / Kongsi</button>' : ''}
    <a class="btn o" href="${url}" target="_blank" rel="noopener">Buka</a>`);
  document.getElementById('sharePdf')?.addEventListener('click', () => navigator.share({ files: [fail], title: nama }).catch(() => {}));
}
ACTS.pdfResit = async ({ tahun }, el) => {
  el.disabled = true; const t0 = el.textContent;
  try { await muatTurunPdf(await bukuResit(Number(tahun), (i, nn) => { el.textContent = `Menjana PDF… ${i}/${nn}`; }), `Buku-Resit-TT${tahun}.pdf`); }
  finally { el.disabled = false; el.textContent = t0; }
};
ACTS.arkibResit = async ({ tahun }, el) => {
  el.disabled = true;
  try {
    await muatTurunPdf(await bukuResit(Number(tahun)), `Buku-Resit-TT${tahun}.pdf`);
    pv().querySelector('.mbox')?.insertAdjacentHTML('beforeend', `<hr><p class="small"><b>Langkah 2:</b> selepas PDF selamat disimpan di telefon / Drive anda:</p>
      <button class="btn r" id="kosongkan">Saya sudah simpan PDF – kosongkan TT${tahun}</button>`);
    document.getElementById('kosongkan').addEventListener('click', async ev => {
      if (!confirm(`Gambar resit TT${tahun} akan dipadam dari server. Ringkasan kekal. Teruskan?`)) return;
      ev.target.disabled = true; ev.target.textContent = 'Mengosongkan…';
      await resitArkib((await resitSenarai()).filter(x => x.tahun === Number(tahun)));
      flash = `Resit TT${tahun} diarkib. Simpan PDF anda baik-baik.`; papar();
    });
  } finally { el.disabled = false; }
};

// ================= PERLINDUNGAN SAYA (disalin dari apps Ebook) =================
const LINDUNG = { ganti: 0.7, anak: 50000, akhir: 10000, umurSara: 21, min: 5, maks: 20 };
function kiraLindung(v) {
  const nn = k => Math.max(0, Number(v?.[k]) || 0);
  const anak = Math.floor(nn('anak')), tanggung = v?.status === 'kahwin' || !!v?.ibubapa;
  const tahun = anak > 0 ? Math.min(LINDUNG.maks, Math.max(LINDUNG.min, LINDUNG.umurSara - nn('bongsu'))) : tanggung ? LINDUNG.min : 0;
  const pendapatan = nn('gaji') * 12 * LINDUNG.ganti * tahun, pendidikan = anak * LINDUNG.anak;
  const perlu = pendapatan + nn('hutang') + pendidikan + LINDUNG.akhir, ada = nn('polisi') + nn('simpanan');
  return { anak, tahun, pendapatan, hutang: nn('hutang'), pendidikan, akhir: LINDUNG.akhir, perlu, polisi: nn('polisi'), simpanan: nn('simpanan'), ada, jurang: Math.max(0, perlu - ada) };
}
const MEDAN_L = ['status', 'anak', 'bongsu', 'ibubapa', 'gaji', 'hutang', 'polisi', 'simpanan'];
r('/perlindungan', async () => {
  const p = await muat('lindung') || {};
  const nb = (nm, l, v, x = '') => `<label for="l-${nm}">${l}</label><input id="l-${nm}" name="${nm}" type="number" step="1" min="0" inputmode="numeric" value="${esc(v ?? '')}" ${x}>`;
  return { title: 'Perlindungan Saya', body: `
<div class="card lindung-hero"><span class="pill">🛡️ PERLINDUNGAN SAYA</span><h2>Berapa perlindungan saya perlu?</h2>
  <p class="small">Jika berlaku sesuatu kepada anda, berapa wang keluarga perlukan untuk teruskan hidup, langsaikan hutang dan sekolahkan anak?</p></div>
<form data-lindung class="card" onsubmit="return false">
  <p class="tiny muted">Disimpan dalam akaun anda. <span id="lsimpan" class="ok"></span></p>
  <h2>1 · Keluarga</h2>
  <label for="l-status">Status</label><select id="l-status" name="status"><option value="bujang" ${p.status === 'bujang' ? 'selected' : ''}>Bujang</option><option value="kahwin" ${p.status !== 'bujang' ? 'selected' : ''}>Berkahwin</option></select>
  <div class="two"><div>${nb('anak', 'Bilangan anak', p.anak ?? '')}</div><div>${nb('bongsu', 'Umur anak bongsu', p.bongsu ?? '')}</div></div>
  <label class="cb"><input type="checkbox" name="ibubapa" ${p.ibubapa ? 'checked' : ''}> Saya menanggung ibu bapa</label>
  <h2>2 · Pendapatan & hutang</h2>
  ${nb('gaji', 'Gaji + elaun sebulan (RM)', p.gaji ?? '', 'required')}
  ${nb('hutang', 'Jumlah baki semua hutang (RM)', p.hutang ?? '')}
  <p class="tiny muted">Termasuk rumah, kereta, peribadi & kad kredit.</p>
  <h2>3 · Perlindungan sedia ada</h2>
  ${nb('polisi', 'Nilai perlindungan hayat / takaful sedia ada (RM)', p.polisi ?? '')}
  ${nb('simpanan', 'Simpanan yang boleh digunakan keluarga (RM)', p.simpanan ?? '')}
</form>
<div class="card lhasil" id="lhasil"></div>
<p class="tiny muted center">Anggaran panduan sahaja, bukan nasihat kewangan. Andaian: 70% pendapatan diganti sehingga anak bongsu berumur 21 tahun (min 5, maks 20 tahun; 5 tahun jika ada tanggungan tanpa anak), RM50,000 setiap anak untuk pendidikan, RM10,000 kos akhir hayat.</p>`,
  after: () => lukisLindung(C.root.querySelector('form[data-lindung]')) };
});
function lukisLindung(f) {
  const v = Object.fromEntries(new FormData(f)), k = kiraLindung(v), el = document.getElementById('lhasil');
  if (!el) return k;
  const wa = `https://wa.me/${waNo()}?text=${encodeURIComponent(`Salam, saya ${C.nama}. Jurang perlindungan keluarga saya dianggarkan ${rm0(k.jurang)}. Saya nak tahu cara tutup jurang ini bersama FWD Takaful.`)}`;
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
  ${k.jurang ? `<a class="btn gold" id="lfwd" href="${esc(wa)}" target="_blank" rel="noopener">🛡️ Tutup jurang ini bersama FWD Takaful</a>` : '<p class="small ok">Tahniah! Semak semula setiap tahun atau bila keluarga bertambah.</p>'}`;
  return k;
}
function simpanLindung(f) {
  const fd = new FormData(f), v = {};
  MEDAN_L.forEach(k => { v[k] = k === 'ibubapa' ? fd.has(k) : k === 'status' ? fd.get(k) : (fd.get(k) === '' ? '' : Number(fd.get(k)) || 0); });
  v.jurang = kiraLindung(v).jurang;
  simpanLewat('lindung', v, 'lsimpan');
}

// ================= KIRA DSR (baru) =================
const num = v => { const x = Number(v); return isFinite(x) ? x : 0; };
const nIn = (nm, l, v, x = '') => `<label>${l}</label><input name="${nm}" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(v ?? '')}" ${x}>`;
const pilihan = (arr, sel) => arr.map(o => `<option value="${o.id}" ${o.id === sel ? 'selected' : ''}>${esc(o.t)}</option>`).join('');
function barisDsr(b = {}) {
  const kad = b.jenis === 'kad';
  return `<div class="krow">
    <div class="row1"><select name="jenis" aria-label="Jenis komitmen">${pilihan(K.JENIS_KOMITMEN, b.jenis || 'peribadi')}</select><button type="button" class="x" data-act="buangBaris" aria-label="Buang">✕</button></div>
    <div class="two"><div><input name="nama" placeholder="Nama (cth Maybank, Koperasi)" value="${esc(b.nama || '')}"></div>
      <div>${kad ? `<input name="baki" type="number" step="0.01" min="0" inputmode="decimal" placeholder="Baki kad (RM)" value="${esc(b.baki ?? '')}">`
        : `<input name="ansuran" type="number" step="0.01" min="0" inputmode="decimal" placeholder="Ansuran sebulan (RM)" value="${esc(b.ansuran ?? '')}">`}</div></div>
    ${kad ? `<p class="tiny muted">Bank kira 5% daripada baki (min RM50): <b class="kadAns">${rm(K.ansuranKad(b.baki))}</b> sebulan.</p>` : ''}
  </div>`;
}
function bacaDsr(f) {
  const g = nm => f.querySelector(`[name=${nm}]`);
  const komitmen = [...f.querySelectorAll('.krow')].map(r0 => {
    const q = nm => r0.querySelector(`[name=${nm}]`);
    return { jenis: q('jenis').value, nama: q('nama').value.trim(), ansuran: q('ansuran')?.value ?? '', baki: q('baki')?.value ?? '' };
  });
  return { gaji: g('gaji').value, elaun: g('elaun').value, kwsp: g('kwsp').value, kwspMajikan: g('kwspMajikan').value, perkeso: g('perkeso').value, eis: g('eis').value,
    pcb: g('pcb').value, lain: g('lain').value, lainMasuk: g('lainMasuk').checked,
    komitmen, baru: { amaun: g('b_amaun').value, kadar: g('b_kadar').value, tahun: g('b_tahun').value, jenis: g('b_jenis').value } };
}
function lukisBarisDsr(f, ubah) {
  const box = f.querySelector('#krows');
  if (ubah) { const d = bacaDsr(f); box.innerHTML = d.komitmen.map(barisDsr).join(''); }
}
r('/dsr', async () => {
  const p = await muat('dsr') || {};
  const kom = p.komitmen?.length ? p.komitmen : [{ jenis: 'peribadi' }];
  const b = p.baru || {};
  return { title: 'Kira DSR', body: `
<div class="card dsr-hero"><span class="pill">📊 KIRA DSR</span><h2>Berapa DSR saya?</h2>
  <p class="small"><b>DSR (Debt Service Ratio)</b> ialah peratus gaji bersih anda yang digunakan untuk membayar hutang setiap bulan. Bank guna nombor ini untuk menentukan sama ada pinjaman baru boleh diluluskan.</p>
  <div class="dsr-zon">${K.ZON_DSR.map((z, i) => `<span style="background:${z.c}">${i ? K.ZON_DSR[i - 1].had : 0}${z.had === Infinity ? '%+' : '–' + z.had + '%'}<small>${z.t}</small></span>`).join('')}</div></div>
<div class="card dsr-hasil" id="dsrhasil"></div>
<form data-dsr class="card" onsubmit="return false">
  <p class="tiny muted">Disimpan dalam akaun anda. <span id="dsimpan" class="ok"></span></p>
  <h2>1 · Pendapatan sebulan</h2>
  <div class="two"><div>${nIn('gaji', 'Gaji pokok (RM)', p.gaji)}</div><div>${nIn('elaun', 'Elaun tetap (RM)', p.elaun)}</div></div>
  <div class="amaran-m">⚠️ <b>OT dan elaun yang tidak tetap tidak dikira.</b> Jumlahnya tidak konsisten setiap bulan, jadi bank tidak mengambil kira dalam DSR. Masukkan elaun tetap sahaja.</div>
  <h2>Potongan gaji <span class="tiny muted">(ikut slip gaji)</span></h2>
  <div class="two"><div>${nIn('kwsp', 'KWSP – bahagian anda (RM)', p.kwsp)}</div><div>${nIn('kwspMajikan', 'KWSP – bahagian majikan (RM)', p.kwspMajikan)}</div></div>
  <p class="tiny muted">Bahagian majikan untuk rujukan sahaja – tidak dipotong dari gaji anda.</p>
  <div class="two"><div>${nIn('perkeso', 'PERKESO (RM)', p.perkeso)}</div><div>${nIn('eis', 'SIP / EIS (RM)', p.eis)}</div></div>
  ${nIn('pcb', 'PCB / cukai bulanan (RM)', p.pcb)}
  <h2>Pendapatan lain</h2>
  ${nIn('lain', 'Pendapatan lain tetap (sewa, sampingan) (RM)', p.lain)}
  <label class="cb tiny"><input type="checkbox" name="lainMasuk" ${p.lainMasuk ? 'checked' : ''}> Kira pendapatan lain dalam DSR (perlu bukti, cth penyata bank)</label>
  <h2>2 · Komitmen hutang bulanan</h2>
  <div id="krows">${kom.map(barisDsr).join('')}</div>
  <button type="button" class="btn o sm" data-act="tambahDsr">＋ Tambah komitmen</button>
  <h2>3 · Pinjaman baru yang dirancang <span class="tiny muted">(pilihan)</span></h2>
  <div class="two"><div>${nIn('b_amaun', 'Amaun pinjaman (RM)', b.amaun)}</div><div>${nIn('b_tahun', 'Tempoh (tahun)', b.tahun)}</div></div>
  <div class="two"><div>${nIn('b_kadar', 'Kadar setahun (%)', b.kadar)}</div><div><label>Jenis kadar</label><select name="b_jenis">
    <option value="flat" ${b.jenis !== 'berkurang' ? 'selected' : ''}>Flat (peribadi / kereta)</option><option value="berkurang" ${b.jenis === 'berkurang' ? 'selected' : ''}>Baki berkurang (rumah)</option></select></div></div>
</form>
<button class="btn gold" data-act="keHutang">❄️ Rancang langsai hutang ini ›</button>
<p class="tiny muted center">Anggaran panduan sahaja. Setiap bank ada polisi DSR sendiri (ada yang guna gaji bersih, ada yang guna gaji kasar; had biasa 60%–70%).</p>`,
  after: () => lukisDsr(C.root.querySelector('form[data-dsr]')) };
});
ACTS.tambahDsr = () => { const f = C.root.querySelector('form[data-dsr]'); f.querySelector('#krows').insertAdjacentHTML('beforeend', barisDsr({ jenis: 'peribadi' })); };
ACTS.buangBaris = (_, el) => {
  const f = el.closest('form'); el.closest('.krow,.hrow').remove();
  if (f.matches('[data-dsr]')) { lukisDsr(f); simpanLewat('dsr', bacaDsr(f), 'dsimpan'); } else { lukisHutang(f); simpanLewat('hutang', bacaHutang(f), 'hsimpan'); }
};
function meterDsr(p, zon) {
  const w = Math.min(100, p);
  return `<div class="dsr-meter"><i><em style="width:${w}%;background:${zon.c}"></em>${[40, 60, 70].map(x => `<s style="left:${x}%"></s>`).join('')}</i>
    <div class="dsr-skala"><span style="left:40%">40</span><span style="left:60%">60</span><span style="left:70%">70</span></div></div>`;
}
function lukisDsr(f) {
  const el = document.getElementById('dsrhasil'); if (!el) return;
  f.querySelectorAll('.krow').forEach(r0 => { const b = r0.querySelector('[name=baki]'), t = r0.querySelector('.kadAns'); if (b && t) t.textContent = rm(K.ansuranKad(b.value)); });
  const v = bacaDsr(f), k = K.kiraDsr(v);
  if (!k.kasar) { el.innerHTML = '<p class="muted center">Isi gaji untuk melihat DSR anda.</p>'; return; }
  const zon = k.zon, ada = Number(v.baru.amaun) > 0;
  const a = k.andaian, jenisT = a.jenis === 'flat' ? 'flat' : 'baki berkurang';
  el.innerHTML = `
  <div class="dsr-top" style="--z:${zon.c}"><span>DSR semasa anda</span><b>${pct(k.dsr)}</b><span class="zt">${zon.t}</span>${meterDsr(k.dsr, zon)}</div>
  ${ada ? `<div class="dsr-baru" style="--z:${k.zonBaru.c}"><span>Selepas pinjaman baru (ansuran ${rm(k.baru)} sebulan)</span><b>${pct(k.dsrBaru)} · ${k.zonBaru.t}</b>${meterDsr(k.dsrBaru, k.zonBaru)}</div>` : ''}
  <table class="tb">
    <tr><td>Gaji kasar</td><td>${rm(k.kasar)}</td></tr>
    ${k.wajib.kwsp ? `<tr class="mu"><td>− KWSP (bahagian anda)</td><td>${rm(k.wajib.kwsp)}</td></tr>` : ''}
    ${k.wajib.perkeso ? `<tr class="mu"><td>− PERKESO</td><td>${rm(k.wajib.perkeso)}</td></tr>` : ''}${k.wajib.eis ? `<tr class="mu"><td>− SIP / EIS</td><td>${rm(k.wajib.eis)}</td></tr>` : ''}
    ${k.pcb ? `<tr class="mu"><td>− PCB</td><td>${rm(k.pcb)}</td></tr>` : ''}
    ${k.kwspMajikan ? `<tr class="mu"><td>KWSP majikan (rujukan, tidak ditolak)</td><td>${rm(k.kwspMajikan)}</td></tr>` : ''}
    ${k.lain ? `<tr class="mu"><td>+ Pendapatan lain</td><td>${rm(k.lain)}</td></tr>` : ''}
    <tr class="tot"><td>Gaji bersih</td><td>${rm(k.bersih)}</td></tr>
    ${k.rows.filter(x => x.bulanan).map(x => `<tr class="mu"><td>${esc(x.nama || K.JENIS_KOMITMEN.find(j => j.id === x.jenis)?.t)}</td><td>${rm(x.bulanan)}</td></tr>`).join('')}
    <tr class="tot"><td>Jumlah komitmen sebulan</td><td>${rm(k.komitmen)}</td></tr>
    <tr><td>DSR ikut gaji bersih</td><td><b>${pct(k.dsr)}</b></td></tr><tr class="mu"><td>DSR ikut gaji kasar (sesetengah bank)</td><td>${pct(k.dsrKasar)}</td></tr>
  </table>
  <div class="ruang2"><div><span>Boleh tambah ansuran (had 60%)</span><b>${rm(k.ruang60)}</b><small>≈ pinjaman ${rm0(k.maks60)}</small></div>
    <div><span>Boleh tambah ansuran (had 70%)</span><b>${rm(k.ruang70)}</b><small>≈ pinjaman ${rm0(k.maks70)}</small></div></div>
  <p class="tiny muted">Anggaran pinjaman maksimum guna kadar ${a.kadar}% ${jenisT}, ${a.tahun} tahun${ada ? ' (ikut pinjaman baru anda)' : ' – isi bahagian 3 untuk tukar andaian'}.</p>
  <div class="tip">${k.dsr >= 70 ? '🔴 DSR sangat tinggi. Utamakan langsai hutang kecil / faedah tinggi sebelum memohon pinjaman baru.' : k.dsr >= 60 ? '🟠 Kebanyakan bank berhenti meluluskan pada 60%–70%. Kurangkan komitmen dahulu.' : k.dsr >= 40 ? '🟡 Masih boleh, tetapi berhati-hati menambah hutang. Elak kad kredit & PayLater baru.' : '🟢 DSR sihat. Kekalkan bawah 40% untuk ruang kewangan kecemasan.'}</div>`;
}
ACTS.keHutang = async () => {
  const f = C.root.querySelector('form[data-dsr]'), d = bacaDsr(f);
  const lama = await muat('hutang') || {}, senarai = lama.hutang || [];
  for (const x of d.komitmen) {
    const nama = x.nama || K.JENIS_KOMITMEN.find(j => j.id === x.jenis)?.t;
    const min = K.ansuranKomitmen(x);
    if (!min || senarai.some(h => h.nama === nama)) continue;
    senarai.push({ nama, baki: x.jenis === 'kad' ? x.baki : '', kadar: x.jenis === 'kad' ? 18 : '', jenisKadar: ['peribadi', 'kereta'].includes(x.jenis) ? 'flat' : 'berkurang', tempoh: '', minimum: Math.round(min * 100) / 100 });
  }
  await setDoc(dRef('hutang'), { ...lama, hutang: senarai, updatedAt: serverTimestamp() });
  flash = 'Komitmen dari DSR dimasukkan. Lengkapkan baki & kadar setiap hutang.'; go('#/hutang');
};

// ================= RANCANG BEBAS HUTANG – SNOWBALL & AVALANCHE (baru) =================
let pilihKaedah = 'avalanche';
function barisHutang(h = {}) {
  const flat = h.jenisKadar === 'flat';
  return `<div class="hrow">
    <div class="row1"><input name="nama" placeholder="Nama hutang (cth Kad Maybank)" value="${esc(h.nama || '')}"><button type="button" class="x" data-act="buangBaris" aria-label="Buang">✕</button></div>
    <div class="two"><div><label>Baki semasa (RM)</label><input name="baki" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(h.baki ?? '')}"></div>
      <div><label>Bayaran minimum sebulan (RM)</label><input name="minimum" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(h.minimum ?? '')}"></div></div>
    <div class="two"><div><label>Kadar setahun (%)</label><input name="kadar" type="number" step="0.01" min="0" inputmode="decimal" value="${esc(h.kadar ?? '')}"></div>
      <div><label>Jenis kadar</label><select name="jenisKadar"><option value="berkurang" ${!flat ? 'selected' : ''}>Baki berkurang (kad, rumah)</option><option value="flat" ${flat ? 'selected' : ''}>Flat (peribadi, kereta)</option></select></div></div>
    ${flat ? `<label>Tempoh asal pinjaman (tahun) – untuk tukar kadar flat kepada kadar efektif</label><input name="tempoh" type="number" step="1" min="1" inputmode="numeric" value="${esc(h.tempoh ?? '')}">
      <p class="tiny muted kef"></p>` : ''}
  </div>`;
}
function bacaHutang(f) {
  const g = nm => f.querySelector(`[name=${nm}]`);
  const hutang = [...f.querySelectorAll('.hrow')].map(r0 => {
    const q = nm => r0.querySelector(`[name=${nm}]`);
    return { nama: q('nama').value.trim(), baki: q('baki').value, minimum: q('minimum').value, kadar: q('kadar').value, jenisKadar: q('jenisKadar').value, tempoh: q('tempoh')?.value ?? '' };
  });
  return { hutang, lebih: g('lebih').value, sekali: g('sekali').value, bulanSekali: g('bulanSekali').value, kaedah: pilihKaedah };
}
function lukisBarisHutang(f, ubah) { if (ubah) { const d = bacaHutang(f); f.querySelector('#hrows').innerHTML = d.hutang.map(barisHutang).join(''); } }
r('/hutang', async () => {
  const eb = await muat('ebook') || {};
  if (!sudahBaca(eb)) return { title: 'Rancang Bebas Hutang', body: `
<div class="card kunci-h"><div class="gembok">🔒</div><h2>Baca 2 ebook dahulu</h2>
  <p class="small">Sebelum merancang, faham dahulu dua kaedah langsai hutang. Setiap ebook ± 5 minit.</p>
  ${Object.values(EBOOK_HUTANG).map(e => `<a class="eb-pil ${eb[e.id] ? 'siap' : ''}" href="#/ebook/${e.id}" style="--c:${e.warna}"><span>${e.ikon}</span><b>${esc(e.tajuk)}<small>${esc(e.sub)}</small></b><em>${eb[e.id] ? '✅' : 'Baca ›'}</em></a>`).join('')}
</div>` };
  const p = await muat('hutang') || {};
  pilihKaedah = p.kaedah === 'snowball' ? 'snowball' : 'avalanche';
  const hs = p.hutang?.length ? p.hutang : [{}, {}];
  return { title: 'Rancang Bebas Hutang', body: `
<div class="card hutang-hero"><span class="pill">❄️ SNOWBALL & ⛰️ AVALANCHE</span><h2>Bila saya bebas hutang?</h2>
  <p class="small">Bayar <b>minimum</b> untuk semua hutang, kemudian serang satu hutang dengan duit lebih. Bila hutang itu selesai, bayarannya <b>bergolek</b> ke hutang seterusnya.</p>
  <div class="two kaedah2"><div><b>❄️ Snowball</b><span>Baki paling kecil dahulu. Cepat nampak hasil, lebih semangat.</span></div>
    <div><b>⛰️ Avalanche</b><span>Kadar faedah paling tinggi dahulu. Jumlah faedah paling rendah.</span></div></div></div>
<div class="card vcard"><h3>🎬 Tonton dahulu: cara guna kalkulator</h3>${videoHtml()}</div>
<form data-hutang class="card" onsubmit="return false">
  <p class="tiny muted">Disimpan dalam akaun anda. <span id="hsimpan" class="ok"></span></p>
  <h2>1 · Senarai hutang</h2>
  <div id="hrows">${hs.map(barisHutang).join('')}</div>
  <button type="button" class="btn o sm" data-act="tambahHutang">＋ Tambah hutang</button>
  <h2>2 · Duit untuk serang hutang</h2>
  ${nIn('lebih', 'Duit lebih setiap bulan, selain bayaran minimum (RM)', p.lebih)}
  <div class="two"><div>${nIn('sekali', 'Duit sekali gus – bonus / duit raya (RM)', p.sekali)}</div><div><label>Masuk pada bulan ke-</label><input name="bulanSekali" type="number" min="1" step="1" inputmode="numeric" value="${esc(p.bulanSekali || 1)}"></div></div>
</form>
<div id="huthasil"></div>
<p class="tiny muted center">Anggaran panduan sahaja. Faedah dikira bulanan atas baki. Pinjaman kadar flat ditukar kepada kadar efektif anggaran; jumlah sebenar untuk langsai awal ikut penyata bank (rebat / ibra').</p>`,
  after: () => { pasangVideo(C.root); lukisHutang(C.root.querySelector('form[data-hutang]')); } };
});
ACTS.tambahHutang = () => C.root.querySelector('#hrows').insertAdjacentHTML('beforeend', barisHutang({}));
ACTS.kaedah = ({ k }) => { pilihKaedah = k; const f = C.root.querySelector('form[data-hutang]'); lukisHutang(f); simpanLewat('hutang', bacaHutang(f), 'hsimpan'); };
const WARNA_K = { minimum: '#9aa3ad', snowball: '#2563eb', avalanche: '#b8862b' };
function grafHutang(R) {
  const siri = ['minimum', 'snowball', 'avalanche'].map(k => ({ k, d: R[k].baki }));
  const maxN = Math.max(...siri.map(s => s.d.length - 1), 1), maxV = Math.max(...siri.map(s => s.d[0] || 0), 1);
  const W = 340, H = 190, L = 44, Rr = 10, T = 10, B = 24, pw = W - L - Rr, ph = H - T - B;
  const X = i => L + i / maxN * pw, Y = v => T + (1 - v / maxV) * ph;
  const grid = [0, 0.5, 1].map(f0 => `<line x1="${L}" x2="${W - Rr}" y1="${Y(maxV * f0)}" y2="${Y(maxV * f0)}" stroke="#e2ddd2"/><text x="${L - 5}" y="${Y(maxV * f0) + 4}" text-anchor="end" font-size="9" fill="#6b7385">${maxV * f0 >= 1000 ? Math.round(maxV * f0 / 1000) + 'k' : Math.round(maxV * f0)}</text>`).join('');
  const xl = [0, Math.round(maxN / 2), maxN].map((i, j) => `<text x="${X(i)}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][j]}" font-size="9" fill="#6b7385">${K.labelBulan(i)}</text>`).join('');
  const lines = siri.map(s => `<path d="${s.d.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('')}" fill="none" stroke="${WARNA_K[s.k]}" stroke-width="${s.k === 'minimum' ? 1.8 : 2.6}" ${s.k === 'minimum' ? 'stroke-dasharray="4 3"' : ''} stroke-linejoin="round"/>`).join('');
  return `<div class="legend2"><span><i style="background:${WARNA_K.minimum}"></i>Minimum sahaja</span><span><i style="background:${WARNA_K.snowball}"></i>Snowball</span><span><i style="background:${WARNA_K.avalanche}"></i>Avalanche</span></div>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graf baki hutang">${grid}${xl}${lines}</svg>`;
}
function lukisHutang(f) {
  const el = document.getElementById('huthasil'); if (!el) return;
  f.querySelectorAll('.hrow').forEach(r0 => { const t = r0.querySelector('.kef'); if (t) { const k = r0.querySelector('[name=kadar]').value, tm = r0.querySelector('[name=tempoh]').value; t.textContent = k && tm ? `≈ kadar efektif ${K.kadarEfektif(k, tm).toFixed(2)}% setahun` : ''; } });
  const v = bacaHutang(f), sah = v.hutang.filter(h => Number(h.baki) > 0);
  if (!sah.length) { el.innerHTML = '<div class="card"><p class="muted center">Isi baki, kadar & bayaran minimum sekurang-kurangnya satu hutang.</p></div>'; return; }
  const kurang = sah.filter(h => !(Number(h.minimum) > 0));
  if (kurang.length) { el.innerHTML = `<div class="card"><p class="warn center">Isi bayaran minimum untuk: ${kurang.map(h => esc(h.nama || 'hutang')).join(', ')}.</p></div>`; return; }
  const R = K.bandingHutang(sah, v), S = R.snowball, A = R.avalanche, M = R.minimum;
  const tkh = x => x.bulan == null ? '—' : K.labelBulan(x.bulan);
  const kolum = (x, k) => `<td class="${k === pilihKaedah ? 'on' : ''}">`;
  const jimat = x => M.bulan == null || x.bulan == null ? '' : `${rm0(M.faedah - x.faedah)}<small>${M.bulan - x.bulan} bulan lebih awal</small>`;
  let cadang = '';
  if (S.bulan != null && A.bulan != null) {
    const beza = S.faedah - A.faedah, awalS = S.susunan[0]?.bulan, awalA = A.susunan[0]?.bulan;
    cadang = beza > 1 ? `⛰️ <b>Avalanche</b> jimat <b>${rm0(beza)}</b> faedah berbanding Snowball.${awalS < awalA ? ` ❄️ Snowball pula langsaikan hutang pertama <b>${awalA - awalS} bulan lebih awal</b>, sesuai jika anda perlukan semangat.` : ''}`
      : `Kedua-dua kaedah hampir sama untuk hutang anda. Pilih ❄️ <b>Snowball</b> untuk kemenangan awal.`;
  }
  const X = R[pilihKaedah];
  el.innerHTML = `
  ${R.amaran.length ? `<div class="card amaran">⚠️ Bayaran minimum <b>${R.amaran.map(esc).join(', ')}</b> tidak cukup menampung faedah bulanan – hutang ini tidak akan habis dengan minimum sahaja.</div>` : ''}
  <div class="card hut-top"><span>Bebas hutang dengan ${pilihKaedah === 'snowball' ? '❄️ Snowball' : '⛰️ Avalanche'}</span><b>${tkh(X)}</b><span>${X.bulan == null ? 'Bayaran tidak mencukupi – tambah duit lebih' : `${K.tempohTeks(X.bulan)} lagi · faedah ${rm0(X.faedah)}`}</span></div>
  <div class="card"><h3>Perbandingan</h3><div class="scroll"><table class="tb banding">
    <tr class="hd"><td></td><td>Minimum</td><td class="${pilihKaedah === 'snowball' ? 'on' : ''}">❄️ Snowball</td><td class="${pilihKaedah === 'avalanche' ? 'on' : ''}">⛰️ Avalanche</td></tr>
    <tr><td>Bebas hutang</td><td>${tkh(M)}</td>${kolum(S, 'snowball')}${tkh(S)}</td>${kolum(A, 'avalanche')}${tkh(A)}</td></tr>
    <tr><td>Tempoh</td><td>${K.tempohTeks(M.bulan)}</td>${kolum(S, 'snowball')}${K.tempohTeks(S.bulan)}</td>${kolum(A, 'avalanche')}${K.tempohTeks(A.bulan)}</td></tr>
    <tr><td>Jumlah faedah</td><td>${rm0(M.faedah)}</td>${kolum(S, 'snowball')}${rm0(S.faedah)}</td>${kolum(A, 'avalanche')}${rm0(A.faedah)}</td></tr>
    <tr><td>Jumlah dibayar</td><td>${rm0(M.bayar)}</td>${kolum(S, 'snowball')}${rm0(S.bayar)}</td>${kolum(A, 'avalanche')}${rm0(A.bayar)}</td></tr>
    <tr class="tot"><td>Jimat vs minimum</td><td>–</td>${kolum(S, 'snowball')}${jimat(S)}</td>${kolum(A, 'avalanche')}${jimat(A)}</td></tr>
  </table></div>${cadang ? `<div class="tip">${cadang}</div>` : ''}</div>
  <div class="seg kaedah"><button type="button" class="${pilihKaedah === 'snowball' ? 'on' : ''}" data-act="kaedah" data-k="snowball">❄️ Snowball</button><button type="button" class="${pilihKaedah === 'avalanche' ? 'on' : ''}" data-act="kaedah" data-k="avalanche">⛰️ Avalanche</button></div>
  <div class="card"><h3>Susunan langsai (${pilihKaedah === 'snowball' ? 'Snowball' : 'Avalanche'})</h3>
    <ol class="susun">${X.susunan.map((s, i) => `<li><span class="no">${i + 1}</span><span class="nm"><b>${esc(s.nama)}</b><small>faedah ${rm0(s.faedah)}</small></span><span class="bl">${K.labelBulan(s.bulan)}<small>bulan ke-${s.bulan}</small></span></li>`).join('') || '<li class="muted">Tiada hutang selesai dalam 50 tahun.</li>'}</ol></div>
  <div class="card"><h3>Baki hutang dari bulan ke bulan</h3>${grafHutang(R)}</div>
  <details class="card jadual"><summary>📅 Jadual bayaran bulanan (${pilihKaedah === 'snowball' ? 'Snowball' : 'Avalanche'})</summary>
    <div class="scroll"><table class="tb jd"><tr class="hd"><td>Bulan</td>${X.hutang.map(h => `<td>${esc(h.nama)}</td>`).join('')}<td>Baki</td></tr>
    ${X.jadual.slice(0, 120).map(b => `<tr><td>${K.labelBulan(b.bulan)}</td>${X.hutang.map(h => `<td>${b.bayar[h.i] ? rm0(b.bayar[h.i]) : '–'}</td>`).join('')}<td>${rm0(Object.values(b.baki).reduce((a, x) => a + x, 0))}</td></tr>`).join('')}
    </table></div>${X.jadual.length > 120 ? '<p class="tiny muted">10 tahun pertama ditunjukkan.</p>' : ''}</details>`;
}


// ================= EBOOK SNOWBALL / AVALANCHE (pembaca muka demi muka) =================
r('/ebook/:id', async ({ id }, q) => {
  const e = EBOOK[id]; if (!e) return go('#/premium');
  const n = e.muka.length, m = Math.min(n, Math.max(1, Number(q.m) || 1)), mk = e.muka[m - 1];
  const eb = m === n ? await muat('ebook') || {} : {};
  const kunciKuiz = mk.kuiz && !e.kuizPilihan && !eb[id];
  return { title: e.tajuk, back: e.balik || '#/premium', cls: 'ebk', after: () => e.pasang?.(C.root, { wa: waNo(), nama: C.nama }), body: `
<div class="eb" style="--eb:${e.warna};--eb2:${e.warna2}">
  <div class="eb-atas"><span>${e.ikon} ${esc(e.tajuk)}</span><span>${m} / ${n}</span></div>
  <div class="eb-prog"><i style="width:${m / n * 100}%"></i></div>
  ${m === 1 ? `<div class="eb-kulit"><span class="ik">${e.ikon}</span><small>${e.label || `EBOOK ${id === 'snowball' ? '1' : '2'} · BIJAK KEWANGAN`}</small><h1>${esc(e.tajuk)}</h1><p>${esc(e.sub)}</p></div>` : ''}
  <article class="eb-muka"><div class="eb-no">${String(m).padStart(2, '0')}</div><h2>${esc(mk.t)}</h2>${mk.h}</article>
  ${mk.kuiz ? `<form class="eb-kz" data-kuiz="${id}" onsubmit="return false"><h3>🧠 KUIZ · ${mk.kuiz.length} SOALAN</h3><p class="small muted" style="margin:0">Pilih satu jawapan untuk setiap soalan.${e.kuizPilihan ? ' Kuiz ini pilihan, untuk uji kefahaman anda.' : ''}</p>
    ${mk.kuiz.map((q0, k) => `<div class="sl"><b>${k + 1}. ${esc(q0.s)}</b>${q0.p.map((x, pi) => `<label><input type="radio" name="s${k}" value="${pi}"> ${esc(x)}</label>`).join('')}</div>`).join('')}
    <button type="button" class="btn" data-act="hantarKuiz" data-id="${id}">Hantar jawapan</button><div class="kz-out"></div></form>` : ''}
  <div class="eb-nav">
    ${m > 1 ? `<a class="btn o" href="#/ebook/${id}?m=${m - 1}">← Sebelum</a>` : '<span></span>'}
    ${m < n ? `<a class="btn" href="#/ebook/${id}?m=${m + 1}">Seterusnya →</a>`
      : `<button class="btn gold" id="btnHabis" data-act="habisBaca" data-id="${id}" ${kunciKuiz ? 'disabled' : ''}>${eb[id] ? '✅ Sudah dibaca – kembali' : kunciKuiz ? '🔒 Lulus kuiz dahulu' : 'Saya dah habis baca ✓'}</button>`}
  </div>
</div>` };
});
ACTS.habisBaca = async ({ id }) => {
  const lama = await muat('ebook') || {}, eb = { ...lama, [id]: true };
  delete eb.updatedAt;
  await setDoc(dRef('ebook'), { ...eb, updatedAt: serverTimestamp() });
  if (EBOOK[id]?.balik) { if (lama[id]) return go(EBOOK[id].balik); flash = `✅ Tahniah! Anda dah habis baca ${EBOOK[id].tajuk}.`; return papar(); }
  if (sudahBaca(eb)) { flash = '🔓 Tahniah! Rancang Bebas Hutang kini terbuka.'; go('#/hutang'); }
  else { const lain = id === 'snowball' ? 'avalanche' : 'snowball'; flash = `✅ Selesai. Satu lagi: ${EBOOK_HUTANG[lain].tajuk}.`; go('#/premium'); }
};
ACTS.hantarKuiz = ({ id }, el) => {
  const e = EBOOK[id], f = el.closest('form'), soal = e.muka.at(-1).kuiz, out = f.querySelector('.kz-out');
  const jwp = soal.map((_, k) => f.querySelector(`input[name=s${k}]:checked`)?.value);
  const kosong = jwp.findIndex(x => x == null);
  if (kosong >= 0) { out.innerHTML = `<div class="kz-hasil gagal">Sila jawab soalan ${kosong + 1} dahulu.</div>`; return; }
  let betul = 0;
  soal.forEach((q0, k) => {
    f.querySelectorAll(`input[name=s${k}]`).forEach(r => r.closest('label').classList.remove('betul', 'salah'));
    const pilih = f.querySelector(`input[name=s${k}]:checked`);
    if (Number(pilih.value) === q0.j) { betul++; pilih.closest('label').classList.add('betul'); } else pilih.closest('label').classList.add('salah');
  });
  const N = soal.length, btn = document.getElementById('btnHabis');
  if (betul === N) {
    out.innerHTML = `<div class="kz-hasil lulus"><b>${betul}/${N} 🎉</b>Tahniah! Anda dah faham ${e.faham || `kaedah ${id === 'snowball' ? 'Snowball' : 'Avalanche'}`}.</div>`;
    if (btn) { btn.disabled = false; btn.textContent = 'Saya dah habis baca ✓'; btn.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  } else {
    out.innerHTML = `<div class="kz-hasil gagal"><b>${betul}/${N}</b>Hampir! Jawapan bertanda ✗ belum tepat. Baca semula muka berkaitan, tukar jawapan dan hantar sekali lagi.</div>`;
  }
};

// ================= RUANG BELAJAR FCPO =================
const FCPO_EBOOK = [
  { id: 'pemula', t: 'FCPO Untuk Pemula', s: '18 bab · asas, modal, kos & buka akaun' },
  { id: 'advance', t: 'FCPO Advance', s: 'Indikator, backtest & psikologi' },
  { id: 'claude', t: 'FCPO x Claude', s: 'Trading FCPO dengan AI' },
];
const FCPO_VIDEO = [
  { v: 'oz62121uUgQ', t: 'Asas Candlestick', d: 'Belajar baca setiap batang candle – siapa yang menang, pembeli atau penjual.', c: ['Struktur candle: open, high, low, close', 'Candle bullish lawan bearish', 'Corak candle reversal yang biasa'] },
  { v: 'OXjr9gPZwbA', t: 'Support & Resistance', d: 'Kenal paras harga di mana pasaran selalu berhenti, melantun atau pecah.', c: ['Cara lukis paras support & resistance', 'Breakout lawan false breakout', 'Guna paras untuk entry & stop loss'] },
  { v: 'N_0gyHq68nw', t: 'Oscillator & Divergence', d: 'Guna oscillator untuk nampak momentum lemah sebelum harga berpusing.', c: ['Overbought & oversold', 'Bullish & bearish divergence', 'Bila isyarat oscillator tak boleh dipercayai'] },
  { v: 'Bphikjw1aiw', t: 'Trendline & Chart Pattern', d: 'Lukis trendline dengan betul dan kenal corak carta yang popular.', c: ['Cara lukis trendline yang sah', 'Corak continuation & reversal', 'Sasaran harga dari corak carta'] },
  { v: 'inLzHgTDfPc', t: 'Analisis Fundamental', d: 'Faham apa yang gerakkan harga sawit – dari laporan MPOB hingga soya luar negara.', c: ['Laporan MPOB & data eksport kargo', 'Pengaruh soya, minyak mentah & ringgit', 'Cara baca berita tanpa terpengaruh emosi'] },
  { v: 'Aok__3h4PV4', t: 'Spread Trading & Platform QST', d: 'Kenali kalendar spread dan cara guna platform QST untuk trading.', c: ['Konsep kalendar spread FCPO', 'Kelebihan spread: risiko & margin lebih rendah', 'Asas navigasi platform QST'] },
  { v: 'EzQuP2__hg0', t: 'Volume Profile', d: 'Lihat di paras harga mana dagangan paling banyak berlaku.', c: ['Point of Control (POC)', 'Value area tinggi & rendah', 'Guna volume profile untuk sasaran & entry'] },
  { v: 'ceV3nJA71Wo', t: 'ORB – Opening Range Breakout', d: 'Strategi intraday berdasarkan julat harga awal sesi pagi.', c: ['Cara tanda opening range', 'Syarat entry breakout', 'Stop loss, sasaran & bila elak trade'] },
];
const FCPO_TELEGRAM = 'https://t.me/+Bkfrl7Z3GvZhMGM9';
r('/fcpo', async (_, q) => {
  const d = await muat('fcpo') || {}, siap = new Set(d.selesai || []);
  const N = FCPO_VIDEO.length, done = FCPO_VIDEO.filter(x => siap.has(x.v)).length;
  // Video dibuka satu demi satu: hanya boleh tonton video yang semua video sebelumnya sudah selesai.
  const pertamaBelum = FCPO_VIDEO.findIndex(x => !siap.has(x.v)), hadBuka = pertamaBelum < 0 ? N - 1 : pertamaBelum;
  const iMinta = q.v ? Math.min(N - 1, Math.max(0, Number(q.v) - 1)) : hadBuka;
  const i = Math.min(iMinta, hadBuka), V = FCPO_VIDEO[i], ok = siap.has(V.v);
  if (iMinta > hadBuka) flash = `🔒 Selesaikan Tutorial ${hadBuka + 1} dahulu untuk buka tutorial seterusnya.`;
  return { title: 'Ruang Belajar FCPO', back: '#/premium', cls: 'fcpo', body: `
<div class="fc-hero">
  <span class="pill">🌴 KHAS UNTUK KLIEN</span>
  <h2>Selamat datang ke <b>Ruang Belajar FCPO</b></h2>
  <p>Nak belajar FCPO di luar, yuran kelas biasanya <s>RM1,999 – RM5,999</s>. Di sini saya sediakan <b class="emas">PERCUMA</b> untuk klien saya.</p>
  <div class="fc-prog"><div class="row1"><span>Kemajuan anda</span><b>${Math.round(done / N * 100)}% · ${done}/${N}</b></div><i><em style="width:${done / N * 100}%"></em></i></div>
</div>
<h3 class="fc-h">📚 Ebook FCPO</h3>
<div class="fc-ebook">${FCPO_EBOOK.map(e => `<a href="#/fcpo/baca/${e.id}"><img src="fcpo/kulit-${e.id}.jpg" alt="${esc(e.t)}" loading="lazy"><b>${esc(e.t)}</b><small>${esc(e.s)}</small></a>`).join('')}</div>
<h3 class="fc-h">🎬 Starter Kit FCPO · ${N} tutorial</h3>
${ytHtml(V.v, esc(V.t))}
<div class="card fc-tut">
  <span class="fc-no">TUTORIAL ${String(i + 1).padStart(2, '0')}</span>
  <h2>${esc(V.t)}</h2><p class="muted">${esc(V.d)}</p>
  <ul class="fc-cek">${V.c.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  ${ok ? '<button class="btn o" disabled>✓ Sudah selesai</button>' : `<button class="btn fc-siap" data-act="fcpoSiap" data-v="${V.v}" data-i="${i + 1}">✓ Tandakan Selesai</button>`}
  <div class="two fc-nav">${i > 0 ? `<a class="btn o" href="#/fcpo?v=${i}">← Sebelum</a>` : '<button class="btn o" disabled>← Sebelum</button>'}
    ${i < N - 1 && ok ? `<a class="btn o" href="#/fcpo?v=${i + 2}">Seterusnya →</a>` : `<button class="btn o" disabled>${i < N - 1 ? '🔒 Seterusnya' : 'Seterusnya →'}</button>`}</div>
  ${!ok && i < N - 1 ? '<p class="tiny muted center" style="margin:8px 0 0">Tonton & tandakan selesai untuk buka tutorial seterusnya.</p>' : ''}
</div>
<div class="card"><h3>Semua tutorial</h3>${FCPO_VIDEO.map((x, j) => j > hadBuka
  ? `<div class="fc-li kunci"><span>🔒</span><b>${esc(x.t)}</b><em></em></div>`
  : `<a class="fc-li ${j === i ? 'on' : ''} ${siap.has(x.v) ? 'ok' : ''}" href="#/fcpo?v=${j + 1}"><span>${siap.has(x.v) ? '✓' : j + 1}</span><b>${esc(x.t)}</b><em>›</em></a>`).join('')}</div>
<p class="tiny muted center">Untuk tujuan pendidikan sahaja, bukan nasihat pelaburan. Trading futures berisiko tinggi.</p>
<a class="fc-akaun" href="${FCPO_TELEGRAM}" target="_blank" rel="noopener">
  <span class="tg"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#fff"/><path fill="#229ED9" d="M5.4 11.7l11.1-4.3c.5-.2 1 .1.8.9l-1.9 8.9c-.1.6-.5.8-1 .5l-2.9-2.1-1.4 1.3c-.2.2-.3.3-.6.3l.2-2.9 5.4-4.9c.2-.2 0-.3-.3-.1l-6.7 4.2-2.9-.9c-.6-.2-.6-.6.2-.9z"/></svg></span>
  <span class="tx"><b>BUKA AKAUN FCPO SINI</b><small>Hubungi saya terus di Telegram ✈️</small></span><em>›</em>
</a>`, after: () => pasangYT(C.root) };
});
ACTS.fcpoSiap = async ({ v, i }) => {
  const d = await muat('fcpo') || {}, s0 = new Set(d.selesai || []);
  if (s0.has(v)) return papar();
  const tambah = true; s0.add(v);
  await setDoc(dRef('fcpo'), { selesai: [...s0], updatedAt: serverTimestamp() });
  const N = FCPO_VIDEO.length, idx = Number(i);
  if (tambah && idx < N) { flash = `✓ Tutorial ${idx} selesai. Teruskan!`; go(`#/fcpo?v=${idx + 1}`); }
  else { if (tambah) flash = '🎉 Tahniah! Semua tutorial selesai.'; papar(); }
};
r('/fcpo/baca/:id', ({ id }) => {
  const e = FCPO_EBOOK.find(x => x.id === id); if (!e) return go('#/fcpo');
  return { title: e.t, back: '#/fcpo', cls: 'pdfv', body: `
<div class="pdf-alat"><span id="pdfHal">Memuatkan…</span><a class="chip" href="fcpo/fcpo-${id}.pdf" download>⬇ Muat turun</a></div>
<div id="pdfMuka" class="pdf-muka"></div>`, after: () => bacaPdf(`fcpo/fcpo-${id}.pdf`) };
});
async function bacaPdf(url) {
  const box = document.getElementById('pdfMuka'), hal = document.getElementById('pdfHal');
  try {
    const lib = await pdfjs(), d = await lib.getDocument(url).promise;
    if (!document.body.contains(box)) return;
    hal.textContent = `${d.numPages} muka surat`;
    const lebar = Math.min(box.clientWidth || 360, 900), dpr = Math.min(2, window.devicePixelRatio || 1);
    const lukis = async (c) => {
      if (c.dataset.siap) return; c.dataset.siap = 1;
      const pg = await d.getPage(Number(c.dataset.n)), v0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: lebar / v0.width * dpr });
      c.width = vp.width; c.height = vp.height;
      await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    };
    const p1 = await d.getPage(1), r1 = p1.getViewport({ scale: 1 });
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) lukis(x.target); }), { rootMargin: '600px' });
    for (let n = 1; n <= d.numPages; n++) {
      const c = document.createElement('canvas'); c.dataset.n = n;
      c.style.aspectRatio = `${r1.width} / ${r1.height}`;
      box.appendChild(c); io.observe(c);
    }
  } catch (err) { console.error(err); if (hal) hal.textContent = '⚠️ Ebook gagal dimuatkan. Cuba muat turun.'; }
}
