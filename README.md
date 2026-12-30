# Lintas Planet

Game pesawat 3D di browser laptop. Kamu menerbangkan Pipit, kapal pos tua, dari planet ke planet untuk mencari Kala, navigator yang hilang di malam semua Suar padam. Bossnya boleh dicoba sejak awal, dan kemungkinan besar kamu dibantai dulu.

Versi 0.1.0 berisi satu planet, Bumi: prolog, 3 level dengan 3 stage, dan boss Purnama. Tampilannya masih bentuk polos.

## Main

Butuh [Node.js](https://nodejs.org) 24 atau lebih baru.

```
npm install
npm run dev
```

Buka alamat yang muncul di terminal.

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

- [CLAUDE.md](CLAUDE.md): mulai dari sini, termasuk untuk AI
- [docs/PRD.md](docs/PRD.md): apa yang dibuat dan kenapa
- [docs/SPEC.md](docs/SPEC.md): aturan game dan cara kerjanya
- [docs/CERITA.md](docs/CERITA.md): cerita delapan planet, berisi bocoran
- [CHANGELOG.md](CHANGELOG.md): perubahan tiap versi

`npm run cek` memeriksa semuanya, termasuk menamatkan Bumi di Chrome atau Edge.

Mesin 3D: [Three.js](https://threejs.org) (MIT).
