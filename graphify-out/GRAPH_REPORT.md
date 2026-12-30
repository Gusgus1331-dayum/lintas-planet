# Graph Report - lintas-planet  (2026-12-30)

## Corpus Check
- 55 files · ~65,197 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .css 1)

## Summary
- 679 nodes · 1545 edges · 20 communities (19 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 57 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0d4e5fcc`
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
- Tampilan
- tampilan/layar.ts
- medan.ts
- peta.ts

## God Nodes (most connected - your core abstractions)
1. `hangar()` - 31 edges
2. `Tampilan` - 30 edges
3. `Pemandangan` - 18 edges
4. `ubah()` - 16 edges
5. `cariLevel()` - 16 edges
6. `Pasca` - 16 edges
7. `Dunia` - 15 edges
8. `buatBos()` - 14 edges
9. `compilerOptions` - 14 edges
10. `three` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Simpanan` --references--> `Simpanan`  [INFERRED]
  docs/SPEC.md → src/aturan/progres.ts
- `T3: Latar per level dan rasa pukulan` --references--> `Tampilan`  [INFERRED]
  docs/IDE.md → src/tampilan/dunia3d.ts
- `Berkas` --references--> `Tampilan`  [INFERRED]
  docs/SPEC.md → src/tampilan/dunia3d.ts
- `Batas antar bagian` --references--> `Simpanan`  [INFERRED]
  CLAUDE.md → src/aturan/progres.ts
- `Batas antar bagian` --references--> `Dunia`  [INFERRED]
  CLAUDE.md → src/aturan/simulasi.ts

## Import Cycles
- None detected.

## Communities (20 total, 1 thin omitted)

### Community 0 - "progres.ts"
Cohesion: 0.10
Nodes (57): Yang gampang salah, T6: Kota Dermaga dan Dara, antarSurat(), Bangkai, beliAsing(), beliModul(), beliToko(), berubah() (+49 more)

### Community 1 - "simulasi.ts"
Cohesion: 0.06
Nodes (69): ARAH, buatBot(), PROFIL, Kapal, rakitKapal(), adalahRintangan(), BATAS, Bos (+61 more)

### Community 2 - "dunia3d.ts"
Cohesion: 0.05
Nodes (46): T2: Kroco dan rintangan pertama, Kecepatan, three, LAJU_MAJU, TEBAL_SAPU, BahanPbr, bahanSendiri(), bersama (+38 more)

### Community 3 - "main.ts"
Cohesion: 0.13
Nodes (36): Masukan, cariLevel(), Aksi, bacaMasukan(), baru, ditekan, lepasSemua(), pasangKendali() (+28 more)

### Community 4 - "SPEC 0.1.0"
Cohesion: 0.05
Nodes (36): 0.1.0 (2026-12-30), 0.1.1 (2026-12-30), 0.1.2 (2026-12-30), 0.1.3 (2026-12-30), 2.0.0 (2026-12-30): Update Besar Bumi, Catatan perubahan, Batas antar bagian, Lintas Planet (+28 more)

### Community 5 - "package.json"
Cohesion: 0.07
Nodes (34): dependencies, @fontsource/alegreya-sans@^6.0.1, @fontsource/grenze-gotisch@^6.0.1, @fontsource/im-fell-english@^6.0.0, three@^0.188.0, description, devDependencies, playwright-core@^1.66.1 (+26 more)

### Community 6 - "uji/layar.ts"
Cohesion: 0.17
Nodes (17): adaFirefox, baca(), foto(), galat, halaman(), jalurKeyboard(), kecepatan(), klik() (+9 more)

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
Cohesion: 0.29
Nodes (6): Angka, Belum dites, Butuh keputusan, Cek lama yang diubah, Coba sendiri dulu, Laporan malam 2026-12-30

### Community 14 - "1. Cerita"
Cohesion: 0.08
Nodes (24): 1. Cerita, 2. Surat Telat, 3. Kroco dan rintangan, 4. Peta taktis, 5. Grafik, 6. Planet lain, ringkas, 8. Keputusan, Arti warna, sama di seluruh game (+16 more)

### Community 15 - "potret.ts"
Cohesion: 0.10
Nodes (19): 7. Tugas untuk Claude Code, Setelah itu, T3: Latar per level dan rasa pukulan, T4: Suara dasar, T5: Peta taktis, T7: Surat Telat, T8: Mars, T9: Dialog Bumi versi baru (+11 more)

### Community 16 - "Tampilan"
Cohesion: 0.06
Nodes (19): Dunia, IdTempat, Awan, OpsiBahan, PabrikBahan, jepit(), mulus(), Tampilan (+11 more)

### Community 17 - "tampilan/layar.ts"
Cohesion: 0.06
Nodes (62): Baris, CELETUKAN, TOKOH, isi(), lama, [nyawa, tenaga, kilat, sel, jalur, palka, bos, kabar, radio, panah, tombol], perbaruiHud(), putarRadio() (+54 more)

### Community 18 - "medan.ts"
Cohesion: 0.07
Nodes (50): buatAcak(), BAHAN_HIAS, campur(), CAT, DAUN, DefHias, derau(), e (+42 more)

### Community 19 - "peta.ts"
Cohesion: 0.57
Nodes (7): acak(), bukit(), derau(), fbm(), kertasPeta(), tinggi(), ufuk()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Tampilan` connect `Tampilan` to `dunia3d.ts`, `main.ts`, `SPEC 0.1.0`, `potret.ts`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Tampilan` (e.g. with `T3: Latar per level dan rasa pukulan` and `Berkas`) actually correct?**
  _`Tampilan` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `progres.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09726775956284153 - nodes in this community are weakly interconnected._
- **Why does `7. Tugas untuk Claude Code` connect `potret.ts` to `progres.ts`, `dunia3d.ts`, `1. Cerita`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `simulasi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06022282445046673 - nodes in this community are weakly interconnected._
- **Why does `Ide pengembangan (berisi bocoran)` connect `1. Cerita` to `potret.ts`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `dunia3d.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05472636815920398 - nodes in this community are weakly interconnected._