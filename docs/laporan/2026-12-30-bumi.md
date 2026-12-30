# Laporan malam 2026-12-30, versi 2.0.0

**Hasil:** Update Besar Bumi selesai dan terbit. Langsung di branch `main`, karena push ke sana yang menerbitkan game.

| Bagian | Status | Bukti |
|---|---|---|
| Cerita Bumi, 7 lokasi, 19 stage | SELESAI | Bot menamatkan semuanya dari simpanan kosong di Chrome |
| Grafik dan pengaturannya | SELESAI | Empat paket dicoba di Chrome dan Firefox |
| Menu utama, peta, lapak Togar | SELESAI | Dilihat di 1366x768 dan 1600x900 |
| Suara dan musik | JADI, BELUM DINILAI | Berjalan tanpa galat. Belum ada manusia yang mendengar |

## Angka

| Yang diukur | Hasil |
|---|---|
| Bot santai menang lawan Purnama: 0, 4, 8, 12 upgrade | 0%, 20%, 37%, 72% (60 percobaan) |
| Bot santai di stage pertama dengan kapal awal | 100% |
| Bot santai di Ngarai Karat: kapal awal, 8 upgrade | 62%, 97% |
| fps di 1080p paket Tinggi, RTX 2050 | 60 di Chrome dan Firefox |
| fps dengan prosesor diperlambat 6x (Chrome) | 39 sampai 60, berubah-ubah tiap diukur |
| Layar memuat pertama kali | Chrome 2,6 detik (sebelum diperbaiki 8,5). Firefox sekitar 5 detik, termasuk Firefox yang baru menyala |
| Ukuran unduhan pertama | sekitar 410 KB |

## Keputusan yang diambil sendiri

- Lokasi dicampur: teluk, awan, hutan, ngarai, kawah, dan kota di Bumi; orbit, stasiun, dan Bulan di luar angkasa.
- Kala kakak kandung Sena, dan twist di `CERITA.md` jadi resmi.
- Papan taktis (T5) tidak dibuat. Peta tua yang diminta sudah mengisi peran memilih tujuan.
- Higgsfield tidak dipakai: alatnya tidak pernah muncul di sesi ini. Semua gambar dibuat kode.

## Cek lama yang diubah

- "Pemain yang diam saja kalah di semua stage" sekarang mengecualikan stage bertanda `tenang`. Dua stage yang lolos diperbaiki isinya, bukan tesnya.
- Uji Chrome dan Firefox bergantian, supaya tidak berebut kartu grafis saat mengukur fps.
- Batas menang bot di stage pertama dan lawan Purnama tidak dilonggarkan.

## Belum dites

- Dimainkan manusia. Bot tidak bisa menilai enak, seru, atau lucunya.
- Laptop dengan kartu grafis bawaan. Kalau berat, coba paket Ringan.
- Safari dan HP.
