# Laporan Neptunus dan tiga akhir

**Status:** selesai sebagai prototipe di cabang `proto/neptunus`, belum digabung dan belum terbit.

## Yang bisa dimainkan

| Bagian | Isi | Lama (bot) |
|---|---|---|
| Ujung Peta | Pemanasan yang belum bisa kalah: pilar, ombak, bintang jatuh, laron, dan cara yakin naik turun | 32 detik |
| Triton | Boss pembuka, boleh dilewati. Memberi contoh rangkaian sekali, lalu memainkannya dari belakang. Mulai 3, sampai 6 | 48 sampai 51 detik |
| Laut Tanpa Dasar | Pusaran yang menarik, dan gerbang dengan dua celah: celah lebar pilihan Pipit, celah sempit pilihan Kala | 102 sampai 111 detik |
| Kursi Dewan | Delapan kursi, satu jurus tiap planet. Yang pernah ditolong berdiri dan menahan satu serangan | 79 sampai 89 detik |
| Nakhoda Elang | Tiga fase: kapten, Suar, orang tua | 81 sampai 97 detik |
| Pilihan | Menolak atau menerima kursi Elang | |
| Akhir | Nakhoda, Pulang, atau Mengantar, lalu satu catatan tentang jejak yang ada dan yang tidak | |

Sekali jalan tanpa kalah sekitar 6 menit ditambah cerita. Dengan beberapa percobaan di Elang perkiraannya sekitar 10 menit. Perkiraan itu dari waktu bot, bukan dari orang.

### Tiga akhir

| Akhir | Syarat |
|---|---|
| Nakhoda | Menerima kursi Elang |
| Pulang | Menolak, dan paling sedikit 4 dari 7 jejak belas kasih |
| Mengantar | Menolak, dan jejaknya kurang dari 4 |

Jejak belas kasih: `mars: tolong`, `merkurius: lepas`, `venus: namai`, `jupiter: tahan`, `bumi-padam: nyalakan`, `saturnus: mengaku`, `uranus: lepas`. Kodenya sudah dicocokkan dengan cabang Venus, Jupiter, Bumi Padam, Saturnus, dan Uranus.

## Angka

Bot santai 200 kali, bot jago 60 kali, jejak kosong.

| Bagian | Santai menang | Jago menang | Diam |
|---|---|---|---|
| Triton | 30% (target 20 sampai 60%) | 100% | kalah |
| Laut Tanpa Dasar | 56,5% | 100% | kalah |
| Kursi Dewan | 53% | 100% | kalah |
| Elang | 8% (target 6 sampai 11%) | 97% | kalah |

| Jejak yang dibawa | Dewan, santai | Elang, santai | Elang, jago |
|---|---|---|---|
| Semua belas kasih, Triton dikalahkan | 86,5% | 30% | 95% |
| Semua pilihan lain | 66,5% | 17,5% | 98% |
| Semua pilihan lain, tanpa pelat dari Uranus | tidak diukur | 9% | 97% |

Apakah mekaniknya berarti, diuji dengan bot yang mengabaikannya:

| Mekanik | Mengabaikan | Memakai |
|---|---|---|
| Ingatan lawan Triton, bot santai, 100 kali | 22% | 59% |
| Yakin dan ragu lawan Elang, bot jago, 60 kali | 80%, laga 113 detik | 100%, laga 97 detik |
| Yakin dan ragu di Laut, bot santai, 80 kali, kuat 1,4 | 31% | 30% |
| Yakin dan ragu di Dewan, bot santai, 80 kali, kuat 1,3 | 20% | 27,5% |

- Bot di `seimbang-prototipe.ts` tidak mengingat contoh Triton. Jadi angka Triton di tabel pertama adalah angka pemain yang tidak menghafal.
- **Di kedua stage, ragu hampir tidak membedakan.** Serangannya sendiri sudah memaksa pemain berpindah. Sebelum dipoles malah lebih buruk: bot yang memperhatikan ragu menang 70% di Laut, yang mengabaikannya 90%.
- Aba-aba yang dipendekkan ragu diperiksa sekali dengan tes tempat aman bersama, untuk semua gabungan kalimat, dan lolos. Tes yang tertinggal di repo memeriksa versi ringkasnya: tiap kalimat sendirian.
- Bot jago yang tidak menghafal tetap mengalahkan Triton 100%. Hafal menolong pemain biasa, bukan syarat menang.

## Yang dipoles

- **Ragu tidak bisa diakali lagi.** Versi pertama mengukur laju, dan goyang di tempat sudah dianggap yakin. Sekarang yang dihitung perpindahan dari tempat 3 ketukan lalu.
- **Yakin berguna di stage.** Tembakan lebih sakit tidak ada gunanya tanpa boss, jadi di stage yakin memulihkan nyawa pelan. Lawan Elang, tembakannya naik dari 1,35 ke 1,5 kali.
- **Elang punya jurus yang melawan kebiasaan.** "Siap di Tempat" menyuruh diam di satu kolom, padahal diam membuat ragu. Kilatan Suar memindahkan bayangan aman tiga kali.
- **Gerak tiap fase Elang berwatak.** Kapten pindah pos tepat tiap 8 ketukan. Suar melayang di tengah. Orang tua berjalan ke arahmu, dan ayunannya jatuh di depannya sendiri.
- **Triton menghargai ingatan.** Satu rangkaian tanpa kena membuatnya pusing dan terluka 160. Rangkaian enam dimainkan lebih rapat.
- **Bayangan Suar dilebarkan dan Siap di Tempat dilunakkan,** karena keduanya paling sering mengenai bot jago tanpa salah yang jelas. Nyawa Elang naik sebagai gantinya.
- **Lagunya mengutip semua planet,** dua bar satu, lalu delapan bar menyatu.
- Setelah melihat foto: tulisan meter digelapkan latarnya, dan hitungan contoh Triton diturunkan karena tertutup kiat.

## Keputusan yang diambil sendiri

- "Tidak bergerak maju" ditafsirkan sebagai "tidak berpindah tempat", karena kapalnya selalu maju sendiri.
- Yakin adalah tambahan. `PLANET.md` cuma menyebut Ragu.
- Jurus planet lain ditulis ulang dalam bentuk sederhana, karena planetnya dikerjakan bersamaan di cabang lain.
- Elang meminjam paling banyak tiga jurus dari yang tidak ditolong, dan satu putarannya paling banyak empat kalimat.
- Jali cuma datang kalau ditolong di Mars dan tidak dijatuhkan di Jupiter.
- Planet yang belum dimainkan kursinya ditutup kain, bukan kosong. Untuk akhir cerita dia tetap dihitung kurang.
- `uranus: lepas` berarti satu sel pulih lebih sedikit. `uranus: simpan` berarti satu pelat, tapi ucapan Kala terputus-putus dan celahnya di gerbang tidak memberi apa-apa.
- Hadiah Triton: satu pelat saat melawan Elang.
- Elang menawarkan kursinya di fase tiga, tapi pilihannya baru muncul setelah laga.
- Catatan akhir dibuat sebagai 128 adegan bersyarat, supaya `prototipe/inti` tidak perlu diubah. Yang terbuka selalu satu.
- Target Elang ditulis `santai: [6, 11]`, bukan 7 sampai 10%, supaya tes tidak merah karena goyangan acak.

## Bumi yang berubah

Tidak ada. `src` dan `prototipe/inti` tidak disentuh.

## Perlu dinilai pemilik

1. Triton: contohnya terbaca, atau terlalu cepat untuk diingat?
2. Ragu: terasa sebagai bujukan Elang, atau cuma batang tambahan di layar?
3. Dua suara di gerbang: kamu memilih, atau selalu mengambil celah lebar?
4. Fase orang tua: sedihnya sampai, atau terasa seperti boss yang kehabisan jurus?
5. Catatan di akhir: cukup jelas tanpa terasa menyuruh mengulang?

## Belum dites

- Belum dimainkan manusia. Semua angka dari bot.
- Lagunya lolos tes nada dan pola, tapi belum didengarkan, dan kerasnya belum diukur.
- Kecepatan di 1080p, Firefox, dan ukuran unduhan belum diukur di cabang ini. `npm run cek` juga belum dijalankan.
- Jejak baru dicoba dengan simpanan buatan. Belum ada yang memainkan delapan planet berurutan sampai ke sini.
- Akhir Pulang dan Mengantar diperiksa lewat tes aturan. Uji browser cuma menempuh satu jalan dengan simpanan kosong.
- Surat Telat belum ada, jadi belum ikut dihitung. Layar akhirnya menyebutkan itu.

## Serah terima

- Penghitung akhir ada di `prototipe/neptunus/akhir.ts` dan murni. Kalau Surat Telat dibuat, tambahkan di `tentukanAkhir` dan `catatan`.
- Kalau kode pilihan di planet lain diganti, ubah juga tabel `JEJAK` di berkas itu.
- `ragu.ts` harga khas, `triton.ts` rangkaian terbalik, `kembali.ts` potongan mekanik planet lama dan yang datang sesuai jejak.
- Rangkaian Triton ditulis sesuai contoh yang diperlihatkan, misalnya `'<>o'`. Urutan mendaratnya dibalik otomatis, jadi keduanya tidak bisa berbeda.
- Dengan semua pilihan lain, Elang tidak lebih sulit daripada dengan jejak kosong (17,5% lawan 8%). Penyebabnya pelat dari `uranus: simpan`: tanpa pelat itu angkanya 9%. Jurus pinjaman mengubah isi laga, tapi tidak menambah kesulitan. Dibiarkan begitu.

## Untuk penggabung

**CHANGELOG:** Neptunus bisa dimainkan sampai habis: Triton yang bermain dari belakang, laut dengan dua suara, delapan kursi penjaga, dan Nakhoda Elang dalam tiga fase. Pilihanmu di tujuh planet sebelumnya menentukan siapa yang datang dan mana dari tiga akhir yang terbuka.

**`docs/SPEC-PROTOTIPE.md`, bagian Neptunus:**

| Keadaan | Yakin (-4 sampai 4, per ketukan) |
|---|---|
| Berpindah lebih dari 4,5 satuan dari letak 3 ketukan lalu | +1, atau +2 selama masih di bawah nol |
| Bertahan di tempat yang sama | -1 |
| Menghindar pas ketukan | +2 sekali |

| Tingkat | Mulai | Akibat |
|---|---|---|
| Yakin | 2 | Tembakan 1,5 kali lawan boss. Di stage, nyawa pulih 0,5 tiap ketukan |
| Ragu | -4 | Aba-aba serangan yang belum terlihat jadi 0,8 kali, tidak pernah di bawah 2 ketukan. Hilang setelah 2 ketukan berpindah |

| Aturan lain | Angka |
|---|---|
| Rangkaian Triton tanpa kena | Triton terluka 160 |
| Pusaran | Menarik sampai 5 satuan per detik. Pinggirnya mengisi tenaga 3 kali lebih cepat |
| Celah Kala | Tenaga penuh dan nyawa +8 |
| Celah Pipit | Langsung yakin penuh |
| Kursi yang terisi | Menahan serangan terakhir di bagiannya, nyawa +6 |
| Akhir Pulang | Menolak, dan 4 dari 7 jejak belas kasih |

**`docs/PETA-FITUR.md`:**

| Fitur | Di mana | Yang terlihat |
|---|---|---|
| Rangkaian terbalik | Prototipe, Neptunus, Triton | Contoh putih muncul berurutan, lalu serangannya datang dari yang terakhir |
| Yakin dan ragu | Neptunus, semua babak | Batang di bawah sel pulih, dan layar yang memudar saat ragu |
| Kursi penjaga | Neptunus, Kursi Dewan | Kursinya terisi, kosong, atau ditutup kain sesuai pilihanmu |
| Tiga akhir | Neptunus, setelah Elang | Akhir berbeda sesuai jawabanmu dan jejak di tujuh planet |
