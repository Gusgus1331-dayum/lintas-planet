# SPEC 2.0.0

Angka persis ada di `src/data` dan `src/aturan`. Dokumen ini menjelaskan bentuk dan alasannya.

## Berkas

| Berkas | Isi |
|---|---|
| `src/data/bumi.ts` | Level, stage, boss, dialog, radio, dan surat Bumi |
| `src/data/barang.ts` | Upgrade, wujud kapal, modul, toko, harga, kalimat rahasia |
| `src/data/tokoh.ts` | Nama panggung, nada suara, dan celetukan tokoh |
| `src/data/planet.ts` | Daftar planet dan urutan rute |
| `src/aturan/simulasi.ts` | Satu stage: gerak, musuh, rintangan, boss, peluru, menang, kalah |
| `src/aturan/kapal.ts` | Upgrade dan modul menjadi angka kapal |
| `src/aturan/progres.ts` | Uang, toko, surat, kemajuan, aturan gagal |
| `src/aturan/simpanan.ts` | Memeriksa dan membaca simpanan |
| `src/aturan/bot.ts` | Pemain otomatis, profil `santai` dan `jago` |
| `src/tampilan/dunia3d.ts` | `Tampilan`: kamera, benda, dan balasan visual tiap kejadian |
| `src/tampilan/tempat.ts` | Suasana sepuluh tempat: matahari, langit, kabut, awan, warna film |
| `src/tampilan/{langit,awan,medan,pasca,partikel}.ts` | Atmosfer, awan bervolume, medan dan bangunan, olahan akhir, partikel |
| `src/tampilan/{bahan,tekstur,glsl,panaskan}.ts` | Bahan PBR, tekstur, potongan shader, penyiapan shader |
| `src/tampilan/{model,instan}.ts` | Semua bentuk, dan pembuangan benda di luar pandangan |
| `src/tampilan/setelan.ts` | Pengaturan grafik, kamera, dan suara |
| `src/tampilan/{layar,hud,peta,potret,ikon}.ts` | Menu, indikator, peta tua, wajah tokoh, ikon |
| `src/tampilan/suara.ts` | Efek, gumaman dialog, dan musik |
| `src/main.ts` | Alur antar layar dan putaran utama |

## Alur layar

```
judul > prolog (cerita, Purnama, cerita) > dermaga
dermaga: peta | lapak Togar | kapal | Surat Telat
peta > level > [cerita > stage > pos] diulang > stage terakhir > cerita > ringkasan > dermaga
stage gagal > pilihan: ulang | korbankan | asuransi | pulang
```

Level terbuka berurutan. Purnama selalu terbuka. Kota Dermaga terbuka setelah Purnama kalah dan tidak dihitung dalam syarat akhir cerita Bumi.

## Terbang

- Satu langkah aturan = 1/60 detik. Menggambar hanya saat ada langkah, jadi layar 144 Hz tetap 60 fps.
- Kapal bergerak di lorong 32 x 18. Dunia yang mendekat, kapal diam di z = 0.
- Menembak memakai 4 tenaga, menghindar 26. Tenaga habis membuat kapal lelah sampai 25 tenaga terkumpul. Musuh yang hancur mengembalikan sedikit tenaga.
- **Hindaran tepat:** menghindar saat serangan nyaris kena tidak memakai tenaga dan mengisi Paket Kilat 22.
- **Paket Kilat:** terisi dari musuh yang hancur dan hindaran tepat. Saat penuh, delapan paket mengejar musuh.
- Menghindar kebal sebentar. Terkena serangan juga kebal 0,7 detik supaya tidak mati beruntun.
- Sel pulih 3 per stage, kapal melambat 0,6 detik saat memakainya.
- Beberapa stage berangin: kapal terdorong ke samping bergantian.
- Tata letak stage tetap (benih), jadi kekalahan mengajari pemain.

| Musuh | Perilaku |
|---|---|
| Puing | Diam, bisa ditabrak atau ditembak |
| Nyamuk | Barisan V, ular, atau lingkaran. Sekali tembak hancur. Versi laron berkumpul di lampu |
| Drone | Menjaga jarak, menembak ke arah gerak pemain, pergi setelah 10 detik |
| Turet | Lewat sambil menembak cepat |
| Penyergap | Mengunci 1,15 detik lalu menerjang |
| Maling | Mencuri serpih lalu kabur. Hancurkan supaya serpihnya kembali |
| Ranjau | Meledak dan ikut meledakkan yang di dekatnya |

| Rintangan | Jawaban |
|---|---|
| Tiang, palang | Lewat samping, atau atas dan bawah |
| Pintu | Masuk lubangnya |
| Laser | Berkedip 0,4 detik, menyala 1 detik, mati 0,6 detik |

Rintangan berbagi satu antrean berjarak rata, dan tes membuktikan selalu ada celah.

## Boss

Urutan: jeda, aba-aba, serang, lengah. Saat lengah kerusakan yang masuk 1,5x. Di bawah separuh nyawa boss marah dan lebih cepat.

| Jurus | Tanda | Jawaban |
|---|---|---|
| Kipas | Mata membesar | Berbelok atau menghindar |
| Terjang | Lingkaran merah | Keluar dari tanda |
| Cincin | Lingkaran hijau | Masuk ke lingkaran |
| Sapu | Lembar cahaya redup, lalu bergerak | Menghindar menembusnya |
| Hujan | Beberapa lingkaran jatuh | Keluar dari tanda |

Purnama memakai kipas, terjang, cincin, hujan, dan sapu saat marah. Panen-07: kipas, sapu, hujan. Sipir: kipas, terjang, sapu. Di prolog, pertarungan berhenti kalau nyawa Purnama tinggal separuh. Cerita lanjut baik kalah maupun menang.

## Uang dan gagal

- **Bank**: serpih di dermaga, selalu aman. **Palka**: serpih dan modul yang didapat di level ini, aman setelah level tamat.
- Nilai palka = serpih + harga modul di dalamnya.

| Pilihan saat gagal | Palka | Mulai dari |
|---|---|---|
| Ulang | Sisa 25% sebagai serpih. 75% jadi bangkai di tempat hancur, bisa diambil sekali | Stage yang sama |
| Korbankan kemajuan | Utuh | Stage pertama level itu |
| Asuransi (sekali pakai) | Utuh | Stage yang sama |
| Pulang | 25% masuk bank | Dermaga |

- Pulang dari menu jeda dihitung sama dengan gagal lalu pulang.
- Mengulang level yang sudah tamat memberi 35% bonus.
- Harga upgrade ke-n (mulai 0): `50 + 24n + 2n²`, dihitung dari jumlah semua upgrade.
- Togar menjual modul dari level yang sudah tamat seharga 1,8x. Lebih mahal, tapi langsung aman.
- Surat Telat yang ketemu tersimpan saat itu juga, walau stagenya gagal. Diantar sekali dari tab Surat Telat.

## Grafik

Semua bentuk, tekstur, wajah, dan peta dibuat kode. Tidak ada berkas gambar.

| Bagian | Cara |
|---|---|
| Langit | Hamburan cahaya atmosfer dihitung sekali per tempat, lalu dipakai untuk latar, kabut, dan cahaya pantul |
| Awan | Sinar menembus kubus derau di resolusi 1/2 atau 1/3, dirata-rata dengan frame sebelumnya |
| Permukaan | PBR dengan tekstur tiga sisi yang dibuat kartu grafis saat game dibuka |
| Medan | Petak yang digeser ke depan, dengan pohon, gedung, dan bangkai satelit |
| Partikel | Prosesor menulis sekali saat lahir, geraknya dihitung kartu grafis |
| Olahan akhir | Pendar, berkas sinar matahari, kabur saat melesat, warna film per tempat, penghalus tepi |

Pengaturan (`setelan.ts`, disimpan di `lintas-planet-setelan`): empat paket (Ringan, Sedang, Tinggi, Ultra) dan pilihan satu-satu. Nama paket yang tersimpan selalu mengikuti isi paket di versi game yang dibuka.

## Kecepatan

- **Frustum culling** per benda di `Kumpulan`, dan per petak untuk medan.
- **Instancing**: benda sejenis digambar dalam satu perintah.
- Musuh muncul 170 satuan di depan, benda diam 260, dan dihapus setelah lewat.
- **Jaga 60 fps**: kalau fps di bawah 52 selama 3 detik, resolusi turun bertahap.
- Shader disiapkan bersamaan lewat `panaskan()`, lalu semua benda digambar sekali di layar memuat. Tanpa ini pembukaan pertama 8 detik dan ada sentakan di stage pertama. Bahan layar penuh yang baru harus ikut didaftarkan di `bahan()` milik kelasnya.

## Simpanan

`localStorage["lintas-planet"]`, bentuknya `Simpanan` di `progres.ts`, `versi: 1`. Semua nilai diperiksa saat dibaca, dan simpanan 0.1 tetap terbaca. Simpanan yang tidak terbaca disalin ke `lintas-planet-rusak`. Keadaan hancur disimpan sebelum pemain memilih, jadi memuat ulang tidak menghindari hukuman.

Batas yang diketahui: menutup tab di tengah stage mengulang stage itu tanpa hukuman. Dibiarkan, karena browser yang macet tidak boleh menghukum pemain.

## Tes

| Tes | Membuktikan |
|---|---|
| `uji/progres.test.ts` | Uang, aturan gagal, surat, lapak, simpanan lama dan rusak |
| `uji/simulasi.test.ts` | Gerak, kebal, rintangan, Paket Kilat, dan batas kesulitan |
| `uji/layar.ts` | Keyboard, tamat penuh, pilihan gagal, paket grafik, dan fps di browser |

Bot membandingkan kesulitan antar stage dan antar kapal. Bot tidak bisa menilai seru.
