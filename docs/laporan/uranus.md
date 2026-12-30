# Laporan Uranus, versi diisi saat digabung

**Main:** https://gusgus1331-dayum.github.io/lintas-planet/prototipe/uranus/ (setelah digabung dan terbit)
**Status:** SELESAI di cabang `proto/uranus`, belum digabung

## Yang bisa dimainkan

| Bagian | Isi | Lama (bot) |
|---|---|---|
| Dunia yang Rebah | Pemanasan yang belum bisa kalah: beku, cara melepas modul, dan arah bawah yang berputar | 43 detik |
| Mang Selo | Boss pembuka, boleh dilewati. Kebal dari depan, jadi ditembak lewat pintu lipatannya sendiri | 61 sampai 72 detik |
| Padang Rebah | Dunia berputar dua kali, dan dua modul harus dilepas. Yang dilepas langsung dipakai melawan pemain | 110 sampai 123 detik |
| Miranda | Boss utama. Fase satu modul pemain jadi tamengnya, fase dua dia menarik kapal dan menawarkan satu modul kembali | 87 sampai 114 detik |
| Pilihan | Melepas semua modul, atau menyimpan satu | |
| Nol Meter | Tanpa musuh. Mengikuti garis sinyal sampai angkanya 0 | 36 sampai 44 detik |

Sekali jalan tanpa kalah sekitar 6 menit ditambah cerita. Dengan beberapa percobaan di Miranda, perkiraannya 10 menit atau lebih.

## Angka

Diukur dengan `node uji/seimbang-prototipe.ts uranus inti=2`.

| Bagian | Bot santai menang (200 kali) | Bot jago menang (60 kali) | Bot diam |
|---|---|---|---|
| Mang Selo | 47,5%, targetnya 20 sampai 60% | 95% | 0% |
| Padang Rebah | 45,5% | 100% | 0% |
| Miranda | 12,5%, targetnya 11 sampai 14% | 100% | 0% |

Dunia yang Rebah dan Nol Meter memang tidak bisa kalah.

**Bot yang mengabaikan mekaniknya** (100 kali, satu percobaan dibatasi 4 menit):

| Yang diabaikan | Santai menang | Jago menang |
|---|---|---|
| Menembak Mang Selo dari depan saja | 0% | 0% |
| Menembak Mang Selo tanpa melihat papan pintu | 3% | 75% |
| Tidak pernah menembak jahitan Miranda | 0% | 33%, rata-rata 232 detik (biasanya 114) |
| Tidak pernah memutus benang tarik | 5% | 92%, kena pelukan 1,0 kali (biasanya 0,2) |
| Menerima tawaran Miranda | 5% | 96% |
| Membiarkan kapal beku | sama saja | sama saja |

Beku hampir tidak berpengaruh pada bot. Bot santai tidak pernah beku karena geraknya terus. Bot jago yang dibiarkan membeku 4,5 kali per percobaan lawan Mang Selo, dan tetap selalu menang.

**Modul mana yang dilepas mengubah lawannya.** Bot santai lawan Miranda, 100 kali tiap pasangan, dari 20 pasangan:

| Pasangan (urutan melepas) | Menang |
|---|---|
| Paling susah: pemanas lalu pelat | 6% |
| Bawaan tes: laras lalu pegas | 12% |
| Kebanyakan pasangan | 10 sampai 20% |
| Paling gampang: pelat lalu mesin | 33% |

Tes yang hijau: 20 tes khas Uranus, tes lagu, tes bersama untuk Uranus, Arena, Mars, dan Merkurius, lalu `tamat-uranus` dan `kalah-uranus` di Chrome. `vite build` berhasil.

## Yang dipoles

- **Fase satu Miranda dulu bisa dimenangkan dengan menembak badannya saja.** Sekarang modul yang masih terjahit menahan tembakan: dua jahitan menyisakan 25%, satu jahitan 60%. Jahitan yang putus juga membatalkan serangannya.
- **Fase dua Miranda dulu cuma lebih ramai.** Sekarang dia mendekat, mengikat kapal dengan benang, lalu memeluk. Benangnya putus oleh hindaran pas ketukan, atau dilawan dengan terbang menjauh. Fase satu soal membidik, fase dua soal melepaskan diri.
- **Mesin sayap ganti guna.** Dulu menambah laju, dan melepasnya malah membuat bot santai menang sampai 77%. Sekarang mesin sayap menahan tarikan ke bawah, jadi berhubungan dengan dunia yang berputar.
- **Jarak antar pasangan modul dirapatkan.** Dulu 12 sampai 77%, sekarang 6 sampai 33%. Laras lebih lemah (1,4 jadi 1,25 kali), dan serangan mesin sayap lebih besar.
- **Sela benang jahit dilebarkan** dari 3,6 jadi 5,2 satuan. Itu penyebab kena terbanyak, dan bot jago pun sering kena di sana.
- **Mang Selo diperkuat.** Awalnya bot santai menang 96%.
- **Papan modul selalu di atas kapal.** Dulu papan yang dipilih tertutup kotak bicara. Angka jarak sekarang bergaris tepi, dan tidak lagi tertimbun tanah saat dunianya miring.

## Keputusan yang diambil sendiri

- Harga khasnya cuma melepas modul. Beku adalah debuff.
- Lima modulnya: laras kembar, mesin sayap, pelat depan, pemanas, pegas sirip.
- Dua modul dilepas di Padang, satu di fase dua Miranda, sisanya di Nol Meter. Kalau pemain tidak memilih dalam 8 ketukan, modul di lajurnya lepas sendiri.
- Tawaran Miranda mengembalikan modul yang pertama dilepas. Harganya sinyal putus, jadi 8 nyawa yang biasanya pulih di tiap celah hilang.
- Hadiah Mang Selo: kopi. Kapal baru beku setelah 3 ketukan, bukan 2.
- `santai` Miranda ditulis `[10, 15]`, karena hasil ukurnya 12,5% dan selisih antar pengukuran sekitar 2%.
- Bot jago di Uranus digerakkan lebih halus lewat `akal`. Tanpa itu dia bolak-balik sekitar lima satuan di sekitar tujuannya dan masuk sendiri ke serangan. Bot santai tidak diubah.
- Kalau gerakan dikurangi, dunianya langsung pindah tanpa ikut berputar. Tarikan dan tabrakannya sama.

## Bumi yang berubah

Tidak ada. `src/` tidak disentuh.

## Perlu dinilai pemilik

1. Dunia yang berputar: enak dilihat, atau pusing?
2. Pintu MASUK dan KELUAR yang bertukar: kebaca sambil menghindar?
3. Memilih modul yang dilepas: terasa sebagai keputusan, atau asal tekan Q?
4. Beku: terasa mengganggu, atau tidak terasa sama sekali?
5. Kalimat Kala di 0 meter: kena, atau terlalu cepat lewat?

## Belum dites

- Belum dimainkan manusia. Lagunya lolos tes nada dan pola, tapi belum didengarkan.
- Firefox, dan setelan kurangi gerakan di browser sungguhan.
- Kecepatan gambar. Uji kecepatan memang tidak dijalankan di sini.
- `npm run cek` penuh. Itu bagian sesi yang menggabungkan.
- Adegan Kala di 0 meter dilewati uji tamat, tapi tampilannya belum dilihat lewat foto.

## Serah terima

- Mekanik khas ada di `modul.ts`, lipatan Mang Selo di `lipatan.ts`. Gambar, bot, dan tes memanggil fungsi yang sama.
- `barang1` sampai `barang3` di daftar serangan cuma tempat kosong. Isinya diganti serangan modul yang dilepas sebelum terlihat di layar.
- Neptunus bisa membaca `jejak.uranus`: `lepas` atau `simpan`. Yang `lepas` masuk dengan kapal polos.
- Tes khas Uranus mencari tempat aman untuk semua pasangan modul, sekitar 16 detik.
- `seimbang-prototipe.ts` belum bisa mengukur pasangan modul. Angka pasangan di atas dari skrip sementara yang tidak ikut disimpan.

## Untuk penggabung

**Tambahan di `prototipe/inti`.** Semuanya pilihan. Planet yang tidak memakainya berjalan sama seperti sebelumnya.

| Berkas | Tambahan | Guna |
|---|---|---|
| `tipe.ts` | `Babak.titip` | Angka yang dibawa ke babak lain, dicatat saat menang |
| `laga.ts` | `Bekal.titipan` | Tempat babak berikutnya membacanya |
| `simpanan.ts` | `titipan` dan `catatTitipan` | Menyimpannya. Tidak muncul di simpanan kalau tidak dipakai, dan simpanan lama tetap terbaca |
| `jalan.ts` | Mengirim dan mencatat `titipan` | Menyambungkan ketiganya |

Alasannya: urutan modul yang dilepas di Padang Rebah harus terbawa ke Miranda dan Nol Meter. `Bekal` sebelumnya cuma membawa pilihan dan daftar kemenangan.

**`prototipe/daftar.ts`:** satu impor dan satu baris, `URANUS`.

**Kalimat untuk CHANGELOG:**

- Prototipe Uranus: dunia yang rebah, dan arah bawah yang berputar.
- Lima modul yang harus dilepas satu-satu. Yang dilepas dipakai lawan.
- Mang Selo yang cuma bisa ditembak lewat pintu lipatannya, dan boleh dilewati.
- Miranda menjahit modulmu ke badannya, lalu menawarkan satu kembali.
- Pilihan melepas semua modul atau menyimpan satu mengubah pesan Kala.
- Lagu baru: kotak musik yang makin sederhana tiap modul lepas.

**Tabel untuk SPEC-PROTOTIPE:**

| Aturan Uranus | Angka |
|---|---|
| Laras kembar | Tembakan 1,25 kali. Dilepas jadi jalur tegak |
| Mesin sayap | Tarikan ke bawah tinggal 0,4. Dilepas jadi sambaran cepat |
| Pelat depan | Menahan satu pukulan. Dilepas jadi serangan yang menutup separuh layar |
| Pemanas | Tenaga pulih 1,35 kali. Dilepas jadi uap mendatar |
| Pegas sirip | Harga menghindar 0,7 kali. Dilepas jadi serangan yang cuma aman di dalam lingkaran |
| Beku | Setelah 2 ketukan diam (3 dengan kopi), tombol berikutnya telat 0,5 ketukan. Hindaran pas ketukan memecahkannya |
| Arah bawah | Tandanya 4 ketukan sebelumnya, berputar selama 2 ketukan. Kendali tetap mengikuti layar |
| Pintu Mang Selo | Pindah tiap 8 ketukan. Di fase dua MASUK dan KELUAR berkedip, lalu bertukar |
| Jahitan Miranda | Putus setelah 7 tembakan, selama 12 ketukan |
| Benang tarik | Terlihat 2 ketukan, lalu menarik sampai ketukan ke-8 |

Angkanya ada di `prototipe/uranus/modul.ts` dan `lipatan.ts`.

**Baris untuk PETA-FITUR:**

| Fitur | Di mana | Yang terlihat |
|---|---|---|
| Melepas modul di Uranus | Prototipe, Uranus, Dunia yang Rebah | Lima modul berjajar. Terbang ke lajurnya, lalu Q |
| Dunia berputar | Prototipe, Uranus, Padang Rebah | Panah putih muncul, lalu tanahnya pindah ke sisi itu |
| Menembak lewat lipatan | Prototipe, Uranus, Mang Selo | Peluru masuk pintu MASUK dan keluar di belakangnya |
| Jahitan dan benang tarik | Prototipe, Uranus, Miranda | Modulmu mengitari badannya. Di fase dua kapal ditarik |
