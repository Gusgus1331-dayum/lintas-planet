# Lintas Planet

Game pesawat 3D berbahasa Indonesia untuk browser laptop. TypeScript, Three.js, Vite. Tanpa server.

## Mulai sesi

1. Baca entri teratas `CHANGELOG.md` dan `docs/ANTREAN.md`.
2. Cari kode lewat graphify sebelum membaca banyak berkas: `graphify explain "langkah"`, `graphify path src_main_terbang rakitKapal`.
3. Baca bagian `docs/SPEC.md` yang menyangkut tugasmu. Untuk teks cerita, baca `docs/CERITA.md`.

## Perintah

| Perintah | Guna |
|---|---|
| `npm run dev` | Main sambil mengembangkan |
| `npm run cek` | Wajib hijau sebelum commit. Tipe, aturan, build, lalu main di browser sungguhan |
| `npm run seimbang` | Tabel kesulitan semua stage |
| `npm run peta` | Perbarui graphify |

`?bot=jago` membuat game main sendiri, `&cepat=8` mempercepatnya. Di konsol browser, `lintas.masuk('bumi-kaldera', 2)` langsung masuk ke stage ketiga Kaldera.

## Batas antar bagian

- `src/data`: angka, stage, dan teks cerita. Planet baru cukup menambah berkas di sini dan mendaftarkannya di `planet.ts`.
- `src/aturan`: aturan murni. Tidak boleh mengimpor Three.js atau menyentuh DOM, karena tes dan bot menjalankannya tanpa browser.
- `src/tampilan`: hanya membaca `Dunia` dan `Simpanan`, tidak mengubahnya.
- `src/main.ts`: satu-satunya yang menyambungkan ketiganya.

## Setiap ada perubahan

1. Naikkan versi di `package.json` dan tulis di `CHANGELOG.md`. `npm run cek` menolak kalau keduanya beda.
2. Perbarui SPEC kalau aturannya berubah.
3. Jalankan `npm run cek`, lalu `npm run peta`, dan ikutkan `graphify-out` di commit.

Push ke `main` langsung menerbitkan game ke https://gusgus1331-dayum.github.io/lintas-planet/ lewat `.github/workflows/terbit.yml`. Pemilik proyek bermain di Firefox, dari tautan itu.

## Yang gampang salah

- Impor memakai akhiran `.ts`, karena Node menjalankan tes tanpa build.
- Format `Simpanan` berubah: tambah nilai bawaan di `simpananBaru` dan pembacaannya di `bacaSimpanan`. Simpanan lama harus tetap terbaca.
- `z` relatif terhadap kapal (kapal di 0, ke depan positif). Di Three.js jadi `-z`.
- Benda yang banyak digambar lewat `Kumpulan`, bukan `Mesh` satu-satu.
- Shader layar penuh baru: daftarkan di `bahan()` milik kelasnya, supaya ikut disiapkan di layar memuat. Kalau tidak, permainan tersentak saat pertama dipakai.
- Kalimat bertanda `(*)` di `bumi.ts` adalah petunjuk twist. Baca `docs/CERITA.md` sebelum mengubahnya, dan jangan bocorkan twist di layar.
- Teks di layar: "kamu", kalimat pendek, tanpa istilah teknis.
