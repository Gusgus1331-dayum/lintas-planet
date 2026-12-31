import * as THREE from 'three';
import { BESAR, grupBaru, jepit, mata } from '../../boneka.ts';
import type { Boneka, Pasang } from '../../boneka.ts';
import { NOL, bagian, batu } from '../../rakit.ts';

export function komando(pasang: Pasang): Boneka {
  const g = new THREE.Group(), badan = grupBaru(g); badan.scale.setScalar(BESAR);
  pasang(bagian(batu(3.6, 77, 0.3, 3), { w: 0x8a6a50, k: 0.8, l: 0.2 }, NOL, NOL, 1), 'logam', badan);
  const m = mata(1.6, 0xffb040, 0x7a4028); m.m.position.z = 3.6; badan.add(m.m);
  return {
    grup: g, ulang() { badan.position.set(0, 0, 0); badan.rotation.set(0, 0, 0); },
    gambar({ d, b, w, denyut, rehat, muncul, mati }) {
      badan.position.set(b.x, b.y + Math.sin(w) * 0.3 + denyut * 0.3 - mati * mati * 8, -b.z); badan.rotation.set(0, jepit((d.x - b.x) * 0.02, 0.4), mati * 2);
      m.u.buka.value = (rehat > 0.5 ? 0.3 : 0.9) * muncul; m.u.terang.value = 1 + denyut; m.u.lihat.value.set(jepit((d.x - b.x) * 0.05, 0.8), jepit((d.y - b.y) * 0.05, 0.8));
    },
  };
}
