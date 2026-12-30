# Graph Report - sleepy-driscoll-2b761a  (2026-12-31)

## Corpus Check
- 108 files · ~148,844 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .css 2)

## Summary
- 1361 nodes · 3604 edges · 66 communities (64 shown, 2 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 116 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a13b8a92`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- progres.ts
- simulasi.ts
- dunia3d.ts
- src/main.ts
- SPEC game utama (Bumi)
- package.json
- prototipe-layar.ts
- compilerOptions
- Konsep planet setelah Bumi (berisi bocoran)
- Design Principles
- Antrean
- terbit.yml
- PETA-FITUR.md
- Protokol kerja tanpa pengawasan
- 1. Cerita
- potret.ts
- .constructor
- tampilan/layar.ts
- medan.ts
- peta.ts
- merkurius/planet.ts
- suara.ts
- tampilan/hud.ts
- bahaya3d.ts
- musik.ts
- Tampilan
- panen
- Pemandangan
- simulasi.test.ts
- model.ts
- partikel.ts
- Putaran
- catat
- merkurius.test.ts
- bahaya.ts
- data/tipe.ts
- hangar
- instan.ts
- PabrikBahan
- mars/planet.ts
- 7. Tugas untuk Claude Code
- mars/main.ts
- Laporan Merkurius, versi 2.4.0
- inti/tokoh.ts
- aturan/bot.ts
- musik.test.ts
- laga.ts
- SPEC prototipe planet
- contoh
- balon.ts
- jalan.ts
- Project goals
- Awan
- inti/tipe.ts
- Laporan malam 2026-12-30, versi 2.0.0
- inti/hud.ts
- inti/layar.ts
- aturan/simpanan.ts
- Laga
- Catatan perubahan
- Laporan Kerangka prototipe, versi 2.2.0
- README.md
- Cerita (berisi bocoran)
- Lintas Planet
- Laporan Mars, versi 2.3.0
- PRD: Lintas Planet

## God Nodes (most connected - your core abstractions)
1. `mulai()` - 42 edges
2. `hangar()` - 39 edges
3. `Tampilan` - 36 edges
4. `Dunia` - 31 edges
5. `Laga` - 26 edges
6. `langkahLaga()` - 22 edges
7. `Pemandangan` - 20 edges
8. `kapal()` - 20 edges
9. `three` - 19 edges
10. `buatAcak()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `Kapal, senjata, dan bekal` --references--> `rupaKapal()`  [INFERRED]
  docs/SPEC.md → src/aturan/kapal.ts
- `Simpanan` --references--> `Simpanan`  [INFERRED]
  docs/SPEC.md → src/aturan/progres.ts
- `T3: Latar per level dan rasa pukulan` --references--> `Tampilan`  [INFERRED]
  docs/arsip/IDE-lama.md → src/tampilan/dunia3d.ts
- `Berkas` --references--> `Tampilan`  [INFERRED]
  docs/SPEC.md → src/tampilan/dunia3d.ts
- `Bumi yang berubah` --references--> `judul()`  [INFERRED]
  docs/laporan/kerangka.md → src/tampilan/layar.ts

## Import Cycles
- None detected.

## Communities (66 total, 2 thin omitted)

### Community 0 - "progres.ts"
Cohesion: 0.17
Nodes (29): T6: Kota Dermaga dan Dara, ambilBekal(), antarSurat(), Bangkai, beliModul(), berubah(), bisaBeliModul(), bisaBeliSenjata() (+21 more)

### Community 1 - "simulasi.ts"
Cohesion: 0.10
Nodes (27): zLempar(), Antrean, bisaDitembak(), diam(), halus(), Jadwal, jadwalkan(), JARAK_DIAM (+19 more)

### Community 2 - "dunia3d.ts"
Cohesion: 0.11
Nodes (29): three, BahanPbr, bersama, KABUT_PARS, lengkungkan(), mulus(), TANJAK, TEKUK (+21 more)

### Community 3 - "src/main.ts"
Cohesion: 0.12
Nodes (35): rupaKapal(), selesaiStage(), tawarkanBekal(), temukanSurat(), LAGU_TEMPAT, cariLevel(), BUNYI, dengar() (+27 more)

### Community 4 - "SPEC game utama (Bumi)"
Cohesion: 0.14
Nodes (14): Alur layar, Berkas, Boss, Grafik, Irama, Kalimat serangan, Kapal, senjata, dan bekal, Keamanan (+6 more)

### Community 5 - "package.json"
Cohesion: 0.07
Nodes (31): dependencies, @fontsource/alegreya-sans@^6.0.1, @fontsource/grenze-gotisch@^6.0.1, @fontsource/im-fell-english@^6.0.0, three@^0.188.0, description, devDependencies, playwright-core@^1.66.1 (+23 more)

### Community 6 - "prototipe-layar.ts"
Cohesion: 0.06
Nodes (54): vite@^8.4.6, KUNCI, SimpananPrototipe, playwright-core, vite, adaFirefox, arg, keluar (+46 more)

### Community 7 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleResolution, noEmit, noUnusedLocals (+7 more)

### Community 8 - "Konsep planet setelah Bumi (berisi bocoran)"
Cohesion: 0.12
Nodes (16): 1. Mars: Marah, 2. Merkurius: Nekat, 3. Venus: Bertanya, 4. Jupiter: Terpuruk, 5. Bumi Padam: Menyesal, 6. Saturnus: Merenung, 7. Uranus: Melepaskan, 8. Neptunus: Merelakan (+8 more)

### Community 9 - "Design Principles"
Cohesion: 0.22
Nodes (8): Changelog, Design Principles, P1 — Kekalahan yang adil, P2 — Tegang tanpa menghukum, P3 — Cerita menentukan cara main, P4 — Lancar dulu, P5 — Sistem sebelum hiasan, P6 — Setiap gerakan punya harga

### Community 10 - "Antrean"
Cohesion: 0.40
Nodes (4): Antrean, Catatan khusus tiap planet, Setelah semua selesai, Syarat semua planet (T1 sampai T8)

### Community 11 - "terbit.yml"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, name, url, jobs, terbit, name (+18 more)

### Community 13 - "Protokol kerja tanpa pengawasan"
Cohesion: 0.29
Nodes (6): Bentuk laporan planet, Izin dari pemilik proyek (2026-12-30, ditambah 2026-12-31), Kerja paralel, Menerbitkan, Mengerjakan satu planet, Protokol kerja tanpa pengawasan

### Community 14 - "1. Cerita"
Cohesion: 0.15
Nodes (12): 1. Cerita, Adegan cerita (berisi bocoran), Bumi Padam, Cerita yang harus dicari, Laron, Neptunus dan tiga ending, Perjalanan Sena, Ringkasan satu napas (+4 more)

### Community 15 - "potret.ts"
Cohesion: 0.16
Nodes (11): b(), GAMBAR, j(), jadi, LATAR, leher(), mata(), nganga() (+3 more)

### Community 16 - ".constructor"
Cohesion: 0.12
Nodes (4): Langit, Pasca, Setelan, buatTekstur()

### Community 17 - "tampilan/layar.ts"
Cohesion: 0.11
Nodes (37): ikon(), aksi, bawaan(), buka(), cerita(), daftarSenjata, jeda(), judul() (+29 more)

### Community 18 - "medan.ts"
Cohesion: 0.07
Nodes (30): OpsiBahan, BAHAN_HIAS, campur(), CAT, DAUN, DefHias, DefMedan, derau() (+22 more)

### Community 19 - "peta.ts"
Cohesion: 0.57
Nodes (7): acak(), bukit(), derau(), fbm(), kertasPeta(), tinggi(), ufuk()

### Community 20 - "merkurius/planet.ts"
Cohesion: 0.08
Nodes (52): bendaUtuh(), bossHidup(), catat(), habiskan(), HARGA, jalankanPeluru(), lukai(), pecahkan() (+44 more)

### Community 21 - "suara.ts"
Cohesion: 0.12
Nodes (24): RasaLagu, rongga(), TUNDA_TEKAN, saatBerubah(), akor(), alat(), angin(), BAHAYA (+16 more)

### Community 22 - "tampilan/hud.ts"
Cohesion: 0.09
Nodes (27): IRAMA_PENUH, LAPIS, balon, bos, busur(), denyut, irama, isi() (+19 more)

### Community 23 - "bahaya3d.ts"
Cohesion: 0.08
Nodes (31): Bos, bahanSendiri(), Benda, BENTUK, Ini, NOL, SEMUA, BIRU (+23 more)

### Community 24 - "musik.ts"
Cohesion: 0.12
Nodes (20): AKOR, Akor, BIASA, bunyiKendang, campur(), Cara, derau(), Gelombang (+12 more)

### Community 25 - "Tampilan"
Cohesion: 0.14
Nodes (9): Bahaya, Dunia, Kejadian, JenisBahaya, OpsiPola, Bahaya3D, jepit(), mulus() (+1 more)

### Community 26 - "panen"
Cohesion: 0.26
Nodes (20): bahanNyala(), dinding(), rangka(), grupBaru(), mata(), panen(), purnama(), sipir() (+12 more)

### Community 27 - "Pemandangan"
Cohesion: 0.16
Nodes (10): IdTempat, bahanEnergi(), Pemandangan, rebah(), IdBenda, STAGE, Suasana, suasana() (+2 more)

### Community 28 - "simulasi.test.ts"
Cohesion: 0.14
Nodes (19): Sifat, PROFIL, simpananBaru(), buatDunia(), laguStage(), pasKetukan(), susunJadwal(), urutkan() (+11 more)

### Community 29 - "model.ts"
Cohesion: 0.11
Nodes (23): BAJA, balik(), HIAS, kali(), kapal(), KARET, KAYU, kerucut() (+15 more)

### Community 30 - "partikel.ts"
Cohesion: 0.12
Nodes (7): Butir, Garis, Hembus, Partikel, PETAK4(), Semburan, warna

### Community 31 - "Putaran"
Cohesion: 0.19
Nodes (7): IdLagu, bacaAkor(), bacaNada(), kelas(), naikTangga(), Putaran, susun()

### Community 32 - "catat"
Cohesion: 0.29
Nodes (19): adalahRintangan(), aturIrama(), catat(), gerakBos(), gerakKapal(), gerakMusuh(), gerakNyamuk(), gerakPeluru() (+11 more)

### Community 33 - "merkurius.test.ts"
Cohesion: 0.16
Nodes (21): TANPA, Bekal, buatLaga(), langkahLaga(), daftarBabak(), TERKAM_HANGAT, kosong(), maju() (+13 more)

### Community 34 - "bahaya.ts"
Cohesion: 0.15
Nodes (19): adalahBahaya(), ambilFrasa(), BATAS_PASANG, buatBahaya(), daftar(), dalamBidang(), jalurTinju(), lamaFrasa() (+11 more)

### Community 35 - "data/tipe.ts"
Cohesion: 0.19
Nodes (12): PANEN, PURNAMA, SIPIR, BUMI, RUTE, SEBAB, DefBos, DefLevel (+4 more)

### Community 36 - "hangar"
Cohesion: 0.18
Nodes (19): jumlahLaras(), rakitKapal(), beliAsing(), beliToko(), bisaBeliAsing(), bisaBeliToko(), hargaToko(), jumlahSlot() (+11 more)

### Community 37 - "instan.ts"
Cohesion: 0.10
Nodes (15): T2: Kroco dan rintangan pertama, Kecepatan, geserJalan(), bola, euler, hitung, Kumpulan, m4 (+7 more)

### Community 38 - "PabrikBahan"
Cohesion: 0.36
Nodes (5): PabrikBahan, ombak(), samar(), JenisTekstur, Tekstur

### Community 39 - "mars/planet.ts"
Cohesion: 0.12
Nodes (22): serang(), ucap(), buatSerangan(), AMARAH, amarah(), meterAmarah(), pasir(), rasaAmarah() (+14 more)

### Community 40 - "7. Tugas untuk Claude Code"
Cohesion: 0.10
Nodes (20): 2. Surat Telat, 3. Kroco dan rintangan, 4. Peta taktis, 5. Grafik, 6. Planet lain, ringkas, 7. Tugas untuk Claude Code, 8. Keputusan, Arti warna, sama di seluruh game (+12 more)

### Community 41 - "mars/main.ts"
Cohesion: 0.40
Nodes (10): kotak(), pipit(), polos(), deimos(), fobos(), kompor(), lambung, pasang() (+2 more)

### Community 42 - "Laporan Merkurius, versi 2.4.0"
Cohesion: 0.20
Nodes (9): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Merkurius, versi 2.4.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan (+1 more)

### Community 43 - "inti/tokoh.ts"
Cohesion: 0.18
Nodes (11): T9: Dialog Bumi versi baru, DefTokoh, asli, semua, Baris, Pembicara, BISIK_KALAH, CELETUKAN (+3 more)

### Community 44 - "aturan/bot.ts"
Cohesion: 0.33
Nodes (8): buatAcak(), kenaBahaya(), ARAH, buatBot(), DIAM, laserMenyala(), mengancam(), nyarisKena()

### Community 45 - "musik.test.ts"
Cohesion: 0.13
Nodes (17): PAWAI, Bagian, DefLagu, kosong(), LAGU, Lapis, MOTIF_KALA, TANGGA (+9 more)

### Community 46 - "laga.ts"
Cohesion: 0.13
Nodes (35): buatBot(), gantiFase(), gerak(), hargaHindar(), jadwalkan(), jalankanLawan(), jalankanSerangan(), JenisKejadian (+27 more)

### Community 47 - "SPEC prototipe planet"
Cohesion: 0.50
Nodes (3): Mars, Merkurius, SPEC prototipe planet

### Community 48 - "contoh"
Cohesion: 0.21
Nodes (9): IdAlat, contoh(), contohAlat(), contohKendang(), hertz(), lunak(), Mesin, siapkan() (+1 more)

### Community 49 - "balon.ts"
Cohesion: 0.27
Nodes (8): layar, pasangBalon(), bukaBalon(), potong(), tenang, Ucapan, ucapkan(), setelan

### Community 50 - "jalan.ts"
Cohesion: 0.11
Nodes (44): beriKabar(), perbaruiHud(), seru(), tampilkanHud(), ucapkan(), BUNYI, BUNYI_BENTUK, mulai() (+36 more)

### Community 51 - "Project goals"
Cohesion: 0.29
Nodes (6): Changelog, G1 — Upgrade terasa mengubah nasib melawan boss, G2 — Lancar di laptop, G3 — Cepat dibuka, Project Goals, Project goals

### Community 53 - "inti/tipe.ts"
Cohesion: 0.13
Nodes (16): ARENA, boss, pembuka, DAFTAR, s, PROFIL, Profil, DefSerangan (+8 more)

### Community 54 - "Laporan malam 2026-12-30, versi 2.0.0"
Cohesion: 0.33
Nodes (5): Angka, Belum dites, Cek lama yang diubah, Keputusan yang diambil sendiri, Laporan malam 2026-12-30, versi 2.0.0

### Community 55 - "inti/hud.ts"
Cohesion: 0.12
Nodes (15): balon, bos, celah, denyut, irama, isi(), jalur, kabar (+7 more)

### Community 56 - "inti/layar.ts"
Cohesion: 0.29
Nodes (14): akhir(), aksi, awal(), buka(), cerita(), gagal(), galat(), jeda() (+6 more)

### Community 57 - "aturan/simpanan.ts"
Cohesion: 0.12
Nodes (28): BahanKapal, Kapal, Rupa, daftarStat, Perjalanan, Simpanan, angka(), bacaSimpanan() (+20 more)

### Community 58 - "Laga"
Cohesion: 0.40
Nodes (3): Laga, Panggung, Kata

### Community 59 - "Catatan perubahan"
Cohesion: 0.18
Nodes (11): 0.1.0 (2026-12-30), 0.1.1 (2026-12-30), 0.1.2 (2026-12-30), 0.1.3 (2026-12-30), 2.0.0 (2026-12-30): Update Besar Bumi, 2.1.0 (2026-12-30): Bumi Berirama, 2.1.1 (2026-12-30): Rencana planet, 2.2.0 (2026-12-31): Kerangka prototipe (+3 more)

### Community 60 - "Laporan Kerangka prototipe, versi 2.2.0"
Cohesion: 0.22
Nodes (8): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Kerangka prototipe, versi 2.2.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan

### Community 61 - "README.md"
Cohesion: 0.29
Nodes (3): Lintas Planet, [▶ Main sekarang](https://gusgus1331-dayum.github.io/lintas-planet/), Mengembangkan

### Community 62 - "Cerita (berisi bocoran)"
Cohesion: 0.25
Nodes (8): Arti kalimat rahasia pada barang, Bumi, Busur seluruh game, Cerita (berisi bocoran), Inti, Petunjuk yang tidak boleh diubah sembarangan, Surat Telat, Tokoh

### Community 63 - "Lintas Planet"
Cohesion: 0.25
Nodes (7): Baca ini dulu, Batas antar bagian, Lintas Planet, Menambah planet prototipe, Perintah, Setiap ada perubahan, Yang gampang salah

### Community 64 - "Laporan Mars, versi 2.3.0"
Cohesion: 0.22
Nodes (8): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Mars, versi 2.3.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan

### Community 65 - "PRD: Lintas Planet"
Cohesion: 0.33
Nodes (5): Harus ada, PRD: Lintas Planet, Selesai kalau, Sengaja belum, Versi 2.0

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Tampilan` connect `Tampilan` to `dunia3d.ts`, `src/main.ts`, `SPEC game utama (Bumi)`, `PabrikBahan`, `7. Tugas untuk Claude Code`, `.constructor`, `Awan`, `bahaya3d.ts`, `aturan/simpanan.ts`, `Pemandangan`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `mulai()` (e.g. with `adegan()` and `putar()`) actually correct?**
  _`mulai()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `simulasi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `three` connect `dunia3d.ts` to `package.json`, `instan.ts`, `mars/main.ts`, `laga.ts`, `medan.ts`, `merkurius/planet.ts`, `bahaya3d.ts`, `model.ts`, `partikel.ts`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Tampilan` (e.g. with `T3: Latar per level dan rasa pukulan` and `Berkas`) actually correct?**
  _`Tampilan` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `dunia3d.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10952380952380952 - nodes in this community are weakly interconnected._
- **Why does `7. Tugas untuk Claude Code` connect `7. Tugas untuk Claude Code` to `progres.ts`, `inti/tokoh.ts`, `instan.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._