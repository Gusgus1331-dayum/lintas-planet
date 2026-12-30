// Semua serangan dan kejadian berketukan di Dunia.bahaya. Letaknya dihitung src/aturan/bahaya.ts, jadi yang terlihat selalu sama dengan yang kena.
import * as THREE from 'three';
import type { Dunia, Kejadian } from '../aturan/simulasi.ts';
import type { IdTempat } from '../data/tipe.ts';
import type { PabrikBahan } from './bahan.ts';

export class Bahaya3D {
  readonly grup = new THREE.Group();
  constructor(_pabrik: PabrikBahan) {}
  aturTempat(_id: IdTempat) {}
  /** Dipanggil tiap frame. d null berarti di menu: semuanya disembunyikan. */
  gambar(_d: Dunia | null, _dt: number) {}
  /** Balasan sekejap saat bahaya muncul, terkunci, mendarat, atau dipantulkan. */
  tanggapi(_k: Kejadian, _d: Dunia) {}
}
