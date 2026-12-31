// Semua tanda serangan yang datar: jalur, garis, lingkaran, air, aliran. Satu bahan dan satu perintah gambar untuk semuanya.
// Yang dilihat pemain bendanya, tandanya cuma membantu. Jadi tengahnya tembus pandang, dan tepinya persis di batas kena.
// Bahasanya tetap di mana-mana: bahaya = garis bergigi, giginya menunjuk ke sisi yang kena. Aman = garis hijau polos dengan panah.
// Hitung mundurnya juga selalu sama: busurnya menutup atau tepinya merapat, dan pas bertemu, serangannya mendarat.
// Gaya Tegas di Pengaturan memakai tampilan lama: merah bergaris miring dan lingkaran yang mengecil.
import * as THREE from 'three';
import { bahanSendiri } from './bahan.ts';
import { setelan } from './setelan.ts';

// ---------- Yang menentukan keterbacaan gaya Ramah. Jarak dalam satuan dunia: kapal pemain selebar 6 sampai 7, layar sekitar 25. ----------
/** Setengah tebal garis tepi, dan setengah tebal bayangan gelap di belakangnya. Bayangannya membuat garisnya terbaca di langit terang. */
const TEPI = 0.055, BAYANG = 0.2;
/** Panjang gigi ke arah yang kena, dan jarak antar giginya. */
const GIGI = 0.5, SELA_GIGI = 1.5;
/** Tepi yang merapat berangkat dari sejauh ini di luar batasnya. */
const RAPAT = 2;
/** Mulai dan selesai berubah oranye, dalam ketukan sebelum mendarat. */
const HANGAT = [1.1, 0.8] as const;
/** Kilat mendarat meluruh secepat ini tiap ketukan. */
const REDUP = 5;

/** Nomornya dibaca shader di bawah. */
export const RUPA = { jalur: 0, lantai: 1, garis: 2, sorot: 3, aman: 4, luar: 5, sasar: 6, air: 7, muka: 8, alir: 9, layar: 10, cahaya: 11, jalan: 12, pintu: 13, bayang: 14 } as const;
/** MERAH berarti "warna bahaya". Di gaya Ramah dia digambar kuning gading, lalu oranye di ketukan terakhir. */
export const MERAH = 0xff2418, HIJAU = 0x34ff94;
type Tiga = readonly [number, number, number];
export interface IsiTanda {
  w?: number; kuat?: number; /** 0 sampai 1 selama aba-aba. */ maju?: number; /** Sedang mendarat. */ nyala?: number; /** Baru terkunci. */ kilat?: number;
  /** Jari-jari atau setengah lebar daerahnya. */ r?: number; /** Lebar ujung jauhnya dibanding ujung dekat. */ ciut?: number; /** Dianggap sejauh ini di belakang letaknya, supaya kapal tidak tertutup. */ mundur?: number;
}
export const mulus = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const warna = new THREE.Color(), GADING = new THREE.Color(0xffecb8), JINGGA = new THREE.Color(0xff8c28), MAKS = 160, UKURAN = 20;
export class Tanda {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  readonly #isi = new THREE.InstancedInterleavedBuffer(new Float32Array(MAKS * UKURAN), UKURAN).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedInterleavedBuffer; #n = 0;
  /** Sisa ketukan sampai serangan yang sedang digambar mendarat, negatif sesudahnya. null: dikira-kira dari `maju`. */
  sisa: number | null = null;
  constructor() {
    const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(2, 2, 1, 12); // dibagi memanjang supaya ikut membengkok di tikungan
    g.index = p.index; g.setAttribute('position', p.attributes.position!);
    ['aP', 'aU', 'aV', 'aW', 'aD'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(this.#isi, 4, i * 4)));
    g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, bahanSendiri({ uniforms: { uKetukan: { value: 0 }, uTebal: { value: 0 }, uTegas: { value: 0 } }, vertex: VERTEX, fragment: FRAGMENT,
      lain: { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } }));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 12;
  }
  /** 0 sampai 1: bagian gelapnya lebih tebal, untuk tempat yang langitnya sudah merah. */
  set tebal(v: number) { this.mesh.material.uniforms.uTebal!.value = v; }
  mulai(denyut: number) { const u = this.mesh.material.uniforms; this.#n = 0; this.sisa = null; u.uKetukan!.value = denyut; u.uTegas!.value = setelan.tanda; }
  /** `u` dan `v` setengah lebar dan setengah tinggi bidangnya, z ke depan positif seperti di aturan game. */
  tambah(rupa: number, x: number, y: number, z: number, u: Tiga, v: Tiga, o: IsiTanda = {}) {
    const kuat = o.kuat ?? 1; if (this.#n >= MAKS || kuat < 0.004) return;
    const maju = o.maju ?? 1, w = o.w ?? MERAH, s = this.sisa; let kilat = o.kilat ?? 0; warna.set(w);
    if (!setelan.tanda) {
      if (w === MERAH) warna.lerpColors(GADING, JINGGA, s === null ? mulus(0.6, 0.72, maju) : mulus(HANGAT[0], HANGAT[1], s));
      if (rupa !== RUPA.layar) kilat = Math.max(kilat * 0.6, s === null ? o.nyala ?? 0 : s <= 0 ? Math.exp(s * REDUP) : 0);
    }
    this.#isi.array.set([x, y, -z, rupa, u[0], u[1], -u[2], o.ciut ?? 1, v[0], v[1], -v[2], o.mundur ?? 0, warna.r, warna.g, warna.b, kuat, maju, o.nyala ?? 0, kilat, o.r ?? 1], this.#n++ * UKURAN);
  }
  /** Bercak cahaya bulat yang menghadap kamera. */
  cahaya(x: number, y: number, z: number, r: number, w: number, kuat = 1) { this.tambah(RUPA.cahaya, x, y, z, [r, 0, 0], [0, r, 0], { w, kuat }); }
  /** Bayangan lonjong di lantai, supaya letak dan jauhnya benda yang melayang di atasnya terbaca. */
  bayang(x: number, z: number, r: number, panjang: number, kuat = 1, y = -9.9) { this.tambah(RUPA.bayang, x, y, z, [r, 0, 0], [0, 0, panjang], { kuat }); }
  selesai() {
    this.mesh.geometry.instanceCount = this.#n; this.mesh.visible = this.#n > 0;
    this.#isi.clearUpdateRanges(); this.#isi.addUpdateRange(0, this.#n * UKURAN); this.#isi.needsUpdate = true;
  }
}

const VERTEX = /* glsl */`attribute vec4 aP, aU, aV, aW, aD; varying vec2 vQ, vS; flat varying vec4 vW, vD; flat varying float vJ, vRebah;
void main(){
  vS = position.xy; vJ = aP.w; vRebah = step(.7, abs(aV.z)/length(aV.xyz)); vW = aW; vD = aD;
  float l = mix(1., aU.w, vS.y*.5 + .5); vQ = vec2(vS.x*length(aU.xyz)*l, vS.y*length(aV.xyz));
  if(aP.w == 10.){ gl_Position = vec4(vS, -.9999, 1.); return; }
  vec3 p = aP.xyz + aU.xyz*vS.x*l + aV.xyz*vS.y; gl_Position = layarkan(vec4(p, 1.));
  vec4 b = layarkan(vec4(p + normalize(p - cameraPosition)*aV.w, 1.)); if(gl_Position.w > .1 && b.w > .1) gl_Position.z = b.z/b.w*gl_Position.w;
}`;
const angka = (n: number) => n.toFixed(3);
const FRAGMENT = /* glsl */`varying vec2 vQ, vS; flat varying vec4 vW, vD; flat varying float vJ, vRebah; uniform float uWaktu, uKetukan, uTebal, uTegas;
float garis(float d, float w){ float f = fwidth(d); w = max(w, f*.8); return 1. - smoothstep(w - f*.5, w + f*.7, abs(d)); }
float belang(float s){ float f = fwidth(s)*2.; return mix(.5, smoothstep(.5 - f, .5 + f, abs(fract(s) - .5)*2.), smoothstep(1., .3, f)); }
// Bidang lebar tidak boleh lebih terang dari ini: pendarnya menyilaukan satu layar.
const vec3 PUTIH = vec3(1.3, 1.2, 1.1);
/** Timpa dengan warna ini, bukan menambah cahaya: garisnya tetap terbaca di langit terang dan tidak berpendar satu layar. */
void timpa(inout vec3 k, inout float a, vec3 w, float m){ k = mix(k, w, m); a = mix(a, 1., m); }
/** Gaya Ramah. Semua tanda memakai cara yang sama, bedanya cuma jaraknya dihitung dari garis tengah atau dari titik tengah. */
void ramah(int j, vec2 q, float riak, out vec3 k, out float a){
  float maju = vD.x, nyala = vD.y, kilat = vD.z, r = vD.w; vec3 c = vW.rgb*1.15; k = vec3(0.); a = 0.;
  bool bulat = j == 4 || j == 5 || j == 6 || j == 13, lantai = j == 1, aman = j == 4 || j == 12 || j == 13;
  float keliling = 6.28319*r, s = bulat ? atan(q.x, q.y)/6.28319 : 0., e = (bulat ? length(q) : abs(q.x)) - r, ke = j == 5 ? e : -e; // ke: sejauh apa di dalam yang kena
  float f = fwidth(e), dalam = smoothstep(-f, f, ke), t = .5 - vS.y*.5, w = ${angka(TEPI)} + .05*kilat;
  if(aman){ c = mix(c, vec3(dot(c, vec3(.3, .6, .1))), .3); kilat *= .5; }
  // Isinya hampir tidak ada: cukup rona tipis di dekat tepi, supaya kelihatan sisi mana yang dimaksud.
  k = c*dalam*(j == 5 ? 0. : .018 + .1*exp(-ke*2.2) + .14*kilat); a = dalam*(j == 5 ? .05 + .2*maju*maju : j == 13 ? 0. : .03);
  if(lantai){ float isi = smoothstep(maju + .008, maju - .008, t); a += dalam*(.1 + .16*isi); k += c*dalam*.05*isi; timpa(k, a, c, dalam*garis((t - maju)*60., .1)*.8*step(maju, .995)); }
  if(j == 13) a += .3*smoothstep(0., .1, e)*smoothstep(3.6, .4, e);
  timpa(k, a, vec3(.03, .02, .015), (j == 5 ? 0. : .4 + .3*uTebal)*smoothstep(${angka(BAYANG)}, .02, abs(e)));
  if(j < 3 || j == 5 || j == 6){ // gigi
    float n = bulat ? floor(keliling/${angka(SELA_GIGI)} + .5) : 1., g = bulat ? s*n : q.y/${angka(SELA_GIGI)}, satu = bulat ? keliling/n : ${angka(SELA_GIGI)}, p = min(${angka(GIGI)}, r*.4);
    if(!lantai) timpa(k, a, c, .75*dalam*smoothstep(p + f, p - f, ke)*garis(abs(fract(g + ke*.3) - .5)*satu, .045));
  }
  // Tepinya. Yang bulat menyala mengikuti busurnya: berangkat dari atas ke dua arah dan bertemu di bawah pas mendarat.
  float b = abs(s)*2., busur = bulat && j != 13 ? smoothstep(maju + .004, maju - .004, b) : 1.;
  if(j == 13) busur = mix(smoothstep(.34, .4, abs(fract(s*12. + uWaktu*.4) - .5)*2.), 1., nyala);
  timpa(k, a, c*(1. + .8*kilat), garis(e, w*mix(.6, bulat ? 1.7 : 1., busur))*mix(.4, 1., busur)*(j == 5 ? 0. : 1.));
  if(bulat && j != 5 && j != 13){ float u = maju*3.14159; vec2 p = vec2(abs(q.x), q.y) - r*vec2(sin(u), cos(u)); timpa(k, a, PUTIH, smoothstep(.2 + f, .2 - f, length(p))*step(maju, .995)); }
  // Yang lurus: tepi kedua merapat dari luar dan menyatu pas mendarat.
  if(!bulat && !lantai) timpa(k, a, c, garis(e - ${angka(RAPAT)}*(1. - maju), ${angka(TEPI)}*.55)*mix(.2, .75, maju)*smoothstep(0., .08, maju)*step(maju, .995));
  if(j == 5) k += c*nyala*.5*dalam*garis(e - (1. - nyala)*30., .5);
  if(j == 4){ float h = e - .7 - .25*uKetukan; k += c*.8*step(0., h)*step(h, .8)*smoothstep(.04, -.04, abs(fract(s*4. + .5) - .5)*.25*keliling - h*.6)*(1. - nyala); }
  if(j == 12) k += vRebah*c*.08*dalam*belang((q.y + abs(q.x)*.7)/9. - uWaktu*.8);
  if(j == 2){ // laser: jejak bidikan tipis, lalu berkasnya sendiri
    float d = abs(q.x), l = r*(.86 + .28*riak); timpa(k, a, c, .45*garis(d, .03)*(1. - nyala));
    k = k*(1. - nyala) + nyala*(c*.7*exp(-max(0., d - l)*3.5) + c*.5*smoothstep(l, l*.8, d) + PUTIH*.6*smoothstep(l*.5, l*.15, d)); a = max(a, nyala*smoothstep(l + .5, l, d)*.8);
  }
}
void main(){
  vec2 q = vQ; float maju = vD.x, nyala = vD.y, kilat = vD.z, r = vD.w, a = 0., d = 0.; vec3 c = vW.rgb*1.7, k = vec3(0.); int j = int(vJ + .5);
  // Derau dihitung di satu tempat untuk semua rupa: tiap panggilan dibentangkan saat shader disiapkan, dan Firefox menyiapkannya satu-satu.
  float n = 0., n2 = 0., w1 = 0.;
  if(j == 2 || j == 8) w1 = derau(j == 2 ? vec3(q.y*.9, uWaktu*22., 3.) : vec3(q.x*.1 + uWaktu*.2, q.y*.1, uWaktu*.3), 256.);
  if(j == 7 || j == 8){
    n = fbm(j == 7 ? vec3(q.x*.3 + uWaktu*.5, q.y*.42 - uWaktu*1.1, uWaktu*.5) : vec3(q.x*.17 + w1*2., q.y*.15 + uWaktu*1.3, uWaktu*.4), 256., 3)*1.14;
    n2 = fbm(j == 7 ? vec3(q.x*.6 - uWaktu*.4 + n*2., q.y*.8 - uWaktu*1.6, 7.) : vec3(q.x*.33 - w1*3. + uWaktu*.4, q.y*.25 + uWaktu*2., 4.), 256., 3)*1.14;
  }
  if(uTegas < .5 && (j < 3 || j == 4 || j == 5 || j == 6 || j == 12 || j == 13)){
    ramah(j, q, w1, k, a); float u = j == 1 ? smoothstep(1., .55, vS.y) : j == 0 || j == 2 || j == 12 ? smoothstep(1., .75, abs(vS.y)) : j == 5 ? smoothstep(1., .6, max(abs(vS.x), abs(vS.y))) : 1.; k *= u; a *= u;
  } else if(j == 0){ // jalur terlarang: garis miring, isinya melebar dari tengah sampai menyentuh pinggir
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
    float s = abs(vS.x), t = vS.y*.5 + .5; k = c*(r > .5 ? mix(.05*smoothstep(1., .3, s), (.06 + .12*maju)*(.55 + .45*belang(q.y/9. - uWaktu*2.)), uTegas) + nyala*mix(.08, .2, uTegas) : smoothstep(1., .1, s)*mix(.16, .8, t*t))*smoothstep(0., .04, t);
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
    a += mati*mix(.06, .12 + .16*maju, uTegas); k += uTegas*vec3(1.7, .2, .13)*mati*belang((q.x + q.y)/3.4 - uWaktu*.35)*(.07 + .2*maju);
    a = max(a, .7*garis(q.y, .36)); k += PUTIH*(1. + .5*uKetukan)*garis(q.y, .13) + vec3(.2, 1.7, .9)*(garis(py + px*.75, .13) + garis(py - .8 + px*.75, .13))*step(px, 1.15)*(1. - nyala);
    float u = smoothstep(1., .8, abs(vS.x)); a *= u; k *= u;
  } else if(j == 8){ // permukaan air yang menjorok ke depan
    float u = smoothstep(1., .1, vS.y)*smoothstep(1., .7, abs(vS.x));
    a = .6*u; k = u*(c*(.13 + .2*w1) + (c*.7 + PUTIH*.25)*(pow(max(0., 1. - abs(n - .5)*7.), 3.) + .5*pow(max(0., 1. - abs(n2 - .5)*7.), 3.)));
  } else if(j == 9){ float t = vS.y*.5 + .5; k = c*1.5*t*t*smoothstep(1., .9, t)*smoothstep(1., .1, abs(vS.x)); a = max(k.r, k.b)*.2; }
  else if(j == 10){ // pinggir layar: diam = balok tebal, jalan = panah berlari. Bingkainya penuh saat perintah mulai berlaku, lalu habis pas selesai
    vec2 p = vec2(vS.x*r, vS.y), e = vec2(r, 1.) - abs(p); d = min(e.x, e.y); float s = e.y < e.x ? (p.y > 0. ? abs(p.x) : 2. + r*2. - abs(p.x)) : r + 1. - p.y, S = 2. + 2.*r, ada = smoothstep(maju*S + .01, maju*S - .01, s);
    float pola = kilat > .5 ? belang((s - abs(d - .034)*1.6)*7. - uWaktu*2.2) : step(.1, fract(s*5.5)), pita = smoothstep(.014, .017, d)*smoothstep(.054, .051, d);
    a = .55*smoothstep(.0, .004, d)*smoothstep(.068, .062, d); k = c*pita*pola*mix(.1, 1.15, ada) + PUTIH*.35*pita*pola*ada*nyala; k += c*mix(.15, 1., uTegas)*(.1 + .14*uKetukan + .2*nyala)*exp(-d*(7.5 - 2.5*nyala));
  } else if(j == 11){ d = length(vS); k = c*(pow(max(0., 1. - d), 3.) + .5*pow(max(0., 1. - d*3.), 2.)); }
  else if(j == 14) a = .55*smoothstep(1., .1, length(vS));
  else if(j == 12){ // jalan aman: panah hijau menuju celahnya
    d = abs(q.x); float dalam = smoothstep(r, r - .3, d), g = belang((q.y + d*.7)/9. - uWaktu*1.1), u = smoothstep(1., .75, abs(vS.y)); k = u*(c*dalam*(.08 + .3*g*(.6 + .4*uKetukan)) + c*.9*garis(d - r, .18) + c*.3*exp(-abs(d - r)*.9)); a = u*.22*dalam;
  } else { // bibir pintu: putus-putus selama lubangnya masih pindah, penuh kalau sudah berhenti
    d = length(q); float s = atan(q.y, q.x)*1.9099, luar = smoothstep(r, r + .1, d)*smoothstep(r + 4.2, r + 4., d), g = belang((q.x + q.y)/2.6), putus = mix(smoothstep(.36, .4, abs(fract(s + uWaktu*.5) - .5)*2.), 1., nyala);
    a = luar*.45; k = vec3(1.5, .16, .1)*luar*g*.4*(1. - nyala*.55) + c*1.5*garis(d - r - .3, .3)*putus + PUTIH*garis(d - r - .3, .1)*putus + c*.4*exp(-abs(d - r)*.9)*(.6 + .4*uKetukan) + PUTIH*kilat*garis(d - r - .3, .8) + c*nyala*smoothstep(r, r - .3, d)*.1;
  }
  gl_FragColor = vec4(k*vW.a, min(a, 1.)*min(1., vW.a)); /*akhir*/
}`;
