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

## Ujian
```bash
cd test && npm install && npm run test:ut
```
