// Lapisan data Firebase – Apps Ebook (Auth + Firestore). Koleksi berawalan eb_ supaya tidak bertembung
// dengan apps Taklimat Agensi dalam projek Firebase yang sama.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore, connectFirestoreEmulator, doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, where,
  writeBatch, serverTimestamp, Timestamp, increment, orderBy, deleteField,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const qs = new URLSearchParams(location.search);
const EMU = qs.has('emu');
const FB = (window.TKL_CONFIG || {}).firebase || {};
const app = initializeApp(EMU ? { apiKey: 'demo', projectId: qs.get('emu') || 'demo-tkl', authDomain: 'localhost' } : FB, 'ebook');
export const auth = getAuth(app);
export const fs = getFirestore(app);
if (EMU) {
  connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
  connectFirestoreEmulator(fs, 'localhost', 8080);
}
export const dikonfigur = EMU || !!FB.apiKey;

const d = (...p) => doc(fs, ...p);
const data = s => s.exists() ? { id: s.id, ...s.data() } : null;
const ts = serverTimestamp;
const ralat = mesej => Object.assign(new Error(mesej), { mesej });

export function mesejRalat(e) {
  if (e && e.mesej) return e.mesej;
  return ({
    'auth/invalid-credential': 'Email atau kata laluan salah.', 'auth/wrong-password': 'Email atau kata laluan salah.',
    'auth/user-not-found': 'Akaun tidak dijumpai.', 'auth/email-already-in-use': 'Email ini sudah didaftar – sila log masuk.',
    'auth/weak-password': 'Kata laluan sekurang-kurangnya 6 aksara.', 'auth/invalid-email': 'Format email tidak sah.',
    'auth/too-many-requests': 'Terlalu banyak cubaan. Cuba lagi sebentar.', 'auth/network-request-failed': 'Tiada sambungan internet.',
    'permission-denied': 'Tiada kebenaran untuk tindakan ini.', 'unavailable': 'Tiada sambungan internet. Cuba lagi.',
  })[e?.code] || ('Ralat: ' + (e?.message || e));
}

// ---------- AUTH ----------
export const onAuth = cb => onAuthStateChanged(auth, cb);
export const login = (e, p) => signInWithEmailAndPassword(auth, e, p);
export const logout = () => signOut(auth);
export const resetPassword = e => sendPasswordResetEmail(auth, e);

// Daftar: akaun Auth + profil + indeks No. IC (unik). Pendaftar pertama = Admin.
// Email yang sudah ada akaun (cth apps Taklimat Agensi – Firebase sama) → log masuk & cipta profil sahaja.
export async function daftar(v) {
  let user, baru = true;
  try {
    ({ user } = await createUserWithEmailAndPassword(auth, v.email, v.password));
  } catch (e) {
    if (e.code !== 'auth/email-already-in-use') throw e;
    try { ({ user } = await signInWithEmailAndPassword(auth, v.email, v.password)); baru = false; }
    catch { throw ralat('Email ini sudah ada akaun (mungkin dari apps Taklimat Agensi). Daftar menggunakan kata laluan akaun itu, atau tekan "Lupa kata laluan" di halaman log masuk.'); }
    if ((await getDoc(d('eb_users', user.uid))).exists()) throw ralat('Anda sudah berdaftar. Sila log masuk.');
  }
  await buatProfil(user, v, baru);
}

// Cipta profil apps ebook untuk akaun Auth sedia ada
export async function buatProfil(user, v, buangJikaGagal = false) {
  const profil = {
    nama: v.nama, telefon: v.telefon, email: (user.email || v.email).toLowerCase(), ic: v.ic, jawatan: v.jawatan, agensi: v.agensi,
    role: 'peserta', akses: v.token && v.klien ? 'klien' : 'free', createdAt: ts(), updatedAt: ts(),
    ...(v.token ? { token: v.token, semakPilih: v.semakPilih || [], rujukOleh: v.rujukOleh || '' } : {}),
  };
  const cuba = async admin => {
    const b = writeBatch(fs);
    if (admin) b.set(d('eb_meta', 'admin'), { uid: user.uid, at: ts() });
    b.set(d('eb_users', user.uid), { ...profil, role: admin ? 'admin' : 'peserta' });
    b.set(d('eb_ic', v.ic), { uid: user.uid });
    if (!admin && v.token) b.update(d('eb_aktif', v.token), { guna: user.uid, gunaAt: ts() });
    await b.commit();
  };
  try {
    const meta = await getDoc(d('eb_meta', 'admin'));
    if (meta.exists() || v.token) await cuba(false);
    else { try { await cuba(true); } catch { await cuba(false); } }
  } catch (e) {
    // No. IC sudah dipunyai akaun lain
    const ic = await getDoc(d('eb_ic', v.ic)).catch(() => null);
    if (buangJikaGagal) await user.delete().catch(() => {});
    if (ic?.exists()) throw ralat('No. IC ini sudah didaftarkan. Sila log masuk, atau hubungi admin jika ini kesilapan.');
    throw e;
  }
}

export const getUser = async uid => data(await getDoc(d('eb_users', uid)));
export const kemasProfil = (uid, v) => updateDoc(d('eb_users', uid), { nama: v.nama, telefon: v.telefon, jawatan: v.jawatan, agensi: v.agensi, updatedAt: ts() });

// ---------- SEMAKAN (diisi penceramah, dikunci ikut No. IC) ----------
export const getSemakan = async ic => data(await getDoc(d('eb_semakan', ic)));
export const simpanSemakan = (ic, v, me) => setDoc(d('eb_semakan', ic), { ...v, ic, penceramah: me.nama, penceramahUid: me.id, updatedAt: ts() }, { merge: true });
export const simpanSpekar = (ic, spekar, me) => setDoc(d('eb_semakan', ic), { ic, spekar, spekarAt: ts(), penceramah: me.nama, penceramahUid: me.id, updatedAt: ts() }, { merge: true });
export const padamSemakan = ic => deleteDoc(d('eb_semakan', ic));
export const simpanCbm = (ic, cbm, me) => setDoc(d('eb_semakan', ic), { ic, cbm, cbmAt: ts(), penceramah: me.nama, penceramahUid: me.id, updatedAt: ts() }, { merge: true });
export const semuaSemakan = async () => (await getDocs(collection(fs, 'eb_semakan'))).docs.map(data);

// ---------- ADMIN: PESERTA ----------
export const semuaPeserta = async () => (await getDocs(collection(fs, 'eb_users'))).docs.map(data);
export const pesertaIkutIc = async ic => (await getDocs(query(collection(fs, 'eb_users'), where('ic', '==', ic)))).docs.map(data)[0] || null;
// akses: 'free' | 'klien' (klien takaful) | 'bayar' (RM999, sah 1 tahun dari tarikh rekod)
export function setAkses(uid, akses, me) {
  const v = { akses, aksesOleh: me.nama, aksesAt: ts(), aksesHingga: null, updatedAt: ts() };
  if (akses === 'bayar') { const t = new Date(); t.setFullYear(t.getFullYear() + 1); v.aksesHingga = Timestamp.fromDate(t); }
  return updateDoc(d('eb_users', uid), v);
}
export const setRole = (uid, role) => updateDoc(d('eb_users', uid), { role, updatedAt: ts() });
export async function padamPeserta(u) {
  const b = writeBatch(fs);
  b.delete(d('eb_users', u.id));
  b.delete(d('eb_ic', u.ic));
  await b.commit();
}

// ---------- EBOOK ----------
export const semuaEbook = async () => (await getDocs(collection(fs, 'eb_ebooks'))).docs.map(data)
  .sort((a, b) => (a.susunan ?? 99) - (b.susunan ?? 99) || String(a.tajuk).localeCompare(String(b.tajuk)));
export const getEbook = async id => data(await getDoc(d('eb_ebooks', id)));
export const getHalaman = async (id, n) => (await getDoc(d('eb_ebooks', id, 'hal', String(n)))).data()?.img || null;
export const kemasEbook = (id, v) => updateDoc(d('eb_ebooks', id), { ...v, updatedAt: ts() });

// Muat naik: dokumen ebook (siap:false) → setiap halaman → siap:true
export async function muatNaikEbook(meta, halaman, kemajuan) {
  const id = meta.id;
  await setDoc(d('eb_ebooks', id), { ...meta, siap: false, halaman: halaman.length, createdAt: ts(), updatedAt: ts() });
  for (let i = 0; i < halaman.length; i++) {
    await setDoc(d('eb_ebooks', id, 'hal', String(i + 1)), { img: halaman[i] });
    kemajuan?.(i + 1, halaman.length);
  }
  await updateDoc(d('eb_ebooks', id), { siap: true, updatedAt: ts() });
}
export async function padamEbook(e) {
  const n = Math.max(e.halaman || 0, 0);
  for (let i = 1; i <= n + 5; i += 20) {
    const b = writeBatch(fs);
    for (let j = i; j < i + 20; j++) b.delete(d('eb_ebooks', e.id, 'hal', String(j)));
    await b.commit();
  }
  await deleteDoc(d('eb_ebooks', e.id));
}

// ---------- Simpan Resit (hanya pemilik boleh baca/tulis) ----------
// eb_resit/{uid}/item/{id}  → meta (tahun, kategori, tarikh, amaun, untuk, catatan, halaman, bytes, arkib)
// eb_resit/{uid}/item/{id}/hal/{n} → { img: dataURL JPEG }
// eb_ruang/{uid} → { bytes } (jumlah ruang resit, untuk meter admin – tiada kandungan resit)
export const resitSenarai = async uid => (await getDocs(collection(fs, 'eb_resit', uid, 'item'))).docs.map(data)
  .sort((a, b) => String(b.tarikh).localeCompare(String(a.tarikh)));
export async function resitTambah(uid, meta, imej) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const bytes = imej.reduce((a, x) => a + x.length, 0);
  for (let i = 0; i < imej.length; i++) await setDoc(d('eb_resit', uid, 'item', id, 'hal', String(i + 1)), { img: imej[i] });
  await setDoc(d('eb_resit', uid, 'item', id), { ...meta, halaman: imej.length, bytes, arkib: false, createdAt: ts() });
  await setDoc(d('eb_ruang', uid), { bytes: increment(bytes), updatedAt: ts() }, { merge: true });
  return id;
}
export const resitKemas = (uid, id, v) => updateDoc(d('eb_resit', uid, 'item', id), v);
export async function resitImej(uid, r) {
  const out = [];
  for (let i = 1; i <= (r.halaman || 0); i++) { const x = (await getDoc(d('eb_resit', uid, 'item', r.id, 'hal', String(i)))).data()?.img; if (x) out.push(x); }
  return out;
}
async function buangImej(uid, r) {
  const b = writeBatch(fs);
  for (let i = 1; i <= (r.halaman || 0); i++) b.delete(d('eb_resit', uid, 'item', r.id, 'hal', String(i)));
  await b.commit();
  if (r.bytes && !r.arkib) await setDoc(d('eb_ruang', uid), { bytes: increment(-r.bytes), updatedAt: ts() }, { merge: true });
}
export async function resitPadam(uid, r) { await buangImej(uid, r); await deleteDoc(d('eb_resit', uid, 'item', r.id)); }
// Kosongkan gambar (selepas PDF dimuat turun), ringkasan kekal
export async function resitArkib(uid, senarai) {
  for (const r of senarai.filter(x => !x.arkib)) { await buangImej(uid, r); await updateDoc(d('eb_resit', uid, 'item', r.id), { arkib: true, halaman: 0, bytes: 0 }); }
}
export const ruangSemua = async () => (await getDocs(collection(fs, 'eb_ruang'))).docs.reduce((a, x) => a + (x.data().bytes || 0), 0);

// ---------- Tax Saya: maklumat peribadi kalkulator (pemilik sahaja) ----------
export async function taxSaya(uid) { return data(await getDoc(d('eb_taxsaya', uid))); }
export async function taxSayaSimpan(uid, v) { await setDoc(d('eb_taxsaya', uid), { ...v, updatedAt: ts() }); }

// ---------- Pendaftaran melalui QR (borang awam → kelulusan admin → pautan aktif) ----------
export const adaAdmin = async () => (await getDoc(d('eb_meta', 'admin'))).exists();
export async function hantarMohon(v) {
  try { await setDoc(d('eb_mohon', v.ic), { ...v, status: 'baru', createdAt: ts() }); }
  catch (e) { if (e.code === 'permission-denied') throw ralat('No. IC ini sudah menghantar borang. Sila hubungi penceramah / admin.'); throw e; }
}
export const senaraiMohon = async () => (await getDocs(collection(fs, 'eb_mohon'))).docs.map(data)
  .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
export const getMohon = async ic => data(await getDoc(d('eb_mohon', ic)));
const rawak = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
export async function luluskanMohon(m, me) {
  const token = rawak(24), b = writeBatch(fs);
  b.set(d('eb_aktif', token), { ic: m.ic, nama: m.nama, telefon: m.telefon, agensi: m.agensi, semak: m.semak || [], ref: m.ref || '', klien: !!m.klien, createdAt: ts() });
  b.update(d('eb_mohon', m.ic), { status: 'lulus', token, lulusOleh: me.nama, lulusAt: ts(), icDepan: deleteField(), icBelakang: deleteField() });
  await b.commit();
  return token;
}
// Tandakan borang sebagai klien takaful (akses penuh terus bila peserta aktifkan akaun)
export async function klienMohon(m, klien) {
  const b = writeBatch(fs);
  b.update(d('eb_mohon', m.ic), { klien });
  if (m.token) b.update(d('eb_aktif', m.token), { klien });
  await b.commit();
}
export const uidIc = async ic => (await getDoc(d('eb_ic', ic))).data()?.uid || null;
export const tolakMohon = ic => deleteDoc(d('eb_mohon', ic));
export const getAktif = async t => data(await getDoc(d('eb_aktif', t)));
export const buangSlipMohon = ic => updateDoc(d('eb_mohon', ic), { slip: deleteField() });
export const buangCbmMohon = ic => updateDoc(d('eb_mohon', ic), { cbmData: deleteField() });

// ---------- Perlindungan Saya: kalkulator jurang perlindungan (pemilik sahaja) ----------
export const lindung = async uid => data(await getDoc(d('eb_lindung', uid)));
export const lindungSimpan = (uid, v) => setDoc(d('eb_lindung', uid), { ...v, updatedAt: ts() });

// ---------- Pengumuman admin (banner di papan utama) ----------
export const pengumuman = async () => data(await getDoc(d('eb_meta', 'pengumuman')));
export const pengumumanSimpan = (v, me) => setDoc(d('eb_meta', 'pengumuman'), { ...v, oleh: me.nama, at: ts() });
export const pengumumanPadam = () => deleteDoc(d('eb_meta', 'pengumuman'));

// ---------- Ajak Rakan & Mata Ganjaran ----------
// eb_mata/{uid}/log/{id} → { jenis: 'rujuk' | 'tebus', mata (+30 / −kos), tahun, ... } (admin tulis, pemilik baca)
// eb_tebus/{id} → permintaan tebus hadiah oleh peserta; admin tanda 'serah' (mata ditolak)
export const mataLog = async uid => (await getDocs(collection(fs, 'eb_mata', uid, 'log'))).docs.map(data);
export async function beriMataRujuk(perujuk, rakan, me) {
  const ref = d('eb_mata', perujuk, 'log', 'rujuk_' + rakan);
  if ((await getDoc(ref)).exists()) return false;
  await setDoc(ref, { jenis: 'rujuk', mata: 30, tahun: new Date().getFullYear(), rakan, oleh: me.nama, at: ts() });
  return true;
}
export async function mintaTebus(v) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  await setDoc(d('eb_tebus', id), { ...v, status: 'minta', at: ts() });
  return id;
}
export const tebusSaya = async uid => (await getDocs(query(collection(fs, 'eb_tebus'), where('uid', '==', uid)))).docs.map(data);
export const semuaTebus = async () => (await getDocs(collection(fs, 'eb_tebus'))).docs.map(data);
export async function serahTebus(t, me) {
  const b = writeBatch(fs);
  b.set(d('eb_mata', t.uid, 'log', 'tebus_' + t.id), { jenis: 'tebus', mata: -t.mata, tahun: t.tahun, hadiah: t.hadiah, oleh: me.nama, at: ts() });
  b.update(d('eb_tebus', t.id), { status: 'serah', serahOleh: me.nama, serahAt: ts() });
  await b.commit();
}
export const batalTebus = id => deleteDoc(d('eb_tebus', id));

// ---------- Pencen Saya: maklumat kalkulator pencen (pemilik sahaja) ----------
export const pencen = async uid => data(await getDoc(d('eb_pencen', uid)));
export const pencenSimpan = (uid, v) => setDoc(d('eb_pencen', uid), { ...v, updatedAt: ts() });

// ---------- Bebas Hutang: tanda ebook dibaca + pelan kalkulator (pemilik sahaja) ----------
export const hutang = async uid => data(await getDoc(d('eb_hutang', uid)));
export const hutangSimpan = (uid, v) => setDoc(d('eb_hutang', uid), { ...v, updatedAt: ts() }, { merge: true });

// ---------- Polisi Takaful (admin isi; pemilik & admin baca) + maklumat ejen ----------
export const polisi = async uid => data(await getDoc(d('eb_polisi', uid)));
export const polisiSimpan = (uid, senarai, me) => setDoc(d('eb_polisi', uid), { senarai, oleh: me.nama, updatedAt: ts() });
export const ejen = async () => data(await getDoc(d('eb_meta', 'ejen')));
export const ejenSimpan = v => setDoc(d('eb_meta', 'ejen'), { ...v, at: ts() });
