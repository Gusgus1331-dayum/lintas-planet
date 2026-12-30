# Graph Report - sleepy-driscoll-2b761a  (2026-12-31)

## Corpus Check
- 159 files · ~233,560 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 3)

## Summary
- 2058 nodes · 6032 edges · 89 communities (86 shown, 3 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 200 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e9b13425`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- progres.ts
- saturnus/main.ts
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
- Tampilan
- tampilan/layar.ts
- medan.ts
- peta.ts
- merkurius/planet.ts
- suara.ts
- tampilan/hud.ts
- neptunus/main.ts
- musik.ts
- Tampilan
- model.ts
- Pemandangan
- jupiter/planet.ts
- jepit
- partikel.ts
- ucap
- simulasi.test.ts
- laga.ts
- uranus/main.ts
- data/tipe.ts
- hangar
- mars/planet.ts
- uranus/planet.ts
- Putaran
- 7. Tugas untuk Claude Code
- Laporan Bumi Padam, versi 2.7.0
- Laporan Merkurius, versi 2.4.0
- lipatan.ts
- simulasi.ts
- jalan.ts
- prototipe.test.ts
- SPEC prototipe planet
- Laporan Saturnus, versi 2.8.0
- inti/hud.ts
- mulai
- Project goals
- venus/planet.ts
- daftar.ts
- Laporan malam 2026-12-30, versi 2.0.0
- neptunus/planet.ts
- akhir.ts
- aturan/simpanan.ts
- inti/tipe.ts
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
- uranus.test.ts
- foto.ts
- kotak
- bumi-padam.test.ts
- data/planet.ts
- gema.ts
- bumi-padam/planet.ts
- Laporan Uranus, versi 2.9.0
- scripts
- aturan/bot.ts
- kembali.ts
- simulasi.test.ts
- Boneka
- ragu.ts
- Laporan Neptunus dan tiga akhir, versi 2.10.0
- Laporan Venus, versi 2.5.0
- terlepas
- kapal.ts
- Ringkasan prototipe semua planet

## God Nodes (most connected - your core abstractions)
1. `ucap()` - 79 edges
2. `Laga` - 59 edges
3. `mulai()` - 49 edges
4. `langkahLaga()` - 43 edges
5. `catat()` - 42 edges
6. `serang()` - 40 edges
7. `Masukan` - 39 edges
8. `hangar()` - 39 edges
9. `Tampilan` - 36 edges
10. `jepit()` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Bumi dan kerangka yang berubah` --references--> `catatTitipan()`  [INFERRED]
  docs/laporan/uranus.md → prototipe/inti/simpanan.ts
- `Serah terima` --references--> `sonar()`  [INFERRED]
  docs/laporan/venus.md → prototipe/venus/sonar.ts
- `Kapal, senjata, dan bekal` --references--> `rupaKapal()`  [INFERRED]
  docs/SPEC.md → src/aturan/kapal.ts
- `Simpanan` --references--> `Simpanan`  [INFERRED]
  docs/SPEC.md → src/aturan/progres.ts
- `T3: Latar per level dan rasa pukulan` --references--> `Tampilan`  [INFERRED]
  docs/arsip/IDE-lama.md → src/tampilan/dunia3d.ts

## Import Cycles
- None detected.

## Communities (89 total, 3 thin omitted)

### Community 0 - "progres.ts"
Cohesion: 0.22
Nodes (20): ambilBekal(), antarSurat(), beliModul(), bisaBeliModul(), hancur(), jalan(), korbankanProgres(), mulaiLevel() (+12 more)

### Community 1 - "saturnus/main.ts"
Cohesion: 0.05
Nodes (90): gerakFobos(), gerakLaron(), gerakElang(), alur(), alurLadang(), alurTitan(), ARUS, arus() (+82 more)

### Community 2 - "dunia3d.ts"
Cohesion: 0.06
Nodes (49): T2: Kroco dan rintangan pertama, Kecepatan, three, bersama, geserJalan(), KABUT_PARS, lengkungkan(), mulus() (+41 more)

### Community 3 - "src/main.ts"
Cohesion: 0.15
Nodes (34): temukanSurat(), LAGU_TEMPAT, cariLevel(), BUNYI, dengar(), KABAR, kanvas, keHangar() (+26 more)

### Community 4 - "SPEC game utama (Bumi)"
Cohesion: 0.14
Nodes (14): Alur layar, Berkas, Boss, Grafik, Irama, Kalimat serangan, Kapal, senjata, dan bekal, Keamanan (+6 more)

### Community 5 - "package.json"
Cohesion: 0.11
Nodes (24): dependencies, @fontsource/alegreya-sans@^6.0.1, @fontsource/grenze-gotisch@^6.0.1, @fontsource/im-fell-english@^6.0.0, three@^0.188.0, description, devDependencies, playwright-core@^1.66.1 (+16 more)

### Community 6 - "prototipe-layar.ts"
Cohesion: 0.19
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

### Community 16 - "Tampilan"
Cohesion: 0.08
Nodes (10): Awan, Bos3D, jepit(), mulus(), Tampilan, Langit, Pasca, Setelan (+2 more)

### Community 17 - "tampilan/layar.ts"
Cohesion: 0.11
Nodes (34): ikon(), aksi, AksiHangar, bawaan(), buka(), cerita(), daftarSenjata, galat() (+26 more)

### Community 18 - "medan.ts"
Cohesion: 0.07
Nodes (30): OpsiBahan, BAHAN_HIAS, campur(), CAT, DAUN, DefHias, DefMedan, derau() (+22 more)

### Community 19 - "peta.ts"
Cohesion: 0.57
Nodes (7): acak(), bukit(), derau(), fbm(), kertasPeta(), tinggi(), ufuk()

### Community 20 - "merkurius/planet.ts"
Cohesion: 0.10
Nodes (39): bahan(), bangkai, pasang(), sayap, sirip, suluh(), tambah(), bayangan() (+31 more)

### Community 21 - "suara.ts"
Cohesion: 0.11
Nodes (28): selaras(), selaras(), RasaLagu, rongga(), TUNDA_TEKAN, saatBerubah(), akor(), alat() (+20 more)

### Community 22 - "tampilan/hud.ts"
Cohesion: 0.09
Nodes (27): IRAMA_PENUH, LAPIS, balon, bos, busur(), denyut, irama, isi() (+19 more)

### Community 23 - "neptunus/main.ts"
Cohesion: 0.13
Nodes (26): BANTUAN, KURSI, elang(), inti, kapten, pasang(), tambah(), tembus() (+18 more)

### Community 24 - "musik.ts"
Cohesion: 0.09
Nodes (28): IdAlat, AKOR, Akor, BIASA, bunyiKendang, campur(), Cara, contoh() (+20 more)

### Community 25 - "Tampilan"
Cohesion: 0.13
Nodes (9): Bahaya, Bos, Dunia, Kejadian, Bahaya3D, Rasa, Partikel, mulus() (+1 more)

### Community 26 - "model.ts"
Cohesion: 0.07
Nodes (66): bahanNyala(), BahanPbr, Benda, BENTUK, dinding(), Ini, NOL, rangka() (+58 more)

### Community 27 - "Pemandangan"
Cohesion: 0.16
Nodes (9): IdTempat, PabrikBahan, ombak(), samar(), Pemandangan, rebah(), JenisTekstur, Tekstur (+1 more)

### Community 28 - "jupiter/planet.ts"
Cohesion: 0.07
Nodes (72): bossHidup(), serang(), berat(), beratMaks(), bisaMeluncur(), GRAVITASI, gravitasi(), incar() (+64 more)

### Community 29 - "jepit"
Cohesion: 0.40
Nodes (14): aturIrama(), catat(), gerakBos(), gerakKapal(), gerakPeluru(), gerakPungutan(), hadiahTepat(), hancurkan() (+6 more)

### Community 30 - "partikel.ts"
Cohesion: 0.15
Nodes (8): bahanSendiri(), bahanEnergi(), Butir, Garis, Hembus, PETAK4(), Semburan, warna

### Community 31 - "ucap"
Cohesion: 0.13
Nodes (31): ucap(), tembakSelo(), acara(), akanPutar(), bawah(), BEKU, benangTarik(), DefModul (+23 more)

### Community 32 - "simulasi.test.ts"
Cohesion: 0.16
Nodes (18): adalahBahaya(), ambilFrasa(), BATAS_PASANG, buatBahaya(), daftar(), dalamBidang(), jalurTinju(), lamaFrasa() (+10 more)

### Community 33 - "laga.ts"
Cohesion: 0.10
Nodes (49): LAMPU, buatBot(), PROFIL, Profil, TANPA, bendaUtuh(), catat(), gantiFase() (+41 more)

### Community 34 - "uranus/main.ts"
Cohesion: 0.13
Nodes (27): dalamLipatan(), BENTUK, bentuk(), daun, daunPintu(), jahitan, kapal(), kelopak (+19 more)

### Community 35 - "data/tipe.ts"
Cohesion: 0.18
Nodes (12): PANEN, PURNAMA, SIPIR, SEBAB, DefBos, DefPlanet, FaseBos, IdSebab (+4 more)

### Community 36 - "hangar"
Cohesion: 0.15
Nodes (22): beliToko(), berubah(), bisaBeliSenjata(), bisaBeliToko(), bisaBerubah(), bisaUpgrade(), hargaToko(), pilihSenjata() (+14 more)

### Community 37 - "mars/planet.ts"
Cohesion: 0.14
Nodes (20): habiskan(), AMARAH, amarah(), meterAmarah(), pasir(), rasaAmarah(), Tingkat, tingkat() (+12 more)

### Community 38 - "uranus/planet.ts"
Cohesion: 0.17
Nodes (18): adaLingkar(), batasDiam(), beku(), hindarTertahan(), jendela(), masihDiam(), meterModul(), terbangBeku() (+10 more)

### Community 39 - "Putaran"
Cohesion: 0.13
Nodes (13): IdLagu, Alat, ALAT, bacaAkor(), bacaNada(), kelas(), nadaBas(), naikTangga() (+5 more)

### Community 40 - "7. Tugas untuk Claude Code"
Cohesion: 0.09
Nodes (22): 2. Surat Telat, 3. Kroco dan rintangan, 4. Peta taktis, 5. Grafik, 6. Planet lain, ringkas, 7. Tugas untuk Claude Code, 8. Keputusan, Arti warna, sama di seluruh game (+14 more)

### Community 41 - "Laporan Bumi Padam, versi 2.7.0"
Cohesion: 0.18
Nodes (10): Angka, Belum dites, Bukti lampunya tidak bisa diabaikan, Bumi dan kerangka yang berubah, Keputusan yang diambil sendiri, Laporan Bumi Padam, versi 2.7.0, Mekanik khas: lampu (Q), Perlu dinilai pemilik (+2 more)

### Community 42 - "Laporan Merkurius, versi 2.4.0"
Cohesion: 0.22
Nodes (9): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Merkurius, versi 2.4.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan (+1 more)

### Community 43 - "lipatan.ts"
Cohesion: 0.18
Nodes (16): acara(), akanPindah(), di(), DIAM, gerakPintu(), gerakSelo(), KELUAR, LIPAT (+8 more)

### Community 44 - "simulasi.ts"
Cohesion: 0.10
Nodes (22): Antrean, gerakNyamuk(), halus(), Jadwal, JARAK_DIAM, JARAK_MUNCUL, JENDELA_PAS, JENIS (+14 more)

### Community 45 - "jalan.ts"
Cohesion: 0.12
Nodes (22): BUNYI, BUNYI_BENTUK, jelaskanSebab(), JenisKejadian, Bentuk, bacaSimpanan(), bukaPlanet(), catatJejak() (+14 more)

### Community 46 - "prototipe.test.ts"
Cohesion: 0.09
Nodes (30): buatLaga(), langkahLaga(), daftarBabak(), babak(), kosong(), maju(), kosong(), maju() (+22 more)

### Community 47 - "SPEC prototipe planet"
Cohesion: 0.25
Nodes (8): Bumi Padam, Jupiter, Mars, Merkurius, Neptunus, Saturnus, SPEC prototipe planet, Uranus

### Community 48 - "Laporan Saturnus, versi 2.8.0"
Cohesion: 0.22
Nodes (9): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Saturnus, versi 2.8.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan (+1 more)

### Community 49 - "inti/hud.ts"
Cohesion: 0.07
Nodes (32): T9: Dialog Bumi versi baru, balon, bos, celah, denyut, irama, isi(), jalur (+24 more)

### Community 50 - "mulai"
Cohesion: 0.16
Nodes (30): beriKabar(), seru(), tampilkanHud(), ucapkan(), mulai(), adegan(), keAwal(), main() (+22 more)

### Community 51 - "Project goals"
Cohesion: 0.29
Nodes (6): Changelog, G1 — Upgrade terasa mengubah nasib melawan boss, G2 — Lancar di laptop, G3 — Cepat dibuka, Project Goals, Project goals

### Community 52 - "venus/planet.ts"
Cohesion: 0.07
Nodes (70): Venus, ALAMAT, alamatTahu(), antar(), LAJUR, Rumah, rumah(), rumahKini() (+62 more)

### Community 53 - "daftar.ts"
Cohesion: 0.15
Nodes (9): ARENA, boss, pembuka, DAFTAR, s, MARS, NEPTUNUS, SATURNUS (+1 more)

### Community 54 - "Laporan malam 2026-12-30, versi 2.0.0"
Cohesion: 0.33
Nodes (5): Angka, Belum dites, Cek lama yang diubah, Keputusan yang diambil sendiri, Laporan malam 2026-12-30, versi 2.0.0

### Community 55 - "neptunus/planet.ts"
Cohesion: 0.10
Nodes (24): sikap(), bantu(), jejak(), kalaPutus(), putus(), putusBaris(), saringFase(), suaraKala() (+16 more)

### Community 56 - "akhir.ts"
Cohesion: 0.19
Nodes (13): Serah terima, Adegan, ADEGAN_AKHIR, Akhir, ANGKA, catatan(), cocok(), ISI (+5 more)

### Community 57 - "aturan/simpanan.ts"
Cohesion: 0.13
Nodes (30): Bangkai, beliAsing(), bisaBeliAsing(), daftarStat, jumlahSlot(), modulLapak(), pasangModul(), Perjalanan (+22 more)

### Community 58 - "inti/tipe.ts"
Cohesion: 0.21
Nodes (11): Laga, LawanKini, Panggung, Serangan, Babak, Kata, Lawan, Opsi (+3 more)

### Community 59 - "Catatan perubahan"
Cohesion: 0.12
Nodes (17): 0.1.0 (2026-12-30), 0.1.1 (2026-12-30), 0.1.2 (2026-12-30), 0.1.3 (2026-12-30), 2.0.0 (2026-12-30): Update Besar Bumi, 2.10.0 (2026-12-31): Prototipe Neptunus dan tiga akhir, 2.1.0 (2026-12-30): Bumi Berirama, 2.1.1 (2026-12-30): Rencana planet (+9 more)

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
Nodes (12): arg, bot, [id, ...minta], keluar, p, polos, [w, h], ambilGiliran() (+4 more)

### Community 67 - "Laporan Jupiter, versi 2.6.0"
Cohesion: 0.18
Nodes (11): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Jupiter, versi 2.6.0, Mekanik khas, Perlu dinilai pemilik, Perubahan di `prototipe/inti` (+3 more)

### Community 68 - "data/lagu.ts"
Cohesion: 0.11
Nodes (18): PULANG, DefTokoh, asli, daftarkan(), semua, SIANG, UJUNG, KOTAK (+10 more)

### Community 69 - "uranus.test.ts"
Cohesion: 0.18
Nodes (14): ACARA, ID_MODUL, IdModul, SOBEK, URANUS, babak(), bekukan(), jebakan() (+6 more)

### Community 70 - "foto.ts"
Cohesion: 0.20
Nodes (8): arg, keluar, kunci, paket, polos, setelah, ubah, [w, h]

### Community 71 - "kotak"
Cohesion: 0.27
Nodes (15): kotak(), pipit(), polos(), deimos(), fobos(), kompor(), lambung, pasang() (+7 more)

### Community 72 - "bumi-padam.test.ts"
Cohesion: 0.10
Nodes (22): TIDUR, BUMI_PADAM, BELOKAN, belokan(), DORONG, jadwalBelok, KANAN, KIRI (+14 more)

### Community 73 - "data/planet.ts"
Cohesion: 0.33
Nodes (5): BUMI, PLANET, RUTE, DefLevel, RAKITAN

### Community 74 - "gema.ts"
Cohesion: 0.13
Nodes (19): pukulLawan(), OpsiSerangan, Kalimat, ATAS, BAWAH, Contoh, contoh(), HAFAL (+11 more)

### Community 75 - "bumi-padam/planet.ts"
Cohesion: 0.09
Nodes (54): abaGelap(), dipancing(), hinggap(), jarakPandang(), kawananIngat(), kawananTidur(), kejar(), kotaNyala() (+46 more)

### Community 76 - "Laporan Uranus, versi 2.9.0"
Cohesion: 0.20
Nodes (9): Angka, Belum dites, Bumi dan kerangka yang berubah, Keputusan yang diambil sendiri, Laporan Uranus, versi 2.9.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan (+1 more)

### Community 77 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, cek, dev, layar, peta, preview, seimbang (+2 more)

### Community 78 - "aturan/bot.ts"
Cohesion: 0.23
Nodes (15): buatAcak(), kenaBahaya(), ARAH, buatBot(), adalahRintangan(), bisaDitembak(), diam(), gerakMusuh() (+7 more)

### Community 79 - "kembali.ts"
Cohesion: 0.14
Nodes (19): Fase, IdJejak, berputar(), Celah, dalam(), elang(), GERBANG, gerbangKini() (+11 more)

### Community 80 - "simulasi.test.ts"
Cohesion: 0.14
Nodes (20): Sifat, SIFAT, PROFIL, simpananBaru(), buatDunia(), DIAM, jadwalkan(), laguStage() (+12 more)

### Community 82 - "ragu.ts"
Cohesion: 0.26
Nodes (12): khas(), BISIK, letakDulu(), meterRagu(), pindah(), ragu(), rekam(), samarkan() (+4 more)

### Community 83 - "Laporan Neptunus dan tiga akhir, versi 2.10.0"
Cohesion: 0.20
Nodes (9): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Neptunus dan tiga akhir, versi 2.10.0, Perlu dinilai pemilik, Tiga akhir, Yang bisa dimainkan (+1 more)

### Community 84 - "Laporan Venus, versi 2.5.0"
Cohesion: 0.22
Nodes (9): Angka, Belum dites, Bumi yang berubah, Keputusan yang diambil sendiri, Laporan Venus, versi 2.5.0, Perlu dinilai pemilik, Serah terima, Yang bisa dimainkan (+1 more)

### Community 85 - "terlepas"
Cohesion: 0.31
Nodes (9): jadikan(), nomorBarang(), pasangBarang(), robek(), sobek(), tameng(), terlepas(), titip() (+1 more)

### Community 86 - "kapal.ts"
Cohesion: 0.33
Nodes (8): BahanKapal, jumlahLaras(), Kapal, rakitKapal(), Rupa, rupaKapal(), Peluru, IdSenjata

### Community 87 - "Ringkasan prototipe semua planet"
Cohesion: 0.33
Nodes (6): 10 hal yang paling perlu kamu nilai, Cara kerjanya, Kesulitan, Ringkasan prototipe semua planet, Semua planet, Yang belum

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `dunia3d.ts` to `laga.ts`, `saturnus/main.ts`, `uranus/main.ts`, `package.json`, `kotak`, `bumi-padam/planet.ts`, `medan.ts`, `merkurius/planet.ts`, `venus/planet.ts`, `neptunus/main.ts`, `model.ts`, `jupiter/planet.ts`, `partikel.ts`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `mulai()` (e.g. with `adegan()` and `putar()`) actually correct?**
  _`mulai()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `saturnus/main.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05393939393939394 - nodes in this community are weakly interconnected._
- **Why does `dalamSerangan()` connect `laga.ts` to `saturnus/main.ts`, `uranus.test.ts`, `uranus/planet.ts`, `prototipe.test.ts`, `SPEC prototipe planet`, `venus/planet.ts`, `neptunus/main.ts`, `jupiter/planet.ts`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `dunia3d.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05683563748079877 - nodes in this community are weakly interconnected._
- **Why does `DT` connect `laga.ts` to `saturnus/main.ts`, `dunia3d.ts`, `src/main.ts`, `mars/planet.ts`, `uranus/planet.ts`, `bumi-padam.test.ts`, `gema.ts`, `bumi-padam/planet.ts`, `simulasi.ts`, `jalan.ts`, `aturan/bot.ts`, `prototipe.test.ts`, `merkurius/planet.ts`, `venus/planet.ts`, `neptunus/planet.ts`, `jupiter/planet.ts`, `ucap`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `src/main.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14603174603174604 - nodes in this community are weakly interconnected._