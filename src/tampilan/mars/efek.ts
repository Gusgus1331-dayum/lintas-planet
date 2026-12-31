// Balasan visual untuk kejadian yang cuma ada di Mars: perisai, balas, amarah, dan pasir.
import type { Dunia, Kejadian } from '../../aturan/simulasi.ts';
import type { Semburan } from '../partikel.ts';

export interface AlatEfek { sembur(o: Semburan): void; ledak(x: number, y: number, z: number, r: number, warna?: number): void; guncang(kuat: number): void; kilat(kuat: number): void }
export function tanggapiMars(k: Kejadian, _d: Dunia, a: AlatEfek) {
  const { x, y, z } = k;
  switch (k.jenis) {
    case 'perisai': a.guncang(0.6); a.sembur({ x, y, z: 1, n: 26, warna: 0xffe2b0, ukuran: 0.3, laju: 20, umur: 0.6, terang: 4, berat: 12 }); break;
    case 'balas': a.kilat(0.4); a.sembur({ x, y, z: 2, n: 24, warna: 0xff8a40, ukuran: 0.24, laju: 26, umur: 0.5, terang: 7 }); break;
    case 'meledak': a.guncang(0.9); a.sembur({ x, y, z: 0, n: 40, warna: 0xff5a20, ukuran: 0.3, laju: 30, umur: 0.7, terang: 7 }); break;
    case 'tumbang': for (let i = 0; i < 5; i++) a.ledak(x + Math.sin(i * 9) * k.nilai, y + Math.cos(i * 7) * k.nilai, z, 3.4); a.guncang(1.4); a.kilat(0.8); break;
    case 'salahTembak': a.ledak(x, y, z - 4, 3, 0xffd070); a.guncang(0.5); break;
  }
}
/** Tiap frame selama terbang di Mars: asap dari kapal yang Panas, pasir di mesin, dan sejenisnya. */
export function hembusMars(_d: Dunia, _dt: number, _a: AlatEfek) { /* diisi bersama tampilan amarah */ }
