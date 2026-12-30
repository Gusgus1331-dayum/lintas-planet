// Menggambar Dunia ke layar. Hanya membaca keadaan game, tidak pernah mengubahnya.
import * as THREE from 'three';
import { buatAcak } from '../aturan/acak.ts';
import { DT, JARI_CELAH, LAJU_MAJU, jariTerjang, sasaran } from '../aturan/simulasi.ts';
import type { Dunia } from '../aturan/simulasi.ts';
import type { DefPlanet } from '../data/tipe.ts';
import { Kumpulan, hitung } from './instan.ts';
import { GEO, WARNA, buatBos, buatKapal, buatPlanet, polos } from './model.ts';

interface Serpihan { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; warna: number; s: number }
const jepit = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export class Tampilan {
  readonly #r: THREE.WebGLRenderer;
  readonly #adegan = new THREE.Scene();
  readonly #kamera = new THREE.PerspectiveCamera(62, 1, 0.5, 900);
  readonly #pandangan = new THREE.Frustum();
  readonly #puing: Kumpulan; readonly #drone: Kumpulan; readonly #turet: Kumpulan; readonly #penyergap: Kumpulan;
  readonly #peluruKita: Kumpulan; readonly #peluruMusuh: Kumpulan; readonly #serpih: Kumpulan; readonly #debu: Kumpulan; readonly #percik: Kumpulan;
  readonly #tandaBahaya: THREE.Mesh; readonly #tandaAman: THREE.Mesh; readonly #bidik: THREE.Mesh;
  readonly #tenang = matchMedia('(prefers-reduced-motion: reduce)');
  readonly #warna: DefPlanet['warna'];
  #kapal = buatKapal(0); #bentuk = 0;
  #bos: { id: string; g: THREE.Group; mata: THREE.Object3D; iris: THREE.MeshBasicMaterial } | null = null;
  readonly #percikan: Serpihan[] = [];
  readonly #titikDebu: { x: number; y: number; z: number }[];
  #guncang = 0; #waktu = 0; #rasio = Math.min(devicePixelRatio, 1.5); #lambat = 0;

  constructor(kanvas: HTMLCanvasElement, planet: DefPlanet) {
    const w = this.#warna = planet.warna, a = this.#adegan;
    this.#r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' });
    a.background = new THREE.Color(w.langit);
    a.fog = new THREE.Fog(w.kabut, 70, 190); // benda memudar sebelum batas muncul, jadi tidak terlihat tiba-tiba ada
    a.add(new THREE.HemisphereLight(0xeaf6ff, 0x34506a, 1.7));
    const surya = new THREE.DirectionalLight(0xfff1d0, 2.4);
    surya.position.set(-30, 50, 40);
    a.add(surya, this.#kapal);

    const bumi = buatPlanet(230, w.planet, w.daratan, 5);
    bumi.position.set(-150, -270, -420);
    a.add(bumi);
    const acak = buatAcak(3), bintang = new Float32Array(900);
    for (let i = 0; i < bintang.length; i += 3) {
      const v = new THREE.Vector3(acak() * 2 - 1, acak() * 1.1 - 0.1, -acak()).normalize().multiplyScalar(800);
      v.toArray(bintang, i);
    }
    a.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(bintang, 3)), new THREE.PointsMaterial({ color: 0xdcecf0, size: 2, sizeAttenuation: false, fog: false })));

    const biasa = polos(0xffffff), terang = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.#puing = new Kumpulan(a, GEO.puing(), biasa, 120);
    this.#drone = new Kumpulan(a, GEO.drone(), biasa, 40);
    this.#turet = new Kumpulan(a, GEO.turet(), biasa, 40);
    this.#penyergap = new Kumpulan(a, GEO.penyergap(), biasa, 40);
    this.#peluruKita = new Kumpulan(a, GEO.balok(), terang, 80);
    this.#peluruMusuh = new Kumpulan(a, GEO.bulat(), terang, 400);
    this.#serpih = new Kumpulan(a, GEO.serpih(), terang, 80);
    this.#debu = new Kumpulan(a, GEO.balok(), terang, 160);
    this.#percik = new Kumpulan(a, GEO.balok(), terang, 300);
    this.#titikDebu = Array.from({ length: 160 }, () => ({ x: (acak() * 2 - 1) * 70, y: (acak() * 2 - 1) * 45, z: acak() * 190 }));

    const tanda = (dalam: number, luar: number, sisi: number, w: number) => {
      const m = new THREE.Mesh(new THREE.RingGeometry(dalam, luar, sisi), new THREE.MeshBasicMaterial({ color: w, transparent: true, opacity: 0.85, side: THREE.DoubleSide, fog: false, depthTest: false }));
      m.visible = false; m.renderOrder = 5; a.add(m);
      return m;
    };
    this.#tandaBahaya = tanda(0.93, 1.09, 8, WARNA.bahaya);
    this.#tandaAman = tanda(1, 1.12, 32, WARNA.asing);
    this.#bidik = tanda(0.8, 1, 24, WARNA.krem);
    addEventListener('resize', () => this.#ukur());
    this.#ukur();
  }

  #ukur() {
    this.#r.setPixelRatio(this.#rasio);
    this.#r.setSize(innerWidth, innerHeight, false);
    this.#kamera.aspect = innerWidth / innerHeight;
    this.#kamera.updateProjectionMatrix();
  }

  /** Turunkan resolusi pelan-pelan kalau laptop tidak kuat 60 fps. */
  catatFps(fps: number) {
    this.#lambat = fps < 50 ? this.#lambat + 1 : 0;
    if (this.#lambat >= 3 && this.#rasio > 0.6) { this.#rasio *= 0.85; this.#lambat = 0; this.#ukur(); }
  }
  info() {
    const i = this.#r.info.render;
    return { perintah: i.calls, segitiga: i.triangles, digambar: hitung.digambar, dibuang: hitung.dibuang, resolusi: +this.#rasio.toFixed(2) };
  }

  aturKapal(bentuk: number) {
    if (bentuk === this.#bentuk) return;
    this.#buang(this.#kapal);
    this.#adegan.add(this.#kapal = buatKapal(this.#bentuk = bentuk));
  }
  #buang(o: THREE.Object3D) {
    o.removeFromParent();
    o.traverse((m) => { if (m instanceof THREE.Mesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
  }

  #ledak(x: number, y: number, z: number, n: number, warna: number, s: number) {
    for (let i = 0; i < n && this.#percikan.length < 300; i++) {
      const v = () => (Math.random() * 2 - 1) * 14;
      this.#percikan.push({ x, y, z, vx: v(), vy: v(), vz: v() - 8, t: 0.4 + Math.random() * 0.4, warna, s: s * (0.5 + Math.random()) });
    }
  }
  /** Balasan visual untuk kejadian di aturan game. */
  tanggapi(d: Dunia) {
    for (const k of d.kejadian) {
      if (k.jenis === 'hancur') this.#ledak(k.x, k.y, k.z, k.nilai > 3 ? 60 : 12, WARNA.serpih, k.nilai > 3 ? 0.9 : 0.4);
      else if (k.jenis === 'kena') this.#ledak(k.x, k.y, k.z, 2, WARNA.krem, 0.22);
      else if (k.jenis === 'terluka') { this.#ledak(k.x, k.y, 0, 10, WARNA.bahaya, 0.25); this.#guncang = 1; }
      else if (k.jenis === 'pulih') this.#ledak(k.x, k.y, 0, 12, WARNA.asing, 0.2);
      else if (k.jenis === 'pungut' || k.jenis === 'bangkai') this.#ledak(k.x, k.y, 1, k.jenis === 'bangkai' ? 24 : 4, WARNA.serpih, 0.16);
      else if (k.jenis === 'marah') this.#ledak(k.x, k.y, k.z - 6, 50, WARNA.bahaya, 0.6);
    }
  }

  /** d null berarti di menu: kapal dipamerkan di sisi kanan. */
  gambar(d: Dunia | null, langkah: number) {
    const dt = langkah * DT, f = this.#pandangan, k = this.#kapal;
    this.#waktu += dt;
    const w = this.#waktu, kam = this.#kamera;
    if (d) {
      kam.position.set(d.x * 0.62, d.y * 0.6 + 4, 12);
      if (!this.#tenang.matches && this.#guncang > 0) { kam.position.x += Math.sin(w * 90) * this.#guncang * 0.35; kam.position.y += Math.cos(w * 77) * this.#guncang * 0.35; }
      kam.lookAt(d.x * 0.72, d.y * 0.72, -40);
      k.position.set(d.x, d.y, 0);
      k.rotation.set(jepit(d.vy * 0.014, -0.4, 0.4), 0, jepit(-d.vx * 0.022, -0.7, 0.7));
      if (d.hindar > 0) k.rotation.z += (d.hx >= 0 ? -1 : 1) * (1 - d.hindar / 0.28) * Math.PI * 2;
      k.visible = d.hasil !== 'kalah' && !(d.kebal > 0 && d.hindar <= 0 && Math.floor(w * 20) % 2 === 0);
    } else {
      kam.position.set(-2.6, 1.6, 8.5);
      kam.lookAt(-2.6, 0.2, 0);
      k.position.set(0.6, Math.sin(w * 1.2) * 0.12, 0);
      k.rotation.set(0.12, this.#tenang.matches ? 0.7 : w * 0.45, 0);
      k.visible = true;
    }
    this.#guncang = Math.max(0, this.#guncang - dt * 4);
    k.getObjectByName('api')!.scale.setScalar(0.85 + Math.sin(w * 40) * 0.15);
    kam.updateMatrixWorld();
    f.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse));
    hitung.digambar = hitung.dibuang = 0;

    const semua = [this.#puing, this.#drone, this.#turet, this.#penyergap, this.#peluruKita, this.#peluruMusuh, this.#serpih, this.#debu, this.#percik];
    for (const s of semua) s.mulai();
    if (d) {
      const merah = this.#warna.musuh;
      for (const m of d.musuh) {
        const siaga = m.aba > 0 && Math.floor(w * 16) % 2 === 0 ? WARNA.krem : merah;
        if (m.jenis === 'puing') this.#puing.tambah(f, m.x, m.y, m.z, m.r, m.fase + w * 0.4, m.fase * 2 + w * 0.3, 0, this.#warna.puing);
        else if (m.jenis === 'drone') this.#drone.tambah(f, m.x, m.y, m.z, 1.3, 0, 0, w * 2, siaga);
        else if (m.jenis === 'turet') this.#turet.tambah(f, m.x, m.y, m.z, 1.4, Math.atan2(m.y - d.y, m.z), Math.atan2(d.x - m.x, m.z), 0, siaga);
        else this.#penyergap.tambah(f, m.x, m.y, m.z, 1.2, 0, 0, m.t > 1.15 ? w * 12 : 0, siaga);
      }
      for (const p of d.peluru) {
        if (p.kawan) {
          if (d.kapal.bentuk >= 1) for (const g of [-0.55, 0.55]) this.#peluruKita.tambah(f, p.x + g, p.y, p.z, 0.2, 0, 0, 0, WARNA.asing, 2.6);
          else this.#peluruKita.tambah(f, p.x, p.y, p.z, 0.22, 0, 0, 0, WARNA.serpih, 2.6);
        }
        else this.#peluruMusuh.tambah(f, p.x, p.y, p.z, p.r, 0, 0, 0, WARNA.bahaya);
      }
      for (const p of d.pungutan) this.#serpih.tambah(f, p.x, p.y, p.z, p.bangkai ? 2.4 : 0.9, 0, w * 3, 0, p.bangkai ? WARNA.asing : WARNA.serpih);
    }
    for (const t of this.#titikDebu) {
      t.z -= (d ? LAJU_MAJU * 1.6 : 6) * dt;
      if (t.z < -14) t.z += 204;
      this.#debu.tambah(f, t.x, t.y, t.z, 0.07, 0, 0, 0, 0xbcd6dc, d ? 1.8 : 0.3);
    }
    for (let i = this.#percikan.length - 1; i >= 0; i--) {
      const p = this.#percikan[i]!;
      if ((p.t -= dt) <= 0) { this.#percikan.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      this.#percik.tambah(f, p.x, p.y, p.z, p.s * Math.min(1, p.t * 3), p.t * 9, p.t * 7, 0, p.warna);
    }
    for (const s of semua) s.selesai();
    this.#gambarBos(d);

    const s = d && d.hasil === 'jalan' ? sasaran(d) : null;
    this.#bidik.visible = !!s;
    if (s) { this.#bidik.position.set(s.x, s.y, -s.z + 2); this.#bidik.scale.setScalar(d!.bos ? 1.6 : 2.4); }
    this.#r.render(this.#adegan, kam);
  }

  #gambarBos(d: Dunia | null) {
    const b = d?.bos ?? null;
    if (this.#bos && this.#bos.id !== b?.def.id) { this.#buang(this.#bos.g); this.#bos = null; }
    this.#tandaBahaya.visible = this.#tandaAman.visible = false;
    if (!d || !b) return;
    if (!this.#bos) {
      const g = buatBos(b.def.id, b.def.radius);
      this.#adegan.add(g);
      this.#bos = { id: b.def.id, g, mata: g.getObjectByName('mata')!, iris: (g.getObjectByName('iris') as THREE.Mesh).material as THREE.MeshBasicMaterial };
    }
    const { g, mata, iris } = this.#bos, capek = b.keadaan === 'pulih';
    g.position.set(b.x, b.y, -b.z);
    g.rotation.set(capek ? 0.35 : jepit((b.y - d.y) * 0.02, -0.3, 0.3), jepit((d.x - b.x) * 0.02, -0.4, 0.4), capek ? Math.sin(this.#waktu * 3) * 0.12 : 0);
    mata.scale.set(1, capek ? 0.25 : b.keadaan === 'aba' ? 1.25 : 1, 1); // mata menyipit berarti lengah
    iris.color.set(b.marah || b.keadaan === 'aba' ? WARNA.bahaya : WARNA.asing);
    if (b.keadaan === 'aba' || b.keadaan === 'serang') {
      if (b.serangan === 'terjang') {
        this.#tandaBahaya.visible = true;
        this.#tandaBahaya.position.set(b.tx, b.ty, 0);
        this.#tandaBahaya.scale.setScalar(jariTerjang(b.def) * (b.keadaan === 'aba' ? 1 + b.t * 0.6 : 1));
        this.#tandaBahaya.rotation.z = this.#waktu * 2;
      } else if (b.serangan === 'cincin' && b.keadaan === 'aba') {
        this.#tandaAman.visible = true;
        this.#tandaAman.position.set(b.tx, b.ty, 0);
        this.#tandaAman.scale.setScalar(JARI_CELAH);
      }
    }
  }
}
