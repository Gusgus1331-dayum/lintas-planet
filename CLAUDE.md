# Lintas Planet

Game pesawat 3D berbahasa Indonesia untuk browser laptop. TypeScript, Three.js, Vite. Tanpa server.

## Baca ini dulu

Berkas ini dan entri teratas `CHANGELOG.md` cukup untuk mulai. Sisanya dibaca hanya kalau tugasnya menyentuh itu:

| Tugasmu | Baca |
|---|---|
| Planet prototipe | `docs/ANTREAN.md`, `docs/PROTOKOL.md`, bagian planet itu di `docs/PLANET.md`, laporan planet sebelumnya |
| Aturan atau mekanik prototipe | `docs/SPEC-PROTOTIPE.md`, lalu contoh terlengkap: `prototipe/merkurius/` |
| Bumi, game utama | Bagian yang cocok di `docs/SPEC.md` |
| Teks cerita | `docs/CERITA.md`, dan `docs/IDE.md` untuk adegan setelah Bumi |
| Memilih di antara dua cara | `PRINCIPLES.md`, dan `GOALS.md` untuk angka target |
| Mencari fitur untuk dicoba | `docs/PETA-FITUR.md` |

Tidak perlu dibaca untuk bekerja: `docs/PRD.md`, dan entri lama `CHANGELOG.md`.

Mencari kode: pakai pencarian biasa (`rg`). Graphify dimatikan pemilik proyek: jangan dibaca, dijalankan, atau diperbarui. `prototipe/<planet>/planet.ts` panjang, jadi cari bagiannya dulu.

## Kerja hemat

Jatah pemakaian pemilik terbatas. Aturan ini mengalahkan kebiasaan bawaan.

- Dilarang swarm dan zerg. Kerjakan sendiri, satu bagian sampai selesai, baru bagian berikutnya.
- Subagen cuma kalau jelas membantu dan hasilnya jelas. Paling banyak 2 bersamaan, tugasnya sempit, dan tidak dilepas serentak setelah jatah kembali.
- Jalankan tes untuk yang diubah, sekali. `npm run cek` sekali di akhir, sebelum masuk `main`. Tes yang sudah lolos tidak diulang, dan jangan membandingkan angka lama dan baru kalau tidak diminta.
- Kerjakan yang diminta. Hal lain yang layak dikerjakan cukup didaftar di akhir.
- Periksa tampilan lewat satu lembar foto gabungan per bagian. Paling banyak dua putaran perbaikan.
- Cari dulu, lalu baca potongannya saja. Keluaran perintah dibatasi (`head`, `--stat`).
- Kerjakan berurutan: tulis, `npx tsc --noEmit`, satu lembar foto, ukur sekali, commit. Effort medium cukup kalau rancangannya sudah ada, high untuk merancang planet atau bug yang sulit.
- Commit tiap bagian selesai, supaya jatah yang habis tidak membuang kerja.
- Berpikir sendiri. Laporan agen atau bot lain diperiksa, bukan dituruti begitu saja.
- Pengecualian: bug yang sulit diulang atau perubahan simpanan boleh diperiksa sedalam yang perlu.

## Perintah

| Perintah | Guna |
|---|---|
| `npm run dev` | Main sambil mengembangkan |
| `npm run cek` | Wajib hijau sebelum masuk `main`. Tipe, aturan, build, lalu main di browser sungguhan |
| `npm run seimbang` | Tabel kesulitan semua stage |
| `node uji/seimbang-prototipe.ts mars` | Tabel kesulitan satu planet prototipe |
| `node uji/foto-prototipe.ts mars kompor@8` | Memotret planet prototipe di ketukan tertentu |
| `node uji/setel.ts 40 '[["fobos",6800,2.1]]'` | Mencoba angka nyawa dan kuat boss Mars tanpa mengubah data |
| `node uji/tembakan.ts mars` | Berapa tembakan untuk mematikan tiap musuh |
| `node uji/ramai.ts` | Keramaian dan serpih tiap stage Mars |
| `node uji/potret.ts keluar.png` | Memotret semua potret tokoh |
| `bash uji/lembar.sh keluar.png foto...` | Menggabungkan foto jadi satu lembar |
| `node uji/foto.ts boss:panen@8` | Memotret game tanpa menekan apa pun, pilihan lengkap di kepala berkasnya |

`?bot=jago` membuat game main sendiri, `&cepat=8` mempercepatnya. Di konsol browser, `lintas.masuk('bumi-kaldera', 2)` langsung masuk ke stage ketiga Kaldera.

## Batas antar bagian

- `src/data`: angka, stage, dan teks cerita. Planet baru cukup menambah berkas di sini dan mendaftarkannya di `planet.ts`.
- `src/aturan`: aturan murni. Tidak boleh mengimpor Three.js atau menyentuh DOM, karena tes dan bot menjalankannya tanpa browser.
- `src/tampilan`: hanya membaca `Dunia` dan `Simpanan`, tidak mengubahnya.
- `src/main.ts`: satu-satunya yang menyambungkan ketiganya.
- `prototipe/`: planet setelah Bumi dalam bentuk kasar. Boleh mengimpor dari `src`, tapi `src` tidak boleh mengimpor dari sini.

## Menambah planet prototipe

1. Salin folder `prototipe/arena` jadi `prototipe/<id>`. Ganti judul di `index.html` dan warna di `main.ts`.
2. Tulis datanya di `planet.ts`. `id` harus sama dengan nama folder. Berkas ini tidak boleh mengimpor Three.js atau DOM.
3. Tambah satu baris di `prototipe/daftar.ts`. Halaman, build, dan semua tes langsung ikut.

Mekanik khas planet ditulis di foldernya sendiri lewat `babak.khas`, dan gambar tambahannya lewat `tambah` di `main.ts`. `prototipe/inti` hanya untuk yang dipakai lebih dari satu planet. Coba satu planet saja: `node uji/prototipe-layar.ts tamat-<id>`. Di konsol browser, `lintas.adegan(2)` melompat ke adegan ketiga.

## Setiap ada perubahan

1. Naikkan versi di `package.json` dan tulis di `CHANGELOG.md`. `npm run cek` menolak kalau keduanya beda.
2. Perbarui `SPEC.md` atau `SPEC-PROTOTIPE.md` kalau aturannya berubah.
3. Jalankan `npm run cek` sekali di akhir. Harus hijau sebelum masuk `main`.

Push ke `main` langsung menerbitkan game ke https://gusgus1331-dayum.github.io/lintas-planet/ lewat `.github/workflows/terbit.yml`. Pemilik proyek bermain di Firefox, dari tautan itu.

## Yang gampang salah

- Impor memakai akhiran `.ts`, karena Node menjalankan tes tanpa build.
- Format `Simpanan` berubah: tambah nilai bawaan di `simpananBaru` dan pembacaannya di `bacaSimpanan`. Simpanan lama harus tetap terbaca.
- `z` relatif terhadap kapal (kapal di 0, ke depan positif). Di Three.js jadi `-z`.
- Benda yang banyak digambar lewat `Kumpulan`, bukan `Mesh` satu-satu.
- Shader layar penuh baru: daftarkan di `bahan()` milik kelasnya, supaya ikut disiapkan di layar memuat. Kalau tidak, permainan tersentak saat pertama dipakai.
- Kalimat bertanda `(*)` di `bumi.ts` adalah petunjuk twist. Baca `docs/CERITA.md` sebelum mengubahnya, dan jangan bocorkan twist di layar.
- Serangan baru ditulis di `src/data/pola.ts` dalam ketukan, bukan detik. Tes memastikan selalu ada tempat aman yang bisa dicapai.
- Letak serangan yang digambar harus memakai fungsi di `src/aturan/bahaya.ts`, supaya yang terlihat sama dengan yang kena.
- Shader benda dunia memakai `layarkan()` dari `glsl.ts`. Tanpa itu bendanya tidak ikut membelok di tikungan. Untuk bahan polos yang menyala, pakai `bahanNyala()` dari `bahan.ts`.
- Bahan benda baru: tambah uniform, bukan `define`. Tiap program shader baru menambah sekitar 0,3 detik memuat di Firefox.
- Hal baru yang bisa melukai pemain wajib punya nama dan kiat di `src/data/sebab.ts`.
- Teks di layar: "kamu", kalimat pendek, tanpa istilah teknis.
