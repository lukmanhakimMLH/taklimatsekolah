// Pelan langsai hutang: Snowball / Avalanche / bayar minimum. Fungsi tulen (tiada DOM / Firebase).
// Diambil daripada klien/kira-hutang.js.

const n = v => { const x = Number(String(v ?? '').replace(/,/g, '')); return isFinite(x) && x > 0 ? x : 0; };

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
