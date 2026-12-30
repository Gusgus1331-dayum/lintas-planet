// Semua tanda serangan yang datar: jalur, garis, lingkaran, air, aliran. Satu bahan dan satu perintah gambar untuk semuanya.
// Bahasanya tetap di mana-mana: bahaya = merah bergaris miring dengan pinggir gelap, aman = hijau berlingkar penuh.
// Hitung mundurnya juga selalu sama: isinya melebar atau lingkarannya mengecil, dan pas menyentuh pinggir, serangannya mendarat.
import * as THREE from 'three';
import { bahanSendiri } from './bahan.ts';

/** Nomornya dibaca shader di bawah. */
export const RUPA = { jalur: 0, lantai: 1, garis: 2, sorot: 3, aman: 4, luar: 5, sasar: 6, air: 7, muka: 8, alir: 9, layar: 10, cahaya: 11, jalan: 12, pintu: 13 } as const;
export const MERAH = 0xff2418, HIJAU = 0x34ff94;
type Tiga = readonly [number, number, number];
export interface IsiTanda {
  w?: number; kuat?: number; /** 0 sampai 1 selama aba-aba. */ maju?: number; /** Sedang mendarat. */ nyala?: number; /** Baru terkunci. */ kilat?: number;
  /** Jari-jari atau setengah lebar daerahnya. */ r?: number; /** Lebar ujung jauhnya dibanding ujung dekat. */ ciut?: number; /** Dianggap sejauh ini di belakang letaknya, supaya kapal tidak tertutup. */ mundur?: number;
}
export const mulus = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const warna = new THREE.Color(), MAKS = 160, UKURAN = 20;
export class Tanda {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  readonly #isi = new THREE.InstancedInterleavedBuffer(new Float32Array(MAKS * UKURAN), UKURAN).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedInterleavedBuffer; #n = 0;
  constructor() {
    const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(2, 2, 1, 12); // dibagi memanjang supaya ikut membengkok di tikungan
    g.index = p.index; g.setAttribute('position', p.attributes.position!);
    ['aP', 'aU', 'aV', 'aW', 'aD'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(this.#isi, 4, i * 4)));
    g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, bahanSendiri({ uniforms: { uKetukan: { value: 0 }, uTebal: { value: 0 } }, vertex: VERTEX, fragment: FRAGMENT,
      lain: { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } }));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 12;
  }
  /** 0 sampai 1: belang dan pinggir gelap lebih tebal, untuk tempat yang langitnya sudah merah. */
  set tebal(v: number) { this.mesh.material.uniforms.uTebal!.value = v; }
  mulai(denyut: number) { this.#n = 0; this.mesh.material.uniforms.uKetukan!.value = denyut; }
  /** `u` dan `v` setengah lebar dan setengah tinggi bidangnya, z ke depan positif seperti di aturan game. */
  tambah(rupa: number, x: number, y: number, z: number, u: Tiga, v: Tiga, o: IsiTanda = {}) {
    const kuat = o.kuat ?? 1; if (this.#n >= MAKS || kuat < 0.004) return;
    warna.set(o.w ?? MERAH);
    this.#isi.array.set([x, y, -z, rupa, u[0], u[1], -u[2], o.ciut ?? 1, v[0], v[1], -v[2], o.mundur ?? 0, warna.r, warna.g, warna.b, kuat, o.maju ?? 1, o.nyala ?? 0, o.kilat ?? 0, o.r ?? 1], this.#n++ * UKURAN);
  }
  /** Bercak cahaya bulat yang menghadap kamera. */
  cahaya(x: number, y: number, z: number, r: number, w: number, kuat = 1) { this.tambah(RUPA.cahaya, x, y, z, [r, 0, 0], [0, r, 0], { w, kuat }); }
  selesai() {
    this.mesh.geometry.instanceCount = this.#n; this.mesh.visible = this.#n > 0;
    this.#isi.clearUpdateRanges(); this.#isi.addUpdateRange(0, this.#n * UKURAN); this.#isi.needsUpdate = true;
  }
}

const VERTEX = /* glsl */`attribute vec4 aP, aU, aV, aW, aD; varying vec2 vQ, vS; flat varying vec4 vW, vD; flat varying float vJ;
void main(){
  vS = position.xy; vJ = aP.w; vW = aW; vD = aD;
  float l = mix(1., aU.w, vS.y*.5 + .5); vQ = vec2(vS.x*length(aU.xyz)*l, vS.y*length(aV.xyz));
  if(aP.w == 10.){ gl_Position = vec4(vS, -.9999, 1.); return; }
  vec3 p = aP.xyz + aU.xyz*vS.x*l + aV.xyz*vS.y; gl_Position = layarkan(vec4(p, 1.));
  vec4 b = layarkan(vec4(p + normalize(p - cameraPosition)*aV.w, 1.)); if(gl_Position.w > .1 && b.w > .1) gl_Position.z = b.z/b.w*gl_Position.w;
}`;
const FRAGMENT = /* glsl */`varying vec2 vQ, vS; flat varying vec4 vW, vD; flat varying float vJ; uniform float uWaktu, uKetukan, uTebal;
float garis(float d, float w){ float f = fwidth(d); w = max(w, f*.8); return 1. - smoothstep(w - f*.5, w + f*.7, abs(d)); }
float belang(float s){ float f = fwidth(s)*2.; return mix(.5, smoothstep(.5 - f, .5 + f, abs(fract(s) - .5)*2.), smoothstep(1., .3, f)); }
// Bidang lebar tidak boleh lebih terang dari ini: pendarnya menyilaukan satu layar.
const vec3 PUTIH = vec3(1.3, 1.2, 1.1);
void main(){
  vec2 q = vQ; float maju = vD.x, nyala = vD.y, kilat = vD.z, r = vD.w, a = 0., d = 0.; vec3 c = vW.rgb*1.7, k = vec3(0.); int j = int(vJ + .5);
  // Derau dihitung di satu tempat untuk semua rupa: tiap panggilan dibentangkan saat shader disiapkan, dan Firefox menyiapkannya satu-satu.
  float n = 0., n2 = 0., w1 = 0.;
  if(j == 2 || j == 8) w1 = derau(j == 2 ? vec3(q.y*.9, uWaktu*22., 3.) : vec3(q.x*.1 + uWaktu*.2, q.y*.1, uWaktu*.3), 256.);
  if(j == 7 || j == 8){
    n = fbm(j == 7 ? vec3(q.x*.3 + uWaktu*.5, q.y*.42 - uWaktu*1.1, uWaktu*.5) : vec3(q.x*.17 + w1*2., q.y*.15 + uWaktu*1.3, uWaktu*.4), 256., 3)*1.14;
    n2 = fbm(j == 7 ? vec3(q.x*.6 - uWaktu*.4 + n*2., q.y*.8 - uWaktu*1.6, 7.) : vec3(q.x*.33 - w1*3. + uWaktu*.4, q.y*.25 + uWaktu*2., 4.), 256., 3)*1.14;
  }
  if(j == 0){ // jalur terlarang: garis miring, isinya melebar dari tengah sampai menyentuh pinggir
    d = abs(q.x); float dalam = smoothstep(r + .03, r - .03, d), g = belang((q.x + q.y)/3.4 - uWaktu*.35), isi = smoothstep(maju*r + .06, maju*r - .06, d);
    a = dalam*(.16 + .14*maju + .1*g); k = c*dalam*(.13*g + isi*(.06 + .1*maju + .06*uKetukan)) + c*.9*dalam*garis(d - maju*r, .07);
    a += uTebal*dalam*(.55 - .4*g); k += c*dalam*g*uTebal*.3;
    float pinggir = .34 + uTebal*.4; a = max(a, .8*garis(d - r, pinggir)); k = k*(1. - garis(d - r, pinggir)*.8) + c*.6*exp(-abs(d - r)*2.) + PUTIH*garis(d - r, .1);
    k += (c*.42 + PUTIH*.04)*dalam*nyala + PUTIH*kilat*(.12*dalam + garis(d - r, .3));
    float u = smoothstep(1., .72, abs(vS.y)); k *= u; a *= u;
  } else if(j == 1){ // lantai jalur: anak panah berlari ke arah kapal, isinya merambat dari jauh ke dekat
    d = abs(q.x); float dalam = smoothstep(r + .03, r - .03, d), g = belang((q.y - d*.75)/6. + uWaktu*1.6), t = .5 - vS.y*.5, isi = smoothstep(maju + .01, maju - .01, t);
    a = dalam*(.3 + .2*isi); k = c*dalam*g*(.22 + .4*isi) + c*dalam*isi*.12 + PUTIH*.8*dalam*garis((t - maju)*30., .22) + c*.7*exp(-abs(d - r)*1.4) + PUTIH*.8*garis(d - r, .1);
    a = max(a, .7*garis(d - r, .4)*.6); k += c*dalam*nyala + PUTIH*kilat*garis(d - r, .3); float u = smoothstep(1., .55, vS.y); k *= u; a *= u;
  } else if(j == 2){ // laser: garis tipis menebal, lalu menyala berinti putih
    d = abs(q.x); float w = mix(.045, r*.5, maju*maju), dalam = smoothstep(r + .03, r - .03, d), g = belang((q.x + q.y)/1.7 - uWaktu*.8), hidup = 1. - nyala;
    a = dalam*(.24 + .2*maju)*hidup; k = hidup*(c*dalam*g*(.1 + .16*maju) + c*(.9 + .5*uKetukan)*garis(d, w) + PUTIH*garis(d, w*.3)*(.3 + .7*maju) + c*.45*exp(-d*1.6)*maju + c*.8*garis(d - r, .05)*step(.45, fract(q.y*.45)));
    float l = r*(.86 + .28*w1); k += nyala*(c*.75*exp(-max(0., d - l)*1.9) + (PUTIH*.95 - c*.3)*smoothstep(l*.85, l*.4, d)); a = max(a, nyala*smoothstep(l + .5, l, d)*.8); k += PUTIH*kilat*garis(d, r*.8)*.7;
  } else if(j == 3){ // berkas cahaya: ujung dekat (v -1) lebar, ujung jauh di pemancarnya
    float s = abs(vS.x), t = vS.y*.5 + .5; k = c*(r > .5 ? (.06 + .12*maju)*(.55 + .45*belang(q.y/9. - uWaktu*2.)) + nyala*.2 : smoothstep(1., .1, s)*mix(.16, .8, t*t))*smoothstep(0., .04, t);
  } else if(j == 4){ // aman: lingkaran penuh hijau, lingkaran luar menutup sampai pas ketukan
    d = length(q); float dalam = smoothstep(r + .03, r - .03, d), s = atan(q.y, q.x)*1.2732, h = d - r - .9 - .3*uKetukan, w = abs(fract(s) - .5)*.7854*d, R = r + (1. - maju)*13.;
    a = .62*garis(d - r, .55); k = c*dalam*(.03 + .06*uKetukan + .16*nyala) + c*1.1*garis(d - r, .24) + PUTIH*garis(d - r, .07) + c*.4*exp(-abs(d - r)*1.3);
    k += c*1.1*step(0., h)*step(h, 1.15)*smoothstep(.04, -.04, w - h*.62) + (c*.7 + PUTIH*.55)*garis(d - R, mix(.09, .26, maju))*smoothstep(0., .06, maju)*(1. - nyala)*step(r, d);
  } else if(j == 5){ // semua di luar lingkaran ini kena
    d = length(q); float luar = smoothstep(r + .2, r + .5, d), g = belang((q.x + q.y)/4.2 - uWaktu*.3), m = maju*maju; a = luar*(.08 + .3*m + .1*g*maju); k = c*luar*(g*(.05 + .24*m) + .5*m*exp(-(d - r)*.45));
    k += nyala*luar*(c*.32 + PUTIH*garis(d - r - (1. - nyala)*30., .7)); a *= smoothstep(1., .6, max(abs(vS.x), abs(vS.y))); k *= smoothstep(1., .6, max(abs(vS.x), abs(vS.y)));
  } else if(j == 6){ // titik jatuh: silang merah, lingkarannya mengecil sampai pas
    d = length(q); float dalam = smoothstep(r + .03, r - .03, d), x = min(abs(q.x + q.y), abs(q.x - q.y))*.7071, R = mix(r*3.4, r, maju);
    a = max(dalam*(.22 + .2*maju + .25*uTebal), .75*garis(d - r, .42 + uTebal*.4)); k = c*dalam*(.1 + .3*maju*maju) + c*1.1*garis(d - r, .17) + PUTIH*garis(d - r, .06) + (c*.8 + PUTIH*.5)*garis(x, .13)*step(d, r*.62)*step(r*.2, d);
    k += (c + PUTIH*.45)*garis(d - R, .1 + .1*maju)*step(r, d)*smoothstep(0., .08, maju) + PUTIH*kilat*garis(d - r, .4) + nyala*dalam*(c*.6 + PUTIH*.2);
  } else if(j == 7){ // air pasang: y 0 adalah garis batasnya, r tinggi airnya sekarang
    float o = (sin(q.x*.55 + uWaktu*2.1)*.6 + sin(q.x*1.3 - uWaktu*3.3)*.4)*min(.9, .12 - r*.09), b = q.y - r - o, air = smoothstep(.06, -.06, b);
    a = air*.62; k = air*(c*(.12 + .22*n*n) + c*.55*pow(max(0., 1. - abs(n - .5)*7.), 3.) + c*.75*exp(b*.55) + PUTIH*.5*pow(max(0., 1. - abs(n2 - .5)*8.), 2.)*exp(b*.6)) + PUTIH*(.75 + .5*nyala)*garis(b + .1*n2, .13 + .2*n2);
    float mati = smoothstep(.02, -.02, q.y)*(1. - air), px = abs(fract(q.x/6.) - .5)*6., py = q.y - 1.5 - .5*uKetukan;
    a += mati*(.12 + .16*maju); k += vec3(1.7, .2, .13)*mati*belang((q.x + q.y)/3.4 - uWaktu*.35)*(.07 + .2*maju);
    a = max(a, .7*garis(q.y, .36)); k += PUTIH*(1. + .5*uKetukan)*garis(q.y, .13) + vec3(.2, 1.7, .9)*(garis(py + px*.75, .13) + garis(py - .8 + px*.75, .13))*step(px, 1.15)*(1. - nyala);
    float u = smoothstep(1., .8, abs(vS.x)); a *= u; k *= u;
  } else if(j == 8){ // permukaan air yang menjorok ke depan
    float u = smoothstep(1., .1, vS.y)*smoothstep(1., .7, abs(vS.x));
    a = .6*u; k = u*(c*(.13 + .2*w1) + (c*.7 + PUTIH*.25)*(pow(max(0., 1. - abs(n - .5)*7.), 3.) + .5*pow(max(0., 1. - abs(n2 - .5)*7.), 3.)));
  } else if(j == 9){ float t = vS.y*.5 + .5; k = c*1.5*t*t*smoothstep(1., .9, t)*smoothstep(1., .1, abs(vS.x)); a = max(k.r, k.b)*.2; }
  else if(j == 10){ // pinggir layar: diam = balok tebal, jalan = panah berlari. Bingkainya penuh saat perintah mulai berlaku, lalu habis pas selesai
    vec2 p = vec2(vS.x*r, vS.y), e = vec2(r, 1.) - abs(p); d = min(e.x, e.y); float s = e.y < e.x ? (p.y > 0. ? abs(p.x) : 2. + r*2. - abs(p.x)) : r + 1. - p.y, S = 2. + 2.*r, ada = smoothstep(maju*S + .01, maju*S - .01, s);
    float pola = kilat > .5 ? belang((s - abs(d - .034)*1.6)*7. - uWaktu*2.2) : step(.1, fract(s*5.5)), pita = smoothstep(.014, .017, d)*smoothstep(.054, .051, d);
    a = .55*smoothstep(.0, .004, d)*smoothstep(.068, .062, d); k = c*pita*pola*mix(.1, 1.15, ada) + PUTIH*.35*pita*pola*ada*nyala; k += c*(.1 + .14*uKetukan + .2*nyala)*exp(-d*(7.5 - 2.5*nyala));
  } else if(j == 11){ d = length(vS); k = c*(pow(max(0., 1. - d), 3.) + .5*pow(max(0., 1. - d*3.), 2.)); }
  else if(j == 12){ // jalan aman: panah hijau menuju celahnya
    d = abs(q.x); float dalam = smoothstep(r, r - .3, d), g = belang((q.y + d*.7)/9. - uWaktu*1.1), u = smoothstep(1., .75, abs(vS.y)); k = u*(c*dalam*(.08 + .3*g*(.6 + .4*uKetukan)) + c*.9*garis(d - r, .18) + c*.3*exp(-abs(d - r)*.9)); a = u*.22*dalam;
  } else { // bibir pintu: putus-putus selama lubangnya masih pindah, penuh kalau sudah berhenti
    d = length(q); float s = atan(q.y, q.x)*1.9099, luar = smoothstep(r, r + .1, d)*smoothstep(r + 4.2, r + 4., d), g = belang((q.x + q.y)/2.6), putus = mix(smoothstep(.36, .4, abs(fract(s + uWaktu*.5) - .5)*2.), 1., nyala);
    a = luar*.45; k = vec3(1.5, .16, .1)*luar*g*.4*(1. - nyala*.55) + c*1.5*garis(d - r - .3, .3)*putus + PUTIH*garis(d - r - .3, .1)*putus + c*.4*exp(-abs(d - r)*.9)*(.6 + .4*uKetukan) + PUTIH*kilat*garis(d - r - .3, .8) + c*nyala*smoothstep(r, r - .3, d)*.1;
  }
  gl_FragColor = vec4(k*vW.a, min(a, 1.)*min(1., vW.a)); /*akhir*/
}`;
