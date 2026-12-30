# Laporan Bumi Padam (T5)

**Main:** belum terbit. Menunggu digabung dari cabang `proto/bumi-padam`.
**Status:** SELESAI di cabangnya. `npm run cek` penuh belum dijalankan, itu tugas penggabung.

## Yang bisa dimainkan

| Bagian | Isi | Lama (bot) |
|---|---|---|
| Tanpa Lampu | Pemanasan yang belum bisa kalah: laron, tiang lampu, sayap, dan cara memakai lampu. Pipit masih bisu | 35 detik |
| Regu Upacara | Boss pembuka, boleh dilewati. Ikut barisannya, lalu pancing kawanan ke mereka | 47 sampai 53 detik |
| Langit Sayap | Pecahan stasiun yang butuh lampu, bergantian dengan kawanan tidur yang tidak boleh kena lampu | 110 detik |
| Pilihan | Menyalakan lampu kota untuk warga, atau lewat dalam gelap | |
| Jalan Festival | Belokan yang sama dengan jalan pulang di Bumi. Satu-satunya tempat aman adalah bekas tempat lampion | 96 sampai 105 detik |
| Purnama Gerhana | Tembak kawanannya, jangan dia. Fase kedua dia mengejar cahaya | 71 sampai 83 detik |

Sekali jalan tanpa kalah sekitar 6,5 menit ditambah cerita. Dengan beberapa percobaan di boss utama, perkiraannya 10 menit. Itu hitungan, belum diukur pada orang.

## Mekanik khas: lampu (Q)

- **Menyala:** tembakan penuh dan serangan terlihat dari awal. Kawanan mendekat. Kalau sampai, tiap 4 ketukan satu laron menerjang dan satu hinggap. Tiap laron memperlambat 10% dan meredupkan tembakan 20%. Tiga laron dan lampu masih menyala: nyawa digigit.
- **Mati:** kawanan kehilangan jejak, dan laron yang hinggap lepas dua ketukan sejak hinggap. Tapi tembakan cuma separuh kuat, sebagian serangan terlihat lebih lambat, dan lewat dari 14 ketukan Pipit menyerempet yang tidak terlihat.
- Cincin dan separuh layar selalu terlihat dari awal, supaya tempat amannya selalu sempat dicapai.

### Bukti lampunya tidak bisa diabaikan

Bot jago yang sama, tapi lampunya dikunci. Menang dari 60 kali:

| Babak | Lampu dikelola | Menyala terus | Mati terus |
|---|---|---|---|
| Regu Upacara | 100% | 0% | 0% |
| Langit Sayap | 100% | 0% | 0% |
| Jalan Festival, kota gelap | 100% | 0% | 0% |
| Jalan Festival, kota menyala | 100% | 0% | 0% |
| Purnama Gerhana | 100% | 0% | 0% |

Sebelum diperbaiki, bot yang mati terus menang 92 sampai 100% di Langit Sayap, Jalan Festival, dan Purnama. Yang menyala terus menang 100% lawan Regu Upacara. Sekarang dijaga tes di `uji/bumi-padam.test.ts`.

## Angka

| Bagian | Bot santai menang (200 kali) | Bot jago menang (60 kali) |
|---|---|---|
| Regu Upacara | 44,5%, targetnya 20 sampai 60% | 100% |
| Langit Sayap | 89,5% | 100% |
| Langit Sayap, Regu dikalahkan | 95% | 100% |
| Langit Sayap, induk laron Merkurius dibunuh | 87,5% | 100% |
| Jalan Festival, setelah `gelap` | 67% | 100% |
| Jalan Festival, setelah `nyalakan` | 48% | 100% |
| Jalan Festival, `nyalakan` dan induk dibunuh | 39,5% | 100% |
| Purnama Gerhana | 19%, targetnya 17 sampai 20% | 100% |
| Purnama Gerhana, Regu dikalahkan | 22,5% | 100% |
| Purnama Gerhana, induk laron Merkurius dibunuh | 9,5% | 98,3% |

- Pemain yang diam selalu kalah, kecuali di pemanasan.
- Hijau: `tsc`, `vite build`, tes bersama (Bumi Padam dan Arena, 12 tes), tes khas dan musik (19 tes), `tamat-bumi-padam`, dan `kalah-bumi-padam` di Chrome.
- Semua serangan juga lolos tes tempat aman kalau dihitung dengan aba-aba gelap yang lebih pendek. Ini diperiksa sekali dengan salinan tes, belum jadi tes tetap.
- Unduhan halaman: sekitar 788 KB mentah, 220 KB terkompres, belum termasuk huruf. Bagian yang khusus planet ini sekitar 36 KB mentah.

## Yang dipoles

| Yang kurang | Jadi |
|---|---|
| Lampu bisa diabaikan | Dua sisi hukuman, menyala terlalu lama dan gelap terlalu lama. Buktinya di atas |
| Regu Upacara: lampu tinggal dibiarkan menyala | Menyalakan lampu memancing kawanan ke mereka, tapi begitu barisannya rapi lagi, semua laron pindah ke lampu yang masih menyala |
| Barisannya tumpang tindih, dua lingkaran hijau sekaligus | Satu lingkaran tiap 4 ketukan, pas satu birama. Regunya juga melangkah tepat di ketukan |
| Paruh kedua Langit Sayap mengulang kalimat yang sama | Lorong Sayap: dua sayap menutup dari kiri dan kanan, sekali saat terjaga dan sekali saat tidur |
| Fase kedua Purnama cuma satu kali tipuan per kalimat | Dua Kali Tertipu: pemain harus menyalakan lampu lagi untuk memancingnya kedua kali |
| `nyalakan` lebih mudah (71%) daripada `gelap` (67%) | Kawanan datang lebih cepat dan menerjang tiap 3 ketukan. Sekarang 48% lawan 67% |
| Karpet upacara kemerahan, mirip lajur serangan | Abu kebiruan |

Dua fase Purnama menuntut cara main berbeda. Fase pertama dia berayun tiga hitungan, dan lampu merenggangkan kawanan supaya bisa ditembak. Fase kedua kawanannya merapat, dan lampu dipakai sebagai umpan: nyalakan, matikan sebelum dia mengunci, lalu pindah. Kalau tertipu, kawanannya lepas 6 ketukan.

## Keputusan yang diambil sendiri

- Pilihan diletakkan sebelum Jalan Festival, karena akibatnya di situ.
- Hadiah Regu Upacara: tudung lampu, kawanan mendekat 20% lebih lambat. Akibatnya Purnama sedikit di atas target (22,5%).
- Menembak badan Purnama tidak mengurangi nyawanya. Tiga kali beruntun membuatnya menjerit.
- Di kota, bangunannya kotak polos dengan urutan belokan yang sama, bukan memakai kota Bumi dari `src/tampilan/medan.ts`. Kota itu butuh pabrik bahan dan tekstur yang tidak ada di prototipe.
- Suara Pipit baru kembali sesudah Langit Sayap. Alat kotak musik di lagunya ikut hilang sampai saat itu.
- Bot punya petunjuk khusus planet ini: kapan memainkan lampu, mencari tengah lingkaran, dan tidak mengejar kawanan ke garis terjangan. Angka di atas bergantung pada itu.

## Bumi dan kerangka yang berubah

Tidak ada. `src/` dan `prototipe/inti` tidak disentuh. Di luar foldernya cuma bertambah satu baris daftar dan satu impor di `prototipe/daftar.ts`.

## Perlu dinilai pemilik

1. Lampu: terasa sebagai pilihan tiap saat, atau cuma tombol yang harus ditekan berkala?
2. Regu Upacara: terpikir sendiri memancing kawanan ke mereka?
3. Jalan Festival: ada yang terasa dikenali dari Bumi?
4. Purnama: ketahuan bahwa badannya jangan ditembak sebelum dia menjerit?
5. "Kamu sudah makan?" setelah suara Pipit disambung: cukup, atau terlalu cepat?
6. Gelapnya: nyaman di layar laptopmu, atau terlalu gelap?

## Belum dites

- Belum dimainkan manusia. Lagunya lolos tes nada dan pola, tapi belum didengarkan, dan kerasnya belum diukur.
- Firefox belum dicoba sama sekali untuk planet ini. Kecepatan gambar juga belum diukur, sesuai batas tugas.
- Tes Mars dan Merkurius tidak dijalankan ulang di cabang ini, karena `inti` tidak berubah.
- Gerak Purnama tepat sesudah kalah belum difoto. Adegan sesudahnya sudah.
- Bot santai cuma patokan. Percobaan orang sungguhan bisa beda.

## Untuk penggabung

**CHANGELOG:**

> - Bumi Padam: lampu Pipit jadi pilihan. Menyala, tembakan kuat tapi kawanan datang. Mati, kawanan hilang jejak tapi kamu meraba. Terlalu lama di salah satunya melukai.
> - Empat bagian setelah pemanasan: Regu Upacara yang bisa dikerubungi kawanan, Langit Sayap, Jalan Festival dengan belokan yang kamu kenal, lalu Purnama Gerhana.
> - Pilihan menyalakan lampu kota atau lewat dalam gelap tersimpan, dan mengubah Jalan Festival serta adegan sesudahnya.
> - Kawanan lebih ganas kalau induk laron di Merkurius dibunuh.
> - Lagu tema baru: lagu festival setengah kecepatan dengan nada yang hilang.

**Tabel SPEC:**

| Hal | Angka |
|---|---|
| Lagu | 126 bpm |
| Kawanan, penuh di 100 | Naik 8 tiap ketukan saat menyala, turun 13 saat mati |
| Pengali naiknya kawanan | Tidur 2,4. Induk Merkurius dibunuh 1,4. Tudung 0,8. Regu Upacara 0,6. Lampu kota 1,4 |
| Lampu kota menyala | Kawanan tetap naik 8 tiap ketukan walau lampu Pipit mati, dan menerjang tiap 3 ketukan |
| Tembakan saat gelap | 0,5 kali |
| Aba-aba saat gelap | Separuhnya, paling pendek 2 ketukan. Pecahan 3,2. Cincin dan separuh layar tetap penuh |
| Laron hinggap, paling banyak 3 | Laju -10% dan tembakan -20% per ekor. Lepas setelah 2 ketukan gelap sejak hinggap |
| Tiga hinggap dan lampu menyala | -8 nyawa tiap 2 ketukan |
| Gelap lebih dari 14 ketukan | -6 nyawa tiap 2 ketukan. Tidak berlaku di antara kawanan tidur |
| Tiang lampu ditembak | Kawanan terpancing 10 ketukan |
| Regu Upacara | Tembakan 0,25 kali selama rapi. Bubar 5 ketukan dan -90 nyawa saat kawanan sampai |
| Purnama | 1.500 nyawa. Kelompok laron buyar setelah 170, kembali 6 ketukan kemudian. Tertipu: lepas 6 ketukan, tembakan 1,6 kali |

**Baris PETA-FITUR:**

| Fitur | Di mana | Yang terlihat |
|---|---|---|
| Lampu di Bumi Padam | Prototipe, Bumi Padam, Tanpa Lampu, tombol Q | Dunia menggelap, dan batang di bawah sel pulih menunjukkan jarak kawanan |
| Lampu kota | Bumi Padam, pilih "Nyalakan lampu kota" | Jendela di Jalan Festival menyala |

Baris "Prototipe planet" di PETA-FITUR juga perlu menyebut Bumi Padam.

- `prototipe/daftar.ts` kemungkinan bentrok dengan cabang planet lain. Ambil semua barisnya.
- `jejak['bumi-padam']` berisi `nyalakan` atau `gelap`. Yang dibaca dari planet lain: `merkurius`, nilai `habisi`.
- Kalau bot atau angka di `inti` berubah, ukur ulang Purnama. Rentangnya cuma 17 sampai 20%, jadi paling mudah lepas.
