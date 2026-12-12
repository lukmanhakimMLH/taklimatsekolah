// Fungsi dikongsi apps admin (ut-admin/) & apps klien (klien/). Ubah di sini sahaja.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, connectAuthEmulator } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, connectFirestoreEmulator } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

// No. IC → 12 digit sahaja (900101-01-1234 → 900101011234). Tidak sah → ''.
export const normIc = v => { const d = String(v || '').replace(/\D/g, ''); return d.length === 12 ? d : ''; };
// No. telefon → bentuk tempatan 01xxxxxxxx (+60 / 60 / tanpa 0 diterima).
export const normTel = v => {
  let d = String(v || '').replace(/\D/g, '');
  if (d.startsWith('60')) d = d.slice(1);
  else if (d.startsWith('1')) d = '0' + d;
  return d.length >= 9 && d.length <= 12 ? d : '';
};
// Akaun klien dalam Firebase Auth guna email rekaan dari No. IC.
// n = bilangan reset kata laluan oleh agent (akaun baru setiap kali reset).
export const DOMAIN = 'klien-ut.app';
export const emelKlien = (ic, n) => `${ic}${n ? '.' + n : ''}@${DOMAIN}`;

export function sambungFirebase(nama) {
  const qs = new URLSearchParams(location.search);
  const EMU = qs.has('emu');
  const FB = (window.TKL_CONFIG || {}).firebase || {};
  const app = initializeApp(EMU ? { apiKey: 'demo', projectId: qs.get('emu') || 'demo-tkl', authDomain: 'localhost' } : FB, nama);
  const auth = getAuth(app), fs = getFirestore(app);
  if (EMU) {
    connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    connectFirestoreEmulator(fs, 'localhost', 8080);
  }
  return { auth, fs, dikonfigur: EMU || !!FB.apiKey };
}

export function mesejRalat(e) {
  if (e && e.mesej) return e.mesej;
  return ({
    'auth/invalid-credential': 'IC / email atau kata laluan salah.', 'auth/wrong-password': 'Kata laluan salah.',
    'auth/user-not-found': 'Akaun tidak dijumpai.', 'auth/weak-password': 'Kata laluan sekurang-kurangnya 6 aksara.',
    'auth/invalid-email': 'Format email tidak sah.', 'auth/too-many-requests': 'Terlalu banyak cubaan. Cuba lagi sebentar.',
    'auth/network-request-failed': 'Tiada sambungan internet.', 'permission-denied': 'Tiada kebenaran untuk tindakan ini.',
    'unavailable': 'Tiada sambungan internet. Cuba lagi.',
  })[e?.code] || ('Ralat: ' + (e?.message || e));
}
