// Jalan pulang: belokan dan letak lampion disalin dari level VII Bumi. Tes mencocokkannya dengan src/data/bumi.ts, jadi pemain yang hafal jalannya memang benar.

/** Arah tiap belokan, dari Pulang Lewat Awan, Malam Suar, sampai Tamu di Lampu. */
const KIRI = [-0.5, 0.1], KANAN = [0.5, -0.1], LURUS = [0, 0], NANJAK = [0.2, 0.8], NUKIK = [-0.3, -0.8], RAPAT = [0.9, 0];
export const BELOKAN: readonly (readonly number[])[] = [KANAN, LURUS, KIRI, KIRI, LURUS, KANAN, NANJAK, KIRI, LURUS, KANAN, NUKIK, KIRI, KIRI, RAPAT, LURUS, KANAN, RAPAT, KIRI];
/** Tempat enam lingkaran lampion di malam festival. Sekarang cuma di situ yang tidak kejatuhan bangunan. */
export const LAMPION = [[-8, 1], [7, 4], [-4, -5], [11, -2], [-11, 5], [0, 0]] as const;
/** Ketukan tiap belokan, dan dorongannya ke luar tikungan: sama kuat dengan di Bumi. */
export const TIAP = 12, LAMA = 11, DORONG = { x: 6, y: 3 } as const;

/** Tikungan yang sedang dilewati di ketukan ini. */
export function belokan(ketuk: number): readonly [number, number] {
  const i = Math.floor(ketuk / TIAP), q = ketuk - i * TIAP, f = BELOKAN[i]; if (!f || i < 0) return [0, 0];
  const n = Math.max(0, Math.min(1, q, LAMA - q)); return [f[0]! * n, f[1]! * n];
}
/** Jadwal tikungan dalam bentuk yang dibaca `lengkungkan` di src/tampilan/bahan.ts. */
export const jadwalBelok = BELOKAN.map((f, i) => ({ jenis: 'tikung', t: i * TIAP, lama: LAMA, f }));
