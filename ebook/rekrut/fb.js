/* APA / MAPA / Rekrut dalam Financial Apps.
   Guna Firebase & log masuk yang SAMA dengan Financial Apps (../). Tiada skrin log masuk sendiri.
   Peranan (daripada eb_users/<uid>.role):
   - admin  → leader (owner): Rekrut DISC, APA sendiri, MAPA semua ejen, luluskan ejen, hierarki.
   - ejen   → agent: APA sendiri sahaja.
   - lain   → bukan untuk halaman ini.
   Sediakan API kecil yang sama bentuk dengan `claude.use('db' | 'user')` supaya index.html & apa.js tidak perlu berubah.
   Laluan lama dipetakan ke koleksi rk_* ; 'users' ialah paparan eb_users (role ejen / calon).
   Kes Closed automatik daripada Polisi Takaful (rk_kes) digabung ke dalam APA ejen (baca sahaja). */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, connectAuthEmulator, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, connectFirestoreEmulator, doc, collection, query, where, getDoc, setDoc, updateDoc, deleteDoc, onSnapshot, writeBatch, serverTimestamp }
  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const qs = new URLSearchParams(location.search);
const EMU = qs.has('emu');
const FB = (window.TKL_CONFIG || {}).firebase || {};
// Nama apps 'ebook' sama dengan Financial Apps → sesi log masuk dikongsi
const app = initializeApp(EMU ? { apiKey: 'demo', projectId: qs.get('emu') || 'demo-tkl', authDomain: 'localhost' } : FB, 'ebook');
const auth = getAuth(app);
const fs = getFirestore(app);
if (EMU) { connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true }); connectFirestoreEmulator(fs, 'localhost', 8080); }
const EMBED = qs.has('embed');   // dibuka dalam Financial Apps (#/apa) – tiada butang sendiri
const UTAMA = '../' + (EMU ? '?emu=' + qs.get('emu') : '');

/* ---------- peta laluan ---------- */
const PETA = { rekrut: 'rk_rekrut', apa: 'rk_apa', config: 'rk_config', meta: 'rk_meta', hierarki: 'rk_hierarki' };
const peta = p => { const s = p.split('/'); if (PETA[s[0]]) s[0] = PETA[s[0]]; return s.join('/'); };

const mapErr = e => ({ code: e?.code === 'permission-denied' ? 'invalid_argument' : (e?.code === 'resource-exhausted' ? 'quota_exceeded' : 'unavailable'), message: e?.message || '' });
const guard = p => p.catch(e => { throw mapErr(e); });
const clone = o => JSON.parse(JSON.stringify(o ?? null));
const wrap = (id, exists, d, metadata = {}) => ({ id, exists, data: () => d, metadata });
const wrapDoc = s => wrap(s.id, s.exists(), s.data(), s.metadata);

/* ---------- kes automatik daripada polisi ---------- */
const PROP_ASAL = [4.86, 3.12, 9.19, 7.31, 7.95, 7.51, 12.41, 11.2, 8.15, 10.01, 10.65, 7.64];
const rm = n => 'RM' + Math.round(+n || 0).toLocaleString('en-MY');
function gabungKes(d, kes) {
  const out = { profile: { nama: '', kod: '', tel: '' }, years: {}, p100: [], updatedAt: 0, ...clone(d || {}) };
  out.years ||= {};
  for (const k of kes) {
    const Y = (out.years[k.y] ||= { goal: 0, ce: 0, pr: 0, prop: [...PROP_ASAL], months: {} });
    Y.months ||= {};
    (Y.months[k.m] ||= []).push({ id: 'pl_' + k.id, nama: k.nama, tel: k.tel || '', budget: k.ace, achieve: k.ace, status: 'closed', fail: [], auto: true,
      nota: `${k.pelan || 'Polisi'}${k.asas ? ' · manfaat ' + rm(k.asas) : ''} · automatik dari Polisi Takaful` });
  }
  return out;
}
function buangAuto(d) {
  const out = clone(d);
  Object.values(out?.years || {}).forEach(Y => Object.keys(Y.months || {}).forEach(m => { Y.months[m] = (Y.months[m] || []).filter(e => !e.auto); }));
  return out;
}

/* ---------- adapter: bentuk sama macam claude db ---------- */
let ME = null;   // { uid, role, profil }
function docRef(path) {
  const r = doc(fs, peta(path)), apa = /^apa\/[^/]+$/.test(path);
  return { id: r.id, path,
    get: async () => wrapDoc(await guard(getDoc(r))),
    set: d => guard(setDoc(r, apa ? buangAuto(d) : d)),
    update: d => path.startsWith('users/') ? kemasUser(path.split('/')[1], d) : guard(updateDoc(r, d)),
    delete: () => guard(deleteDoc(r)),
    onSnapshot: (next, err) => {
      if (!apa) return onSnapshot(r, { includeMetadataChanges: true }, s => next(wrapDoc(s)), e => err && err(mapErr(e)));
      // APA seorang ejen: doc rk_apa/<uid> + kes polisi rk_kes (ejen == uid)
      const uid = path.split('/')[1]; let snap = null, kes = null;
      const hantar = () => { if (snap && kes) next(wrap(uid, snap.exists() || kes.length > 0, gabungKes(snap.data(), kes), snap.metadata)); };
      const a = onSnapshot(r, { includeMetadataChanges: true }, s => { snap = s; hantar(); }, e => err && err(mapErr(e)));
      const b = onSnapshot(query(collection(fs, 'rk_kes'), where('ejen', '==', uid)), s => { kes = s.docs.map(x => ({ id: x.id, ...x.data() })); hantar(); }, () => { kes = []; hantar(); });
      return () => { a(); b(); };
    },
    collection: sub => colRef(path + '/' + sub),
  };
}
function colRef(path) {
  if (path === 'users') return usersRef();
  const c = collection(fs, peta(path));
  return { path,
    doc: id => docRef(path + '/' + (id || doc(c).id)),
    onSnapshot: (next, err) => {
      if (path !== 'apa') return onSnapshot(c, { includeMetadataChanges: true },
        s => next({ docs: s.docs.map(wrapDoc), size: s.size, empty: s.empty, metadata: s.metadata }), e => err && err(mapErr(e)));
      // MAPA (leader): semua APA + semua kes polisi, termasuk ejen yang belum buka APA
      let snap = null, kes = null;
      const hantar = () => {
        if (!snap || !kes) return;
        const ikut = new Map(); kes.forEach(k => { if (!ikut.has(k.ejen)) ikut.set(k.ejen, []); ikut.get(k.ejen).push(k); });
        const docs = snap.docs.map(s => wrap(s.id, true, gabungKes(s.data(), ikut.get(s.id) || []), s.metadata));
        ikut.forEach((L, uid) => { if (!snap.docs.some(s => s.id === uid)) docs.push(wrap(uid, true, gabungKes({ profile: { nama: L[0].ejenNama || 'Ejen', kod: '', tel: '' } }, L))); });
        next({ docs, size: docs.length, empty: !docs.length, metadata: snap.metadata });
      };
      const a = onSnapshot(c, { includeMetadataChanges: true }, s => { snap = s; hantar(); }, e => err && err(mapErr(e)));
      const b = onSnapshot(collection(fs, 'rk_kes'), s => { kes = s.docs.map(x => ({ id: x.id, ...x.data() })); hantar(); }, () => { kes = []; hantar(); });
      return () => { a(); b(); };
    },
  };
}
// 'users' = ejen (eb_users role ejen) & calon ejen (role calon) – kelulusan juga boleh dibuat di Financial Apps → Admin → Ejen
const userView = s => { const u = s.data(); return wrap(s.id, true, { nama: u.nama, kod: u.kod || '', tel: u.telefon || '', emel: u.email || '', perekrut: u.perekrut || '',
  upline: u.upline || '', status: u.role === 'ejen' ? 'approved' : 'pending', createdAt: u.createdAt?.toMillis?.() || 0 }); };
function usersRef() {
  const q = query(collection(fs, 'eb_users'), where('role', 'in', ['ejen', 'calon']));
  return { path: 'users', doc: id => docRef('users/' + id),
    onSnapshot: (next, err) => onSnapshot(q, s => { const docs = s.docs.map(userView); next({ docs, size: docs.length, empty: !docs.length, metadata: s.metadata }); }, e => err && err(mapErr(e))) };
}
async function kemasUser(uid, d) {
  const ref = doc(fs, 'eb_users', uid);
  if (d.status === 'approved') {
    const u = (await guard(getDoc(ref))).data() || {};
    const b = writeBatch(fs);
    b.update(ref, { role: 'ejen', updatedAt: serverTimestamp() });
    b.set(doc(fs, 'eb_ejen', uid), { nama: u.nama || '', kod: u.kod || '', telefon: u.telefon || '', at: serverTimestamp() });
    b.set(doc(fs, 'rk_apa', uid), { profile: { nama: u.nama || '', kod: u.kod || '', tel: u.telefon || '' }, updatedAt: Date.now() }, { merge: true });
    return guard(b.commit());
  }
  if (d.status === 'rejected') return guard(updateDoc(ref, { role: 'peserta', updatedAt: serverTimestamp() }));
  if ('upline' in d) return guard(updateDoc(ref, { upline: d.upline || '', updatedAt: serverTimestamp() }));
}
const DBAPI = { doc: docRef, collection: colRef };

/* ---------- skrin bukan ejen ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function skrin(ikon, tajuk, teks, btn = '') {
  const t = document.getElementById('title'); if (t) t.textContent = 'APA';
  document.getElementById('fab')?.classList.add('hidden'); const n = document.getElementById('nav'); if (n) n.innerHTML = '';
  document.getElementById('app').innerHTML = `<div style="max-width:420px;margin:24px auto 0"><div class="card" style="text-align:center">
    <div style="font-size:40px">${ikon}</div><h2>${tajuk}</h2><p class="muted">${teks}</p>${btn}
    <a class="btn btn-primary" style="display:block;text-decoration:none;margin-top:8px" href="${UTAMA}" target="_top">‹ Ke Financial Apps</a></div></div>`;
}

/* ---------- aliran selepas log masuk ---------- */
let siap = false, uidKini = null;
async function selepasLogin(u) {
  let p = null;
  try { p = (await getDoc(doc(fs, 'eb_users', u.uid))).data(); } catch { /* luar talian */ }
  if (!p) return skrin('⚠️', 'Akaun tidak dijumpai', 'Akaun ini belum berdaftar dalam Financial Apps.');
  if (p.role === 'calon') return skrin('⏳', 'Menunggu kelulusan', `Hai ${esc(p.nama)}, pendaftaran ejen anda sedang menunggu kelulusan leader.`);
  if (!['admin', 'ejen'].includes(p.role)) return skrin('🔒', 'Untuk ejen sahaja', 'APA hanya untuk ejen takaful yang telah diluluskan.');
  const leader = p.role === 'admin';
  ME = { uid: u.uid, role: p.role, profil: p };
  window.__ME = { nama: p.nama, kod: p.kod || '', tel: p.telefon || '', emel: p.email || u.email };
  tambahButang(u);
  siap = true; uidKini = u.uid;
  window.__fbResolve({
    use: async name => name === 'db' ? DBAPI
      : name === 'user' ? { id: async () => u.uid, isOwner: async () => leader, canEdit: async () => leader, can: async () => true }
      : null,
  });
}
function tambahButang(u) {
  const top = document.querySelector('header .top'); if (EMBED) document.documentElement.classList.add('embed');
  if (EMBED || !top || document.getElementById('balik')) return;
  const a = document.createElement('a'); a.id = 'balik'; a.className = 'btn btn-sm'; a.href = UTAMA; a.textContent = '‹ Apps'; a.title = 'Kembali ke Financial Apps';
  a.style.textDecoration = 'none'; top.prepend(a);
  const b = document.createElement('button'); b.id = 'logout'; b.className = 'btn-sm'; b.textContent = '⎋'; b.title = 'Log keluar ' + u.email;
  b.onclick = async () => { if (window.confirm('Log keluar?')) { await signOut(auth); location.href = UTAMA; } };
  top.appendChild(b);
}
onAuthStateChanged(auth, u => {
  if (siap) { if (!u || u.uid !== uidKini) location.reload(); return; }
  if (!u) return skrin('🔑', 'Sila log masuk', 'Log masuk ke Financial Apps dahulu, kemudian buka APA dari Panel Ejen.');
  selepasLogin(u);
});
