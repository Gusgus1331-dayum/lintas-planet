# Laporan Venus, versi 2.5.0

**Main:** https://gusgus1331-dayum.github.io/lintas-planet/prototipe/venus/ (setelah digabung dan diterbitkan)
**Status:** SELESAI di cabang `proto/venus`, belum digabung

## Yang bisa dimainkan

| Bagian | Isi | Lama (bot jago) |
|---|---|---|
| Kota di Dalam Awan | Pembuka yang belum bisa kalah: sonar, lonceng, dan bekas bunyi | 37 detik |
| Tiga Penagih | Boss pembuka, boleh dilewati. Cari yang asli lewat bayangannya | 64 detik |
| Antar Surat | Delapan surat. Alamatnya cuma terbaca dengan sonar. Lima yang balik berarti gagal | 101 detik |
| Pasar Tenggelam | Asam naik dan beriak kalau kamu berisik, tapi warga cuma bisa menyusul kalau mendengarmu | 100 detik |
| Gema | Boss utama. Terbang di tempatmu empat ketukan lalu dan mengulang tembakanmu | 95 detik |
| Pilihan | Memberi Gema nama, atau memecahkan cerminnya | |

Bagian mainnya sekitar 6,5 menit untuk bot jago, ditambah cerita. Dengan beberapa percobaan di Gema perkiraannya 10 menit atau lebih. Itu hitungan, bukan hasil main orang.

**Mekanik khas, sonar (Q):** kabut terbuka 4 ketukan dan tanda bahaya terlihat 4 ketukan lebih awal. Ditekan bersamaan dengan lonceng (tiap 8 ketukan), bunyinya tertutup. Di luar itu, musuh menjawab.
**Harga khas, bunyi:** serangan yang mengincar jatuh ke tempat bunyi terakhirmu. Tembakan, sonar yang terdengar, dan hindaran di luar ketukan semuanya berbunyi.
**Debuff, berembun:** hampir diam 6 ketukan membuat pinggir layar buram. Menghindar membersihkannya.

## Angka

| Bagian | Bot santai menang (200 kali) | Bot jago (60 kali) | Bot diam | Jago tanpa sonar | Jago asal menekan sonar |
|---|---|---|---|---|---|
| Kota di Dalam Awan | 100% (belum bisa kalah) | 100% | 100% | | |
| Tiga Penagih | 38,5%, target 20 sampai 60% | 100% | 0% | 5% | 0% |
| Antar Surat | 85,5% | 100% | 0% | 0% | 0% |
| Pasar Tenggelam | 55% | 100% | 0% | 0% | 3% |
| Gema | 23,5%, target 20 sampai 25% | 96,7% | 0% | 5% | 5% |

- Dua kolom terakhir (60 kali) memakai bot dengan refleks yang sama dengan bot jago, tapi tidak tahu aturan khas Venus. Sebelum diperbaiki, bot tanpa sonar menang 95% lawan Penagih dan 100% di Pasar dan Gema.
- `uji/venus.test.ts` dan `uji/musik.test.ts`: 24 lulus, 0 gagal.
- `uji/prototipe.test.ts` untuk semua planet di cabang ini: hijau semua.
- Browser: `tamat-venus` dan `kalah-venus` hijau.
- `npm run cek` dan uji kecepatan tidak dijalankan di cabang ini, sesuai aturan kerja paralel.

## Keputusan yang diambil sendiri

- Pemain yang diam 4 ketukan membuat Gema bergerak sendiri dan mengincar detak jantungnya tiap 3 ketukan. Bot diam kalah dalam 29 detik.
- Tembakan ke Gema yang masih melayang cuma 15% kekuatannya. Kerusakan utama datang dari jebakan: lonceng jatuh di fase satu, dua gema bertabrakan di fase dua.
- Kalau 20 ketukan tidak terjebak, rekaman Gema bertambah satu lapis dan nyawanya pulih pelan.
- Menembak penagih palsu menambah satu penagih (paling banyak lima), dibalas stempel, dan memulihkan yang asli.
- Hadiah Tiga Penagih: lonceng saku, yang membuat waktu senyapnya dua kali lebih lebar.
- Di tengah Pasar, lonceng kota tenggelam. Sejak itu semua sonar terdengar.
- Kata "Kita kebaca dua" cuma muncul sebagai kalimat Pipit. Artinya tidak dijelaskan di layar.

## Yang dipoles

| Apa | Kenapa |
|---|---|
| Surat yang balik, rombongan warga, bunga penagih, dan jebakan Gema | Tanpa ini sonar bisa diabaikan sama sekali |
| Fase dua Penagih bertukar tempat secara terlihat | Fase satu soal sonar, fase dua soal mata |
| Fase dua Gema: lari jauh lalu berhenti mendadak | Fase satu menuntun ke lonceng. Fase dua butuh gerakan yang lain |
| Jurus Rekaman Lama, Tagihan Palsu, Lorong Suara, Arah Bohong | Boss sebelumnya terlalu sering mengulang jurus yang sama |
| Gema mengucapkan kalimat lama Sena dari Mars dan Merkurius | Musuhnya terasa punya hubungan dengan cerita |
| Sonar berbunyi sebagai nada lagu dan memantul dua kali | Bunyinya menyatu dengan musik |
| Gema dibesarkan dan digambar di depan tanda merah, titik jejaknya juga | Di foto pertama Gema hampir tidak terlihat |
| Embun ditipiskan dan cuma di pinggir | Sebelumnya menutupi separuh layar dan tanda bahaya |
| Perahu warga digambar, lampionnya menyala setelah mendengar | Sebelumnya cuma ada di tulisan |
| Tulisan ukuran sonar dipendekkan dan warnanya digelapkan | Terpotong, dan huruf terang di atas batang terang sulit dibaca |

## Bumi yang berubah

Tidak ada. `src` dan `prototipe/inti` tidak disentuh.

## Perlu dinilai pemilik

1. Menekan sonar bersamaan dengan lonceng: terasa sebagai irama, atau sebagai menunggu?
2. Serangan mengejar bunyi terakhir: ketahuan sendiri, atau terasa acak?
3. Menuntun Gema ke lonceng: terpikir setelah petunjuk di layar, atau masih bingung?
4. Pasar: jelas tidak kapan harus berisik dan kapan harus diam?
5. Gema yang pulih kalau tidak dijebak: menekan, atau bikin kesal?

## Belum dites

- Belum dimainkan manusia. Lagu dan bunyi sonar belum didengarkan, cuma lolos tes nada dan pola.
- Kecepatan gambar di Venus belum diukur, termasuk di laptop tanpa kartu grafis terpisah.
- Bot santai cuma patokan. Bot itu diberi tahu cara memakai sonar, jadi pemain baru bisa lebih sering kalah di awal.
- Dua adegan setelah pilihan belum dilihat di foto.

## Serah terima

- `incar` di babak menentukan sasaran serangan 'kamu'. Venus memakainya untuk bekas bunyi, dan bisa dipakai planet lain.
- `khas.ketuk` disimpan tiap langkah untuk menghitung selisih ketukan. Fungsi yang memerlukan selisihnya harus membacanya sebelum `sonar()` dipanggil.
- Tes "semua serangan bisa dihindari" memakan sekitar 40 detik untuk Venus.
- Posisi Gema dibaca dari catatan gerakan pemain lewat `dulu(d, ketukan)`. Gambar, tembakan ulang, dan jebakan memakai fungsi yang sama.

## Untuk penggabung

**CHANGELOG, 2.5.0: Prototipe Venus**

- Planet prototipe Venus: lima babak, dua boss, satu pilihan, dan lagu sendiri.
- Sonar: membuka kabut dan memperlihatkan bahaya lebih awal, tapi terdengar musuh kalau tidak ditutupi lonceng.
- Serangan di Venus mengejar tempat bunyi terakhir, bukan tempat kapal.
- Gema mengulang gerakan dan tembakan pemain empat ketukan kemudian.

**SPEC-PROTOTIPE, bagian Venus**

| Hal | Aturan | Letak angka |
|---|---|---|
| Sonar | Nyala 4 ketukan, tanda bahaya tampil 4 ketukan lebih awal | `SONAR` di `prototipe/venus/sonar.ts` |
| Lonceng | Tiap 8 ketukan. Sonar yang pas dengannya tidak terdengar. Lonceng saku melebarkan waktunya | `SONAR` |
| Bunyi | Serangan mengincar tempat bunyi terakhir | `bekasBunyi`, `incarBunyi` |
| Berembun | Hampir diam 6 ketukan. Hilang kalau menghindar setelah embunnya muncul | `SONAR.embun` |
| Surat | 8 surat, tiap 16 ketukan. Sampai: nyawa +8. Lima balik: gagal | `SURAT` di `antar.ts` |
| Asam | Melukai lagi tiap 3 ketukan. Bunyi menaikkannya paling banyak 2,5 satuan | `RIAK` di `pasar.ts` |
| Rombongan | 6 perahu, masing-masing menunggu 8 ketukan. Tiga tertinggal: gagal | `ROMBONGAN` di `pasar.ts` |
| Penagih | 3 sampai 5 orang, satu yang asli. Salah tembak: tambah satu, dibalas, yang asli pulih 6 | `PENAGIH` di `penagih.ts` |
| Gema | Telat 4 ketukan, gema kedua 6. Lonceng 150, tabrakan 170, tembakan biasa 15% | `GEMA` di `gema.ts` |

**PETA-FITUR**

| Fitur | Cara membuka | Yang terlihat |
|---|---|---|
| Sonar di Venus | Prototipe, Venus, Kota di Dalam Awan, tekan Q | Kabut terbuka, gelang melesat ke depan, batang di bawah sel pulih berubah warna |
| Penagih palsu | Venus, Tiga Penagih, tekan Q | Cuma satu yang punya bayangan |
| Menjebak Gema | Venus, Gema, lewat di bawah tanda lonceng lalu pergi | Loncengnya menimpa Gema dan dia terpaku |

Berkas bersama yang disentuh: dua baris di `prototipe/daftar.ts`. Kemungkinan bentrok dengan cabang planet lain, dan kedua sisi harus disimpan.
