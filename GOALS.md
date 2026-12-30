# Project Goals

Disetujui pemilik proyek 2026-12-30.

## Project goals

### G1 — Upgrade terasa mengubah nasib melawan boss

- **Metric:** Persen kemenangan bot santai melawan Purnama, kapal awal dan setelah 12 upgrade
- **Baseline:** 0% dan 78%, diukur 2026-12-30
- **Target:** Paling tinggi 10% dan paling rendah 60% di setiap versi
- **Guardrail:** Bot santai dengan kapal awal tetap menang minimal 85% di semua stage level pertama
- **Method:** `npm run seimbang 100`, dijaga oleh `npm run cek`

### G2 — Lancar di laptop

- **Metric:** Rata-rata fps di 1920x1080 saat bertempur di stage terpadat
- **Baseline:** 60,0 di RTX 2050, diukur 2026-12-30
- **Target:** Minimal 55 di setiap versi
- **Guardrail:** Resolusi gambar tidak turun di bawah x1 di laptop pengembang
- **Method:** `npm run cek`, baris 1080p

### G3 — Cepat dibuka

- **Metric:** Ukuran unduhan pertama setelah dikompres
- **Baseline:** 160 KB, diukur 2026-12-30
- **Target:** Di bawah 1 MB sampai grafik jadi masuk
- **Guardrail:** fps di G2 tetap tercapai
- **Method:** `npm run build`, jumlahkan kolom gzip

## Changelog

- 2026-12-30: draf pertama, angka awal hasil ukur, menunggu persetujuan.
- 2026-12-30: G1 sampai G3 disetujui. Target kesulitan prototipe planet ada di `docs/ANTREAN.md`.
