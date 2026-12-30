# Laporan Jupiter, versi 2.6.0

**Main:** https://gusgus1331-dayum.github.io/lintas-planet/prototipe/jupiter/ (setelah digabung)
**Status:** dikerjakan di cabang `proto/jupiter`

## Yang bisa dimainkan

| Bagian | Isi | Lama (bot) |
|---|---|---|
| Pinggir Badai | Pemanasan yang belum bisa kalah: sumur tarik, meluncur, petir, dan peluru yang pulang | LAMA_pinggir |
| Jali Gas Pol | Boss pembuka, boleh dilewati. Fase satu balapan, fase dua dia menempel dan meniru gerakmu. Tembakan terakhirnya adalah pilihan | LAMA_jali |
| Jalan Layang Neon | Melompat dari sumur ke sumur, dan tiga kali taruhan jalur cepat atau aman | LAMA_neon |
| Mata Badai | Aman cuma di cincin antara sumur dan badai. Di dalam mata musiknya berhenti sungguhan, dan matanya tiga kali menutup | LAMA_mata |
| Io | Fase satu: mendekat ke palunya. Fase dua: arena pecah jadi pulau, dan cuma pulau tempat Io berdiri yang tidak runtuh | LAMA_io |
| Satu tombol | Mencabut suara Pipit, setelah Io | |
| Terbang Pulang | Terbang pendek tanpa suara Pipit, tanpa petunjuk, dan dengan satu alat musik yang hilang | LAMA_sunyi |

## Mekanik khas

- **Sumur tarik** muncul pas ketukan, dan letaknya terlihat dua ketukan sebelumnya.
- **Pinggirnya** memberi satu kali menghindar gratis (meluncur). Setelahnya kapal terdorong empat ketukan: lebih cepat, tembakan lebih sakit, dan mesin Dewan berhenti boros.
- **Harga khas: tenaga di dalam inti sumur.** Kalau tenaganya habis dan masih di dalam, nyawanya yang terkuras.
- **Berat** bertambah tiap kena petir, sampai tiga. Tiap luncuran melepas satu.
- **Semua peluru membelok.** Peluru pemain melengkung ke sumur. Tiga peluru yang luput pulang bersama-sama, dan bisa kena boss. Tembakan Jali dan bongkah Io yang tersangkut di sumur kembali ke mereka.

## Angka

ANGKA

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

POLES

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
- Kecepatan gambar belum diukur, sesuai aturan kerja paralel. Firefox juga belum dicoba.
- Laptop tanpa kartu grafis terpisah.

## Serah terima

- Kode Jali untuk Neptunus: `jejak.jupiter` berisi `tahan` atau `jatuhkan`. Kalau `jatuhkan`, Elang memakai jurusnya: `salip`, `berondong`, dan `knalpot` di `prototipe/jupiter/planet.ts`.
- **Untuk Bumi Padam:** Pipit tidak bicara, Kala tidak mengirim pesan, dan lonceng di lagu tidak bunyi sampai Sena menyambungkan suaranya lagi.
- Musik bisa benar-benar berhenti dari `rasa` dengan menambahkan `hening: [ketukan mulai, ketukan selesai]`. Tipe di `inti` tidak menyebutnya, tapi mesin musiknya membacanya. Contohnya `mata` di `planet.ts`.
- Dorongan dari mekanik khas jangan lebih dari seperempat laju kapal. Tes tempat aman menyisakan persis sebanyak itu.
- `boss.gerak` dipanggil sebelum boss dianggap tumbang, jadi di situ tempat menahan boss di nyawa terakhirnya.

## Untuk penggabung

GABUNG
