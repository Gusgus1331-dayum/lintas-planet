// Milik Kompor: teriak, percik, dan pantul. Letaknya selalu dari src/aturan/bahaya.ts.
// Ketiganya berangkat dari badannya: teriakan dari toa samping, percikan dari api di kepala, pantulan dari kelopak yang tertutup.
import * as THREE from 'three';
import type { Bahaya } from '../../../aturan/bahaya.ts';
import type { Dunia } from '../../../aturan/simulasi.ts';
import { hertz } from '../../musik.ts';
import { NOL, PI, bagian, batu, cincin, gabung, kerucut } from '../../rakit.ts';
import { RUPA, mulus } from '../../tanda.ts';
import type { KelompokBahaya } from './alat.ts';

/** Ketukan yang dipakai teriakan dan percikan untuk sampai ke pemain. */
export const TEMPUH = 1.5;
/** Letak api di kepala Kompor dari tengah badannya. */
export const API = { y: 6, z: 0.6 };
const campur = (a: number, b: number, t: number) => a + (b - a) * t;
const asal = (d: Dunia) => d.bos ?? { x: 0, y: 0, z: 42 };

/** Toa yang meneriakkan baris ke-n, dan letak mulutnya. Nomornya: 0 kiri atas, 1 kiri bawah, 2 kanan atas, 3 kanan bawah. */
export function letakToa(b: Bahaya, n: number, d: Dunia) {
  const bos = asal(d), y = b.ys[n]!, sisi = b.id % 2;
  return { i: sisi * 2 + (b.ys.length > 1 ? +(y < 0) : (b.id >> 1) % 2), x: bos.x + (sisi ? 6.6 : -6.6), y: Math.max(-7.5, Math.min(7.5, y)), z: bos.z - 4 };
}

/** Bingkai suara: pinggir luarnya rata di batas kena, giginya masuk ke dalam seperti rekaman suara. Dirakit selebar aslinya supaya tebalnya rata, lalu dikecilkan jadi setengah lebar dan setengah tinggi 1. */
function gelombang() {
  const t: THREE.Vector3[] = [], X = 19, Y = 3, N = 44, sisi = (s: number) => { for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, keras = 0.25 + 1.1 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.31)); t.push(new THREE.Vector3(s * u * (X - 1.5), s * (Y - (i % 2 ? keras : 0)), 0)); } t.push(new THREE.Vector3(s * X, 0, 0)); };
  sisi(1); sisi(-1); // searah jarum jam: atas, ujung kanan, bawah, ujung kiri
  return bagian(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(t, true, 'catmullrom', 0), t.length * 3, 0.15, 4, true), { w: 0xffffff, k: 1, n: 1 }, NOL, NOL, [1 / X, 1 / Y, 1]);
}
/** Kembang api: jarum yang menyebar ke segala arah, sejauh 1. */
const kembang = () => gabung(...Array.from({ length: 34 }, (_, i) => {
  const y = 1 - (i + 0.5) / 17, a = i * 2.39996, r = Math.sqrt(1 - y * y), l = i % 3 ? 1 : 0.68, arah = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah));
  return bagian(kerucut(0.05, l * 0.72, 4), { w: i % 3 ? 0xffffff : 0xffc060, n: 1 }, [arah.x * l * 0.64, arah.y * l * 0.64, arah.z * l * 0.64], [e.x, e.y, e.z]);
}));

const MERAH = 0xff3c14, KUNING = 0xffb440;
export const kompor: KelompokBahaya = {
  bentuk: {
    komporGelombang: [64, { tekstur: 'polos', lekuk: 0 }, gelombang],
    komporHirup: [12, { tekstur: 'polos', lekuk: 0 }, () => bagian(cincin(1, 0.05, 30, 5), { w: 0xffffff, n: 1 })],
    komporBara: [48, { tekstur: 'polos' }, () => gabung(bagian(batu(0.8, 5, 0.4, 1), { w: 0xffffff, n: 1 }), ...[0, 1, 2, 3, 4, 5].map((i) => bagian(batu(0.34, 20 + i, 0.5, 0), { w: 0x241410, k: 1 }, [Math.cos(i * 2.4) * 0.66, i * 0.22 - 0.55, Math.sin(i * 2.4) * 0.66])))],
    komporKembang: [12, { tekstur: 'polos', lekuk: 0 }, kembang],
    komporPeluru: [12, { tekstur: 'polos', lekuk: 0 }, () => bagian(new THREE.OctahedronGeometry(1), { w: 0xffffff, n: 1 }, NOL, NOL, [0.34, 0.34, 1.7])],
  },
  gambar: {
    teriak(b, d, s, a) {
      const bos = asal(d), n = a.tenang || b.lama < 0.5 ? 3 : 5;
      b.ys.forEach((y, j) => {
        a.tanda.tambah(RUPA.jalur, 0, y, 0, [0, b.r + 2.2, 0], [34, 0, 0], { kuat: s.kuat, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r: b.r, mundur: 3 });
        const m = letakToa(b, j, d), hirup = s.q + TEMPUH;
        if (hirup < 0) { // toanya menghirup: cincin mengecil masuk ke corongnya, satu tiap setengah ketukan
          const u = ((hirup * 2) % 1 + 1) % 1, siap = mulus(-b.aba, -TEMPUH, s.q);
          a.taruh('komporHirup', m.x, m.y, m.z - 2.4 * (1 - u), 0.7 + 3 * (1 - u), 0, 0, 0, KUNING, 1, (0.25 + siap) * u * 1.4);
        }
        a.tanda.cahaya(m.x, m.y, m.z - 1, 5.5, 0xff8030, s.kuat * mulus(-0.7, 0, hirup) * (1 - mulus(0, b.lama + 0.4, hirup)));
        for (let i = n - 1; i >= 0; i--) {
          const f = (hirup - i / (n - 1) * b.lama) / TEMPUH; if (f <= 0 || f > 1.07) continue; // lewat dari kapal langsung hilang, supaya tidak menutupi layar
          const g = Math.min(1, f), z = m.z * (1 - f), lebar = campur(1.8, 19, g ** 1.3), tinggi = campur(1.6, b.r, g);
          a.taruh('komporGelombang', campur(m.x, 0, g), campur(m.y, y, g), z, lebar, 0, 0, 0, i % 2 ? KUNING : MERAH, 1, i ? 1.1 : 2.4, tinggi);
          if (!i && f < 1) a.tanda.bayang(campur(bos.x, 0, g), z, lebar, 1.4, s.kuat * 0.7);
        }
      });
    },
    percik(b, d, s, a) {
      const bos = asal(d), f = 1 + s.q / TEMPUH, yb = bos.y + API.y, zb = bos.z - API.z;
      b.xs.forEach((x, i) => {
        const y = b.ys[i]!; a.tanda.tambah(RUPA.sasar, x, y, 0, [b.r * 3.6, 0, 0], [0, b.r * 3.6, 0], { kuat: s.kuat, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r: b.r, mundur: 3 });
        const letak = (u: number) => [campur(bos.x, x, u), campur(yb, y, u) + Math.sin(u * PI) * 5, campur(zb, 0, u)] as const;
        if (f <= 0) { const siap = mulus(-b.aba, -TEMPUH, s.q); a.taruh('komporBara', bos.x, yb + siap * 1.2, zb, 0.3 + siap * 0.8, a.w * 5, a.w * 7, 0, 0xffa030, undefined, 1 + siap * 2); return; }
        if (f < 1) {
          for (let e = a.tenang ? 2 : 5; e >= 0; e--) { const u = f - e * 0.036; if (u > 0) a.taruh('komporBara', ...letak(u), (1.1 + 0.35 * u) * 0.68 ** e, a.w * 6 + e, a.w * 8 + b.id, e, e ? MERAH : 0xff9a30, undefined, e ? 1.8 - e * 0.25 : 1.9); }
          const [px, py, pz] = letak(f); a.tanda.cahaya(px, py, pz, 4.2, 0xff8a30, s.kuat * 0.8); a.tanda.bayang(px, pz, 1.8, 2.4, s.kuat);
          if (Math.random() < s.dt * 45) a.hambur({ x: px, y: py, z: pz, n: 2, warna: 0xffb050, ukuran: 0.22, laju: 5, umur: 0.45, terang: 5, berat: 5 });
        } else if (s.q < b.lama + 0.35) a.taruh('komporKembang', x, y, 0, b.r * (0.45 + 0.55 * mulus(0, 0.14, s.q)), 0, 0, b.id * 1.3 + s.q * 0.5, i || b.id % 2 ? KUNING : 0xff7a2c, undefined, 3.2 * (1 - mulus(0.1, b.lama + 0.35, s.q)));
      });
    },
    /** Tembakan pemain sendiri: mental dari kelopak, berputar sebentar sampai panas, lalu pulang. */
    pantul(b, d, s, a) {
      const bos = asal(d), x = b.xs[0]!, y = b.ys[0]!, keluar = mulus(-b.aba, -1.15, s.q), f = Math.max(0, 1 + s.q / 1.15), g = f * f, milik = new THREE.Color(d.kapal.bentuk ? 0x6affc0 : 0xffc84a).lerp(new THREE.Color(0xff5a1c), mulus(-1.6, -0.8, s.q)).getHex();
      a.tanda.tambah(RUPA.sasar, x, y, 0, [b.r * 3.6, 0, 0], [0, b.r * 3.6, 0], { kuat: s.kuat, maju: s.maju, nyala: s.nyala, kilat: s.kilat, r: b.r, mundur: 3 });
      if (f > 1.12) return;
      for (const i of [0, 1, 2]) {
        const u = i * 2.1 + b.id, lepas = 1 - g, X = campur(bos.x + Math.cos(u) * 8 * keluar, x + Math.cos(u) * 1.1, Math.min(1, g)), Y = campur(bos.y + Math.sin(u) * 5 * keluar + 1, y + Math.sin(u) * 1.1, Math.min(1, g)), z = campur(bos.z - 5, 0, g);
        a.taruh('komporPeluru', X, Y, z, 0.9 + 0.3 * g, 0, 0, a.tenang ? 0 : s.q * 9, milik, f > 0 ? 1.4 : 0.7, 3); a.tanda.cahaya(X, Y, z, 2.6, milik, s.kuat * 0.7);
        if (f > 0 && Math.random() < s.dt * 20) a.hambur({ x: X, y: Y, z, n: 1, warna: milik, ukuran: 0.2, laju: 3, umur: 0.35, terang: 4 }); if (!i && lepas > 0) a.tanda.bayang(X, z, 2, 2.4, s.kuat * f);
      }
    },
  },
  mendarat: {
    teriak(b, _d, a) { for (const y of b.ys) for (const x of [-12, -6, 0, 6, 12]) a.hambur({ x, y, z: 3, n: 5, warna: 0xff9a48, ukuran: 0.22, laju: 16, umur: 0.4, terang: 5, vz: -26, sebar: 2.4 }); },
    percik(b, _d, a) {
      b.xs.forEach((x, i) => { const y = b.ys[i]!; a.hambur({ x, y, z: 0, n: 34, warna: 0xffb040, ukuran: 0.26, laju: 26, umur: 0.7, terang: 6, berat: 14 }); a.hambur({ x, y, z: 0, n: 10, warna: 0xff5a20, ukuran: 0.34, laju: 15, umur: 0.9, terang: 5, berat: 18 }); a.hambur({ x, y, z: 1, n: 4, warna: 0x6a4a40, ukuran: 1.5, laju: 5, umur: 0.7, jenis: 1, sebar: 1.4 }); });
    },
    pantul(b, _d, a) { a.hambur({ x: b.xs[0]!, y: b.ys[0]!, z: 0, n: 22, warna: 0xff8a3c, ukuran: 0.24, laju: 24, umur: 0.5, terang: 6, vz: -14 }); },
  },
  bunyi: ({ nada, angin, alat, akor, tunduk }) => {
    // Suara toa: nada gergaji yang dijepit, jadi terdengar seperti orang mengoceh lewat corong.
    const oceh = (i: number, dari: number, ke: number, lama: number, kuat: number, nanti = 0) => { const f = hertz(akor(i, 57)); nada(f * dari, f * ke, lama, kuat, 'square', nanti, 1700); nada(f * dari * 2, f * ke * 2, lama, kuat * 0.4, 'sawtooth', nanti, 2400); };
    return {
      teriak: [() => { oceh(0, 0.8, 1, 0.1, 0.4); oceh(1, 0.9, 1.5, 0.2, 0.46, 0.15); }, () => { tunduk(0.6, 0.22); for (const i of [0, 1, 2]) alat('terompet', akor(i, 57), 0.3, 0.75); alat('gerinda', akor(0, 45), 0.34, 0.8); alat('kickKeras', 0, 0, 0.7); angin(2600, 320, 0.36, 0.6, 1.1, 'bandpass'); }],
      percik: [() => { alat('jentik', 0, 0, 0.8); alat('jentik', 0, 0, 0.9, 0.09); angin(500, 2400, 0.4, 0.5, 0.9, 'bandpass', 0.16, 0.2); alat('siter', akor(0, 69), 0.16, 0.6, 0.16); alat('siter', akor(1, 69), 0.2, 0.6, 0.27); }, () => { alat('cap', 0, 0, 0.8); alat('kaca', akor(2, 74), 0.3, 0.6); alat('kaca', akor(0, 81), 0.4, 0.5, 0.06); angin(4200, 700, 0.34, 0.5, 0.8, 'highpass'); nada(170, 60, 0.18, 0.45); }],
      pantul: [() => { alat('bilah', akor(2, 69), 0.3, 0.8); alat('bilah', akor(0, 69), 0.4, 0.8, 0.12); nada(900, 300, 0.24, 0.3, 'triangle'); }, () => { alat('gambang', akor(0, 48), 0.3, 1); alat('cap', 0, 0, 0.6); angin(2200, 300, 0.2, 0.4); }],
    };
  },
};
