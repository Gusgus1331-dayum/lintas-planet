// Fobos: bulan kecil yang kasar dan ngotot. Kawah besar di pelipis, dan bekas tembakan Deimos sebelas tahun lalu yang ditambal pelat.
// Dua tinjunya melayang lepas. Waktu Deimos tumbang, dia memungut meriamnya dan memegangnya terbalik.
import * as THREE from 'three';
import { bahanNyala } from '../../bahan.ts';
import { campur, grupBaru, jepit, mata, rontok } from '../../boneka.ts';
import type { Boneka, Pasang } from '../../boneka.ts';
import { BESI, KARAT, NOL, PI, bagian, batu, bola, bubut, cincin, gabung, kotak, tabung } from '../../rakit.ts';
import type { Kulit } from '../../rakit.ts';
import { mulus } from '../../tanda.ts';
import { TERBANG, UKURAN, bidik, letakTinju, meriam, tinju } from '../bahaya/penjaga.ts';

export function fobos(pasang: Pasang): Boneka {
  const g = new THREE.Group(), badan = grupBaru(g), emas: Kulit = { w: 0xe0a040, k: 0.5, l: 0.6, n: 0.15 }, merah: Kulit = { w: 0xa8402a, k: 0.7, l: 0.3, n: 0.15 }, gelap: Kulit = { w: 0x4a2418, k: 1 };
  pasang(gabung(bagian(batu(3.3, 77, 0.34, 4, [1.14, 1, 0.98]), { w: 0xa85a3c, k: 0.95, n: 0.12 }), ...[[-2.6, -1.5, 1.7, 0.7], [1.2, -2.6, 1.8, 0.6], [2.9, -0.9, 1.6, 0.55], [-2.2, 2.2, 1.4, 0.5]].map(([x, y, z, r]) => bagian(bola(r!, 12), gelap, [x!, y!, z!], NOL, 1, true))), 'batu', badan);
  // Kawah Stickney, dengan bara di dasarnya.
  const kawah = grupBaru(badan, 1.9, 2.1, 1.7); kawah.lookAt(new THREE.Vector3(5, 6.2, 6)); pasang(bagian(bubut([[-0.5, 0], [-0.35, 0.9], [0.25, 1.35], [0.42, 1.6], [0.1, 1.95], [-0.6, 2.1]], 26), { w: 0x7c3c28, k: 1 }, NOL, NOL, 1, true), 'batu', kawah);
  const bara = bahanNyala(), isi = new THREE.Mesh(new THREE.CircleGeometry(0.85, 24), bara); isi.position.z = -0.1; kawah.add(isi);
  // Tambalan bekas tembakan, retaknya masih menyala.
  const luka = bahanNyala(); badan.add(new THREE.Mesh(gabung(...[[0, 0, 0.5], [0.5, 0.9, -0.5], [-0.3, -1, -0.2]].map(([x, y, r]) => bagian(kotak(0.14, 1.6, 0.2), BESI, [-3 + x! * 0.5, 0.4 + y!, 2.05 - Math.abs(y!) * 0.2], [0, -0.9, r!]))), luka));
  pasang(gabung(bagian(kotak(1.5, 1.2, 0.2), KARAT, [-2.75, 0.5, 2.3], [0, -0.85, 0.2]), ...[-1, 1].flatMap((s) => [-1, 1].map((t) => bagian(bola(0.13, 8), emas, [-2.75 + s * 0.42, 0.5 + t * 0.42 + s * 0.08, 2.4 + s * 0.5])))), 'karat', badan);
  // Pelat rahang, dua pendorong di punggung.
  pasang(gabung(bagian(new THREE.CylinderGeometry(3.5, 3.1, 1.3, 20, 1, true, -1, 2), BESI, [0, -1.9, 0.25], NOL, 1, true), ...[-2, -1, 0, 1, 2].map((i) => bagian(kotak(0.42, 0.62, 0.3), emas, [Math.sin(i * 0.3) * 3.45, -1.55, 0.25 + Math.cos(i * 0.3) * 3.45], [0, i * 0.3, 0])),
    ...[-1, 1].map((s) => bagian(tabung(0.6, 1, 2, 14), BESI, [s * 2, -1.2, -3], [PI / 2 + 0.3, 0, s * 0.3], 1, true))), 'logam', badan);
  const m = mata(1.35, 0xff7a24, 0x7c3c28); m.m.position.set(0, 0.35, 3.55); badan.add(m.m); pasang(bagian(cincin(1.4, 0.2, 28, 8), BESI, [0, 0.35, 3.45], NOL, 1, true), 'logam', badan);
  const alis = grupBaru(badan, 0, 1.75, 3.7); pasang(gabung(...[-1, 1].map((s) => bagian(kotak(1.7, 0.5, 0.6), merah, [s * 0.78, 0, 0], [0, 0, s * 0.32]))), 'logam', alis);
  const tangan = [-1, 1].map((s) => { const q = grupBaru(g); pasang(tinju(), 'logam', q); return { s, q, tada: 0 }; }), pinjam = grupBaru(g); pasang(meriam(), 'logam', pinjam);
  let arah = 0, tarik = 0; const v = new THREE.Vector3();
  return {
    grup: g, ulang() { arah = tarik = 0; badan.position.set(0, 0, -150); badan.rotation.set(0, 0, 0); badan.scale.setScalar(UKURAN.fobos); alis.position.copy(alis.userData.asal); for (const t of tangan) { t.q.position.set(t.s * 6, 0, -150); t.q.userData.asal = null; } pinjam.visible = false; pinjam.userData.asal = null; },
    gambar({ d, b, dt, w, k, denyut, rehat, marah, muncul, mati, tanda, tenang }) {
      const hidup = mati ? 0 : 1, saudara = d.kembar && [d.bos, d.kembar].find((q) => q && q !== b), sendiri = hidup && !d.kembar && b.fase > 0, halus = 1 - Math.exp(-dt * 12), ngamuk = rehat * (saudara ? 1 : 0);
      let pukul = 0, tahan = 0; const sibuk = [false, false];
      if (hidup) for (const h of d.bahaya) if (h.jenis === 'hantam' && h.tampil) { const q = k - h.t; if (q < 0.8) sibuk[h.id % 2 ? 1 : 0] = true; if (q < 0) tahan = Math.max(tahan, mulus(-h.aba, -TERBANG, q) * (q < -TERBANG ? 1 : 0)); if (q > -TERBANG) pukul = Math.max(pukul, Math.exp(-(q + TERBANG) * 3)); }
      // Waktu bertengkar mereka saling hadap. Waktu sendirian dia menengok ke tempat saudaranya biasa ada.
      arah = campur(arah, saudara && rehat > 0.3 ? Math.sign(saudara.x - b.x || 1) * 1.05 : sendiri && rehat > 0.3 ? 0.9 * Math.sin(w * 0.9) : jepit((d.x - b.x) * 0.025, 0.4), halus); tarik = campur(tarik, tahan, halus);
      if (!mati) {
        badan.position.set(b.x, b.y + denyut * 0.45 * (1 - rehat) + Math.sin(w * 2.2) * 0.25 - rehat * (saudara ? 0 : 1.3) + (1 - muncul) * 5, -b.z - tarik * 1.4 + pukul * 1.6); badan.rotation.set(jepit((b.y - d.y) * 0.02, 0.25) + pukul * 0.16 + (sendiri ? rehat * 0.25 : 0), arah, Math.sin(k * PI) * 0.06 + ngamuk * Math.sin(w * 24) * (tenang ? 0.01 : 0.035));
        badan.scale.set(UKURAN.fobos * (1 + 0.04 * denyut), UKURAN.fobos * (1 - 0.04 * denyut), UKURAN.fobos);
      } else { badan.position.set(b.x + Math.sin(mati * 2) * 2, b.y + mati * 1.5 - 5 * mati * mati, -b.z - mati * 5); badan.rotation.set(mati * 0.9, arah, mati * 1.3); if (mati > 0.3) rontok(alis, 2, mati - 0.3); }
      badan.visible = mati < 4; badan.updateMatrix();
      m.u.buka.value = mati ? Math.max(0.06, 0.6 - mati) : (sendiri && rehat > 0.5 ? 0.38 : 0.72 + tarik * 0.25) * muncul * (Math.sin(w * 1.1) > 0.992 ? 0.1 : 1); m.u.miring.value = 0; m.u.terang.value = (1.3 + 0.5 * denyut) * muncul * (mati ? Math.max(0, 1 - mati * 0.6) : 1); m.u.lihat.value.set(rehat > 0.5 ? 0.3 * Math.sin(w * 5) : jepit((d.x - b.x) * 0.05, 0.8), jepit((d.y - b.y) * 0.05, 0.7));
      if (!mati) { alis.position.y = 1.75 - tarik * 0.25 + ngamuk * 0.18 * Math.sin(k * PI * 4) + (sendiri ? rehat * 0.35 : 0); alis.rotation.z = Math.sin(k * PI / 2) * 0.05; }
      bara.color.setRGB(3, 0.9, 0.2).multiplyScalar(hidup * (0.25 + 0.6 * denyut + marah * 0.4)); luka.color.setRGB(3, 0.7, 0.25).multiplyScalar(hidup * (0.3 + 0.5 * denyut + ngamuk * 0.6));
      v.set(1.9, 2.1, 2.6).applyMatrix4(badan.matrix); if (hidup) tanda.cahaya(v.x, v.y, -v.z, 4, 0xff8a30, 0.2 + denyut * 0.3);
      tangan.forEach((t, i) => {
        t.q.visible = mati < 3 && !sibuk[i]; const [x, y, z] = letakTinju(b, t.s);
        if (mati) { t.q.userData.asal ??= t.q.position.clone(); rontok(t.q, i * 4 + 1, mati); return; }
        const acung = ngamuk * Math.abs(Math.sin(k * PI + i * PI / 2)); v.set(x + t.s * (1 - muncul) * 14, y + Math.sin(k * PI + i * PI) * 0.6 * (1 - rehat) + acung * 3 - (sendiri ? rehat * 3 : 0), -(z + tarik));
        if (sibuk[i]) t.q.position.copy(v); else t.q.position.lerp(v, b.keadaan === 'datang' ? 1 : halus); t.q.scale.setScalar(UKURAN.fobos); t.q.rotation.set(-acung * 0.6, arah * 0.6, t.s * -0.2 + acung * 0.3 * Math.sin(w * 16));
      });
      // Meriam pinjaman, dijunjung terbalik.
      pinjam.visible = (!!sendiri || !!pinjam.userData.asal) && mati < 3; if (sendiri) {
        const l = d.bahaya.find((h) => h.jenis === 'laras' && h.tampil && k - h.t < h.lama), q = l ? k - l.t : -9, a = bidik(b, l ? l.xs[0]! : b.x + Math.sin(w) * 8, l ? 0 : 4), hentak = q >= 0 ? Math.exp(-q * 4) : 0;
        pinjam.position.set(a.p[0], a.p[1], -a.p[2] - hentak * 3); pinjam.scale.setScalar(UKURAN.fobos); pinjam.rotation.set(campur(pinjam.rotation.x, a.rx, halus), campur(pinjam.rotation.y, a.ry, halus), PI + Math.sin(w * 3) * 0.12);
      } else if (mati && pinjam.visible) rontok(pinjam, 9, mati); if (sendiri) (pinjam.userData.asal ??= new THREE.Vector3()).copy(pinjam.position);
    },
  };
}
