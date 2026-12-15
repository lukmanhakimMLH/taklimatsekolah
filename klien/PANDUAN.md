# Apps Unit Trust – Admin & Klien

| Apps | Link | Untuk |
|---|---|---|
| Admin | `/taklimatsekolah/ut-admin/` | Agent rekod klien, belian, redeem, harga NAV |
| Klien | `/taklimatsekolah/klien/` | Klien lihat portfolio sendiri (Home · Ebook · Tax · Lain) |

## Cara ia berfungsi
1. Data penuh masih disimpan dalam browser apps admin (buat **Backup** selalu).
2. Bila agent log masuk **☁** dalam apps admin, setiap kali **Simpan**, portfolio klien yang berubah
   dihantar ke Firebase (`ut_klien/{No. IC}`). Hanya nama, IC, telefon, No. EPF, fund, transaksi
   & harga NAV dihantar. Gambar IC, gaji, nama ibu dan lain-lain **tidak** dihantar.
3. Klien buka apps klien → **Daftar**: No. IC + No. telefon (mesti sama dengan rekod agent) + kata laluan
   sendiri. Selepas itu log masuk dengan No. IC + kata laluan.
4. Klien hanya boleh baca portfolio sendiri (dikunci oleh `firestore.rules`).
5. Lupa kata laluan: agent buka klien → **Reset kata laluan** → klien daftar semula.

## Pasang (sekali sahaja)
1. Firebase Console → Firestore Database → **Rules** → tampal keseluruhan `firestore.rules` → **Publish**.
2. Firebase Console → Authentication → Sign-in method → **Email/Password** mesti *Enabled*
   (sudah aktif untuk apps Taklimat).
3. Buka apps admin baru → tekan **☁ Log masuk** → guna email & kata laluan anda.
   **Orang pertama yang log masuk menjadi admin** – buat segera selepas pasang.
4. Data lama dari link `videokewangan/ut-client`: di apps lama **⚙ Tetapan → Muat turun backup**,
   kemudian di apps baru **⚙ Tetapan → Pulih dari fail backup**.
5. Klien tanpa No. IC 12 digit tidak dihantar – senarai ditunjuk dalam dialog **☁**.

## Premium Akses (klien)
Menu klien: **Home | Premium Akses**. Halaman Premium mengandungi:
Apps Kewangan Anda · Info Tax · Simpan Segala Resit · Tax Saya · Perlindungan Saya · **Kira DSR** · **Rancang Bebas Hutang (Snowball / Avalanche)**.
- Data yang klien isi disimpan di `ut_premium/{IC}` – **hanya klien itu boleh baca** (agent / admin pun tidak).
- Selepas kemas kini ini, **Publish semula `firestore.rules`** (ada blok `ut_premium` baru).
- **Rancang Bebas Hutang** dikunci sehingga klien habis baca 2 ebook (Bola Salji Hutang & Runtuhan Faedah) – isi dalam `klien/ebook-hutang.js`.
- **BELAJAR FCPO** (kad di Home): 3 ebook PDF dalam `klien/fcpo/` + 8 video playlist "Starterkit FCPO" (senarai dalam `FCPO_VIDEO`, `klien/premium.js`). Kemajuan disimpan per klien.
  Nota: fail PDF di GitHub Pages boleh dibuka sesiapa yang tahu alamat penuhnya.
- Gaya diambil dari apps Ebook: jika `ebook/style.css` berubah, jalankan `node alat/bina-premium-css.mjs`.

## Ujian
```bash
cd test && npm install && npm run test:ut
```

- Video kartun Rancang Bebas Hutang bersuara (suara Kak Aina): fail `klien/suara/video-hutang.mp3`. Kalau ubah ayat sari kata dalam `video-hutang.js`, suara perlu dijana semula.

- FCPO: video YouTube guna player terkunci (`klien/yt-player.js`) – klien tak boleh tekan keluar ke YouTube; ada butang skrin penuh (iPhone: skrin penuh dalam apps, auto landskap).
- Banner "BUKA AKAUN FCPO SINI" di bawah halaman FCPO → Telegram (tukar pautan di `FCPO_TELEGRAM` dalam `premium.js`).

- Ebook "Piramid Kewangan Islam" (`klien/ebook-piramid.js`): kad di Home bawah BELAJAR FCPO, 9 muka bergerak, baca sahaja (kuiz pilihan). Butang WhatsApp guna nombor `WHATSAPP` dalam `premium.js`. Semakan piramid (muka 7) tidak disimpan.

- Ebook "Cara Kebal Dari Scam" (`klien/ebook-scam.js`): kad di Home bawah Piramid. 4 cerita (emas, panggilan polis, kerja/cinta palsu, APK), 7 tanda bahaya, permainan Scam atau Bukan, pautan semakan (Semak Mule, BNM, SC), langkah jika terkena (997). Baca sahaja.
- Kad BELAJAR FCPO kini dalam halaman Premium Akses (bukan di Home).

- Ebook "Merah Jangan Takut" (`klien/ebook-merah.js`): kad di Home (ganti Piramid), 5 Golden Rules (Jangka Panjang, Labur Berkala, Pantau & Semak setiap 3 bulan, Peluang Pasaran, Ambil Untung), RCA dengan KWSP (RM21k sekarang + RM16k setiap 3 bulan) + kalkulator. Baca sahaja.
- Kad Piramid Kewangan Islam kini dalam Premium Akses, di atas BELAJAR FCPO.

### Merah Jangan Takut – RCA guna KWSP (dikemas kini)
- Contoh guna Akaun Persaraan (Akaun 1), labur setiap 3 bulan: 30% daripada lebihan atas Simpanan Asas, ditambah 75% caruman bulanan (11% + 13%/12%).
- Contoh lebihan RM70,000, gaji RM5,000: RM21,000 → RM15,510 → RM11,667 → RM8,977 (jumlah RM57,154, 64,777 unit, +13.3%).
- Kalkulator: isi lebihan atas Simpanan Asas + gaji bulanan.

## Downline (ejen bawah leader)
- **Leader** = akaun pertama yang log masuk apps admin (`ut_meta/admin`). Akses penuh.
- **Downline** buka link apps admin yang sama → ☁ → log masuk dengan email sendiri → isi borang (nama, No. WhatsApp, kod ejen) → status *Menunggu*.
- Leader: tab **👥 Downline** → *Lulus* / *Tolak* / *Gantung*. Leader nampak semua klien downline (portfolio, transaksi), boleh reset kata laluan & **pindah klien** antara ejen.
- Downline hanya boleh hantar / ubah / reset klien **sendiri**. IC yang sudah dipegang ejen lain ditolak.
- Senarai dana + harga NAV leader (`ut_meta/dana`) diambil automatik oleh downline.
- Butang WhatsApp dalam apps klien pergi ke nombor ejen klien itu (`ut_klien.ejenWa`).
- Production downline **tidak** masuk Ringkasan leader (Ringkasan hanya klien dalam apps leader sendiri). Tiada overriding.
- ☁ → **Pulih klien dari cloud**: ambil semula klien sendiri (nama, IC, telefon, transaksi) bila tukar telefon. Maklumat sulit hanya dalam backup.
- Data Premium klien (DSR, hutang, tax, resit) tetap **klien sahaja** – leader & downline tak boleh baca.
- **Publish semula `firestore.rules`** selepas kemas kini ini (blok `ut_ejen`, `ut_meta/dana`).
