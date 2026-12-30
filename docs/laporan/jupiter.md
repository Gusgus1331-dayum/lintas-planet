# Laporan Jupiter, versi 2.6.0

**Main:** https://gusgus1331-dayum.github.io/lintas-planet/prototipe/jupiter/ (setelah digabung)
**Status:** siap digabung dari cabang `proto/jupiter`. Lolos: 23 tes khas, tes bersama (Arena, Mars, Merkurius, Jupiter), tes khas Mars dan Merkurius, tes musik, `tamat-jupiter`, dan `kalah-jupiter`. `npm run cek` belum dijalankan, sesuai aturan kerja paralel.

## Yang bisa dimainkan

| Bagian | Isi | Lama (bot) |
|---|---|---|
| Pinggir Badai | Pemanasan yang belum bisa kalah: sumur tarik, meluncur, petir, dan peluru yang pulang | 48 dtk |
| Jali Gas Pol | Boss pembuka, boleh dilewati. Fase satu balapan, fase dua dia menempel dan meniru gerakmu. Tembakan terakhirnya adalah pilihan | 94 dtk |
| Jalan Layang Neon | Melompat dari sumur ke sumur, dan tiga kali taruhan jalur cepat atau aman | 113 dtk |
| Mata Badai | Aman cuma di cincin antara sumur dan badai. Matanya menyempit kalau kamu tidak meluncur. Di dalam mata musiknya berhenti sungguhan, dan matanya tiga kali menutup | 119 dtk |
| Io | Fase satu: mendekat ke palunya. Fase dua: arena pecah jadi pulau, dan cuma pulau tempat Io berdiri yang tidak runtuh | 120 dtk |
| Satu tombol | Mencabut suara Pipit, setelah Io | |
| Terbang Pulang | Terbang pendek tanpa suara Pipit, tanpa petunjuk, dan dengan satu alat musik yang hilang | 31 dtk |

## Mekanik khas

- **Sumur tarik** muncul pas ketukan, dan letaknya terlihat dua ketukan sebelumnya.
- **Pinggirnya** memberi satu kali menghindar gratis (meluncur). Setelahnya kapal terdorong enam ketukan: 1,3 kali lebih cepat, tembakan 1,5 kali lebih sakit, dan mesin Dewan berhenti boros.
- **Harga khas: tenaga di dalam inti sumur.** Kalau tenaganya habis dan masih di dalam, nyawanya yang terkuras.
- **Berat** bertambah tiap kena petir, sampai tiga. Tiap luncuran melepas satu.
- **Semua peluru membelok.** Peluru pemain melengkung ke sumur. Tiga peluru yang luput pulang bersama-sama, dan bisa kena boss. Tembakan Jali dan bongkah Io yang tersangkut di sumur kembali ke mereka.

## Angka

200 kali main untuk bot santai, 60 kali untuk bot jago. Kolom terakhir: bot yang sama, tapi tidak tahu sumur itu ada dan tidak pernah sengaja meluncur (200 kali, Mata Badai 100 kali).

| Babak | Target santai | Santai | Jago | Diam | Tanpa sumur, santai / jago |
|---|---|---|---|---|---|
| Pinggir Badai (aman) | | 100% | 100% | 100% | |
| Jali Gas Pol | 20 sampai 60% | 29,5% | 95% | 0% | 22,5% / 87,5% |
| Jalan Layang Neon | | 60% | 100% | 0% | 1% / 54% |
| Mata Badai | | 46,5% | 100% | 0% | 1% / 0% |
| Io | 12 sampai 17% | 16% | 95% | 0% | 0% / 46,5% |
| Terbang Pulang (aman) | | 100% | 100% | 100% | |

- Angka Jupiter: kuat dan nyawa boss di `planet.ts`. Jali `kuat` 1,5 dan nyawa 1800. Io `kuat` 1,6 dan nyawa 1500.
- **Jali masih bisa dikalahkan bot jago yang mengabaikan sumur (87,5%).** Dibiarkan, karena dia boss pembuka yang boleh dilewati dan sumur baru dikenalkan satu babak sebelumnya. Di tiga babak sesudahnya mengabaikan sumur jauh lebih rugi.
- Bot jago di Mata Badai tanpa sumur kalah semua karena dia berhenti di tengah inti. Angka bot santai yang lebih mewakili pemain.

## Keputusan yang diambil sendiri

- **Pilihan Jali lewat tombol tembak.** Setelah nyawanya habis, Jali berhenti di tengah bidikan. Delapan ketukan pertama tembakan dikunci supaya ada waktu membaca, dan supaya yang masih menahan tombol tidak salah memilih. Lalu ada empat ketukan: menembak berarti `jatuhkan`, diam berarti `tahan`. Adegan `pilih` tetap ada di alur. Kalau pilihannya sudah diambil di duel, layarnya dilompati. Kalau duelnya dilewati, layar biasa yang muncul.
- **Risiko `tahan`:** Jalan Layang Neon dimulai dengan nyawa 70. Mars sudah memakai separuh, jadi di sini lebih ringan.
- **Hadiah Jali:** siripnya membatasi berat jadi dua tumpuk.
- **Io** tidak pernah memaksa kalah. Kalau dia tumbang di percobaan pertama, dialognya beda. Hitungannya cuma ingat selama halaman terbuka, jadi setelah halaman dimuat ulang percobaan berikutnya dianggap yang pertama lagi.
- **Satu tombol:** adegan cerita berisi satu kalimat, jadi layarnya memang cuma punya tombol "Lanjut". Tidak ada tombol lewati di situ.
- **Terbang Pulang** ditambahkan supaya hilangnya Pipit terasa saat main, bukan cuma di cerita. Lamanya setengah menit dan tidak bisa kalah.
- Mesin Dewan yang boros adalah sifat kapal dari `PLANET.md`, bukan harga khas kedua.
- Kala punya tiga pesan sebelum suara Pipit dicabut, dan tidak ada satu pun sesudahnya. Tidak ada tokoh yang membahasnya, sesuai arahan.
- Pesan terakhir Dara diambil dari `docs/IDE.md`.

## Yang dipoles

Dinilai dari angka bot dan foto, bukan dari dimainkan manusia.

- **Sumur bisa diabaikan.** Ukuran pertama: bot jago yang mengabaikan sumur menang 96,7% lawan Io, lebih sering daripada yang memakainya (81,7%). Sekarang tembakan ke Io cuma terasa 15% kecuali selama terdorong. Pipit menjelaskannya, dan bilah di kiri menulis apakah tembakanmu sampai.
- **Jalan Layang Neon datar.** Berdiri diam selalu aman. Sekarang 24 ketukan tanpa meluncur ditagih petir, dan tiga sumur berturut-turut dibayar 12 nyawa.
- **Mata Badai bisa dilewati tanpa meluncur (81%).** Sekarang matanya menyempit setelah 16 ketukan tanpa meluncur. Meluncur melebarkannya, dan selama terdorong petir tidak mengejar.
- **Fase dua Io mengulang fase satu.** Diganti jadi pulau: dua retakan membagi arena, lalu semua runtuh kecuali tempat Io berdiri. Sumurnya selalu di pulau lain, jadi meluncur sekaligus jadi cara menyeberang.
- **Gerak boss.** Jali melompat jalur tiap empat ketukan, lalu di fase dua meniru gerakmu sedikit terlambat. Io melangkah berat ke arah palunya, lalu melompat antar pulau.
- **Ucapan saat boss terbuka** bergantian, tidak satu kalimat yang diulang.
- **Dari foto:** tulisan di bilah kiri terpotong, jadi dipendekkan. Jali hampir tak terlihat dari jauh, jadi mesinnya diberi api. Pilihan di akhir duel Jali tertutup antrean ucapan, jadi sekarang juga ditulis di tengah layar.

## Perubahan di `prototipe/inti`

Satu tambahan pilihan, planet lain tidak berubah: `Babak.putusan` di `tipe.ts`, dibaca di `jalan.ts`. Isinya pilihan yang sudah diambil pemain di dalam babak, dan adegan `pilih` berikutnya langsung memakainya. Tanpa itu, pilihan di duel tidak bisa sampai ke simpanan.

## Bumi yang berubah

Tidak ada.

## Perlu dinilai pemilik

1. Meluncur di pinggir sumur: terpikir terus saat bertarung, atau cepat dilupakan?
2. Tembakan terakhir ke Jali: waktunya cukup untuk memutuskan, atau terasa diburu?
3. Pulau Io: menyeberangi retakan sambil menghindar terasa jelas, atau bikin bingung?
4. Musik yang berhenti di dalam Mata Badai: tegang, atau dikira rusak?
5. Setengah menit tanpa Pipit: pas, atau kepanjangan?

## Belum dites

- Belum dimainkan manusia. Lagunya lolos tes nada dan pola, tapi belum didengarkan, dan kerasnya belum diukur seperti lagu Bumi.
- Tes bersama Jupiter lama: sekitar dua setengah menit di laptop yang sedang dipakai agen lain. Itu ikut menambah lama `npm run cek`.
- Kecepatan gambar belum diukur, sesuai aturan kerja paralel. Firefox juga belum dicoba.
- Laptop tanpa kartu grafis terpisah.
- Fase dua Jali sesudah sel pulihnya berhasil, dan dialog Io untuk menang di percobaan pertama, cuma diperiksa lewat aturan, tidak difoto.

## Serah terima

- Kode Jali untuk Neptunus: `jejak.jupiter` berisi `tahan` atau `jatuhkan`. Kalau `jatuhkan`, Elang memakai jurusnya: `salip`, `berondong`, dan `knalpot` di `prototipe/jupiter/planet.ts`.
- **Untuk Bumi Padam:** Pipit tidak bicara, Kala tidak mengirim pesan, dan lonceng di lagu tidak bunyi sampai Sena menyambungkan suaranya lagi.
- Musik bisa benar-benar berhenti dari `rasa` dengan menambahkan `hening: [ketukan mulai, ketukan selesai]`. Tipe di `inti` tidak menyebutnya, tapi mesin musiknya membacanya. Contohnya `mata` di `planet.ts`.
- Dorongan dari mekanik khas jangan lebih dari seperempat laju kapal. Tes tempat aman menyisakan persis sebanyak itu.
- `boss.gerak` dipanggil sebelum boss dianggap tumbang, jadi di situ tempat menahan boss di nyawa terakhirnya.

## Untuk penggabung

**Berkas bersama yang disentuh:** satu impor dan satu isi daftar di `prototipe/daftar.ts`, `Babak.putusan` di `prototipe/inti/tipe.ts`, dan pembacaannya di `prototipe/inti/jalan.ts`.

**CHANGELOG, rencana 2.6.0: Prototipe Jupiter**

- Sumur tarik: pinggirnya memberi menghindar gratis dan dorongan, tengahnya menguras tenaga. Semua peluru membelok ke sana, dan yang luput pulang ke kamu.
- Enam bagian: pemanasan, Jali yang kabur sambil menembak, Jalan Layang Neon dengan taruhan, Mata Badai, Io dengan palunya, dan terbang pulang.
- Tembakan terakhir ke Jali adalah pilihan: tembak atau tahan. Pilihannya tersimpan dan mengubah bagian sesudahnya.
- Lagu tema baru. Di dalam Mata Badai musiknya berhenti, dan setelah Io satu alat musiknya hilang.
- Kerangka prototipe bisa mengambil pilihan dari dalam pertarungan.

**SPEC**

`Babak.putusan(d)`: pilihan yang sudah diambil di dalam babak. Dibaca saat menang, lalu adegan `pilih` berikutnya memakainya tanpa membuka layar. Kosong berarti layar pilihan muncul seperti biasa.

### Jupiter

Angkanya di `GRAVITASI` dalam `prototipe/jupiter/gravitasi.ts`, lalu `BALAP`, `TARUHAN`, `MATA`, dan `BERAT_IO` dalam `kejadian.ts`.

| Letak | Akibat |
|---|---|
| Pinggir sumur | Satu menghindar gratis tiap 3 ketukan, lalu terdorong 6 ketukan: laju 1,3 kali, tembakan 1,5 kali, mesin tidak boros |
| Inti sumur | Tenaga berkurang 16 tiap ketukan. Kalau sudah habis, nyawa berkurang 7 tiap ketukan |

- **Berat:** kena petir menambah satu, paling banyak 3 (2 dengan sirip Jali). Tiap tumpuk memperlambat 9%. Tiap luncuran melepas satu.
- **Peluru pulang:** tiga yang luput kembali bersama-sama, dan mengurangi 60 nyawa boss kalau kena dia.
- **Jali:** lebih jauh dari 62 meter, tembakan tinggal 20%. Menembak membuatnya menjauh, meluncur mendekatkan 9 meter.
- **Jalan Layang Neon:** jalur cepat berlangsung 16 ketukan. Tidak kena sama sekali berarti satu sel pulih, atau 25 nyawa kalau selnya penuh.
- **Mata Badai:** di luar mata, petir mengejar tiap 2 ketukan. Setelah 16 ketukan tanpa meluncur matanya menyempit 0,4 tiap ketukan.
- **Io:** tembakan cuma terasa 15% kecuali selama terdorong.

**PETA-FITUR**

| Fitur | Di mana | Yang terlihat |
|---|---|---|
| Sumur tarik | Prototipe, Jupiter, Pinggir Badai | Tekan Spasi di pinggir lingkaran: tenaga tidak berkurang, dan bilahnya menulis Terdorong |
| Tembakan terakhir ke Jali | Jupiter, akhir lawan Jali | Tembak atau diam, tanpa layar pilihan |
| Taruhan | Jupiter, Jalan Layang Neon | Gerbang CEPAT di kiri dan AMAN di kanan |
| Musik berhenti | Jupiter, Mata Badai | Sunyi di dalam lingkaran, musik kembali di luar |
