# Graph Report - sleepy-driscoll-2b761a  (2026-12-31)

## Corpus Check
- 141 files · ~199,936 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 3)

## Summary
- 1769 nodes · 5073 edges · 73 communities (71 shown, 2 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 174 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `eaa6929a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- progres.ts
- saturnus.test.ts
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
- panggung.ts
- musik.ts
- Tampilan
- model.ts
- Pemandangan
- jupiter/planet.ts
- arus.ts
- partikel.ts
- instan.ts
- saturnus/planet.ts
- venus.test.ts
- saturnus/main.ts
- bahaya3d.ts
- hangar
- gema.ts
- serang
- PabrikBahan
- 7. Tugas untuk Claude Code
- Laporan Bumi Padam, versi 2.7.0
- Laporan Merkurius, versi 2.4.0
- setelan.ts
- simulasi.ts
- inti/simpanan.ts
- prototipe.test.ts
- SPEC prototipe planet
- Laporan Saturnus, versi 2.8.0
- data/tipe.ts
- mulai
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
- Laporan Jupiter, versi 2.6.0
- data/lagu.ts
- kancil.ts
- foto.ts
- Laporan Venus, versi 2.5.0
- bumi-padam/planet.ts

## God Nodes (most connected - your core abstractions)
1. `ucap()` - 52 edges
2. `Laga` - 47 edges
3. `mulai()` - 46 edges
4. `hangar()` - 39 edges
5. `langkahLaga()` - 36 edges
6. `Tampilan` - 36 edges
7. `Masukan` - 34 edges
8. `catat()` - 33 edges
9. `serang()` - 33 edges
10. `Dunia` - 31 edges

## Surprising Connections (you probably didn't know these)
- `Serah terima` --references--> `sonar()`  [INFERRED]
  docs/laporan/venus.md → prototipe/venus/sonar.ts
- `Kapal, senjata, dan bekal` --references--> `rupaKapal()`  [INFERRED]
  docs/SPEC.md → src/aturan/kapal.ts
- `Simpanan` --references--> `Simpanan`  [INFERRED]
  docs/SPEC.md → src/aturan/progres.ts
- `T9: Dialog Bumi versi baru` --references--> `Pembicara`  [INFERRED]
  docs/arsip/IDE-lama.md → src/data/tipe.ts
- `T3: Latar per level dan rasa pukulan` --references--> `Tampilan`  [INFERRED]
  docs/arsip/IDE-lama.md → src/tampilan/dunia3d.ts

## Import Cycles
- None detected.

## Communities (73 total, 2 thin omitted)

### Community 0 - "progres.ts"
Cohesion: 0.17
Nodes (32): T6: Kota Dermaga dan Dara, ambilBekal(), antarSurat(), Bangkai, beliAsing(), beliModul(), berubah(), bisaBeliAsing() (+24 more)

### Community 1 - "saturnus.test.ts"
Cohesion: 0.13
Nodes (28): lepas(), Letak, akal(), nilai(), BALASAN, DIAM, genggaman(), jawab() (+20 more)

### Community 2 - "dunia3d.ts"
Cohesion: 0.09
Nodes (32): BahanPbr, bersama, KABUT_PARS, lengkungkan(), mulus(), TANJAK, TEKUK, LOGAM (+24 more)

### Community 3 - "src/main.ts"
Cohesion: 0.12
Nodes (36): rupaKapal(), KUNCI, SEBAB, IdSebab, BUNYI, dengar(), KABAR, kanvas (+28 more)

### Community 4 - "SPEC game utama (Bumi)"
Cohesion: 0.14
Nodes (14): Alur layar, Berkas, Boss, Grafik, Irama, Kalimat serangan, Kapal, senjata, dan bekal, Keamanan (+6 more)

### Community 5 - "package.json"
Cohesion: 0.07
Nodes (31): dependencies, @fontsource/alegreya-sans@^6.0.1, @fontsource/grenze-gotisch@^6.0.1, @fontsource/im-fell-english@^6.0.0, three@^0.188.0, description, devDependencies, playwright-core@^1.66.1 (+23 more)

### Community 6 - "prototipe-layar.ts"
Cohesion: 0.19
Nodes (30): daftarBabak(), playwright-core, jalurKeyboard(), kecepatan(), KUAT, mendarat(), paketGrafik(), pilihanGagal() (+22 more)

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
Cohesion: 0.08
Nodes (8): Kejadian, Awan, Bos3D, Tampilan, Langit, Pasca, Setelan, buatTekstur()

### Community 17 - "tampilan/layar.ts"
Cohesion: 0.13
Nodes (30): STAT, PLANET, RUTE, DefLevel, ikon(), aksi, bawaan(), buka() (+22 more)

### Community 18 - "medan.ts"
Cohesion: 0.07
Nodes (30): OpsiBahan, BAHAN_HIAS, campur(), CAT, DAUN, DefHias, DefMedan, derau() (+22 more)

### Community 19 - "peta.ts"
Cohesion: 0.57
Nodes (7): acak(), bukit(), derau(), fbm(), kertasPeta(), tinggi(), ufuk()

### Community 20 - "merkurius/planet.ts"
Cohesion: 0.06
Nodes (59): bendaUtuh(), habiskan(), jalankanPeluru(), lukai(), pecahkan(), GRAVITASI, AMARAH, amarah() (+51 more)

### Community 21 - "suara.ts"
Cohesion: 0.14
Nodes (22): rongga(), akor(), alat(), angin(), BAHAYA, bunyiTembak(), EFEK, gumam() (+14 more)

### Community 22 - "tampilan/hud.ts"
Cohesion: 0.09
Nodes (27): IRAMA_PENUH, LAPIS, balon, bos, busur(), denyut, irama, isi() (+19 more)

### Community 23 - "panggung.ts"
Cohesion: 0.18
Nodes (22): kotak(), pipit(), polos(), Rupa, Bentuk, jarakBenda(), pada(), Titik (+14 more)

### Community 24 - "musik.ts"
Cohesion: 0.06
Nodes (38): IdAlat, IdLagu, AKOR, Akor, bacaAkor(), bacaNada(), BIASA, bunyiKendang (+30 more)

### Community 25 - "Tampilan"
Cohesion: 0.19
Nodes (7): Bahaya, Dunia, JenisBahaya, OpsiPola, Bahaya3D, mulus(), Tanda

### Community 26 - "model.ts"
Cohesion: 0.11
Nodes (43): bahanNyala(), dinding(), rangka(), grupBaru(), mata(), panen(), purnama(), sipir() (+35 more)

### Community 27 - "Pemandangan"
Cohesion: 0.17
Nodes (10): IdTempat, bahanEnergi(), Pemandangan, rebah(), IdBenda, STAGE, Suasana, suasana() (+2 more)

### Community 28 - "jupiter/planet.ts"
Cohesion: 0.08
Nodes (70): bossHidup(), ucap(), berat(), beratMaks(), bisaMeluncur(), gravitasi(), incar(), Jadwal (+62 more)

### Community 29 - "arus.ts"
Cohesion: 0.17
Nodes (22): alur(), alurTitan(), ARUS, arus(), arusBalik(), BERBALIK, diJejak(), gerbangLewat() (+14 more)

### Community 30 - "partikel.ts"
Cohesion: 0.10
Nodes (10): bahanSendiri(), jepit(), mulus(), Butir, Garis, Hembus, Partikel, PETAK4() (+2 more)

### Community 31 - "instan.ts"
Cohesion: 0.12
Nodes (12): T2: Kroco dan rintangan pertama, Kecepatan, geserJalan(), bola, euler, hitung, Kumpulan, m4 (+4 more)

### Community 32 - "saturnus/planet.ts"
Cohesion: 0.15
Nodes (15): alurLadang(), JEJAK, jejakKalimat(), lembut(), LONGGAR, belajar, bulat(), dasar (+7 more)

### Community 33 - "venus.test.ts"
Cohesion: 0.13
Nodes (26): Venus, HARGA, ALAMAT, alamatTahu(), antar(), LAJUR, Rumah, rumah() (+18 more)

### Community 34 - "saturnus/main.ts"
Cohesion: 0.17
Nodes (16): PINTAS, LOMBA, asap, buatKancil(), jawaban, JUDUL, kotakJawab, lengkung (+8 more)

### Community 35 - "bahaya3d.ts"
Cohesion: 0.07
Nodes (33): BATAS_PASANG, zJalan(), Bos, PANEN, PURNAMA, SIPIR, BUMI, DefPlanet (+25 more)

### Community 36 - "hangar"
Cohesion: 0.16
Nodes (21): jumlahLaras(), rakitKapal(), beliToko(), bisaBeliSenjata(), bisaBeliToko(), bisaBerubah(), bisaUpgrade(), hargaToko() (+13 more)

### Community 37 - "gema.ts"
Cohesion: 0.31
Nodes (12): buatSerangan(), dulu(), GEMA, gema(), gerakGema(), jumlahGema(), lapisGema(), mandiri() (+4 more)

### Community 38 - "serang"
Cohesion: 0.33
Nodes (11): serang(), acakTempat(), gerakPenagih(), jumlahPenagih(), PENAGIH, penagih(), sasaranTagih(), sembunyi() (+3 more)

### Community 39 - "PabrikBahan"
Cohesion: 0.36
Nodes (5): PabrikBahan, ombak(), samar(), JenisTekstur, Tekstur

### Community 40 - "7. Tugas untuk Claude Code"
Cohesion: 0.09
Nodes (21): 2. Surat Telat, 3. Kroco dan rintangan, 4. Peta taktis, 5. Grafik, 6. Planet lain, ringkas, 7. Tugas untuk Claude Code, 8. Keputusan, Arti warna, sama di seluruh game (+13 more)

### Community 41 - "Laporan Bumi Padam, versi 2.7.0"
Cohesion: 0.18
Nodes (10): Angka, Belum dites, Bukti lampunya tidak bisa diabaikan, Bumi dan kerangka yang berubah, Keputusan yang diambil sendiri, Laporan Bumi Padam, versi 2.7.0, Mekanik khas: lampu (Q), Perlu dinilai pemilik (+2 more)

### Community 42 - "Laporan Merkurius, versi 2.4.0"
Cohesion: 0.20
Nodes (9): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Merkurius, versi 2.4.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan (+1 more)

### Community 43 - "setelan.ts"
Cohesion: 0.22
Nodes (10): Angka, aturPaket(), aturSetelan(), BAWAAN, DAFTAR, NAMA_PAKET, PAKET, pendengar (+2 more)

### Community 44 - "simulasi.ts"
Cohesion: 0.05
Nodes (93): buatAcak(), adalahBahaya(), ambilFrasa(), buatBahaya(), daftar(), dalamBidang(), jalurTinju(), kenaBahaya() (+85 more)

### Community 45 - "inti/simpanan.ts"
Cohesion: 0.29
Nodes (9): bacaSimpanan(), bukaPlanet(), daftar(), KUNCI, muat(), objek(), simpananBaru(), SimpananPrototipe (+1 more)

### Community 46 - "prototipe.test.ts"
Cohesion: 0.11
Nodes (28): Bekal, buatLaga(), gerak(), hargaHindar(), langkahLaga(), selisihKetukan(), TERKAM_HANGAT, babak() (+20 more)

### Community 47 - "SPEC prototipe planet"
Cohesion: 0.29
Nodes (6): Bumi Padam, Jupiter, Mars, Merkurius, Saturnus, SPEC prototipe planet

### Community 48 - "Laporan Saturnus, versi 2.8.0"
Cohesion: 0.20
Nodes (9): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Saturnus, versi 2.8.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan (+1 more)

### Community 49 - "data/tipe.ts"
Cohesion: 0.10
Nodes (25): Baris, FaseBos, JenisRintangan, Pembicara, Titik, BISIK_KALAH, CELETUKAN, TOKOH (+17 more)

### Community 50 - "mulai"
Cohesion: 0.14
Nodes (35): buatBot(), beriKabar(), seru(), tampilkanHud(), ucapkan(), BUNYI, BUNYI_BENTUK, mulai() (+27 more)

### Community 51 - "Project goals"
Cohesion: 0.29
Nodes (6): Changelog, G1 — Upgrade terasa mengubah nasib melawan boss, G2 — Lancar di laptop, G3 — Cepat dibuka, Project Goals, Project goals

### Community 52 - "venus/planet.ts"
Cohesion: 0.14
Nodes (24): IKUT, ke(), pasarKhas(), RIAK, ROMBONGAN, rombongan(), akal(), antarSurat (+16 more)

### Community 53 - "inti/tipe.ts"
Cohesion: 0.10
Nodes (29): ARENA, boss, pembuka, PROFIL, Profil, jadwalkan(), jalankanSerangan(), JenisKejadian (+21 more)

### Community 54 - "Laporan malam 2026-12-30, versi 2.0.0"
Cohesion: 0.33
Nodes (5): Angka, Belum dites, Cek lama yang diubah, Keputusan yang diambil sendiri, Laporan malam 2026-12-30, versi 2.0.0

### Community 55 - "inti/hud.ts"
Cohesion: 0.12
Nodes (17): balon, bos, celah, denyut, irama, isi(), jalur, kabar (+9 more)

### Community 56 - "inti/layar.ts"
Cohesion: 0.29
Nodes (14): akhir(), aksi, awal(), buka(), cerita(), gagal(), galat(), jeda() (+6 more)

### Community 57 - "aturan/simpanan.ts"
Cohesion: 0.14
Nodes (26): BahanKapal, Kapal, Rupa, daftarStat, Perjalanan, Simpanan, simpananBaru(), angka() (+18 more)

### Community 59 - "Catatan perubahan"
Cohesion: 0.13
Nodes (15): 0.1.0 (2026-12-30), 0.1.1 (2026-12-30), 0.1.2 (2026-12-30), 0.1.3 (2026-12-30), 2.0.0 (2026-12-30): Update Besar Bumi, 2.1.0 (2026-12-30): Bumi Berirama, 2.1.1 (2026-12-30): Rencana planet, 2.2.0 (2026-12-31): Kerangka prototipe (+7 more)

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
Nodes (7): Baca ini dulu, Batas antar bagian, Lintas Planet, Menambah planet prototipe, Perintah, Setiap ada perubahan, Yang gampang salah

### Community 64 - "Laporan Mars, versi 2.3.0"
Cohesion: 0.22
Nodes (8): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Mars, versi 2.3.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan

### Community 65 - "PRD: Lintas Planet"
Cohesion: 0.33
Nodes (5): Harus ada, PRD: Lintas Planet, Selesai kalau, Sengaja belum, Versi 2.0

### Community 66 - "foto-prototipe.ts"
Cohesion: 0.08
Nodes (22): BUMI_PADAM, DAFTAR, s, TANPA, MARS, MERKURIUS, adaFirefox, arg (+14 more)

### Community 67 - "Laporan Jupiter, versi 2.6.0"
Cohesion: 0.17
Nodes (11): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Jupiter, versi 2.6.0, Mekanik khas, Perlu dinilai pemilik, Perubahan di `prototipe/inti` (+3 more)

### Community 68 - "data/lagu.ts"
Cohesion: 0.14
Nodes (14): PULANG, asli, semua, SIANG, PADANG, HUJAN, Bagian, DefLagu (+6 more)

### Community 69 - "kancil.ts"
Cohesion: 0.38
Nodes (9): kalahkan(), lintasKancil(), menangkan(), meterArus(), balapan(), CURANG, diTikungan(), menempel() (+1 more)

### Community 70 - "foto.ts"
Cohesion: 0.12
Nodes (11): vite@^8.4.6, vite, arg, keluar, kunci, paket, polos, setelah (+3 more)

### Community 71 - "Laporan Venus, versi 2.5.0"
Cohesion: 0.20
Nodes (9): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Venus, versi 2.5.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan (+1 more)

### Community 75 - "bumi-padam/planet.ts"
Cohesion: 0.05
Nodes (87): abaGelap(), dipancing(), hinggap(), jarakPandang(), kawananIngat(), kawananTidur(), kejar(), kotaNyala() (+79 more)

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `panggung.ts` to `venus.test.ts`, `saturnus/main.ts`, `dunia3d.ts`, `bahaya3d.ts`, `package.json`, `bumi-padam/planet.ts`, `medan.ts`, `model.ts`, `jupiter/planet.ts`, `partikel.ts`, `instan.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `mulai()` (e.g. with `adegan()` and `putar()`) actually correct?**
  _`mulai()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `saturnus.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13306451612903225 - nodes in this community are weakly interconnected._
- **Why does `SPEC game utama (Bumi)` connect `SPEC game utama (Bumi)` to `README.md`, `instan.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `dunia3d.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08846153846153847 - nodes in this community are weakly interconnected._
- **Why does `Dunia` connect `Tampilan` to `dunia3d.ts`, `src/main.ts`, `bahaya3d.ts`, `simulasi.ts`, `.constructor`, `tampilan/hud.ts`, `musik.ts`, `aturan/simpanan.ts`, `instan.ts`, `partikel.ts`, `Lintas Planet`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `src/main.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11538461538461539 - nodes in this community are weakly interconnected._