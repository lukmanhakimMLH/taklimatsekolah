// Apps klien unit trust: log masuk No. IC + kata laluan, lihat portfolio (data dihantar dari apps admin).
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { sambungFirebase, normIc, normTel, emelKlien, DOMAIN, mesejRalat } from './ut-common.js';
import * as Premium from './premium.js';

const { auth, fs, dikonfigur } = sambungFirebase('klien');
const $ = id => document.getElementById(id);
const root = $('root');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ralat = m => Object.assign(new Error(m), { mesej: m });
const WARNA = ['#0f9d58', '#2563eb', '#f97316', '#8b5cf6', '#db2777', '#0891b2', '#ca8a04', '#dc2626']; // satu warna setiap fund

/* ================= LOG MASUK / DAFTAR ================= */
let modAuth = 'masuk', ralatAuth = '', tahan = false; // tahan: semasa daftar, tunggu akaun siap
const nRest = async ic => { const s = await getDoc(doc(fs, 'ut_login', ic)); return s.exists() ? s.data().n || 0 : 0; };

async function masuk(icM, pw) {
  const ic = normIc(icM); if (!ic) throw ralat('No. IC mesti 12 digit.');
  try { await signInWithEmailAndPassword(auth, emelKlien(ic, await nRest(ic)), pw); }
  catch (e) {
    if (['auth/invalid-credential', 'auth/user-not-found', 'auth/wrong-password'].includes(e.code))
      throw ralat('No. IC atau kata laluan salah. Belum ada akaun? Tekan "Daftar". Lupa kata laluan? Hubungi agent anda untuk reset.');
    throw ralat(mesejRalat(e));
  }
}

async function daftar(icM, telM, pw, pw2) {
  const ic = normIc(icM), tel = normTel(telM);
  if (!ic) throw ralat('No. IC mesti 12 digit.');
  if (!tel) throw ralat('No. telefon tidak sah.');
  if (pw.length < 6) throw ralat('Kata laluan sekurang-kurangnya 6 aksara.');
  if (pw !== pw2) throw ralat('Kata laluan tidak sama.');
  let user; tahan = true;
  try { ({ user } = await createUserWithEmailAndPassword(auth, emelKlien(ic, await nRest(ic)), pw)); }
  catch (e) {
    tahan = false;
    if (e.code === 'auth/email-already-in-use') throw ralat('No. IC ini sudah didaftar. Sila log masuk. Lupa kata laluan? Hubungi agent anda untuk reset.');
    throw ralat(mesejRalat(e));
  }
  try { await setDoc(doc(fs, 'ut_akaun', ic), { uid: user.uid, tel, at: serverTimestamp() }); }
  catch (e) {
    await user.delete().catch(() => signOut(auth)); tahan = false;
    if (e.code === 'permission-denied') throw ralat('No. IC atau no. telefon tidak sepadan dengan rekod agent anda. Pastikan sama seperti yang diberi kepada agent, atau hubungi agent anda.');
    throw ralat(mesejRalat(e));
  }
  tahan = false; mulaSesi(user);
}

function lukisAuth() {
  $('welcome').hidden = true;
  const d = modAuth === 'daftar';
  root.innerHTML = `<div class="auth"><div class="card">
    <div class="tabs2"><button data-m="masuk" class="${d ? '' : 'on'}">Log masuk</button><button data-m="daftar" class="${d ? 'on' : ''}">Daftar</button></div>
    <form id="fAuth" autocomplete="on">
      <label>No. IC</label><input id="aIc" inputmode="numeric" autocomplete="username" placeholder="900101011234">
      ${d ? `<label>No. telefon (seperti dalam rekod agent)</label><input id="aTel" type="tel" inputmode="tel" placeholder="0123456789">` : ''}
      <label>Kata laluan${d ? ' (cipta sendiri, min. 6 aksara)' : ''}</label><input id="aPw" type="password" autocomplete="${d ? 'new-password' : 'current-password'}">
      ${d ? `<label>Ulang kata laluan</label><input id="aPw2" type="password" autocomplete="new-password">` : ''}
      ${ralatAuth ? `<div class="err">${esc(ralatAuth)}</div>` : ''}
      <button class="btn" id="aBtn">${d ? 'Daftar' : 'Log masuk'}</button>
      <div class="hint">${d ? 'Hanya klien yang sudah direkod oleh agent boleh mendaftar.' : 'Kali pertama? Tekan <b>Daftar</b> di atas.'}</div>
    </form></div></div>`;
  root.querySelectorAll('.tabs2 button').forEach(b => b.onclick = () => { modAuth = b.dataset.m; ralatAuth = ''; lukisAuth(); });
  $('fAuth').onsubmit = async e => {
    e.preventDefault(); const btn = $('aBtn'); btn.disabled = true; btn.textContent = 'Sila tunggu…';
    try { d ? await daftar($('aIc').value, $('aTel').value, $('aPw').value, $('aPw2').value) : await masuk($('aIc').value, $('aPw').value); ralatAuth = ''; }
    catch (err) { ralatAuth = err.mesej || mesejRalat(err); const ic = $('aIc').value; lukisAuth(); $('aIc').value = ic; }
  };
}

/* ================= KIRAAN (sama kaedah kos purata dengan apps admin) ================= */
function kira(D) {
  const kump = {};
  for (const t of D.tx) (kump[t.fundId + '|' + (t.source || '')] ||= []).push(t);
  const hs = Object.entries(kump).map(([key, list]) => {
    const [fid, src] = key.split('|');
    let units = 0, cost = 0, invested = 0, proceeds = 0, realised = 0;
    const avg = [];
    for (const t of list) {
      if (t.type === 'buy') { units += t.units; cost += t.amount; invested += t.amount; }
      else if (t.type === 'dist') units += t.units;
      else if (t.type === 'redeem') {
        const a = units > 0 ? cost / units : 0, out = a * t.units;
        cost -= out; units -= t.units; proceeds += t.amount; realised += t.amount - out;
        if (units < 1e-6) { units = 0; cost = 0; }
      }
      avg.push({ d: t.date, v: units > 1e-6 ? cost / units : null });
    }
    if (Math.abs(units) < 1e-6) { units = 0; cost = 0; }
    const f = D.funds[fid] || { name: '?', nav: 0, history: [] };
    const value = units * f.nav, unreal = value - cost, totalRet = realised + unreal;
    return { key, fid, src, f, list, avg, units, cost, invested, proceeds, realised, value, unreal,
      unrealPct: cost > 0 ? unreal / cost : NaN, totalRet, totalRetPct: invested > 0 ? totalRet / invested : NaN };
  });
  const s = { hs, invested: 0, value: 0, cost: 0, proceeds: 0, realised: 0, unreal: 0 };
  hs.forEach(h => { for (const k of ['invested', 'value', 'cost', 'proceeds', 'realised', 'unreal']) s[k] += h[k]; });
  s.totalRet = s.realised + s.unreal; s.totalRetPct = s.invested > 0 ? s.totalRet / s.invested : NaN;
  return s;
}

/* ================= FORMAT ================= */
const rm = n => 'RM ' + (n || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = n => isFinite(n) ? (n >= 0 ? '+' : '') + (n * 100).toFixed(2) + '%' : '–';
const cls = n => n > 0.00001 ? 'pos' : n < -0.00001 ? 'neg' : '';
const nav4 = n => (n || 0).toFixed(4);
const tkh = d => d ? new Date(d + 'T00:00:00').toLocaleDateString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric' }) : '–';

/* ================= GRAF (satu setiap fund, warna sendiri) ================= */
function graf(h, c, idx) {
  const navs = (h.f.history || []).map(({ d, v }) => ({ d, v }));
  const buys = h.list.filter(t => t.type === 'buy'), reds = h.list.filter(t => t.type === 'redeem');
  if (!navs.length && !buys.length) return '';
  const W = 340, H = 200, L = 38, R = 78, T = 12, B = 24, pw = W - L - R, ph = H - T - B;
  const ms = d => new Date(d + 'T00:00:00').getTime();
  const allD = [...navs.map(p => p.d), ...h.list.map(t => t.date)].map(ms);
  let x0 = Math.min(...allD), x1 = Math.max(...allD); if (x1 - x0 < 864e5 * 20) { x0 -= 864e5 * 10; x1 += 864e5 * 10; }
  const vals = [...navs.map(p => p.v), ...buys.map(t => t.price), ...reds.map(t => t.price), ...h.avg.filter(a => a.v).map(a => a.v)];
  let y0 = Math.min(...vals), y1 = Math.max(...vals); const pad = (y1 - y0 || y1 * 0.1) * 0.15; y0 = Math.max(0, y0 - pad); y1 += pad;
  const X = t => L + (t - x0) / (x1 - x0) * pw, Y = v => T + (1 - (v - y0) / (y1 - y0)) * ph;
  const grid = [0, 1, 2, 3].map(i => { const v = y0 + (y1 - y0) * i / 3; return `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="10" fill="var(--muted)">${v.toFixed(v < 10 ? 3 : 2)}</text>`; }).join('');
  const fd = t => new Date(t).toLocaleDateString('ms-MY', { month: 'short', year: '2-digit' });
  const xl = [x0, (x0 + x1) / 2, x1].map((t, i) => `<text x="${X(t)}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][i]}" font-size="10" fill="var(--muted)">${fd(t)}</text>`).join('');
  const line = navs.map((p, i) => `${i ? 'L' : 'M'}${X(ms(p.d)).toFixed(1)},${Y(p.v).toFixed(1)}`).join('');
  const area = navs.length > 1 ? line + `L${X(ms(navs[navs.length - 1].d)).toFixed(1)},${T + ph}L${X(ms(navs[0].d)).toFixed(1)},${T + ph}Z` : '';
  let avgP = '', prev = null;
  h.avg.forEach((a, i) => { const xs = X(ms(a.d)), xe = i < h.avg.length - 1 ? X(ms(h.avg[i + 1].d)) : X(x1); if (a.v == null) { prev = null; return; }
    avgP += `${prev == null ? 'M' : 'L'}${xs.toFixed(1)},${Y(a.v).toFixed(1)}L${xe.toFixed(1)},${Y(a.v).toFixed(1)}`; prev = a.v; });
  const lastNav = navs[navs.length - 1], lastAvg = [...h.avg].reverse()[0]?.v;
  let ly1 = lastNav ? Y(lastNav.v) : null, ly2 = lastAvg ? Y(lastAvg) : null;
  if (ly1 != null && ly2 != null && Math.abs(ly1 - ly2) < 14) { const m = (ly1 + ly2) / 2; if (ly1 < ly2) { ly1 = m - 7; ly2 = m + 7; } else { ly1 = m + 7; ly2 = m - 7; } }
  const dots = buys.map(t => `<circle cx="${X(ms(t.date))}" cy="${Y(t.price)}" r="5" fill="var(--card)" stroke="${c}" stroke-width="2.5"/>`).join('')
    + reds.map(t => { const x = X(ms(t.date)), y = Y(t.price); return `<path d="M${x},${y - 6}L${x + 6},${y + 5}L${x - 6},${y + 5}Z" fill="var(--neg)" stroke="var(--card)" stroke-width="1.5"/>`; }).join('');
  return `<div class="legend">
      <span><i style="width:16px;height:3px;background:${c};border-radius:2px"></i>Harga dana (NAV)</span>
      <span><i style="width:10px;height:10px;border-radius:50%;border:3px solid ${c}"></i>Belian</span>
      ${reds.length ? `<span><i style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:9px solid var(--neg)"></i>Redeem</span>` : ''}
      <span><i style="width:16px;border-top:2px dashed var(--muted)"></i>Harga purata</span>
    </div>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graf harga ${esc(h.f.name)}">
      <defs><linearGradient id="g${idx}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".28"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>
      ${grid}${xl}
      ${area ? `<path d="${area}" fill="url(#g${idx})"/>` : ''}
      ${avgP ? `<path d="${avgP}" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="5 4"/>` : ''}
      ${line ? `<path d="${line}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
      ${dots}
      ${lastNav ? `<circle cx="${X(ms(lastNav.d))}" cy="${Y(lastNav.v)}" r="4" fill="${c}"/><text x="${W - R + 8}" y="${ly1 + 4}" font-size="11" font-weight="800" fill="${c}">NAV ${nav4(lastNav.v)}</text>` : ''}
      ${lastAvg ? `<text x="${W - R + 8}" y="${ly2 + 4}" font-size="10" fill="var(--muted)">Purata ${nav4(lastAvg)}</text>` : ''}
    </svg>`;
}

/* ================= HOME & MENU ================= */
let D = null, henti = null, icSesi = '';
const pvBox = $('pv');

// Laluan: '' / '#/' = Home; '#/premium' dan seterusnya = halaman Premium Akses (premium.js)
function laluan() {
  const dlmPremium = !!icSesi && /^#\/./.test(location.hash);
  document.body.classList.toggle('premium', dlmPremium);
  pvBox.hidden = !dlmPremium;
  if (dlmPremium) {
    Premium.mula({ fs, ic: icSesi, nama: D?.nama || '', root: pvBox });
    Premium.papar();
  } else { pvBox.innerHTML = ''; if (D) lukisApp(); }
}
window.addEventListener('hashchange', laluan);

function lukisApp() {
  const nama = D.nama || '';
  $('welcome').hidden = false; $('hi').textContent = 'Selamat datang,'; $('hello').textContent = nama;
  const ini = nama.split(/\s+/).filter(w => w && !/^(bin|binti|bt|b\.?|a\/[lp])$/i.test(w)).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const icP = D.ic.replace(/^(\d{6})(\d{2})(\d{4})$/, '$1-$2-$3');
  root.innerHTML = `<main>
    <div class="card">
      <div class="profile"><div class="avatar">${esc(ini)}</div><div><div class="nm">${esc(nama)}</div><div class="muted" style="font-size:12.5px">Klien unit trust</div></div></div>
      <div class="info"><span>No. IC</span><span>${icP}</span><span>No. Tel</span><span>${esc(D.telPapar || D.tel || '–')}</span><span>No. EPF</span><span>${esc(D.epf || '–')}</span></div>
    </div>
    <nav class="menu">
      <a href="#/" class="on"><span class="ic">🏠</span>Home</a>
      <a href="#/premium" class="pa"><span class="ic">⭐</span>Premium Akses</a>
    </nav>
    <a class="fcpo-kad" href="#/fcpo">
      <span class="ik">🌴</span>
      <span class="tx"><small>RUANG BELAJAR</small><b>BELAJAR FCPO</b><span class="hg"><s>RM1,999</s> <em>PERCUMA</em></span></span>
      <span class="ra">›</span>
    </a>
    <a class="piramid-kad" href="#/ebook/piramid">
      <svg class="pk-pir" viewBox="0 0 60 54" aria-hidden="true">${['#1e3a8a', '#1769aa', '#0e8a80', '#3b8f2f', '#c08a12'].map((c, i) => {
        const yb = 52 - i * 10, yt = yb - 9, w = y => (y - 2) / 50 * 28;
        return `<path style="animation-delay:${i * .18}s" d="${i === 4 ? `M30 2 L${30 + w(yb)} ${yb} L${30 - w(yb)} ${yb}Z` : `M${30 - w(yt)} ${yt} L${30 + w(yt)} ${yt} L${30 + w(yb)} ${yb} L${30 - w(yb)} ${yb}Z`}" fill="${c}" stroke="#f3dc95" stroke-width=".8"/>`; }).join('')}</svg>
      <span class="tx"><small>EBOOK PERCUMA</small><b>PIRAMID KEWANGAN ISLAM</b><span class="hg">Cipta · Lindung · Kembang · Agih · Sucikan</span></span>
      <span class="ra">›</span>
    </a>
    <a class="scam-kad" href="#/ebook/scam">
      <span class="sk-ik"><i></i>🛡️</span>
      <span class="tx"><small>EBOOK PERCUMA</small><b>CARA KEBAL DARI SCAM</b><span class="hg">Kisah benar · 7 tanda bahaya · Uji diri</span></span>
      <span class="ra">›</span>
    </a>
    <section>${home()}</section>
  </main>`;
}

function home() {
  const s = kira(D);
  const aktif = s.hs.filter(h => h.units > 0).sort((a, b) => b.value - a.value);
  const habis = s.hs.filter(h => h.units <= 0);
  const kpi = `<div class="kpis">
    <div class="kpi"><div class="l">Nilai semasa</div><div class="v">${rm(s.value)}</div><div class="s">${aktif.length} fund</div></div>
    <div class="kpi"><div class="l">Jumlah dilabur</div><div class="v">${rm(s.invested)}</div><div class="s">${s.proceeds > 0 ? 'Telah redeem ' + rm(s.proceeds) : '&nbsp;'}</div></div>
    <div class="kpi" style="grid-column:1/-1"><div class="l">Jumlah pulangan (untung / rugi)</div><div class="v ${cls(s.totalRet)}">${rm(s.totalRet)} <span style="font-size:14px">${pct(s.totalRetPct)}</span></div></div>
  </div>`;
  const kad = (h, i) => {
    const c = WARNA[i % WARNA.length];
    return `<div class="card fund" style="--c:${c};--cs:${c}1a">
      <div class="top">
        <div class="t">${esc(h.f.name)}${h.src ? `<span class="tag">${esc(h.src)}</span>` : ''}<div class="sub">${esc(h.f.house)}${h.f.house ? ' · ' : ''}NAV ${nav4(h.f.nav)} @ ${tkh(h.f.navDate)}</div></div>
        <div class="val">${rm(h.value)}<div class="${cls(h.unreal)}" style="font-size:13px">${pct(h.unrealPct)}</div></div>
      </div>
      ${graf(h, c, i)}
      <div class="metrics">
        <div class="m"><div class="l">Unit dipegang</div><div class="v">${h.units.toLocaleString('en-MY', { maximumFractionDigits: 2 })}</div></div>
        <div class="m"><div class="l">Kos purata / unit</div><div class="v">${nav4(h.cost / h.units)}</div></div>
        <div class="m"><div class="l">Kos baki</div><div class="v">${rm(h.cost)}</div></div>
        <div class="m"><div class="l">Untung / rugi</div><div class="v ${cls(h.unreal)}">${rm(h.unreal)}</div></div>
      </div>
    </div>`;
  };
  return `${kpi}<h3>Pelaburan saya</h3>
    ${aktif.length ? aktif.map(kad).join('') : '<div class="card empty">Tiada pegangan aktif buat masa ini.</div>'}
    ${habis.length ? `<h3>Dana yang telah dijual habis</h3><div class="card">${habis.map(h => `<div class="row"><span>${esc(h.f.name)}${h.src ? ' · ' + esc(h.src) : ''}</span><b class="${cls(h.realised)}">${rm(h.realised)}</b></div>`).join('')}</div>` : ''}
    <div class="hint" style="text-align:center">Dikemas kini oleh agent: ${D.updatedAt?.toDate ? D.updatedAt.toDate().toLocaleString('ms-MY', { dateStyle: 'medium', timeStyle: 'short' }) : '–'}</div>`;
}

/* ================= SESI ================= */
if (!dikonfigur) root.innerHTML = '<div class="auth"><div class="card">Firebase belum ditetapkan.</div></div>';
else onAuthStateChanged(auth, user => { if (!tahan) mulaSesi(user); });
$('keluarAtas').onclick = () => { if (confirm('Log keluar?')) signOut(auth); };

function mulaSesi(user) {
  if (henti) { henti(); henti = null; }
  D = null; icSesi = '';
  $('keluarAtas').hidden = true;
  if (!user) { if (location.hash) history.replaceState(null, '', location.pathname + location.search); laluan(); lukisAuth(); return; }
  const ic = (user.email || '').split('@')[0].split('.')[0];
  if (!user.email?.endsWith('@' + DOMAIN) || !normIc(ic)) { signOut(auth); return; }
  modAuth = 'masuk'; ralatAuth = ''; // selepas log keluar, kembali ke skrin Log masuk
  icSesi = ic; $('keluarAtas').hidden = false;
  root.innerHTML = '<div class="loading">Memuatkan portfolio…</div>';
  const direset = () => {
    ralatAuth = 'Akaun anda telah direset oleh agent. Sila daftar semula dengan kata laluan baru.'; modAuth = 'daftar';
    signOut(auth);
  };
  // akaun dibuang (agent reset kata laluan) → keluar serta-merta
  const h1 = onSnapshot(doc(fs, 'ut_akaun', ic), s => { if (!s.exists() || s.data().uid !== user.uid) direset(); }, direset);
  const h2 = onSnapshot(doc(fs, 'ut_klien', ic), snap => {
    if (!snap.exists()) { root.innerHTML = '<main><div class="card empty">Portfolio belum dihantar oleh agent.<br><br><button class="btn alt" id="keluar">Log keluar</button></div></main>'; $('keluar').onclick = () => signOut(auth); return; }
    const pertama = !D; D = snap.data();
    if (pertama) laluan(); else if (!document.body.classList.contains('premium')) lukisApp();
  }, direset);
  henti = () => { h1(); h2(); };
}
