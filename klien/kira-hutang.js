// Kiraan DSR (nisbah khidmat hutang) & pelan langsai hutang (Snowball / Avalanche).
// Fungsi tulen – tiada DOM / Firebase – supaya mudah diuji.

const n = v => { const x = Number(String(v ?? '').replace(/,/g, '')); return isFinite(x) && x > 0 ? x : 0; };

// ---------------- DSR ----------------
// Jenis komitmen. kad: ansuran = 5% baki (min RM50, atau baki jika kurang).
export const JENIS_KOMITMEN = [
  { id: 'rumah', t: 'Pinjaman rumah' },
  { id: 'kereta', t: 'Pinjaman kereta' },
  { id: 'peribadi', t: 'Pinjaman peribadi (bank / koperasi)' },
  { id: 'ptptn', t: 'PTPTN' },
  { id: 'kad', t: 'Kad kredit' },
  { id: 'paylater', t: 'PayLater / BNPL' },
  { id: 'lain', t: 'Lain-lain' },
];
export const ansuranKad = baki => { const b = n(baki); return b ? Math.min(b, Math.max(50, b * 0.05)) : 0; };
export const ansuranKomitmen = r => r.jenis === 'kad' ? ansuranKad(r.baki) : n(r.ansuran);

// Ansuran pinjaman. flat: (pokok + pokok × kadar × tahun) ÷ bulan. berkurang: anuiti.
export function ansuranPinjaman(pokok, kadar, tahun, jenis = 'flat') {
  const P = n(pokok), r = n(kadar) / 100, N = Math.round(n(tahun) * 12);
  if (!P || !N) return 0;
  if (jenis === 'flat') return (P + P * r * n(tahun)) / N;
  const i = r / 12;
  return i ? P * i / (1 - Math.pow(1 + i, -N)) : P / N;
}
// Songsang: pokok maksimum untuk ansuran tertentu.
export function pokokMaks(ansuran, kadar, tahun, jenis = 'flat') {
  const A = n(ansuran), r = n(kadar) / 100, N = Math.round(n(tahun) * 12);
  if (!A || !N) return 0;
  if (jenis === 'flat') return A * N / (1 + r * n(tahun));
  const i = r / 12;
  return i ? A * (1 - Math.pow(1 + i, -N)) / i : A * N;
}

// Potongan wajib anggaran (pekerja): KWSP 11% (tiada jika berpencen), PERKESO 0.5% & SIP/EIS 0.2% (gaji ≤ RM6,000).
export function potonganWajib(kasar, pencen) {
  const g = n(kasar), siling = Math.min(g, 6000);
  const kwsp = pencen ? 0 : Math.ceil(g * 0.11), perkeso = Math.round(siling * 0.005 * 100) / 100, eis = Math.round(siling * 0.002 * 100) / 100;
  return { kwsp, perkeso, eis, jumlah: kwsp + perkeso + eis };
}

export const ZON_DSR = [
  { had: 40, t: 'Sihat', c: '#0f9d58' },
  { had: 60, t: 'Berhati-hati', c: '#e0a100' },
  { had: 70, t: 'Tinggi', c: '#ef6c00' },
  { had: Infinity, t: 'Sukar lulus', c: '#c62828' },
];
export const zonDsr = p => ZON_DSR.find(z => p < z.had);

export function kiraDsr(v) {
  const kasar = n(v.gaji) + n(v.elaun);
  const wajib = potonganWajib(kasar, !!v.pencen), pcb = n(v.pcb);
  const lain = v.lainMasuk ? n(v.lain) : 0;
  const bersih = Math.max(0, kasar - wajib.jumlah - pcb) + lain;
  const rows = (v.komitmen || []).map(r => ({ ...r, bulanan: ansuranKomitmen(r) }));
  const komitmen = rows.reduce((a, r) => a + r.bulanan, 0);
  const baru = v.baru && n(v.baru.amaun) ? ansuranPinjaman(v.baru.amaun, v.baru.kadar, v.baru.tahun, v.baru.jenis) : 0;
  const dsr = bersih ? komitmen / bersih * 100 : 0, dsrBaru = bersih ? (komitmen + baru) / bersih * 100 : 0;
  const dsrKasar = (kasar + lain) ? komitmen / (kasar + lain) * 100 : 0;
  const ruang = h => Math.max(0, bersih * h / 100 - komitmen);
  const p = v.baru || {}, kadar = n(p.kadar) || 4.5, tahun = n(p.tahun) || 10, jenis = p.jenis || 'flat';
  // Had potongan gaji penjawat awam: semua potongan ≤ 60% emolumen (gaji bersih ≥ 40%)
  const potongGaji = wajib.jumlah + pcb + rows.filter(r => r.potongGaji).reduce((a, r) => a + r.bulanan, 0);
  return {
    kasar, wajib, pcb, lain, bersih, rows, komitmen, baru, dsr, dsrBaru, dsrKasar,
    zon: zonDsr(dsr), zonBaru: zonDsr(dsrBaru),
    ruang60: ruang(60), ruang70: ruang(70),
    maks60: pokokMaks(ruang(60), kadar, tahun, jenis), maks70: pokokMaks(ruang(70), kadar, tahun, jenis), andaian: { kadar, tahun, jenis },
    potongGaji, potongGajiPct: kasar ? potongGaji / kasar * 100 : 0,
  };
}

// ---------------- SNOWBALL / AVALANCHE ----------------
// Kadar flat → kadar efektif anggaran (baki berkurang): EIR ≈ 2N × flat ÷ (N + 1), N = bilangan bulan.
export const kadarEfektif = (flat, tahun) => { const N = Math.round(n(tahun) * 12); return N ? 2 * N * n(flat) / (N + 1) : n(flat); };
export const kadarHutang = h => h.jenisKadar === 'flat' ? kadarEfektif(h.kadar, h.tempoh) : n(h.kadar);

const HAD_BULAN = 600; // 50 tahun

// kaedah: 'minimum' | 'snowball' | 'avalanche'
export function simulasi(hutang, { lebih = 0, sekali = 0, bulanSekali = 1, kaedah = 'avalanche' } = {}) {
  const H = hutang.map((h, i) => ({ i, nama: h.nama || `Hutang ${i + 1}`, baki: n(h.baki), kadar: kadarHutang(h), min: n(h.minimum), faedah: 0, selesai: null }))
    .filter(h => h.baki > 0);
  const extra = kaedah === 'minimum' ? 0 : n(lebih);
  const susun = () => {
    const aktif = H.filter(h => h.baki > 0.005);
    if (kaedah === 'snowball') aktif.sort((a, b) => a.baki - b.baki || b.kadar - a.kadar);
    else aktif.sort((a, b) => b.kadar - a.kadar || a.baki - b.baki);
    return aktif;
  };
  const jadual = [], baki = [H.reduce((a, h) => a + h.baki, 0)];
  let bulan = 0, faedah = 0, bayar = 0, tersekat = false;
  // Bajet bulanan tetap = jumlah minimum asal + duit lebih (minimum hutang yang selesai "bergolek")
  const bajet = H.reduce((a, h) => a + h.min, 0) + extra;
  while (H.some(h => h.baki > 0.005) && bulan < HAD_BULAN) {
    bulan++;
    const baris = { bulan, bayar: {}, baki: {} };
    for (const h of H) if (h.baki > 0.005) { const f = h.baki * h.kadar / 100 / 12; h.baki += f; h.faedah += f; faedah += f; }
    let duit = kaedah === 'minimum' ? Infinity : bajet + (kaedah !== 'minimum' && bulan === Math.max(1, Math.round(n(bulanSekali))) ? n(sekali) : 0);
    // 1) bayar minimum semua
    for (const h of H) if (h.baki > 0.005) {
      const b = Math.min(h.baki, h.min, duit); h.baki -= b; duit -= b; bayar += b; baris.bayar[h.i] = (baris.bayar[h.i] || 0) + b;
    }
    // 2) baki duit → hutang sasaran mengikut kaedah
    if (kaedah !== 'minimum') for (const h of susun()) {
      if (duit <= 0.005) break;
      const b = Math.min(h.baki, duit); h.baki -= b; duit -= b; bayar += b; baris.bayar[h.i] = (baris.bayar[h.i] || 0) + b;
    }
    for (const h of H) { if (h.baki <= 0.005 && h.selesai == null) { h.baki = 0; h.selesai = bulan; } baris.baki[h.i] = h.baki; }
    jadual.push(baris); baki.push(H.reduce((a, h) => a + h.baki, 0));
    if (bulan === 24 && baki[24] >= baki[0] - 0.01) { tersekat = true; break; } // bayaran tak cukup tampung faedah
  }
  const selesai = !H.some(h => h.baki > 0.005);
  return {
    kaedah, bulan: selesai ? bulan : null, faedah, bayar, tersekat: tersekat || !selesai, baki, jadual,
    susunan: [...H].filter(h => h.selesai).sort((a, b) => a.selesai - b.selesai).map(h => ({ nama: h.nama, bulan: h.selesai, faedah: h.faedah })),
    hutang: H,
  };
}

// Bandingkan tiga kaedah sekali gus
export function bandingHutang(hutang, opsyen) {
  const r = { minimum: simulasi(hutang, { ...opsyen, kaedah: 'minimum' }), snowball: simulasi(hutang, { ...opsyen, kaedah: 'snowball' }), avalanche: simulasi(hutang, { ...opsyen, kaedah: 'avalanche' }) };
  // Hutang yang minimumnya tak cukup bayar faedah bulan pertama
  r.amaran = hutang.filter(h => n(h.baki) && n(h.minimum) <= n(h.baki) * kadarHutang(h) / 100 / 12).map(h => h.nama || 'Hutang');
  return r;
}

// Bulan ke-k dari bulan semasa → "Mac 2027"
const BLN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
export function labelBulan(k, dari = new Date()) {
  const d = new Date(dari.getFullYear(), dari.getMonth() + k, 1);
  return `${BLN[d.getMonth()]} ${d.getFullYear()}`;
}
export const tempohTeks = b => b == null ? 'Tidak selesai' : `${Math.floor(b / 12) ? Math.floor(b / 12) + ' thn ' : ''}${b % 12 ? (b % 12) + ' bln' : ''}`.trim();
