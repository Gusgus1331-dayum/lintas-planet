# Laporan malam 2026-12-30

**Hasil:** 1 selesai, 0 buntu. Langsung di branch `main`, karena repo ini baru dibuat.

| Tugas | Status | Bukti |
|---|---|---|
| T1 Base game Bumi | SELESAI | `npm run cek` hijau; bot menamatkan Bumi dari simpanan kosong di Chrome |

## Angka

| Yang diukur | Hasil |
|---|---|
| Bot santai menang lawan Purnama: 0, 4, 8, 12 upgrade | 0%, 9%, 50%, 78% (100 percobaan) |
| Bot santai di level 1 dengan kapal awal | 100% |
| Stage biasa tersulit (Garis Bayang), kapal awal | 85% |
| fps di 1080p, RTX 2050 | 60 |
| Ukuran unduhan pertama | sekitar 160 KB |

## Butuh keputusan

- Prinsip dan target di `docs/draf/`: setuju atau ada yang diubah? Saran: setujui setelah mencoba game.
- Kala itu kakak kandung Sena, atau orang yang membesarkannya? Saran: kakak kandung, lebih mudah dirasakan semua umur.

## Coba sendiri dulu

1. `npm install`, lalu `npm run dev`, dan buka alamatnya.
2. Mainkan prolog. Kalah itu wajar.
3. Tamatkan Sabuk Rongsok. Beli modul di pos, lalu sengaja hancur untuk melihat pilihan gagal.
4. Perkuat kapal, lalu coba Purnama lagi.

## Cek lama yang diubah

Tidak ada, ini versi pertama.

## Belum dites

- Dimainkan manusia. Bot tidak bisa menilai enak atau serunya.
- Laptop dengan kartu grafis bawaan, serta Safari. Firefox sudah dites di 0.1.1.
- Bot santai belum menamatkan seluruh Bumi secara berurutan; dia hanya diukur per stage.
