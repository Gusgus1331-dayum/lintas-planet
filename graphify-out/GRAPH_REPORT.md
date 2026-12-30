# Graph Report - sleepy-driscoll-2b761a  (2026-12-31)

## Corpus Check
- 133 files · ~187,215 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .css 2)

## Summary
- 1657 nodes · 4676 edges · 72 communities (70 shown, 2 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 160 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `99408e87`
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
- panggung.ts
- musik.ts
- Tampilan
- model.ts
- Pemandangan
- jupiter/planet.ts
- bumi-padam/main.ts
- partikel.ts
- Putaran
- catat
- langkahLaga
- bahaya.ts
- data/tipe.ts
- hangar
- rute.ts
- aturan/bot.ts
- mars/planet.ts
- 7. Tugas untuk Claude Code
- Laporan Bumi Padam, versi 2.7.0
- Laporan Merkurius, versi 2.4.0
- inti/tokoh.ts
- simulasi.test.ts
- inti/simpanan.ts
- laga.ts
- SPEC prototipe planet
- Boneka
- balon.ts
- mulai
- Project goals
- venus/planet.ts
- inti/tipe.ts
- Laporan malam 2026-12-30, versi 2.0.0
- inti/hud.ts
- inti/layar.ts
- aturan/simpanan.ts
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
- scripts
- foto.ts
- Laporan Venus, versi 2.5.0
- bumi-padam/planet.ts

## God Nodes (most connected - your core abstractions)
1. `mulai()` - 45 edges
2. `ucap()` - 44 edges
3. `Laga` - 41 edges
4. `hangar()` - 39 edges
5. `Tampilan` - 36 edges
6. `catat()` - 31 edges
7. `langkahLaga()` - 31 edges
8. `Dunia` - 31 edges
9. `Masukan` - 29 edges
10. `serang()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `Serah terima` --references--> `sonar()`  [INFERRED]
  docs/laporan/venus.md → prototipe/venus/sonar.ts
- `Kapal, senjata, dan bekal` --references--> `rupaKapal()`  [INFERRED]
  docs/SPEC.md → src/aturan/kapal.ts
- `Simpanan` --references--> `Simpanan`  [INFERRED]
  docs/SPEC.md → src/aturan/progres.ts
- `T3: Latar per level dan rasa pukulan` --references--> `Tampilan`  [INFERRED]
  docs/arsip/IDE-lama.md → src/tampilan/dunia3d.ts
- `Berkas` --references--> `Tampilan`  [INFERRED]
  docs/SPEC.md → src/tampilan/dunia3d.ts

## Import Cycles
- None detected.

## Communities (72 total, 2 thin omitted)

### Community 0 - "progres.ts"
Cohesion: 0.18
Nodes (24): T6: Kota Dermaga dan Dara, ambilBekal(), antarSurat(), beliModul(), bisaBeliModul(), hancur(), jalan(), korbankanProgres() (+16 more)

### Community 1 - "simulasi.ts"
Cohesion: 0.10
Nodes (21): Antrean, gerakNyamuk(), halus(), Jadwal, JARAK_DIAM, JARAK_MUNCUL, JENDELA_PAS, JENIS (+13 more)

### Community 2 - "dunia3d.ts"
Cohesion: 0.06
Nodes (49): T2: Kroco dan rintangan pertama, Kecepatan, three, BahanPbr, bersama, geserJalan(), KABUT_PARS, TANJAK (+41 more)

### Community 3 - "src/main.ts"
Cohesion: 0.12
Nodes (38): BahanKapal, jumlahLaras(), rakitKapal(), rupaKapal(), LAGU_TEMPAT, BUNYI, dengar(), KABAR (+30 more)

### Community 4 - "SPEC game utama (Bumi)"
Cohesion: 0.14
Nodes (14): Alur layar, Berkas, Boss, Grafik, Irama, Kalimat serangan, Kapal, senjata, dan bekal, Keamanan (+6 more)

### Community 5 - "package.json"
Cohesion: 0.11
Nodes (24): dependencies, @fontsource/alegreya-sans@^6.0.1, @fontsource/grenze-gotisch@^6.0.1, @fontsource/im-fell-english@^6.0.0, three@^0.188.0, description, devDependencies, playwright-core@^1.66.1 (+16 more)

### Community 6 - "prototipe-layar.ts"
Cohesion: 0.18
Nodes (30): KUNCI, SimpananPrototipe, jalurKeyboard(), kecepatan(), KUAT, mendarat(), paketGrafik(), pilihanGagal() (+22 more)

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
Nodes (9): Awan, Bos3D, jepit(), mulus(), Tampilan, Langit, Pasca, Setelan (+1 more)

### Community 17 - "tampilan/layar.ts"
Cohesion: 0.10
Nodes (39): SEBAB, IdSebab, ikon(), aksi, AksiHangar, bawaan(), buka(), cerita() (+31 more)

### Community 18 - "medan.ts"
Cohesion: 0.07
Nodes (30): OpsiBahan, BAHAN_HIAS, campur(), CAT, DAUN, DefHias, DefMedan, derau() (+22 more)

### Community 19 - "peta.ts"
Cohesion: 0.57
Nodes (7): acak(), bukit(), derau(), fbm(), kertasPeta(), tinggi(), ufuk()

### Community 20 - "merkurius/planet.ts"
Cohesion: 0.06
Nodes (56): Laga, kotak(), Panggung, pipit(), polos(), Rupa, deimos(), fobos() (+48 more)

### Community 21 - "suara.ts"
Cohesion: 0.12
Nodes (26): selaras(), RasaLagu, rongga(), TUNDA_TEKAN, akor(), alat(), angin(), BAHAYA (+18 more)

### Community 22 - "tampilan/hud.ts"
Cohesion: 0.09
Nodes (27): IRAMA_PENUH, LAPIS, balon, bos, busur(), denyut, irama, isi() (+19 more)

### Community 23 - "panggung.ts"
Cohesion: 0.36
Nodes (6): HIJAU, IsiTanda, MERAH, RUPA, Tiga, warna

### Community 24 - "musik.ts"
Cohesion: 0.10
Nodes (27): AKOR, Akor, BIASA, bunyiKendang, campur(), Cara, contoh(), contohAlat() (+19 more)

### Community 25 - "Tampilan"
Cohesion: 0.14
Nodes (8): Bahaya, Dunia, Kejadian, Bahaya3D, Rasa, Partikel, mulus(), Tanda

### Community 26 - "model.ts"
Cohesion: 0.08
Nodes (61): buatAcak(), bahanNyala(), Benda, BENTUK, dinding(), Ini, NOL, rangka() (+53 more)

### Community 27 - "Pemandangan"
Cohesion: 0.16
Nodes (9): IdTempat, PabrikBahan, ombak(), samar(), Pemandangan, rebah(), JenisTekstur, Tekstur (+1 more)

### Community 28 - "jupiter/planet.ts"
Cohesion: 0.07
Nodes (72): berat(), beratMaks(), bisaMeluncur(), gravitasi(), incar(), Jadwal, JADWAL, luput() (+64 more)

### Community 29 - "bumi-padam/main.ts"
Cohesion: 0.21
Nodes (16): terang(), badanPurnama(), bentukSayap(), hinggapan, ikutBelok(), kapalUpacara(), kulitSayap(), mata (+8 more)

### Community 30 - "partikel.ts"
Cohesion: 0.15
Nodes (8): bahanSendiri(), bahanEnergi(), Butir, Garis, Hembus, PETAK4(), Semburan, warna

### Community 31 - "Putaran"
Cohesion: 0.11
Nodes (17): IdAlat, IdLagu, Alat, ALAT, bacaAkor(), bacaNada(), kelas(), Mesin (+9 more)

### Community 32 - "catat"
Cohesion: 0.33
Nodes (17): adalahRintangan(), aturIrama(), catat(), gerakBos(), gerakKapal(), gerakMusuh(), gerakPeluru(), gerakPungutan() (+9 more)

### Community 33 - "langkahLaga"
Cohesion: 0.14
Nodes (25): BUMI_PADAM, DAFTAR, TANPA, Bekal, buatLaga(), HARGA, langkahLaga(), daftarBabak() (+17 more)

### Community 34 - "bahaya.ts"
Cohesion: 0.15
Nodes (19): adalahBahaya(), ambilFrasa(), BATAS_PASANG, buatBahaya(), daftar(), dalamBidang(), jalurTinju(), lamaFrasa() (+11 more)

### Community 35 - "data/tipe.ts"
Cohesion: 0.21
Nodes (11): Bos, PANEN, PURNAMA, SIPIR, BUMI, DefBos, DefPlanet, FaseBos (+3 more)

### Community 36 - "hangar"
Cohesion: 0.17
Nodes (20): beliToko(), berubah(), bisaBeliSenjata(), bisaBeliToko(), bisaBerubah(), bisaUpgrade(), hargaToko(), pilihSenjata() (+12 more)

### Community 37 - "rute.ts"
Cohesion: 0.14
Nodes (13): BELOKAN, belokan(), DORONG, jadwalBelok, KANAN, KIRI, LAMA, LAMPION (+5 more)

### Community 38 - "aturan/bot.ts"
Cohesion: 0.24
Nodes (12): kenaBahaya(), ARAH, buatBot(), bisaDitembak(), diam(), jadwalkan(), laserMenyala(), mengancam() (+4 more)

### Community 39 - "mars/planet.ts"
Cohesion: 0.11
Nodes (25): kerubuti(), bossHidup(), habiskan(), pecahkan(), pukulLawan(), GRAVITASI, AMARAH, amarah() (+17 more)

### Community 40 - "7. Tugas untuk Claude Code"
Cohesion: 0.10
Nodes (20): 2. Surat Telat, 3. Kroco dan rintangan, 4. Peta taktis, 5. Grafik, 6. Planet lain, ringkas, 7. Tugas untuk Claude Code, 8. Keputusan, Arti warna, sama di seluruh game (+12 more)

### Community 41 - "Laporan Bumi Padam, versi 2.7.0"
Cohesion: 0.18
Nodes (10): Angka, Belum dites, Bukti lampunya tidak bisa diabaikan, Bumi dan kerangka yang berubah, Keputusan yang diambil sendiri, Laporan Bumi Padam, versi 2.7.0, Mekanik khas: lampu (Q), Perlu dinilai pemilik (+2 more)

### Community 42 - "Laporan Merkurius, versi 2.4.0"
Cohesion: 0.20
Nodes (9): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Merkurius, versi 2.4.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan (+1 more)

### Community 43 - "inti/tokoh.ts"
Cohesion: 0.25
Nodes (7): T9: Dialog Bumi versi baru, Baris, Pembicara, BISIK_KALAH, CELETUKAN, TOKOH, UCAP_BOS

### Community 44 - "simulasi.test.ts"
Cohesion: 0.14
Nodes (19): Sifat, SIFAT, PROFIL, buatDunia(), DIAM, laguStage(), pasKetukan(), susunJadwal() (+11 more)

### Community 45 - "inti/simpanan.ts"
Cohesion: 0.27
Nodes (9): s, bacaSimpanan(), bukaPlanet(), daftar(), muat(), objek(), simpananBaru(), tulis() (+1 more)

### Community 46 - "laga.ts"
Cohesion: 0.12
Nodes (40): buatBot(), PROFIL, bendaUtuh(), catat(), gantiFase(), gerak(), hargaHindar(), jadwalkan() (+32 more)

### Community 47 - "SPEC prototipe planet"
Cohesion: 0.33
Nodes (5): Bumi Padam, Jupiter, Mars, Merkurius, SPEC prototipe planet

### Community 49 - "balon.ts"
Cohesion: 0.31
Nodes (7): layar, pasangBalon(), bukaBalon(), potong(), tenang, Ucapan, ucapkan()

### Community 50 - "mulai"
Cohesion: 0.14
Nodes (32): beriKabar(), perbaruiHud(), seru(), tampilkanHud(), ucapkan(), BUNYI, BUNYI_BENTUK, mulai() (+24 more)

### Community 51 - "Project goals"
Cohesion: 0.29
Nodes (6): Changelog, G1 — Upgrade terasa mengubah nasib melawan boss, G2 — Lancar di laptop, G3 — Cepat dibuka, Project Goals, Project goals

### Community 52 - "venus/planet.ts"
Cohesion: 0.06
Nodes (81): Venus, serang(), ucap(), buatSerangan(), Kata, pantulkan(), ALAMAT, alamatTahu() (+73 more)

### Community 53 - "inti/tipe.ts"
Cohesion: 0.17
Nodes (15): ARENA, boss, pembuka, Profil, LawanKini, DefSerangan, Serangan, Babak (+7 more)

### Community 54 - "Laporan malam 2026-12-30, versi 2.0.0"
Cohesion: 0.33
Nodes (5): Angka, Belum dites, Cek lama yang diubah, Keputusan yang diambil sendiri, Laporan malam 2026-12-30, versi 2.0.0

### Community 55 - "inti/hud.ts"
Cohesion: 0.12
Nodes (15): balon, bos, celah, denyut, irama, isi(), jalur, kabar (+7 more)

### Community 56 - "inti/layar.ts"
Cohesion: 0.32
Nodes (13): akhir(), aksi, awal(), buka(), cerita(), gagal(), galat(), jeda() (+5 more)

### Community 57 - "aturan/simpanan.ts"
Cohesion: 0.11
Nodes (38): Kapal, Rupa, Bangkai, beliAsing(), bisaBeliAsing(), daftarStat, jumlahSlot(), modulLapak() (+30 more)

### Community 59 - "Catatan perubahan"
Cohesion: 0.14
Nodes (14): 0.1.0 (2026-12-30), 0.1.1 (2026-12-30), 0.1.2 (2026-12-30), 0.1.3 (2026-12-30), 2.0.0 (2026-12-30): Update Besar Bumi, 2.1.0 (2026-12-30): Bumi Berirama, 2.1.1 (2026-12-30): Rencana planet, 2.2.0 (2026-12-31): Kerangka prototipe (+6 more)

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
Cohesion: 0.10
Nodes (13): adaFirefox, arg, bot, [id, ...minta], keluar, p, polos, [w, h] (+5 more)

### Community 67 - "Laporan Jupiter, versi 2.6.0"
Cohesion: 0.17
Nodes (11): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Jupiter, versi 2.6.0, Mekanik khas, Perlu dinilai pemilik, Perubahan di `prototipe/inti` (+3 more)

### Community 68 - "data/lagu.ts"
Cohesion: 0.14
Nodes (14): PULANG, asli, daftarkan(), semua, PAWAI, HUJAN, Bagian, DefLagu (+6 more)

### Community 69 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, cek, dev, layar, peta, preview, seimbang (+2 more)

### Community 70 - "foto.ts"
Cohesion: 0.20
Nodes (8): arg, keluar, kunci, paket, polos, setelah, ubah, [w, h]

### Community 71 - "Laporan Venus, versi 2.5.0"
Cohesion: 0.20
Nodes (9): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Venus, versi 2.5.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan (+1 more)

### Community 75 - "bumi-padam/planet.ts"
Cohesion: 0.10
Nodes (43): abaGelap(), dipancing(), hinggap(), jarakPandang(), kawananIngat(), kawananTidur(), kejar(), kotaNyala() (+35 more)

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `dunia3d.ts` to `package.json`, `medan.ts`, `merkurius/planet.ts`, `venus/planet.ts`, `panggung.ts`, `model.ts`, `jupiter/planet.ts`, `bumi-padam/main.ts`, `partikel.ts`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `mulai()` (e.g. with `adegan()` and `putar()`) actually correct?**
  _`mulai()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `simulasi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1038961038961039 - nodes in this community are weakly interconnected._
- **Why does `Catatan perubahan` connect `Catatan perubahan` to `README.md`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Tampilan` (e.g. with `T3: Latar per level dan rasa pukulan` and `Berkas`) actually correct?**
  _`Tampilan` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `dunia3d.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05632360471070148 - nodes in this community are weakly interconnected._
- **Why does `dalamSerangan()` connect `laga.ts` to `jupiter/planet.ts`, `venus/planet.ts`, `SPEC prototipe planet`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._