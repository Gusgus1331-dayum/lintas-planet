// Angin yang kelihatan: pita tipis melengkung yang kadang mengikal di ujungnya, dan barang ringan yang ikut terbawa.
// Arahnya dibaca dari arah pita dan daunnya. Kuatnya dibaca dari banyak, laju, dan panjangnya.
import { BATAS } from '../aturan/tetap.ts';
import type { IdTempat } from '../data/tipe.ts';

export const RUAS_JALAN = 48;
/** Satu pita. Jalurnya digambar sekali waktu lahir, lalu pitanya meluncur di atasnya. */
export interface Sepoi { jalan: Float32Array; x: number; y: number; z: number; t: number; lama: number; ekor: number; tebal: number; kuat: number }
interface Daun { x: number; y: number; z: number; benih: number; ada: number }
type Taruh = (x: number, y: number, z: number, s: number, rx: number, ry: number, rz: number, warna: number, sy: number, ada: number) => void;

const RONA: Partial<Record<IdTempat, number>> = { kawah: 0xffc890, bulan: 0xc4ceff, awan: 0xffffff }, RONA_MARS = 0xffe2c4;
const BAWAAN: Partial<Record<IdTempat, readonly number[]>> = { kawah: [0x6a5a52, 0xff9a50, 0x8a7468], bulan: [0x8a94b8, 0xc4ceff, 0x6a7290], awan: [0xb0522a, 0xd98a3a, 0x3f7a6a] }, BAWAAN_MARS = [0xf0dcb8, 0xe0b080, 0xc87848];
const mulus = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const LEMBAR = 44;

/** Jalur satu pita searah (ex, ey): meliuk pelan. Yang mengikal, ujungnya menggulung makin kecil. */
export function jalurSepoi(ex: number, ey: number, panjang: number, liuk: number, fase: number, ikal: number): Float32Array {
  const p = new Float32Array((RUAS_JALAN + 1) * 2), arah = Math.atan2(ey, ex); let x = 0, y = 0;
  for (let i = 1; i <= RUAS_JALAN; i++) {
    const u = i / RUAS_JALAN, c = ikal ? Math.max(0, (u - 0.5) / 0.5) : 0, a = arah + Math.sin(u * 5.2 + fase) * liuk * (1 - c) + ikal * c ** 1.5 * Math.PI * 2.7, l = panjang / RUAS_JALAN * (1 - 0.66 * c);
    x += Math.cos(a) * l; y += Math.sin(a) * l; p[i * 2] = x; p[i * 2 + 1] = y;
  }
  return p;
}

export class Angin {
  /** Dorongan yang sudah dihaluskan, supaya angin datang dan pergi seperti napas. */
  readonly arah: [number, number] = [0, 0]; readonly pita: Sepoi[] = []; rona = 0xffffff; banyak = 1;
  readonly #daun: Daun[] = []; #utang = 0; #waktu = 0; #warna: readonly number[] = BAWAAN_MARS;
  /** 0 tenang, 1 sekencang-kencangnya. */
  kuat = 0;

  aturTempat(t: IdTempat, mars: boolean) { this.rona = mars ? RONA_MARS : RONA[t] ?? 0xffffff; this.#warna = mars ? BAWAAN_MARS : BAWAAN[t] ?? BAWAAN.awan!; this.pita.length = 0; this.#daun.length = 0; this.arah[0] = this.arah[1] = 0; }

  maju(dt: number, x: number, y: number, dorong: readonly [number, number], tenang: boolean) {
    const a = this.arah, h = 1 - Math.exp(-dt * 6); a[0] += (dorong[0] - a[0]) * h; a[1] += (dorong[1] - a[1]) * h; this.#waktu += dt;
    const g = Math.hypot(...a), k = this.kuat = mulus(0.8, 8, g);
    for (let i = this.pita.length - 1; i >= 0; i--) { const q = this.pita[i]!; q.t += dt; q.z -= dt * 5; if (q.t > q.lama * (1 + q.ekor)) this.pita.splice(i, 1); }
    // Angin yang baru datang langsung ramai, supaya arahnya terbaca sebelum kapal sempat hanyut.
    const datang = Math.max(0, mulus(0.8, 8, Math.hypot(...dorong)) - k);
    if (k > 0.01) {
      const ex = a[0] / g, ey = a[1] / g, embus = 0.65 + 0.7 * Math.max(0, Math.sin(this.#waktu * 2.3)) ** 2;
      this.#utang = Math.min(4, this.#utang + dt * (3 + 10 * k + 60 * datang) * embus * this.banyak * (tenang ? 0.4 : 1));
      for (; this.#utang >= 1; this.#utang--) this.#lahir(x, y, ex, ey, g, k);
    }
    this.#terbang(dt, x, y, k);
  }
  /** Datang berkelompok: satu goresan utama dan satu atau dua yang mengiringinya lebih tipis, seperti goresan kuas. */
  #lahir(x: number, y: number, ex: number, ey: number, g: number, k: number) {
    const acak = Math.random, z = 15 + acak() ** 1.3 * 42, lebar = 1 + z * 0.028, panjang = (30 + g * 2.4) * lebar, l = (acak() * 2 - 1) * 13 * lebar, ikal = acak() < 0.42 ? (l * (ex || 1) > 0 ? -1 : 1) : 0;
    const jalan = jalurSepoi(ex, ey, panjang, 0.2 + acak() * 0.16, acak() * 6, ikal), ax = x * 0.6 - ex * panjang * (0.5 + acak() * 0.2) - ey * l, ay = Math.max(-7, y * 0.6 - ey * panjang * (0.5 + acak() * 0.2) + ex * l), lama = (1.9 - 0.95 * k) * (ikal ? 1.25 : 1), n = 1 + Math.floor(acak() * 2.4);
    for (let i = 0; i < n && this.pita.length < 30; i++) { const s = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.62 * lebar; this.pita.push({ jalan, x: ax - ey * s, y: ay + ex * s, z, t: -i * 0.09 - acak() * 0.04, lama, ekor: 0.42 + 0.12 * acak(), tebal: (0.15 + 0.09 * k) * lebar ** 0.5 * (i ? 0.5 : 1), kuat: (0.62 + 0.36 * k) * (i ? 0.65 : 1) }); }
  }
  #terbang(dt: number, x: number, y: number, k: number) {
    const [ax, ay] = this.arah, n = Math.round(LEMBAR * k * this.banyak ** 0.5), D = this.#daun;
    while (D.length < n) D.push({ x: x + (Math.random() * 2 - 1) * 26, y: y + (Math.random() * 2 - 1) * 14, z: 6 + Math.random() * 60, benih: Math.random() * 60, ada: 0 });
    for (let i = D.length - 1; i >= 0; i--) {
      const q = D[i]!, w = this.#waktu, s = 0.7 + (q.benih % 1) * 0.6; q.ada = Math.max(0, Math.min(1, q.ada + dt * (i < n ? 2.5 : -2)));
      if (i >= n && q.ada <= 0) { D.splice(i, 1); continue; }
      q.x += (ax * 3.4 * s + Math.sin(w * 2.3 + q.benih) * 2.4) * dt; q.y += (ay * 3.4 * s + Math.cos(w * 1.9 + q.benih * 1.7) * 3) * dt; q.z -= 20 * s * dt;
      // Keluar layar: masuk lagi dari sisi datangnya angin.
      const luas = 20 + q.z * 0.5; if (q.z < 3) { q.z = 55 + Math.random() * 12; q.ada = 0; }
      if ((q.x - x * 0.6) * Math.sign(ax) > luas) { q.x = x * 0.6 - Math.sign(ax) * luas; q.ada = 0; } if ((q.y - y * 0.6) * Math.sign(ay) > luas * 0.7 && Math.abs(ay) > 1) { q.y = y * 0.6 - Math.sign(ay) * luas * 0.7; q.ada = 0; }
      q.y = Math.max(-BATAS.y - 3, q.y);
    }
  }
  /** Tiap lembar berguling sendiri. Dipanggil sekali tiap frame. */
  gambar(taruh: Taruh) {
    for (const q of this.#daun) { const w = this.#waktu * (3 + (q.benih % 1) * 3) + q.benih; taruh(q.x, q.y, q.z, 0.42 + (q.benih % 1) * 0.36, w, w * 0.6, Math.atan2(this.arah[1], this.arah[0]) + Math.sin(w) * 0.6, this.#warna[Math.floor(q.benih) % this.#warna.length]!, 1, q.ada * mulus(3, 10, q.z)); }
  }
}
