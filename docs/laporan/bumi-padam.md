# Laporan Bumi Padam, versi 2.7.0

**Main:** https://gusgus1331-dayum.github.io/lintas-planet/prototipe/bumi-padam/
**Status:** SELESAI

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

- `npm run cek` hijau di Chrome dan Firefox. Bumi Padam 60 fps di 1080p di keduanya.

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

- **Penyimpangan:** dikerjakan agen paralel, bukan sesi baru, atas permintaan pemilik. Sesi penggabung mengukur ulang angkanya dan melihat fotonya.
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

- Belum dimainkan manusia. Lagunya lolos tes nada dan pola, tapi belum didengarkan. Kerasnya sudah disamakan dengan lagu Bumi di 2.10.0.
- Gerak Purnama tepat sesudah kalah belum difoto. Adegan sesudahnya sudah.
- Bot santai cuma patokan. Percobaan orang sungguhan bisa beda.
