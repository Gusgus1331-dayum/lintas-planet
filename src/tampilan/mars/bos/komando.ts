// Radio Komando: radio lapangan setinggi menara yang masih memimpin pawai. Kakinya menapak di `LANGKAH`, sama dengan lagu dan serangannya.
import * as THREE from 'three';
import { xLindung } from '../../../aturan/bahaya.ts';
import type { Bahaya } from '../../../aturan/bahaya.ts';
import { LANGKAH } from '../../../data/mars/komando.ts';
import { bahanNyala } from '../../bahan.ts';
import { BESAR, campur, grupBaru, jepit } from '../../boneka.ts';
import type { Boneka, Pasang } from '../../boneka.ts';
import { BESI, KARAT, LOGAM, NOL, PI, bagian, bola, bubut, cincin, gabung, kotak, nyala, tabung } from '../../rakit.ts';
import type { Kulit } from '../../rakit.ts';
import { mulus } from '../../tanda.ts';

const V = THREE.Vector3, SISI = [-1, 1] as const, KAKI = 15.5, LENGAN = 7, DASAR = -35.5;
const ZAITUN: Kulit = { w: 0x8a9a6c, k: 0.85, l: 0.25, n: 0.24 }, TUA: Kulit = { w: 0x56614a, k: 0.9, l: 0.25, n: 0.16 }, EMAS: Kulit = { w: 0xe0a53c, k: 0.45, l: 0.9, n: 0.22 }, GELAP: Kulit = { w: 0x120f0d, k: 0.9 }, PUTIH: Kulit = { w: 0xf0e6d2, k: 0.9, n: 0.3 }, KAIN: Kulit = { w: 0xc4602a, k: 0.95, n: 0.2 }, MERAH_TUA: Kulit = { w: 0xb03a22, k: 0.9, n: 0.2 };

/** 0 menapak sampai 1 terangkat. Naiknya pelan, jatuhnya tepat di langkahnya. */
function angkat(k: number, l: readonly number[], kanan: boolean): number {
  const q = k - Math.floor(k / 4) * 4, s = Math.min(...(kanan ? [l[1]!, l[3]!, l[1]! + 4] : [l[0]!, l[2]!, 4]).map((t) => t - q).filter((t) => t >= 0));
  return s < 0.95 ? Math.sin(PI * (1 - s / 0.95) ** 1.9) : 0;
}
/** Hentakan sesudah kaki mana pun menapak: 1 lalu meluruh. */
const hentak = (k: number, l: readonly number[]) => { const q = k - Math.floor(k / 4) * 4; return Math.max(...[l[3]! - 4, ...l].map((t) => q >= t ? Math.exp(-(q - t) * 5) : 0)); };

export function komando(pasang: Pasang): Boneka {
  const g = new THREE.Group(), badan = grupBaru(g); badan.scale.setScalar(BESAR);
  // ---------- Peti radio, ransel aki, dan pinggang ----------
  pasang(gabung(bagian(kotak(9.4, 9.8, 3.8), ZAITUN, [0, 0.2, -0.8]), ...SISI.flatMap((s) => [bagian(kotak(0.9, 9.8, 1.6), ZAITUN, [s * 4.25, 0.2, 1.8]), bagian(kotak(9.4, 1.1, 1.6), ZAITUN, [0, 0.2 + s * 4.35, 1.8]), bagian(kotak(0.35, 10, 4.6), TUA, [s * 4.8, 0.2, -0.3]), ...[-3.6, -1.2, 1.2, 3.6].map((y) => bagian(tabung(0.24, 0.24, 0.3, 8), LOGAM, [s * 4.25, y, 2.65], [PI / 2, 0, 0]))]),
    bagian(kotak(7.6, 7.6, 0.3), GELAP, [0, 0.1, 1.15]), bagian(kotak(8, 8.4, 3), TUA, [0, 0.6, -4]), ...[-2.6, 0, 2.6].map((x) => bagian(tabung(1.05, 1.05, 7.4, 12), KARAT, [x, 1.4, -5.4], NOL, 1, true)),
    bagian(kotak(6.6, 3.8, 4), TUA, [0, -6.4, -0.4]), bagian(kotak(8.2, 1, 4.8), KARAT, [0, -4.9, -0.2]), bagian(kotak(1.7, 1.3, 0.5), EMAS, [0, -4.9, 2.3]), bagian(tabung(1.4, 1.4, 7.4, 14), BESI, [0, -8.4, -0.3], [0, 0, PI / 2], 1, true),
    bagian(tabung(1.1, 1.5, 1.6, 12), BESI, [0, 5.8, -0.4], NOL, 1, true), ...SISI.map((s) => bagian(bola(1.55, 14), BESI, [s * 5.5, 3.2, -0.4], NOL, 1, true))), 'karat', badan);
  // Tanda pangkat dengan rumbai emas, tali kehormatan, dan cincin rumah inti.
  pasang(gabung(...SISI.flatMap((s) => [bagian(tabung(2.3, 2.5, 0.5, 18), EMAS, [s * 5.4, 5.05, -0.3], [0, 0, -s * 0.16], [1, 1, 0.9], true), ...Array.from({ length: 11 }, (_, i) => { const u = (i / 10 - 0.5) * PI * 1.25; return bagian(tabung(0.17, 0.12, 1.5, 5), EMAS, [s * (5.5 + Math.cos(u) * 2.2), 4.1, -0.3 + Math.sin(u) * 2], [0, 0, s * 0.12]); })]),
    ...Array.from({ length: 13 }, (_, i) => { const u = i / 12; return bagian(bola(0.24, 6), EMAS, [5 - u * 3.9, 3.7 - Math.sin(u * PI) * 2.2 - u * 1, 3.35]); }), bagian(cincin(2.35, 0.26, 30, 8), EMAS, [0, 0, 1.5], NOL, 1, true), ...[-2.9, 2.9].flatMap((x) => [-2.6, 2.6].map((y) => bagian(tabung(0.42, 0.42, 1.1, 10), nyala(0xffb050, 1.4), [x, y, 1.7], NOL, 1, true)))), 'logam', badan);
  // ---------- Inti radio di balik pelat dada ----------
  const inti = new THREE.Mesh(new THREE.CircleGeometry(2.2, 36), bahanNyala()), biji = new THREE.Mesh(new THREE.CircleGeometry(1.05, 28), bahanNyala()); inti.position.z = 1.5; biji.position.z = 1.62; badan.add(inti, biji);
  const pelat = SISI.map((s) => {
    const p = grupBaru(badan, s * 3.85, 0, 2.75), x = -s * 1.92;
    pasang(gabung(bagian(kotak(3.78, 7.5, 0.55), ZAITUN, [x, 0, 0]), bagian(kotak(3.2, 0.3, 0.7), TUA, [x, 3.3, 0]), bagian(kotak(3.2, 0.3, 0.7), TUA, [x, -3.3, 0]), ...[-2.6, 0, 2.6].map((y) => bagian(tabung(0.3, 0.3, 1.1, 8), BESI, [0, y, 0], NOL, 1, true)),
      ...(s < 0 ? Array.from({ length: 9 }, (_, i) => { const mx = x - 1.05 + i % 3 * 1.05, y = 2.1 - Math.floor(i / 3) * 1.95; return gabung(bagian(kotak(0.62, 0.85, 0.12), i % 2 ? MERAH_TUA : { w: [0x3d6a72, 0xd9b25a, 0xd8cdb4][i % 3]!, k: 0.9, n: 0.2 }, [mx, y, 0.36]), bagian(tabung(0.42, 0.42, 0.16, i % 3 ? 5 : 12), i % 4 ? EMAS : KARAT, [mx, y - 0.72, 0.4], [PI / 2, 0, 0])); })
        : [bagian(cincin(1.05, 0.18, 22, 6), EMAS, [x, -0.9, 0.4], NOL, 1, true), bagian(tabung(0.85, 0.85, 0.2, 6), KARAT, [x, -0.9, 0.4], [PI / 2, 0, 0]), bagian(bola(0.34, 8), nyala(0xff6a30, 1.2), [x, -0.9, 0.55]), bagian(kotak(0.95, 1.5, 0.14), MERAH_TUA, [x, 0.75, 0.36]), ...[1.9, 2.4].map((y) => bagian(kotak(2.6, 0.2, 0.12), PUTIH, [x, y, 0.32])), ...[-2.5, -2.8].map((y) => bagian(kotak(2, 0.12, 0.12), GELAP, [x, y, 0.3]))])), 'karat', p);
    return p;
  });
  // ---------- Kepala: helm baja, dan jarum pengukur sebagai wajahnya ----------
  const kepala = grupBaru(badan, 0, 6.4, 0), jarum = grupBaru(kepala, 0, 1.15, 2.42), kaca = bahanNyala(), zona = bahanNyala();
  pasang(gabung(bagian(kotak(7.2, 4.4, 4.2), TUA, [0, 2.4, 0]), bagian(kotak(6.5, 3.5, 0.3), GELAP, [0, 2.5, 2.1]), bagian(new THREE.SphereGeometry(4.15, 24, 8, 0, PI * 2, 0, PI / 2), ZAITUN, [0, 4.1, -0.1], NOL, [1.06, 0.72, 0.92], true), bagian(tabung(4.75, 4.95, 0.35, 28), ZAITUN, [0, 4.15, 0.15], [0.07, 0, 0], [1.02, 1, 0.94], true), bagian(tabung(0.75, 0.75, 0.2, 5), EMAS, [0, 5.4, 3.55], [PI / 2 - 0.5, 0, 0]),
    ...SISI.flatMap((s) => [bagian(tabung(1.15, 1.15, 0.8, 16), KARAT, [s * 3.9, 2.4, 0], [0, 0, PI / 2], 1, true), bagian(kotak(0.4, 3.6, 0.3), TUA, [s * 3.2, 0.8, 2.3], [0, 0, s * -0.12])]), ...[0, 1, 2].map((i) => bagian(kotak(4.4 - i * 0.7, 0.2, 0.3), LOGAM, [0, 0.55 - i * 0.42, 2.15])),
    ...Array.from({ length: 11 }, (_, i) => { const u = PI * (0.1 + i * 0.08); return bagian(kotak(0.12, i % 5 ? 0.35 : 0.65, 0.06), GELAP, [Math.cos(u) * 2.35, 1.15 + Math.sin(u) * 2.35, 2.36], [0, 0, u - PI / 2]); })), 'karat', kepala);
  const muka = new THREE.Mesh(new THREE.CircleGeometry(2.85, 40, 0, PI), kaca), merah = new THREE.Mesh(new THREE.RingGeometry(1.95, 2.75, 16, 1, PI * 0.08, PI * 0.26), zona); muka.position.set(0, 1.15, 2.3); merah.position.set(0, 1.15, 2.32); kepala.add(muka, merah);
  pasang(gabung(bagian(kotak(0.2, 2.7, 0.08), GELAP, [0, 1.35, 0]), bagian(tabung(0.42, 0.42, 0.16, 14), KARAT, NOL, [PI / 2, 0, 0], 1, true)), 'polos', jarum);
  // ---------- Corong di bahu, piringan putar di perut ----------
  const corong = ([[4.7, 8.2, -1.6, 1], [-4.9, 7.4, -1.4, 0.68]] as const).map(([x, y, z, s]) => { const c = grupBaru(badan, x, y, z); c.scale.setScalar(s); c.userData.besar = s; c.rotation.y = x * 0.05; pasang(gabung(bagian(bubut([[-3.2, 0.4], [-1, 0.75], [1.2, 1.35], [2.6, 2.5], [3.1, 3.3]], 24), EMAS, NOL, NOL, 1, true), bagian(cincin(3.25, 0.2, 30, 8), EMAS, [0, 0, 3.1], NOL, 1, true), bagian(bubut([[3.1, 3.2], [2.5, 2.3], [1.1, 1.15], [-0.6, 0.6]], 24), { w: 0x6a3a1c, k: 0.7, l: 0.4, n: 0.1 }, NOL, NOL, 1, true), bagian(cincin(1.7, 0.09, 24, 6), EMAS, [0, 0, 1.9], NOL, 1, true), bagian(bola(0.75, 12), nyala(0xff8a30, 1.1), [0, 0, 0.2], NOL, 1, true), bagian(tabung(0.35, 0.45, 3.4, 8), BESI, [0, -1.7, -2.2])), 'logam', c); return c; });
  const piringan = grupBaru(badan, 0, -6.6, 1.75);
  pasang(gabung(bagian(tabung(1.95, 1.95, 0.4, 28), BESI, NOL, [PI / 2, 0, 0], 1, true), bagian(tabung(0.7, 0.7, 0.6, 16), EMAS, NOL, [PI / 2, 0, 0], 1, true), ...Array.from({ length: 9 }, (_, i) => bagian(tabung(0.3, 0.3, 0.46, 10), nyala(0xffb860, 0.9), [Math.cos(i * 0.6 + 0.4) * 1.36, Math.sin(i * 0.6 + 0.4) * 1.36, 0], [PI / 2, 0, 0], 1, true))), 'logam', piringan);
  // ---------- Tiang bendera dan antena cambuk di punggung ----------
  pasang(gabung(bagian(tabung(0.2, 0.3, 17, 8), BESI, [-3.6, 11.8, -4.6]), bagian(bola(0.5, 8), EMAS, [-3.6, 20.5, -4.6])), 'logam', badan);
  const cambuk = grupBaru(badan, 3.4, 4.4, -4.6), pucuk = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), bahanNyala()); pasang(gabung(...[0, 1, 2, 3].map((i) => bagian(tabung(0.3 - i * 0.06, 0.34 - i * 0.06, 5, 7), i % 2 ? LOGAM : BESI, [0, 2.4 + i * 4.8, 0]))), 'logam', cambuk); pucuk.position.y = 19.6; cambuk.add(pucuk);
  const NX = 16, NY = 6, kain = new THREE.PlaneGeometry(12, 6.4, NX, NY), sobek = kain.attributes.position!;
  for (let i = 0; i < sobek.count; i++) { const x = i % (NX + 1) / NX, y = Math.floor(i / (NX + 1)) / NY; sobek.setXYZ(i, x * 12 * (1 - 0.3 * (Math.sin(y * 19) * 0.5 + 0.5) * x), -y * 6.4 * (1 - 0.32 * x * (Math.sin(x * 23) * 0.5 + 0.5)), 0); }
  const muka2 = kain.index!.array, balik = Array.from(muka2, (_, i) => muka2[i - i % 3 + 2 - i % 3]!), dua = kain.clone(); dua.setIndex(balik);
  const bendera = grupBaru(badan, -3.6, 19.8, -4.6), lembar = pasang(gabung(bagian(kain, KAIN, NOL, NOL, 1, true), bagian(dua, KAIN, NOL, NOL, 1, true)), 'polos', bendera), titik = lembar.geometry.attributes.position as THREE.BufferAttribute, asal = Float32Array.from(titik.array), cat = lembar.geometry.attributes.color as THREE.BufferAttribute;
  for (let i = 0; i < titik.count; i++) if (Math.floor(i / (6 * NX)) % NY === 2) cat.setXYZ(i, 0.07, 0.08, 0.05); // selempang pudar
  // ---------- Kaki dan lengan. Digambar di dunia, supaya telapaknya diam di tanah waktu badannya bergoyang ----------
  const ruas = (p: number, r: number, c: Kulit) => gabung(bagian(tabung(r * 0.8, r, p, 12), c, [0, 0, p / 2], [PI / 2, 0, 0], 1, true), bagian(tabung(r * 0.32, r * 0.32, p * 0.8, 8), LOGAM, [0, -r * 1.25, p * 0.48], [PI / 2, 0, 0], 1, true), bagian(tabung(r * 1.15, r * 1.15, p * 0.1, 12), BESI, [0, 0, p * 0.2], [PI / 2, 0, 0], 1, true), bagian(tabung(r * 1.05, r * 1.05, p * 0.07, 12), EMAS, [0, 0, p * 0.82], [PI / 2, 0, 0], 1, true), bagian(bola(r * 1.35, 12), KARAT, [0, 0, p], NOL, 1, true), ...SISI.map((s) => bagian(kotak(0.12, r * 0.5, p * 0.7), MERAH_TUA, [s * r * 0.95, 0, p * 0.52])));
  const anggota = (p: number, r: number, c: Kulit) => { const a = grupBaru(g), b = grupBaru(g); pasang(ruas(p, r, c), 'karat', a); pasang(ruas(p, r * 0.86, c), 'karat', b); return [a, b] as const; };
  const kaki = SISI.map((s) => { const t = grupBaru(g); pasang(gabung(bagian(kotak(4.6, 1.7, 7.6), BESI, [0, -0.7, 1.4]), bagian(kotak(5, 0.6, 8.2), KARAT, [0, -1.6, 1.4]), bagian(tabung(2.3, 2.3, 4.5, 14), BESI, [0, -0.8, 4.6], [0, 0, PI / 2], [0.7, 1, 0.7], true), bagian(tabung(1.4, 1.9, 2.4, 12), TUA, [0, 0.8, 0], NOL, 1, true)), 'karat', t); return { s, t, r: anggota(KAKI, 1.35, TUA), x: 0 }; });
  const tangan = SISI.map((s) => { const t = grupBaru(g); pasang(gabung(bagian(kotak(1.9, 2.1, 1), PUTIH), ...[0, 1, 2, 3].map((i) => bagian(kotak(0.42, 1.9, 0.6), PUTIH, [-0.72 + i * 0.48, s < 0 ? 0.3 : 1.8, s < 0 ? 0.75 : 0], [s < 0 ? 1.1 : 0, 0, 0])), bagian(kotak(0.5, 1.5, 0.6), PUTIH, [-s * 1.15, 0.4, 0.2], [0, 0, s * 0.5]), bagian(tabung(1.15, 1.3, 0.8, 12), EMAS, [0, -1.3, 0], NOL, 1, true)), 'polos', t); return { s, t, r: anggota(LENGAN, 0.95, ZAITUN), p: new V() }; });
  const tongkat = grupBaru(g), ujung = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), bahanNyala()); pasang(gabung(...[0, 1, 2, 3].map((i) => bagian(tabung(0.42 - i * 0.07, 0.42 - i * 0.07, 5, 9), i % 2 ? EMAS : LOGAM, [0, -1.4 + i * 4.7, 0], NOL, 1, true)), bagian(bola(0.9, 10), EMAS, [0, -4, 0], NOL, 1, true), bagian(cincin(1.35, 0.16, 20, 6), EMAS, [0, 15.4, 0], [PI / 2, 0, 0], 1, true)), 'logam', tongkat); ujung.position.y = 15.4; tongkat.add(ujung);

  const a = new V(), c = new V(), e = new V(), arah = new V(), lutut = new V(), mau = new V(), tunjuk = new V(0, 1, 0), Y = new V(0, 1, 0);
  /** Dua ruas dari a ke c, lututnya menekuk ke arah `ke`. */
  const tekuk = ([atas, bawah]: readonly [THREE.Group, THREE.Group], p: number, ke: THREE.Vector3) => {
    const j = Math.min(arah.subVectors(c, a).length(), p * 1.998); arah.normalize(); ke.addScaledVector(arah, -ke.dot(arah)).normalize();
    lutut.copy(a).addScaledVector(arah, j / 2).addScaledVector(ke, Math.sqrt(p * p - j * j / 4)); atas.position.copy(a); atas.lookAt(lutut); bawah.position.copy(lutut); bawah.lookAt(c);
  };
  let ukur = 0, buka = 0, baru = true;
  return {
    grup: g, ulang() { ukur = buka = 0; baru = true; tunjuk.set(0, 1, 0); },
    gambar({ d, b, dt, w, k, denyut, rehat, marah, muncul, mati, tanda, tenang }) {
      const l = b.marah ? LANGKAH.komando2 : LANGKAH.komando, hidup = mati ? Math.max(0, 1 - mati * 2) : 1, jalan = (1 - rehat) * hidup, lembut = baru ? 1 : 1 - Math.exp(-dt * 13), naik = SISI.map((s) => angkat(k, l, s > 0) * jalan), jatuh = hentak(k, l) * jalan * (tenang ? 0.4 : 1);
      // ---------- Badan: condong ke kaki yang menapak, dan ambles tiap langkah ----------
      const condong = (naik[0]! - naik[1]!) * 0.9, padam = mulus(0.3, 3.4, mati), oleng = marah * jalan * Math.sin(k * PI / 2 + 0.6);
      badan.position.set(b.x + condong, b.y + (naik[0]! + naik[1]!) * 0.5 - jatuh * 0.95 - padam * 1.2, -b.z);
      badan.rotation.set(0.05 * jatuh + padam * 0.1 - rehat * hidup * 0.05, jepit((d.x - b.x) * 0.018, 0.3) * hidup, -condong * 0.055 + oleng * 0.05); badan.updateMatrix(); badan.updateMatrixWorld(true);
      // ---------- Kaki ----------
      for (const [i, q] of kaki.entries()) {
        const h = naik[i]!, x = b.x + q.s * 4.6; if (baru || h > 0.03 || mati || Math.abs(q.x - x) > 9) q.x = campur(q.x, x, baru ? 1 : 1 - Math.exp(-dt * 9));
        a.set(q.s * 2.9, -8.4, -0.3).applyMatrix4(badan.matrix); c.set(q.x, DASAR + h * (7.5 + marah * 2), -b.z + h * 6); q.t.position.copy(c); q.t.rotation.set(-h * 0.35, q.s * 0.16, 0); tekuk(q.r, KAKI, e.set(q.s * 0.35, 0, 1));
      }
      // ---------- Jurus berikutnya: tongkatnya sudah menunjuk sebelum serangannya datang ----------
      let h: Bahaya | null = null; if (!mati) for (const o of d.bahaya) if (o.tampil && !o.lewat && (o.jenis === 'barisan' || o.jenis === 'salvo' || o.jenis === 'antena') && k - o.t < 0.45 && k - o.t > -2.6 && (!h || o.t < h.t)) h = o;
      const q = h ? k - h.t : 0, siap = h ? mulus(-2.6, -1.9, q) : 0, tebas = h ? mulus(-0.14, 0.04, q) : 0, pompa = Math.max(naik[0]!, naik[1]!);
      mau.set(b.x - 9.2, b.y - 1.5 + pompa * 4, -b.z + 5); e.set(-0.18, 1, 0.12);
      if (h?.jenis === 'barisan') { mau.lerp(a.set(b.x - 7, b.y + 5 - tebas * 4, -b.z + 7 + tebas * 3), siap); e.lerp(a.set(xLindung(h, k) - mau.x, -3 - mau.y + (1 - tebas) * 26, b.z * 0.8).normalize(), siap); }
      else if (h?.jenis === 'salvo') { mau.lerp(a.set(b.x - 10.5, jepit(h.ys[0]! - b.y, 9) + b.y + (1 - tebas) * 1.2, -b.z + 6 + tebas * 4), siap); e.lerp(a.set(1, 0, 0.2 + tebas * 1.4), siap); }
      else if (h) { mau.lerp(a.set(b.x - 7, b.y + 11 - tebas * 13, -b.z + 5 + tebas * 4), siap); e.lerp(a.set(0, 1 - tebas * 1.6, 0.1 + tebas), siap); }
      mau.lerp(a.set(b.x - 8.6, b.y - 5, -b.z + 4), Math.max(rehat, padam)); e.lerp(a.set(0, 1, 0), rehat); e.lerp(a.set(-0.5, -1, 0.5), padam);
      tunjuk.lerp(e.normalize(), lembut).normalize(); const kiri = tangan[0]!, kanan = tangan[1]!; kiri.p.lerp(mau, lembut);
      // Tangan kanannya mengayun kaku setinggi dada, lalu menempel di tepi helm waktu hormat.
      const ayun = naik[0]! - naik[1]! * 0.7; mau.set(b.x + 9 - Math.max(0, ayun) * 3.5, b.y - 5.5 + Math.abs(ayun) * 5.5, -b.z + 2 + ayun * 8); a.set(5.3, 10.6, 3).applyMatrix4(badan.matrix); const beri = mati ? Math.min(rehat, 1) * (1 - padam) : rehat; mau.lerp(a, beri); kanan.p.lerp(mau, mati ? 1 - Math.exp(-dt * 2) : lembut);
      for (const t of tangan) { a.set(t.s * 5.6, 3.2, -0.4).applyMatrix4(badan.matrix); c.copy(t.p); if (c.distanceTo(a) > LENGAN * 1.99) c.sub(a).setLength(LENGAN * 1.99).add(a); t.t.position.copy(c); tekuk(t.r, LENGAN, e.set(t.s * (1 + beri), -0.8 + (t.s > 0 ? beri * 0.6 : 0), -0.3)); }
      kiri.t.quaternion.setFromUnitVectors(Y, tunjuk); kanan.t.rotation.set(campur(-0.4, 0.25, beri), campur(0, -0.5, beri), campur(0.1, 0.95, beri)); tongkat.position.copy(kiri.t.position); tongkat.quaternion.copy(kiri.t.quaternion);
      const sinyal = hidup * (0.5 + denyut * 0.8 + siap * 2.2 * (1 - rehat)); (ujung.material as THREE.MeshBasicMaterial).color.setRGB(1, 0.5, 0.12).multiplyScalar(0.08 + sinyal);
      if (sinyal > 0.05) { a.set(0, 15.4, 0).applyQuaternion(tongkat.quaternion).add(tongkat.position); tanda.cahaya(a.x, a.y, -a.z - 1, 3 + siap * 3, 0xff8a30, Math.min(1, sinyal * 0.4) * muncul); }
      // ---------- Pelat dada: berderak waktu berjalan, terbuka lebar waktu hormat ----------
      buka = campur(buka, mati ? 1 : rehat, 1 - Math.exp(-dt * 9)); const nafas = 0.75 + 0.25 * Math.sin(w * 5), panas = mati ? (1 - padam) * 0.6 : 0.25 + marah * 0.3 + buka * 1.5 * nafas;
      pelat.forEach((p, i) => { p.rotation.y = SISI[i]! * (buka * 2.05 + jatuh * 0.05 + marah * (i ? 0.34 : 0.06) * (1 - buka)); p.rotation.z = marah * (i ? -0.05 : 0); });
      (inti.material as THREE.MeshBasicMaterial).color.setRGB(1, 0.42, 0.08).multiplyScalar(panas * 1.6); (biji.material as THREE.MeshBasicMaterial).color.setRGB(1, 0.88, 0.55).multiplyScalar(panas * 2.6); biji.scale.setScalar(0.85 + 0.2 * nafas * buka);
      if (buka > 0.05 && panas > 0.05) { a.set(0, 0, 3.4).applyMatrix4(badan.matrix); tanda.cahaya(a.x, a.y, -a.z, 7 + 4 * buka * nafas, 0xffa040, Math.min(1, buka * panas * 0.6)); }
      // ---------- Wajahnya: jarum yang ikut suara. Waktu kalah turun pelan sampai nol ----------
      const suara = mati ? 0 : rehat > 0.5 ? 0.22 + Math.sin(w * 2) * 0.03 : campur(0.2 + 0.55 * Math.max(denyut, jatuh), 0.72 + 0.26 * denyut + Math.sin(w * 47) * 0.03, Math.max(marah, siap * 0.7)); ukur = mati ? ukur * Math.exp(-dt * 0.7) - dt * 0.02 * +(ukur > 0) : campur(ukur, suara, 1 - Math.exp(-dt * 22));
      jarum.rotation.z = campur(1.25, -1.3, jepit(ukur, 1)); const lampu = mati ? 0.08 + 0.92 * (1 - mulus(2.6, 6, mati)) : 1; kaca.color.setRGB(1, 0.66, 0.26).lerp(new THREE.Color(1, 0.3, 0.1), marah * 0.75).multiplyScalar(muncul * lampu * (0.75 + 0.3 * denyut)); zona.color.setRGB(1, 0.12, 0.04).multiplyScalar(lampu * (0.6 + 1.8 * mulus(0.6, 0.9, ukur)));
      kepala.rotation.set(padam * 0.1 - rehat * hidup * 0.1 + jatuh * 0.05, jepit((d.x - b.x) * 0.02, 0.3) * hidup, Math.sin(k * PI / 2) * 0.03 * jalan + padam * 0.07); kepala.position.y = 6.4 - jatuh * 0.25 - padam * 0.3;
      corong.forEach((o, i) => { const s = o.userData.besar as number, u = 1 + jepit((denyut * 0.12 + siap * 0.1 * Math.abs(Math.sin(w * 30))) * jalan, 0.25); o.scale.set(s * u, s * u, s * (2 - u)); o.rotation.x = -0.08 + padam * (0.4 + i * 0.15); });
      const putaran = Math.floor(k) + mulus(0, 0.35, k - Math.floor(k)); piringan.rotation.z = mati ? piringan.rotation.z * Math.exp(-dt) : -putaran * 0.6;
      cambuk.rotation.set(0.08 - jatuh * 0.06, 0, -0.1 + Math.sin(w * 3.1) * 0.025 - condong * 0.05); (pucuk.material as THREE.MeshBasicMaterial).color.setRGB(1, 0.2, 0.08).multiplyScalar(lampu * (mati ? 0.5 : 0.3 + 2.4 * denyut));
      // ---------- Bendera: berkibar selama dia memimpin, terkulai waktu selesai ----------
      const angin = 1 - padam; for (let i = 0; i < titik.count; i++) { const x = asal[i * 3]!, y = asal[i * 3 + 1]!, u = x / 12; titik.setXYZ(i, x * campur(0.22, 0.95, angin), y - x * campur(0.62, 0.1, angin), (Math.sin(x * 0.75 - w * 6.5 + y * 0.25) * 1.15 * u * angin + Math.sin(x * 2.2) * 0.5 * u * padam)); } titik.needsUpdate = true; lembar.geometry.computeVertexNormals(); bendera.rotation.y = PI + 0.5 + Math.sin(w * 0.9) * 0.12;
      baru = false;
    },
  };
}
