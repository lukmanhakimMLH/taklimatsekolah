// Sync apps admin → Firebase supaya klien nampak portfolio dalam apps klien (../klien/).
// Data utama masih disimpan dalam browser (localStorage). Setiap kali simpan, satu dokumen
// ut_klien/{IC} dikemas kini untuk setiap klien yang berubah. Gambar IC, gaji, nama ibu dsb.
// TIDAK dihantar.
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp, collection, query, where,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { sambungFirebase, normIc, normTel, mesejRalat } from '../klien/ut-common.js';

const { auth, fs, dikonfigur } = sambungFirebase('ut-admin');
const HKEY = 'ut-sync-hash-v1';
const ralat = m => Object.assign(new Error(m), { mesej: m });

// peranan: 'utama' (leader – akses penuh) | 'ejen' (downline aktif) | 'baru' (belum daftar downline)
//          | 'menunggu' (tunggu kelulusan) | 'gantung' | 'ditolak'. admin = boleh hantar (utama / ejen aktif).
const S = { dikonfigur, user: null, admin: false, utama: false, peranan: '', profil: null, status: 'mula', mesej: '', terakhir: null, skip: [], jumlah: 0 };
const WA_UTAMA = '60197784918';
export const noWa = p => { let d = String(p || '').replace(/\D/g, ''); if (!d) return ''; if (d.startsWith('0')) d = '6' + d; else if (d.startsWith('1')) d = '60' + d; return d; };
const ubah = p => { Object.assign(S, p); window.dispatchEvent(new CustomEvent('utcloud')); };

// ---------- bina dokumen setiap klien ----------
export function binaDokumen(DB) {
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
      funds, tx, ...(S.user ? milik() : {}) };
  }
  return { docs: out, skip };
}

// siapa pegang klien → butang WhatsApp dalam apps klien pergi ke nombor ejen ini
function milik() {
  if (S.utama) { const a = window.utAgent?.() || {}; return { ejen: S.user.uid, ejenNama: a.agentName || '', ejenWa: noWa(a.agentPhone) || WA_UTAMA }; }
  return { ejen: S.user.uid, ejenNama: S.profil?.nama || '', ejenWa: S.profil?.wa || WA_UTAMA };
}
// senarai dana + NAV leader (untuk downline)
function binaDana(DB) {
  return DB.funds.map(f => ({ id: f.id, name: f.name || '', house: f.house || '', code: f.code || '', category: f.category || '',
    charge: f.charge ?? null, nav: +f.nav || 0, navDate: f.navDate || '', history: (f.history || []).slice(-400).map(h => ({ d: h.date, v: +h.nav })) }));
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
    const DB = window.utGetDB();
    const { docs, skip } = binaDokumen(DB);
    const lamaH = muatHash(), lama = paksa ? {} : lamaH, baru = {};
    let tulis = [], padam = Object.keys(lamaH).filter(ic => ic !== '__dana' && !docs[ic]);
    for (const [ic, d] of Object.entries(docs)) {
      baru[ic] = JSON.stringify(d);
      if (lama[ic] !== baru[ic]) tulis.push(ic);
    }
    const gagal = new Set();
    const milikOrang = async ic => { // leader: jangan tindih klien downline
      const x = await getDoc(doc(fs, 'ut_klien', ic));
      return x.exists() && x.data().ejen && x.data().ejen !== S.user.uid ? x.data().ejenNama || 'downline' : '';
    };
    if (S.utama) {
      for (const ic of [...tulis, ...padam]) {
        const o = await milikOrang(ic);
        if (o) { gagal.add(ic); if (docs[ic]) skip.push({ nama: docs[ic].nama, sebab: `Klien ini dipegang oleh ${o} (lihat tab Downline)` }); }
      }
      tulis = tulis.filter(ic => !gagal.has(ic)); padam = padam.filter(ic => !gagal.has(ic));
      const ops = [...tulis.map(ic => ['set', ic]), ...padam.map(ic => ['del', ic])];
      for (let i = 0; i < ops.length; i += 400) {
        const b = writeBatch(fs);
        ops.slice(i, i + 400).forEach(([op, ic]) => op === 'set'
          ? b.set(doc(fs, 'ut_klien', ic), { ...docs[ic], updatedAt: serverTimestamp() })
          : b.delete(doc(fs, 'ut_klien', ic)));
        await b.commit();
      }
      const dana = binaDana(DB), hd = JSON.stringify(dana);
      if (lama.__dana !== hd) await setDoc(doc(fs, 'ut_meta', 'dana'), { funds: dana, at: serverTimestamp() });
      baru.__dana = hd;
    } else {
      // downline: tulis satu-satu – IC yang dipegang ejen lain ditolak oleh rules
      const ops = [...tulis.map(ic => ['set', ic]), ...padam.map(ic => ['del', ic])];
      for (let i = 0; i < ops.length; i += 20) {
        const r = await Promise.allSettled(ops.slice(i, i + 20).map(([op, ic]) => op === 'set'
          ? setDoc(doc(fs, 'ut_klien', ic), { ...docs[ic], updatedAt: serverTimestamp() })
          : deleteDoc(doc(fs, 'ut_klien', ic))));
        r.forEach((x, k) => { if (x.status === 'rejected') {
          const [op, ic] = ops[i + k]; gagal.add(ic);
          if (op === 'set') skip.push({ nama: docs[ic].nama, sebab: x.reason?.code === 'permission-denied' ? 'No. IC ini sudah dipegang ejen lain – minta leader pindahkan' : mesejRalat(x.reason) });
        } });
      }
    }
    gagal.forEach(ic => { if (ic in lamaH) baru[ic] = lamaH[ic]; else delete baru[ic]; });
    simpanHash(baru);
    const n = tulis.length + padam.length - gagal.size;
    ubah({ status: 'ok', terakhir: new Date(), skip, jumlah: Object.keys(docs).length - [...gagal].filter(ic => docs[ic]).length, mesej: n > 0 ? `${n} klien dikemas kini` : 'Tiada perubahan' });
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
const HKEY_UID = 'ut-sync-uid';

onAuthStateChanged(auth, async user => {
  if (!user) { ubah({ user: null, admin: false, utama: false, peranan: '', profil: null, status: 'luar', mesej: '' }); return; }
  // tukar akaun pada peranti sama → mula semula rekod hantar
  if (localStorage.getItem(HKEY_UID) !== user.uid) { localStorage.removeItem(HKEY); localStorage.setItem(HKEY_UID, user.uid); }
  ubah({ user, status: 'semak' });
  try {
    if (await semakAdmin(user)) { ubah({ admin: true, utama: true, peranan: 'utama', status: 'ok', mesej: '' }); hantar(false); return; }
    await semakEjen();
  } catch (e) { ubah({ admin: false, status: 'ralat', mesej: mesejRalat(e) }); }
});

async function semakEjen() {
  const p = await getDoc(doc(fs, 'ut_ejen', S.user.uid));
  if (!p.exists()) { ubah({ admin: false, utama: false, peranan: 'baru', profil: null, status: 'bukan', mesej: '' }); return; }
  const profil = p.data(), st = profil.status;
  if (st !== 'aktif') {
    ubah({ admin: false, utama: false, peranan: st, profil, status: 'bukan',
      mesej: { menunggu: 'Menunggu kelulusan leader.', gantung: 'Akaun downline anda digantung. Hubungi leader.', ditolak: 'Permohonan downline ditolak.' }[st] || '' });
    return;
  }
  ubah({ admin: true, utama: false, peranan: 'ejen', profil, status: 'ok', mesej: '' });
  window.utTerimaProfil?.(profil);
  await tarikDana();
  hantar(false);
}
export const semakSemula = () => S.user && semakEjen().catch(e => ubah({ status: 'ralat', mesej: mesejRalat(e) }));

// downline daftar (status menunggu)
export async function daftarEjen({ nama, wa, kod }) {
  nama = String(nama || '').trim(); wa = noWa(wa);
  if (nama.length < 2) throw ralat('Isi nama penuh.');
  if (!/^60\d{8,11}$/.test(wa)) throw ralat('No. WhatsApp tidak sah.');
  await setDoc(doc(fs, 'ut_ejen', S.user.uid), { nama, wa, kod: String(kod || '').trim(), email: S.user.email, status: 'menunggu', at: serverTimestamp() });
  await semakEjen();
}
export async function kemasProfil({ nama, wa, kod }) {
  nama = String(nama || '').trim(); wa = noWa(wa);
  if (nama.length < 2 || !/^60\d{8,11}$/.test(wa)) throw ralat('Nama / No. WhatsApp tidak sah.');
  await updateDoc(doc(fs, 'ut_ejen', S.user.uid), { nama, wa, kod: String(kod || '').trim() });
  ubah({ profil: { ...S.profil, nama, wa, kod } });
  localStorage.removeItem(HKEY); hantar(true); // nombor WhatsApp baru → kemas kini semua klien
}

// downline: ambil senarai dana + harga NAV dari leader
export async function tarikDana() {
  if (S.peranan !== 'ejen') return 0;
  const d = await getDoc(doc(fs, 'ut_meta', 'dana'));
  return d.exists() ? window.utTerimaDana?.(d.data().funds || []) || 0 : 0;
}
// pulih klien sendiri dari cloud (tukar telefon / browser)
export async function tarikKlien() {
  if (!S.admin) throw ralat('Log masuk dulu.');
  const snap = S.utama ? await getDocs(collection(fs, 'ut_klien')) : await getDocs(query(collection(fs, 'ut_klien'), where('ejen', '==', S.user.uid)));
  const docs = snap.docs.map(x => x.data()).filter(d => !d.ejen || d.ejen === S.user.uid);
  return window.utTerimaKlien?.(docs) || 0;
}

// ---------- leader: urus downline ----------
const pastiUtama = () => { if (!S.utama) throw ralat('Hanya leader.'); };
export async function senaraiDownline() {
  pastiUtama();
  const [e, k] = await Promise.all([getDocs(collection(fs, 'ut_ejen')), getDocs(collection(fs, 'ut_klien'))]);
  return { ejen: e.docs.map(x => ({ uid: x.id, ...x.data(), at: x.data().at?.toDate?.() || null })), klien: k.docs.map(x => x.data()), saya: S.user.uid };
}
export async function statusEjen(uid, status) {
  pastiUtama();
  await updateDoc(doc(fs, 'ut_ejen', uid), { status, statusAt: serverTimestamp() });
}
// pindah klien ke ejen lain (atau kepada leader sendiri)
export async function pindahKlien(icMentah, uid) {
  pastiUtama();
  const ic = normIc(icMentah); if (!ic) throw ralat('No. IC tidak sah');
  let m;
  if (uid === S.user.uid) m = milik();
  else { const e = await getDoc(doc(fs, 'ut_ejen', uid)); if (!e.exists()) throw ralat('Ejen tiada'); m = { ejen: uid, ejenNama: e.data().nama, ejenWa: e.data().wa }; }
  await updateDoc(doc(fs, 'ut_klien', ic), { ...m, updatedAt: serverTimestamp() });
}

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

window.utCloud = { S, jadual, hantar, login, logout, statusKlien, resetKlien, daftarEjen, kemasProfil, semakSemula, tarikDana, tarikKlien,
  senaraiDownline, statusEjen, pindahKlien, noWa };
window.dispatchEvent(new CustomEvent('utcloud'));
