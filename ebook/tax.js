// Data cukai pendapatan individu (pemastautin) – kemas kini setiap tahun selepas Belanjawan.
// Sumber: LHDN (hasil.gov.my) & Belanjawan 2026 / Akta Kewangan 2025. Sahkan had semasa e-Filing.
export const TT = 2026;
export const DISEMAK = 'Disemak Disember 2026 berdasarkan senarai LHDN TT2025 dan perubahan Belanjawan 2026.';

// [had atas pendapatan bercukai, kadar %]
export const KADAR = [
  [5000, 0], [20000, 1], [35000, 3], [50000, 6], [70000, 11], [100000, 19],
  [400000, 25], [600000, 26], [2000000, 28], [Infinity, 30],
];

export function kiraCukai(bercukai) {
  let baki = Math.max(0, bercukai), bawah = 0, cukai = 0;
  for (const [atas, k] of KADAR) {
    const lapis = Math.min(baki, atas - bawah);
    if (lapis <= 0) break;
    cukai += lapis * k / 100; baki -= lapis; bawah = atas;
  }
  return cukai;
}

// Pelepasan. resit: true = boleh simpan resit dalam "Simpan Resit".
// untuk: pilihan "untuk siapa" ketika upload resit.
export const PELEPASAN = [
  { id: 'individu', t: 'Individu & tanggungan', had: 9000, auto: true, d: 'Diberi automatik kepada setiap pembayar cukai pemastautin.' },
  { id: 'ibubapa', t: 'Perubatan ibu bapa / datuk nenek', had: 8000, resit: true, untuk: ['Ibu', 'Bapa', 'Datuk / nenek'],
    d: 'Rawatan perubatan, keperluan khas, penjagaan (penjaga / pusat jagaan), pemeriksaan penuh (sehingga RM1,000) dan vaksinasi.', dok: 'Resit hospital/klinik, invois pusat jagaan, sijil doktor.' },
  { id: 'oku_alat', t: 'Peralatan sokongan asas OKU', had: 6000, resit: true, untuk: ['Diri', 'Pasangan', 'Anak', 'Ibu bapa'],
    d: 'Kerusi roda, alat bantu pendengaran, mesin dialisis, kaki palsu dan seumpamanya untuk diri atau ahli keluarga OKU.', dok: 'Resit pembelian.' },
  { id: 'oku_diri', t: 'Individu OKU', had: 7000, auto: true, d: 'Tambahan jika anda berdaftar OKU dengan JKM.' },
  { id: 'pendidikan', t: 'Yuran pendidikan sendiri', had: 7000, resit: true,
    d: 'Pengajian peringkat ijazah sarjana / PhD (apa-apa bidang), atau diploma ke atas dalam bidang tertentu. Termasuk kursus peningkatan kemahiran diiktiraf (sehingga RM2,000).', dok: 'Resit yuran IPT / penganjur kursus.' },
  { id: 'perubatan', t: 'Perubatan diri, pasangan & anak', had: 10000, resit: true, untuk: ['Diri', 'Pasangan', 'Anak'],
    d: 'Penyakit serius, rawatan kesuburan, vaksinasi diluluskan KKM (RM1,000), pemeriksaan penuh / kesihatan mental (RM1,000), rawatan pergigian (RM1,000), penilaian & intervensi awal anak kurang upaya pembelajaran (RM10,000 mulai TT2026).', dok: 'Resit hospital/klinik/farmasi, laporan doktor.' },
  { id: 'gayahidup', t: 'Gaya hidup', had: 2500, resit: true,
    d: 'Buku / majalah / surat khabar, komputer / telefon pintar / tablet, langganan internet, yuran kursus kemahiran diri.', dok: 'Resit atau invois atas nama anda.' },
  { id: 'sukan', t: 'Gaya hidup sukan', had: 1000, resit: true, untuk: ['Diri', 'Pasangan', 'Anak', 'Ibu bapa'],
    d: 'Peralatan sukan, sewa / fi masuk fasiliti sukan, fi pertandingan, yuran gimnasium, latihan sukan.', dok: 'Resit kedai sukan / gim / penganjur.' },
  { id: 'penyusuan', t: 'Peralatan penyusuan ibu', had: 1000, resit: true,
    d: 'Pam susu, beg sejuk dan peralatan penyusuan untuk anak 2 tahun ke bawah. Sekali setiap 2 tahun.', dok: 'Resit pembelian.' },
  { id: 'taska', t: 'Yuran taska / tadika / pusat transit', had: 3000, resit: true, untuk: ['Anak'],
    d: 'Taska / tadika berdaftar. Mulai TT2026 termasuk pusat jagaan harian / transit berdaftar untuk anak sehingga 12 tahun.', dok: 'Resit yuran dengan no. pendaftaran pusat.' },
  { id: 'sspn', t: 'SSPN (simpanan bersih)', had: 8000, resit: true,
    d: 'Simpanan bersih dalam SSPN tahun semasa (simpanan tolak pengeluaran).', dok: 'Penyata SSPN tahunan.' },
  { id: 'pasangan', t: 'Pasangan / alimoni', had: 4000, auto: true, d: 'Jika pasangan tiada pendapatan atau memilih taksiran bersama.' },
  { id: 'anak', t: 'Anak', had: 2000, auto: true, d: 'RM2,000 seorang (bawah 18). Anak 18+ belajar diploma ke atas: RM8,000. Anak OKU: RM8,000 (+RM8,000 jika belajar).' },
  { id: 'insurans', t: 'Insurans hayat / takaful keluarga', had: 3000, resit: true, untuk: ['Diri', 'Pasangan', 'Anak'],
    d: 'Premium insurans hayat / takaful keluarga. Penjawat awam BERPENCEN: sehingga RM7,000 (tiada KWSP). Mulai TT2026 termasuk polisi anak.', dok: 'Penyata premium tahunan syarikat insurans / takaful.' },
  { id: 'kwsp', t: 'KWSP', had: 4000, auto: true, d: 'Caruman KWSP wajib / sukarela. Penjawat awam berpencen tidak mencarum KWSP.' },
  { id: 'prs', t: 'PRS / anuiti tertangguh', had: 3000, resit: true, d: 'Caruman Skim Persaraan Swasta (PRS) atau premium anuiti tertangguh.', dok: 'Penyata PRS / syarikat insurans.' },
  { id: 'insurans_med', t: 'Insurans pendidikan & perubatan', had: 4000, resit: true, untuk: ['Diri', 'Pasangan', 'Anak'],
    d: 'Premium insurans / takaful pendidikan atau perubatan.', dok: 'Penyata premium tahunan.' },
  { id: 'perkeso', t: 'PERKESO', had: 350, resit: true, d: 'Caruman PERKESO / SIP pekerja.', dok: 'Slip gaji / penyata PERKESO.' },
  { id: 'hijau', t: 'Pengecasan EV, kompos, CCTV rumah', had: 2500, resit: true,
    d: 'Pemasangan / sewa / langganan pengecas EV, mesin kompos. Mulai TT2026: pengisar sisa makanan & CCTV rumah (bukan langganan).', dok: 'Resit / invois pembelian & pemasangan.' },
  { id: 'rumah', t: 'Faedah pinjaman rumah pertama', had: 7000, resit: true,
    d: 'Faedah pinjaman rumah kediaman pertama (SPA 2025–2027). RM7,000 jika harga ≤ RM500,000; RM5,000 jika RM500,001–RM750,000.', dok: 'Penyata faedah pinjaman bank & SPA.' },
  { id: 'pelancongan', t: 'Pelancongan domestik (TT2026 sahaja)', had: 1000, resit: true,
    d: 'Fi masuk tarikan pelancongan dan program kebudayaan / kesenian dalam negara.', dok: 'Tiket / resit fi masuk.' },
  // rebat & potongan (bukan pelepasan)
  { id: 'zakat', t: 'Zakat / fitrah', rebat: true, resit: true, d: 'REBAT: tolak terus daripada cukai, ringgit demi ringgit (had: jumlah cukai).', dok: 'Resit zakat rasmi / potongan gaji.' },
  { id: 'derma', t: 'Derma / sumbangan', potongan: true, resit: true, d: 'POTONGAN: derma kepada badan / institusi yang diluluskan LHDN (had 10% pendapatan agregat).', dok: 'Resit rasmi dengan no. kelulusan LHDN.' },
  { id: 'lain', t: 'Lain-lain', resit: true, d: 'Resit lain yang mungkin diperlukan.' },
];
export const KATEGORI_RESIT = PELEPASAN.filter(p => p.resit);
export const katResit = id => PELEPASAN.find(p => p.id === id) || PELEPASAN.find(p => p.id === 'lain');

// Kalkulator: v = input borang (RM setahun kecuali gaji/elaun bulanan)
export function kalkulator(v) {
  const n = k => Math.max(0, Number(v[k]) || 0);
  const kasar = (n('gaji') + n('elaun')) * 12 + n('bonus');
  const pencen = !!v.pencen;
  const kwsp = pencen ? 0 : Math.min(4000, v.kwsp !== undefined && v.kwsp !== '' ? n('kwsp') : n('gaji') * 12 * 0.11);
  const L = [
    ['Individu', 9000],
    ['Pasangan', v.pasangan ? 4000 : 0],
    ['Anak bawah 18', n('anak') * 2000],
    ['Anak belajar diploma ke atas', n('anakIpt') * 8000],
    ['KWSP', kwsp],
    ['Insurans hayat / takaful', Math.min(pencen ? 7000 : 3000, n('insurans'))],
    ['Insurans pendidikan & perubatan', Math.min(4000, n('insurans_med'))],
    ['Perubatan diri / keluarga', Math.min(10000, n('perubatan'))],
    ['Perubatan ibu bapa', Math.min(8000, n('ibubapa'))],
    ['Gaya hidup', Math.min(2500, n('gayahidup'))],
    ['Sukan', Math.min(1000, n('sukan'))],
    ['Yuran pendidikan sendiri', Math.min(7000, n('pendidikan'))],
    ['Taska / tadika', Math.min(3000, n('taska'))],
    ['SSPN', Math.min(8000, n('sspn'))],
    ['PRS', Math.min(3000, n('prs'))],
    ['PERKESO', Math.min(350, n('perkeso'))],
    ['Lain-lain pelepasan', n('lain')],
  ].filter(x => x[1] > 0);
  const pelepasan = L.reduce((a, x) => a + x[1], 0);
  const derma = Math.min(kasar * 0.1, n('derma'));
  const bercukai = Math.max(0, kasar - derma - pelepasan);
  const sebelumRebat = kiraCukai(bercukai);
  const rebatDiri = bercukai <= 35000 ? Math.min(400 + (v.pasangan ? 400 : 0), sebelumRebat) : 0;
  const zakat = Math.min(n('zakat'), Math.max(0, sebelumRebat - rebatDiri));
  const cukai = Math.max(0, sebelumRebat - rebatDiri - zakat);
  // tanpa pelepasan selain individu & tanpa zakat (untuk "jimat")
  const asas = Math.max(0, kasar - 9000), cAsas = kiraCukai(asas), cukaiAsas = Math.max(0, cAsas - (asas <= 35000 ? Math.min(400, cAsas) : 0));
  const kadarTertinggi = (KADAR.find(([a]) => bercukai <= a) || KADAR.at(-1))[1];
  return { kasar, L, pelepasan, derma, bercukai, sebelumRebat, rebatDiri, zakat, cukai, sebulan: cukai / 12,
    efektif: kasar ? cukai / kasar * 100 : 0, jimat: Math.max(0, cukaiAsas - cukai), kadarTertinggi };
}
