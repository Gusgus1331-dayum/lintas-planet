# Laporan Kerangka prototipe, versi 2.2.0

**Main:** https://gusgus1331-dayum.github.io/lintas-planet/prototipe/ (daftar), https://gusgus1331-dayum.github.io/lintas-planet/prototipe/arena/ (langsung ke arena)
**Status:** SELESAI

## Yang bisa dimainkan

Arena Uji: cerita pendek, pemanasan yang belum bisa kalah, boss kubus dua fase, satu pilihan yang diingat, lalu penutup. Fase dua punya angin samping sebagai contoh mekanik khas. Bagian yang sudah dicapai bisa diulang dari layar awal.

## Angka

| Ukuran | Hasil |
|---|---|
| Boss, bot santai | Menang 47% dari 200 kali, sekitar 52 detik |
| Boss, bot jago | Menang 100% dari 200 kali, kena rata-rata 5 kali |
| Boss, pemain diam | Selalu kalah |
| Kecepatan 1080p | 60 fps di Chrome dan Firefox (RTX 2050) |
| Unduhan halaman utama game | +3,7 KB mentah, +2,0 KB terkompres. Batasnya 5 KB |
| Unduhan arena | 751 KB mentah, 206 KB terkompres, belum termasuk huruf |

`npm run cek` hijau. Tes tempat aman pernah dibuat merah dengan sengaja: Tiang dilebarkan dari 4 ke 9 dan aba-abanya dipotong ke 1,5 ketukan. Tesnya menyebut serangan, ketukan, dan letak jebakannya, lalu hijau lagi setelah dikembalikan.

Menambah planet juga dicoba sungguhan: salinan arena sebagai folder baru ditolak tes sampai didaftarkan satu baris, lalu semua tes dan bot langsung memeriksanya. Salinan itu sudah dihapus.

## Keputusan yang diambil sendiri

- Angka harga gerakan (26 tenaga untuk menghindar, 5 untuk menembak, laju 62% saat menembak) adalah titik awal. Semuanya di `HARGA` dalam `prototipe/inti/laga.ts`.
- Tembakan cuma dibelokkan sedikit ke boss, jadi kapal harus kurang lebih searah.
- Tes mewajibkan serangan baru muncul sendirian dulu, sesuai aturan di `PLANET.md`.
- Bunyi serangan dipinjam dari serangan Bumi yang bentuknya paling mirip.
- Boss baru bisa satu lawan sekaligus. Fobos dan Deimos di Mars butuh dua, dan itu dikerjakan di T1.

## Bumi yang berubah

| Apa | Kenapa | Cara membatalkan |
|---|---|---|
| Tautan "Prototipe planet" di pojok kanan bawah menu utama | Diminta T0 | Hapus tautannya di `judul()`, `src/tampilan/layar.ts` |
| Kode balon dialog pindah dari `hud.ts` ke `balon.ts` | Dipakai prototipe juga. Tampilannya tidak berubah | `git revert` commit "Inti prototipe, arena uji, dan halaman daftar" |

Alat uji browser juga dipindah dari `uji/layar.ts` ke `uji/peramban.ts`. Isi ujinya tidak berubah.

## Perlu dinilai pemilik

1. Menembak membuat kapal pelan: terasa adil atau menyebalkan?
2. Kehabisan tenaga membuat kapal oleng satu ketukan: kelamaan, pas, atau kurang?
3. Menghindar dua kali beruntun jadi mahal: ketahuan dari layar, atau membingungkan?
4. Apakah kelihatan jelas kapan boss boleh ditembak lebih sakit?

## Belum dites

- Belum dimainkan manusia dari awal sampai habis. Yang menamatkan adalah bot, dan tombol diuji terpisah.
- Musik dan efek suara tidak didengarkan, cuma dipastikan tidak ada galat.
- Laptop tanpa kartu grafis terpisah.

## Serah terima

- Cara menambah planet ada di `CLAUDE.md`. Contoh semua fiturnya ada di `prototipe/arena/planet.ts`.
- Mekanik khas lewat `babak.khas`. Kalau bot harus paham mekaniknya, isi `akal` di data planet.
- Boss pembuka yang boleh dilewati: `bolehLewat: true`. Kode ini belum dipakai arena, jadi belum teruji di browser.
- Panel dan shader dipanaskan di balik layar memuat. Tanpa itu Chrome tersentak sampai 1 detik di serangan dan tembakan pertama. Masih tersisa sekitar 0,2 detik sebelum ketukan pertama. Bahan 3D baru yang dibuat belakangan, bukan di `tambah`, bisa memunculkan sentakan lagi.
- Saat mengukur sentakan, buka browser baru tiap percobaan. Halaman kedua di browser yang sama selalu tampak mulus.
- Sebelum T0 dimulai, uji `tamat` Bumi pernah merah sekali karena bot tidak membeli modul, lalu hijau tiga kali saat diulang.
