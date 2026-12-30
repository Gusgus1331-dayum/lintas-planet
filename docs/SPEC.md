# SPEC 0.1.0

Angka persis ada di `src/data` dan `src/aturan`. Dokumen ini menjelaskan bentuk dan alasannya.

## Berkas

| Berkas | Isi |
|---|---|
| `src/data/bumi.ts` | Stage, boss, dialog, dan warna Bumi |
| `src/data/barang.ts` | Upgrade, wujud kapal, modul, toko, harga |
| `src/data/planet.ts` | Daftar planet dan urutan rute |
| `src/aturan/simulasi.ts` | Satu stage: gerak, musuh, boss, peluru, menang, kalah |
| `src/aturan/kapal.ts` | Upgrade dan modul menjadi angka kapal |
| `src/aturan/progres.ts` | Uang, toko, kemajuan, aturan gagal |
| `src/aturan/simpanan.ts` | Memeriksa dan membaca simpanan |
| `src/aturan/bot.ts` | Pemain otomatis, profil `santai` dan `jago` |
| `src/tampilan/dunia3d.ts` | Kamera dan gambar |
| `src/tampilan/instan.ts` | Pembuangan benda di luar pandangan |
| `src/tampilan/model.ts` | Semua bentuk. Tempat mengganti grafik |
| `src/tampilan/layar.ts`, `hud.ts` | Menu, dialog, indikator |
| `src/main.ts` | Alur antar layar dan putaran utama |

## Alur layar

```
judul > prolog (cerita, Purnama, cerita) > hangar
hangar > level > [cerita > stage > pos] diulang > stage terakhir > cerita > ringkasan > hangar
stage gagal > pilihan: ulang | korbankan | asuransi | pulang
```

## Terbang

- Satu langkah aturan = 1/60 detik. Menggambar hanya saat ada langkah, jadi layar 144 Hz tetap 60 fps.
- Kapal bergerak di lorong 32 x 18. Dunia yang mendekat, kapal diam di z = 0.
- Menembak memakai 4 tenaga, menghindar 26. Tenaga habis membuat kapal lelah sampai 25 tenaga terkumpul. Rakus menembak berarti tidak bisa menghindar.
- Menghindar kebal 0,32 detik. Terkena serangan juga kebal 0,7 detik supaya tidak mati beruntun.
- Sel pulih 3 per stage, kapal melambat 0,6 detik saat memakainya.
- Tata letak stage tetap (benih), jadi kekalahan mengajari pemain.

| Musuh | Perilaku |
|---|---|
| Puing | Diam, bisa ditabrak atau ditembak |
| Drone | Menjaga jarak, menembak ke arah gerak pemain, pergi setelah 10 detik |
| Turet | Lewat sambil menembak cepat |
| Penyergap | Mengunci 1,15 detik lalu menerjang |

## Boss

Urutan: jeda, aba-aba, serang, lengah. Saat lengah matanya menyipit dan menerima kerusakan 1,5x. Di bawah separuh nyawa dia marah dan lebih cepat.

| Jurus | Tanda | Jawaban |
|---|---|---|
| Kipas | Mata membesar | Berbelok atau menghindar |
| Terjang | Segi delapan merah | Keluar dari tanda |
| Cincin | Lingkaran hijau | Masuk ke lingkaran |

Di prolog, pertarungan berhenti kalau nyawa Purnama tinggal separuh. Cerita lanjut baik kalah maupun menang.

## Uang dan gagal

- **Bank**: serpih di hangar, selalu aman. **Palka**: serpih dan modul yang didapat di level ini, aman setelah level tamat.
- Nilai palka = serpih + harga modul di dalamnya.

| Pilihan saat gagal | Palka | Mulai dari |
|---|---|---|
| Ulang | Sisa 25% sebagai serpih. 75% jadi bangkai di tempat hancur, bisa diambil sekali | Stage yang sama |
| Korbankan kemajuan | Utuh | Stage pertama level itu |
| Asuransi (sekali pakai) | Utuh | Stage yang sama |
| Pulang | 25% masuk bank | Hangar |

- Pulang dari menu jeda dihitung sama dengan gagal lalu pulang.
- Mengulang level yang sudah tamat memberi 35% bonus.
- Harga upgrade ke-n (mulai 0): `45 + 20n + 2n²`, dihitung dari jumlah semua upgrade.

## Simpanan

`localStorage["lintas-planet"]`, bentuknya `Simpanan` di `progres.ts`, `versi: 1`. Semua nilai diperiksa saat dibaca. Simpanan yang tidak terbaca disalin ke `lintas-planet-rusak`. Keadaan hancur disimpan sebelum pemain memilih, jadi memuat ulang tidak menghindari hukuman.

Batas yang diketahui: menutup tab di tengah stage mengulang stage itu tanpa hukuman. Dibiarkan, karena browser yang macet tidak boleh menghukum pemain.

## Kecepatan

- **Frustum culling** per benda di `Kumpulan`: benda di luar kerucut pandang kamera tidak dikirim ke kartu grafis.
- **Instancing**: benda sejenis digambar dalam satu perintah.
- Musuh baru dibuat 170 satuan di depan dan dihapus setelah lewat. Kabut menutupi kemunculannya.
- Kalau fps di bawah 50 selama 3 detik, resolusi turun bertahap.

## Tes

| Tes | Membuktikan |
|---|---|
| `uji/progres.test.ts` | Uang, aturan gagal, simpanan rusak |
| `uji/simulasi.test.ts` | Gerak, kebal, bangkai, dan batas kesulitan |
| `uji/layar.ts` | Keyboard, tamat penuh, pilihan gagal, dan fps di browser |

Bot membandingkan kesulitan antar stage dan antar kapal. Bot tidak bisa menilai seru.
