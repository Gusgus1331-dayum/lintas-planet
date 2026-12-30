# Graph Report - scratch-2026-12-30-32efa2  (2026-12-30)

## Corpus Check
- 36 files · ~18,289 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 2, .css 1)

## Summary
- 341 nodes · 746 edges · 14 communities (13 shown, 1 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- tampilan/layar.ts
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
- progres.ts
- PETA-FITUR.md
- Laporan malam 2026-12-30

## God Nodes (most connected - your core abstractions)
1. `hangar()` - 19 edges
2. `Tampilan` - 15 edges
3. `compilerOptions` - 14 edges
4. `ubah()` - 13 edges
5. `Dunia` - 12 edges
6. `langkah()` - 12 edges
7. `Simpanan` - 12 edges
8. `cariLevel()` - 12 edges
9. `buatAcak()` - 11 edges
10. `Kumpulan` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Simpanan` --references--> `Simpanan`  [INFERRED]
  docs/SPEC.md → src/aturan/progres.ts
- `Batas antar bagian` --references--> `Dunia`  [INFERRED]
  CLAUDE.md → src/aturan/simulasi.ts
- `Batas antar bagian` --references--> `Simpanan`  [INFERRED]
  CLAUDE.md → src/aturan/progres.ts
- `Yang gampang salah` --references--> `Kumpulan`  [INFERRED]
  CLAUDE.md → src/tampilan/instan.ts
- `Kecepatan` --references--> `Kumpulan`  [INFERRED]
  docs/SPEC.md → src/tampilan/instan.ts

## Import Cycles
- None detected.

## Communities (14 total, 1 thin omitted)

### Community 0 - "tampilan/layar.ts"
Cohesion: 0.09
Nodes (41): Yang gampang salah, daftarStat, Perjalanan, Simpanan, simpananBaru(), angka(), bacaSimpanan(), KUNCI (+33 more)

### Community 1 - "simulasi.ts"
Cohesion: 0.11
Nodes (33): rakitKapal(), buatDunia(), catat(), DIAM, gerakBos(), gerakKapal(), gerakMusuh(), gerakPeluru() (+25 more)

### Community 2 - "dunia3d.ts"
Cohesion: 0.07
Nodes (33): Kecepatan, three, buatAcak(), ARAH, buatBot(), PROFIL, Kapal, BATAS (+25 more)

### Community 3 - "main.ts"
Cohesion: 0.12
Nodes (33): Masukan, Aksi, bacaMasukan(), baru, ditekan, lepasSemua(), pasangKendali(), TOMBOL (+25 more)

### Community 4 - "SPEC 0.1.0"
Cohesion: 0.06
Nodes (28): 0.1.0 (2026-12-30), Catatan perubahan, Batas antar bagian, Lintas Planet, Mulai sesi, Perintah, Setiap ada perubahan, Bumi (+20 more)

### Community 5 - "package.json"
Cohesion: 0.08
Nodes (28): dependencies, three@^0.188.0, description, devDependencies, playwright-core@^1.66.1, @types/node@^26.6.12, @types/three@^0.188.0, typescript@^7.1.2 (+20 more)

### Community 6 - "uji/layar.ts"
Cohesion: 0.17
Nodes (14): baca(), foto(), galat, halaman(), jalurKeyboard(), kecepatan(), klik(), KUAT (+6 more)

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

### Community 11 - "progres.ts"
Cohesion: 0.18
Nodes (31): Bangkai, beliModul(), beliToko(), berubah(), bisaBeliModul(), bisaBeliToko(), bisaBerubah(), bisaUpgrade() (+23 more)

### Community 13 - "Laporan malam 2026-12-30"
Cohesion: 0.29
Nodes (6): Angka, Belum dites, Butuh keputusan, Cek lama yang diubah, Coba sendiri dulu, Laporan malam 2026-12-30

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `dunia3d.ts` to `package.json`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Should `tampilan/layar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09131205673758866 - nodes in this community are weakly interconnected._
- **Why does `Lintas Planet` connect `SPEC 0.1.0` to `tampilan/layar.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `simulasi.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11201079622132254 - nodes in this community are weakly interconnected._
- **Why does `Simpanan` connect `tampilan/layar.ts` to `main.ts`, `simulasi.ts`, `progres.ts`, `SPEC 0.1.0`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `dunia3d.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07390648567119155 - nodes in this community are weakly interconnected._
- **Should `main.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12091038406827881 - nodes in this community are weakly interconnected._