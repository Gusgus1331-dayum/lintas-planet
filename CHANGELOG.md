# Catatan perubahan

Versi terbaru di atas. Angka tengah naik untuk fitur atau planet baru, angka terakhir untuk perbaikan.

## 2.0.0 (2026-12-30): Update Besar Bumi

Babak pertama selesai: Bumi dari dermaga sampai balik Bulan, lalu pulang ke kota. Simpanan lama tetap terbaca.

**Cerita dan tokoh**
- 7 lokasi, 19 stage. Baru: Teluk Dermaga, Kaldera Tua, dan Kota Dermaga. Sebagian di Bumi, sebagian di orbit dan Bulan.
- Tokoh baru dengan wajah dan gumaman sendiri: Togar Tiga Harga, Mbok Obeng, Jali Gas Pol, Dara Anak Genteng, Nakhoda Elang, Sipir Gembok, Panen-07.
- Obrolan radio saat terbang, dan Surat Telat yang bisa dicari lalu diantar.

**Cara main**
- Musuh baru: Nyamuk berbaris, Laron, Maling, Ranjau. Rintangan baru: tiang, palang, pintu, laser, angin.
- Hindaran tepat dan Paket Kilat.
- Dua boss baru, dan dua jurus baru untuk Purnama. Stage tengah sampai akhir lebih menantang.
- 4 modul baru, lapak Togar, dan Kacamata Tukang Pos.

**Tampilan dan suara**
- Sepuluh tempat dengan langit, cahaya, dan warna sendiri. Permukaan PBR, atmosfer, awan bervolume, partikel, bayangan, dan efek kamera.
- Pengaturan: paket Ringan, Sedang, Tinggi, Ultra, atau ubah satu-satu. Ada penjaga 60 fps.
- Menu utama baru, peta tua dengan lilin di tiap tempat, dan toko merah berbingkai ukir.
- Efek suara dan musik, semuanya dibuat kode.

**Keputusan**
- Semua gambar, wajah, dan musik dibuat kode: tidak ada aset orang lain, dan unduhannya tetap kecil.
- Kala kakak kandung Sena, dan twist besar di `docs/CERITA.md` sekarang resmi.
- Nomor versi melompat ke 2.0 atas permintaan pemilik proyek.

**Belum ada:** planet lain, main di HP.

## 0.1.3 (2026-12-30)

- Usulan cerita di `docs/IDE.md` ditulis ulang dari arahan pemilik proyek: perjalanan Sena, dua twist, dan tiga ending. Tugas T9 ditambahkan. Permainan tidak berubah.

## 0.1.2 (2026-12-30)

- Usulan cerita, kroco, rintangan, peta taktis, dan grafik di `docs/IDE.md`, lengkap dengan tugas T2 sampai T8. Belum disetujui, permainan tidak berubah.

## 0.1.1 (2026-12-30)

- Game bisa dimainkan langsung dari tautan di README, tanpa memasang apa pun. Terbit otomatis setiap push ke `main`.
- `npm run cek` ikut mencoba game di Firefox kalau terpasang.
- Petunjuk menjalankan di komputer sendiri sekarang menyebut folder yang benar.

## 0.1.0 (2026-12-30)

Base game pertama: planet Bumi bisa dimainkan dari prolog sampai tamat.

**Ada**
- Prolog melawan Purnama yang memang dirancang untuk kalah, lalu 3 level dengan 3 stage dan boss.
- Tenaga dipakai bersama untuk menembak dan menghindar. Boss punya aba-aba dan jendela lengah.
- Ulang dari stage yang gagal. 75% isi palka hilang tapi bisa diambil sekali, atau korbankan kemajuan stage supaya palka utuh.
- Hangar: 4 jenis upgrade, 3 wujud kapal, 6 modul, dan toko.
- Benda di luar pandangan kamera tidak digambar, dan gambar dibatasi 60 fps.
- `npm run cek` dengan bot yang menamatkan Bumi di browser.

**Keputusan**
- Three.js, bukan Phaser: kameranya 3D, sedangkan Phaser mesin 2D.
- Kapal maju otomatis di lorong, bukan terbang bebas: nyaman dengan keyboard laptop dan kesulitannya bisa diukur bot.
- Minimal 3 level per planet, bukan 5.

**Belum ada:** grafik jadi, suara, planet lain, main di HP.
