// Video kartun "Cara guna kalkulator Rancang Bebas Hutang" – animasi HTML/SVG/CSS dalam apps (tiada fail video).
// Kak Aina bimbing klien langkah demi langkah. Sari kata sentiasa dipapar; suara (speechSynthesis) jika telefon ada suara Melayu.
import { AINA } from './ebook-hutang.js';

const taip = (t, lewat = 0) => `<span class="vt" data-taip="${t}" data-lewat="${lewat}"></span>`;
const medan = (label, isi, lewat, cls = '') => `<div class="vm ${cls}"><small>${label}</small><div class="vi">${taip(isi, lewat)}<i class="kursor"></i></div></div>`;
const jari = (cls = '') => `<div class="vjari ${cls}">👆</div>`;

// Setiap babak: d = tempoh (ms), cap = sari kata/suara, h = isi pentas
const BABAK = [
  { d: 6500, cap: 'Assalamualaikum! Saya Kak Aina. Jom saya tunjuk cara guna kalkulator ni. Satu minit je!', h: `
    <div class="vb-intro"><div class="vwatak lambai">${AINA({ s: 120 })}</div>
      <div class="vjudul"><b>Rancang Bebas Hutang</b><span>Cara guna dalam 1 minit</span></div></div>` },
  { d: 7500, cap: 'Mula-mula, sediakan penyata semua hutang anda. Kita perlukan baki, kadar faedah dan bayaran minimum.', h: `
    <div class="vb-sedia">
      <div class="vkertas k1"><b>Kad kredit</b><span>Baki: RM3,000</span><span>Kadar: 18%</span><span>Min: RM150</span></div>
      <div class="vkertas k2"><b>PTPTN</b><span>Baki: RM9,000</span><span>Kadar: 1%</span><span>Min: RM150</span></div>
      <div class="vkertas k3"><b>Pinjaman peribadi</b><span>Baki: RM12,000</span><span>Kadar: 8% flat</span><span>Min: RM300</span></div>
      <div class="vwatak kecil kanan">${AINA({ s: 70 })}</div></div>` },
  { d: 8000, cap: 'Langkah satu: tulis nama hutang dan baki semasa. Contohnya, kad kredit, tiga ribu ringgit.', h: `
    <div class="vb-borang"><div class="vtag">Langkah 1</div>
      <div class="vbaris">${medan('Nama hutang', 'Kad kredit', 600, 'lebar')}<div class="vdua">${medan('Baki semasa (RM)', '3000', 2600, 'sorot')}${medan('Bayaran minimum (RM)', '', 0)}</div></div>
      ${jari('j-baki')}</div>` },
  { d: 8000, cap: 'Langkah dua: isi bayaran minimum sebulan dan kadar faedah setahun. Ada dalam penyata bank.', h: `
    <div class="vb-borang"><div class="vtag">Langkah 2</div>
      <div class="vbaris"><div class="vdua"><div class="vm"><small>Baki semasa (RM)</small><div class="vi">3000</div></div>${medan('Bayaran minimum (RM)', '150', 500, 'sorot')}</div>
        <div class="vdua">${medan('Kadar setahun (%)', '18', 3000, 'sorot2')}<div class="vm"><small>Jenis kadar</small><div class="vi">Baki berkurang ▾</div></div></div></div></div>` },
  { d: 9000, cap: 'Pilih jenis kadar. Kad kredit dan rumah, baki berkurang. Pinjaman peribadi dan kereta, biasanya flat. Untuk flat, isi tempoh pinjaman.', h: `
    <div class="vb-jenis">
      <div class="vpilih p1"><span>💳 🏠</span><b>Baki berkurang</b><small>kad kredit, rumah</small></div>
      <div class="vpilih p2"><span>🚗 🏦</span><b>Flat</b><small>peribadi, kereta → isi tempoh (tahun)</small></div>
      <div class="vwatak kecil kiri">${AINA({ s: 64 })}</div></div>` },
  { d: 7500, cap: 'Ada banyak hutang? Tekan Tambah hutang, dan ulang untuk setiap satu.', h: `
    <div class="vb-tambah">
      <div class="vrow r1">💳 Kad kredit <b>RM3,000</b></div><div class="vrow r2">🎓 PTPTN <b>RM9,000</b></div><div class="vrow r3">🏦 Pinjaman peribadi <b>RM12,000</b></div>
      <div class="vbtn">＋ Tambah hutang</div>${jari('j-tambah')}</div>` },
  { d: 8500, cap: 'Langkah tiga: berapa duit lebih anda boleh tambah setiap bulan? Ada bonus atau duit raya? Masukkan sebagai duit sekali gus.', h: `
    <div class="vb-borang"><div class="vtag">Langkah 3</div>
      <div class="vbaris">${medan('Duit lebih setiap bulan (RM)', '200', 600, 'lebar sorot')}<div class="vdua">${medan('Duit sekali gus (RM)', '1000', 3400, 'sorot2')}${medan('Masuk bulan ke-', '4', 5200)}</div></div>
      <div class="vsyiling"><i>🪙</i><i>🪙</i><i>🪙</i></div></div>` },
  { d: 9500, cap: 'Siap! Kalkulator terus kira tarikh anda bebas hutang, dan banding bayar minimum, Snowball dan Avalanche.', h: `
    <div class="vb-hasil"><div class="vkad"><small>Bebas hutang dengan ⛰️ Avalanche</small><b>Jun 2029</b><span>2 thn 6 bln lagi · faedah RM1,537</span></div>
      <div class="vjadual"><div><span>Minimum</span><b>62 bln</b></div><div class="on"><span>❄️ Snowball</span><b>30 bln</b></div><div class="on2"><span>⛰️ Avalanche</span><b>30 bln</b></div></div></div>` },
  { d: 8000, cap: 'Tekan Snowball atau Avalanche untuk tukar kaedah. Lihat susunan hutang mana habis dahulu, graf, dan jadual bulanan.', h: `
    <div class="vb-tukar"><div class="vseg"><span class="a">❄️ Snowball</span><span class="b">⛰️ Avalanche</span></div>
      <ol class="vsusun"><li><i>1</i>PayLater <b>Bulan 2</b></li><li><i>2</i>Kad kredit <b>Bulan 9</b></li><li><i>3</i>PTPTN <b>Bulan 22</b></li></ol>${jari('j-seg')}</div>` },
  { d: 7000, cap: 'Semua disimpan automatik, dan hanya anda boleh lihat. Selamat merancang, semoga cepat bebas hutang!', h: `
    <div class="vb-intro"><div class="vwatak lompat">${AINA({ s: 120 })}</div>
      <div class="vjudul"><b>Jom mula! 🎉</b><span>🔒 Data disimpan & hanya anda boleh lihat</span></div><div class="vconfetti">${'<i></i>'.repeat(14)}</div></div>` },
];
const JUMLAH = BABAK.reduce((a, b) => a + b.d, 0);
const mmss = ms => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export const videoHtml = () => `
<div class="vh" data-vh>
  <div class="vh-pentas">
    <div class="vh-babak"></div>
    <div class="vh-poster"><div class="vwatak">${AINA({ s: 96 })}</div><button class="vh-main" data-vh-act="main" aria-label="Main video">▶</button>
      <b>Cara guna kalkulator</b><span>Video kartun · ${mmss(JUMLAH)}</span></div>
    <div class="vh-cap"></div>
  </div>
  <div class="vh-kawal">
    <button data-vh-act="togol" aria-label="Main / jeda">▶</button>
    <div class="vh-bar" data-vh-act="lompat"><i></i>${BABAK.map((b, i) => `<s style="left:${BABAK.slice(0, i).reduce((a, x) => a + x.d, 0) / JUMLAH * 100}%"></s>`).join('')}</div>
    <span class="vh-masa">0:00 / ${mmss(JUMLAH)}</span>
    <button data-vh-act="suara" class="vh-suara" aria-label="Suara" hidden>🔈</button>
  </div>
</div>`;

export function pasangVideo(root) {
  const el = root.querySelector('[data-vh]'); if (!el || el.dataset.siap) return;
  el.dataset.siap = 1;
  const pentas = el.querySelector('.vh-babak'), cap = el.querySelector('.vh-cap'), bar = el.querySelector('.vh-bar i'),
    masa = el.querySelector('.vh-masa'), togol = el.querySelector('[data-vh-act=togol]'), btnSuara = el.querySelector('.vh-suara');
  let t = 0, main = false, last = 0, idx = -1, raf = 0, timers = [], suara = false;
  const synth = window.speechSynthesis;
  const pilihSuara = () => synth?.getVoices().find(v => /^ms/i.test(v.lang)) || synth?.getVoices().find(v => /^id/i.test(v.lang));
  const semakSuara = () => { if (pilihSuara()) btnSuara.hidden = false; };
  if (synth) { semakSuara(); synth.addEventListener?.('voiceschanged', semakSuara); }
  const cakap = teks => { if (!suara || !synth) return; synth.cancel(); const u = new SpeechSynthesisUtterance(teks); const v = pilihSuara(); if (v) { u.voice = v; u.lang = v.lang; } u.rate = 1.02; synth.speak(u); };
  const mulaBabak = (i, dalam = 0) => {
    timers.forEach(clearTimeout); timers = [];
    idx = i; const b = BABAK[i];
    pentas.innerHTML = `<div class="vs vs-${i}">${b.h}</div>`;
    cap.textContent = b.cap;
    if (dalam < 400) cakap(b.cap); else synth?.cancel();
    pentas.querySelectorAll('[data-taip]').forEach(s => {
      const teks = s.dataset.taip, mula = Number(s.dataset.lewat) - dalam;
      [...teks].forEach((c, k) => { const w = mula + k * 140; if (w <= 0) s.textContent += c; else timers.push(setTimeout(() => { if (main) s.textContent += c; }, w)); });
    });
    if (dalam > 0) pentas.querySelectorAll('.vs *').forEach(x => x.style.animationDelay = `-${dalam}ms`);
  };
  const babakPada = ms => { let a = 0; for (let i = 0; i < BABAK.length; i++) { if (ms < a + BABAK[i].d) return [i, ms - a]; a += BABAK[i].d; } return [BABAK.length - 1, BABAK.at(-1).d]; };
  const kemas = () => { bar.style.width = `${t / JUMLAH * 100}%`; masa.textContent = `${mmss(t)} / ${mmss(JUMLAH)}`; };
  const langkah = now => {
    if (!main) return;
    t += now - last; last = now;
    if (t >= JUMLAH) { t = JUMLAH; kemas(); henti(true); return; }
    const [i, dalam] = babakPada(t); if (i !== idx) mulaBabak(i, dalam);
    kemas(); raf = requestAnimationFrame(langkah);
  };
  const mula = () => {
    if (t >= JUMLAH) { t = 0; idx = -1; }
    el.classList.add('jalan'); el.classList.remove('jeda', 'tamat'); main = true; togol.textContent = '❚❚';
    const [i, dalam] = babakPada(t); if (i !== idx || el.dataset.jeda) mulaBabak(i, dalam); delete el.dataset.jeda;
    last = performance.now(); raf = requestAnimationFrame(langkah);
  };
  const henti = (tamat = false) => {
    main = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); synth?.cancel(); togol.textContent = tamat ? '↻' : '▶';
    el.classList.add(tamat ? 'tamat' : 'jeda'); el.dataset.jeda = 1;
    if (tamat) el.classList.remove('jalan');
  };
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-vh-act]')?.dataset.vhAct;
    if (a === 'main' || (a === 'togol' && !main)) mula();
    else if (a === 'togol') henti();
    else if (a === 'suara') { suara = !suara; btnSuara.textContent = suara ? '🔊' : '🔈'; if (suara && main) cakap(BABAK[idx].cap); else synth?.cancel(); }
    else if (a === 'lompat') { const r = e.currentTarget.querySelector('.vh-bar').getBoundingClientRect(); t = Math.max(0, Math.min(JUMLAH - 1, (e.clientX - r.left) / r.width * JUMLAH)); idx = -1; kemas(); if (main) { const [i, d] = babakPada(t); mulaBabak(i, d); } else mula(); }
    else if (e.target.closest('.vh-pentas') && el.classList.contains('jalan')) main ? henti() : mula();
  });
  // berhenti bila keluar dari halaman
  const hilang = new MutationObserver(() => { if (!document.body.contains(el)) { henti(); hilang.disconnect(); } });
  hilang.observe(document.body, { childList: true, subtree: true });
}
