# Laporan Merkurius, versi 2.4.0

**Main:** https://gusgus1331-dayum.github.io/lintas-planet/prototipe/merkurius/
**Status:** SELESAI

## Yang bisa dimainkan

| Bagian | Isi | Lama (bot) |
|---|---|---|
| Siang Panjang | Pemanasan yang belum bisa kalah: bayangan yang pindah, sirip cermin, dan cermin yang bisa diputar | 39 detik |
| Si Suluh | Boss pembuka, boleh dilewati. Dia menyorot yang paling panas, jadi panaskan bangkai di dekatnya | 53 sampai 55 detik |
| Garis Fajar | Siang mengejar dari belakang. Menembak dan kena serangan membuatnya mendekat | 93 sampai 101 detik |
| Kebun Cermin | Cermin yang ditembak melempar sinarnya ke seberang, sambil mencari bayangan | 114 sampai 120 detik |
| Induk Laron | Fase pertama cuma bayangannya yang jelas. Fase kedua sayapnya menutup matahari, dan lagunya jadi nina bobo | 91 sampai 104 detik |
| Pilihan | Membiarkan Induk Laron lewat, atau menghabisinya | |

Sekali jalan tanpa kalah sekitar 7 menit ditambah cerita. Dengan 3 sampai 4 percobaan di boss utama jadi sekitar 11 menit.

## Angka

| Bagian | Bot santai menang (200 kali) | Bot jago menang (60 kali) |
|---|---|---|
| Si Suluh | 57% | 97% |
| Garis Fajar | 61% | 100% |
| Kebun Cermin | 85% | 100% |
| Induk Laron | 26%, targetnya 25 sampai 33% | 98% |

- Pemain yang diam kalah di semua bagian selain pemanasan.
- `npm run cek` hijau di Chrome dan Firefox. Merkurius 60 fps di 1080p di keduanya.
- Sebelumnya cek merah dua kali di uji tombol D game utama. Penyebabnya bukan Merkurius: di Chrome yang baru dibuka, frame pertama penerbangan Bumi kadang macet sampai 1 detik (terukur 967 ms), dan uji menunggu 0,7 detik jam dinding. Sekarang uji menunggu 0,6 detik waktu permainan. Batas geraknya tidak diubah.
- Panas tidak bisa diabaikan. Bot yang sama tapi tidak pernah mencari bayangan menang 0% lawan kedua boss, dan 50% di Kebun Cermin.

## Yang dipoles

Setelah versi pertama jalan, tiga bagian terasa datar dan diubah:

| Bagian | Sebelum | Sesudah |
|---|---|---|
| Garis Fajar | Siang hampir tidak pernah mengejar, bot santai menang 97% | Jaraknya lebih dekat, jadi terkejar itu sungguhan. 61% |
| Si Suluh | Melayang ke kiri dan kanan | Berjalan pelan ke yang paling hangat, dan berhenti saat mengusap mata |
| Induk Laron, terang | Bersembunyi di bayangan selalu aman | Jurus baru: dia menyergap tempat bayangan berada, jadi pemain harus keluar masuk |
| Induk Laron, gelap | Panas tidak berarti lagi, jadi boleh menembak terus | Dia merasakan panas. Mesin yang panas membuat terkamannya mengikuti lebih lama, dan dia mengitari makin rapat |
| Kebun Cermin | Bot santai selalu menang | 85% |

## Keputusan yang diambil sendiri

- **Penyimpangan dari protokol lama:** satu sesi seharusnya mengerjakan satu planet saja. Atas permintaan pemilik, sesi ini meneruskan Merkurius dari sesi lain, lalu mengerjakan T3 sampai T8 dengan agen paralel. `docs/PROTOKOL.md` sudah disesuaikan.
- Tembakan langsung ke Si Suluh cuma seperempat, kecuali saat dia mengusap mata. Tanpa itu bot menang 97% tanpa pernah memanaskan bangkai, jadi mekaniknya tidak terpakai.
- Kalimat Si Suluh tentang yang jatuh setahun lalu dibuat lebih samar, supaya twist kotak hitam tidak terbaca terlalu awal.
- Hadiah Si Suluh: sirip siap lagi dalam 4 ketukan, bukan 10.
- Induk Laron tetap terlihat samar di fase pertama. Kalau hilang total, pemain tidak tahu ke mana menembak.
- **Menyimpang dari `PROTOKOL.md`:** Merkurius dimulai di sesi T0 dan T1, lalu diselesaikan di sesi lain yang juga mengerjakan planet berikutnya, atas permintaan pemilik. Sejak di tengah tugas ini, planet lain dikerjakan paralel oleh beberapa agen, juga atas permintaannya.

## Bumi yang berubah

Tidak ada.

## Perlu dinilai pemilik

1. Bayangan yang pindah: terasa seperti dikejar panas, atau cuma repot?
2. Si Suluh: terpikir sendiri untuk memanaskan bangkainya?
3. Induk Laron di fase pertama: menarik dicari, atau bikin kesal karena susah dilihat?
4. Fase kedua dengan nina bobo: terasa sedih, atau malah kehilangan tegang?
5. Langitnya terang sekali. Nyaman dilihat lama, atau menyilaukan?

## Belum dites

- Belum dimainkan manusia, dan lagunya belum didengarkan. Kerasnya sudah disamakan dengan lagu Bumi di 2.10.0.
- Bot jarang memakai sirip, jadi untung dari sirip dan dari hadiah Si Suluh tidak terlihat di angka bot. Yang diuji cuma bahwa mekaniknya jalan.
- Laptop tanpa kartu grafis terpisah.
- Macet di awal penerbangan Bumi di Chrome belum diperbaiki. Dugaannya panel layar belum disiapkan saat memuat, seperti yang dulu diperbaiki di prototipe. Dicoba di versi berikutnya.

## Serah terima

- Yang baru di `prototipe/inti`: sasaran tembak yang bukan boss (`alat`), `incar`, `tangkis`, `tombol`, `nilai` untuk bot, `kunciTembak`, lagu teredam, `d.hitung.tembak`, `d.bekal.semua` (pilihan semua planet), dan `syarat.jika`.
- Bug yang ditemukan tes: menembak tidak pernah menambah panas, karena aturannya menebak dari letak peluru yang sudah maju. Hitung lewat `d.hitung`, jangan menebak.
- `uji/seimbang-prototipe.ts` bisa mencoba banyak angka sekaligus dalam sekitar 10 detik. Pakai itu sebelum menebak.
- Kode untuk planet lain: `jejak.merkurius` berisi `lepas` atau `habisi`.
