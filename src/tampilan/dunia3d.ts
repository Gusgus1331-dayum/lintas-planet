// Menggambar Dunia ke layar. Hanya membaca keadaan game, tidak pernah mengubahnya.
import * as THREE from 'three';
import type { Rupa } from '../aturan/kapal.ts';
import { DT, LAJU_MAJU, adalahRintangan, laserMenyala, sasaran } from '../aturan/simulasi.ts';
import type { Dunia, Kejadian } from '../aturan/simulasi.ts';
import type { IdSenjata } from '../data/senjata.ts';
import type { IdTempat, JenisMusuh } from '../data/tipe.ts';
import { alih } from './alih.ts';
import { Awan } from './awan.ts';
import { Bahaya3D } from './bahaya3d.ts';
import { PabrikBahan, TANJAK, TEKUK, bahanSendiri, bersama, geserJalan, lengkungkan } from './bahan.ts';
import type { OpsiBahan } from './bahan.ts';
import { Bos3D } from './bos3d.ts';
import { Kumpulan, hitung } from './instan.ts';
import { Angin } from './angin.ts';
import { gambarKroco, tandaLemah } from './kroco.ts';
import { Langit } from './langit.ts';
import { hembusMars, tanggapiMars } from './mars/efek.ts';
import type { AlatEfek } from './mars/efek.ts';
import { LEDAK_MUSUH, RUPA_MUSUH, gambarMusuh } from './mars/musuh.ts';
import { Pemandangan } from './medan.ts';
import { BENDA, WARNA, apiKapal, kapal, kepalaPalu } from './model.ts';
import type { IdBenda } from './model.ts';
import { Butir, Garis, Partikel } from './partikel.ts';
import type { Semburan } from './partikel.ts';
import { Pasca } from './pasca.ts';
import { saatBerubah, setelan } from './setelan.ts';
import { suasana } from './tempat.ts';
import { TEMPAT_MARS } from './mars/tempat.ts';
import type { Suasana } from './tempat.ts';
import { panaskan } from './panaskan.ts';
import { bahanTekstur, buatTekstur } from './tekstur.ts';

const jepit = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), mulus = (a: number, b: number, x: number) => { const t = jepit((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Serangan berat mengguncang kamera waktu mendarat. */
const BERAT: Record<string, number> = { tinju: 0.8, runtuh: 0.7, antena: 0.6, badai: 0.5 };
/** Warna api mesin waktu amarahnya penuh. */
const MARAH = new THREE.Color(0xff4a12);
const V = THREE.Vector3, TAU = Math.PI * 2;
/** Tiang di tiap tempat punya wujud sendiri. Area kenanya sama. */
const TIANG: Partial<Record<IdTempat, IdBenda>> = { hutan: 'batang', ngarai: 'cadas', kawah: 'cadas', bulan: 'taring', kota: 'menara', barak: 'cadas', gurun: 'tiangPasir', karat: 'tiangAntena', bangkai: 'tiangRusuk', jurang: 'tiangTebing', benteng: 'tiangBeton', puncak: 'tiangBasal' };
const LOGAM: OpsiBahan = { tekstur: 'logam', skala: 0.32, lekuk: 0.9, isi: 0.3 }, PUNGUT: OpsiBahan = { tekstur: 'polos' }, ENERGI = 'energi';
const KROCO = (maks: number): [string, number, OpsiBahan] => ['musuh', maks, LOGAM];
const RUPA: Partial<Record<IdBenda, [bahan: string, maks: number, opsi?: OpsiBahan]>> = {
  puing: ['karat', 90, { tekstur: 'karat', skala: 0.35 }], drone: KROCO(40), droneKipas: KROCO(80), droneCapek: KROCO(40), droneSebal: KROCO(40), turet: KROCO(40), penyergap: KROCO(40), nyamuk: KROCO(60), regu: KROCO(64), reguMata: KROCO(64), reguKelopak: KROCO(128), reguBaling: KROCO(64), lembar: ['lembar', 64, { tekstur: 'polos', logam: 0, kalikan: true, isi: 0.45 }], maling: ['musuh', 8, LOGAM], ranjau: ['musuh', 40, LOGAM],
  laron: ['laron', 60, { tekstur: 'polos', skala: 0.6, dua: true }], laser: ['musuh', 12, LOGAM], pintu: ['dinding', 6, { tekstur: 'logam', skala: 0.09, lekuk: 1.3 }], pipa: ['pipa', 8, { tekstur: 'karat', skala: 0.14 }],
  karang: ['tiangBatu', 14, { tekstur: 'batu', skala: 0.11, logam: 0, lekuk: 1.8 }], cadas: ['tiangBatu', 14, { tekstur: 'batu', skala: 0.11, logam: 0, lekuk: 1.8 }], taring: ['tiangBatu', 14, { tekstur: 'batu', skala: 0.11, logam: 0, lekuk: 1.8 }],
  batang: ['kulitKayu', 14, { tekstur: 'tanah', skala: 0.16, logam: 0, lekuk: 1.8 }], menara: ['tembok', 14, { tekstur: 'tembok', skala: 0.14 }], bongkah: ['bara', 24, { tekstur: 'batu', skala: 0.2, logam: 0 }],
  serpih: ['pungut', 80, PUNGUT], bangkai: ['pungut', 2, PUNGUT], surat: ['pungut', 2, PUNGUT], gelang: ['pungut', 8, PUNGUT], paket: ['pungut', 12, PUNGUT],
  bulat: [ENERGI, 400], sinar: [ENERGI, 24], pelStempel: [ENERGI, 200], pelSobek: [ENERGI, 200], pelPaku: [ENERGI, 60], pelLebah: [ENERGI, 120],
  ...RUPA_MUSUH,
};
const WARNA_LEDAK: Partial<Record<JenisMusuh, number>> = { nyamuk: 0xff9040, regu: 0xffc890, drone: 0x7fe8e0, maling: 0x50d8ff, ranjau: 0xff4a20, ...LEDAK_MUSUH };
/** Percikan tiap senjata: cap merah, sobekan kertas, bunga api, dan tetes madu. */
const PERCIK: Record<IdSenjata, Omit<Semburan, 'x' | 'y' | 'z'>> = {
  stempel: { n: 3, warna: 0xffb060, ukuran: 0.2, laju: 16, umur: 0.35, terang: 6 }, sobek: { n: 4, warna: 0xfff0d2, ukuran: 0.3, laju: 11, umur: 0.7, terang: 1.6, berat: 9 },
  paku: { n: 6, warna: 0xc4e4ff, ukuran: 0.13, laju: 34, umur: 0.25, terang: 9, vz: 24 }, lebah: { n: 3, warna: 0xffcf3a, ukuran: 0.26, laju: 8, umur: 0.45, terang: 4, berat: 3 },
  palu: { n: 12, warna: 0xffa24a, ukuran: 0.22, laju: 26, umur: 0.4, terang: 6, berat: 14 },
};
/** Peluru tiap senjata: bentuk, besar, panjang, warna, terang. */
const PELURU: Record<IdSenjata | 'balas', [IdBenda, number, number, number, number]> = {
  stempel: ['pelStempel', 0.45, 1.7, 0xffb03a, 4], sobek: ['pelSobek', 0.75, 1, 0x4a90ff, 3], paku: ['pelPaku', 0.7, 3.4, 0xff8a3c, 5], lebah: ['pelLebah', 0.8, 0.9, 0xffae00, 4],
  palu: ['pelPalu', 1.15, 1.15, 0xff9a3c, 4], balas: ['pelBalas', 1.5, 2.6, 0xff5a20, 6],
};
const MONCONG: Record<IdSenjata, number> = { stempel: 0xffc060, sobek: 0x8ab8ff, paku: 0xa8d8ff, lebah: 0xffd84a, palu: 0xffb060 };

/** Peluru dan sinar: intinya putih panas, tepinya berwarna. */
const bahanEnergi = () => bahanSendiri({
  vertex: `varying vec3 vW; varying float vR; void main(){ vec4 d = modelMatrix * instanceMatrix * vec4(position, 1.); vW = instanceColor - floor(instanceColor/64.)*64.;
    vec3 a = instanceMatrix[0].xyz, b = instanceMatrix[1].xyz, c = instanceMatrix[2].xyz, n = a*normal.x/dot(a,a) + b*normal.y/dot(b,b) + c*normal.z/dot(c,c); vR = abs(dot(normalize(n), normalize(cameraPosition - d.xyz))); gl_Position = layarkan(d); }`,
  fragment: 'varying vec3 vW; varying float vR; void main(){ gl_FragColor = vec4(mix(vW, vec3(1.35,1.05,.7)*max(vW.r, max(vW.g, vW.b)), smoothstep(.72, 1., vR)*.7), 1.); /*akhir*/ }',
});

export class Tampilan {
  readonly #r: THREE.WebGLRenderer; readonly #adegan = new THREE.Scene(); readonly #kamera = new THREE.PerspectiveCamera(62, 1, 0.3, 3000);
  readonly #pandangan = new THREE.Frustum(); readonly #m4 = new THREE.Matrix4();
  readonly #pabrik: PabrikBahan; readonly #langit: Langit; readonly #awan: Awan; readonly #pasca: Pasca; readonly #alam: Pemandangan; readonly #percik = new Partikel(); readonly #butir = new Butir(); readonly #garis = new Garis(); readonly #angin = new Angin();
  readonly #surya = new THREE.DirectionalLight(0xffffff, 1); readonly #hemi = new THREE.HemisphereLight(0xffffff, 0x333333, 0);
  readonly #lampu = [0, 1, 2].map(() => new THREE.PointLight(0xffffff, 0, 70, 1.8)); readonly #kilatan = new THREE.PointLight(0xffa050, 0, 90, 1.6);
  readonly #kumpulan = new Map<IdBenda, Kumpulan>(); readonly #bahan = new Map<string, THREE.Material>();
  readonly #kapal: THREE.Group; #badan: THREE.Mesh<THREE.BufferGeometry, ReturnType<PabrikBahan['buat']>>; readonly #api: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  /** Kepala Palu Pawai, dan ketukan saat terakhir memukul. */ readonly #palu: THREE.Mesh; #pukul = -9;
  readonly #bidik: THREE.Mesh; readonly #bos: Bos3D; readonly #bahaya: Bahaya3D;
  readonly #tenang = matchMedia('(prefers-reduced-motion: reduce)'); readonly #tikus = { x: 0, y: 0 };
  #tekstur; #mutuTekstur = setelan.tekstur; #tempat: IdTempat | null = null; #stage = ''; #suasana: Suasana = suasana('dermaga'); /** Rasa di awal stage dan sejauh apa sudah berpindah. */ #asal: Suasana = this.#suasana; #pindah = 0; #detail = -1; #rupa: Rupa | null = null; #kunciRupa = ''; readonly #warnaApi = new THREE.Color(0xff9a3c);
  #dunia: Dunia | null = null; #sejak = 0; #usai = 0;
  #guncang = 0; #waktu = 0; #tempuh = 0; #dinamis = 1; #lambat = 0; #lancar = 0; #turun = 0; #melesat = 0; #kena = 0; #kilat = 0; #gelap = 1; #lihatBos = 0; #miring = 0; #redup = 0; #kaya = 0; #hadap = 0; #ketukLalu = 0;
  readonly #tikung = new THREE.Vector2(); readonly #keLangit = new THREE.Matrix4(); readonly #dariLangit = new THREE.Matrix4(); readonly #ujung = new V();
  /** Saat benda pertama terlihat, dan saat terakhir kena tembak. */ readonly #lahir = new WeakMap<object, number>(); readonly #kenaSaat = new WeakMap<object, number>();
  readonly #kam = new V(); readonly #incar = new V(); readonly #layar = new V();
  /** Sudut pandang saat di menu. */ menu: 'judul' | 'bengkel' | 'jelajah' | 'reruntuh' = 'judul';
  /** Tempat yang tampil di belakang menu dan dialog. */ latar: IdTempat = 'dermaga'; #latarKini = '';
  /** Letak kapal di layar, 0 sampai 1 dari kiri atas. Balon dialog menempel di sini. */ readonly kapalDiLayar = { x: 0.5, y: 0.6 };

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
    this.#badan = new THREE.Mesh(kapal({ bentuk: 0, stat: { lambung: 0, reaktor: 0, meriam: 0, sirip: 0 }, senjata: 'stempel', laras: 1, modul: [] }), this.#pabrik.buat({ tekstur: 'logam', skala: 0.42, lekuk: 0.45, isi: 0.32 }));
    this.#badan.castShadow = this.#badan.receiveShadow = true;
    this.#api = new THREE.Mesh(this.#bentukApi(), bahanSendiri({
      uniforms: { warna: { value: new THREE.Color(0xff9a3c) }, dorong: { value: 1 } }, lain: { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending },
      vertex: 'uniform float dorong; varying vec2 vU; varying float vR; attribute float jarak; void main(){ vU = uv; vec3 p = position; p.z += jarak * dorong; vR = dot(normalize(normalMatrix*normal), vec3(0.,0.,1.)); gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragment: 'uniform vec3 warna; uniform float uWaktu, dorong; varying vec2 vU; varying float vR; void main(){ float t = vU.y, n = derau(vec3(vU.x*8., t*5. - uWaktu*26., uWaktu*5.), 256.); float a = pow(t, 1.7) * (.55+n*.8) * smoothstep(0.,.8,abs(vR)); vec3 c = mix(warna, vec3(1.,.95,.85), pow(t,5.)); gl_FragColor = vec4(c*a*(2.2+dorong), 1.); /*akhir*/ }',
    }));
    this.#palu = new THREE.Mesh(new THREE.BufferGeometry(), this.#badan.material); this.#palu.castShadow = this.#palu.receiveShadow = true;
    this.#kapal.add(this.#badan, this.#api, this.#palu);
    const tanda = (warna: number, isi: string, jari = 1.3) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(jari * 2, jari * 2), bahanSendiri({ uniforms: { warna: { value: new THREE.Color(warna) }, maju: { value: 0 } }, lain: { transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending },
      vertex: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = layarkan(modelMatrix*vec4(position,1.)); }', fragment: `varying vec2 vP; uniform vec3 warna; uniform float uWaktu, maju; void main(){ float r = length(vP), s = atan(vP.y,vP.x), k = 0.; ${isi} gl_FragColor = vec4(warna*k, 1.); /*akhir*/ }` })); m.visible = false; m.renderOrder = 30; a.add(m); return m; };
    this.#bidik = tanda(0xffe9c0, 'k = smoothstep(.06,.0,abs(r-.95))*step(.55,abs(sin(s*2.)))*.9 + smoothstep(.05,.0,r)*.8;', 1.1);
    this.#bos = new Bos3D(this.#pabrik); this.#bahaya = new Bahaya3D(this.#pabrik);
    this.#surya.shadow.normalBias = 0.06; this.#surya.shadow.bias = -0.0004;
    const sc = this.#surya.shadow.camera; sc.left = sc.bottom = -72; sc.right = sc.top = 72; sc.near = 1; sc.far = 460;
    a.add(this.#langit.mesh, this.#alam.grup, this.#kapal, this.#surya, this.#surya.target, this.#hemi, ...this.#lampu, this.#kilatan, this.#percik.mesh, this.#butir.mesh, this.#garis.mesh, this.#bos.grup, this.#bahaya.grup);
    addEventListener('resize', () => this.#ukur());
    addEventListener('pointermove', (e) => { this.#tikus.x = e.clientX / innerWidth * 2 - 1; this.#tikus.y = e.clientY / innerHeight * 2 - 1; });
    saatBerubah(() => { this.#dinamis = 1; this.#terapkan(); });
    this.#terapkan(); this.aturTempat('dermaga');
    for (const id of ['puing', 'bulat'] as const) this.#ambil(id); // mewakili semua benda: bahannya sejenis, jadi programnya sama
  }

  #terapkan() {
    const s = setelan;
    if (s.tekstur !== this.#mutuTekstur) { this.#mutuTekstur = s.tekstur; this.#tekstur = buatTekstur(this.#r, [128, 256, 512, 1024][s.tekstur]!); this.#pabrik.gantiTekstur(this.#tekstur); this.#alam.perbaruiTekstur(); }
    this.#r.shadowMap.enabled = this.#surya.castShadow = s.bayangan > 0;
    const uk = [512, 1024, 2048, 4096][s.bayangan]!;
    if (this.#surya.shadow.mapSize.x !== uk) { this.#surya.shadow.mapSize.set(uk, uk); this.#surya.shadow.map?.dispose(); this.#surya.shadow.map = null; }
    this.#percik.banyak = [0.4, 1, 1.8][s.efek]!; this.#garis.banyak = this.#angin.banyak = [0.5, 1, 1.4][s.efek]!;
    this.#pasca.atur(s);
    if (this.#tempat) { const t = this.#tempat; this.#tempat = null; this.aturTempat(t, this.#stage); }
    this.#ukur();
  }
  #ukur() {
    const k = devicePixelRatio * setelan.resolusi * this.#dinamis, w = Math.max(320, Math.round(innerWidth * k)), h = Math.max(180, Math.round(innerHeight * k));
    this.#r.setPixelRatio(1); this.#r.setSize(w, h, false); this.#pasca.ukur(w, h);
    this.#kamera.aspect = innerWidth / innerHeight; this.#kamera.updateProjectionMatrix();
  }
  /** Resolusi turun kalau tiga detik berturut-turut di bawah 52 fps, dan dicoba naik lagi setelah lancar. Tiap kali turun, percobaan berikutnya makin lama. */
  catatFps(fps: number) {
    if (!setelan.otomatis) return;
    if (fps < 52) {
      this.#lancar = 0;
      if (++this.#lambat >= 3 && this.#dinamis > 0.5) { this.#dinamis *= 0.86; this.#lambat = 0; this.#turun++; this.#ukur(); }
    } else { this.#lambat = 0; if (this.#dinamis < 1 && ++this.#lancar >= 8 * this.#turun) { this.#dinamis = Math.min(1, this.#dinamis / 0.86); this.#lancar = 0; this.#ukur(); } }
  }
  info() { const i = this.#r.info.render; return { perintah: i.calls, segitiga: i.triangles, digambar: hitung.digambar, dibuang: hitung.dibuang, resolusi: `${this.#pasca.lebar}x${this.#pasca.tinggi}` }; }

  aturTempat(id: IdTempat, stage = '') {
    if (id === this.#tempat && stage === this.#stage && setelan.detail === this.#detail) return;
    const s = this.#asal = this.#suasana = suasana(id, stage), pantul = setelan.cahaya > 0;
    if (id !== this.#tempat || stage !== this.#stage) { this.#gelap = 1; this.#hadap = 0; }
    this.#tempat = id; this.#stage = stage; this.#detail = setelan.detail; this.#pindah = 0;
    bersama.uKabut.value.set(s.kabut.padat, s.kabut.susut, s.kabut.dasar, s.kabut.batas); bersama.uKabutWarna.value.set(s.kabut.warna).multiplyScalar(s.kabut.terang); bersama.uAwan.value.fromArray(s.larut ?? [-1e6, -1e6, -1e6]);
    this.#langit.atur(s, this.#adegan);
    if (!pantul) this.#adegan.environment = null;
    this.#hemi.color.set(s.langit.atas).lerp(new THREE.Color(s.langit.ufuk), 0.6); this.#hemi.groundColor.set(s.langit.tanah);
    this.#surya.color.set(s.suryaWarna);
    this.#awan.atur(setelan.awan, s); this.#butir.atur(s.butir, setelan.efek); this.#pasca.warna(s);
    this.#lampu.forEach((l, i) => l.color.set(s.lampu?.warna[i] ?? 0xffffff));
    this.#alam.atur(id, setelan.detail, s); this.#bahaya.aturTempat(id, id in TEMPAT_MARS); this.#garis.kosongkan(); this.#angin.aturTempat(id, id in TEMPAT_MARS); this.#garis.rona = this.#angin.rona;
    for (const j of ['tiang', 'palang'] as const) this.#ambil(j === 'tiang' ? TIANG[id] ?? 'karang' : 'pipa');
  }
  /** Langit, kabut, dan awan berpindah pelan ke rasa yang dituju stage ini. Langitnya dilukis ulang sedikit demi sedikit, bukan tiap frame. */
  #berpindah(bagian: number) {
    const a = this.#asal, m = a.menuju; if (!m?.jadi) return;
    const [dari, ke] = m.antara ?? [0, 1], t = Math.round(mulus(dari, ke, bagian) * 60) / 60; if (t === this.#pindah) return;
    this.#pindah = t; const s = this.#suasana = alih(a, m.jadi, t), env = this.#adegan.environment;
    bersama.uKabut.value.set(s.kabut.padat, s.kabut.susut, s.kabut.dasar, s.kabut.batas); bersama.uKabutWarna.value.set(s.kabut.warna).multiplyScalar(s.kabut.terang); bersama.uAwan.value.fromArray(s.larut ?? [-1e6, -1e6, -1e6]);
    this.#langit.atur(s, this.#adegan); if (!env) this.#adegan.environment = null;
    this.#surya.color.set(s.suryaWarna); this.#pasca.warna(s); this.#butir.atur(s.butir, setelan.efek); if (s.awan) this.#awan.rasa(s.awan);
  }
  /** Cahaya tiap frame: denyut ketukan, gelap mendadak, matahari yang bergerak, dan arah hadap kapal sesudah membelok. */
  #terangi(d: Dunia | null, dt: number) {
    const w = this.#waktu, ketuk = d ? d.ketuk : w * 1.2, q = ketuk - Math.floor(ketuk), bagian = d && d.stage.panjang ? d.jarak / d.stage.panjang : 0;
    this.#berpindah(bagian); const s = this.#suasana;
    const denyut = ketuk < 0 ? 0 : Math.exp(-q * 4.2) * (this.#tenang.matches ? 0.35 : d ? 1 : 0.4);
    this.#redup += ((d?.gelap ? 1 : 0) - this.#redup) * (1 - Math.exp(-dt * 7)); this.#kaya += ((d?.lapis ?? 0) / 3 - this.#kaya) * (1 - Math.exp(-dt * 1.5));
    const g = this.#redup, b = d?.belok ?? [0, 0]; bersama.uDenyut.value.set(denyut, ketuk, g < 0.01 ? 0 : g); bersama.uTerang.value = 1 - 0.86 * g; bersama.uAngin.value = d ? d.angin + d.dorong[0] : 0;
    // Menikung lama tidak memutar kapal sampai matahari hilang di belakang: makin menjauh dari depan makin pelan, dan jalan lurus mengembalikannya pelan-pelan.
    const p = b[0] * TEKUK * LAJU_MAJU * dt, h = this.#hadap += p * (p * this.#hadap > 0 ? Math.max(0, 1 - Math.abs(this.#hadap) / 1.1) : 1) - this.#hadap * dt / 50, naik = d ? this.#tikung.y * TANJAK : 0;
    bersama.uHadap.value.set(h / TAU, naik / Math.PI); this.#keLangit.makeRotationY(-h).multiply(this.#m4.makeRotationX(naik)); this.#dariLangit.copy(this.#keLangit).transpose();
    this.#adegan.environmentRotation.set(-naik, h, 0);
    const kuat = s.menuju ? s.suryaKuat + (s.menuju.kuat - s.suryaKuat) * bagian : s.suryaKuat, surya = this.#langit.surya.set(...s.surya);
    if (s.menuju) surya.lerp(this.#ujung.set(...s.menuju.surya), bagian); surya.normalize();
    bersama.uSurya.value.copy(surya).applyMatrix4(this.#dariLangit); bersama.uSuryaWarna.value.copy(this.#surya.color).multiplyScalar(kuat);
    this.#surya.intensity = kuat * (1 - 0.88 * g); this.#adegan.environmentIntensity = s.pantul * (1 - 0.8 * g); this.#hemi.intensity = setelan.cahaya > 0 ? 0 : 1.6 * (1 - 0.8 * g);
    this.#surya.target.position.set(0, 0, d ? -48 : -10); this.#surya.position.copy(bersama.uSurya.value).multiplyScalar(210).add(this.#surya.target.position);
    const l = s.lampu;
    this.#lampu.forEach((o, i) => {
      if (!l) { o.intensity = 0; return; }
      const n = l.jarak * 3, z = ((i * l.jarak - this.#tempuh) % n + n) % n - 20, [x, y] = geserJalan(z);
      o.position.set((i % 2 ? 1 : -1) * 15 + x, 8 + y, -z); o.intensity = l.kuat * (1 + (l.ikut ?? 0) * (1.5 * denyut - 0.7)) * (1 - 0.7 * g);
    });
    return bagian;
  }

  #ambil(id: IdBenda): Kumpulan {
    let k = this.#kumpulan.get(id);
    if (!k) {
      const [nama, maks, o] = RUPA[id] ?? ['pungut', 200, PUNGUT]; let b = this.#bahan.get(nama);
      if (!b) this.#bahan.set(nama, b = o ? this.#pabrik.buat({ samar: 'benda', ...o }) : bahanEnergi());
      this.#kumpulan.set(id, k = new Kumpulan(this.#adegan, BENDA[id](), b, maks, id in RUPA && nama !== ENERGI));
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
  aturKapal(rupa: Rupa) {
    const kunci = JSON.stringify(rupa); if (kunci === this.#kunciRupa) return;
    this.#kunciRupa = kunci; this.#rupa = rupa; this.#badan.geometry.dispose(); this.#badan.geometry = kapal(rupa);
    this.#palu.visible = rupa.senjata === 'palu'; if (this.#palu.visible) { this.#palu.geometry.dispose(); this.#palu.geometry = kepalaPalu(rupa); }
    this.#warnaApi.set(rupa.bentuk > 2 ? 0xff7a2a : rupa.bentuk ? WARNA.asing : 0xff9a3c);
  }

  #nyalakan(x: number, y: number, z: number, warna: number, kuat: number) { this.#kilatan.position.set(x, y, -z + 2); this.#kilatan.color.set(warna); this.#kilatan.intensity = Math.max(this.#kilatan.intensity, kuat); }
  #ledak(x: number, y: number, z: number, r: number, warna = 0xffa040) {
    const p = this.#percik, w = this.#waktu;
    p.sembur(w, { x, y, z, n: 14 + r * 7, warna, ukuran: 0.16 + r * 0.05, laju: 22 + r * 5, umur: 0.7, terang: 7, berat: 6 });
    p.sembur(w, { x, y, z, n: 4 + r * 2, warna: 0x8d7f74, ukuran: 0.7 + r * 0.5, laju: 4 + r * 2, umur: 0.8, terang: 0.55, jenis: 1, sebar: r * 0.4 });
    p.sembur(w, { x, y, z, n: 1, warna, ukuran: 2.4 + r * 1.9, laju: 0, umur: 0.38, terang: 1.4, jenis: 2 });
    p.sembur(w, { x, y, z, n: 1, warna: 0xffe0b0, ukuran: 3 + r * 2, laju: 0, umur: 0.16, terang: 3.2, jenis: 3 });
    this.#nyalakan(x, y, z, warna, 300 + r * 260);
  }
  /** Kejadian kena hanya membawa letak, jadi musuhnya dicari yang paling dekat. */
  #kedipkan(d: Dunia, k: Kejadian) {
    let dekat = 9, m: object | null = null;
    for (const q of d.musuh) { const j = Math.hypot(q.x - k.x, q.y - k.y, q.z - k.z); if (j < dekat) { dekat = j; m = q; } }
    if (m) this.#kenaSaat.set(m, this.#waktu);
  }
  /** Balasan visual untuk kejadian di aturan game. */
  tanggapi(d: Dunia) {
    const p = this.#percik, w = this.#waktu;
    for (const k of d.kejadian) {
      const { x, y, z } = k; this.#bahaya.tanggapi(k, d); if (d.amarah) tanggapiMars(k, d, this.#alatMars);
      switch (k.jenis) {
        case 'tembak': this.#pukul = d.ketuk; for (let i = 0; i < d.kapal.laras; i++) p.sembur(w, { x: x + (i - (d.kapal.laras - 1) / 2) * 0.85, y, z: 2.4, n: 1, warna: MONCONG[d.kapal.senjata], ukuran: d.kapal.senjata === 'paku' ? 1.7 : 1, laju: 0, umur: 0.08, terang: 3, jenis: 3 }); break;
        case 'kena': if (k.bos) this.#bos.kena(k.bos, !!k.teks); else this.#kedipkan(d, k); p.sembur(w, { x, y, z, ...PERCIK[d.kapal.senjata], ...(k.teks ? { warna: 0xfff0a0, n: 6 } : {}) });
          if (d.kapal.senjata === 'stempel') p.sembur(w, { x, y, z: z - 0.6, n: 1, warna: 0xff5a38, ukuran: 1.1, laju: 0, umur: 0.2, terang: 2.2, jenis: 2 }); break;
        case 'mental': p.sembur(w, { x, y, z, n: 3, warna: 0xd8d8d0, ukuran: 0.14, laju: 12, umur: 0.3, terang: 2.5, berat: 8 }); break;
        case 'hancur': if (k.teks === 'bos') { for (let i = 0; i < 9; i++) this.#ledak(x + (Math.random() - 0.5) * k.nilai * 2, y + (Math.random() - 0.5) * k.nilai * 2, z + (Math.random() - 0.5) * k.nilai, 4); this.#guncang = 1.6; this.#kilat = 1; } else this.#ledak(x, y, z, k.nilai * (k.teks === 'nyamuk' ? 0.4 : k.teks === 'regu' ? 0.55 : 1), WARNA_LEDAK[k.teks as JenisMusuh]); break;
        case 'ledak': this.#ledak(x, y, z, 4, 0xff5a20); this.#guncang = Math.max(this.#guncang, z < 30 ? 0.7 : 0.2); break;
        case 'terluka': p.sembur(w, { x, y, z: 0.5, n: 16, warna: 0xff6a30, ukuran: 0.18, laju: 18, umur: 0.5, terang: 7 }); p.sembur(w, { x, y, z: 0, n: 3, warna: 0x908880, ukuran: 0.7, laju: 3, umur: 0.5, terang: 0.35, jenis: 1 }); this.#guncang = 1; this.#kena = 1; break;
        case 'mendarat': this.#guncang = Math.max(this.#guncang, BERAT[k.teks!] ?? 0); break;
        case 'pulih': p.sembur(w, { x, y, z: 0, n: 22, warna: WARNA.asing, ukuran: 0.16, laju: 7, umur: 0.8, terang: 4, sebar: 1.4, berat: -4, vz: -12 }); p.sembur(w, { x, y, z: 0, n: 1, warna: WARNA.asing, ukuran: 6, laju: 0, umur: 0.5, terang: 1.6, jenis: 2 }); break;
        case 'pungut': p.sembur(w, { x, y, z: 1, n: 4, warna: WARNA.serpih, ukuran: 0.13, laju: 7, umur: 0.4, terang: 5 }); break;
        case 'bangkai': case 'surat': case 'antar': p.sembur(w, { x, y, z: 1, n: 40, warna: k.jenis === 'bangkai' ? WARNA.asing : 0xffc870, ukuran: 0.2, laju: 16, umur: 0.9, terang: 6, sebar: 1.5, berat: 4 }); p.sembur(w, { x, y, z: 1, n: 1, warna: 0xffd890, ukuran: 9, laju: 0, umur: 0.6, terang: 2, jenis: 2 }); break;
        case 'hindar': this.#melesat = 1; p.sembur(w, { x, y, z: 0, n: 10, warna: this.#rupa?.bentuk ? apiKapal(this.#rupa.bentuk) : 0xffc890, ukuran: 0.14, laju: 5, umur: 0.35, terang: 3.5, vx: -d.hx * 16, vy: -d.hy * 16, sebar: 1.2 }); break;
        case 'tepat': this.#kilat = 0.55; p.sembur(w, { x, y, z: 0, n: 2, warna: 0x9fe8ff, ukuran: 10, laju: 0, umur: 0.45, terang: 1.1, jenis: 2 }); p.sembur(w, { x, y, z: 0, n: 26, warna: 0xb8f0ff, ukuran: 0.16, laju: 26, umur: 0.6, terang: 7 }); break;
        case 'kilat': this.#kilat = 0.5; this.#melesat = 1; p.sembur(w, { x, y, z: 0, n: 1, warna: 0xffd070, ukuran: 12, laju: 0, umur: 0.5, terang: 1.3, jenis: 2 }); break;
        case 'maling': p.sembur(w, { x, y, z, n: 14, warna: 0x40e8ff, ukuran: 0.18, laju: 14, umur: 0.6, terang: 5 }); break;
        case 'marah': this.#guncang = 1.2; this.#kilat = 0.4; p.sembur(w, { x, y, z: z - 7, n: 90, warna: 0xff4a20, ukuran: 0.35, laju: 46, umur: 1, terang: 7 }); p.sembur(w, { x, y, z: z - 7, n: 2, warna: 0xff5a30, ukuran: 26, laju: 0, umur: 0.8, terang: 3, jenis: 2 }); break;
      }
    }
  }
  readonly #alatMars: AlatEfek = { sembur: (o) => this.#percik.sembur(this.#waktu, o), ledak: (x, y, z, r, w) => this.#ledak(x, y, z, r, w), guncang: (n) => { this.#guncang = Math.max(this.#guncang, n); }, kilat: (n) => { this.#kilat = Math.max(this.#kilat, n); }, hawa: { panas: 0, api: 0 } };
  /** Yang ikut hidup di sekitar jalan: uap dari pipa dan cerobong, dan kembang api pas ketukan di malam perayaan. */
  #ramaikan(d: Dunia) {
    const p = this.#percik, w = this.#waktu, ketuk = Math.floor(d.ketuk), pas = ketuk !== this.#ketukLalu; this.#ketukLalu = ketuk;
    const peluang = 0.05 + 0.2 * bersama.uDenyut.value.x ** 2;
    for (const [x, y, z] of this.#alam.uap(this.#tempuh)) if (Math.random() < peluang) p.sembur(w, { x, y, z, n: 1, warna: 0xe8ded0, ukuran: y > 0 ? 3 : 1.5, laju: 1.6, umur: 1.7, terang: 0, jenis: 1, vx: d.angin, vy: 9, vz: -24 });
    if (!pas || d.stage.tempat !== 'kota' || !d.stage.tenang || Math.random() > 0.6) return;
    const x = (Math.random() - 0.5) * 240, y = 46 + Math.random() * 50, z = 190 + Math.random() * 120, c = [0xff5a3a, 0xffc040, 0x5affb0, 0x70b8ff, 0xff7ad0][Math.floor(Math.random() * 5)]!;
    p.sembur(w, { x, y, z, n: 90, warna: c, ukuran: 1.5, laju: 46, umur: 2, terang: 6, berat: 3, vz: 20 });
    p.sembur(w, { x, y, z, n: 1, warna: c, ukuran: 60, laju: 0, umur: 0.3, terang: 1.5, jenis: 3, vz: 20 });
  }

  /** d null berarti di menu: kapal dipamerkan di dermaga. */
  gambar(d: Dunia | null, langkah: number) {
    const dt = langkah * DT, kam = this.#kamera, k = this.#kapal, r = this.#r, w = this.#waktu += dt, tenang = this.#tenang.matches;
    if (d !== this.#dunia) { this.#dunia = d; this.#alatMars.hawa.panas = this.#alatMars.hawa.api = 0; this.#sejak = 0; this.#usai = 0; this.#tempuh = 0; this.#gelap = 1; this.#guncang = this.#melesat = this.#kena = this.#lihatBos = 0; this.aturTempat(d?.stage.tempat ?? this.latar, d?.stage.nama); this.#bos.siapkan(d?.stage.bos); this.#garis.kosongkan(); }
    if (!d && this.#latarKini !== this.latar + this.menu) { this.aturTempat(this.latar); this.#latarKini = this.latar + this.menu; this.#sejak = 0; }
    this.#sejak += dt; this.#tempuh += (d ? LAJU_MAJU : this.menu === 'jelajah' ? 14 : 0) * dt;
    this.#guncang = Math.max(0, this.#guncang - dt * 2.6); this.#melesat = Math.max(0, this.#melesat - dt * 2.8); this.#kena = Math.max(0, this.#kena - dt * 3); this.#kilat = Math.max(0, this.#kilat - dt * 5); this.#gelap = Math.max(0, this.#gelap - Math.max(dt, 0.016) * 1.8); this.#kilatan.intensity *= Math.exp(-dt * 9);
    // Kapal dan kamera miring masuk tikungan. Belokan jalannya sendiri dihitung dari jadwal, jadi terlihat dari jauh sebelum sampai.
    const bt = 1 - Math.exp(-dt * 5), t2 = this.#tikung; t2.x += ((d?.belok[0] ?? 0) - t2.x) * bt; t2.y += ((d?.belok[1] ?? 0) - t2.y) * bt; lengkungkan(d);
    const bagian = this.#terangi(d, dt), kilat = d && d.antreKilat > 0 ? 1 : 0;
    let pandang = setelan.pandang, putarKamera = 0;
    if (d) {
      const lari = d.hasil === 'menang' ? (this.#usai += dt) : 0;
      k.position.set(d.x, d.y, -(lari * lari) * 90);
      k.rotation.set(jepit(d.vy * 0.016 + t2.y * 0.2, -0.46, 0.46) + lari * 0.2, jepit(-d.vx * 0.006 - t2.x * 0.2, -0.32, 0.32), jepit(-d.vx * 0.022 - t2.x * 0.42, -0.88, 0.88));
      if (d.hindar > 0) k.rotation.z += (d.hx >= 0 ? -1 : 1) * (1 - d.hindar / 0.28) * TAU;
      k.visible = d.hasil !== 'kalah' && !(d.kebal > 0 && d.hindar <= 0 && this.#melesat < 0.3 && Math.floor(w * 18) % 2 === 0);
      const h = 1 - Math.exp(-dt * 11); this.#kam.x += (d.x * 0.64 - this.#kam.x) * h; this.#kam.y += (d.y * 0.6 - this.#kam.y) * h;
      kam.position.set(this.#kam.x, this.#kam.y + 3.6, 11.5); this.#incar.set(this.#kam.x * 1.14 + t2.x * 4.5, this.#kam.y * 1.18 + t2.y * 2.5, -40);
      // Boss datang: pandangan ditarik ke arahnya sebentar.
      this.#lihatBos += ((d.bos?.keadaan === 'datang' ? 1 : 0) - this.#lihatBos) * (1 - Math.exp(-dt * 2.5));
      if (this.#lihatBos > 0.01 && d.bos) { this.#incar.lerp(new V(d.bos.x, d.bos.y, -d.bos.z), this.#lihatBos * 0.55); pandang -= this.#lihatBos * 12; }
      const buka = tenang ? 1 : mulus(0, 2.1, this.#sejak); // kamera masuk dari samping kapal
      if (buka < 1) { const s = 1 - buka; kam.position.lerp(new V(d.x + 7, d.y - 0.6, -5), s); this.#incar.lerp(new V(d.x, d.y + 0.2, 0), s); }
      if (!tenang) { this.#miring += (-d.vx * 0.0028 - this.#miring) * h; putarKamera = this.#miring + t2.x * 0.11; pandang += Math.max(this.#melesat, kilat * 0.7) * 11 + Math.abs(t2.x) * 3; }
      const g = tenang ? 0 : this.#guncang ** 2 * setelan.guncang;
      kam.position.x += Math.sin(w * 71) * g * 0.42; kam.position.y += Math.cos(w * 83) * g * 0.42; putarKamera += Math.sin(w * 63) * g * 0.02;
      // Getar halus dari udara: makin kencang anginnya dan makin tajam tikungannya, makin terasa.
      const h2 = tenang ? 0 : (0.008 + Math.hypot(d.angin + d.dorong[0], d.dorong[1]) * 0.003 + Math.abs(t2.x) * 0.014 + this.#melesat * 0.03) * setelan.guncang;
      kam.position.x += (Math.sin(w * 23) + Math.sin(w * 37.3)) * h2; kam.position.y += (Math.sin(w * 29.1) + Math.sin(w * 41.7)) * h2;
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
    const t = this.#layar.copy(k.position).project(kam); this.kapalDiLayar.x = t.x / 2 + 0.5; this.kapalDiLayar.y = 0.5 - t.y / 2;
    this.#pandangan.setFromProjectionMatrix(this.#m4.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse));

    bersama.uWaktu.value = w; bersama.uTempuh.value = this.#tempuh; k.updateMatrixWorld();
    const api = this.#api.material.uniforms.dorong!, { hawa } = this.#alatMars, bara = Math.min(1, hawa.panas); this.#api.material.uniforms.warna!.value.copy(this.#warnaApi).lerp(MARAH, bara); api.value += ((d ? 0.85 + hawa.api + this.#melesat * 1.6 + this.#usai * 3 : this.menu === 'jelajah' ? 0.7 : 0.28) - api.value) * 0.2;
    // Palu menghantam pas ketukan, lalu ditarik mundur pelan-pelan sampai siap lagi.
    const pk = d ? d.ketuk - this.#pukul : tenang ? 1 : (w * 1.2) % 1, maju = pk < 0 ? 0 : pk < 0.05 ? pk / 0.05 : Math.max(0, 1 - (pk - 0.05) / 0.7) ** 2; this.#palu.position.z = 0.42 - 0.75 * maju;
    this.#badan.material.userData.kilat.value.setRGB(2.2, 0.35, 0.15).multiplyScalar(this.#kena * 0.6 + bara * 0.1);
    r.info.reset(); hitung.digambar = hitung.dibuang = 0;
    for (const s of this.#kumpulan.values()) s.mulai();
    if (d) { this.#gambarIsi(d); if (dt > 0) { this.#ramaikan(d); this.#hembuskan(d, dt, tenang ? 0 : 1, kilat); if (d.amarah) hembusMars(d, dt, this.#alatMars); } const daun = this.#ambil('lembar'); this.#angin.gambar((lx, ly, z, s, rx, ry, rz, warna, sy, ada) => daun.tambah(this.#pandangan, lx, ly, z, s, rx, ry, rz, warna, s, 1, s * sy, ada)); }
    for (const s of this.#kumpulan.values()) s.selesai();
    this.#bos.gambar(d, dt); this.#bahaya.gambar(d, dt);
    this.#alam.maju(this.#tempuh, bagian, this.#dariLangit); this.#garis.maju(dt, this.#angin.pita); this.#butir.ngebut = d ? 1.1 + this.#melesat * 5 + kilat * 2 : 0; this.#percik.kirim();

    const s = d && d.hasil === 'jalan' ? sasaran(d) : null;
    this.#bidik.visible = !!s;
    if (s) { this.#bidik.position.set(s.x, s.y, -s.z + 3); this.#bidik.scale.setScalar(d!.bos ? 1.8 : 2.5); this.#bidik.rotation.z = w * 0.8; }

    const rasa = this.#pasca.rasa; rasa.melesat = tenang ? 0 : Math.max(this.#melesat ** 2, kilat * 0.35); rasa.kaya = this.#kaya; rasa.kena = this.#kena ** 2; rasa.kilat = this.#kilat; rasa.gelap = mulus(0, 1, this.#gelap); rasa.panas = hawa.panas;
    rasa.sekarat = d && d.hasil !== 'menang' ? mulus(0.35, 0.08, d.nyawa / d.kapal.nyawaMaks) : 0;
    this.#langit.ikuti(kam, this.#awan.gambar(kam, this.#pasca.lebar, this.#pasca.tinggi), this.#keLangit);
    this.#pasca.gambar(this.#adegan, kam, w, bersama.uSurya.value, bersama.uSuryaWarna.value);
  }

  /** Garis angin di sekitar kapal dan uap di ujung sayap. */
  #hembuskan(d: Dunia, dt: number, gerak: number, kilat: number) {
    const g = this.#garis, t = Math.abs(this.#tikung.x), kuat = gerak * jepit((t - 0.3) * 0.7 + (Math.abs(d.vx) / d.kapal.laju - 0.8) * 0.5 + this.#melesat * 0.6, 0, 0.7);
    g.lahirkan(dt, d.x, d.y, gerak * (1.5 + this.#melesat * 70 + kilat * 26 + t * 9), [d.angin + d.dorong[0], d.dorong[1]]);
    const [ax, ay] = this.#angin.arah; this.#angin.maju(dt, d.x, d.y, [d.angin + d.dorong[0], d.dorong[1]], !gerak); bersama.uHanyut.value.x += ax * dt * 1.6; bersama.uHanyut.value.y += ay * dt * 1.6;
    const x = d.kapal.bentuk > 2 ? 3.3 : d.kapal.bentuk > 1 ? 3 : 2.82;
    for (const s of [0, 1] as const) g.catat(s, this.#ujung.set(s ? x : -x, 0.16, 0.5).applyMatrix4(this.#kapal.matrixWorld), kuat * (this.#suasana.kabut.padat < 0.001 ? 0.4 : 1), Math.min(31, Math.round(dt / DT)));
  }
  /** 0 belum ada, 1 utuh. Yang datang dari jauh menebal pelan-pelan, dan tidak pernah lebih cepat dari sedetik walau munculnya dekat. */
  #ada(o: object, z: number, jauh: number, dekat: number) {
    let t = this.#lahir.get(o); if (t === undefined) this.#lahir.set(o, t = this.#waktu);
    return Math.min(1, jepit((jauh - z) / (jauh - dekat), 0, 1), (this.#waktu - t) / 1.1);
  }

  #gambarIsi(d: Dunia) {
    const f = this.#pandangan, w = this.#waktu, kedip = Math.floor(w * 16) % 2 === 0, tempat = d.stage.tempat;
    for (const m of d.musuh) {
      const siaga = m.aba > 0 && kedip, W = siaga ? 0xfff0c0 : 0xffffff, T = siaga ? 2.6 : 1, a = m.jenis === 'puing' || m.jenis === 'ranjau' || adalahRintangan(m.jenis) ? this.#ada(m, m.z, 258, 150) : m.jenis === 'regu' ? 1 : this.#ada(m, m.z, 176, 128);
      const P = jepit(1 - (w - (this.#kenaSaat.get(m) ?? -9)) / 0.11, 0, 1) * 0.75;
      const taruh = (id: IdBenda, x: number, y: number, s: number, rx = 0, ry = 0, rz = 0, warna = 0xffffff, sz = s, terang = 1, sy = s, dz = 0, pudar = 1) => this.#ambil(id).tambah(f, x, y, m.z + dz, s, rx, ry, rz, warna, sz, terang, sy, a * pudar, P);
      if (d.amarah) tandaLemah(m, d, taruh);
      if (gambarKroco(m, d, w, +siaga, taruh) || gambarMusuh(m, d, w, +siaga, taruh)) continue;
      if (m.jenis === 'tiang') taruh(TIANG[tempat] ?? 'karang', m.x, 0, 1, 0, m.fase);
      else if (m.jenis === 'palang') taruh('pipa', m.x * 0.5, m.y, 1);
      else if (m.jenis === 'pintu') taruh('pintu', m.x, m.y, 1);
      else if (m.jenis === 'laser') {
        const k = laserMenyala(m, d.ketuk), miring = m.pola ? Math.PI / 2 : 0, x = m.pola ? m.x : 0, y = m.pola ? 0 : m.y;
        taruh('laser', x, y, 1, 0, 0, miring, 0xffffff, 1, k === 'mati' ? 0.25 : 1.4);
        if (k === 'nyala') taruh('sinar', x, y, 1, 0, 0, miring, 0xff2a14, 0.2, 5 * a, 0.2);
        else if (k === 'aba' && kedip) taruh('sinar', x, y, 1, 0, 0, miring, 0xff3a1c, 0.05, 2.4 * a, 0.05);
      }
      else if (m.jenis === 'puing') taruh('puing', m.x, m.y, m.r, m.fase + w * 0.4, m.fase * 2 + w * 0.3);
      else if (m.jenis === 'ranjau') taruh('ranjau', m.x, m.y, 1.35, w * 0.5, w * 0.7, 0, 0xffffff, 1.35, 0.4 + 2.6 * bersama.uDenyut.value.x);
      else if (m.jenis === 'turet') taruh('turet', m.x, m.y, 1.5, Math.atan2(m.y - d.y, m.z), Math.atan2(d.x - m.x, m.z), 0, W, 1.5, T);
      else if (m.jenis === 'nyamuk') {
        if (d.stage.laron) { const kepak = 0.62 + 0.38 * Math.sin(w * 17 + m.urut * 1.7), u = 1.1; taruh('laron', m.x, m.y, u * kepak, 0.25, 0, 0, W, u, T, u * (1.5 - kepak * 0.5)); }
        else taruh('nyamuk', m.x, m.y, 1.25, 0, 0, Math.sin(w * 9 + m.urut) * 0.22, W, 1.25, T);
      }
      else if (m.jenis === 'maling') taruh('maling', m.x, m.y, 1.5, 0, m.aba ? Math.PI : 0, Math.sin(w * 6) * 0.2, W);
      else taruh('penyergap', m.x, m.y, 1.35, 0, 0, m.t > 1.15 ? w * 12 : Math.sin(w * 3 + m.fase) * 0.2 + (m.tx - m.x) * -0.03, W, 1.35, T);
    }
    for (const p of d.peluru) {
      if (p.rupa === 'paket') { this.#ambil('paket').tambah(f, p.x, p.y, p.z, 0.75, w * 9, w * 7); if (Math.random() < 0.6) this.#percik.sembur(w, { x: p.x, y: p.y, z: p.z, n: 1, warna: 0xffb850, ukuran: 0.5, laju: 1, umur: 0.35, terang: 2.4, jenis: 3 }); }
      else if (p.kawan) {
        const j = p.rupa ?? 'stempel', [id, s, sz, warna, terang] = PELURU[j], berat = j === 'palu' || j === 'balas', putar = j === 'balas' ? w * 16 : j === 'lebah' ? Math.sin(w * 34 + p.x) * 0.5 : j === 'sobek' ? p.z * 0.09 + p.vx : 0;
        this.#ambil(id).tambah(f, p.x, p.y, p.z, s, Math.atan2(p.vy, p.vz) + (j === 'palu' ? p.z * -0.13 : 0), -Math.atan2(p.vx, p.vz), putar, j === 'stempel' && d.kapal.bentuk % 3 ? 0x6affc0 : warna, sz, terang);
        if (berat) this.#percik.sembur(w, { x: p.x, y: p.y, z: p.z - s, n: 1, warna: j === 'balas' ? 0xff6a24 : 0xffa040, ukuran: s * 0.62, laju: 2.5, umur: j === 'balas' ? 0.5 : 0.22, terang: j === 'balas' ? 3.4 : 1.6, jenis: 3 });
      }
      else this.#ambil('bulat').tambah(f, p.x, p.y, p.z, p.r * 1.1, 0, 0, 0, 0xff3412, undefined, 3.4);
    }
    for (const p of d.pungutan) {
      const a = p.jenis === 'serpih' ? 1 : this.#ada(p, p.z, 172, 120);
      if (p.jenis === 'serpih') this.#ambil('serpih').tambah(f, p.x, p.y, p.z, p.serpih > 8 ? 1.15 : 0.85, 0, w * 3 + p.x);
      else if (p.jenis === 'bangkai') this.#ambil('bangkai').tambah(f, p.x, p.y, p.z, 2, 0.3, w * 1.4, 0, 0xffffff, 2, 1, 2, a);
      else if (p.jenis === 'surat') { this.#ambil('surat').tambah(f, p.x, p.y + Math.sin(w * 2.4) * 0.3, p.z, 1.5, 0, Math.sin(w * 1.7) * 0.7, 0.1, 0xffffff, 1.5, 1, 1.5, a); if (Math.random() < 0.3 * a) this.#percik.sembur(w, { x: p.x, y: p.y, z: p.z, n: 1, warna: 0xffd890, ukuran: 0.25, laju: 3, umur: 0.8, terang: 4, sebar: 1.4 }); }
      else this.#ambil('gelang').tambah(f, p.x, p.y, p.z, 1, 0, 0, w * 0.4, 0xffffff, 1, 0.8 + 0.7 * bersama.uDenyut.value.x, 1, a);
    }
  }
}
