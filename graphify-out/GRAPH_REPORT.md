# Graph Report - focused-gates-0f466b  (2026-12-31)

## Corpus Check
- 97 files · ~139,651 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .css 2)

## Summary
- 1272 nodes · 3345 edges · 70 communities (67 shown, 3 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 105 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c660e3f6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- progres.ts
- simulasi.ts
- dunia3d.ts
- src/main.ts
- SPEC 2.2.0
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
- Pasca
- pos
- medan.ts
- peta.ts
- kapal.ts
- suara.ts
- tampilan/hud.ts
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
- data/tipe.ts
- tampilan/layar.ts
- instan.ts
- PabrikBahan
- mars/planet.ts
- foto.ts
- setelan.ts
- scripts
- data/tokoh.ts
- musik.test.ts
- lagu.ts
- prototipe.test.ts
- .gambar
- contoh
- balon.ts
- jalan.ts
- Project goals
- Awan
- inti/tipe.ts
- Laporan malam 2026-12-30, versi 2.0.0
- inti/hud.ts
- inti/layar.ts
- progres.ts
- panggung.ts
- Catatan perubahan
- Laporan Kerangka prototipe, versi 2.2.0
- README.md
- Cerita (berisi bocoran)
- Lintas Planet
- Laporan Mars, versi 2.3.0
- PRD: Lintas Planet
- ref_node_fs
- dependencies
- upgrade

## God Nodes (most connected - your core abstractions)
1. `mulai()` - 41 edges
2. `hangar()` - 39 edges
3. `Tampilan` - 36 edges
4. `Dunia` - 31 edges
5. `Laga` - 23 edges
6. `Pemandangan` - 20 edges
7. `kapal()` - 20 edges
8. `three` - 18 edges
9. `buatAcak()` - 18 edges
10. `ubah()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `Kapal, senjata, dan bekal` --references--> `rupaKapal()`  [INFERRED]
  docs/SPEC.md → src/aturan/kapal.ts
- `Simpanan` --references--> `Simpanan`  [INFERRED]
  docs/SPEC.md → src/aturan/progres.ts
- `T3: Latar per level dan rasa pukulan` --references--> `Tampilan`  [INFERRED]
  docs/IDE.md → src/tampilan/dunia3d.ts
- `Berkas` --references--> `Tampilan`  [INFERRED]
  docs/SPEC.md → src/tampilan/dunia3d.ts
- `Bumi yang berubah` --references--> `judul()`  [INFERRED]
  docs/laporan/kerangka.md → src/tampilan/layar.ts

## Import Cycles
- None detected.

## Communities (70 total, 3 thin omitted)

### Community 0 - "progres.ts"
Cohesion: 0.20
Nodes (21): T6: Kota Dermaga dan Dara, ambilBekal(), beliModul(), bisaBeliModul(), hancur(), jalan(), korbankanProgres(), mulaiLevel() (+13 more)

### Community 1 - "simulasi.ts"
Cohesion: 0.10
Nodes (28): Antrean, buatDunia(), diam(), halus(), Jadwal, jadwalkan(), JARAK_DIAM, JARAK_MUNCUL (+20 more)

### Community 2 - "dunia3d.ts"
Cohesion: 0.11
Nodes (30): three, BahanPbr, bersama, KABUT_PARS, lengkungkan(), mulus(), TANJAK, TEKUK (+22 more)

### Community 3 - "src/main.ts"
Cohesion: 0.13
Nodes (37): temukanSurat(), LAGU_TEMPAT, cariLevel(), lepasSemua(), pasangKendali(), BUNYI, dengar(), KABAR (+29 more)

### Community 4 - "SPEC 2.2.0"
Cohesion: 0.12
Nodes (16): Alur layar, Berkas, Boss, Grafik, Irama, Kalimat serangan, Kapal, senjata, dan bekal, Keamanan (+8 more)

### Community 5 - "package.json"
Cohesion: 0.17
Nodes (14): description, devDependencies, playwright-core@^1.66.1, @types/node@^26.6.12, @types/three@^0.188.0, typescript@^7.1.2, name, private (+6 more)

### Community 6 - "prototipe-layar.ts"
Cohesion: 0.18
Nodes (31): KUNCI, SimpananPrototipe, daftarBabak(), jalurKeyboard(), kecepatan(), KUAT, mendarat(), paketGrafik() (+23 more)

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
Cohesion: 0.29
Nodes (6): Antrean, Catatan khusus tiap planet, Riwayat, Setelah semua selesai, Syarat semua planet (T1 sampai T8), T0: Kerangka prototipe

### Community 11 - "terbit.yml"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, name, url, jobs, terbit, name (+18 more)

### Community 13 - "Protokol kerja tanpa pengawasan"
Cohesion: 0.29
Nodes (6): Bentuk laporan planet, Izin dari pemilik proyek (2026-12-30), Protokol kerja tanpa pengawasan, Satu planet, satu sesi, Tugas pekerja (sesi planet), Tugas pengawas (Duet)

### Community 14 - "1. Cerita"
Cohesion: 0.06
Nodes (31): 1. Cerita, 2. Surat Telat, 3. Kroco dan rintangan, 4. Peta taktis, 5. Grafik, 6. Planet lain, ringkas, 7. Tugas untuk Claude Code, 8. Keputusan (+23 more)

### Community 15 - "potret.ts"
Cohesion: 0.16
Nodes (11): b(), GAMBAR, j(), jadi, LATAR, leher(), mata(), nganga() (+3 more)

### Community 16 - "Pasca"
Cohesion: 0.17
Nodes (3): Langit, Pasca, Setelan

### Community 17 - "pos"
Cohesion: 0.33
Nodes (13): buka(), cerita(), jeda(), judul(), LILIN(), mati(), pengaturan(), tamat() (+5 more)

### Community 18 - "medan.ts"
Cohesion: 0.07
Nodes (30): OpsiBahan, BAHAN_HIAS, campur(), CAT, DAUN, DefHias, DefMedan, derau() (+22 more)

### Community 19 - "peta.ts"
Cohesion: 0.57
Nodes (7): acak(), bukit(), derau(), fbm(), kertasPeta(), tinggi(), ufuk()

### Community 20 - "kapal.ts"
Cohesion: 0.33
Nodes (8): BahanKapal, jumlahLaras(), Kapal, rakitKapal(), Rupa, rupaKapal(), Peluru, IdSenjata

### Community 21 - "suara.ts"
Cohesion: 0.11
Nodes (28): selaras(), selaras(), RasaLagu, rongga(), TUNDA_TEKAN, saatBerubah(), akor(), alat() (+20 more)

### Community 22 - "tampilan/hud.ts"
Cohesion: 0.09
Nodes (27): IRAMA_PENUH, LAPIS, balon, bos, busur(), denyut, irama, isi() (+19 more)

### Community 23 - "bahaya3d.ts"
Cohesion: 0.09
Nodes (29): Bos, bahanSendiri(), Benda, BENTUK, Ini, NOL, SEMUA, BIRU (+21 more)

### Community 24 - "musik.ts"
Cohesion: 0.12
Nodes (20): AKOR, Akor, BIASA, bunyiKendang, campur(), Cara, derau(), Gelombang (+12 more)

### Community 25 - "Dunia"
Cohesion: 0.22
Nodes (5): Bahaya, Dunia, JenisBahaya, OpsiPola, Bahaya3D

### Community 26 - "kapal"
Cohesion: 0.25
Nodes (23): bahanNyala(), dinding(), rangka(), grupBaru(), mata(), panen(), purnama(), sipir() (+15 more)

### Community 27 - "Pemandangan"
Cohesion: 0.17
Nodes (10): IdTempat, bahanEnergi(), Pemandangan, rebah(), IdBenda, STAGE, Suasana, suasana() (+2 more)

### Community 28 - "simulasi.test.ts"
Cohesion: 0.13
Nodes (22): kenaBahaya(), Sifat, SIFAT, ARAH, buatBot(), PROFIL, DIAM, laserMenyala() (+14 more)

### Community 29 - "model.ts"
Cohesion: 0.10
Nodes (21): buatAcak(), BAJA, batu(), HIAS, kali(), KARET, KAYU, KULIT_MUSUH (+13 more)

### Community 30 - "bahanSendiri"
Cohesion: 0.18
Nodes (6): Butir, Hembus, Partikel, PETAK4(), Semburan, warna

### Community 31 - "Putaran"
Cohesion: 0.19
Nodes (7): IdLagu, bacaAkor(), bacaNada(), kelas(), naikTangga(), Putaran, susun()

### Community 32 - "catat"
Cohesion: 0.22
Nodes (23): gerakFobos(), zLempar(), adalahRintangan(), aturIrama(), bisaDitembak(), catat(), gerakBos(), gerakKapal() (+15 more)

### Community 33 - "Tampilan"
Cohesion: 0.18
Nodes (4): Kejadian, Bos3D, Tampilan, buatTekstur()

### Community 34 - "bahaya.ts"
Cohesion: 0.20
Nodes (15): adalahBahaya(), ambilFrasa(), BATAS_PASANG, buatBahaya(), daftar(), dalamBidang(), jalurTinju(), lamaFrasa() (+7 more)

### Community 35 - "data/tipe.ts"
Cohesion: 0.18
Nodes (13): PANEN, PURNAMA, SIPIR, BUMI, RUTE, FRASA, DefBos, DefLevel (+5 more)

### Community 36 - "tampilan/layar.ts"
Cohesion: 0.09
Nodes (36): antarSurat(), beliAsing(), beliToko(), bisaBeliAsing(), bisaBeliSenjata(), bisaBeliToko(), hargaToko(), jumlahSlot() (+28 more)

### Community 37 - "instan.ts"
Cohesion: 0.10
Nodes (15): T2: Kroco dan rintangan pertama, Kecepatan, geserJalan(), bola, euler, hitung, Kumpulan, m4 (+7 more)

### Community 38 - "PabrikBahan"
Cohesion: 0.36
Nodes (5): PabrikBahan, ombak(), samar(), JenisTekstur, Tekstur

### Community 39 - "mars/planet.ts"
Cohesion: 0.14
Nodes (20): habiskan(), serang(), ucap(), buatSerangan(), AMARAH, amarah(), meterAmarah(), pasir() (+12 more)

### Community 40 - "foto.ts"
Cohesion: 0.18
Nodes (8): arg, keluar, kunci, paket, polos, setelah, ubah, [w, h]

### Community 41 - "setelan.ts"
Cohesion: 0.22
Nodes (10): Angka, aturPaket(), aturSetelan(), BAWAAN, DAFTAR, NAMA_PAKET, PAKET, pendengar (+2 more)

### Community 42 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, cek, dev, layar, peta, preview, seimbang (+2 more)

### Community 43 - "data/tokoh.ts"
Cohesion: 0.20
Nodes (9): T9: Dialog Bumi versi baru, DefTokoh, Baris, Pembicara, BISIK_KALAH, CELETUKAN, SuaraTokoh, TOKOH (+1 more)

### Community 44 - "musik.test.ts"
Cohesion: 0.25
Nodes (8): Alat, ALAT, nadaBas(), iramaBicara(), jedaHuruf(), ids, LAGU, siapa

### Community 45 - "lagu.ts"
Cohesion: 0.24
Nodes (8): PAWAI, Bagian, DefLagu, kosong(), Lapis, MOTIF_KALA, TANGGA, x()

### Community 46 - "prototipe.test.ts"
Cohesion: 0.09
Nodes (52): buatBot(), TANPA, Bekal, bendaUtuh(), buatLaga(), catat(), gantiFase(), gerak() (+44 more)

### Community 47 - ".gambar"
Cohesion: 0.20
Nodes (3): jepit(), mulus(), Garis

### Community 48 - "contoh"
Cohesion: 0.21
Nodes (9): IdAlat, contoh(), contohAlat(), contohKendang(), hertz(), lunak(), Mesin, siapkan() (+1 more)

### Community 49 - "balon.ts"
Cohesion: 0.31
Nodes (7): layar, pasangBalon(), bukaBalon(), potong(), tenang, Ucapan, ucapkan()

### Community 50 - "jalan.ts"
Cohesion: 0.16
Nodes (30): beriKabar(), seru(), tampilkanHud(), ucapkan(), BUNYI, BUNYI_BENTUK, mulai(), adegan() (+22 more)

### Community 51 - "Project goals"
Cohesion: 0.29
Nodes (6): Changelog, G1 — Upgrade terasa mengubah nasib melawan boss, G2 — Lancar di laptop, G3 — Cepat dibuka, Project Goals, Project goals

### Community 53 - "inti/tipe.ts"
Cohesion: 0.10
Nodes (24): ARENA, boss, pembuka, DAFTAR, s, PROFIL, Profil, LawanKini (+16 more)

### Community 54 - "Laporan malam 2026-12-30, versi 2.0.0"
Cohesion: 0.33
Nodes (5): Angka, Belum dites, Cek lama yang diubah, Keputusan yang diambil sendiri, Laporan malam 2026-12-30, versi 2.0.0

### Community 55 - "inti/hud.ts"
Cohesion: 0.12
Nodes (16): balon, bos, celah, denyut, irama, isi(), jalur, kabar (+8 more)

### Community 56 - "inti/layar.ts"
Cohesion: 0.21
Nodes (17): akhir(), aksi, awal(), buka(), cerita(), gagal(), galat(), jeda() (+9 more)

### Community 57 - "progres.ts"
Cohesion: 0.16
Nodes (25): Bangkai, daftarStat, Perjalanan, Simpanan, simpananBaru(), SISA_KARGO, angka(), bacaSimpanan() (+17 more)

### Community 58 - "panggung.ts"
Cohesion: 0.22
Nodes (13): Laga, kotak(), Panggung, pipit(), polos(), Rupa, jarakBenda(), deimos() (+5 more)

### Community 59 - "Catatan perubahan"
Cohesion: 0.20
Nodes (10): 0.1.0 (2026-12-30), 0.1.1 (2026-12-30), 0.1.2 (2026-12-30), 0.1.3 (2026-12-30), 2.0.0 (2026-12-30): Update Besar Bumi, 2.1.0 (2026-12-30): Bumi Berirama, 2.1.1 (2026-12-30): Rencana planet, 2.2.0 (2026-12-31): Kerangka prototipe (+2 more)

### Community 60 - "Laporan Kerangka prototipe, versi 2.2.0"
Cohesion: 0.22
Nodes (8): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Kerangka prototipe, versi 2.2.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan

### Community 61 - "README.md"
Cohesion: 0.25
Nodes (3): Lintas Planet, [▶ Main sekarang](https://gusgus1331-dayum.github.io/lintas-planet/), Mengembangkan

### Community 62 - "Cerita (berisi bocoran)"
Cohesion: 0.25
Nodes (8): Arti kalimat rahasia pada barang, Bumi, Busur seluruh game, Cerita (berisi bocoran), Inti, Petunjuk yang tidak boleh diubah sembarangan, Surat Telat, Tokoh

### Community 63 - "Lintas Planet"
Cohesion: 0.29
Nodes (7): Batas antar bagian, Lintas Planet, Menambah planet prototipe, Mulai sesi, Perintah, Setiap ada perubahan, Yang gampang salah

### Community 64 - "Laporan Mars, versi 2.3.0"
Cohesion: 0.22
Nodes (8): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Mars, versi 2.3.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan

### Community 65 - "PRD: Lintas Planet"
Cohesion: 0.33
Nodes (5): Harus ada, PRD: Lintas Planet, Selesai kalau, Sengaja belum, Versi 2.0

### Community 66 - "ref_node_fs"
Cohesion: 0.22
Nodes (4): vite@^8.4.6, vite, adaFirefox, planet

### Community 67 - "dependencies"
Cohesion: 0.25
Nodes (8): dependencies, @fontsource/alegreya-sans@^6.0.1, @fontsource/grenze-gotisch@^6.0.1, @fontsource/im-fell-english@^6.0.0, three@^0.188.0, @fontsource/alegreya-sans, @fontsource/grenze-gotisch, @fontsource/im-fell-english

### Community 68 - "upgrade"
Cohesion: 0.47
Nodes (6): berubah(), bisaBerubah(), bisaUpgrade(), totalUpgrade(), upgrade(), hargaUpgrade()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Dunia` connect `Dunia` to `simulasi.ts`, `dunia3d.ts`, `src/main.ts`, `tampilan/layar.ts`, `Tampilan`, `instan.ts`, `.gambar`, `kapal.ts`, `tampilan/hud.ts`, `bahaya3d.ts`, `simulasi.test.ts`, `Lintas Planet`, `Putaran`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `mulai()` (e.g. with `adegan()` and `putar()`) actually correct?**
  _`mulai()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `simulasi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09852216748768473 - nodes in this community are weakly interconnected._
- **Why does `Tampilan` connect `Tampilan` to `dunia3d.ts`, `src/main.ts`, `SPEC 2.2.0`, `instan.ts`, `PabrikBahan`, `1. Cerita`, `.gambar`, `Pasca`, `kapal.ts`, `Awan`, `Dunia`, `Pemandangan`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Tampilan` (e.g. with `T3: Latar per level dan rasa pukulan` and `Berkas`) actually correct?**
  _`Tampilan` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `dunia3d.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10510510510510511 - nodes in this community are weakly interconnected._
- **Why does `SPEC 2.3.0` connect `SPEC 2.2.0` to `instan.ts`, `README.md`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._