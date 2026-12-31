# Lintas Planet

Game pesawat 3D berbahasa Indonesia untuk browser laptop. TypeScript, Three.js, Vite. Tanpa server.

## Baca ini dulu

Berkas ini cukup untuk mulai. Sisanya dibaca hanya kalau tugasnya menyentuh itu:

| Tugasmu | Baca |
|---|---|
| Planet prototipe | `docs/ANTREAN.md`, `docs/PROTOKOL.md`, bagian planet itu di `docs/PLANET.md`, laporan planet sebelumnya |
| Aturan atau mekanik prototipe | `docs/SPEC-PROTOTIPE.md`, lalu contoh terlengkap: `prototipe/merkurius/` |
| Bumi, game utama | Bagian yang cocok di `docs/SPEC.md` |
| Teks cerita | `docs/CERITA.md`, dan `docs/IDE.md` untuk adegan setelah Bumi |
| Memilih di antara dua cara | `PRINCIPLES.md`, dan `GOALS.md` untuk angka target |
| Mencari fitur untuk dicoba | `docs/PETA-FITUR.md` |

Tidak perlu dibaca untuk bekerja: `docs/arsip/`, `docs/PRD.md`, dan `CHANGELOG.md`.

## Hemat jatah

Jatah pemakaian pemilik terbatas. Pernah habis dalam 30 menit karena banyak agen jalan bersamaan.

- **Agen:** kerjakan sendiri dulu. Pakai satu agen kalau hasil bacaannya panjang dan yang dibutuhkan cuma kesimpulannya. Paling banyak 3 agen untuk satu permintaan, dihitung totalnya, dan hanya kalau bagiannya tidak saling menunggu. Agen tidak boleh memanggil agen lain. Skill yang butuh lebih dari 3 agen dikerjakan sendiri tanpa agen. Lebih dari 3 hanya kalau pemilik memintanya di percakapan itu.
- **Lingkup:** satu permintaan, satu hasil. Selesai berarti berhenti dan lapor. Ide lain ditulis satu baris di laporan, bukan dikerjakan.
- **Membaca:** cari dengan `grep -n`, lalu buka bagian yang cocok saja. Berkas yang sudah dibaca tidak dibaca ulang.
- **Keluaran perintah:** yang panjang dipotong dengan `| tail -n 40`. Foto secukupnya, satu per hal yang dinilai.
- **Mengecek:** jalankan cek kecil untuk bagian yang diubah saja, lalu `npm run cek` sekali di akhir. Yang sudah hijau tidak diulang kalau kodenya tidak berubah. Mengukur dan membandingkan dengan versi lama hanya kalau diminta, atau kalau kesulitan planetnya berubah.
- **Mentok:** dua kali gagal dengan cara yang sama, ganti cara. Tiga kali, berhenti dan tanya pemilik.
- **Laporan ke pemilik:** pendek. Apa yang berubah, apa yang sudah dicek, apa yang perlu dia putuskan.

## Perintah

| Perintah | Guna |
|---|---|
| `npm run dev` | Main sambil mengembangkan |
| `npm run tipe` | Cek kecil: tipe saja, beberapa detik |
| `node --test uji/mars.test.ts` | Cek kecil: aturan khas satu planet. Untuk Bumi: `uji/simulasi.test.ts` |
| `PLANET=mars node --test uji/prototipe.test.ts` | Cek kecil: aturan bersama untuk satu planet |
| `npm run cek` | Cek penuh, sekitar 7 menit, jalankan di latar belakang. Wajib hijau sebelum masuk `main` |
| `npm run seimbang` | Tabel kesulitan semua stage |
| `node uji/seimbang-prototipe.ts mars` | Tabel kesulitan satu planet prototipe |
| `node uji/foto-prototipe.ts mars kompor@8` | Memotret planet prototipe di ketukan tertentu |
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

**Game berubah** (`src`, `prototipe`, `public`, `index.html`, atau dependensi):

1. Naikkan versi di `package.json` dan tulis di `CHANGELOG.md`. `npm run cek` menolak kalau keduanya beda.
2. Perbarui `SPEC.md` atau `SPEC-PROTOTIPE.md` kalau aturan mainnya berubah.
3. Jalankan `npm run cek` sekali sebelum masuk `main`. Commit di cabang cukup dengan cek kecil.

**Hanya dokumen:** langsung commit. Versi tetap, `npm run cek` tidak perlu.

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
