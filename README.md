# Lintas Planet

Game pesawat 3D di browser laptop. Kamu menerbangkan Pipit, kapal pos tua, dari planet ke planet untuk mencari Kala, navigator yang hilang di malam semua Suar padam. Bossnya boleh dicoba sejak awal, dan kemungkinan besar kamu dibantai dulu.

Versi 0.1.0 berisi satu planet, Bumi: prolog, 3 level dengan 3 stage, dan boss Purnama. Tampilannya masih bentuk polos.

## [▶ Main sekarang](https://gusgus1331-dayum.github.io/lintas-planet/)

Pencet tautan di atas, tanpa memasang apa pun. Pakai laptop dengan Firefox, Chrome, atau Edge terbaru.

| Tombol | Fungsi |
|---|---|
| `W A S D` atau panah | Gerak |
| `J` atau klik kiri | Tembak, memakai tenaga |
| `Spasi` atau `K` | Menghindar, kebal sebentar |
| `E` atau `L` | Pakai sel pulih |
| `Esc` | Jeda |
| `F3` | Statistik fps |

Kemajuan tersimpan di browser yang dipakai, dan hilang kalau data browser dihapus.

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
- [docs/SPEC.md](docs/SPEC.md): aturan game dan cara kerjanya
- [docs/CERITA.md](docs/CERITA.md): cerita delapan planet, berisi bocoran
- [CHANGELOG.md](CHANGELOG.md): perubahan tiap versi

`npm run cek` memeriksa semuanya, termasuk menamatkan Bumi di Chrome atau Edge, dan mencoba kontrolnya di Firefox.

Mesin 3D: [Three.js](https://threejs.org) (MIT).
