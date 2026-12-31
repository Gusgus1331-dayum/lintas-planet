// Deimos: bulan yang halus, pucat, dan mengantuk. Matanya mengintip lewat teropong, dan dia tidak pernah melihat ke arah Fobos.
// Meriam panjangnya melayang di samping. Waktu Fobos tumbang, dia memungut satu tinjunya dan memukul dengan irama yang salah.
import * as THREE from 'three';
import { bahanNyala } from '../../bahan.ts';
import { campur, grupBaru, jepit, mata, rontok } from '../../boneka.ts';
import type { Boneka, Pasang } from '../../boneka.ts';
import { BESI, NOL, PI, bagian, batu, bola, cincin, gabung, kerucut, kotak, tabung } from '../../rakit.ts';
import type { Kulit } from '../../rakit.ts';
import { UKURAN, bidik, letakTinju, meriam, tinju } from '../bahaya/penjaga.ts';

export function deimos(pasang: Pasang): Boneka {
  const g = new THREE.Group(), badan = grupBaru(g), pucat: Kulit = { w: 0xdcb896, k: 0.95, n: 0.14 }, krem: Kulit = { w: 0xeee0c4, k: 0.6, l: 0.3, n: 0.15 }, emas: Kulit = { w: 0xd8a24a, k: 0.45, l: 0.7, n: 0.15 }, biru: Kulit = { w: 0x46647c, k: 0.7, l: 0.3, n: 0.12 };
  pasang(gabung(bagian(batu(3.6, 31, 0.13, 5, [1.08, 0.94, 1]), pucat), ...[[2.3, 1.4, 2.1, 0.5], [-2.7, -0.8, 1.9, 0.62], [1.5, -2.2, 2.2, 0.42]].map(([x, y, z, r]) => bagian(cincin(r!, 0.13, 18, 6), { w: 0xb08a6c, k: 1 }, [x!, y!, z!], [-y! * 0.25, x! * 0.28, 0], 1, true))), 'batu', badan);
  // Sabuk kuningan, dan topi tidur dari kain layar yang ujungnya berlampu.
  pasang(gabung(bagian(cincin(3.75, 0.2, 40, 6), emas, [0, -1, 0], [PI / 2, 0, 0], [1.06, 1, 1], true), bagian(tabung(2.2, 2.75, 0.6, 24), krem, [0.2, 2.6, 0], [0, 0, -0.1], 1, true), bagian(kerucut(2.2, 2.6, 20), biru, [0.35, 4.1, 0], [0, 0, -0.18], 1, true)), 'polos', badan);
  const ekor = grupBaru(badan, 0.75, 5.1, 0), lampu = bahanNyala(); pasang(bagian(kerucut(0.75, 2.6, 12), biru, [1.05, -0.35, 0], [0, 0, -1.9], 1, true), 'polos', ekor); const puting = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), lampu); puting.position.set(2.35, -0.85, 0); ekor.add(puting);
  // Teropong: tiga cincin yang berputar waktu membidik.
  const m = mata(1.5, 0x9fd8ff, 0xb88f70); m.m.position.set(0, 0.2, 3.85); badan.add(m.m);
  const lensa = [0, 1, 2].map((i) => { const q = grupBaru(badan, 0, 0.2, 3.8 + i * 0.35); pasang(gabung(bagian(cincin(1.62 + i * 0.12, 0.14, 32, 8), i % 2 ? emas : BESI, NOL, NOL, 1, true), ...[0, 1, 2].map((j) => bagian(kotak(0.24, 0.5, 0.24), emas, [Math.sin(j * PI * 2 / 3) * (1.74 + i * 0.12), Math.cos(j * PI * 2 / 3) * (1.74 + i * 0.12), 0], [0, 0, -j * PI * 2 / 3]))), 'logam', q); return q; });
  pasang(gabung(...[-1, 1].map((s) => bagian(tabung(0.5, 0.8, 1.6, 12), BESI, [s * 2.2, -2.7, -1.4], [0.5, 0, s * 0.3], 1, true)), bagian(bola(0.5, 10), emas, [-3.7, -1.3, 0.4], NOL, 1, true)), 'logam', badan);
  const senjata = grupBaru(g), pinjam = grupBaru(g); pasang(meriam(), 'logam', senjata); pasang(tinju(), 'logam', pinjam);
  let arah = 0, buka = 0.5; const v = new THREE.Vector3();
  return {
    grup: g, ulang() { arah = 0; buka = 0.5; badan.position.set(0, 0, -200); badan.rotation.set(0, 0, 0); badan.scale.setScalar(UKURAN.deimos); for (const q of [senjata, pinjam]) { q.position.set(0, 0, -200); q.userData.asal = null; } pinjam.visible = false; },
    gambar({ d, b, dt, w, k, denyut, rehat, muncul, mati, tanda }) {
      const hidup = mati ? 0 : 1, saudara = d.kembar && [d.bos, d.kembar].find((q) => q && q !== b), sendiri = hidup && !d.kembar && b.fase > 0, halus = 1 - Math.exp(-dt * 7);
      const l = hidup ? d.bahaya.filter((h) => h.jenis === 'laras' && h.tampil && k - h.t < h.lama).sort((p, q) => p.t - q.t)[0] : undefined, q = l ? k - l.t : -9, isi = l ? Math.min(1, Math.max(0, 1 + q / l.aba)) : 0, hentak = q >= 0 ? Math.exp(-q * 3) : 0, kunci = q > -1.5 && q < 0;
      // Waktu bertengkar dia membuang muka. Waktu sendirian dia menengok ke tempat Fobos biasa ada.
      arah = campur(arah, saudara && rehat > 0.3 ? -Math.sign(saudara.x - b.x || 1) * 0.75 : sendiri && rehat > 0.3 ? -0.7 : jepit(((l?.xs[0] ?? d.x) - b.x) * 0.018, 0.4), halus);
      if (!mati) { badan.position.set(b.x, b.y + Math.sin(k * PI / 4) * 0.7 - rehat * 0.8 + (1 - muncul) * 6, -b.z - hentak * 2.4); badan.rotation.set(jepit((b.y - d.y) * 0.012, 0.2) - hentak * 0.2 + (sendiri ? rehat * 0.2 : 0), arah, Math.sin(k * PI / 4 + 1) * 0.07); badan.scale.setScalar(UKURAN.deimos * (1 + 0.025 * denyut)); }
      else { badan.position.set(b.x - mati * 1.5, b.y - 2.6 * mati * mati, -b.z - mati * 7); badan.rotation.set(mati * 0.35, arah, mati * 0.6); }
      badan.visible = mati < 4.5; badan.updateMatrix(); ekor.rotation.z = Math.sin(w * 1.6) * 0.14 + hentak * 0.7;
      buka = campur(buka, mati ? 0.05 : (rehat > 0.5 ? 0.24 : kunci ? 1 : 0.42 + isi * 0.4) * muncul, halus); m.u.buka.value = buka; m.u.miring.value = -0.14 * (1 - isi); m.u.terang.value = (1.1 + 0.9 * isi + 0.3 * denyut) * muncul * (mati ? Math.max(0, 1 - mati * 0.5) : 1); m.u.warna.value.setRGB(0.36, 0.72, 1).lerp(v2.setRGB(1, 0.45, 0.12), kunci ? 1 : 0);
      m.u.lihat.value.set(rehat > 0.5 ? 0.5 : jepit(((l?.xs[0] ?? d.x) - b.x) * 0.045, 0.8), rehat > 0.5 ? -0.5 : jepit((d.y - b.y) * 0.04, 0.6));
      lensa.forEach((c, i) => { c.rotation.z = (i % 2 ? -1 : 1) * (isi * PI * 1.3 + w * 0.12); c.position.z = 3.8 + i * (0.3 + 0.35 * isi); });
      lampu.color.setRGB(1.1, 2, 3).multiplyScalar(hidup * (0.35 + 0.65 * denyut)); v.set(3.1, 4.25, 0).applyMatrix4(badan.matrix); if (hidup) tanda.cahaya(v.x, v.y, -v.z, 3.4, 0x9fd8ff, 0.25 + 0.35 * denyut);
      senjata.visible = mati < 3.5; if (!mati) {
        const a = bidik(b, l ? l.xs[0]! : b.x * 0.4, l ? 0 : -2 - rehat * 40), t = l && kunci ? 1 : halus; senjata.position.set(a.p[0], a.p[1] + (1 - muncul) * 8, -a.p[2] - hentak * 5); senjata.scale.setScalar(UKURAN.deimos); senjata.rotation.set(campur(senjata.rotation.x, a.rx, t), campur(senjata.rotation.y, a.ry, t), 0); (senjata.userData.asal ??= new THREE.Vector3()).copy(senjata.position);
      } else if (senjata.userData.asal) rontok(senjata, 3, mati);
      const sibuk = d.bahaya.some((h) => h.jenis === 'hantam' && h.tampil && k - h.t < 0.8); pinjam.visible = (!!sendiri && !sibuk) || (!!mati && !!pinjam.userData.asal && mati < 3);
      if (sendiri) { const [x, y, z] = letakTinju(b, 1); pinjam.position.set(x, y + Math.sin(k * PI / 2) * 0.8 - rehat * 3, -z); pinjam.scale.setScalar(UKURAN.deimos); pinjam.rotation.set(rehat * 0.7, arah, 0.5 + Math.sin(w * 1.3) * 0.2); (pinjam.userData.asal ??= new THREE.Vector3()).copy(pinjam.position); } else if (mati && pinjam.userData.asal) rontok(pinjam, 6, mati);
    },
  };
}
const v2 = new THREE.Color();
