# Laporan Saturnus, T6

**Main:** https://gusgus1331-dayum.github.io/lintas-planet/prototipe/saturnus/ (setelah digabung ke `main`)
**Status:** SELESAI di cabang `proto/saturnus`, belum digabung

## Yang bisa dimainkan

Tidak ada tombol tembak. Menahan J atau klik berarti **lepas tangan**: kapal terbawa arus, tenaganya pulih, dan gerbang melebar, tapi kendalinya tinggal sedikit dan tidak bisa menghindar.

| Bagian | Isi | Lama (bot jago) |
|---|---|---|
| Belajar Lagi | Pemanasan yang belum bisa kalah: lepas tangan, melawan arus, gerbang | 44 detik |
| Kancil | Boss pembuka, boleh dilewati. Balapan: tempel ekornya sambil lepas tangan, lalu potong jalurnya. Bisa juga menang dengan mengalah di tikungan terakhir | 58 detik |
| Ladang Cincin | Gerbang di atas arus, es rebah dan bongkah di sela-selanya | 107 detik |
| Yang Pernah Lewat | Kabut. Jejak nisan selalu aman selama tenagamu ada, pintasan emas lebih cepat tapi jauh dari jejak | 113 detik |
| Pilihan | Mengaku kepada Titan, atau diam | |
| Titan | Sentuh tandanya sambil lepas tangan, lalu jawab pertanyaannya dengan letak kapal. Fase kedua, tandanya ada di dalam genggamannya | 85 detik kalau mengaku, 41 detik kalau diam |

Sekali jalan tanpa kalah sekitar 7 menit ditambah cerita. Dengan beberapa percobaan di boss utama perkiraannya sekitar 10 menit. Itu hitungan dari lama main bot, belum diukur pada orang.

## Angka

Bot santai dan bot jago dari `uji/seimbang-prototipe.ts`, bot santai 200 kali.

| Bagian | Bot santai menang | Bot jago menang | Pemain diam |
|---|---|---|---|
| Kancil | 56%, targetnya 20 sampai 60% | 100% | selalu kalah |
| Ladang Cincin | 46% | 100% | selalu kalah |
| Yang Pernah Lewat | 62,5% | 100% | selalu kalah |
| Titan, `jejak` kosong | 24%, targetnya 20 sampai 25% | 100% | selalu kalah |
| Titan, `jejak=mengaku` | 24% | 100% | selalu kalah |
| Titan, `jejak=diam` | 75,5% | 100% | selalu kalah |

Bot yang mengabaikan mekaniknya, 40 kali per bagian. Semuanya bot jago yang satu tombolnya diubah:

| Bagian | Biasa | Tidak pernah lepas tangan | Lepas tangan terus | Lepas tangan tanpa mengemudi |
|---|---|---|---|---|
| Kancil | 100% | 0% | 10% (menang dengan mengalah) | 0% |
| Ladang Cincin | 100% | 0% | 0% | 0% |
| Yang Pernah Lewat | 100% | 0% | 0% | 0% |
| Titan | 100% | 0% | 0% | 0% |

- Tes khas (21), tes musik (4), dan tes bersama untuk Saturnus (6) hijau. `tsc` dan `vite build` bersih.
- `tamat-saturnus` dan `kalah-saturnus` hijau di browser.
- `npm run cek` tidak dijalankan, sesuai pembagian kerja. Itu bagian penggabung.

## Yang dipoles

| Yang kurang | Jadi | Kenapa |
|---|---|---|
| Ladang dan Yang Pernah Lewat bisa dimenangkan tanpa pernah lepas tangan | Tenaga cuma pulih saat lepas tangan. Di kabut, layar yang kendur berderak dan memanggil serangan | Mekanik khasnya tidak boleh bisa diabaikan |
| Titan dan Ladang bisa dimenangkan dengan menahan lepas tangan terus | Jawaban sambil lepas tangan tidak dihitung, Titan bertanya lagi. Di ladang sebagian es rebah tepat di atas arus | Yang diuji adalah memilih waktunya |
| Fase kedua Titan cuma mengulang tangan dan ombak | Jurus Menatap: yang mengemudi cuma aman di lubang sempit, yang lepas tangan aman di daerah luas. Matanya membesar | Fase pertama minta kamu bergerak, fase kedua minta kamu berhenti |
| Kancil tidak punya saat lengah | Waktu ngambek dan menoleh dia lupa berbelok | Tingkahnya ikut mengubah cara mengejarnya |
| Mengalah dari Kancil terlalu gampang | Butuh 6 ketukan, dulu 4 | Harus terasa sebagai keputusan |
| Pertanyaan Titan bisa tertunda ucapan lain | Pertanyaannya tampil di antara dua jawaban | Dua jawaban tanpa pertanyaan tidak bisa dipilih |

Musik, alur cerita, dan dialog dibaca ulang dan tidak diubah di putaran ini.

## Keputusan yang diambil sendiri

- Harga khasnya tenaga: habis kalau melawan arus, pulih cuma saat lepas tangan. Debuff-nya Tergesa, muncul karena sering ganti arah dan hilang setelah meluncur empat ketukan sejak muncul.
- Kalah dari Titan ditulis "Titan menurunkanmu pelan" dan kapalnya turun pelan. Kalah balapan ditulis "Kancil sampai duluan".
- Memilih diam membuat Titan jauh lebih gampang (empat tanda, tanpa pertanyaan). Harganya di cerita: nisan tetap gelap dan dia tidak datang lagi.
- Hadiah Kancil: kendali saat lepas tangan naik dari 17% ke 30%.
- Tidak ada jawaban Titan yang salah. Yang jujur membuatnya mendekat dan tanda berikutnya lebih cepat, yang mengelak membuatnya menjauh.

## Bumi yang berubah

Tidak ada. `prototipe/inti` juga tidak diubah. Teks petunjuk tombol dan judul layar kalah diganti dari `prototipe/saturnus/main.ts`.

## Perlu dinilai pemilik

1. Lepas tangan: terasa sebagai pilihan, atau cuma tombol isi tenaga?
2. Tergesa: ketahuan kenapa muncul, atau terasa menghukum tanpa sebab?
3. Menjawab Titan dengan letak kapal sambil menghindar: cukup waktu untuk membaca?
4. Mengalah dari Kancil: terpikir sendiri, atau baru tahu dari kiat setelah kalah?
5. Titan jauh lebih gampang kalau diam: pantas, atau membuat pilihan jujur terasa rugi?

## Belum dites

- Belum dimainkan manusia, dan lagunya belum didengarkan. Yang diperiksa cuma nada, pola, dan bahwa alat musiknya satu.
- Uji browser cuma lewat alat proyek. Firefox tidak dicoba khusus, padahal pemilik bermain di sana.
- Kecepatan gambar dan besar unduhan tidak diukur.
- Fotonya di 1366x768. Kotak jawaban belum dilihat di layar lebih kecil.
- Turun pelan saat kalah dari Titan belum dilihat bergerak. Yang dilihat cuma layar sesudahnya.

## Serah terima

- `lepas(d)` dan `LONGGAR` di `arus.ts`: serangan yang melebar mengganti `s.def`, jadi gambar, tabrakan, dan bot selalu sama.
- Kalimat di Ladang Cincin harus mulai di kelipatan 16 ketukan, supaya gerbangnya jatuh di atas arus.
- Kalimat baru untuk Yang Pernah Lewat butuh jejak di `JEJAK`. Tesnya memastikan jejak itu aman dan terkejar.
- Untuk Neptunus: `jejak.saturnus` berisi `mengaku` atau `diam`.
- Petunjuk twist bertanda `(*)` ada di cerita Kancil: ada kapal kuning yang pernah mengalah di tikungan itu.

## Untuk penggabung

- **Konflik yang mungkin:** cuma `prototipe/daftar.ts`, satu impor dan satu baris paling bawah.
- **CHANGELOG:** "Prototipe Saturnus: planet tanpa tembakan. Tahan J untuk lepas tangan dan terbawa arus, balapan lawan Kancil, ikuti jejak nisan di kabut, lalu jawab pertanyaan Titan. Mengaku atau diam mengubah lawan terakhirnya."
- **PETA-FITUR:** `| Lepas tangan di Saturnus | Prototipe, Saturnus, tahan J atau klik | Layar mengembang, kapal terbawa arus, dan gerbang melebar |`
- **SPEC prototipe:**

| Aturan | Angka |
|---|---|
| Kendali saat lepas tangan | 17%, atau 30% setelah mengalahkan Kancil. Tidak bisa menghindar |
| Tenaga | Pulih 1,7 kali saat lepas tangan, tidak pulih saat tidak. Melawan arus memakan 13 per ketukan |
| Layar kendur | Di bawah 8 tenaga, laju 68% saat mengemudi |
| Tergesa | Ganti arah menambah 20, reda 13 per ketukan, penuh di 100. Hilang setelah 4 ketukan lepas tangan |
| Lebar gerbang dan genggaman | Jari-jari 5,6 saat lepas tangan. Tatapan 8 |
| Tepat | Lepas tangan di tengah: +3 nyawa, +15 tenaga, tergesa turun 30 |
| Kancil | Jarak 1500, garis di ketukan 128, mengalah 6 ketukan mulai ketukan 112 |
| Titan | 7 tanda kalau mengaku, 4 kalau diam. Menjawab dalam 5 ketukan dengan tangan di kemudi |
