# Graph Report - sleepy-driscoll-2b761a  (2026-12-31)

## Corpus Check
- 118 files · ~161,883 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .css 2)

## Summary
- 1462 nodes · 3996 edges · 74 communities (72 shown, 2 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 136 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3a37d6e2`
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
- bantu.ts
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
- venus/planet.ts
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
- foto-prototipe.ts
- Tampilan
- data/lagu.ts
- scripts
- foto.ts
- adegan
- buatDunia
- kendali.ts

## God Nodes (most connected - your core abstractions)
1. `mulai()` - 43 edges
2. `hangar()` - 39 edges
3. `Tampilan` - 36 edges
4. `Laga` - 33 edges
5. `Dunia` - 31 edges
6. `ucap()` - 25 edges
7. `langkahLaga()` - 25 edges
8. `Masukan` - 22 edges
9. `catat()` - 21 edges
10. `three` - 20 edges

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

## Communities (74 total, 2 thin omitted)

### Community 0 - "progres.ts"
Cohesion: 0.16
Nodes (27): T6: Kota Dermaga dan Dara, ambilBekal(), antarSurat(), beliModul(), bisaBeliModul(), hancur(), jalan(), korbankanProgres() (+19 more)

### Community 1 - "simulasi.ts"
Cohesion: 0.10
Nodes (24): Antrean, Jadwal, JARAK_DIAM, JARAK_MUNCUL, JENDELA_PAS, JENIS, JenisKejadian, keKetukan() (+16 more)

### Community 2 - "dunia3d.ts"
Cohesion: 0.16
Nodes (19): three, BahanPbr, bersama, KABUT_PARS, lengkungkan(), mulus(), ARAH_LANGIT, BELOK (+11 more)

### Community 3 - "src/main.ts"
Cohesion: 0.13
Nodes (35): rupaKapal(), KUNCI, LAGU_TEMPAT, BUNYI, dengar(), KABAR, kanvas, keHangar() (+27 more)

### Community 4 - "SPEC game utama (Bumi)"
Cohesion: 0.14
Nodes (14): Alur layar, Berkas, Boss, Grafik, Irama, Kalimat serangan, Kapal, senjata, dan bekal, Keamanan (+6 more)

### Community 5 - "package.json"
Cohesion: 0.10
Nodes (25): dependencies, @fontsource/alegreya-sans@^6.0.1, @fontsource/grenze-gotisch@^6.0.1, @fontsource/im-fell-english@^6.0.0, three@^0.188.0, description, devDependencies, playwright-core@^1.66.1 (+17 more)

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
Nodes (5): Awan, Langit, Pasca, Setelan, buatDerau3D()

### Community 17 - "tampilan/layar.ts"
Cohesion: 0.10
Nodes (37): jumlahLaras(), ikon(), aksi, bawaan(), buka(), cerita(), daftarSenjata, galat() (+29 more)

### Community 18 - "medan.ts"
Cohesion: 0.07
Nodes (28): BAHAN_HIAS, campur(), CAT, DAUN, DefHias, derau(), e, e3 (+20 more)

### Community 19 - "peta.ts"
Cohesion: 0.57
Nodes (7): acak(), bukit(), derau(), fbm(), kertasPeta(), tinggi(), ufuk()

### Community 20 - "merkurius/planet.ts"
Cohesion: 0.09
Nodes (40): lukai(), gerakFobos(), SIANG, bahan(), bangkai, pasang(), sayap, sirip (+32 more)

### Community 21 - "suara.ts"
Cohesion: 0.15
Nodes (19): saatBerubah(), akor(), alat(), angin(), BAHAYA, bunyi(), bunyiTembak(), EFEK (+11 more)

### Community 22 - "tampilan/hud.ts"
Cohesion: 0.09
Nodes (27): IRAMA_PENUH, LAPIS, balon, bos, busur(), denyut, irama, isi() (+19 more)

### Community 23 - "bahaya3d.ts"
Cohesion: 0.09
Nodes (29): zLempar(), Bos, bahanSendiri(), Benda, BENTUK, Ini, NOL, SEMUA (+21 more)

### Community 24 - "musik.ts"
Cohesion: 0.11
Nodes (22): AKOR, Akor, BIASA, bunyiKendang, campur(), Cara, derau(), Gelombang (+14 more)

### Community 25 - "Tampilan"
Cohesion: 0.17
Nodes (5): Bahaya, Dunia, Bahaya3D, jepit(), mulus()

### Community 26 - "panen"
Cohesion: 0.25
Nodes (23): bahanNyala(), dinding(), rangka(), grupBaru(), mata(), panen(), purnama(), sipir() (+15 more)

### Community 27 - "Pemandangan"
Cohesion: 0.16
Nodes (10): IdTempat, bahanEnergi(), Pemandangan, rebah(), IdBenda, STAGE, Suasana, suasana() (+2 more)

### Community 28 - "bantu.ts"
Cohesion: 0.26
Nodes (9): rakitKapal(), simpananBaru(), PLANET, RUTE, DefLevel, kapalUji(), mainkan(), rata() (+1 more)

### Community 29 - "model.ts"
Cohesion: 0.10
Nodes (21): buatAcak(), BAJA, balik(), batu(), HIAS, kali(), KARET, KAYU (+13 more)

### Community 30 - "partikel.ts"
Cohesion: 0.12
Nodes (7): Butir, Garis, Hembus, Partikel, PETAK4(), Semburan, warna

### Community 31 - "Putaran"
Cohesion: 0.28
Nodes (4): IdLagu, nadaBas(), Putaran, susun()

### Community 32 - "catat"
Cohesion: 0.22
Nodes (22): dalamBidang(), jalurTinju(), adalahRintangan(), aturIrama(), bisaDitembak(), catat(), gerakBos(), gerakKapal() (+14 more)

### Community 33 - "merkurius.test.ts"
Cohesion: 0.11
Nodes (15): DAFTAR, s, TANPA, Bekal, MARS, MERKURIUS, TERKAM_HANGAT, VENUS (+7 more)

### Community 34 - "bahaya.ts"
Cohesion: 0.12
Nodes (25): adalahBahaya(), ambilFrasa(), BATAS_PASANG, buatBahaya(), daftar(), lamaFrasa(), Sifat, SIFAT (+17 more)

### Community 35 - "data/tipe.ts"
Cohesion: 0.22
Nodes (10): PANEN, PURNAMA, SIPIR, BUMI, SEBAB, DefBos, DefPlanet, FaseBos (+2 more)

### Community 36 - "hangar"
Cohesion: 0.15
Nodes (23): beliAsing(), beliToko(), berubah(), bisaBeliAsing(), bisaBeliSenjata(), bisaBeliToko(), bisaBerubah(), bisaUpgrade() (+15 more)

### Community 37 - "instan.ts"
Cohesion: 0.07
Nodes (27): T2: Kroco dan rintangan pertama, Kecepatan, geserJalan(), TANJAK, TEKUK, LOGAM, MONCONG, PELURU (+19 more)

### Community 38 - "PabrikBahan"
Cohesion: 0.28
Nodes (7): OpsiBahan, PabrikBahan, ombak(), samar(), DefMedan, JenisTekstur, Tekstur

### Community 39 - "mars/planet.ts"
Cohesion: 0.12
Nodes (25): habiskan(), ucap(), AMARAH, amarah(), meterAmarah(), pasir(), rasaAmarah(), Tingkat (+17 more)

### Community 40 - "7. Tugas untuk Claude Code"
Cohesion: 0.10
Nodes (20): 2. Surat Telat, 3. Kroco dan rintangan, 4. Peta taktis, 5. Grafik, 6. Planet lain, ringkas, 7. Tugas untuk Claude Code, 8. Keputusan, Arti warna, sama di seluruh game (+12 more)

### Community 41 - "mars/main.ts"
Cohesion: 0.25
Nodes (15): kotak(), pipit(), polos(), Rupa, Bentuk, pada(), Titik, deimos() (+7 more)

### Community 42 - "Laporan Merkurius, versi 2.4.0"
Cohesion: 0.20
Nodes (9): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Merkurius, versi 2.4.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan (+1 more)

### Community 43 - "inti/tokoh.ts"
Cohesion: 0.29
Nodes (6): T9: Dialog Bumi versi baru, Baris, Pembicara, BISIK_KALAH, CELETUKAN, UCAP_BOS

### Community 44 - "aturan/bot.ts"
Cohesion: 0.24
Nodes (12): kenaBahaya(), ARAH, buatBot(), PROFIL, diam(), jadwalkan(), laserMenyala(), mengancam() (+4 more)

### Community 45 - "musik.test.ts"
Cohesion: 0.16
Nodes (11): Alat, ALAT, bacaAkor(), bacaNada(), kelas(), naikTangga(), iramaBicara(), jedaHuruf() (+3 more)

### Community 46 - "laga.ts"
Cohesion: 0.11
Nodes (46): buatBot(), PROFIL, bendaUtuh(), bossHidup(), buatLaga(), catat(), gantiFase(), gerak() (+38 more)

### Community 47 - "SPEC prototipe planet"
Cohesion: 0.50
Nodes (3): Mars, Merkurius, SPEC prototipe planet

### Community 48 - "contoh"
Cohesion: 0.20
Nodes (10): contoh(), contohAlat(), contohKendang(), hertz(), lunak(), rongga(), siapkan(), gumam() (+2 more)

### Community 49 - "balon.ts"
Cohesion: 0.31
Nodes (7): layar, pasangBalon(), bukaBalon(), potong(), tenang, Ucapan, ucapkan()

### Community 50 - "jalan.ts"
Cohesion: 0.16
Nodes (26): beriKabar(), perbaruiHud(), seru(), ucapkan(), BUNYI, BUNYI_BENTUK, mulai(), putar() (+18 more)

### Community 51 - "Project goals"
Cohesion: 0.29
Nodes (6): Changelog, G1 — Upgrade terasa mengubah nasib melawan boss, G2 — Lancar di laptop, G3 — Cepat dibuka, Project Goals, Project goals

### Community 52 - "venus/planet.ts"
Cohesion: 0.05
Nodes (85): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Venus, versi 2.5.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan (+77 more)

### Community 53 - "inti/tipe.ts"
Cohesion: 0.15
Nodes (18): ARENA, boss, pembuka, Profil, LawanKini, DefSerangan, OpsiSerangan, Serangan (+10 more)

### Community 54 - "Laporan malam 2026-12-30, versi 2.0.0"
Cohesion: 0.33
Nodes (5): Angka, Belum dites, Cek lama yang diubah, Keputusan yang diambil sendiri, Laporan malam 2026-12-30, versi 2.0.0

### Community 55 - "inti/hud.ts"
Cohesion: 0.12
Nodes (15): balon, bos, celah, denyut, irama, isi(), jalur, kabar (+7 more)

### Community 56 - "inti/layar.ts"
Cohesion: 0.19
Nodes (18): akhir(), aksi, awal(), buka(), cerita(), gagal(), galat(), jeda() (+10 more)

### Community 57 - "aturan/simpanan.ts"
Cohesion: 0.15
Nodes (28): BahanKapal, Kapal, Rupa, Bangkai, daftarStat, Perjalanan, Simpanan, SISA_KARGO (+20 more)

### Community 59 - "Catatan perubahan"
Cohesion: 0.17
Nodes (12): 0.1.0 (2026-12-30), 0.1.1 (2026-12-30), 0.1.2 (2026-12-30), 0.1.3 (2026-12-30), 2.0.0 (2026-12-30): Update Besar Bumi, 2.1.0 (2026-12-30): Bumi Berirama, 2.1.1 (2026-12-30): Rencana planet, 2.2.0 (2026-12-31): Kerangka prototipe (+4 more)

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

### Community 66 - "foto-prototipe.ts"
Cohesion: 0.11
Nodes (12): adaFirefox, arg, bot, [id, ...minta], keluar, p, polos, [w, h] (+4 more)

### Community 67 - "Tampilan"
Cohesion: 0.18
Nodes (4): Kejadian, Bos3D, Tampilan, buatTekstur()

### Community 68 - "data/lagu.ts"
Cohesion: 0.20
Nodes (9): Bagian, IdAlat, kosong(), LAGU, Lapis, MOTIF_KALA, TANGGA, x() (+1 more)

### Community 69 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, cek, dev, layar, peta, preview, seimbang (+2 more)

### Community 70 - "foto.ts"
Cohesion: 0.20
Nodes (8): arg, keluar, kunci, paket, polos, setelah, ubah, [w, h]

### Community 71 - "adegan"
Cohesion: 0.47
Nodes (9): tampilkanHud(), adegan(), keAwal(), main(), mintaJeda(), turun(), jelaskanSebab(), tutup() (+1 more)

### Community 72 - "buatDunia"
Cohesion: 0.47
Nodes (6): buatDunia(), laguStage(), pasKetukan(), susunJadwal(), urutkan(), satuKalimat()

### Community 73 - "kendali.ts"
Cohesion: 0.33
Nodes (5): Aksi, baru, ditekan, pasangKendali(), TOMBOL

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Tampilan` connect `Tampilan` to `src/main.ts`, `SPEC game utama (Bumi)`, `instan.ts`, `PabrikBahan`, `7. Tugas untuk Claude Code`, `.constructor`, `aturan/simpanan.ts`, `Pemandangan`, `Tampilan`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `mulai()` (e.g. with `adegan()` and `putar()`) actually correct?**
  _`mulai()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `simulasi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09846153846153846 - nodes in this community are weakly interconnected._
- **Why does `Dunia` connect `Tampilan` to `simulasi.ts`, `bahaya.ts`, `data/tipe.ts`, `src/main.ts`, `dunia3d.ts`, `Tampilan`, `instan.ts`, `aturan/bot.ts`, `bantu.ts`, `tampilan/hud.ts`, `bahaya3d.ts`, `aturan/simpanan.ts`, `Putaran`, `Lintas Planet`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Tampilan` (e.g. with `T3: Latar per level dan rasa pukulan` and `Berkas`) actually correct?**
  _`Tampilan` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `src/main.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12912912912912913 - nodes in this community are weakly interconnected._
- **Why does `three` connect `dunia3d.ts` to `package.json`, `instan.ts`, `mars/main.ts`, `medan.ts`, `merkurius/planet.ts`, `venus/planet.ts`, `bahaya3d.ts`, `model.ts`, `partikel.ts`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._