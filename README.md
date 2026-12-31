# Lintas Planet

Game pesawat 3D di browser laptop. Kamu menerbangkan Pipit, kapal pos tua, dari planet ke planet untuk mencari Kala, navigator yang hilang di malam semua Suar padam. Bossnya boleh dicoba sejak awal, dan kemungkinan besar kamu dibantai dulu.

**Versi 2.1, Bumi Berirama:** 7 lokasi dari teluk sampai balik Bulan, 19 stage, dan 3 boss yang menyerang pas ketukan lagunya. Makin jarang kamu kena, makin lengkap musiknya.

**Versi 2.11, Mars:** 7 lokasi, 18 ruangan, dan 4 pertarungan boss dengan lagu sendiri-sendiri. Marah membuat tembakanmu kuat, tapi kelamaan marah bikin rugi. Terbuka setelah Bumi tamat.

![Peta Bumi](docs/gambar/peta.jpg)

| | |
|---|---|
| ![Teluk Dermaga](docs/gambar/teluk.jpg) | ![Melawan Panen-07](docs/gambar/kaldera.jpg) |
| ![Kota Dermaga](docs/gambar/kota.jpg) | ![Lapak Togar](docs/gambar/lapak.jpg) |

## [▶ Main sekarang](https://gusgus1331-dayum.github.io/lintas-planet/)

Pencet tautan di atas, tanpa memasang apa pun. Pakai laptop dengan Firefox, Chrome, atau Edge terbaru. Pembukaan pertama butuh beberapa detik. Kalau terasa berat, pilih paket **Ringan** di Pengaturan.

| Tombol | Fungsi |
|---|---|
| `W A S D` atau panah | Gerak |
| `J` atau klik kiri | Tembak, memakai tenaga |
| `Spasi` atau `K` | Menghindar, kebal sebentar. Lebih hemat kalau pas ketukan |
| `E` atau `L` | Pakai sel pulih |
| `Q`, `I`, atau klik kanan | Paket Kilat, saat meternya penuh |
| `Esc` | Jeda |
| `F3` | Statistik fps |

Kemajuan tersimpan di browser yang dipakai, dan hilang kalau data browser dihapus.

**Prototipe planet (sejak 2.2):** planet setelah Bumi dicoba dulu dalam bentuk kasar di [halaman prototipe](https://gusgus1331-dayum.github.io/lintas-planet/prototipe/). Gambarnya sengaja polos dan ceritanya berisi bocoran. Sekarang isinya Mars, Merkurius, Venus, Jupiter, Bumi Padam, Saturnus, Uranus, Neptunus dengan tiga akhir, dan Arena Uji untuk mencoba gerakan dan serangan. Rangkuman semuanya ada di [docs/laporan/ringkasan.md](docs/laporan/ringkasan.md).

## Mengembangkan

Butuh [Node.js](https://nodejs.org) 24 atau lebih baru dan Git. Jalankan berurutan:

```
git clone https://github.com/Gusgus1331-dayum/lintas-planet.git
cd lintas-planet
npm install
npm run dev
```

Setiap push ke `main` yang lolos tes otomatis terbit ke tautan main di atas.

- [CLAUDE.md](CLAUDE.md): mulai dari sini, termasuk untuk AI
- [docs/PRD.md](docs/PRD.md): apa yang dibuat dan kenapa
- [docs/SPEC.md](docs/SPEC.md): aturan game utama, dan [docs/SPEC-PROTOTIPE.md](docs/SPEC-PROTOTIPE.md) untuk planet prototipe
- [docs/CERITA.md](docs/CERITA.md): cerita delapan planet, berisi bocoran
- [CHANGELOG.md](CHANGELOG.md): perubahan tiap versi

`npm run cek` memeriksa semuanya, termasuk menamatkan Bumi di Chrome atau Edge, dan mencoba kontrolnya di Firefox. Setiap planet prototipe ikut diperiksa.

Mesin 3D: [Three.js](https://threejs.org) (MIT). Huruf: Grenze Gotisch, IM Fell English, dan Alegreya Sans ([SIL OFL 1.1](public/lisensi-huruf.txt)). Gambar, wajah tokoh, efek suara, dan musik dibuat kode di repo ini.
