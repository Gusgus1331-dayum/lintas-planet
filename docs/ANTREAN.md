# Antrean

Bumi selesai di 2.1.0. Berikutnya prototipe tiap planet. Cara kerjanya di `PROTOKOL.md`, isinya di `PLANET.md`.

Status: `ANTRE`, `JALAN`, `SELESAI`, `BUNTU`. Kerjakan dari atas. Satu sesi satu tugas.

| ID | Tugas | Status | Butuh | Versi |
|---|---|---|---|---|
| T0 | Kerangka prototipe | SELESAI | - | 2.2.0 |
| T1 | Mars | SELESAI | T0 | 2.3.0 |
| T2 | Merkurius | JALAN | T0 | 2.4.0 |
| T3 | Venus | ANTRE | T0 | 2.5.0 |
| T4 | Jupiter | ANTRE | T0 | 2.6.0 |
| T5 | Bumi Padam | ANTRE | T0 | 2.7.0 |
| T6 | Saturnus | ANTRE | T0 | 2.8.0 |
| T7 | Uranus | ANTRE | T0 | 2.9.0 |
| T8 | Neptunus dan tiga akhir | ANTRE | T0, dan minimal 5 planet SELESAI | 2.10.0 |

Kalau ada tugas yang dilewati, pakai nomor versi berikutnya yang kosong.

**T2 Merkurius sedang dipindah ke sesi lain.** Pekerjaannya ada di cabang `proto/merkurius`, belum masuk `main`. Lanjutkan dari cabang itu.

- Sudah ada: tambahan di `prototipe/inti` (sasaran bukan boss, `incar`, `tangkis`, `tombol`, `nilai`, `kunciTembak`, lagu teredam), lalu `panas.ts`, `lagu.ts`, `planet.ts`, dan `index.html` di `prototipe/merkurius`.
- Belum ada: `prototipe/merkurius/main.ts` (rupa), `uji/merkurius.test.ts`, dokumen, versi 2.4.0, dan laporan. Karena `main.ts` belum ada, build di cabang itu belum jalan.
- Belum diukur: semua angka Merkurius masih tebakan. Belum ada bot yang memainkannya, dan tes prototipe belum dijalankan untuk planet ini.
- Sudah dicek: tipe bersih dengan Merkurius. Tes Mars hijau setelah `prototipe/inti` diubah.

## Syarat semua planet (T1 sampai T8)

**Hasil:** satu prototipe sekitar 10 menit yang bisa dimainkan dari tautan, dari pembuka sampai pilihan akhir.

**Selesai kalau**
- [ ] Isinya lengkap: pembuka, boss pembuka yang bisa dilewati, dua stage, boss utama dua fase (Neptunus tiga), dan satu pilihan yang tersimpan.
- [ ] Mekanik khas, harga gerakan, debuff, dan bentuk kapal dari `PLANET.md` ada dan terasa di stage, bukan cuma di boss.
- [ ] Vibe langsung beda dari planet lain: warna, langit, kabut, bentuk medan, dan satu lagu tema sendiri.
- [ ] Tes: tiap serangan punya aba-aba dan tempat aman yang bisa dicapai, dan punya nama serta kiat di layar gagal.
- [ ] Tes: bot yang diam kalah, bot jago menang lawan kedua boss, dan bot santai menang di rentang targetnya.
- [ ] Tes: pilihan dan kemajuan tersimpan di simpanan prototipe, dan simpanan Bumi tidak tersentuh.
- [ ] 1080p minimal 55 fps di Chrome dan Firefox, tanpa galat konsol.
- [ ] `npm run cek` hijau, laporan ditulis, terbit, dan rilis dibuat.

**Boleh diubah:** `prototipe/<planet>/`, `prototipe/inti/`, `uji/`, dokumen. Bumi hanya kalau perlu, dan dicatat.

Rentang bot santai adalah terjemahan dari jumlah percobaan di `PLANET.md`. Bot bukan manusia, jadi ini cuma patokan awal supaya urutan sulitnya benar.

| Planet | Percobaan | Bot santai menang lawan boss utama |
|---|---|---|
| Mars | 2–3 | 33–50% |
| Merkurius | 3–4 | 25–33% |
| Venus | 4–5 | 20–25% |
| Jupiter | 6–8 | 12–17% |
| Bumi Padam | 5–6 | 17–20% |
| Saturnus | 4–5 | 20–25% |
| Uranus | 7–9 | 11–14% |
| Neptunus | 10–15 | 7–10% |

Ukur dengan minimal 200 percobaan. Meleset beberapa persen tidak apa-apa kalau urutan sulitnya tetap benar. Catat angkanya.

## T0: Kerangka prototipe

**Hasil:** halaman daftar prototipe di `/prototipe/` pada situs, dan satu arena uji polos yang bisa dimainkan.

**Isi**
- Folder `prototipe/` dengan halaman sendiri per planet. `vite build` ikut membangunnya, dan `tsconfig.json` ikut memeriksanya.
- `prototipe/inti/`: kendali, jam ketukan, harga gerakan, aba-aba, dialog dekat kapal, layar gagal, pilihan, dan simpanan. Pakai ulang isi `src/` yang cocok. Isi `inti/` hanya yang dipakai lebih dari satu planet.
- Aturan main murni, tanpa Three.js atau DOM, supaya tes dan bot bisa menjalankannya.
- Simpanan di kunci `lintas-planet-prototipe`, dengan nomor versi. Isinya jejak pilihan, dan planet yang sudah dibuka. Semua planet boleh langsung dibuka.
- Tautan kecil "Prototipe planet" di menu utama game, dengan catatan bahwa isinya kasar dan berisi bocoran.
- Tes bersama yang otomatis memeriksa **setiap** planet terdaftar: serangan bisa dihindari, bot diam kalah, bot jago menang, halaman terbuka tanpa galat, dan fps. Tambahkan ke `npm run cek`.

**Selesai kalau**
- [x] Arena uji bisa dimainkan di situs, menang dan kalah.
- [x] Tes bersama pernah terlihat merah: rusak satu serangan, lihat merah, kembalikan.
- [x] Menambah planet baru cukup menambah folder dan satu baris daftar. Caranya ditulis di `CLAUDE.md`.
- [x] Ukuran unduhan halaman utama game tidak bertambah lebih dari 5 KB.
- [x] `npm run cek` hijau dan terbit.

## Catatan khusus tiap planet

- **T1 Mars:** langitnya merah, jadi tanda serangan merah harus tetap terbaca. Beri pinggir gelap dan garis miring yang lebih tebal. Pilihan menolong Jali disimpan sebagai jejak.
- **T2 Merkurius:** hitung bayangan di aturan, bukan dari gambar, supaya tes bisa memeriksanya.
- **T3 Venus:** Gema merekam masukan pemain. Pastikan pemain yang diam tidak membuat Gema ikut diam selamanya.
- **T4 Jupiter:** jangan memaksa kalah dari Io. Mencabut suara Pipit cuma satu tombol, setelah boss utama.
- **T5 Bumi Padam:** pakai ulang kota dari `src/tampilan/medan.ts` kalau murah. Kalau tidak, kotak polos dengan urutan belokan yang sama.
- **T6 Saturnus:** tidak ada tombol tembak. Kalah dari Titan berarti diturunkan pelan, dan tes "bot diam kalah" tetap berlaku.
- **T7 Uranus:** putaran dunia menghormati setelan kurangi gerakan. Lipatan Mang Selo selalu digambar dulu.
- **T8 Neptunus:** baca semua laporan planet. Planet yang `BUNTU` diganti jurus sederhana dan ditulis di laporan. Uji ketiga akhir dengan simpanan buatan.

## Setelah semua selesai

Sesi terakhir menulis `docs/laporan/ringkasan.md`: tautan semua planet, angka kesulitan berurutan, dan 10 hal terpenting yang perlu dinilai pemilik. Setelah itu berhenti. Memoles grafik menunggu pemilik proyek.

## Riwayat

Tugas Bumi (0.1.0 sampai 2.1.0) sudah selesai semua, rinciannya di `CHANGELOG.md`. Papan taktis tidak dikerjakan, perannya sudah diisi peta lokasi.
