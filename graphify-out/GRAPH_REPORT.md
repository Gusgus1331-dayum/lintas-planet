# Graph Report - lintas-planet  (2026-12-30)

## Corpus Check
- 40 files · ~22,096 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 414 nodes · 844 edges · 15 communities (14 shown, 1 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `70bb20cf`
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
- 7. Tugas untuk Claude Code

## God Nodes (most connected - your core abstractions)
1. `hangar()` - 21 edges
2. `Tampilan` - 15 edges
3. `compilerOptions` - 14 edges
4. `ubah()` - 13 edges
5. `masukStage()` - 13 edges
6. `Simpanan` - 12 edges
7. `Dunia` - 12 edges
8. `langkah()` - 12 edges
9. `cariLevel()` - 12 edges
10. `mintaJeda()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Simpanan` --references--> `Simpanan`  [INFERRED]
  docs/SPEC.md → src/aturan/progres.ts
- `T3: Latar per level dan rasa pukulan` --references--> `Tampilan`  [INFERRED]
  docs/IDE.md → src/tampilan/dunia3d.ts
- `Batas antar bagian` --references--> `Simpanan`  [INFERRED]
  CLAUDE.md → src/aturan/progres.ts
- `Yang gampang salah` --references--> `Simpanan`  [INFERRED]
  CLAUDE.md → src/aturan/progres.ts
- `Yang gampang salah` --references--> `simpananBaru()`  [INFERRED]
  CLAUDE.md → src/aturan/progres.ts

## Import Cycles
- None detected.

## Communities (15 total, 1 thin omitted)

### Community 0 - "progres.ts"
Cohesion: 0.09
Nodes (61): Bangkai, beliModul(), beliToko(), berubah(), bisaBeliModul(), bisaBeliToko(), bisaBerubah(), bisaUpgrade() (+53 more)

### Community 1 - "simulasi.ts"
Cohesion: 0.07
Nodes (50): ARAH, buatBot(), bahaya(), PROFIL, rakitKapal(), simpananBaru(), BATAS, Bos (+42 more)

### Community 2 - "dunia3d.ts"
Cohesion: 0.07
Nodes (30): T2: Kroco dan rintangan pertama, Kecepatan, buatAcak(), Kapal, Dunia, LAJU_MAJU, DefPlanet, jepit() (+22 more)

### Community 3 - "main.ts"
Cohesion: 0.11
Nodes (36): Masukan, Aksi, bacaMasukan(), baru, ditekan, lepasSemua(), pasangKendali(), TOMBOL (+28 more)

### Community 4 - "SPEC 0.1.0"
Cohesion: 0.05
Nodes (31): 0.1.0 (2026-12-30), 0.1.1 (2026-12-30), 0.1.2 (2026-12-30), Catatan perubahan, Batas antar bagian, Lintas Planet, Mulai sesi, Perintah (+23 more)

### Community 5 - "package.json"
Cohesion: 0.08
Nodes (29): dependencies, three@^0.188.0, description, devDependencies, playwright-core@^1.66.1, @types/node@^26.6.12, @types/three@^0.188.0, typescript@^7.1.2 (+21 more)

### Community 6 - "uji/layar.ts"
Cohesion: 0.14
Nodes (16): adaFirefox, baca(), foto(), galat, halaman(), jalurKeyboard(), kecepatan(), klik() (+8 more)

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

### Community 14 - "7. Tugas untuk Claude Code"
Cohesion: 0.07
Nodes (27): 1. Cerita: apa yang datang ke cahaya, 2. Surat Telat, 3. Kroco dan rintangan, 4. Peta taktis, 5. Grafik, 6. Planet lain, ringkas, 7. Tugas untuk Claude Code, 8. Yang perlu diputuskan pemilik proyek (+19 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `dunia3d.ts`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Should `progres.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09271822704658525 - nodes in this community are weakly interconnected._
- **Why does `7. Tugas untuk Claude Code` connect `7. Tugas untuk Claude Code` to `dunia3d.ts`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `simulasi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0670762928827445 - nodes in this community are weakly interconnected._
- **Should `dunia3d.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07482993197278912 - nodes in this community are weakly interconnected._
- **Should `main.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10569105691056911 - nodes in this community are weakly interconnected._
- **Should `SPEC 0.1.0` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._