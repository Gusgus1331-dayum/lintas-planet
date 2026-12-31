// Suster Nol: mesin perawat yang menggantung dari rel langit-langit. Ayunannya satu bar sekali jalan, ujungnya pas di ketukan tiga, tempat serangannya mendarat.
// Tenang membuatnya tersesat: kepalanya menyapu bangsal mencari pasien. Makin marah pemain, makin lurus tatapannya.
import * as THREE from 'three';
import { buatAcak } from '../../../aturan/acak.ts';
import type { JenisBahaya } from '../../../data/tipe.ts';
import { bahanNyala } from '../../bahan.ts';
import { campur, grupBaru, jepit, mata } from '../../boneka.ts';
import type { Boneka, Pasang } from '../../boneka.ts';
import { BESI, NOL, PI, bagian, bola, bubut, cincin, gabung, kotak, nyala, tabung } from '../../rakit.ts';
import type { Kulit } from '../../rakit.ts';
import { RUPA, mulus } from '../../tanda.ts';

const V = THREE.Vector3, UKUR = 1.45, REL = 14.3, TULANG = 4.6;
const ENAMEL: Kulit = { w: 0xe9e0cf, k: 0.5, l: 0.1, n: 0.13 }, KUSAM: Kulit = { w: 0xb9ab95, k: 0.8, l: 0.3, n: 0.08 }, GELAP: Kulit = { w: 0x1a1614, k: 0.9 }, KROM: Kulit = { w: 0xb9bcb9, k: 0.35, l: 0.9 }, KAIN: Kulit = { w: 0xe6d9c0, k: 0.95 }, KUNING: Kulit = { w: 0xc99a4a, k: 0.5, l: 0.8 };
const HANGAT = new THREE.Color(1, 0.7, 0.3), DEMAM = new THREE.Color(1, 0.3, 0.1);

/** Kain berpetak kecil yang titiknya digerakkan tiap frame. Muka belakangnya salinan, jadi bahannya tetap satu muka. */
function kain(kolom: number, baris: number, warna: (i: number, j: number) => THREE.Color) {
  const n = kolom * baris, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 6), w = new Float32Array(n * 6), m = new Float32Array(n * 6), idx: number[] = [];
  for (let j = 0; j < baris; j++) for (let i = 0; i < kolom; i++) for (const s of [0, n]) { const a = (s + j * kolom + i) * 3; warna(i, j).toArray(w, a); m.set([0.95, 0, 0.12], a); }
  for (let j = 0; j < baris - 1; j++) for (let i = 0; i < kolom - 1; i++) { const a = j * kolom + i, b = a + 1, c = a + kolom, e = c + 1; idx.push(a, c, b, b, c, e, n + a, n + b, n + c, n + b, n + e, n + c); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('color', new THREE.BufferAttribute(w, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(m, 3)); g.setIndex(idx);
  return { g, taruh(i: number, j: number, x: number, y: number, z: number) { for (const s of [0, n]) pos.set([x, y, z], (s + j * kolom + i) * 3); }, selesai() { g.attributes.position!.needsUpdate = true; g.computeVertexNormals(); } };
}

export function suster(pasang: Pasang): Boneka {
  const g = new THREE.Group(), ac = buatAcak(11), badan = grupBaru(g), rel = grupBaru(g), kereta = grupBaru(g); badan.scale.setScalar(UKUR);
  // Rel menyeberangi bangsal, kereta gantungnya, dan dua tali ke punggungnya.
  pasang(gabung(bagian(kotak(50, 0.5, 1.7), BESI), bagian(kotak(50, 0.9, 0.34), KROM, [0, -0.5, 0]), ...Array.from({ length: 13 }, (_, i) => bagian(kotak(0.4, 1.6, 2), BESI, [-24 + i * 4, 0.6, 0]))), 'logam', rel);
  pasang(gabung(bagian(kotak(4.4, 0.7, 2), KUSAM, [0, -1.1, 0]), ...[-1.4, 1.4].map((x) => bagian(tabung(0.6, 0.6, 2.3, 14), KROM, [x, -0.6, 0], [PI / 2, 0, 0], 1, true)), bagian(bola(0.3, 8), nyala(0xffb050, 2), [0, -1.5, 1])), 'logam', kereta);
  const tali = [-1, 1].map(() => { const q = grupBaru(g); pasang(bagian(tabung(0.13, 0.13, 1, 7), KROM, [0, 0.5, 0], NOL, 1, true), 'logam', q); return q; });

  // Badan: dada kurus berusuk, pinggang satu tiang. Pusat area kenanya jatuh di dada.
  pasang(gabung(
    bagian(bubut([[-3.4, 0.62], [-2.6, 0.5], [-1.9, 0.8], [-0.6, 1.5], [0.6, 1.72], [1.5, 1.35], [1.95, 0.5]], 22).rotateX(-PI / 2), ENAMEL, NOL, NOL, [1, 1, 0.78], true), bagian(cincin(1.02, 0.2, 26, 8), KUNING, [0, 0, 1.24], NOL, 1, true), bagian(tabung(0.98, 0.98, 0.2, 24), GELAP, [0, 0, 1.2], [PI / 2, 0, 0]),
    ...[-1.15, -1.6, -2.05].map((y, i) => bagian(cincin(1.18 - i * 0.2, 0.09, 22, 5), KUSAM, [0, y, 0], [PI / 2, 0, 0], [1, 0.8, 1], true)), bagian(tabung(0.34, 0.44, 1.5, 10), BESI, [0, 2.5, -0.1]), ...[2.1, 2.45, 2.8].map((y) => bagian(cincin(0.46, 0.1, 14, 5), KROM, [0, y, -0.1], [PI / 2, 0, 0], 1, true)),
    // Bahu dari pelat bertumpuk, dan kerah tinggi.
    ...[-1, 1].flatMap((s) => [bagian(bola(0.95, 14), ENAMEL, [s * 1.75, 1.15, 0], [0, 0, s * -0.35], [1.15, 0.7, 0.9], true), bagian(bola(0.7, 12), KUSAM, [s * 2.25, 0.75, 0], [0, 0, s * -0.5], [1, 0.6, 0.9], true), bagian(kotak(0.7, 0.9, 0.12), ENAMEL, [s * 0.55, 1.85, 0.85], [-0.35, 0, s * 0.5])]),
    ...[-0.9, 0.9].map((x) => bagian(kotak(0.3, 3.4, 0.4), BESI, [x, 0.6, -1.4]))), 'logam', badan);
  const inti = bahanNyala({ color: 0x201008 }), bolaInti = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 12), inti); bolaInti.position.set(0, 0, 1.15); badan.add(bolaInti);
  /** Dua daun pintu dada. Terbuka cuma waktu dia tertidur. */
  const pintu = [-1, 1].map((s) => { const q = grupBaru(badan, s * 1.05, 0, 1.36); pasang(gabung(bagian(new THREE.CylinderGeometry(1, 1, 0.16, 18, 1, false, s > 0 ? 0 : PI, PI), ENAMEL, [-s * 1.05, 0, 0], [PI / 2, 0, 0]), bagian(kotak(0.12, 1.1, 0.14), KUNING, [-s * 0.18, 0, 0.1])), 'logam', q); return q; });

  // Kepala: porselen retak, satu lampu bundar, dan topi dari pelat yang dilipat.
  const kepala = grupBaru(badan, 0, 2.9, 0), topi = grupBaru(kepala, 0, 2.55, -0.1);
  pasang(gabung(bagian(bola(1.62, 24), ENAMEL, [0, 1.35, 0], NOL, [1, 1.12, 0.95], true), bagian(new THREE.CylinderGeometry(1.42, 1.5, 0.9, 26, 1, true), KROM, [0, 1.35, 1.25], [PI / 2, 0, 0], 1, true), bagian(cincin(1.44, 0.17, 30, 8), KUNING, [0, 1.35, 1.7], NOL, 1, true),
    // Pipinya dibaut, dagunya pelat kecil. Tidak ada mulut.
    ...[-1, 1].flatMap((s) => [bagian(bola(0.16, 6), KROM, [s * 1.5, 0.75, 0.5]), bagian(bola(0.16, 6), KROM, [s * 1.5, 1.95, 0.5]), bagian(tabung(0.42, 0.42, 0.35, 14), KUSAM, [s * 1.62, 1.35, 0], [0, 0, PI / 2], 1, true)]), bagian(kotak(0.9, 0.35, 0.5), KUSAM, [0, -0.3, 0.85], [0.3, 0, 0]),
    ...[[0.55, 2.55, 1.02, 0.5, 0.7], [0.85, 2.3, 1.1, -0.4, 0.6], [1.12, 2, 1, 0.7, 0.55]].map(([x, y, z, r, l]) => bagian(kotak(0.05, l!, 0.05), GELAP, [x!, y!, z!], [-0.5, 0, r!]))), 'logam', kepala);
  pasang(gabung(bagian(new THREE.CylinderGeometry(1.62, 1.35, 1.35, 7, 1, false, -PI * 0.5, PI), ENAMEL, [0, 0.55, 0.05], [0.1, 0, 0], [1, 1, 0.75]), bagian(new THREE.CylinderGeometry(1.42, 1.42, 0.3, 14, 1, false, -PI * 0.55, PI * 1.1), KUNING, [0, 0.02, 0.05], [0.1, 0, 0], [1, 1, 0.78]),
    ...[-1, 1].map((s) => bagian(kotak(1.5, 0.95, 0.12), ENAMEL, [s * 1.45, 0.42, -0.55], [0, s * 1.15, s * -0.12])), bagian(tabung(0.32, 0.32, 0.12, 16), nyala(0xffb050, 1.4), [0, 0.72, 1.35], [PI / 2, 0, 0], 1, true)), 'polos', topi);
  const m = mata(1.38, 0xffb24a, 0xcfc3ad); m.m.position.set(0, 1.35, 1.72); kepala.add(m.m);

  // Gaun: enam belas helai sobek, panjangnya tidak ada yang sama.
  const HELAI = 16, BARIS = 9, sobek = Array.from({ length: HELAI }, (_, i) => ({ u: i / HELAI * PI * 2 + ac() * 0.15, l: 4.6 + ac() * 3.4, r: 2 + ac() * 1.1, f: ac() * 6, lebar: 0.25 + ac() * 0.09, w: 0.8 + ac() * 0.25 })), putihKain = new THREE.Color(0xe2d6c0), noda = new THREE.Color(0x6f5139);
  const helai = sobek.map((s, h) => { const q = kain(3, BARIS, (i, j) => putihKain.clone().multiplyScalar(s.w).lerp(noda, mulus(0.45, 1.05, j / (BARIS - 1) + (i === 1 ? 0 : 0.1) + (h % 3) * 0.05))); pasang(q.g, 'polos', badan); return q; });

  // Enam lengan setipis kaki laba-laba. Tiap lengan dua tulang, sikunya dihitung dari letak tangannya.
  const banyak = (geo: THREE.BufferGeometry, n: number) => { const t = new THREE.InstancedMesh(geo, (badan.children[0] as THREE.Mesh).material, n); for (let i = 0; i < n; i++) t.setColorAt(i, new THREE.Color(1, 1, 1)); t.frustumCulled = false; t.castShadow = true; badan.add(t); return t; };
  const tulang = banyak(gabung(bagian(tabung(0.11, 0.19, 1, 8), ENAMEL, [0, 0.5, 0], NOL, 1, true), bagian(tabung(0.05, 0.05, 0.94, 5), KROM, [0.2, 0.5, -0.1])), 12), sendi = banyak(gabung(bagian(bola(0.3, 10), KROM, NOL, NOL, 1, true), bagian(tabung(0.2, 0.2, 0.72, 8), KUNING, NOL, [PI / 2, 0, 0], 1, true)), 6);
  const tangan = banyak(gabung(bagian(bola(0.32, 10), ENAMEL, [0, 0.1, 0], NOL, [1, 1.3, 0.6], true), ...[-0.55, -0.18, 0.18, 0.55].map((r) => bagian(tabung(0.035, 0.075, 1.15, 5), KROM, [r * 0.75, 0.9, 0.05], [0.15, 0, -r * 0.8]))), 6);
  const suntikan = [0, 1].map(() => { const q = grupBaru(badan); pasang(gabung(bagian(tabung(0.05, 0.02, 2.4, 6), KROM, [0, -2.7, 0]), bagian(tabung(0.4, 0.14, 0.4, 12), KROM, [0, -1.35, 0]), bagian(tabung(0.42, 0.42, 1.9, 14), nyala(0xbfe4ff, 1.1), [0, -0.25, 0], NOL, 1, true), bagian(cincin(0.5, 0.09, 16, 5), ENAMEL, [0, 0.7, 0], [PI / 2, 0, 0]), bagian(tabung(0.1, 0.1, 1.2, 6), KROM, [0, 1.2, 0]), bagian(tabung(0.42, 0.42, 0.14, 12), ENAMEL, [0, 1.8, 0])), 'polos', q); return q; });
  const gulung = grupBaru(badan); pasang(gabung(bagian(tabung(0.85, 0.85, 1.3, 20), KAIN, NOL, NOL, 1, true), ...[-1, 1].flatMap((s) => [0.65, 0.4].map((r) => bagian(cincin(r, 0.06, 16, 4), KUSAM, [0, s * 0.65, 0], [PI / 2, 0, 0])))), 'polos', gulung);
  const juntai = kain(2, 8, (_, j) => putihKain.clone().lerp(noda, j / 16)); pasang(juntai.g, 'polos', badan);
  const lentera = grupBaru(badan), api = bahanNyala({ color: 0xffb24a }); pasang(gabung(bagian(cincin(0.4, 0.07, 14, 5), KROM, [0, -0.35, 0]), bagian(tabung(0.2, 0.85, 0.6, 12), ENAMEL, [0, -0.95, 0]), ...[0, 1, 2, 3].map((i) => bagian(kotak(0.08, 1.4, 0.08), KROM, [Math.cos(i * PI / 2) * 0.68, -1.9, Math.sin(i * PI / 2) * 0.68])), bagian(tabung(0.75, 0.6, 0.25, 12), ENAMEL, [0, -2.65, 0])), 'polos', lentera);
  const nyalaApi = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), api); nyalaApi.position.y = -1.85; lentera.add(nyalaApi);

  // Ranjang kosong, cuma muncul di akhir.
  const ranjang = grupBaru(g), besi: Kulit = { w: 0xa8a294, k: 0.6, l: 0.6 };
  pasang(gabung(bagian(kotak(13, 0.4, 5), besi), bagian(kotak(12.4, 1, 4.6), { w: 0xd9cfba, k: 0.95 }, [0, 0.65, 0]), bagian(bola(1.3, 14), { w: 0xf0e8d8, k: 0.95, n: 0.06 }, [4.7, 1.5, 0], NOL, [1, 0.42, 1.45], true), ...[-6.5, 6.5].flatMap((x) => [bagian(cincin(2.2, 0.16, 20, 6, PI), besi, [x, 1.4, 0], [0, PI / 2, 0], 1, true), ...[-1.1, 0, 1.1].map((z) => bagian(tabung(0.08, 0.08, 1.9, 6), besi, [x, 2.2, z])), ...[-2.2, 2.2].flatMap((z) => [bagian(tabung(0.16, 0.16, 4.2, 8), besi, [x, -0.6, z]), bagian(tabung(0.4, 0.4, 0.2, 12), BESI, [x, -2.8, z], [PI / 2, 0, 0])])])), 'polos', ranjang);
  const selimut = kain(12, 7, (i, j) => new THREE.Color(0x71858a).lerp(putihKain, i > 9 ? 0.85 : (i + j) % 4 ? 0 : 0.12)); pasang(selimut.g, 'polos', ranjang);

  const o = new THREE.Object3D(), T = Array.from({ length: 6 }, () => new V()), S = new V(), D = new V(), N = new V(), E = new V(), P = new V(), Q = new V(), ATAS = new V(0, 1, 0), bidik = new THREE.Vector2();
  const siap = { jarum: 0, perban: 0, lampu: 0 } as Partial<Record<JenisBahaya, number>>, pukul = { jarum: 0, perban: 0, lampu: 0 } as Partial<Record<JenisBahaya, number>>;
  let tatap = 0, buka = 1;
  const ulurkan = (i: number, x: number, y: number, z: number) => T[i]!.set(x, y, z);
  /** Batang dari a ke b. */
  const batang = (t: THREE.InstancedMesh, i: number, a: THREE.Vector3, b: THREE.Vector3) => { o.position.copy(a); D.subVectors(b, a); const l = D.length(); o.quaternion.setFromUnitVectors(ATAS, D.divideScalar(l || 1)); o.scale.set(1, l, 1); o.updateMatrix(); t.setMatrixAt(i, o.matrix); };
  function gambarLengan() {
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? 1 : -1, H = T[i]!; S.set(s * (1.9 - (i >> 1) * 0.3), 1.1 - (i >> 1) * 0.75, i > 3 ? 0.5 : 0);
      D.subVectors(H, S); const l = Math.min(D.length(), TULANG * 1.98); D.normalize(); H.copy(S).addScaledVector(D, l);
      N.set(s * 0.8, i > 3 ? -0.1 : 0.75, -0.55).addScaledVector(D, -(D.x * s * 0.8 + D.y * (i > 3 ? -0.1 : 0.75) - D.z * 0.55)).normalize(); E.copy(S).addScaledVector(D, l / 2).addScaledVector(N, Math.sqrt(Math.max(0, TULANG * TULANG - l * l / 4)));
      batang(tulang, i * 2, S, E); batang(tulang, i * 2 + 1, E, H); o.position.copy(E); o.scale.setScalar(1); o.updateMatrix(); sendi.setMatrixAt(i, o.matrix);
      D.subVectors(H, E).normalize(); o.position.copy(H); o.quaternion.setFromUnitVectors(ATAS, D); o.updateMatrix(); tangan.setMatrixAt(i, o.matrix);
    }
    for (const t of [tulang, sendi, tangan]) t.instanceMatrix.needsUpdate = true;
  }
  return {
    grup: g, ulang() { tatap = 0; buka = 1; ranjang.visible = false; },
    gambar({ d, b, dt, w, k, denyut, rehat, marah, muncul, mati, tanda, tenang }) {
      const hidup = mati ? 0 : 1, bar = (k - 2) * PI / 3, ayun = Math.cos(bar) * (1 - rehat * 0.55) * (mati ? Math.exp(-mati * 1.2) : 1), lelap = Math.max(rehat, mulus(3.2, 4.6, mati)), gemetar = tenang ? 0 : marah * (1 - rehat) * hidup;
      for (const j of ['jarum', 'perban', 'lampu'] as const) { let s = 0, p = 0; for (const h of d.bahaya) if (h.jenis === j && h.tampil && hidup) { const q = k - h.t; s = Math.max(s, mulus(-h.aba, -h.aba + 1, q) * (1 - mulus(h.lama, h.lama + 0.8, q))); p = Math.max(p, mulus(-0.25, 0, q) * (1 - mulus(h.lama, h.lama + 0.8, q))); } siap[j] = s; pukul[j] = p; }
      const jr = siap.jarum!, jp = pukul.jarum!, pr = siap.perban!, pp = pukul.perban!, lp = siap.lampu!;

      // Yang gelisah dicari. Tenang: dia menyapu kiri kanan dan melewatkanmu. Marah: lurus ke arahmu.
      const a = d.amarah, mau = !a || !hidup ? 0 : a.tingkat === 'Tenang' ? a.nilai / 160 : a.tingkat === 'Panas' ? 0.85 : 1; tatap += (mau * (1 - rehat) - tatap) * (1 - Math.exp(-dt * 3));
      const cari = Math.sin(k * PI / 6 + 0.6) + 0.35 * Math.sin(k * PI / 4.5), dx = campur(cari * 15, d.x - b.x, tatap), dy = campur(-4 + Math.sin(k * PI / 9) * 5, d.y - b.y, tatap);
      badan.position.set(b.x + ayun * 0.9, b.y - rehat * 1.1 + gemetar * Math.sin(w * 41) * 0.05, -b.z); badan.rotation.set(rehat * 0.16 + mulus(0.6, 1.6, mati) * 0.22, jepit(dx * 0.012, 0.22), ayun * 0.075);
      const angguk = lelap * (0.5 + 0.13 * Math.sin(bar) + 0.1 * Math.max(0, Math.sin(bar * 2)) ** 6);
      kepala.rotation.set(jepit(-dy * 0.03, 0.35) * (1 - lelap) + angguk + mulus(0.6, 1.8, mati) * 0.25, jepit(dx * 0.036, 0.6) * (1 - lelap), (campur(0.3 * Math.sin(k * PI / 6), -Math.sign(d.x - b.x || 1) * 0.3, tatap) + gemetar * Math.sin(w * 53) * 0.025) * (1 - lelap) + lelap * 0.2);
      topi.rotation.z = -kepala.rotation.z * 0.12 + rehat * 0.08;

      // Fase dua: kelopaknya turun sendiri di akhir tiap bar, lalu dipaksa terbuka lagi.
      const kantuk = marah * 0.45 * mulus(0.2, 1, Math.sin(k * PI / 3 + 0.4)); buka = campur(buka, (lelap > 0.5 ? (mati ? 0 : 0.06 + 0.07 * Math.max(0, Math.sin(bar))) : campur(0.78, 0.95, tatap) - kantuk) * muncul, 1 - Math.exp(-dt * (lelap > 0.5 ? 3.5 : 9)));
      const padam = 1 - mulus(4.4, 5.2, mati), u = m.u; u.kelopak.value.setHex(0xcfc3ad).multiplyScalar(0.25 + 0.75 * padam); u.buka.value = buka; u.miring.value = 0; u.lihat.value.set(jepit(dx * 0.05, 0.75) * (1 - lelap), campur(jepit(dy * 0.05, 0.6), -0.7, lelap)); u.warna.value.copy(HANGAT).lerp(DEMAM, Math.min(1, tatap * 0.75 + marah * 0.35) * (1 - lelap)); u.terang.value = (1.5 + 0.35 * denyut + tatap) * muncul * padam * (1 - lelap * 0.35);

      // Pintu dada: tertutup rapat selama terjaga, cuma segaris cahaya yang bocor.
      const lega = rehat * hidup; pintu.forEach((q, i) => { q.rotation.y = (i ? 1 : -1) * lega * 2.2; }); const detak = lega * (1.6 + 1.6 * denyut); inti.color.setRGB(0.1 + 2 * detak, 0.05 + 1.35 * detak, 0.03 + 0.62 * detak);

      // Gaun menyapu terlambat di belakang ayunannya.
      helai.forEach((q, h) => {
        const s = sobek[h]!; for (let j = 0; j < BARIS; j++) for (let i = 0; i < 3; i++) {
          const t = j / (BARIS - 1), sisi = i - 1, uu = s.u + sisi * s.lebar * (1 - mulus(0.35, 1, t) * 0.62), telat = Math.cos(bar - t * 1.3) * hidup, gel = Math.sin(w * 1.9 + s.f - t * 3.6) * 0.42 * t, r = 0.72 + s.r * t ** 0.75 + gel + (sisi ? 0 : 0.1);
          q.taruh(i, j, Math.cos(uu) * r - (telat - ayun) * 1.5 * t, -2.5 - s.l * t * (1 - 0.06 * sisi * Math.sin(s.f)) - (sisi ? 0 : 0.35 * t), Math.sin(uu) * r * 0.75 + t * t * 0.9);
        } q.selesai();
      });

      // Tangan: diam di pangkuan, dan yang memegang alat bergerak lebih dulu dari serangannya.
      const napas = Math.sin(bar * 2) * 0.15, L = lega, turun = mulus(0, 1.2, mati), kerja = (1 - L) * hidup;
      ulurkan(0, -campur(5.4 + lp * 0.6, 4.6, L), (campur(0.6, -3.6, L) + lp * 5 * kerja) + napas, 2.2 + lp * 2.4); ulurkan(1, campur(5, 4.4, L) - jr * 0.6, campur(2.6, -3.4, L) + jr * 3.2 * kerja - jp * 6.4 * kerja, 2 + jp * 2);
      ulurkan(2, -campur(5.6, 4, L) + jr * 0.5, campur(-1.9, -5, L) + jr * 3.4 * kerja - jp * 4.2 * kerja, 2.2 + jp * 2); ulurkan(3, campur(5.2, 3.8, L) + pr * 1.4 + pp * 1.6, campur(-1.7, -5, L) + pr * 1.6 * kerja + napas, 2.4 + pr);
      ulurkan(4, -campur(0.55, 1.9, L) - pp * 5, campur(-2.7, -5.6, L) - napas, campur(2.7, 1.6, L)); ulurkan(5, campur(0.55, 1.9, L), campur(-3, -5.6, L) - napas, campur(2.9, 1.6, L));

      // Kalah: ranjangnya datang, selimutnya ditarik pelan sampai bantal, ditepuk dua kali, lalu lampunya padam.
      ranjang.visible = mati > 0;
      if (mati) {
        const datang = mulus(0.2, 1.7, mati), tarik = mulus(1.8, 3.4, mati), tepuk = Math.abs(Math.sin(mulus(3.4, 4.4, mati) * PI * 2)) * 0.5;
        badan.position.y = campur(b.y, 0, datang); badan.position.x = campur(b.x, 0, datang); ranjang.position.set(campur(-34, 0, datang), -11.2, -b.z + 7.5);
        for (let j = 0; j < 7; j++) for (let i = 0; i < 12; i++) { const x = -6 + i / 11 * (0.6 + tarik * 8.8), v = j / 6 * 2 - 1, tepi = Math.abs(v); selimut.taruh(i, j, x, 1.5 + (1 - tepi ** 4) * 0.35 - Math.max(0, tepi - 0.75) * 4.6 + Math.sin(x * 1.7 + j * 1.3) * 0.08 + (i > 9 ? 0.18 + (1 - tarik) * tarik * 3 : 0), v * 2.75); } selimut.selesai();
        for (const i of [4, 5] as const) { P.set(ranjang.position.x + campur(-5.4, 3.4, tarik), ranjang.position.y + 2 + tepuk + (1 - tarik) * tarik * 2.5, ranjang.position.z + (i > 4 ? 1.4 : -0.8)); badan.updateMatrixWorld(); badan.worldToLocal(P); T[i]!.lerp(P, mulus(0.9, 1.8, mati)); }
        for (let i = 0; i < 4; i++) T[i]!.lerp(Q.set((i % 2 ? 1 : -1) * (3.6 + (i >> 1)), -3.4 - (i >> 1), 1), turun);
      }
      gambarLengan();
      const reda = 1 - turun; suntikan.forEach((q, i) => { q.position.copy(T[i + 1]!); q.position.z += 0.4; q.rotation.set(-0.35 - jp * 0.5, 0, (i ? -1 : 1) * (0.35 - jr * 0.35)); q.scale.setScalar(Math.max(0.001, 1.15 * reda)); });
      gulung.position.copy(T[3]!); gulung.position.y -= 0.7; gulung.rotation.y = k * 0.4 + pp * 6; gulung.scale.setScalar(Math.max(0.001, reda));
      for (let j = 0; j < 8; j++) for (let i = 0; i < 2; i++) { const t = j / 7; juntai.taruh(i, j, T[3]!.x - 0.85 + Math.sin(w * 1.6 - t * 3) * 0.7 * t - ayun * t, T[3]!.y - 0.15 - i * 1.1 * reda - t * 4.2 * reda, T[3]!.z + 0.3 + t * 0.8); } juntai.selesai();
      lentera.position.copy(T[0]!); lentera.rotation.z = ayun * 0.2 - badan.rotation.z; const terangApi = padam * muncul * (0.8 + 0.25 * denyut + lp * 0.6); api.color.setRGB(2.4 * terangApi, 1.45 * terangApi, 0.55 * terangApi);

      rel.position.set(0, REL, -b.z - 1.6); kereta.position.set(badan.position.x - ayun * 1.4, REL, -b.z - 1.6); badan.updateMatrixWorld();
      tali.forEach((q, i) => { S.set((i ? 1 : -1) * 0.9, 1.9, -1.4); badan.localToWorld(S); g.worldToLocal(S); E.copy(kereta.position); E.x += i ? 1.1 : -1.1; E.y -= 1.3; q.position.copy(S); D.subVectors(E, S); q.scale.set(1, D.length(), 1); q.quaternion.setFromUnitVectors(ATAS, D.normalize()); });

      // Cahaya: lentera, inti waktu rehat, dan sorot matanya yang mencari.
      m.m.getWorldPosition(P); const zm = -P.z; tanda.cahaya(P.x, P.y, zm - 0.6, 7 + tatap * 3, 0xffa850, (0.22 + 0.3 * tatap) * buka * muncul * padam);
      lentera.getWorldPosition(Q); tanda.cahaya(Q.x, Q.y - 2.7, -Q.z - 0.5, 7, 0xffb860, 0.4 * terangApi);
      if (lega > 0.02) { bolaInti.getWorldPosition(E); tanda.cahaya(E.x, E.y, -E.z - 1, 9, 0xffd08a, lega * (0.55 + 0.35 * denyut)); }
      if (hidup) { bidik.set(b.x + dx, b.y + dy); const zd = 9, kuat = (0.22 + 0.5 * tatap) * buka * muncul * (1 - lelap) * (1 - lp * 0.5); tanda.tambah(RUPA.sorot, (P.x + bidik.x) / 2, (P.y + bidik.y) / 2, (zm + zd) / 2, [3.6 - tatap * 1.2, 0, 0], [(P.x - bidik.x) / 2, (P.y - bidik.y) / 2, (zm - zd) / 2], { w: tatap > 0.6 ? 0xff9a50 : 0xffd9a0, kuat, r: 0, ciut: 0.3 }); }
    },
  };
}
