// ============================================================
//  TETAPAN APPS EBOOK – ubah bahagian ini sahaja (lihat PANDUAN-EBOOK.md)
//  Firebase dikongsi dengan apps Taklimat Agensi (../firebase-config.js).
// ============================================================
window.EB_CONFIG = {
  namaApps: 'Financial Apps',
  penulis: 'Lukman Hakim',

  // Apps perancang kewangan (dibuka dalam apps ini untuk klien / yang sudah bayar)
  pautanRancang: 'https://lukmanhakimmlh.github.io/BIJAKKEWANGAN/',

  // Harga akses penuh 1 tahun (bukan klien takaful)
  harga: 999,
  // Pautan bayaran (cth bil ToyyibPay / Billplz / Stripe). Kosongkan jika tiada.
  pautanBayar: '',
  // No. WhatsApp untuk sahkan bayaran / jadi klien, format 60123456789. Kosongkan jika tiada.
  whatsapp: '60197784918',
  // No. WhatsApp untuk butang Mohon Pembiayaan Peribadi. Kosongkan = guna no. whatsapp di atas.
  whatsappBiaya: '601176089264',

  // Logo FWD Takaful (fail rasmi, cth 'logo-fwd.png' dalam folder ebook/). Kosong = tanda 'FWD' sementara.
  logoFwd: '',

  // Butang tambahan di papan utama (selepas "Apps Kewangan Anda").
  // Contoh: { ikon: '🧮', tajuk: 'Kalkulator', sub: 'Penerangan ringkas', href: 'https://…', kunci: true }
  // kunci: true = hanya klien takaful / bayar RM999.
  butang: [],
};
