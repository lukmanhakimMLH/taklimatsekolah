// Sync apps admin → Firebase supaya klien nampak portfolio dalam apps klien (../klien/).
// Data utama masih disimpan dalam browser (localStorage). Setiap kali simpan, satu dokumen
// ut_klien/{IC} dikemas kini untuk setiap klien yang berubah. Gambar IC, gaji, nama ibu dsb.
// TIDAK dihantar.
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  doc, getDoc, setDoc, writeBatch, serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { sambungFirebase, normIc, normTel, mesejRalat } from '../klien/ut-common.js';

const { auth, fs, dikonfigur } = sambungFirebase('ut-admin');
const HKEY = 'ut-sync-hash-v1';
const ralat = m => Object.assign(new Error(m), { mesej: m });

const S = { dikonfigur, user: null, admin: false, status: 'mula', mesej: '', terakhir: null, skip: [], jumlah: 0 };
const ubah = p => { Object.assign(S, p); window.dispatchEvent(new CustomEvent('utcloud')); };

// ---------- bina dokumen setiap klien ----------
export function binaDokumen(DB, agent) {
  const out = {}, skip = [];
  for (const c of DB.clients) {
    const ic = normIc(c.ic);
    if (!ic) { skip.push({ nama: c.name, sebab: 'No. IC tiada / bukan 12 digit' }); continue; }
    if (out[ic]) { skip.push({ nama: c.name, sebab: 'No. IC sama dengan ' + out[ic].nama }); continue; }
    const tx = DB.tx.filter(t => t.clientId === c.id)
      .sort((a, b) => a.date.localeCompare(b.date) || (a.created || 0) - (b.created || 0))
      .map(t => ({ fundId: t.fundId, type: t.type, date: t.date, units: +t.units || 0, amount: +t.amount || 0,
        price: +t.price || 0, source: t.source || '', created: t.created || 0 }));
    const funds = {};
    for (const fid of new Set(tx.map(t => t.fundId))) {
      const f = DB.funds.find(x => x.id === fid); if (!f) continue;
      funds[fid] = { name: f.name || '', house: f.house || '', category: f.category || '', nav: +f.nav || 0,
        navDate: f.navDate || '', history: (f.history || []).map(h => ({ d: h.date, v: +h.nav })) };
    }
    out[ic] = { ic, nama: c.name || '', tel: normTel(c.phone), telPapar: c.phone || '', epf: c.epf || '',
      funds, tx, agent: { nama: agent.agentName || '', tel: agent.agentPhone || '' } };
  }
  return { docs: out, skip };
}

const muatHash = () => { try { return JSON.parse(localStorage.getItem(HKEY)) || {}; } catch { return {}; } };
const simpanHash = h => localStorage.setItem(HKEY, JSON.stringify(h));

// ---------- hantar (hanya yang berubah) ----------
let _t = null, _jalan = false, _lagi = false;
export function jadual() {
  if (!S.admin) { ubah({ status: S.user ? S.status : 'luar' }); return; }
  clearTimeout(_t); _t = setTimeout(() => hantar(false), 1200);
  ubah({ status: 'menunggu' });
}

export async function hantar(paksa) {
  if (!S.admin) return;
  if (_jalan) { _lagi = true; return; }
  _jalan = true;
  try {
    ubah({ status: 'hantar' });
    const DB = window.utGetDB(), agent = window.utAgent();
    const { docs, skip } = binaDokumen(DB, agent);
    const lama = paksa ? {} : muatHash(), baru = {};
    const tulis = [], padam = Object.keys(muatHash()).filter(ic => !docs[ic]);
    for (const [ic, d] of Object.entries(docs)) {
      baru[ic] = JSON.stringify(d);
      if (lama[ic] !== baru[ic]) tulis.push(ic);
    }
    const ops = [...tulis.map(ic => ['set', ic]), ...padam.map(ic => ['del', ic])];
    for (let i = 0; i < ops.length; i += 400) {
      const b = writeBatch(fs);
      ops.slice(i, i + 400).forEach(([op, ic]) => op === 'set'
        ? b.set(doc(fs, 'ut_klien', ic), { ...docs[ic], updatedAt: serverTimestamp() })
        : b.delete(doc(fs, 'ut_klien', ic)));
      await b.commit();
    }
    simpanHash(baru);
    ubah({ status: 'ok', terakhir: new Date(), skip, jumlah: Object.keys(docs).length, mesej: tulis.length || padam.length ? `${tulis.length} klien dikemas kini` : 'Tiada perubahan' });
  } catch (e) {
    ubah({ status: 'ralat', mesej: mesejRalat(e) });
  } finally {
    _jalan = false;
    if (_lagi) { _lagi = false; hantar(false); }
  }
}

// ---------- log masuk admin ----------
export async function login(email, pw) {
  try { await signInWithEmailAndPassword(auth, email, pw); }
  catch (e) {
    if (!['auth/user-not-found', 'auth/invalid-credential'].includes(e.code)) throw ralat(mesejRalat(e));
    // akaun baru (atau kata laluan salah – cuba cipta; jika email sudah wujud, kata laluan memang salah)
    try { await createUserWithEmailAndPassword(auth, email, pw); }
    catch (e2) { throw ralat(e2.code === 'auth/email-already-in-use' ? 'Kata laluan salah.' : mesejRalat(e2)); }
  }
}
export const logout = () => signOut(auth);

async function semakAdmin(user) {
  const ref = doc(fs, 'ut_meta', 'admin');
  let m = await getDoc(ref);
  if (!m.exists()) { await setDoc(ref, { uid: user.uid, email: user.email, at: serverTimestamp() }); m = await getDoc(ref); }
  return m.data().uid === user.uid;
}

onAuthStateChanged(auth, async user => {
  if (!user) { ubah({ user: null, admin: false, status: 'luar', mesej: '' }); return; }
  ubah({ user, status: 'semak' });
  try {
    const admin = await semakAdmin(user);
    ubah({ admin, status: admin ? 'ok' : 'bukan', mesej: admin ? '' : 'Akaun ini bukan admin apps unit trust.' });
    if (admin) hantar(false);
  } catch (e) { ubah({ admin: false, status: 'ralat', mesej: mesejRalat(e) }); }
});

// ---------- akaun klien ----------
export async function statusKlien(icMentah) {
  const ic = normIc(icMentah); if (!ic || !S.admin) return null;
  const a = await getDoc(doc(fs, 'ut_akaun', ic));
  return a.exists() ? { daftar: true, at: a.data().at?.toDate?.() } : { daftar: false };
}
// Lupa kata laluan: buang akaun lama → klien daftar semula dengan kata laluan baru.
export async function resetKlien(icMentah) {
  const ic = normIc(icMentah); if (!ic) throw ralat('No. IC tidak sah');
  const l = await getDoc(doc(fs, 'ut_login', ic));
  const b = writeBatch(fs);
  b.set(doc(fs, 'ut_login', ic), { n: (l.exists() ? l.data().n : 0) + 1 });
  b.delete(doc(fs, 'ut_akaun', ic));
  await b.commit();
}

window.utCloud = { S, jadual, hantar, login, logout, statusKlien, resetKlien };
window.dispatchEvent(new CustomEvent('utcloud'));
