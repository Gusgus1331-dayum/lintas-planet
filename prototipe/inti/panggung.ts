// Gambar 3D prototipe: kotak, bola, warna, dan kabut. Membaca `Laga`, tidak pernah mengubahnya.
import * as THREE from 'three';
import { DT, LAJU_MAJU } from '../../src/aturan/tetap.ts';
import { bersama } from '../../src/tampilan/bahan.ts';
import { HIJAU, MERAH, RUPA, Tanda, mulus } from '../../src/tampilan/tanda.ts';
import { tenang } from '../../src/tampilan/dialog.ts';
import { setelan } from '../../src/tampilan/setelan.ts';
import type { Laga } from './laga.ts';
import { jarakBenda, pada } from './serangan.ts';

/** Rupa satu planet. Warna dominannya tidak boleh menyamai merah serangan atau hijau aman. */
export interface Rupa {
  langit: number; lantai: number; garis: number; hiasan: number;
  /** Mulai dan penuhnya kabut. */ kabut?: readonly [number, number]; /** Langitnya merah: tanda serangan dibuat lebih tebal dan lebih gelap. */ tebal?: boolean;
  /** Bentuk benda di pinggir, muat di kotak 1 x 1 x 1. Bawaan: kotak. */ bentukHiasan?: THREE.BufferGeometry; /** Tambahan di badan Pipit. */ kapal?: (pipit: THREE.Group) => void;
  /** Bentuk boss, menghadap kamera, kira-kira sebesar `lawan.r`. Bawaan: kotak. */ lawan?: (babak: string, no: number) => THREE.Object3D;
  /** Rupa benda terbang, kira-kira sebesar 1 satuan. Bawaan: bola kasar. */ benda?: Readonly<Record<string, { bentuk: THREE.BufferGeometry; warna: number }>>;
  /** Isi tambahan. Dipanggil sekali, dan fungsi yang dikembalikan dipanggil tiap frame. `tempuh` jarak yang sudah dilewati. */ tambah?: (adegan: THREE.Scene) => (d: Laga | null, waktu: number, tempuh: number) => void;
}
export const polos = (w: number, pijar = 0) => new THREE.MeshLambertMaterial({ color: w, emissive: w, emissiveIntensity: pijar, flatShading: true });
export const kotak = (x: number, y: number, z: number, w: number, pijar = 0) => new THREE.Mesh(new THREE.BoxGeometry(x, y, z), polos(w, pijar));

/** Pipit versi balok. Kuning berarti rumah. */
function pipit(): THREE.Group {
  const g = new THREE.Group(), pasang = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); g.add(m); };
  pasang(kotak(0.9, 0.7, 2.6, 0xf0ab2a, 0.15), 0, 0, 0); pasang(kotak(3.6, 0.14, 1, 0xf0ab2a, 0.15), 0, 0, 0.3); pasang(kotak(0.14, 0.9, 0.7, 0xc8332b, 0.15), 0, 0.6, 1); pasang(kotak(0.6, 0.4, 0.7, 0x2b3a44), 0, 0.42, -0.5);
  const api = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.6, 8), new THREE.MeshBasicMaterial({ color: 0xffc95a })); api.rotation.x = Math.PI / 2; api.name = 'api'; pasang(api, 0, 0, 2);
  return g;
}

const JAUH = 260, JUMLAH = 70;
export class Panggung {
  readonly #r: THREE.WebGLRenderer; readonly #adegan = new THREE.Scene(); readonly #kamera = new THREE.PerspectiveCamera(62, 1, 0.1, 600);
  readonly #kapal = pipit(); readonly #tanda = new Tanda(); readonly #rupa: Rupa; readonly #hiasan: THREE.InstancedMesh; readonly #garis: THREE.InstancedMesh;
  readonly #peluru = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.22, 2.4), new THREE.MeshBasicMaterial({ color: 0xffe08a }), 40); readonly #tambah: ((d: Laga | null, waktu: number, tempuh: number) => void) | undefined; readonly #benda = new Map<string, THREE.InstancedMesh>();
  #lawan: { o: THREE.Object3D; jatuh: number }[] = []; #laga: Laga | null = null; #waktu = 0; #tempuh = 0; #kena = 0; #pukul = 0; #usai = 0; readonly #kam = new THREE.Vector2(); readonly #m = new THREE.Matrix4(); readonly #v = new THREE.Vector3();
  /** Letak kapal di layar, 0 sampai 1 dari kiri atas. */ readonly kapalDiLayar = { x: 0.5, y: 0.6 };

  constructor(kanvas: HTMLCanvasElement, rupa: Rupa) {
    this.#rupa = rupa; const r = this.#r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' }), a = this.#adegan;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    a.background = new THREE.Color(rupa.langit); a.fog = new THREE.Fog(rupa.langit, ...rupa.kabut ?? [60, JAUH]);
    a.add(new THREE.HemisphereLight(0xffffff, rupa.lantai, 2.2)); const surya = new THREE.DirectionalLight(0xffffff, 2); surya.position.set(-6, 12, 8); a.add(surya);
    const lantai = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), polos(rupa.lantai)); lantai.rotation.x = -Math.PI / 2; lantai.position.set(0, -13, -200); a.add(lantai);
    this.#garis = new THREE.InstancedMesh(new THREE.BoxGeometry(300, 0.1, 0.5), polos(rupa.garis), 14);
    this.#hiasan = new THREE.InstancedMesh(rupa.bentukHiasan ?? new THREE.BoxGeometry(1, 1, 1), polos(rupa.hiasan), JUMLAH);
    for (const [id, b] of Object.entries(rupa.benda ?? {})) { const m = new THREE.InstancedMesh(b.bentuk, polos(b.warna, 0.25), 12); m.frustumCulled = false; m.setMatrixAt(0, this.#m.makeTranslation(0, 0, -30)); a.add(m); this.#benda.set(id, m); }
    for (const m of [this.#garis, this.#hiasan, this.#peluru]) { m.frustumCulled = false; a.add(m); }
    rupa.kapal?.(this.#kapal); if (rupa.tebal) this.#tanda.tebal = 1; a.add(this.#kapal, this.#tanda.mesh); this.#tambah = rupa.tambah?.(a);
    const ukur = () => { r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setSize(innerWidth, innerHeight, false); this.#kamera.aspect = innerWidth / innerHeight; this.#kamera.updateProjectionMatrix(); };
    ukur(); addEventListener('resize', ukur);
    // Semua bahan digambar sekali di balik layar memuat. Tanpa ini permainan tersentak satu detik saat serangan pertama muncul.
    this.#tanda.mulai(0); this.#tanda.cahaya(0, 0, 20, 1, HIJAU, 0.01); this.#tanda.selesai();
    this.#kamera.position.set(0, 0, 10); r.render(a, this.#kamera); const gl = r.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); // menunggu kartu grafis benar-benar selesai
  }
  info() { return { perintah: this.#r.info.render.calls, segitiga: this.#r.info.render.triangles }; }

  gambar(d: Laga | null, langkah: number) {
    const dt = langkah * DT, w = this.#waktu += dt, k = this.#kapal, kam = this.#kamera, diam = tenang.matches;
    if (d !== this.#laga) this.#ganti(d);
    this.#tempuh += dt * (d ? LAJU_MAJU : 8); this.#kena = Math.max(0, this.#kena - dt * 3); this.#pukul = Math.max(0, this.#pukul - dt * 8);
    for (const e of d?.kejadian ?? []) { if (e.jenis === 'terluka') this.#kena = 1; if (e.jenis === 'kena') this.#pukul = 1; }
    if (d) {
      if (d.hasil === 'menang') this.#usai += dt;
      k.position.set(d.x, d.y, -(this.#usai ** 2) * 60); k.rotation.set(d.vy * 0.016, -d.vx * 0.006, Math.max(-0.7, Math.min(0.7, -d.vx * 0.022)));
      if (d.hindar > 0) k.rotation.z += (d.hx >= 0 ? -1 : 1) * (1 - d.hindar / 0.28) * Math.PI * 2;
      if (d.ketuk < d.olengSampai) k.rotation.z += Math.sin(w * 24) * 0.35;
      k.visible = d.hasil !== 'kalah' && !(d.kebal > 0 && d.hindar <= 0 && Math.floor(w * 18) % 2 === 0);
      const h = 1 - Math.exp(-dt * 11); this.#kam.x += (d.x * 0.64 - this.#kam.x) * h; this.#kam.y += (d.y * 0.6 - this.#kam.y) * h;
      const g = diam ? 0 : this.#kena ** 2 * 0.5 * setelan.guncang;
      kam.position.set(this.#kam.x + Math.sin(w * 71) * g, this.#kam.y + 3.6 + Math.cos(w * 83) * g, 11.5); kam.lookAt(this.#kam.x * 1.14, this.#kam.y * 1.18, -40);
    } else { k.visible = true; k.position.set(5, -0.5 + (diam ? 0 : Math.sin(w * 1.1) * 0.2), 0); k.rotation.set(0.05, 0.5, 0.08); kam.position.set(0, 2, 11.5); kam.lookAt(0, 0, -20); }
    kam.updateMatrixWorld(); const t = this.#v.copy(k.position).project(kam); this.kapalDiLayar.x = t.x / 2 + 0.5; this.kapalDiLayar.y = 0.5 - t.y / 2;
    k.getObjectByName('api')!.scale.setScalar(0.85 + Math.sin(w * 40) * 0.15);
    this.#jalan(); bersama.uWaktu.value = w;
    this.#gambarPeluru(d); this.#gambarLawan(d, w, dt); this.#gambarBenda(d, w); this.#gambarTanda(d);
    this.#tambah?.(d, w, this.#tempuh); this.#r.render(this.#adegan, kam);
  }
  #ganti(d: Laga | null) {
    this.#laga = d; this.#usai = this.#kena = this.#pukul = 0; this.#kam.set(0, 0);
    for (const { o } of this.#lawan) { this.#adegan.remove(o); o.traverse((x) => { if (x instanceof THREE.Mesh) { x.geometry.dispose(); (x.material as THREE.Material).dispose(); } }); }
    this.#lawan = (d?.lawan ?? []).map((l) => { const s = l.def.r * 1.5, o = this.#rupa.lawan?.(d!.babak.id, l.no) ?? kotak(s, s, s, 0x8d979c, 0.1); this.#adegan.add(o); return { o, jatuh: 0 }; });
  }
  /** Lantai dan benda di pinggir bergerak ke arah kamera, lalu diulang dari jauh. */
  #jalan() {
    const m = this.#m;
    for (let i = 0; i < 14; i++) this.#garis.setMatrixAt(i, m.makeTranslation(0, -12.9, -JAUH + ((i * 20 + this.#tempuh) % (JAUH + 20))));
    for (let i = 0; i < JUMLAH; i++) {
      const a = (i * 0.618) % 1, b = (i * 0.381 + 0.2) % 1, sisi = i % 2 ? 1 : -1, tinggi = 4 + a * 18, z = -JAUH + ((i * JAUH / JUMLAH + this.#tempuh) % (JAUH + 20));
      m.makeScale(3 + b * 5, tinggi, 3 + a * 5); m.setPosition(sisi * (26 + b * 50), -13 + tinggi / 2, z); this.#hiasan.setMatrixAt(i, m);
    }
    this.#garis.instanceMatrix.needsUpdate = this.#hiasan.instanceMatrix.needsUpdate = true;
  }
  #gambarPeluru(d: Laga | null) {
    const p = d?.peluru ?? []; this.#peluru.count = Math.min(40, p.length);
    for (let i = 0; i < this.#peluru.count; i++) this.#peluru.setMatrixAt(i, this.#m.makeTranslation(p[i]!.x, p[i]!.y, -p[i]!.z));
    this.#peluru.instanceMatrix.needsUpdate = true;
  }
  #gambarLawan(d: Laga | null, w: number, dt: number) {
    if (!d) return;
    const datang = 1 - mulus(-1, 3, d.ketuk);
    this.#lawan.forEach((g, i) => {
      const l = d.lawan[i]!, o = g.o; if (l.tumbang) g.jatuh += dt; const j = g.jatuh;
      o.visible = j < 3; o.position.set(l.x, l.y + datang * 30 - j ** 2 * 12, -l.z); o.rotation.set(j * 1.4, Math.sin(w * 0.7 + i) * 0.25, j * 2 + (d.celah ? Math.sin(w * 5) * 0.12 : 0));
      o.scale.setScalar(1 + this.#pukul * 0.08);
    });
  }
  /** Benda terbang: letaknya sama dengan yang dipakai peluru di aturan. */
  #gambarBenda(d: Laga | null, w: number) {
    for (const [id, m] of this.#benda) {
      let n = 0;
      for (const s of d?.serangan ?? []) if (s.id === id && s.tampil && s.hp > 0 && n < 12) { const k = s.def.r * 0.62; this.#m.makeRotationY(w * 0.8 + s.no).scale(this.#v.set(k, k, k)); this.#m.setPosition(s.x, s.y, -Math.max(-8, jarakBenda(s, d!.ketuk, d!.spb))); m.setMatrixAt(n++, this.#m); }
      m.count = n; m.instanceMatrix.needsUpdate = true;
    }
  }
  /** Daerah yang digambar sama dengan `dalamSerangan`. */
  #gambarTanda(d: Laga | null) {
    const t = this.#tanda, f = d ? d.ketuk - Math.floor(d.ketuk) : 0; t.mulai(d ? Math.exp(-f * 5) : 0);
    for (const asli of d?.hasil === 'jalan' ? d.serangan : []) {
      if (!asli.tampil || (asli.def.hp && asli.hp <= 0)) continue;
      const s = pada(asli, d!.ketuk);
      const q = d!.ketuk - s.t, { aba, lama, r, bentuk } = s.def, maju = Math.max(0, Math.min(1, 1 + q / aba)), nyala = q >= 0 ? 1 - mulus(lama, lama + 0.35, q) : 0;
      const o = { maju, nyala, r, kuat: q > lama ? 1 - mulus(lama, lama + 0.35, q) : 1, kilat: s.terkunci && (s.ikutX || s.ikutY) ? Math.max(0, 1 - (d!.ketuk - (s.t - (s.def.kunci ?? 1))) * 3) : 0, mundur: 3 };
      if (bentuk === 'jalur') { t.tambah(RUPA.jalur, s.x, 0, 0, [r + 2.2, 0, 0], [0, 21, 0], o); t.tambah(RUPA.lantai, s.x, -10, 40, [r + 1.2, 0, 0], [0, 0, 40], o); }
      else if (bentuk === 'baris') t.tambah(RUPA.jalur, 0, s.y, 0, [0, r + 2.2, 0], [30, 0, 0], o);
      else if (bentuk === 'lingkaran') t.tambah(RUPA.sasar, s.x, s.y, 0, [Math.max(9, r * 3.6), 0, 0], [0, Math.max(9, r * 3.6), 0], o);
      else if (bentuk === 'cincin') { t.tambah(RUPA.luar, s.x, s.y, 0, [46, 0, 0], [0, 34, 0], { ...o, mundur: 5 }); t.tambah(RUPA.aman, s.x, s.y, 0, [20, 0, 0], [0, 20, 0], { ...o, w: HIJAU }); }
      else if (bentuk === 'lindung') { // merah di kiri dan kanan, hijau di lajur yang aman
        const L = 30; for (const arah of [-1, 1]) t.tambah(RUPA.jalur, s.x + arah * (r + L / 2), 0, 0, [L / 2 + 2, 0, 0], [0, 24, 0], { ...o, nyala: nyala * 0.22, r: L / 2, w: MERAH }); // menyala lama, jadi tidak boleh menyilaukan
        t.tambah(RUPA.lantai, s.x, -11, 40, [r, 0, 0], [0, 0, 44], { ...o, nyala: 0, r: r - 0.6, w: HIJAU }); if (q < 0.5) t.tambah(RUPA.aman, s.x, 0, 0, [9, 0, 0], [0, 9, 0], { ...o, kuat: q > 0 ? 1 - q * 2 : 1, r: 3, w: HIJAU });
      }
      else { // separuh layar: satu jalur lebar yang pinggirnya tepat di batas
        const L = 30, mendatar = s.sisi === 'kiri' || s.sisi === 'kanan', arah = s.sisi === 'kiri' || s.sisi === 'bawah' ? -1 : 1, x = mendatar ? s.x + arah * L / 2 : 0, y = mendatar ? 0 : s.y + arah * L / 2;
        t.tambah(RUPA.jalur, x, y, 0, mendatar ? [L / 2 + 2, 0, 0] : [0, L / 2 + 2, 0], mendatar ? [0, 24, 0] : [34, 0, 0], { ...o, r: L / 2, w: MERAH });
      }
    }
    t.selesai();
  }
}
