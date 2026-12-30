// Angka dasar yang dipakai semua aturan.
export const DT = 1 / 60;
export const BATAS = { x: 16, y: 9 };
export const LAJU_MAJU = 40;
export const R_KAPAL = 0.9;
/** Ketukan pertama lagu jatuh sekian detik setelah stage mulai, supaya bunyinya sempat disiapkan. */
export const MULAI_LAGU = 0.25;
export const jepit = (v: number, m: number) => Math.max(-m, Math.min(m, v));
