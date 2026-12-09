// Senarai asal manfaat organisasi SPEKAR (ikut kod ANGKASA).
// Semua bermula "disahkan: false" → TIDAK dipaparkan kepada peserta sehingga admin sahkan
// di halaman Admin → Manfaat (pindaan admin disimpan dalam Firestore eb_manfaat/{kod}).
// khairat: true → dikira dalam amaran "perlindungan bertindih".
const KGMMB = {
  ringkas: 'Kesatuan Guru-Guru Melayu Malaysia Barat (KGMMB)', khairat: true,
  manfaat: [
    'Khairat kematian ahli (dokumen lama: RM1,000, yuran kebajikan RM4/bulan)',
    'Tabung kebajikan ahli',
    'Perwakilan & perlindungan hak guru sebagai kesatuan sekerja',
  ],
  sumber: 'https://123dok.com/article/kesatuan-guru-guru-melayu-malaysia-barat-kgmmb.q02v6evy',
  disahkan: false,
};
const KOP_KGMMB = {
  ringkas: 'Koperasi KGMMB Berhad', khairat: false,
  manfaat: [
    'Dividen tahunan atas modal syer (simpanan anda sendiri)',
    'Tabung Pendidikan & Kebajikan Ahli (TPKA) sejak 2014',
    'Geran pendidikan ahli / pasangan (cth RM1,500 untuk PhD)',
    'Kemudahan pembiayaan anggota',
  ],
  sumber: 'https://kopkgmmbwakilkhairil.blogspot.com/',
  disahkan: false,
};
const NUTP = {
  ringkas: 'Kesatuan Perkhidmatan Perguruan Kebangsaan (NUTP)', khairat: false,
  manfaat: [
    'Tabung kebajikan: RM2,000 kepada ahli yang menghidap penyakit kritikal',
    'Perwakilan & perlindungan hak guru sebagai kesatuan sekerja',
  ],
  sumber: 'https://www.utusan.com.my/nasional/2023/11/ramai-guru-hidapi-masalah-jantung-barah/',
  disahkan: false,
};
export const MANFAAT_ASAL = {
  BL588: KGMMB,
  B0226: KOP_KGMMB,
  B0366: KOP_KGMMB,
  BL717: {
    ringkas: 'Yayasan Guru Malaysia Berhad (YGMB)', khairat: true,
    manfaat: [
      'Khairat kematian ahli (nilai ikut skim; laporan media sehingga ~RM52,000)',
      'Manfaat hilang upaya (kemalangan atau sebab lain)',
      'Elaun hospital',
      'Bantuan bencana',
      'Hadiah kelahiran & persaraan',
      'Pasangan & anak boleh dilindungi (Skim Sejahtera / Kasih)',
    ],
    sumber: 'https://ygmb.com.my/ahli-skim-sejahtera',
    disahkan: false,
  },
  BL504: NUTP, AL533: NUTP, BL606: NUTP,
  BL533: { ringkas: 'Persatuan Khairat Kematian dan Kebajikan Am Islam', khairat: true, manfaat: [], sumber: '', disahkan: false },
};
