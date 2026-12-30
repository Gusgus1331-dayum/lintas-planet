// Program kartu grafis disiapkan bersamaan. Kalau dibiarkan, tiap program baru disiapkan saat pertama dipakai dan halaman membeku bergantian.
import * as THREE from 'three';

const bidang = new THREE.PlaneGeometry(2, 2).deleteAttribute('normal'); // bidang layar penuh milik Three.js juga tanpa arah permukaan; kalau beda, programnya dianggap lain
const kamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

/** Siapkan bahan layar penuh. Selesai saat semuanya siap dipakai tanpa menunggu. */
export async function panaskan(r: THREE.WebGLRenderer, bahan: THREE.Material[], keLayar = false) {
  const g = new THREE.Group(), t = keLayar ? null : new THREE.WebGLRenderTarget(1, 1), lama = r.getRenderTarget();
  for (const b of bahan) g.add(new THREE.Mesh(bidang, b));
  r.setRenderTarget(t); // program untuk layar dan untuk gambar antara berbeda
  const siap = r.compileAsync(g, kamera);
  r.setRenderTarget(lama);
  await siap; t?.dispose();
}
