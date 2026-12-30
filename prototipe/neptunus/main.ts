// Rupa Neptunus: laut gelap, langit berbintang, katedral pilar, dan kawanan laron yang berputar seperti galaksi.
import * as THREE from 'three';
import { mulai } from '../inti/jalan.ts';
import { kotak, polos } from '../inti/panggung.ts';
import type { Rupa } from '../inti/panggung.ts';
import { jarakBenda, pada } from '../inti/serangan.ts';
import { BANTUAN, KURSI, berputar, gerbangKini, isiKursi, kalaPutus, waktuKursi } from './kembali.ts';
import { NEPTUNUS } from './planet.ts';
import { RAGU, sedangRagu } from './ragu.ts';
import { contoh } from './triton.ts';
import { DUDUK, LENTERA, duduk, lentera, sedangDuduk } from './tuntun.ts';

const LANGIT = 0x2c1c62, LAUT = 0x0a1a4a, EMAS = 0xc9b37a, NEBULA = 0xff9ad5, BATU = 0x4a4470, TERANG = 0x7a5c5a;
const pasang = <T extends THREE.Object3D>(g: THREE.Object3D, m: T, x: number, y: number, z: number): T => { m.position.set(x, y, z); g.add(m); return m; };
const tembus = (w: number, o: number, lain: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color: w, transparent: true, opacity: o, depthWrite: false, fog: false, side: THREE.DoubleSide, ...lain });

function triton() {
  const g = new THREE.Group(), bola = new THREE.Mesh(new THREE.IcosahedronGeometry(2.7, 1), polos(0xbfdcf2, 0.25)); g.add(bola);
  for (const [x, y] of [[-1.4, 1.2], [1.2, -1.3], [0.4, 1.8]] as const) pasang(g, new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), polos(0x7d9cc4)), x, y, 2);
  for (const s of [-1, 1]) pasang(g, kotak(0.5, 0.35, 0.3, 0x142042), s * 0.9, -0.3, 2.5); // mulutnya di atas, matanya di bawah
  pasang(g, kotak(1.2, 0.25, 0.3, 0x142042), 0, 0.8, 2.6); const cincin = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.16, 6, 24), polos(EMAS, 0.4)); cincin.rotation.x = 1.2; g.add(cincin); return g;
}
/** Tiga wujud Elang di satu badan: seragam rapi, inti yang menyala, dan orang tuanya. */
let kapten: THREE.Object3D[] = [], inti: THREE.Object3D[] = [], tua: THREE.Object3D[] = [];
function elang() {
  const g = new THREE.Group(), k = new THREE.Group(), s = new THREE.Group(), t = new THREE.Group(); g.add(k, s, t);
  pasang(k, kotak(2.6, 4.4, 1.8, 0x2f4a78, 0.15), 0, -0.6, 0); pasang(k, kotak(1.5, 1.4, 1.4, 0xd8b898, 0.1), 0, 2.4, 0); pasang(k, kotak(2.2, 0.7, 1.9, 0x1f3158, 0.1), 0, 3.4, 0); pasang(k, kotak(2.3, 0.2, 2, EMAS, 0.7), 0, 3, 0.1);
  for (const x of [-1, 1]) { pasang(k, kotak(3.6, 0.5, 1.8, 0x2f4a78, 0.15), x * 3, 0.7, -0.2).rotation.z = x * 0.18; pasang(k, kotak(1.2, 0.35, 1.9, EMAS, 0.6), x * 1.7, 1.5, 0); pasang(k, kotak(0.25, 0.3, 0.2, 0x9fe0ff, 1), x * 0.4, 2.4, 0.8); }
  for (const y of [0.6, -0.4, -1.4]) pasang(k, kotak(0.35, 0.35, 0.2, EMAS, 0.8), 0, y, 1);
  pasang(s, new THREE.Mesh(new THREE.IcosahedronGeometry(3, 1), new THREE.MeshBasicMaterial({ color: 0xfff0c4 })), 0, 0, -1); for (let i = 0; i < 8; i++) { const b = kotak(0.5, 4, 0.5, EMAS, 0.9), a = i * Math.PI / 4; b.rotation.z = a; pasang(s, b, -Math.sin(a) * 4.6, Math.cos(a) * 4.6, -1); }
  pasang(t, kotak(1.8, 3.4, 1.4, 0x55607a, 0.05), 0, -1.2, 0).rotation.x = 0.2; pasang(t, kotak(1.2, 1.2, 1.2, 0xc8ac90, 0.1), 0, 1.1, 0.5); pasang(t, kotak(1.3, 0.4, 1.3, 0xe6e6ea, 0.3), 0, 1.8, 0.4); pasang(t, kotak(0.25, 5, 0.25, EMAS, 0.4), 1.7, -1, 1);
  kapten = [k]; inti = [s]; tua = [t]; return g;
}
/** Suara Kala terlihat sebagai cahaya ungu kecil di samping badan Pipit. */ let kala: THREE.Object3D | null = null, modul: THREE.Object3D | null = null;

/** Dipanggil sekali. Semua benda dibuat di sini supaya ikut disiapkan di layar memuat. */
const tambah: Rupa['tambah'] = (adegan) => {
  const m = new THREE.Matrix4(), latar = adegan.background as THREE.Color, kabut = adegan.fog as THREE.Fog, gelap = new THREE.Color(LANGIT), terang = new THREE.Color(TERANG), ungu = new THREE.Color(0x1a1040);
  // Bintang dan nebula di kejauhan. Pucat, supaya tanda serangan tetap yang paling menyala.
  const titik = (n: number, isi: (i: number) => readonly [number, number, number], w: number, besar: number) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => isi(i)).flat(), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: w, size: besar, fog: false, transparent: true, opacity: 0.85, depthWrite: false })); p.frustumCulled = false; adegan.add(p); return p; };
  titik(420, (i) => { const a = i * 2.399, r = 60 + (i * 0.618 % 1) * 340; return [Math.cos(a) * r, 8 + Math.abs(Math.sin(a)) * r * 0.62, -420]; }, 0xe9e2ff, 1.7);
  for (const [x, y, w, h, c] of [[-150, 120, 260, 70, NEBULA], [120, 170, 300, 60, 0x6d3fc4], [40, 80, 340, 40, 0x6d3fc4]] as const) { const n = new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), tembus(c, 0.13)); n.scale.set(w, h, 1); n.rotation.z = 0.3; pasang(adegan, n, x, y, -430); }
  const galaksi = titik(520, (i) => { const a = i * 0.09, r = 6 + i * 0.12, l = (i % 2) * Math.PI; return [Math.cos(a + l) * r, Math.sin(a + l) * r * 0.5, ((i * 0.37) % 1) * 8]; }, 0xf5e8c8, 1.5); galaksi.position.set(-60, 105, -330); galaksi.rotation.x = 0.4;
  // Katedral: lengkungan emas di atas jalur, lewat terus.
  const N = 7, L = new THREE.InstancedMesh(new THREE.TorusGeometry(27, 0.8, 5, 20, Math.PI), polos(EMAS, 0.12), N); L.frustumCulled = false; adegan.add(L);
  // Pusaran laut: cincin yang berputar di sekeliling pinggir yang memberi tenaga.
  const pusar = Array.from({ length: 2 }, () => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(4.6 + i * 1.3, 0.12, 5, 26, Math.PI * 1.35), tembus(0x8fc4ff, 0.75 - i * 0.18)); c.rotation.z = i * 2.1; g.add(c); } adegan.add(g); return g; });
  // Celah yang ditunjuk Kala, ungu. Celah Pipit, kuning.
  const celah = [0xd9b8ff, 0xffd970].map((w) => { const g = new THREE.Group(), b = tembus(w, 0.85); for (const y of [-6, 0, 6]) { const o = new THREE.Mesh(new THREE.OctahedronGeometry(0.7), b); pasang(g, o, 0, y, 0); } adegan.add(g); return g; });
  // Lentera Kala dan tempat duduk Dewan. Cincinnya persis selebar jangkauannya, dan menciut selama waktunya habis.
  const tanda = (r: number, w: number) => { const g = new THREE.Group(), cincin = pasang(g, new THREE.Mesh(new THREE.TorusGeometry(r, 0.13, 6, 36), tembus(w, 0.9)), 0, 0, 0), isi = pasang(g, new THREE.Mesh(new THREE.CircleGeometry(r, 32), tembus(w, 0.2)), 0, 0, 0); g.renderOrder = cincin.renderOrder = isi.renderOrder = 12; adegan.add(g); return { g, cincin, isi }; };
  const lampu = tanda(LENTERA.r, 0xd9b8ff), nyala = pasang(lampu.g, new THREE.Mesh(new THREE.OctahedronGeometry(0.9), tembus(0xffe27a, 1)), 0, 0, 0), kursiEmas = tanda(DUDUK.r, 0xffd970); nyala.renderOrder = 13;
  pasang(kursiEmas.g, kotak(3, 0.5, 1.6, EMAS, 0.6), 0, -1.6, -1); pasang(kursiEmas.g, kotak(3, 3.6, 0.5, EMAS, 0.45), 0, 0, -1.8);
  // Contoh Triton: bidang putih di sisi yang nanti kena, dan titik hitungan di atasnya.
  const bidang = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), tembus(0xeaf4ff, 0.3)), bulat = new THREE.Mesh(new THREE.CircleGeometry(1, 32), tembus(0xeaf4ff, 0.3)), pinggir = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.1), tembus(0xffffff, 0.9)), hitung = Array.from({ length: 6 }, () => new THREE.Mesh(new THREE.OctahedronGeometry(0.55), tembus(0xffffff, 1, { side: THREE.FrontSide })));
  for (const o of [bidang, bulat, pinggir, ...hitung]) { o.renderOrder = 11; o.position.z = -3; adegan.add(o); }
  // Delapan kursi batu. Penghuninya sewarna penjaganya, kain untuk yang belum ketahuan.
  const waktu = waktuKursi(NEPTUNUS.alur.flatMap((a) => a.jenis === 'main' && a.babak.id === 'dewan' ? [a.babak] : [])[0]!.urut!, NEPTUNUS.kalimat);
  const kursi = KURSI.map((k, i) => { const g = new THREE.Group(), s = i % 2 ? 1 : -1; pasang(g, kotak(9, 3, 8, BATU, 0.12), 0, 0, 0); pasang(g, kotak(9, 15, 2, BATU, 0.12), 0, 6, -3.5); pasang(g, kotak(9.6, 0.8, 2.6, EMAS, 0.4), 0, 13.6, -3.5);
    const isi = pasang(g, kotak(4.4, 7, 3, k.warna, 0.35), 0, 5, 0), kepala = pasang(isi, kotak(2.4, 2.2, 2.2, k.warna, 0.55), 0, 4.8, 0.2); for (const x of [-0.6, 0.6]) pasang(kepala, kotak(0.45, 0.35, 0.2, 0x140c2a), x, 0.1, 1.15);
    const kain = pasang(g, kotak(9.4, 9, 7, 0x8a86a8, 0.05), 0, 4, 0.6); g.position.set(s * 25, -10, 40); g.rotation.y = -s * 0.75; adegan.add(g); return { g, isi, kain }; });
  // Bayangan pilar di dalam cahaya Suar: persis selebar lajur amannya.
  const bayang = Array.from({ length: 3 }, () => { const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 60), tembus(0x120a30, 0.5)); o.renderOrder = 1; o.position.set(0, 4, -22); adegan.add(o); return o; });
  const pilar = Array.from({ length: 3 }, () => { const o = kotak(1, 40, 3, BATU, 0.05); adegan.add(o); return o; });
  const sinar = Array.from({ length: 9 }, (_, i) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(5, 150), tembus(0xffe9b8, 0.1)); o.geometry.translate(0, 75, 0); o.rotation.z = i * Math.PI * 2 / 9; adegan.add(o); return o; });
  // Yang datang membantu lewat di samping, sewarna penjaganya.
  const WARNA: Record<string, number> = { gema: 0xffdf9e, jali: 0x3f9fd8, titan: 0xd9c08a, laron: 0xffd08a, warga: 0xffcf6b, dara: 0xff9ab0 };
  const tamu = BANTUAN.map((b) => { const g = new THREE.Group(), w = WARNA[b.id]!, besar = b.id === 'titan' ? 3 : 1; pasang(g, kotak(1.4, 1, 3.6, w, 0.5), 0, 0, 0); pasang(g, kotak(5, 0.25, 1.4, w, 0.5), 0, 0, 0.3); pasang(g, kotak(0.25, 1.4, 1, w, 0.5), 0, 0.9, 1.2); g.scale.setScalar(besar); adegan.add(g); return g; });
  // Ragu: tirai tipis di depan segalanya kecuali tulisan.
  const tirai = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), tembus(0x4a3f74, 0, { depthTest: false })); tirai.renderOrder = 20; tirai.position.z = 3; adegan.add(tirai);
  const putar = new THREE.Quaternion(), satu = new THREE.Vector3(1, 1, 1), letak = new THREE.Vector3(); let suar = 0, pudar = 0;
  return (d, w, tempuh) => {
    const ketuk = d?.ketuk ?? 0, id = d?.babak.id, ada = (d?.serangan ?? []).filter((s) => s.tampil && ketuk < s.t + s.def.lama);
    galaksi.rotation.z = w * 0.05;
    for (let i = 0; i < N; i++) L.setMatrixAt(i, m.compose(letak.set(0, -6, -280 + ((i * 42 + tempuh) % 294)), putar.identity(), satu)); L.instanceMatrix.needsUpdate = true; L.visible = id !== 'laut' && id !== 'triton';
    suar += ((id === 'elang' && d!.fase === 1 ? 1 : 0) - suar) * 0.04; const redup = id === 'elang' && d!.fase === 2 ? 0.7 : 0;
    latar.copy(gelap).lerp(terang, suar).lerp(ungu, redup); kabut.color.copy(latar);
    const l = d?.lawan[0]; for (const o of sinar) { o.visible = suar > 0.05 && !!l; if (l) o.position.set(l.x, l.y, -l.z - 6); o.rotation.z += 0.002; (o.material as THREE.MeshBasicMaterial).opacity = 0.09 * suar * (d?.celah ? 0.25 + 0.4 * Math.abs(Math.sin(w * 9)) : 1); }
    const lindung = ada.filter((s) => s.id === 'suar' || s.id === 'kilat'); bayang.forEach((o, i) => { const s = lindung[i], p = pilar[i]!; o.visible = p.visible = !!s; if (!s) return; const x = pada(s, ketuk).x; o.scale.x = s.def.r * 2; o.position.x = x; p.position.set(x, 4, -44); p.scale.x = s.def.r * 1.7; });
    const putaran = d ? ada.filter((s) => s.id === 'pusaran') : []; pusar.forEach((g, i) => { const s = putaran[i]; g.visible = !!s; if (!s) return; g.position.set(s.x, s.y, -Math.max(0, jarakBenda(s, ketuk, d!.spb)) * 0.6); g.rotation.z = -w * (berputar(d!, s) ? 5 : 1.5); });
    const gb = d ? gerbangKini(d) : null, pil = gb ? d!.serangan.find((s) => s.id === 'pilar' && s.t >= gb.awal) : undefined; celah.forEach((g, i) => { const c = gb && (i ? gb.pipit : gb.kala); g.visible = !!c && !!pil?.tampil && ketuk < pil.t + 0.4 && (!!i || !kalaPutus(d!)); if (c) g.position.set((c[0] + c[1]) / 2, 0, -Math.max(2, jarakBenda(pil ?? { t: ketuk } as never, ketuk, d!.spb) * 0.5)); for (const o of g.children) o.rotation.y = w * 3; });
    const lt = d ? lentera(d) : null; lampu.g.visible = !!lt; if (lt) { lampu.g.position.set(lt.x, lt.y, 0); nyala.rotation.y = w * 3; nyala.scale.setScalar((lt.terbuka ? 1.3 + Math.sin(w * 8) * 0.15 : 0.55) * (0.5 + lt.sisa * 0.5)); lampu.isi.scale.setScalar(Math.max(0.01, lt.sisa)); (lampu.cincin.material as THREE.MeshBasicMaterial).opacity = lt.terbuka ? 0.95 : 0.3; (lampu.isi.material as THREE.MeshBasicMaterial).opacity = lt.terbuka ? 0.32 : 0.1; }
    const kd = d ? duduk(d) : null; kursiEmas.g.visible = !!kd; if (kd) { const di = sedangDuduk(d!); kursiEmas.g.position.set(kd.x, kd.y, 0); kursiEmas.isi.scale.setScalar(Math.max(0.01, kd.sisa)); (kursiEmas.isi.material as THREE.MeshBasicMaterial).opacity = di ? 0.4 : 0.18; }
    const c = d ? contoh(d) : null, sisi = c?.o.sisi, tegak = sisi === 'kiri' || sisi === 'kanan', arah = sisi === 'kiri' || sisi === 'bawah' ? -1 : 1, batas = tegak ? Number(c?.o.x) : Number(c?.o.y);
    bidang.visible = pinggir.visible = !!sisi; bulat.visible = !!c && !sisi;
    if (c && sisi) { if (tegak) { bidang.scale.set(24, 34, 1); bidang.position.set(batas + arah * 12, 0, -3); pinggir.scale.set(0.35, 34, 1); pinggir.position.set(batas, 0, -3); } else { bidang.scale.set(56, 18, 1); bidang.position.set(0, batas + arah * 9, -3); pinggir.scale.set(56, 0.35, 1); pinggir.position.set(0, batas, -3); } (bidang.material as THREE.MeshBasicMaterial).opacity = 0.42 * c.terang; }
    if (c && !sisi) { bulat.scale.setScalar(NEPTUNUS.serangan[c.id]!.r); bulat.position.set(0, 0, -3); (bulat.material as THREE.MeshBasicMaterial).opacity = 0.5 * c.terang; }
    hitung.forEach((o, i) => { o.visible = !!c && i < c.dari; if (!c) return; o.position.set((i - (c.dari - 1) / 2) * 2.2, 4.8, -6); o.scale.setScalar(i < c.ke ? 1.2 : 0.45); });
    kursi.forEach(({ g, isi, kain }, i) => { const z = d ? (waktu[i]! + 5 - ketuk) * d.spb * 40 : 0; g.visible = id === 'dewan' && z < 230 && z > -30; if (!g.visible) return; const n = isiKursi(d!, KURSI[i]!); g.position.z = -z; isi.visible = n === 1; kain.visible = n === 3; isi.position.y = 5 + (ketuk > waktu[i]! ? Math.min(3, (ketuk - waktu[i]!) * 1.5) : 0); });
    tamu.forEach((g, i) => { const t = d?.khas[`bantu-${BANTUAN[i]!.id}`], q = t === undefined ? 99 : ketuk - t, s = i % 2 ? 1 : -1; g.visible = id === 'elang' && q < 7; if (g.visible) { g.position.set(s * (19 - q), 6 - q * 0.4 + (BANTUAN[i]!.id === 'titan' ? 6 : 0), 8 - q * 9); g.rotation.z = -s * 0.3; } });
    if (id === 'elang') { kapten.forEach((o) => { o.visible = d!.fase === 0; }); inti.forEach((o) => { o.visible = d!.fase === 1; o.rotation.z = w * 0.4; o.scale.setScalar(1 + Math.sin(w * 6) * 0.04 - (d!.celah ? 0.3 : 0)); }); tua.forEach((o) => { o.visible = d!.fase === 2; o.rotation.x = d!.celah ? 0.35 : 0; }); }
    pudar += ((d && sedangRagu(d) ? RAGU.pudar : 0) - pudar) * 0.08; tirai.visible = pudar > 0.005; (tirai.material as THREE.MeshBasicMaterial).opacity = pudar;
    if (kala) { kala.visible = !d || !kalaPutus(d) || Math.floor(w * 7) % 4 === 0; kala.position.set(Math.cos(w * 1.7) * 1.7, 0.7 + Math.sin(w * 2.3) * 0.3, Math.sin(w * 1.7) * 0.8); }
    if (modul) modul.visible = !!d && kalaPutus(d);
  };
};
mulai(NEPTUNUS, {
  langit: LANGIT, lantai: LAUT, garis: 0x1c3378, hiasan: BATU, kabut: [80, 270], bentukHiasan: new THREE.CylinderGeometry(0.34, 0.42, 1, 8), tebal: true, tambah,
  kapal: (p) => { kala = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), new THREE.MeshBasicMaterial({ color: 0xd9b8ff })); p.add(kala); modul = kotak(0.9, 0.4, 1.1, 0x5f6a92, 0.1); modul.position.set(0, -0.5, 0.2); p.add(modul); },
  lawan: (id) => id === 'elang' ? elang() : triton(),
  benda: { laron: { bentuk: new THREE.OctahedronGeometry(1.1, 0).scale(1.6, 0.5, 0.8), warna: 0xbfae88 } },
});
