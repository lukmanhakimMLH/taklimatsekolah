# Panduan – Financial Apps (Ebook Peserta Taklimat)

Apps untuk peserta taklimat penjawat awam. Pautan: **https://lukmanhakimmlh.github.io/taklimatsekolah/ebook/**

Guna **projek Firebase yang sama** dengan apps Taklimat Agensi (`qaizer-taklimat`). Data disimpan dalam koleksi `eb_*` – tidak bertembung.

## Aliran

1. Taklimat → peserta buka pautan → **Daftar** (Nama, No. tel, Email, No. IC, Jawatan, Agensi).
2. Penceramah buat **semakan gaji** (Admin → *+ Semakan* → masukkan No. IC). Boleh dibuat sebelum atau selepas peserta daftar – dipadankan melalui No. IC.
3. Selepas semakan direkod → **ebook percuma dibuka** + **Detail Semakan** dipapar.
4. Ebook premium & **Rancang Kewangan** dikunci → mesej *"Maaf anda belum subscribe mana-mana plan takaful lagi…"*.
5. Admin buka akses penuh: **Jadikan KLIEN TAKAFUL** (tiada had masa) atau **Rekod bayaran RM999** (sah 1 tahun, kemudian dikunci semula automatik).

## Pasang (sekali sahaja, ~5 minit)

1. **Kemas kini peraturan Firestore**: Firebase Console → Firestore Database → **Rules** → padam semua → tampal isi [`../firestore.rules`](../firestore.rules) → **Publish**.
   (Fail ini sudah mengandungi peraturan apps Taklimat Agensi + apps ebook.)
2. Buka pautan apps → **Daftar dahulu**. **Orang pertama yang daftar = ADMIN.** Pastikan anda daftar sebelum kongsi pautan.
3. Admin → tab **Ebook** → pilih fail PDF (boleh pilih banyak serentak) → tanda *PERCUMA* untuk ebook percuma → **Muat naik**.
   - Muat naik ebook percuma dahulu (tanda kotak), kemudian ebook premium (tanpa tanda).
   - Biarkan halaman terbuka sehingga siap (≈1–2 minit setiap ebook).
4. Isi `config.js`:
   - `whatsapp`: no. WhatsApp anda (cth `60123456789`) – butang "subscribe plan takaful" & "bayar RM999" akan buka WhatsApp dengan mesej siap.
   - `pautanBayar`: (pilihan) pautan bil ToyyibPay / Billplz untuk RM999.
5. Lantik penceramah lain: minta mereka daftar → Admin → klik nama → Peranan → **penceramah**.

## Semakan CBM & Laporan bergambar

- Admin → **+ Semakan** → No. IC → borang **3 · CBM**: tarikh laporan, skor (atau sebab tiada skor), enquiry, SAA, dan setiap pinjaman (Section 3). Conduct ditaip 12 nombor, kiri = bulan terkini, cth `0 0 1 2 0 0 0 0 0 0 0 0` (guna `-` jika kotak kosong). Laporan CBM asal **tidak disimpan**.
- Peserta nampak kotak **3 · Semakan CBM Anda** (meter skor) dan laporan 4 muka. Kotak **2 · SPEKAR** pula membuka laporan 4 muka.
- Laporan dibaca **dalam apps sahaja** (tiada fail PDF, tiada muat turun, tera air nama pembaca). Encik/Puan ditentukan dari digit akhir IC (ganjil = Encik, genap = Puan).
- Butang **Pratonton laporan** di halaman semakan admin.

## Pendaftaran melalui QR (daftar terbuka ditutup)
1. Admin → **Kelulusan** → **📱 QR & pautan borang** → muat turun QR (PNG) dan cetak / tayang semasa taklimat.
2. Peserta imbas QR → isi nama, IC, telefon, agensi → tanda semakan (Gaji / SPEKAR / CBM) → upload IC depan & belakang (+ slip gaji jika tanda Gaji, PDF CBM pilihan) → persetujuan + tandatangan jari.
3. Admin → **Kelulusan** → buka borang → **LULUSKAN** → tekan **📲 Hantar melalui WhatsApp** (pautan pengaktifan, sekali guna).
4. Peserta buka pautan → isi jawatan, email & kata laluan → terus masuk.
- Gambar IC dipadam sebaik diluluskan. Slip gaji dipadam selepas Semakan Gaji disimpan; data CBM borang dipadam selepas borang CBM disimpan (butang "Isi dari borang QR peserta"). Tandatangan & persetujuan disimpan sebagai bukti.
- Hanya **admin** boleh lihat borang (`eb_mohon`). Satu IC hanya boleh hantar sekali (Tolak = padam, peserta boleh hantar semula).
- Akaun sedia ada tidak terjejas. Halaman `#/daftar` hanya dibuka jika belum ada admin.

## Mohon Pembiayaan & Pasang Apps
- Butang **💰 Mohon Pembiayaan Peribadi** (percuma) membuka WhatsApp `whatsapp` dalam `config.js` dengan nama, 4 digit akhir IC & agensi.
- Logo **Perisai Emas** (`icon.svg`, `icon-192/512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`), nama ikon "Bijak Kewangan", skrin pembuka hitam-emas. Peserta nampak kad "Pasang di telefon" (Android: satu tekan; iPhone: Kongsi → Add to Home Screen).

## Susunan dashboard
Ebook Percuma → Polisi Takaful FWD → **⭐ Premium Akses** (status akses / popup cara dapat akses) → Apps Kewangan Anda → Info Tax | Simpan Resit → Tax Saya → **📚 Buku Digital Premium** (`#/premium`, senarai semua ebook premium). Semua butang nampak; akaun percuma dapat popup kunci bila klik.

## Info Tax, Kalkulator & Simpan Resit (akses penuh sahaja)
- **Info Tax** (`#/tax`): cara kira cukai, jadual kadar, semua pelepasan TT2026 (had + dokumen), rebat, tarikh e-Filing. Data dalam `ebook/tax.js` – **semak & kemas kini setiap tahun selepas Bajet** (`TT`, `KADAR`, `PELEPASAN`).
- **Tax Saya** (`#/tax-saya`): kalkulator cukai peribadi. Gaji, bonus, pencen, pasangan & anak **disimpan dalam akaun** (`eb_taxsaya/{uid}`, pemilik sahaja). Jumlah resit TT semasa **diimport automatik** ke ruang pelepasan (amaun melebihi had dikira ikut had). Anggaran sahaja.
- **Simpan Resit** (`#/resit`): peserta upload JPEG/PNG/PDF + pilih kategori. Fail dimampatkan ke JPEG (~150–400 KB/muka) dan disimpan dalam Firestore `eb_resit/{uid}` – **hanya pemilik boleh baca** (admin/penceramah pun tidak).
- **Buku Resit PDF**: dijana dalam telefon (ringkasan kategori + semua resit setahun dalam satu PDF) → muat turun / simpan ke Drive.
- **Arkib**: selepas e-Filing, peserta muat turun PDF tahun lepas → "kosongkan" → gambar dipadam dari server, ringkasan kekal. Admin nampak meter ruang di `#/admin` (pelan percuma 1 GB; jika hampir penuh naik taraf ke Blaze).
- Rules baharu: `eb_resit`, `eb_ruang`, `eb_taxsaya` – **publish semula `firestore.rules`** di Firebase Console.

## Langkah Seterusnya, Perlindungan Saya & Banner (Fasa 2)

- **🧭 Langkah Seterusnya Anda** (di atas Semakan Gaji): 3 tindakan teratas ikut peraturan tetap: semakan belum siap → gaji MERAH (baca ebook) → CBM ada tunggakan/tindakan (WhatsApp) → gaji MERAH/KUNING (mohon pembiayaan) → kira perlindungan → jurang > RM100k (FWD) → tiada resit tahun ini → belum isi Tax Saya → akaun percuma (Premium) → ebook percuma belum dibaca.
- **🛡️ Perlindungan Saya** (premium, `#/perlindungan`): Keperluan = gaji setahun × 70% × tahun disara (sehingga anak bongsu 21 tahun, 5–20 tahun; 5 tahun jika ada tanggungan tanpa anak) + baki hutang (automatik dari CBM, tolak akaun penjamin) + RM50,000 × anak + RM10,000. Jurang = keperluan − perlindungan sedia ada − simpanan. Disimpan dalam `eb_lindung/{uid}` (pemilik sahaja). Butang FWD → WhatsApp dengan angka jurang.
- **Banner** (satu pada satu masa, paling atas): pengumuman admin → Premium Akses tamat ≤ 30 hari → e-Filing (1 Mac – 15 Mei) → *(Fasa 3: mata hampir luput)* → tiada resit baharu 30 hari → arkib resit tahun lepas (Jun – Dis). Butang ✕ menyembunyikan untuk sesi itu sahaja; muncul semula bila apps dibuka lagi.
- **Admin → Info**: tulis pengumuman (tajuk, teks, pautan `https://` atau `#/…`, tarikh tamat). Disimpan di `eb_meta/pengumuman`.
- Rules baharu: `eb_lindung`, `eb_meta/pengumuman` – **publish semula `firestore.rules`**.

## Ajak Rakan & Mata Ganjaran (Fasa 3)

- Setiap peserta ada **pautan rujukan** (`#/borang?ref=KOD`, kod = 10 aksara awal uid) di `#/ganjaran`, dengan butang Kongsi WhatsApp / Salin.
- Rakan daftar melalui pautan → profil rakan simpan `rujukOleh`. Admin nampak "Dirujuk oleh" pada profil.
- Bila admin jadikan rakan itu **KLIEN TAKAFUL** atau **rekod bayaran RM999**, perujuk dapat **+30 mata** secara automatik (`eb_mata/{uid}/log/rujuk_{rakan}` – satu rakan sekali sahaja).
- Mata ikut tahun kalendar, luput 31 Dis, tiada bawa ke hadapan. Banner "mata luput" muncul 1 Okt – 31 Dis.
- Hadiah: Tumbler 30, Beg Luggage 100, Gold Bar 0.25 g 250, Gold Bar 0.5 g 500 (OroDesign). Peserta tekan Tebus → rekod `eb_tebus` + WhatsApp kepada anda.
- **Admin → Mata**: senarai tebusan menunggu (dengan baki mata), butang ✅ Diserahkan (mata ditolak) / Batal, dan senarai Perujuk Terbanyak.
- Rules baharu: `eb_mata`, `eb_tebus` – **publish semula `firestore.rules`**.

## Pencen Saya (Fasa 3, premium – ANGGARAN)

- `#/pencen`, untuk penjawat dalam skim pencen sahaja (jawab "Tidak" → mesej & pautan Apps Kewangan).
- Input: tarikh lantikan berpencen, umur bersara (40–60), gaji pokok, kenaikan % setahun, elaun tetap, cuti terkumpul. Tarikh lahir diambil dari IC. Disimpan dalam `eb_pencen/{uid}` (pemilik sahaja).
- Formula (Portal Pencen JPA): pencen = bulan ÷ 600 × gaji akhir (maks 360 bulan = 60%); ganjaran = 7.5% × bulan × gaji akhir (maks 360 bulan); GCR = (gaji akhir + elaun) ÷ 30 × hari cuti (maks 150).
- Bawah 10 tahun: tiada pencen bulanan (ganjaran sahaja). Bersara pilihan: umur ≥ 40 & ≥ 10 tahun; pencen bulanan mula umur 55 (lantikan ≥ 12/4/1991), ganjaran & GCR pada tarikh bersara.
- Perbandingan umur 55/58/60, jurang pendapatan → Apps Kewangan / WhatsApp. Label "ANGGARAN – rujuk JPA / KWAP" sentiasa dipapar.
- Rules baharu: `eb_pencen` – **publish semula `firestore.rules`**.

## Perlindungan ebook

- PDF **tidak disimpan** dalam repo (repo awam). Admin muat naik terus ke Firebase; setiap halaman disimpan sebagai gambar dan **hanya boleh dibaca** oleh yang layak (dikuatkuasa oleh peraturan Firestore, bukan sekadar sorok butang).
- Tiada butang muat turun; halaman dilukis pada *canvas* (tiada fail gambar untuk disimpan); tekan lama / klik kanan / pilih teks / cetak disekat.
- Setiap halaman ada **tera air** nama, No. IC (separa) & no. telefon pembaca – jika ada yang tangkap skrin dan kongsi, anda tahu siapa.
- Skrin dikaburkan bila apps ditukar / ditinggalkan, dan bila kekunci Print Screen ditekan (komputer).

> ⚠️ Jujur: **tiada laman web yang boleh menyekat butang tangkap skrin telefon 100%** (iPhone & Android). Tera air ialah pencegah utama. Jika perlu sekatan penuh, apps perlu dibungkus sebagai apps Android/iOS sebenar (Android boleh sekat tangkap skrin sepenuhnya).
>
> Apps **Rancang Kewangan** (BIJAKKEWANGAN) dibuka dalam apps ini untuk yang layak sahaja, tetapi pautan asalnya masih awam di GitHub Pages – sesiapa yang tahu pautan itu boleh membukanya terus.

## Ujian

```bash
cd test && npm install && npm run test:ebook
```
17 senario: admin pertama, muat naik PDF, daftar peserta, IC berganda, peraturan keselamatan, mesej kunci, semakan gaji, SPEKAR, laporan SPEKAR, CBM, baca ebook, bayar RM999, tamat 1 tahun, klien takaful, peranan penceramah, akaun Firebase sedia ada.

## Bebas Hutang: Ebook Snowball & Avalanche + Rancang Bebas Hutang (premium)
- Papan utama: selepas **Buku Digital Premium** ada 2 kotak ebook: ❄️ **Bola Salji Hutang** (Snowball) dan ⛰️ **Runtuhan Faedah** (Avalanche). Kandungan disesuaikan untuk penjawat awam: koperasi melalui potongan ANGKASA, gaji bersih 40%, rebat (ibra') bila langsai awal, pinjaman overlap, BKK / bonus.
- Di bawahnya ada **Rancang Bebas Hutang**. Kalkulator ini terbuka selepas KEDUA-DUA ebook ditanda "Saya dah habis baca".
- Dalam kalkulator ada **video kartun cara guna bersuara** (7 babak, ± 1:32, kapsyen sentiasa dipapar). Suara Cikgu Aina datang daripada fail `ebook/suara/video-hutang.mp3`, jadi berfungsi di semua telefon termasuk iPhone (pastikan telefon tidak dalam mod senyap). Kalau ubah ayat kapsyen dalam `video-hutang.js`, trek suara perlu dijana semula dan tempoh `d` setiap babak dikemas kini.
- Butang **📥 Isi dari semakan saya** memasukkan:
  - pinjaman SPEKAR (baki = ansuran × bulan berbaki, kadar 0%);
  - pinjaman CBM, kecuali pinjaman rumah, akaun penjamin, dan koperasi yang sudah ada dalam SPEKAR;
  - kad kredit, PayLater dan kereta daripada Semakan Gaji.
- Kalkulator membandingkan bayar minimum, Snowball dan Avalanche. Kadar flat ditukar kepada kadar sebenar (2N × flat ÷ (N+1)).
- Data disimpan dalam `eb_hutang/{uid}` dan hanya pemilik boleh baca. **Publish `firestore.rules` terkini.**
- Premium Akses: baris bawah kini "Khas untuk client takaful saya", dan status akses dipaparkan sebagai baris kedua.

## Piramid Kewangan Islam (percuma)
- Kad biru "EBOOK PERCUMA · PIRAMID KEWANGAN ISLAM" di papan utama (ganti butang lama FWD). Semua peserta boleh baca, termasuk akaun percuma.
- 9 muka, edisi penjawat awam: semak tingkat piramid sendiri, pelan 30 hari, kuiz pilihan 4 soalan, butang WhatsApp.

## Polisi Takaful Saya (premium)
- Butang "📜 Polisi Takaful Saya" (akses penuh sahaja). Klien nampak ringkasan polisi Khairat Pusaka (Hibah Takaful) FWD: berwarna, bergambar, ada bahagian "Amanah untuk waris", kongsi WhatsApp & simpan PDF/cetak.
- Admin isi: Admin → Peserta → (nama) → kad "📜 Polisi Takaful" → Tambah polisi. Isi manfaat asas + Haji & Umrah; manfaat lain dikira automatik (boleh laras jika sijil berbeza). Maksimum 5 polisi seorang.
- Maklumat ejen (nama, kod, telefon): Admin → Info → "Maklumat ejen".
- Data: `eb_polisi/{uid}` (klien baca sendiri, admin sahaja tulis), `eb_meta/ejen`. **Publish semula `firestore.rules` selepas kemas kini ini.**

## Halaman Premium Akses
- Papan utama berhenti di butang **PREMIUM AKSES**. Semua butang premium (Apps Kewangan, Polisi Takaful Saya, Info Tax, Resit, Tax Saya, Perlindungan, Pencen, Buku Digital, Snowball/Avalanche, Rancang Bebas Hutang) ada dalam halaman `#/premium-akses`.
- Akaun percuma boleh buka halaman ini dan nampak semua kemudahan (berkunci 🔒) dengan mesej "Anda perlu subscribe plan takaful atau bayar RM999" + butang WhatsApp.
- Butang tambahan dari `config.js` (`butang`) juga dipapar di halaman ini.

## Tanda klien takaful sebelum aktif & paparan polisi admin
- Admin → Kelulusan → (borang) → **⭐ Tandakan sebagai KLIEN TAKAFUL**: bila peserta aktifkan akaun, akses terus "klien" (Premium Akses dibuka). Jika peserta sudah aktif, kad ini memaut ke halaman peserta.
- Admin → Peserta → (nama) → kad Polisi Takaful → **👁️ Lihat macam client**: paparan sama seperti client.
- Rules baharu: `eb_aktif` (admin boleh ubah `klien`) & `eb_users` create (akses `klien` jika token ditanda). **Publish semula `firestore.rules`.**

## Penerima Hibah (pecahan ikut kes)
- Admin isi dalam borang polisi: bahagian **👥 Penerima Hibah** (nama, hubungan, %), jumlah mesti 100%, maksimum 10 orang.
- Client nampak "Siapa terima & berapa": pilih kes (sebab biasa, kemalangan, awam, luar negara, Haji/Umrah) → bulatan berwarna, jumlah & amaun setiap penerima (animasi), jadual semua kes. Termasuk dalam mesej WhatsApp waris & cetakan PDF.
- Kiraan: kes + tambahan Haji & Umrah (sebarang sebab); kes Haji/Umrah = manfaat asas + manfaat Haji berganda. Anggaran sahaja.

## Cara Kebal Dari Scam (percuma)
- Kad merah "EBOOK PERCUMA · CARA KEBAL DARI SCAM" di bawah kad Piramid. Semua peserta boleh baca.
- 9 muka (edisi penjawat awam): formula 3T, statistik PDRM (2025: 66,204 kes, RM2.97 bilion), pelaburan emas (beli emas dapat emas, serah terima segera), skim Ponzi, panggilan palsu, pinjaman fi pendahuluan, APK & OTP, kerja part-time & akaun keldai, tindakan segera (997 24 jam, Semak Mule), semakan tahap kebal + kuiz 5 soalan.
- Sumber fakta: kenyataan KPN (Jun 2026), portal malaysia.gov.my (NSRC 997), PDRM Semak Mule, Senarai Amaran Pelabur SC. Kemas kini angka setiap tahun.

## Ejen (downline) & APA / MAPA
- **Satu apps**: APA, MAPA & Rekrut DISC kini dalam `ebook/rekrut/` (pautan "📊 APA" dalam tab admin / Panel Ejen). Guna log masuk & Firebase yang sama (koleksi `rk_*`). Apps Rekrut lama (`qaizer-`) tidak digunakan lagi; data bermula 2027.
- **Daftar ejen**: halaman log masuk → **Daftar sebagai ejen** (nama, IC, telefon, kod ejen, upline). Status "Menunggu kelulusan" sehingga admin → tab **Ejen** → **Luluskan** (atau luluskan dalam MAPA). Tukar peranan peserta sedia ada kepada `ejen` juga boleh di halaman peserta.
- **Panel Ejen** (terhad, client sendiri sahaja – dikuatkuasa oleh rules): Client · + Semakan · Kelulusan · QR saya · APA. Ejen boleh luluskan borang, tanda klien takaful, rekod RM999, isi semakan & polisi untuk client sendiri. Tiada tab Ebook / Info / Mata / Ejen / peranan.
- **QR ejen**: `#/borang?e=<uid ejen>` → client terus masuk bawah ejen. Admin boleh lihat QR mana-mana ejen (Ejen → nama → QR) dan tukar ejen client (halaman peserta → kad 👤 Ejen client, atau halaman kelulusan sebelum aktif). Senarai peserta admin ada label 👤 & tapis ikut ejen.
- **Client downline**: semua WhatsApp ke no. ejen (Premium Akses, kunci, Piramid, Scam), kecuali **Mohon Pembiayaan** (no. khas). Tiada Ajak Rakan, Pengumuman & Mata Ganjaran. Amanah polisi papar maklumat ejen downline.
- **Polisi → APA**: medan **📊 ACE (RM)** dalam borang polisi. Bila disimpan (dengan tarikh polisi), kes **Closed** masuk APA ejen client (atau APA admin untuk client sendiri) pada bulan tarikh polisi → dikira dalam MAPA. Ubah / padam polisi atau tukar ejen → kes APA ikut. Dalam APA, kes ini baca sahaja (`rk_kes`).
- Rules baharu: `eb_ejen`, `rk_*`, akses ejen pada `eb_mohon` / `eb_aktif` / `eb_users` / `eb_semakan` / `eb_polisi`. **Publish semula `firestore.rules`.**
