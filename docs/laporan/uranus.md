# Laporan Uranus, versi 2.9.0

**Main:** https://gusgus1331-dayum.github.io/lintas-planet/prototipe/uranus/
**Status:** SELESAI

## Yang bisa dimainkan

| Bagian | Isi | Lama (bot) |
|---|---|---|
| Dunia yang Rebah | Pemanasan yang belum bisa kalah: beku, cara melepas modul, dan arah bawah yang berputar | 43 detik |
| Mang Selo | Boss pembuka, boleh dilewati. Kebal dari depan, jadi ditembak lewat pintu lipatannya sendiri | 61 sampai 72 detik |
| Padang Rebah | Dunia berputar dua kali, dan dua modul harus dilepas. Yang dilepas langsung dipakai melawan pemain | 112 sampai 123 detik |
| Miranda | Boss utama. Fase satu modul pemain jadi tamengnya, fase dua dia menarik kapal dan menawarkan satu modul kembali | 81 sampai 113 detik |
| Pilihan | Melepas semua modul, atau menyimpan satu | |
| Nol Meter | Tanpa musuh. Mengikuti garis sinyal sampai angkanya 0 | 36 sampai 44 detik |

Sekali jalan tanpa kalah sekitar 6 menit ditambah cerita. Dengan beberapa percobaan di Miranda, perkiraannya 10 menit atau lebih.

## Angka

- `npm run cek` hijau di Chrome dan Firefox. Uranus 60 fps di 1080p di keduanya.

Diukur dengan `node uji/seimbang-prototipe.ts uranus inti=2`.

| Bagian | Bot santai menang (200 kali) | Bot jago menang (60 kali) | Bot diam |
|---|---|---|---|
| Mang Selo | 47,5%, targetnya 20 sampai 60% | 95% | 0% |
| Padang Rebah | 66,5% | 100% | 0% |
| Miranda | 11%. Rata-rata semua pasangan modul 12,5%, targetnya 11 sampai 14% | 90% | 0% |

Dunia yang Rebah dan Nol Meter memang tidak bisa kalah. Angka di atas tanpa kopi Mang Selo.

**Bot yang mengabaikan mekaniknya** (100 kali, satu percobaan dibatasi 4 menit). Baris Miranda diukur sebelum dia diperkuat, jadi angkanya sekarang lebih rendah:

| Yang diabaikan | Santai menang | Jago menang |
|---|---|---|
| Menembak Mang Selo dari depan saja | 0% | 0% |
| Menembak Mang Selo tanpa melihat papan pintu | 3% | 75% |
| Tidak pernah menembak jahitan Miranda | 0% | 47%, rata-rata 188 detik (biasanya 113) |
| Tidak pernah memutus benang tarik | 4% | 95% |
| Menerima tawaran Miranda | 8% | tidak diukur ulang |

**Beku dan kopi** (bot santai, 200 kali). Kedua bot sama persis, bedanya cuma mau memecahkan es pas ketukan atau tidak.

| | Mengurus es | Membiarkan beku | Mengurus es, dengan kopi |
|---|---|---|---|
| Padang Rebah | 66,5% | 37% | 72,5% |
| Miranda, rata-rata semua pasangan | 12,5% | tidak diukur ulang | 16,9% |

Di Miranda beku cuma berselisih 2 poin sebelum dia diperkuat, karena bot santai terus bergerak mengikuti sasaran dan jarang sempat beku.

**Modul mana yang dilepas mengubah lawannya.** Bot santai lawan Miranda, 50 kali tiap pasangan, dari 20 pasangan:

| Pasangan (urutan melepas) | Menang |
|---|---|
| Paling susah: laras lalu pegas | 2% |
| Bawaan tes: mesin lalu pegas | 12% |
| Kebanyakan pasangan | 10 sampai 18% |
| Paling gampang: pelat lalu mesin | 28% |

Tes yang hijau: 24 tes khas Uranus, tes lagu, tes bersama untuk Uranus, Arena, Mars, dan Merkurius, lalu `tamat-uranus` dan `kalah-uranus` di Chrome. `vite build` berhasil.

## Yang dipoles

- **Beku jadi pilihan di Padang Rebah dan Miranda.** Dulu tidak berpengaruh. Sekarang diam memulihkan nyawa, makin lama makin cepat, sampai kapalnya beku setelah 2 ketukan. Segi enam es di sekeliling kapal merapat, jadi saat bekunya kelihatan. Keluar dari segi enam itu membatalkannya.
- **Selama beku, semua tombol telat setengah ketukan.** Menghindar pas ketukan langsung memecahkan esnya tanpa memakai tenaga. Terbang terus selama 6 ketukan juga melelehkannya. Tesnya memastikan kapal yang beku masih sempat keluar dari semua serangan yang mengejar.
- **Kopi Mang Selo terasa gunanya.** Beku baru datang setelah 3 ketukan, dan istirahatnya memulihkan 2 kali lebih banyak.
- **Miranda disetel ulang saat digabung.** Angka lamanya diukur dengan pasangan modul yang paling susah, jadi rata-rata pemain menang 23,5%, atau 32,5% dengan kopi. Sekarang disetel dari rata-rata ke-20 pasangan: pukulannya 2,9 kali, nyawanya 2.600, dan kopinya sedikit dilemahkan.
- **Fase satu Miranda dulu bisa dimenangkan dengan menembak badannya saja.** Sekarang modul yang masih terjahit menahan tembakan: dua jahitan menyisakan 25%, satu jahitan 60%. Jahitan yang putus juga membatalkan serangannya.
- **Fase dua Miranda dulu cuma lebih ramai.** Sekarang dia mendekat, mengikat kapal dengan benang, lalu memeluk. Benangnya putus oleh hindaran pas ketukan, atau dilawan dengan terbang menjauh. Fase satu soal membidik, fase dua soal melepaskan diri.
- **Mesin sayap ganti guna.** Dulu menambah laju, dan melepasnya malah membuat bot santai menang sampai 77%. Sekarang mesin sayap menahan tarikan ke bawah, jadi berhubungan dengan dunia yang berputar.
- **Jarak antar pasangan modul dirapatkan.** Dulu 12 sampai 77%, sekarang 2 sampai 28%. Laras lebih lemah (1,4 jadi 1,25 kali), dan serangan mesin sayap lebih besar.
- **Sela benang jahit dilebarkan** dari 3,6 jadi 5,2 satuan. Itu penyebab kena terbanyak, dan bot jago pun sering kena di sana.
- **Mang Selo diperkuat.** Awalnya bot santai menang 96%.
- **Papan modul selalu di atas kapal.** Dulu papan yang dipilih tertutup kotak bicara. Angka jarak sekarang bergaris tepi, dan tidak lagi tertimbun tanah saat dunianya miring.

## Keputusan yang diambil sendiri

- **Penyimpangan:** dikerjakan agen paralel, bukan sesi baru, atas permintaan pemilik. Sesi penggabung mengukur ulang angkanya dan melihat fotonya.
- Harga khasnya cuma melepas modul. Beku adalah debuff.
- Lima modulnya: laras kembar, mesin sayap, pelat depan, pemanas, pegas sirip.
- Dua modul dilepas di Padang, satu di fase dua Miranda, sisanya di Nol Meter. Kalau pemain tidak memilih dalam 8 ketukan, modul di lajurnya lepas sendiri.
- Tawaran Miranda mengembalikan modul yang pertama dilepas. Harganya sinyal putus, jadi 8 nyawa yang biasanya pulih di tiap celah hilang.
- Hadiah Mang Selo: kopi. Dengan kopi, bot santai menang 16,9% lawan Miranda. Target 11 sampai 14% dihitung tanpa kopi.
- Karena diam sekarang memulihkan nyawa, pukulan di Padang Rebah diperberat dari 1,05 jadi 2,2 kali, dan di Miranda dari 2,25 jadi 2,9 kali. Dua sampai tiga pukulan beruntun di Padang bisa menjatuhkan kapal.
- `santai` Miranda ditulis `[10, 15]`, karena hasil ukurnya 11% dan selisih antar pengukuran sekitar 2%.
- Bot jago di Uranus digerakkan lebih halus lewat `akal`. Tanpa itu dia bolak-balik sekitar lima satuan di sekitar tujuannya dan masuk sendiri ke serangan.
- Bot santai di Padang Rebah sekarang diam kalau tidak ada yang mengancam, seperti orang. Sebelumnya dia mondar-mandir terus, jadi tidak pernah beku. Angka Padang yang lama dan yang baru tidak bisa dibandingkan langsung.
- Kalau gerakan dikurangi, dunianya langsung pindah tanpa ikut berputar. Tarikan dan tabrakannya sama.

## Bumi dan kerangka yang berubah

`src/` tidak disentuh. Di `prototipe/inti` ditambah `Babak.titip`, `Bekal.titipan`, dan `catatTitipan`: urutan modul yang dilepas harus terbawa ke babak berikutnya. Planet lain tidak terpengaruh, dan simpanan lama tetap terbaca.

## Perlu dinilai pemilik

1. Dunia yang berputar: enak dilihat, atau pusing?
2. Pintu MASUK dan KELUAR yang bertukar: kebaca sambil menghindar?
3. Memilih modul yang dilepas: terasa sebagai keputusan, atau asal tekan Q?
4. Kalimat Kala di 0 meter: kena, atau terlalu cepat lewat?

## Belum dites

- Belum dimainkan manusia. Lagunya lolos tes nada dan pola, tapi belum didengarkan.
- Setelan kurangi gerakan di browser sungguhan.
- Adegan Kala di 0 meter dilewati uji tamat, tapi tampilannya belum dilihat lewat foto.

## Serah terima

- Mekanik khas ada di `modul.ts`, lipatan Mang Selo di `lipatan.ts`. Gambar, bot, dan tes memanggil fungsi yang sama.
- `barang1` sampai `barang3` di daftar serangan cuma tempat kosong. Isinya diganti serangan modul yang dilepas sebelum terlihat di layar.
- Neptunus bisa membaca `jejak.uranus`: `lepas` atau `simpan`. Yang `lepas` masuk dengan kapal polos.
- Tes khas Uranus mencari tempat aman untuk semua pasangan modul, sekitar 16 detik.
- `seimbang-prototipe.ts` belum bisa mengukur pasangan modul. Angka pasangan di atas dari skrip sementara yang tidak ikut disimpan.
