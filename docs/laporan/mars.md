# Laporan Mars, versi 2.3.0

**Main:** https://gusgus1331-dayum.github.io/lintas-planet/prototipe/mars/
**Status:** SELESAI

## Yang bisa dimainkan

| Bagian | Isi | Lama (bot) |
|---|---|---|
| Gerbang Debu | Pemanasan yang belum bisa kalah: antena, ranjau, badai, dan cara amarah naik turun | 31 detik |
| Kompor | Boss pembuka, boleh dilewati. Memantulkan tembakan selama toanya tertutup | 63 sampai 84 detik |
| Ladang Bangkai | Badai bergelombang, berlindung di balik bangkai yang lalu runtuh | 111 detik |
| Pilihan | Menolong Jali, atau mengejar Suar | |
| Pawai Terakhir | Ikut barisan mesin perang yang berjalan. Nyawa mulai separuh kalau menolong Jali | 100 detik |
| Fobos dan Deimos | Dua boss sekaligus. Yang tersisa meniru jurus saudaranya dan memanggil namanya | 92 sampai 105 detik |

Sekali jalan tanpa kalah sekitar 7 menit ditambah cerita. Dengan 2 sampai 3 percobaan di boss utama jadi sekitar 10 menit.

## Angka

| Bagian | Bot santai menang (200 kali) | Bot jago menang (60 kali) |
|---|---|---|
| Kompor | 43% | 98% |
| Ladang Bangkai | 45% | 100% |
| Pawai, setelah menolong Jali | 67% | 100% |
| Pawai, tanpa menolong | 97% | 100% |
| Fobos dan Deimos | 42,5%, targetnya 33 sampai 50% | 100% |

- `npm run cek` hijau penuh di putaran kedua. Putaran pertama merah di satu uji: tombol D di game utama, Chrome. Uji itu lolos tiga kali saat diulang sendirian. Dugaannya laptop tersendat karena ada perintah lain berjalan bersamaan, tapi itu tidak dibuktikan.
- Pemain yang diam selalu kalah.
- Amarah memang membedakan cara main. Lawan Kompor, bot santai yang kadang terpancing meledak di hampir semua percobaan. Bot jago yang sabar cuma di 3%.
- Kecepatan 1080p: 60 fps di Chrome dan Firefox (RTX 2050).
- Unduhan halaman Mars: 775 KB mentah, 216 KB terkompres, belum termasuk huruf. Halaman utama game: 1.011 KB mentah, 301 KB terkompres. Sejak sebelum prototipe ada, naiknya 3,9 KB mentah.

## Keputusan yang diambil sendiri

- Amarah reda pelan (2 tiap ketukan). Waktu dibuat cepat, marah hampir tidak pernah terasa di stage.
- Pilihan Jali diletakkan di antara dua stage, karena risikonya menyangkut stage kedua.
- Hadiah Kompor: satu pelat tambahan saat melawan Fobos dan Deimos.
- Harga khas Mars cuma Amarah. Pasir di mesin adalah debuff, bukan harga tambahan.
- Layar merah penuh saat badai diredupkan, supaya tidak menyilaukan.
- **Menyimpang dari `PROTOKOL.md`:** Mars dikerjakan di sesi yang sama dengan T0, bukan sesi baru, atas permintaan pemilik supaya antrean jalan terus tanpa dia.

## Bumi yang berubah

| Apa | Kenapa | Cara membatalkan |
|---|---|---|
| Setelan `uTebal` di `src/tampilan/tanda.ts` | Tanda merah harus terbaca di langit merah. Di Bumi nilainya nol, jadi tampilannya sama | Hapus `uTebal` dari berkas itu, dan `tebal` di `prototipe/inti/panggung.ts` |

## Perlu dinilai pemilik

1. Apakah marah terasa sebagai godaan (tembakan lebih sakit), atau cuma hukuman?
2. Kompor: ketahuan tidak kapan harus menahan tembakan?
3. Memancing laras Deimos ke Fobos: terpikir sendiri, atau harus dibaca dulu?
4. Lagu pawainya: cocok, atau mengganggu setelah lama?
5. Nyawa separuh setelah menolong Jali: berat tapi pantas, atau bikin menyesal?

## Belum dites

- Belum dimainkan manusia. Lagunya lolos tes nada dan pola, tapi belum didengarkan. Kerasnya sudah disamakan dengan lagu Bumi di 2.10.0.
- Bot santai cuma patokan. Percobaan orang sungguhan bisa beda.
- Laptop tanpa kartu grafis terpisah.
- Peta planet dengan titik dan garis belum ada. Bagian yang sudah dicapai dipilih dari daftar di layar awal.

## Serah terima

- Yang baru di `prototipe/inti` dan bisa dipakai ulang: boss lebih dari satu (`lawan` berupa daftar, `faseLanjut`), benda terbang (`hp` di serangan), lajur aman (`lindung`, `geser`), ejekan dan obrolan (`ucap` di kalimat, `radio` di babak), adegan bersyarat (`syarat`), serta `rasa` untuk lapis lagu.
- `d.hitung.ucap` ikut naik untuk semua ucapan dari kalimat. Mars cuma menghitungnya sebagai ejekan saat melawan Kompor.
- Debuff yang hilang "setelah berhenti menembak" harus dihitung sejak debuff-nya muncul. Awalnya pasir langsung bersih di saat yang sama, karena pemain kebetulan sedang tidak menembak. Tes yang menemukannya ada di `uji/mars.test.ts`.
- Tes tempat aman memakan sekitar 15 detik untuk Mars, karena urutan stage-nya panjang.
- Kode Jali untuk Neptunus: `jejak.mars` berisi `tolong` atau `kejar`.
