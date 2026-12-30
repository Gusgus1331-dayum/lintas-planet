# Graph Report - lintas-planet  (2026-12-30)

## Corpus Check
- 69 files · ~113,005 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .css 1)

## Summary
- 1009 nodes · 2480 edges · 52 communities (49 shown, 3 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 82 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ae6864f6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- progres.ts
- simulasi.ts
- dunia3d.ts
- main.ts
- SPEC 0.1.0
- package.json
- uji/layar.ts
- compilerOptions
- Design Principles
- Project goals
- Antrean
- terbit.yml
- PETA-FITUR.md
- Laporan malam 2026-12-30
- 1. Cerita
- potret.ts
- Pasca
- tampilan/layar.ts
- medan.ts
- peta.ts
- simpanan.ts
- suara.ts
- hud.ts
- bahaya3d.ts
- musik.ts
- Dunia
- kapal
- Pemandangan
- simulasi.test.ts
- model.ts
- bahanSendiri
- Putaran
- catat
- Tampilan
- bahaya.ts
- tipe.ts
- hangar
- instan.ts
- PabrikBahan
- bot.ts
- foto.ts
- setelan.ts
- scripts
- tokoh.ts
- musik.test.ts
- lagu.ts
- dependencies
- perbaruiHud
- Mesin
- dialog.ts
- cek.ts
- Boneka

## God Nodes (most connected - your core abstractions)
1. `hangar()` - 39 edges
2. `Tampilan` - 36 edges
3. `Dunia` - 31 edges
4. `Pemandangan` - 20 edges
5. `kapal()` - 20 edges
6. `ubah()` - 18 edges
7. `Bahaya3D` - 18 edges
8. `Putaran` - 18 edges
9. `cariLevel()` - 17 edges
10. `PabrikBahan` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Kapal, senjata, dan bekal` --references--> `rupaKapal()`  [INFERRED]
  docs/SPEC.md → src/aturan/kapal.ts
- `Simpanan` --references--> `Simpanan`  [INFERRED]
  docs/SPEC.md → src/aturan/progres.ts
- `T3: Latar per level dan rasa pukulan` --references--> `Tampilan`  [INFERRED]
  docs/IDE.md → src/tampilan/dunia3d.ts
- `Berkas` --references--> `Tampilan`  [INFERRED]
  docs/SPEC.md → src/tampilan/dunia3d.ts
- `Batas antar bagian` --references--> `Simpanan`  [INFERRED]
  CLAUDE.md → src/aturan/progres.ts

## Import Cycles
- None detected.

## Communities (52 total, 3 thin omitted)

### Community 0 - "progres.ts"
Cohesion: 0.16
Nodes (32): ambilBekal(), antarSurat(), Bangkai, beliAsing(), beliModul(), berubah(), bisaBeliAsing(), bisaBeliModul() (+24 more)

### Community 1 - "simulasi.ts"
Cohesion: 0.09
Nodes (27): Antrean, halus(), Jadwal, JARAK_DIAM, JARAK_MUNCUL, JENDELA_PAS, JENIS, JenisKejadian (+19 more)

### Community 2 - "dunia3d.ts"
Cohesion: 0.10
Nodes (32): three, BahanPbr, bersama, KABUT_PARS, lengkungkan(), mulus(), OpsiBahan, TANJAK (+24 more)

### Community 3 - "main.ts"
Cohesion: 0.10
Nodes (44): rupaKapal(), KUNCI, Masukan, cariLevel(), Aksi, bacaMasukan(), baru, ditekan (+36 more)

### Community 4 - "SPEC 0.1.0"
Cohesion: 0.04
Nodes (41): 0.1.0 (2026-12-30), 0.1.1 (2026-12-30), 0.1.2 (2026-12-30), 0.1.3 (2026-12-30), 2.0.0 (2026-12-30): Update Besar Bumi, 2.1.0 (2026-12-30): Bumi Berirama, Catatan perubahan, Batas antar bagian (+33 more)

### Community 5 - "package.json"
Cohesion: 0.14
Nodes (16): description, devDependencies, playwright-core@^1.66.1, @types/node@^26.6.12, @types/three@^0.188.0, typescript@^7.1.2, vite@^8.4.6, name (+8 more)

### Community 6 - "uji/layar.ts"
Cohesion: 0.21
Nodes (20): baca(), bareng(), FIREFOX, foto(), galat, halaman(), HANYA, jalurKeyboard() (+12 more)

### Community 7 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleResolution, noEmit, noUnusedLocals (+7 more)

### Community 8 - "Design Principles"
Cohesion: 0.25
Nodes (7): Changelog, Design Principles, P1 — Kekalahan yang adil, P2 — Tegang tanpa menghukum, P3 — Cerita menentukan cara main, P4 — Lancar dulu, P5 — Sistem sebelum hiasan

### Community 9 - "Project goals"
Cohesion: 0.29
Nodes (6): Changelog, G1 — Upgrade terasa mengubah nasib melawan boss, G2 — Lancar di laptop, G3 — Cepat dibuka, Project Goals, Project goals

### Community 10 - "Antrean"
Cohesion: 0.40
Nodes (4): Antrean, Berikutnya, Menunggu keputusan pemilik proyek, Selesai

### Community 11 - "terbit.yml"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, name, url, jobs, terbit, name (+18 more)

### Community 13 - "Laporan malam 2026-12-30"
Cohesion: 0.33
Nodes (5): Angka, Belum dites, Cek lama yang diubah, Keputusan yang diambil sendiri, Laporan malam 2026-12-30, versi 2.0.0

### Community 14 - "1. Cerita"
Cohesion: 0.06
Nodes (33): 1. Cerita, 2. Surat Telat, 3. Kroco dan rintangan, 4. Peta taktis, 5. Grafik, 6. Planet lain, ringkas, 7. Tugas untuk Claude Code, 8. Keputusan (+25 more)

### Community 15 - "potret.ts"
Cohesion: 0.16
Nodes (11): b(), GAMBAR, j(), jadi, LATAR, leher(), mata(), nganga() (+3 more)

### Community 16 - "Pasca"
Cohesion: 0.12
Nodes (5): Awan, Langit, Pasca, Setelan, buatDerau3D()

### Community 17 - "tampilan/layar.ts"
Cohesion: 0.13
Nodes (31): PLANET, RUTE, DefLevel, ikon(), aksi, bawaan(), buka(), cerita() (+23 more)

### Community 18 - "medan.ts"
Cohesion: 0.07
Nodes (28): BAHAN_HIAS, campur(), CAT, DAUN, DefHias, derau(), e, e3 (+20 more)

### Community 19 - "peta.ts"
Cohesion: 0.57
Nodes (7): acak(), bukit(), derau(), fbm(), kertasPeta(), tinggi(), ufuk()

### Community 20 - "simpanan.ts"
Cohesion: 0.13
Nodes (28): Yang gampang salah, BahanKapal, Kapal, Rupa, daftarStat, Perjalanan, Simpanan, simpananBaru() (+20 more)

### Community 21 - "suara.ts"
Cohesion: 0.11
Nodes (29): Irama, selaras(), RasaLagu, rongga(), TUNDA_TEKAN, saatBerubah(), akor(), alat() (+21 more)

### Community 22 - "hud.ts"
Cohesion: 0.07
Nodes (29): IRAMA_PENUH, LAPIS, antre, balon, bos, busur(), denyut, dibacakan (+21 more)

### Community 23 - "bahaya3d.ts"
Cohesion: 0.11
Nodes (25): zLempar(), Benda, BENTUK, Ini, NOL, SEMUA, BIRU, campur() (+17 more)

### Community 24 - "musik.ts"
Cohesion: 0.11
Nodes (25): AKOR, Akor, BIASA, bunyiKendang, campur(), Cara, contoh(), contohAlat() (+17 more)

### Community 25 - "Dunia"
Cohesion: 0.15
Nodes (8): Bahaya, Dunia, JenisBahaya, OpsiPola, Bahaya3D, jepit(), mulus(), Tanda

### Community 26 - "kapal"
Cohesion: 0.22
Nodes (25): bahanNyala(), dinding(), rangka(), grupBaru(), mata(), panen(), purnama(), sipir() (+17 more)

### Community 27 - "Pemandangan"
Cohesion: 0.17
Nodes (10): IdTempat, bahanEnergi(), Pemandangan, rebah(), IdBenda, STAGE, Suasana, suasana() (+2 more)

### Community 28 - "simulasi.test.ts"
Cohesion: 0.16
Nodes (16): Sifat, SIFAT, buatDunia(), laguStage(), pasKetukan(), susunJadwal(), urutkan(), kapalUji() (+8 more)

### Community 29 - "model.ts"
Cohesion: 0.11
Nodes (19): buatAcak(), BAJA, balik(), batu(), HIAS, kali(), KARET, KAYU (+11 more)

### Community 30 - "bahanSendiri"
Cohesion: 0.12
Nodes (8): bahanSendiri(), Butir, Garis, Hembus, Partikel, PETAK4(), Semburan, warna

### Community 31 - "Putaran"
Cohesion: 0.17
Nodes (8): IdLagu, bacaAkor(), bacaNada(), kelas(), nadaBas(), naikTangga(), Putaran, susun()

### Community 32 - "catat"
Cohesion: 0.29
Nodes (19): adalahRintangan(), aturIrama(), catat(), gerakBos(), gerakKapal(), gerakMusuh(), gerakNyamuk(), gerakPeluru() (+11 more)

### Community 33 - "Tampilan"
Cohesion: 0.18
Nodes (4): Kejadian, Bos3D, Tampilan, buatTekstur()

### Community 34 - "bahaya.ts"
Cohesion: 0.18
Nodes (16): adalahBahaya(), ambilFrasa(), BATAS_PASANG, buatBahaya(), daftar(), dalamBidang(), jalurTinju(), lamaFrasa() (+8 more)

### Community 35 - "tipe.ts"
Cohesion: 0.16
Nodes (14): Bos, PANEN, PURNAMA, SIPIR, BUMI, SEBAB, DefBos, DefPlanet (+6 more)

### Community 36 - "hangar"
Cohesion: 0.20
Nodes (17): jumlahLaras(), rakitKapal(), beliToko(), bisaBeliToko(), bisaUpgrade(), hargaToko(), totalUpgrade(), upgrade() (+9 more)

### Community 37 - "instan.ts"
Cohesion: 0.13
Nodes (11): T2: Kroco dan rintangan pertama, geserJalan(), bola, euler, hitung, Kumpulan, m4, pos (+3 more)

### Community 38 - "PabrikBahan"
Cohesion: 0.21
Nodes (9): Kecepatan, PabrikBahan, ombak(), samar(), bidang, kamera, panaskan(), JenisTekstur (+1 more)

### Community 39 - "bot.ts"
Cohesion: 0.19
Nodes (14): kenaBahaya(), ARAH, buatBot(), PROFIL, bisaDitembak(), DIAM, diam(), jadwalkan() (+6 more)

### Community 40 - "foto.ts"
Cohesion: 0.17
Nodes (8): arg, keluar, kunci, paket, polos, setelah, ubah, [w, h]

### Community 41 - "setelan.ts"
Cohesion: 0.22
Nodes (10): Angka, aturPaket(), aturSetelan(), BAWAAN, DAFTAR, NAMA_PAKET, PAKET, pendengar (+2 more)

### Community 42 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, cek, dev, layar, peta, preview, seimbang (+2 more)

### Community 43 - "tokoh.ts"
Cohesion: 0.22
Nodes (8): T9: Dialog Bumi versi baru, Baris, Pembicara, BISIK_KALAH, CELETUKAN, SuaraTokoh, TOKOH, UCAP_BOS

### Community 44 - "musik.test.ts"
Cohesion: 0.25
Nodes (6): Alat, ALAT, iramaBicara(), jedaHuruf(), ids, siapa

### Community 45 - "lagu.ts"
Cohesion: 0.25
Nodes (8): Bagian, DefLagu, kosong(), LAGU, Lapis, MOTIF_KALA, TANGGA, x()

### Community 46 - "dependencies"
Cohesion: 0.25
Nodes (8): dependencies, @fontsource/alegreya-sans@^6.0.1, @fontsource/grenze-gotisch@^6.0.1, @fontsource/im-fell-english@^6.0.0, three@^0.188.0, @fontsource/alegreya-sans, @fontsource/grenze-gotisch, @fontsource/im-fell-english

### Community 47 - "perbaruiHud"
Cohesion: 0.48
Nodes (7): isi(), letakkanBalon(), perbaruiHud(), perbaruiIrama(), perbaruiPerintah(), sisaAktif(), tulis()

### Community 48 - "Mesin"
Cohesion: 0.40
Nodes (3): IdAlat, lunak(), Mesin

### Community 49 - "dialog.ts"
Cohesion: 0.33
Nodes (5): potong(), tenang, Ucapan, ucapkan(), bukaBalon()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Dunia` connect `Dunia` to `simulasi.ts`, `dunia3d.ts`, `tipe.ts`, `SPEC 0.1.0`, `main.ts`, `Tampilan`, `bot.ts`, `simpanan.ts`, `hud.ts`, `bahaya3d.ts`, `simulasi.test.ts`, `Putaran`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Tampilan` (e.g. with `T3: Latar per level dan rasa pukulan` and `Berkas`) actually correct?**
  _`Tampilan` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `simulasi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08866995073891626 - nodes in this community are weakly interconnected._
- **Why does `Tampilan` connect `Tampilan` to `dunia3d.ts`, `main.ts`, `SPEC 0.1.0`, `PabrikBahan`, `1. Cerita`, `Pasca`, `simpanan.ts`, `Dunia`, `Pemandangan`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `dunia3d.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09851551956815115 - nodes in this community are weakly interconnected._
- **Why does `three` connect `dunia3d.ts` to `instan.ts`, `package.json`, `PabrikBahan`, `dependencies`, `medan.ts`, `bahaya3d.ts`, `model.ts`, `bahanSendiri`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `main.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10106382978723404 - nodes in this community are weakly interconnected._