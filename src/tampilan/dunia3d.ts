// Menggambar Dunia ke layar. Hanya membaca keadaan game, tidak pernah mengubahnya.
import * as THREE from 'three';
import { DT, JARI_BATU, JARI_CELAH, LAJU_MAJU, TEBAL_SAPU, adalahRintangan, jariTerjang, laserMenyala, sasaran } from '../aturan/simulasi.ts';
import type { Dunia } from '../aturan/simulasi.ts';
import type { IdTempat, JenisMusuh } from '../data/tipe.ts';
import { Awan } from './awan.ts';
import { PabrikBahan, bahanSendiri, bersama } from './bahan.ts';
import type { OpsiBahan } from './bahan.ts';
import { Kumpulan, hitung } from './instan.ts';
import { Langit } from './langit.ts';
import { Pemandangan } from './medan.ts';
import { BENDA, WARNA, buatBos, kapal } from './model.ts';
import type { IdBenda } from './model.ts';
import { Butir, Partikel } from './partikel.ts';
import { Pasca } from './pasca.ts';
import { saatBerubah, setelan } from './setelan.ts';
import { TEMPAT } from './tempat.ts';
import { panaskan } from './panaskan.ts';
import { bahanTekstur, buatTekstur } from './tekstur.ts';

const jepit = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), mulus = (a: number, b: number, x: number) => { const t = jepit((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const V = THREE.Vector3, TAU = Math.PI * 2;
/** Tiang di tiap tempat punya wujud sendiri. Area kenanya sama. */
const TIANG: Partial<Record<IdTempat, IdBenda>> = { hutan: 'batang', ngarai: 'cadas', kawah: 'cadas', bulan: 'taring', kota: 'menara' };
const LOGAM: OpsiBahan = { tekstur: 'logam', skala: 0.32, lekuk: 0.9 }, ENERGI = 'energi';
const RUPA: Partial<Record<IdBenda, [bahan: string, maks: number, opsi?: OpsiBahan]>> = {
  puing: ['karat', 90, { tekstur: 'karat', skala: 0.35 }], drone: ['musuh', 40, LOGAM], turet: ['musuh', 40, LOGAM], penyergap: ['musuh', 40, LOGAM], nyamuk: ['musuh', 60, LOGAM], maling: ['musuh', 8, LOGAM], ranjau: ['musuh', 40, LOGAM],
  laron: ['laron', 60, { tekstur: 'polos', skala: 0.6, dua: true }], laser: ['musuh', 12, LOGAM], pintu: ['dinding', 6, { tekstur: 'logam', skala: 0.09, lekuk: 1.3 }], pipa: ['pipa', 8, { tekstur: 'karat', skala: 0.14 }],
  karang: ['tiangBatu', 14, { tekstur: 'batu', skala: 0.11, logam: 0, lekuk: 1.8 }], cadas: ['tiangBatu', 14, { tekstur: 'batu', skala: 0.11, logam: 0, lekuk: 1.8 }], taring: ['tiangBatu', 14, { tekstur: 'batu', skala: 0.11, logam: 0, lekuk: 1.8 }],
  batang: ['kulitKayu', 14, { tekstur: 'tanah', skala: 0.16, logam: 0, lekuk: 1.8 }], menara: ['tembok', 14, { tekstur: 'tembok', skala: 0.14 }], bongkah: ['bara', 24, { tekstur: 'batu', skala: 0.2, logam: 0 }],
  serpih: ['pungut', 80, { tekstur: 'polos' }], bangkai: ['pungut', 2, { tekstur: 'polos' }], surat: ['pungut', 2, { tekstur: 'polos' }], gelang: ['pungut', 8, { tekstur: 'polos' }], paket: ['pungut', 12, { tekstur: 'polos' }],
  peluru: [ENERGI, 160], bulat: [ENERGI, 400], sinar: [ENERGI, 24],
};
const WARNA_LEDAK: Partial<Record<JenisMusuh, number>> = { nyamuk: 0xff9040, maling: 0x50d8ff, ranjau: 0xff4a20 };

export class Tampilan {
  readonly #r: THREE.WebGLRenderer; readonly #adegan = new THREE.Scene(); readonly #kamera = new THREE.PerspectiveCamera(62, 1, 0.3, 3000);
  readonly #pandangan = new THREE.Frustum(); readonly #m4 = new THREE.Matrix4();
  readonly #pabrik: PabrikBahan; readonly #langit: Langit; readonly #awan: Awan; readonly #pasca: Pasca; readonly #alam: Pemandangan; readonly #percik = new Partikel(); readonly #butir = new Butir();
  readonly #surya = new THREE.DirectionalLight(0xffffff, 1); readonly #hemi = new THREE.HemisphereLight(0xffffff, 0x333333, 0);
  readonly #lampu = [0, 1, 2].map(() => new THREE.PointLight(0xffffff, 0, 70, 1.8)); readonly #kilatan = new THREE.PointLight(0xffa050, 0, 90, 1.6);
  readonly #kumpulan = new Map<IdBenda, Kumpulan>(); readonly #bahan = new Map<string, THREE.Material>();
  readonly #kapal: THREE.Group; #badan: THREE.Mesh<THREE.BufferGeometry, ReturnType<PabrikBahan['buat']>>; readonly #api: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly #bidik: THREE.Mesh; readonly #tandaBahaya: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; readonly #tandaAman: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; readonly #lembar: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; readonly #tandaHujan: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[];
  readonly #tenang = matchMedia('(prefers-reduced-motion: reduce)'); readonly #tikus = { x: 0, y: 0 };
  #tekstur; #mutuTekstur = setelan.tekstur; #tempat: IdTempat | null = null; #detail = -1; #bentuk = 0;
  #bos: { id: string; g: THREE.Group; mata: THREE.Object3D; iris: THREE.MeshBasicMaterial; cincin: THREE.Object3D[]; bahan: ReturnType<PabrikBahan['buat']>[] } | null = null;
  #dunia: Dunia | null = null; #sejak = 0; #usai = 0;
  #guncang = 0; #waktu = 0; #tempuh = 0; #dinamis = 1; #lambat = 0; #melesat = 0; #kena = 0; #kilat = 0; #gelap = 1; #lihatBos = 0; #miring = 0;
  readonly #kam = new V(); readonly #incar = new V();
  /** Sudut pandang saat di menu. */ menu: 'judul' | 'bengkel' | 'jelajah' | 'reruntuh' = 'judul';
  /** Tempat yang tampil di belakang menu dan dialog. */ latar: IdTempat = 'dermaga'; #latarKini = '';

  /** Butuh beberapa detik saat pertama kali dibuka. Halaman tetap bisa bergerak selama itu. */
  static async buat(kanvas: HTMLCanvasElement): Promise<Tampilan> {
    const r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: false, powerPreference: 'high-performance' });
    r.info.autoReset = false; r.shadowMap.type = THREE.PCFShadowMap;
    const langit = new Langit(r), awan = new Awan(r), pasca = new Pasca(r); pasca.atur(setelan);
    const [antara, layar] = pasca.bahan();
    await Promise.all([panaskan(r, [...langit.bahan(), ...awan.bahan(setelan.awan), ...bahanTekstur, ...antara]), panaskan(r, layar, true)]);
    const t = new Tampilan(r, langit, awan, pasca);
    await pasca.siapkan(t.#adegan, t.#kamera);
    t.#gambarSekali();
    return t;
  }
  /** Sebagian kartu grafis baru menyelesaikan programnya saat benda pertama kali digambar. Lebih baik di layar memuat daripada di tengah stage. */
  #gambarSekali() {
    const asli: [THREE.Object3D, boolean, boolean][] = [];
    this.#adegan.traverse((o) => { asli.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
    this.#pasca.rasa.gelap = 1; this.#pasca.gambar(this.#adegan, this.#kamera, 0, bersama.uSurya.value, bersama.uSuryaWarna.value);
    for (const [o, tampak, saring] of asli) { o.visible = tampak; o.frustumCulled = saring; }
  }
  private constructor(r: THREE.WebGLRenderer, langit: Langit, awan: Awan, pasca: Pasca) {
    this.#r = r; const a = this.#adegan;
    this.#tekstur = buatTekstur(r, [128, 256, 512, 1024][setelan.tekstur]!);
    this.#pabrik = new PabrikBahan(this.#tekstur);
    this.#langit = langit; this.#awan = awan; this.#pasca = pasca;
    this.#alam = new Pemandangan(this.#pabrik, () => this.#tekstur);
    this.#kapal = new THREE.Group();
    this.#badan = new THREE.Mesh(kapal(0), this.#pabrik.buat({ tekstur: 'logam', skala: 0.42, lekuk: 0.45 }));
    this.#badan.castShadow = this.#badan.receiveShadow = true;
    this.#api = new THREE.Mesh(this.#bentukApi(), bahanSendiri({
      uniforms: { warna: { value: new THREE.Color(0xff9a3c) }, dorong: { value: 1 } }, lain: { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending },
      vertex: 'uniform float dorong; varying vec2 vU; varying float vR; attribute float jarak; void main(){ vU = uv; vec3 p = position; p.z += jarak * dorong; vR = dot(normalize(normalMatrix*normal), vec3(0.,0.,1.)); gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragment: 'uniform vec3 warna; uniform float uWaktu, dorong; varying vec2 vU; varying float vR; void main(){ float t = vU.y, n = derau(vec3(vU.x*8., t*5. - uWaktu*26., uWaktu*5.), 256.); float a = pow(t, 1.7) * (.55+n*.8) * smoothstep(0.,.8,abs(vR)); vec3 c = mix(warna, vec3(1.,.95,.85), pow(t,5.)); gl_FragColor = vec4(c*a*(2.2+dorong), 1.); /*akhir*/ }',
    }));
    this.#kapal.add(this.#badan, this.#api);
    const tanda = (warna: number, isi: string, jari = 1.3) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(jari * 2, jari * 2), bahanSendiri({ uniforms: { warna: { value: new THREE.Color(warna) }, maju: { value: 0 } }, lain: { transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending },
      vertex: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragment: `varying vec2 vP; uniform vec3 warna; uniform float uWaktu, maju; void main(){ float r = length(vP), s = atan(vP.y,vP.x), k = 0.; ${isi} gl_FragColor = vec4(warna*k, 1.); /*akhir*/ }` })); m.visible = false; m.renderOrder = 30; a.add(m); return m; };
    const pita = 'k += smoothstep(.07,.0,abs(r-1.))*2.2;';
    this.#bidik = tanda(0xffe9c0, 'k = smoothstep(.06,.0,abs(r-.95))*step(.55,abs(sin(s*2.)))*.9 + smoothstep(.05,.0,r)*.8;', 1.1);
    this.#tandaBahaya = tanda(0xff3a1c, `${pita} k += smoothstep(1.,.2,r)*.16 + step(r,1.)*step(.86,fract(r*4.+uWaktu*2.5))*.35; k *= .75+.25*sin(uWaktu*22.);`);
    this.#tandaAman = tanda(0x3dffa0, `${pita} k += step(r,1.)*(.12 + .3*step(.88,fract(r*3.-uWaktu*1.6)));`);
    this.#tandaHujan = Array.from({ length: 12 }, () => tanda(0xff5a2a, 'k = smoothstep(.06,.0,abs(r-1.))*1.6 + smoothstep(.08,.0,abs(r-maju))*1.8 + step(r,1.)*.14;'));
    this.#lembar = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)).setAttribute('ujung', new THREE.BufferAttribute(new Float32Array([0, 1, 1]), 1)), bahanSendiri({ uniforms: { kuat: { value: 1 } }, lain: { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending },
      vertex: 'attribute float ujung; varying float vU; varying vec3 vP; void main(){ vU = ujung; vP = position; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }',
      fragment: 'uniform float kuat, uWaktu; varying float vU; varying vec3 vP; void main(){ float n = fbm(vP*.22 + vec3(0.,0.,uWaktu*3.), 256., 3); gl_FragColor = vec4(vec3(2.6,.42,.12)*(.25+n)*mix(.5,1.,vU)*kuat, 1.); /*akhir*/ }' }));
    this.#lembar.frustumCulled = false; this.#lembar.visible = false; this.#lembar.renderOrder = 12;
    this.#surya.shadow.normalBias = 0.06; this.#surya.shadow.bias = -0.0004;
    const sc = this.#surya.shadow.camera; sc.left = sc.bottom = -72; sc.right = sc.top = 72; sc.near = 1; sc.far = 460;
    a.add(this.#langit.mesh, this.#alam.grup, this.#kapal, this.#surya, this.#surya.target, this.#hemi, ...this.#lampu, this.#kilatan, this.#percik.mesh, this.#butir.mesh, this.#lembar);
    addEventListener('resize', () => this.#ukur());
    addEventListener('pointermove', (e) => { this.#tikus.x = e.clientX / innerWidth * 2 - 1; this.#tikus.y = e.clientY / innerHeight * 2 - 1; });
    saatBerubah(() => { this.#dinamis = 1; this.#terapkan(); });
    this.#terapkan(); this.aturTempat('dermaga');
    for (const id of ['puing', 'peluru'] as const) this.#ambil(id); // mewakili semua benda: bahannya sejenis, jadi programnya sama
  }

  #terapkan() {
    const s = setelan;
    if (s.tekstur !== this.#mutuTekstur) { this.#mutuTekstur = s.tekstur; this.#tekstur = buatTekstur(this.#r, [128, 256, 512, 1024][s.tekstur]!); this.#pabrik.gantiTekstur(this.#tekstur); this.#alam.perbaruiTekstur(); }
    this.#r.shadowMap.enabled = this.#surya.castShadow = s.bayangan > 0;
    const uk = [512, 1024, 2048, 4096][s.bayangan]!;
    if (this.#surya.shadow.mapSize.x !== uk) { this.#surya.shadow.mapSize.set(uk, uk); this.#surya.shadow.map?.dispose(); this.#surya.shadow.map = null; }
    this.#percik.banyak = [0.4, 1, 1.8][s.efek]!;
    this.#pasca.atur(s);
    if (this.#tempat) { const t = this.#tempat; this.#tempat = null; this.aturTempat(t); }
    this.#ukur();
  }
  #ukur() {
    const k = devicePixelRatio * setelan.resolusi * this.#dinamis, w = Math.max(320, Math.round(innerWidth * k)), h = Math.max(180, Math.round(innerHeight * k));
    this.#r.setPixelRatio(1); this.#r.setSize(w, h, false); this.#pasca.ukur(w, h);
    this.#kamera.aspect = innerWidth / innerHeight; this.#kamera.updateProjectionMatrix();
  }
  /** Turunkan resolusi pelan-pelan kalau laptop tidak kuat 60 fps. */
  catatFps(fps: number) {
    if (!setelan.otomatis) return;
    this.#lambat = fps < 52 ? this.#lambat + 1 : 0;
    if (this.#lambat >= 3 && this.#dinamis > 0.5) { this.#dinamis *= 0.86; this.#lambat = 0; this.#ukur(); }
  }
  info() { const i = this.#r.info.render; return { perintah: i.calls, segitiga: i.triangles, digambar: hitung.digambar, dibuang: hitung.dibuang, resolusi: `${this.#pasca.lebar}x${this.#pasca.tinggi}` }; }

  aturTempat(id: IdTempat) {
    if (id === this.#tempat && setelan.detail === this.#detail) return;
    const s = TEMPAT[id], pantul = setelan.cahaya > 0;
    if (id !== this.#tempat) this.#gelap = 1;
    this.#tempat = id; this.#detail = setelan.detail;
    bersama.uKabut.value.set(s.kabut.padat, s.kabut.susut, s.kabut.dasar, s.kabut.batas); bersama.uKabutWarna.value.set(s.kabut.warna).multiplyScalar(s.kabut.terang);
    this.#langit.atur(s, this.#adegan); this.#adegan.environmentIntensity = s.pantul;
    if (!pantul) this.#adegan.environment = null;
    this.#hemi.color.set(s.langit.atas).lerp(new THREE.Color(s.langit.ufuk), 0.6); this.#hemi.groundColor.set(s.langit.tanah); this.#hemi.intensity = pantul ? 0 : 1.6;
    this.#surya.color.set(s.suryaWarna); this.#surya.intensity = s.suryaKuat;
    this.#awan.atur(setelan.awan, s); this.#butir.atur(s.butir, setelan.efek); this.#pasca.warna(s);
    this.#lampu.forEach((l, i) => { l.intensity = s.lampu?.kuat ?? 0; l.color.set(s.lampu?.warna[i] ?? 0xffffff); });
    this.#alam.atur(id, setelan.detail);
    for (const j of ['tiang', 'palang'] as const) this.#ambil(j === 'tiang' ? TIANG[id] ?? 'karang' : 'pipa');
  }

  #ambil(id: IdBenda): Kumpulan {
    let k = this.#kumpulan.get(id);
    if (!k) {
      const [nama, maks, o] = RUPA[id]!; let b = this.#bahan.get(nama);
      if (!b) this.#bahan.set(nama, b = o ? this.#pabrik.buat(o) : new THREE.MeshBasicMaterial({ color: 0xffffff }));
      this.#kumpulan.set(id, k = new Kumpulan(this.#adegan, BENDA[id](), b, maks, nama !== ENERGI));
      k.mulai();
    }
    return k;
  }
  #bentukApi() {
    const satu = (x: number, y: number, z: number, r: number) => { const g = new THREE.ConeGeometry(r, 1, 14, 6, true).translate(0, 0.5, 0), p = g.attributes.position!, u = g.attributes.uv!, j = new Float32Array(p.count); for (let i = 0; i < p.count; i++) { j[i] = p.getY(i) * r * 9; u.setY(i, 1 - p.getY(i)); p.setXYZ(i, p.getX(i) + x, p.getZ(i) + y, z); } g.setAttribute('jarak', new THREE.BufferAttribute(j, 1)); return g.toNonIndexed(); };
    const s = [satu(0, 0, 2.22, 0.3), satu(-1.35, -0.2, 0.9, 0.17), satu(1.35, -0.2, 0.9, 0.17)], g = new THREE.BufferGeometry();
    for (const [n, u] of [['position', 3], ['normal', 3], ['uv', 2], ['jarak', 1]] as const) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(s.flatMap((q) => [...q.attributes[n]!.array])), u));
    return g;
  }
  aturKapal(bentuk: number) {
    if (bentuk === this.#bentuk) return;
    this.#bentuk = bentuk; this.#badan.geometry.dispose(); this.#badan.geometry = kapal(bentuk);
    this.#api.material.uniforms.warna!.value.set(bentuk ? WARNA.asing : 0xff9a3c);
  }
  #buang(o: THREE.Object3D) { o.removeFromParent(); o.traverse((m) => { if (m instanceof THREE.Mesh) m.geometry.dispose(); }); }

  #nyalakan(x: number, y: number, z: number, warna: number, kuat: number) { this.#kilatan.position.set(x, y, -z + 2); this.#kilatan.color.set(warna); this.#kilatan.intensity = Math.max(this.#kilatan.intensity, kuat); }
  #ledak(x: number, y: number, z: number, r: number, warna = 0xffa040) {
    const p = this.#percik, w = this.#waktu;
    p.sembur(w, { x, y, z, n: 14 + r * 7, warna, ukuran: 0.16 + r * 0.05, laju: 22 + r * 5, umur: 0.7, terang: 7, berat: 6 });
    p.sembur(w, { x, y, z, n: 4 + r * 2, warna: 0x8d7f74, ukuran: 0.7 + r * 0.5, laju: 4 + r * 2, umur: 0.8, terang: 0.55, jenis: 1, sebar: r * 0.4 });
    p.sembur(w, { x, y, z, n: 1, warna, ukuran: 2.4 + r * 1.9, laju: 0, umur: 0.38, terang: 1.4, jenis: 2 });
    p.sembur(w, { x, y, z, n: 1, warna: 0xffe0b0, ukuran: 3 + r * 2, laju: 0, umur: 0.16, terang: 3.2, jenis: 3 });
    this.#nyalakan(x, y, z, warna, 300 + r * 260);
  }
  /** Balasan visual untuk kejadian di aturan game. */
  tanggapi(d: Dunia) {
    const p = this.#percik, w = this.#waktu;
    for (const k of d.kejadian) {
      const { x, y, z } = k;
      switch (k.jenis) {
        case 'tembak': p.sembur(w, { x, y, z: 2.4, n: 1, warna: this.#bentuk ? WARNA.asing : 0xffc060, ukuran: 1, laju: 0, umur: 0.08, terang: 3, jenis: 3 }); break;
        case 'kena': p.sembur(w, { x, y, z, n: k.teks ? 5 : 3, warna: k.teks ? 0xfff0a0 : 0xffb060, ukuran: 0.2, laju: 16, umur: 0.35, terang: 6 }); break;
        case 'mental': p.sembur(w, { x, y, z, n: 3, warna: 0xd8d8d0, ukuran: 0.14, laju: 12, umur: 0.3, terang: 2.5, berat: 8 }); break;
        case 'hancur': if (k.teks === 'bos') { for (let i = 0; i < 9; i++) this.#ledak(x + (Math.random() - 0.5) * k.nilai * 2, y + (Math.random() - 0.5) * k.nilai * 2, z + (Math.random() - 0.5) * k.nilai, 4); this.#guncang = 1.6; this.#kilat = 1; } else this.#ledak(x, y, z, k.nilai * (k.teks === 'nyamuk' ? 0.4 : 1), WARNA_LEDAK[k.teks as JenisMusuh]); break;
        case 'ledak': this.#ledak(x, y, z, 4, 0xff5a20); this.#guncang = Math.max(this.#guncang, z < 30 ? 0.7 : 0.2); break;
        case 'terluka': p.sembur(w, { x, y, z: 0.5, n: 16, warna: 0xff6a30, ukuran: 0.18, laju: 18, umur: 0.5, terang: 7 }); p.sembur(w, { x, y, z: 0, n: 3, warna: 0x908880, ukuran: 0.7, laju: 3, umur: 0.5, terang: 0.35, jenis: 1 }); this.#guncang = 1; this.#kena = 1; break;
        case 'pulih': p.sembur(w, { x, y, z: 0, n: 22, warna: WARNA.asing, ukuran: 0.16, laju: 7, umur: 0.8, terang: 4, sebar: 1.4, berat: -4, vz: -12 }); p.sembur(w, { x, y, z: 0, n: 1, warna: WARNA.asing, ukuran: 6, laju: 0, umur: 0.5, terang: 1.6, jenis: 2 }); break;
        case 'pungut': p.sembur(w, { x, y, z: 1, n: 4, warna: WARNA.serpih, ukuran: 0.13, laju: 7, umur: 0.4, terang: 5 }); break;
        case 'bangkai': case 'surat': case 'antar': p.sembur(w, { x, y, z: 1, n: 40, warna: k.jenis === 'bangkai' ? WARNA.asing : 0xffc870, ukuran: 0.2, laju: 16, umur: 0.9, terang: 6, sebar: 1.5, berat: 4 }); p.sembur(w, { x, y, z: 1, n: 1, warna: 0xffd890, ukuran: 9, laju: 0, umur: 0.6, terang: 2, jenis: 2 }); break;
        case 'hindar': this.#melesat = 1; p.sembur(w, { x, y, z: 0, n: 10, warna: this.#bentuk ? WARNA.asing : 0xffc890, ukuran: 0.14, laju: 5, umur: 0.35, terang: 3.5, vx: -d.hx * 16, vy: -d.hy * 16, sebar: 1.2 }); break;
        case 'tepat': this.#kilat = 0.55; p.sembur(w, { x, y, z: 0, n: 2, warna: 0x9fe8ff, ukuran: 10, laju: 0, umur: 0.45, terang: 1.1, jenis: 2 }); p.sembur(w, { x, y, z: 0, n: 26, warna: 0xb8f0ff, ukuran: 0.16, laju: 26, umur: 0.6, terang: 7 }); break;
        case 'kilat': this.#kilat = 0.5; this.#melesat = 1; p.sembur(w, { x, y, z: 0, n: 1, warna: 0xffd070, ukuran: 12, laju: 0, umur: 0.5, terang: 1.3, jenis: 2 }); break;
        case 'jatuh': this.#ledak(x, y, 0.5, 2, 0xff7a30); this.#guncang = Math.max(this.#guncang, 0.5); break;
        case 'maling': p.sembur(w, { x, y, z, n: 14, warna: 0x40e8ff, ukuran: 0.18, laju: 14, umur: 0.6, terang: 5 }); break;
        case 'marah': this.#guncang = 1.2; this.#kilat = 0.4; p.sembur(w, { x, y, z: z - 7, n: 90, warna: 0xff4a20, ukuran: 0.35, laju: 46, umur: 1, terang: 7 }); p.sembur(w, { x, y, z: z - 7, n: 2, warna: 0xff5a30, ukuran: 26, laju: 0, umur: 0.8, terang: 3, jenis: 2 }); break;
      }
    }
  }
  /** Kembang api di latar untuk stage perayaan. */
  #kembangApi(d: Dunia) {
    if (d.stage.tempat !== 'kota' || !d.stage.tenang || Math.random() > 0.022) return;
    const x = (Math.random() - 0.5) * 220, y = 46 + Math.random() * 50, z = 190 + Math.random() * 120, c = [0xff5a3a, 0xffc040, 0x5affb0, 0x70b8ff, 0xff7ad0][Math.floor(Math.random() * 5)]!;
    this.#percik.sembur(this.#waktu, { x, y, z, n: 90, warna: c, ukuran: 1.5, laju: 46, umur: 2, terang: 6, berat: 3, vz: 20 });
    this.#percik.sembur(this.#waktu, { x, y, z, n: 1, warna: c, ukuran: 60, laju: 0, umur: 0.3, terang: 1.5, jenis: 3, vz: 20 });
  }

  /** d null berarti di menu: kapal dipamerkan di dermaga. */
  gambar(d: Dunia | null, langkah: number) {
    const dt = langkah * DT, kam = this.#kamera, k = this.#kapal, r = this.#r, w = this.#waktu += dt, tenang = this.#tenang.matches;
    if (d !== this.#dunia) { this.#dunia = d; this.#sejak = 0; this.#usai = 0; this.#tempuh = 0; this.#gelap = 1; this.#guncang = this.#melesat = this.#kena = this.#lihatBos = 0; this.aturTempat(d?.stage.tempat ?? this.latar); }
    if (!d && this.#latarKini !== this.latar + this.menu) { if (this.#tempat !== this.latar) this.aturTempat(this.latar); this.#latarKini = this.latar + this.menu; this.#sejak = 0; }
    this.#sejak += dt; this.#tempuh += (d ? LAJU_MAJU : this.menu === 'jelajah' ? 14 : 0) * dt;
    this.#guncang = Math.max(0, this.#guncang - dt * 2.6); this.#melesat = Math.max(0, this.#melesat - dt * 2.8); this.#kena = Math.max(0, this.#kena - dt * 3); this.#kilat = Math.max(0, this.#kilat - dt * 5); this.#gelap = Math.max(0, this.#gelap - Math.max(dt, 0.016) * 1.8); this.#kilatan.intensity *= Math.exp(-dt * 9);
    let pandang = setelan.pandang, putarKamera = 0;
    if (d) {
      const lari = d.hasil === 'menang' ? (this.#usai += dt) : 0;
      k.position.set(d.x, d.y, -(lari * lari) * 90);
      k.rotation.set(jepit(d.vy * 0.016, -0.42, 0.42) + lari * 0.2, jepit(-d.vx * 0.006, -0.16, 0.16), jepit(-d.vx * 0.024, -0.75, 0.75));
      if (d.hindar > 0) k.rotation.z += (d.hx >= 0 ? -1 : 1) * (1 - d.hindar / 0.28) * TAU;
      k.visible = d.hasil !== 'kalah' && !(d.kebal > 0 && d.hindar <= 0 && this.#melesat < 0.3 && Math.floor(w * 18) % 2 === 0);
      const h = 1 - Math.exp(-dt * 11); this.#kam.x += (d.x * 0.64 - this.#kam.x) * h; this.#kam.y += (d.y * 0.6 - this.#kam.y) * h;
      kam.position.set(this.#kam.x, this.#kam.y + 3.6, 11.5); this.#incar.set(this.#kam.x * 1.14, this.#kam.y * 1.18, -40);
      // Boss datang: pandangan ditarik ke arahnya sebentar.
      this.#lihatBos += ((d.bos?.keadaan === 'datang' ? 1 : 0) - this.#lihatBos) * (1 - Math.exp(-dt * 2.5));
      if (this.#lihatBos > 0.01 && d.bos) { this.#incar.lerp(new V(d.bos.x, d.bos.y, -d.bos.z), this.#lihatBos * 0.55); pandang -= this.#lihatBos * 12; }
      const buka = tenang ? 1 : mulus(0, 2.1, this.#sejak); // kamera masuk dari samping kapal
      if (buka < 1) { const s = 1 - buka; kam.position.lerp(new V(d.x + 7, d.y - 0.6, -5), s); this.#incar.lerp(new V(d.x, d.y + 0.2, 0), s); }
      if (!tenang) { this.#miring += (-d.vx * 0.0028 - this.#miring) * h; putarKamera = this.#miring; pandang += this.#melesat * 9; }
      const g = tenang ? 0 : this.#guncang ** 2 * setelan.guncang;
      kam.position.x += Math.sin(w * 71) * g * 0.42; kam.position.y += Math.cos(w * 83) * g * 0.42; putarKamera += Math.sin(w * 63) * g * 0.02;
    } else {
      const b = this.menu === 'bengkel', jauh = this.menu === 'jelajah' || this.menu === 'reruntuh', ayun = tenang ? 0 : 1, y = Math.sin(w * 1.1) * 0.14 * ayun;
      this.#kam.set(0, 0, 0);
      k.visible = this.menu !== 'reruntuh';
      if (jauh) { k.position.set(3.4, 0.4 + y, -2); k.rotation.set(0.04, 0.35, 0.1 + Math.sin(w * 0.7) * 0.06 * ayun); kam.position.set(-1.4 + Math.sin(w * 0.13) * 0.8 * ayun, 1.6, 8.5); this.#incar.set(1.2, 0.6, -14); }
      else if (b) { k.position.set(4.6, -8.2 + y, -1); k.rotation.set(0.1, tenang ? -0.8 : w * 0.35, Math.sin(w * 0.8) * 0.05); kam.position.set(0.4, -6.4, 8.2); this.#incar.set(1.4, -8.3, -1); }
      else { k.position.set(4.4, -9.1 + y, -3.4); k.rotation.set(0.05 + Math.sin(w * 0.9) * 0.03 * ayun, 0.62, 0.07 + Math.sin(w * 0.7) * 0.05 * ayun); kam.position.set(-0.6 + this.#tikus.x * 0.7 * ayun, -9 - this.#tikus.y * 0.35 * ayun, 7); this.#incar.set(0.6 + this.#tikus.x * 0.3 * ayun, -8.1, -14); }
      pandang = 48;
    }
    if (Math.abs(kam.fov - pandang) > 0.01) { kam.fov += (pandang - kam.fov) * (this.#sejak < 0.1 ? 1 : 1 - Math.exp(-dt * 9)); kam.updateProjectionMatrix(); }
    kam.up.set(Math.sin(putarKamera), Math.cos(putarKamera), 0); kam.lookAt(this.#incar); kam.updateMatrixWorld();
    this.#pandangan.setFromProjectionMatrix(this.#m4.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse));

    bersama.uWaktu.value = w; bersama.uTempuh.value = this.#tempuh;
    const api = this.#api.material.uniforms.dorong!; api.value += ((d ? 0.85 + this.#melesat * 1.6 + this.#usai * 3 : this.menu === 'jelajah' ? 0.7 : 0.28) - api.value) * 0.2;
    this.#badan.material.userData.kilat.value.setRGB(2.2, 0.35, 0.15).multiplyScalar(this.#kena * 0.6);
    this.#surya.target.position.set(0, 0, d ? -48 : -10); this.#surya.position.copy(bersama.uSurya.value).multiplyScalar(210).add(this.#surya.target.position);
    const l = TEMPAT[this.#tempat!].lampu;
    if (l) this.#lampu.forEach((q, i) => { const n = l.jarak * 3, z = ((i * l.jarak - this.#tempuh) % n + n) % n; q.position.set((i % 2 ? 1 : -1) * 15, 8, 20 - z); });

    r.info.reset(); hitung.digambar = hitung.dibuang = 0;
    for (const s of this.#kumpulan.values()) s.mulai();
    if (d) { this.#gambarIsi(d); this.#kembangApi(d); }
    for (const s of this.#kumpulan.values()) s.selesai();
    this.#gambarBos(d);
    this.#alam.maju(this.#tempuh); this.#butir.ngebut = d ? 1.1 + this.#melesat * 5 : 0; this.#percik.kirim();

    const s = d && d.hasil === 'jalan' ? sasaran(d) : null;
    this.#bidik.visible = !!s;
    if (s) { this.#bidik.position.set(s.x, s.y, -s.z + 3); this.#bidik.scale.setScalar(d!.bos ? 1.8 : 2.5); this.#bidik.rotation.z = w * 0.8; }

    const rasa = this.#pasca.rasa; rasa.melesat = tenang ? 0 : this.#melesat ** 2; rasa.kena = this.#kena ** 2; rasa.kilat = this.#kilat; rasa.gelap = mulus(0, 1, this.#gelap);
    rasa.sekarat = d && d.hasil !== 'menang' ? mulus(0.35, 0.08, d.nyawa / d.kapal.nyawaMaks) : 0;
    this.#langit.ikuti(kam, this.#awan.gambar(kam, this.#pasca.lebar, this.#pasca.tinggi));
    this.#pasca.gambar(this.#adegan, kam, w, bersama.uSurya.value, bersama.uSuryaWarna.value);
  }

  #gambarIsi(d: Dunia) {
    const f = this.#pandangan, w = this.#waktu, kedip = Math.floor(w * 16) % 2 === 0, tempat = d.stage.tempat;
    const kapal = d.kapal.bentuk >= 1;
    for (const m of d.musuh) {
      const siaga = m.aba > 0 && kedip, W = siaga ? 0xfff0c0 : 0xffffff, T = siaga ? 2.6 : 1, tumbuh = mulus(262, 236, m.z), s = tumbuh * (0.4 + 0.6 * mulus(172, 158, m.z));
      if (adalahRintangan(m.jenis)) {
        const naik = (1 - tumbuh) * -46;
        if (m.jenis === 'tiang') this.#ambil(TIANG[tempat] ?? 'karang').tambah(f, m.x, naik, m.z, 1, 0, m.fase, 0);
        else if (m.jenis === 'palang') this.#ambil('pipa').tambah(f, m.x * 0.5, m.y + naik, m.z, 1, 0, 0, 0);
        else if (m.jenis === 'pintu') this.#ambil('pintu').tambah(f, m.x, m.y, m.z, 1);
        else {
          const k = laserMenyala(m, d.waktu), miring = m.pola ? Math.PI / 2 : 0, x = m.pola ? m.x : 0, y = m.pola ? 0 : m.y;
          this.#ambil('laser').tambah(f, x, y, m.z, 1, 0, 0, miring, 0xffffff, 1, k === 'mati' ? 0.25 : 1.4);
          if (k === 'nyala') { this.#ambil('sinar').tambah(f, x, y, m.z, 1, 0, 0, miring, 0xff2a14, 0.2, 5, 0.2); this.#ambil('sinar').tambah(f, x, y, m.z, 1, 0, 0, miring, 0xffd8c0, 0.08, 9, 0.08); }
          else if (k === 'aba' && kedip) this.#ambil('sinar').tambah(f, x, y, m.z, 1, 0, 0, miring, 0xff3a1c, 0.05, 2.4, 0.05);
        }
      }
      else if (m.jenis === 'puing') this.#ambil('puing').tambah(f, m.x, m.y, m.z, m.r * tumbuh, m.fase + w * 0.4, m.fase * 2 + w * 0.3);
      else if (m.jenis === 'ranjau') this.#ambil('ranjau').tambah(f, m.x, m.y, m.z, 1.35 * tumbuh, w * 0.5, w * 0.7, 0, 0xffffff, undefined, 0.4 + 2.4 * Math.max(0, Math.sin(w * 7 + m.fase)));
      else if (m.jenis === 'drone') this.#ambil('drone').tambah(f, m.x, m.y, m.z, 1.3 * s, 0, 0, w * 1.6, W, undefined, T);
      else if (m.jenis === 'turet') this.#ambil('turet').tambah(f, m.x, m.y, m.z, 1.5 * s, Math.atan2(m.y - d.y, m.z), Math.atan2(d.x - m.x, m.z), 0, W, undefined, T);
      else if (m.jenis === 'nyamuk') {
        if (d.stage.laron) { const kepak = 0.62 + 0.38 * Math.sin(w * 17 + m.urut * 1.7), u = 1.1 * s; this.#ambil('laron').tambah(f, m.x, m.y, m.z, u * kepak, 0.25, 0, 0, W, u, T, u * (1.5 - kepak * 0.5)); }
        else this.#ambil('nyamuk').tambah(f, m.x, m.y, m.z, 1.25 * s, 0, 0, Math.sin(w * 9 + m.urut) * 0.22, W, undefined, T);
      }
      else if (m.jenis === 'maling') this.#ambil('maling').tambah(f, m.x, m.y, m.z, 1.5 * s, 0, m.aba ? Math.PI : 0, Math.sin(w * 6) * 0.2, W);
      else this.#ambil('penyergap').tambah(f, m.x, m.y, m.z, 1.35 * s, 0, 0, m.t > 1.15 ? w * 12 : 0, W, undefined, T);
    }
    for (const p of d.peluru) {
      if (p.pandu) { this.#ambil('paket').tambah(f, p.x, p.y, p.z, 0.75, w * 9, w * 7); if (Math.random() < 0.6) this.#percik.sembur(w, { x: p.x, y: p.y, z: p.z, n: 1, warna: 0xffb850, ukuran: 0.5, laju: 1, umur: 0.35, terang: 2.4, jenis: 3 }); }
      else if (p.kawan) for (const g of kapal ? [-0.6, 0.6] : [0]) this.#ambil('peluru').tambah(f, p.x + g, p.y, p.z, 0.2, 0, 0, 0, kapal ? 0x6affc0 : 0xffc04a, 1.7, 5);
      else { this.#ambil('bulat').tambah(f, p.x, p.y, p.z, p.r, 0, 0, 0, 0xff3412, undefined, 2.6); this.#ambil('bulat').tambah(f, p.x, p.y, p.z - p.r * 0.75, p.r * 0.55, 0, 0, 0, 0xffe0a8, undefined, 5); }
    }
    for (const p of d.pungutan) {
      if (p.jenis === 'serpih') this.#ambil('serpih').tambah(f, p.x, p.y, p.z, p.serpih > 8 ? 1.15 : 0.85, 0, w * 3 + p.x);
      else if (p.jenis === 'bangkai') this.#ambil('bangkai').tambah(f, p.x, p.y, p.z, 2, 0.3, w * 1.4);
      else if (p.jenis === 'surat') { this.#ambil('surat').tambah(f, p.x, p.y + Math.sin(w * 2.4) * 0.3, p.z, 1.5, 0, Math.sin(w * 1.7) * 0.7, 0.1); if (Math.random() < 0.3) this.#percik.sembur(w, { x: p.x, y: p.y, z: p.z, n: 1, warna: 0xffd890, ukuran: 0.25, laju: 3, umur: 0.8, terang: 4, sebar: 1.4 }); }
      else this.#ambil('gelang').tambah(f, p.x, p.y, p.z, 1, 0, 0, w * 0.4, 0xffffff, undefined, 1 + 0.35 * Math.sin(w * 5));
    }
    this.#tandaHujan.forEach((m, i) => {
      const t = d.tanda[i]; m.visible = !!t; if (!t) return;
      m.position.set(t.x, t.y, 0); m.scale.setScalar(JARI_BATU); m.material.uniforms.maju!.value = 1 - t.t / 0.95;
      this.#ambil('bongkah').tambah(f, t.x + t.t * 14, t.y + t.t * 62, t.t * 58, 1.3, w * 6, w * 4);
      if (Math.random() < 0.7) this.#percik.sembur(w, { x: t.x + t.t * 14, y: t.y + t.t * 62, z: t.t * 58, n: 1, warna: 0xff7a30, ukuran: 0.9, laju: 3, umur: 0.4, terang: 3, jenis: 3 });
    });
  }

  #gambarBos(d: Dunia | null) {
    const b = d?.bos ?? null;
    if (this.#bos && this.#bos.id !== b?.def.id) { this.#buang(this.#bos.g); this.#bos = null; }
    this.#tandaBahaya.visible = this.#tandaAman.visible = this.#lembar.visible = false;
    if (!d) for (const t of this.#tandaHujan) t.visible = false;
    if (!d || !b) return;
    if (!this.#bos) {
      const bahan: ReturnType<PabrikBahan['buat']>[] = [], ambil = (t: 'batu' | 'logam' | 'karat') => { const kunci = `bos-${t}`; let m = this.#bahan.get(kunci); if (!m) this.#bahan.set(kunci, m = this.#pabrik.buat({ tekstur: t, skala: 0.13, lekuk: 1.3 })); if (!bahan.includes(m as never)) bahan.push(m as never); return m; };
      const g = buatBos(b.def.id, b.def.radius, ambil), cincin: THREE.Object3D[] = [];
      g.traverse((o) => { if (o.name.startsWith('cincin')) cincin.push(o); });
      g.scale.setScalar(1.25); // sedikit lebih besar dari area kenanya supaya terasa mengancam
      this.#adegan.add(g);
      this.#bos = { id: b.def.id, g, cincin, bahan, mata: g.getObjectByName('mata')!, iris: (g.getObjectByName('iris') as THREE.Mesh).material as THREE.MeshBasicMaterial };
    }
    const { g, mata, iris, cincin, bahan } = this.#bos, capek = b.keadaan === 'pulih', w = this.#waktu, aba = b.keadaan === 'aba';
    g.position.set(b.x, b.y + Math.sin(w * 1.3) * 0.3, -b.z);
    g.rotation.set(capek ? 0.38 : jepit((b.y - d.y) * 0.02, -0.3, 0.3), jepit((d.x - b.x) * 0.02, -0.4, 0.4), capek ? Math.sin(w * 3) * 0.12 : 0);
    const cepat = (b.marah ? 2.2 : 1) * (capek ? 0.15 : aba ? 2.6 : 0.6);
    cincin.forEach((c, i) => { c.rotateZ((i % 2 ? -1 : 1) * cepat * DT); });
    mata.scale.set(1, capek ? 0.22 : aba ? 1.25 : 1, 1); // mata menyipit berarti lengah
    iris.color.set(b.marah || aba ? 0xff4a20 : capek ? 0x406a5a : WARNA.asing).multiplyScalar(capek ? 0.8 : aba ? 6 + 3 * Math.sin(w * 30) : 3.4);
    for (const m of bahan) m.userData.kilat.value.setRGB(b.marah ? 0.06 : 0, b.marah ? 0.008 : 0, 0);
    if (!aba && b.keadaan !== 'serang') return;
    if (b.serangan === 'terjang') {
      this.#tandaBahaya.visible = true; this.#tandaBahaya.position.set(b.tx, b.ty, 0);
      this.#tandaBahaya.scale.setScalar(jariTerjang(b.def) * (aba ? 1 + b.t * 0.6 : 1)); this.#tandaBahaya.rotation.z = w * 2;
    } else if (b.serangan === 'cincin' && aba) {
      this.#tandaAman.visible = true; this.#tandaAman.position.set(b.tx, b.ty, 0); this.#tandaAman.scale.setScalar(JARI_CELAH);
    } else if (b.serangan === 'sapu') {
      const p = this.#lembar.geometry.attributes.position!, nyala = !aba, x = b.datar ? 26 : b.tx, y = b.datar ? b.tx : 18;
      p.setXYZ(0, b.x, b.y, -b.z + b.def.radius); p.setXYZ(1, b.datar ? -x : x, b.datar ? y : -y, 0); p.setXYZ(2, x, y, 0); p.needsUpdate = true;
      this.#lembar.visible = nyala || Math.floor(w * 14) % 2 === 0; this.#lembar.material.uniforms.kuat!.value = nyala ? 1 : 0.22;
      this.#ambil('sinar').mulai(); const T = nyala ? TEBAL_SAPU : 0.12, k = this.#ambil('sinar');
      k.tambah(this.#pandangan, b.datar ? 0 : b.tx, b.datar ? b.tx : 0, 0, 1.6, 0, 0, b.datar ? 0 : Math.PI / 2, 0xff3a18, T * 0.8, nyala ? 4 : 1.5, T * 0.8);
      if (nyala) k.tambah(this.#pandangan, b.datar ? 0 : b.tx, b.datar ? b.tx : 0, 0, 1.6, 0, 0, b.datar ? 0 : Math.PI / 2, 0xffe0c0, T * 0.35, 8, T * 0.35);
      k.selesai();
    }
  }
}
