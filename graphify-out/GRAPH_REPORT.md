# Graph Report - scratch-2026-12-30-32efa2  (2026-12-30)

## Corpus Check
- 38 files · ~18,622 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .css 1)

## Summary
- 371 nodes · 795 edges · 14 communities (13 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5b6fb4be`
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

## God Nodes (most connected - your core abstractions)
1. `hangar()` - 20 edges
2. `Tampilan` - 15 edges
3. `compilerOptions` - 14 edges
4. `ubah()` - 13 edges
5. `masukStage()` - 13 edges
6. `Simpanan` - 12 edges
7. `Dunia` - 12 edges
8. `cariLevel()` - 12 edges
9. `mintaJeda()` - 12 edges
10. `langkah()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Simpanan` --references--> `Simpanan`  [INFERRED]
  docs/SPEC.md → src/aturan/progres.ts
- `Batas antar bagian` --references--> `Simpanan`  [INFERRED]
  CLAUDE.md → src/aturan/progres.ts
- `Batas antar bagian` --references--> `Dunia`  [INFERRED]
  CLAUDE.md → src/aturan/simulasi.ts
- `Yang gampang salah` --references--> `Kumpulan`  [INFERRED]
  CLAUDE.md → src/tampilan/instan.ts
- `Kecepatan` --references--> `Kumpulan`  [INFERRED]
  docs/SPEC.md → src/tampilan/instan.ts

## Import Cycles
- None detected.

## Communities (14 total, 1 thin omitted)

### Community 0 - "progres.ts"
Cohesion: 0.09
Nodes (64): Yang gampang salah, Bangkai, beliModul(), beliToko(), berubah(), bisaBeliModul(), bisaBeliToko(), bisaBerubah() (+56 more)

### Community 1 - "simulasi.ts"
Cohesion: 0.08
Nodes (46): ARAH, buatBot(), PROFIL, rakitKapal(), BATAS, Bos, buatDunia(), catat() (+38 more)

### Community 2 - "dunia3d.ts"
Cohesion: 0.08
Nodes (27): Kecepatan, three, buatAcak(), Kapal, Dunia, LAJU_MAJU, DefPlanet, jepit() (+19 more)

### Community 3 - "main.ts"
Cohesion: 0.10
Nodes (36): siapTamat(), KUNCI, Masukan, Aksi, bacaMasukan(), baru, ditekan, lepasSemua() (+28 more)

### Community 4 - "SPEC 0.1.0"
Cohesion: 0.06
Nodes (29): 0.1.0 (2026-12-30), 0.1.1 (2026-12-30), Catatan perubahan, Batas antar bagian, Lintas Planet, Mulai sesi, Perintah, Setiap ada perubahan (+21 more)

### Community 5 - "package.json"
Cohesion: 0.08
Nodes (28): dependencies, three@^0.188.0, description, devDependencies, playwright-core@^1.66.1, @types/node@^26.6.12, @types/three@^0.188.0, typescript@^7.1.2 (+20 more)

### Community 6 - "uji/layar.ts"
Cohesion: 0.17
Nodes (15): adaFirefox, baca(), foto(), galat, halaman(), jalurKeyboard(), kecepatan(), klik() (+7 more)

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
Nodes (4): Antrean, Menunggu keputusan pemilik proyek, T1 — Base game Bumi, Usulan berikutnya

### Community 11 - "terbit.yml"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, name, url, jobs, terbit, name (+18 more)

### Community 13 - "Laporan malam 2026-12-30"
Cohesion: 0.29
Nodes (6): Angka, Belum dites, Butuh keputusan, Cek lama yang diubah, Coba sendiri dulu, Laporan malam 2026-12-30

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `dunia3d.ts` to `package.json`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **Should `progres.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09054325955734406 - nodes in this community are weakly interconnected._
- **Why does `Lintas Planet` connect `SPEC 0.1.0` to `progres.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `simulasi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07744107744107744 - nodes in this community are weakly interconnected._
- **Why does `Simpanan` connect `progres.ts` to `simulasi.ts`, `main.ts`, `SPEC 0.1.0`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `dunia3d.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08484848484848485 - nodes in this community are weakly interconnected._
- **Should `main.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1024390243902439 - nodes in this community are weakly interconnected._