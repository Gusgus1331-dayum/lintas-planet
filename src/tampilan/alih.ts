// Rasa sebuah tempat yang berubah pelan jadi rasa lain di tengah stage, misalnya dari dalam badai ke langit hitam.
import * as THREE from 'three';
import type { Suasana } from './tempat.ts';

const A = new THREE.Color(), B = new THREE.Color();
const angka = (a: number, b: number, t: number) => a + (b - a) * t;
const warna = (a: number, b: number, t: number) => A.set(a).lerp(B.set(b), t).getHex();
const tiga = (a: Suasana['surya'], b: Suasana['surya'], t: number): Suasana['surya'] => [angka(a[0], b[0], t), angka(a[1], b[1], t), angka(a[2], b[2], t)];

/** Campuran dua rasa. Yang tidak bisa dicampur berganti di tengah. Arah dan kuat matahari diurus `menuju`. */
export function alih(a: Suasana, b: Suasana, t: number): Suasana {
  const la = a.langit, lb = b.langit, ka = a.kabut, kb = b.kabut, wa = a.awan, wb = b.awan;
  return {
    ...(t < 0.5 ? a : b), surya: a.surya, suryaKuat: a.suryaKuat, menuju: a.menuju, raksasa: a.raksasa, medan: a.medan,
    suryaWarna: warna(a.suryaWarna, b.suryaWarna, t), pantul: angka(a.pantul, b.pantul, t), bintang: angka(a.bintang ?? 0, b.bintang ?? 0, t), pajanan: angka(a.pajanan, b.pajanan, t),
    langit: { atas: warna(la.atas, lb.atas, t), ufuk: warna(la.ufuk, lb.ufuk, t), tanah: warna(la.tanah, lb.tanah, t), terang: angka(la.terang, lb.terang, t), terangTanah: angka(la.terangTanah ?? 0.5, lb.terangTanah ?? 0.5, t), campur: angka(la.campur, lb.campur, t), hambur: angka(la.hambur ?? 1, lb.hambur ?? 1, t), debu: angka(la.debu ?? 1, lb.debu ?? 1, t), serat: angka(la.serat ?? 0, lb.serat ?? 0, t), tipis: angka(la.tipis ?? 0, lb.tipis ?? 0, t) },
    kabut: { padat: angka(ka.padat, kb.padat, t), susut: angka(ka.susut, kb.susut, t), dasar: angka(ka.dasar, kb.dasar, t), batas: angka(ka.batas, kb.batas, t), warna: warna(ka.warna, kb.warna, t), terang: angka(ka.terang, kb.terang, t) },
    film: { terang: tiga(a.film.terang, b.film.terang, t), gelap: tiga(a.film.gelap, b.film.gelap, t), jenuh: angka(a.film.jenuh, b.film.jenuh, t) },
    ...(wa && wb ? { awan: { ...wa, bawah: angka(wa.bawah, wb.bawah, t), atas: angka(wa.atas, wb.atas, t), tutup: angka(wa.tutup, wb.tutup, t), padat: angka(wa.padat, wb.padat, t), teduh: warna(wa.teduh, wb.teduh, t), terang: angka(wa.terang, wb.terang, t), kilat: angka(wa.kilat ?? 0, wb.kilat ?? 0, t), menara: angka(Number(wa.menara ?? 0), Number(wb.menara ?? 0), t) } } : {}),
  };
}
