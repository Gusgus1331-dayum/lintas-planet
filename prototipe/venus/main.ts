// Rupa Venus: kabut kuning yang cuma terbuka saat sonar berbunyi, lampion, dan lawan yang bentuknya kapalmu sendiri.
import * as THREE from 'three';
import { LAJU_MAJU } from '../../src/aturan/tetap.ts';
import { bunyi, bunyiTembak } from '../../src/tampilan/suara.ts';
import { mulai } from '../inti/jalan.ts';
import { kotak, polos } from '../inti/panggung.ts';
import type { Rupa } from '../inti/panggung.ts';
import { LAJUR, SURAT, alamatTahu, rumahKini } from './antar.ts';
import { GEMA, dulu, jumlahGema } from './gema.ts';
import { asliTahu } from './penagih.ts';
import { VENUS } from './planet.ts';
import { bekasBunyi, kapanLonceng, loncengAda, sonarNyala } from './sonar.ts';
import { ROMBONGAN, rombongan } from './pasar.ts';

const LANGIT = 0xcfa955, ATAP = 0x8f5a26, LUMUT = 0x5a6b3c, LAMPION = 0xffb54a, KRIM = 0xfff6dc, GELAP = 0x3a2f2a;
const pasang = <T extends THREE.Object3D>(g: THREE.Object3D, m: T, x: number, y: number, z: number): T => { m.position.set(x, y, z); g.add(m); return m; };
const tembus = (w: number, o: number) => new THREE.MeshBasicMaterial({ color: w, transparent: true, opacity: o, depthWrite: false, fog: false, side: THREE.DoubleSide });
const pijar = (m: THREE.Object3D, n: number) => { ((m as THREE.Mesh).material as THREE.MeshLambertMaterial).emissiveIntensity = n; };

let bayangan: THREE.Object3D[] = [], lampuPenagih: THREE.Object3D[] = [];
function seorangPenagih(no: number) {
  if (!no) { bayangan = []; lampuPenagih = []; }
  const g = new THREE.Group(); pasang(g, kotak(2.6, 3.6, 1.4, 0x565a68, 0.1), 0, -0.6, 0); pasang(g, kotak(1.3, 1.2, 1.2, 0xb9a58c, 0.1), 0, 1.8, 0); pasang(g, kotak(2.4, 0.25, 2, GELAP), 0, 2.5, 0); pasang(g, kotak(1.4, 0.7, 1.2, GELAP), 0, 2.9, 0);
  pasang(g, kotak(1.6, 1.1, 0.3, 0xe9dcc0, 0.3), 0, -0.4, 1.1); lampuPenagih.push(pasang(g, kotak(0.6, 0.8, 0.6, LAMPION, 0.5), 1.8, -0.8, 0.8));
  const b = new THREE.Group(); for (const [y, w, h] of [[-0.4, 4.4, 5.6], [3.4, 2.4, 2.6], [4.7, 3.6, 0.5]] as const) pasang(b, new THREE.Mesh(new THREE.PlaneGeometry(w, h), tembus(0x1d1512, 0.75)), 0, y, 0);
  b.position.set(1.4, 0.6, -1.6); b.rotation.z = -0.22; b.visible = false; g.add(b); bayangan.push(b); return g;
}
/** Bentuk Pipit, tapi warnanya habis. Tidak ikut kabut, karena letaknya harus selalu terbaca. */
function tiruan(no: number) {
  const g = new THREE.Group(), w = no ? 0x7f9aa6 : 0xf4f8f4; pasang(g, kotak(1.4, 1.1, 4, w, 0.35), 0, 0, 0); pasang(g, kotak(5.6, 0.22, 1.5, w, 0.35), 0, 0, -0.4); pasang(g, kotak(0.22, 1.4, 1.1, 0x8f8a84, 0.2), 0, 0.9, -1.5);
  for (const s of [-1, 1]) pasang(g, kotak(0.35, 0.35, 0.2, GELAP), s * 0.4, 0.15, 2.05); pasang(g, kotak(0.6, 0.12, 0.2, GELAP), 0, -0.25, 2.05); pasang(g, kotak(6.2, 0.6, 1.2, 0x4a3d34), 0, 0, -1.2);
  g.traverse((x) => { if (!(x instanceof THREE.Mesh)) return; const b = x.material as THREE.MeshLambertMaterial; b.fog = false; b.transparent = true; x.renderOrder = 30; }); g.scale.setScalar(1.8); // digambar sesudah tanda merah, supaya tidak tertutup
  const luar = new THREE.Group(); luar.add(g); return luar;
}

/** Dipanggil sekali. Semua benda dibuat di sini supaya ikut disiapkan di layar memuat. */
const tambah: Rupa['tambah'] = (adegan) => {
  const m = new THREE.Matrix4(), nol = new THREE.Matrix4().makeScale(0, 0, 0), kabut = adegan.fog as THREE.Fog; let dekat = 40, jauh = 180;
  const banyak = (g: THREE.BufferGeometry, b: THREE.Material, n: number) => { const x = new THREE.InstancedMesh(g, b, n); x.frustumCulled = false; for (let i = 0; i < n; i++) x.setMatrixAt(i, nol); adegan.add(x); return x; };
  // Lampion di tali, sepanjang jalan.
  const N = 26, lampion = banyak(new THREE.SphereGeometry(0.8, 8, 6), new THREE.MeshBasicMaterial({ color: LAMPION }), N), tali = banyak(new THREE.BoxGeometry(0.12, 0.12, 20.5), polos(ATAP), N);
  // Lonceng kota di kiri dan kanan, dan lonceng yang jatuh di Gema.
  const lonceng = () => { const g = new THREE.Group(); pasang(g, new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.9, 2.6, 10), polos(0xb98a35, 0.15)), 0, 0, 0); pasang(g, new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.4, 10), polos(0x8a6426, 0.1)), 0, -1.4, 0); adegan.add(g); return g; };
  const kota = [-1, 1].map((s) => { const g = lonceng(); g.position.set(s * 15, 13, -26); return g; }), jatuh = [0, 1, 2].map(lonceng); for (const g of jatuh) g.scale.setScalar(1.7);
  // Tiga rumah untuk Antar Surat. Atapnya di bawah jalur kapal.
  const rumah = LAJUR.map(() => { const g = new THREE.Group(); pasang(g, kotak(5.6, 4, 5, 0xa8814a, 0.1), 0, -11, 0); const a = pasang(g, new THREE.Mesh(new THREE.ConeGeometry(5, 2.6, 4), polos(ATAP)), 0, -7.8, 0); a.rotation.y = Math.PI / 4; const p = pasang(g, kotak(2.6, 2.6, 0.3, LAMPION, 0.1), 0, -10.8, 2.6), sorot = pasang(g, new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3, 24, 12, 1, true), tembus(0xffd24a, 0.4)), 0, 4, 0); adegan.add(g); return { g, p, sorot }; });
  // Permukaan awan asam, dan payung.
  const asam = pasang(adegan, new THREE.Mesh(new THREE.PlaneGeometry(400, 300, 1, 1), new THREE.MeshLambertMaterial({ color: LUMUT, emissive: 0x3d4a22, emissiveIntensity: 0.6, transparent: true, opacity: 0.9 })), 0, -20, -130); asam.rotation.x = -Math.PI / 2;
  const payung = pasang(adegan, new THREE.Mesh(new THREE.ConeGeometry(5.4, 2.6, 8, 1, true), polos(0xd8b27a, 0.25)), 0, 11, -4);
  // Perahu rombongan warga: lampionnya redup sampai mereka mendengar sonarmu.
  const perahu = new THREE.Group(); adegan.add(perahu); pasang(perahu, kotak(3.4, 1, 7, ATAP, 0.15), 0, 0, 0); for (const i of [0, 1, 2]) { pasang(perahu, kotak(1, 1.5, 1, [0xa8814a, 0xd8b27a, 0x8a6426][i]!, 0.2), (i - 1) * 0.7, 1.2, i * 2 - 2); pasang(perahu, new THREE.Mesh(new THREE.SphereGeometry(0.45, 7, 5), polos(0xd8b27a, 0.2)), (i - 1) * 0.7, 2.3, i * 2 - 2); }
  pasang(perahu, kotak(0.2, 4.5, 0.2, ATAP), 0, 2.4, -3.2); const obor = pasang(perahu, new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 6), polos(LAMPION, 0.1)), 0, 5, -3.2); perahu.scale.setScalar(1.5);
  // Sonar: gelang yang melesat ke depan, dua detak di kapal, dan bekas bunyi terakhir.
  const gelang = (r: number, tebal: number) => { const x = new THREE.Mesh(new THREE.RingGeometry(r - tebal, r, 40), tembus(KRIM, 0.8)); x.renderOrder = 11; adegan.add(x); return x; };
  const gema = [0, 1, 2].map(() => gelang(1, 0.05)), detak = [gelang(1, 0.09), gelang(1, 0.09)], bekas = gelang(1.3, 0.16), titik = banyak(new THREE.SphereGeometry(0.7, 6, 5), tembus(KRIM, 0.85), 16); titik.renderOrder = 29;
  // Kaca berembun: menutup layar dari pinggir, tengahnya selalu bersih.
  const embun = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { u: { value: 0.01 } }, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: 'varying vec2 v; uniform float u; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1)))*4375.5); } void main(){ vec2 q = v*vec2(32., 18.), p = floor(q); float d = length(v*vec2(.86, 1.)), t = smoothstep(.42, .3, length(fract(q) - .5)*(1. + h(p)))*step(.55, h(p + 3.)); float a = smoothstep(.55, 1.2, d)*u; gl_FragColor = vec4(vec3(.93, .87, .72) + t*.12, a*(.72 - t*.3)); }' })); embun.frustumCulled = false; embun.renderOrder = 30; adegan.add(embun);
  let ping = -99, pantul = 9, basah = 0;
  return (d, w, tempuh) => {
    const nyala = !!d && sonarNyala(d), id = d?.babak.id, h = 0.06; dekat += ((!d ? 40 : nyala ? 70 : 16) - dekat) * h; jauh += ((!d ? 180 : nyala ? 260 : 92) - jauh) * h; kabut.near = dekat; kabut.far = jauh;
    for (let i = 0; i < N; i++) { const s = i % 2 ? 1 : -1, z = -250 + ((i * 10 + tempuh) % 270); lampion.setMatrixAt(i, m.makeTranslation(s * 20, 7 + Math.sin(w + i) * 0.4, z)); tali.setMatrixAt(i, m.makeTranslation(s * 20, 8.2, z)); } lampion.instanceMatrix.needsUpdate = tali.instanceMatrix.needsUpdate = true;
    const l = d ? kapanLonceng(d.ketuk) : 4, ayun = l <= 0 ? Math.sin(-l * 5) * Math.exp(l * 0.8) : 0; for (const g of kota) { g.visible = !d || loncengAda(d); g.rotation.z = ayun * 0.6; pijar(g.children[0]!, 0.15 + (l <= 0 ? Math.exp(l * 1.5) : 0)); }
    const r = d && id === 'antar' ? rumahKini(d) : null, z = r && d ? -(r.t - d.ketuk) * d.spb * LAJU_MAJU : 0;
    rumah.forEach((o, i) => { o.g.visible = !!r && z > -SURAT.baca * 1.2 * 27; if (!o.g.visible) return; o.g.position.set(LAJUR[i]!, 0, z); const benar = i === r!.benar && alamatTahu(d!); pijar(o.p, benar ? 1.4 : 0.05); o.sorot.visible = benar; });
    const a = d?.serangan.filter((s) => s.id === 'asam' && s.mendarat).at(-1), y = a ? a.y : id === 'pasar' ? -12 : -40; asam.visible = id === 'pasar' || !d; asam.position.y += (y + Math.sin(w * 1.3) * 0.2 - asam.position.y) * (a ? 0.2 : 0.05);
    const rb = d && id === 'pasar' ? rombongan(d) : null; perahu.visible = !!rb; if (rb) { const q = (rb.sampai - d!.ketuk) / ROMBONGAN.lama; perahu.position.set((rb.no % 2 ? 1 : -1) * (rb.ikut ? 11 : 14), Math.max(asam.position.y, -8) + 0.8 + Math.sin(w * 2) * 0.3, -14 - q * 60); perahu.rotation.z = Math.sin(w * 1.6) * 0.07; pijar(obor, rb.ikut ? 1.8 : 0.1); }
    const p = d?.serangan.find((s) => s.id === 'payung' && s.tampil); payung.visible = !!p && d!.ketuk < p.t + p.def.lama; if (p) payung.position.x = p.x + p.geser * Math.max(0, Math.min(p.def.lama, d!.ketuk - p.t));
    const turun = d?.serangan.filter((s) => s.id === 'lonceng' && s.tampil) ?? []; jatuh.forEach((g, i) => { const s = turun[i]; g.visible = !!s; if (s) { const q = Math.max(0, s.t - d!.ketuk); g.position.set(s.x, q > 0 ? 9 + q * 1.2 - Math.max(0, 1 - q) ** 2 * 12 : -6 - (d!.ketuk - s.t) * 14, -40); g.rotation.z = Math.sin(w * 9) * 0.12; } });
    // Bayangan penagih yang asli, selama sonar masih menyala.
    if (id === 'penagih') { const tampak = nyala && asliTahu(d!); bayangan.forEach((b, i) => { b.visible = tampak && !i; }); lampuPenagih.forEach((b, i) => pijar(b, tampak && !i ? 1.6 : 0.3)); }
    const umur = d ? d.ketuk - (d.khas.ping ?? -99) : 99; if (d && d.khas.ping !== undefined && d.khas.ping !== ping) { ping = d.khas.ping; pantul = 0; bunyiTembak(Math.round(d.ketuk * 4), 'stempel', 4); if (!d.khas.senyap) bunyi('aba', 'cincin'); } if (!d) ping = -99;
    // Sonar jadi nada dari akor yang sedang bunyi, lalu dipantulkan kabut dua kali.
    if (d && nyala && umur >= (pantul + 1) * 0.75 && pantul < 2) { pantul++; bunyiTembak(Math.round(d.ketuk * 4), 'stempel', 3 - pantul); }
    gema.forEach((g, i) => { const t = umur - i * 0.22; g.visible = t > 0 && t < 1.8; if (!g.visible) return; const k = 2 + t * 22; g.scale.set(k, k, 1); g.position.set(d!.khas.px!, d!.khas.py!, -t * 70); (g.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - t / 1.8); });
    // Dua, bukan satu. Tidak pernah tepat bersamaan.
    detak.forEach((g, i) => { const t = ((d?.ketuk ?? 0) - i * 0.28) % 1; g.visible = nyala && t > 0; if (g.visible) { const k = 1.2 + t * 1.6; g.scale.set(k, k, 1); g.position.set(d!.x + (i - 0.5) * 0.5, d!.y, 0.5); (g.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - t); } });
    const b = d ? bekasBunyi(d) : null; bekas.visible = !!b && d!.hasil === 'jalan' && Math.hypot(b.x - d!.x, b.y - d!.y) > 2.2; if (b) { bekas.position.set(b.x, b.y, -0.5); bekas.scale.setScalar(1 + Math.sin(w * 4) * 0.12); }
    // Jejak yang akan dilewati Gema: gerakanmu yang belum sampai ke dia.
    let n = 0; if (d && id === 'gema' && d.hasil === 'jalan') for (let g = 0; g < jumlahGema(d); g++) for (let i = 1; i <= 7; i++) { const q = dulu(d, GEMA.tunda[g]! - i * 0.5); m.makeScale(1 - i * 0.09, 1 - i * 0.09, 1 - i * 0.09).setPosition(q.x, q.y + 1, -40 - g * 6); titik.setMatrixAt(n++, m); } titik.count = n; titik.instanceMatrix.needsUpdate = true;
    basah += ((d?.khas.embun ? 1 : 0) - basah) * (d?.khas.embun ? 0.015 : 0.15); (embun.material as THREE.ShaderMaterial).uniforms.u!.value = basah; embun.visible = basah > 0.01 || !d;
  };
};
mulai(VENUS, {
  langit: LANGIT, lantai: 0xb8964c, garis: 0xc9a65a, hiasan: ATAP, kabut: [40, 180], bentukHiasan: new THREE.LatheGeometry([[0, -0.5], [0.45, -0.5], [0.45, 0.12], [0.7, 0.08], [0, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 4, Math.PI / 4), tebal: true, tambah,
  kapal: (p) => { pasang(p, new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), new THREE.MeshBasicMaterial({ color: LAMPION })), 0, -0.7, 0.2); pasang(p, kotak(1.05, 0.5, 1.2, 0xa8814a, 0.1), 0, 0.15, 0.7); },
  lawan: (id, no) => id === 'gema' ? tiruan(no) : seorangPenagih(no),
  benda: { jemuran: { bentuk: new THREE.BoxGeometry(2.4, 1.8, 0.15), warna: 0xe9e2d0 }, warung: { bentuk: new THREE.BoxGeometry(2, 1.6, 1.6), warna: 0x9a6a3a } },
});
