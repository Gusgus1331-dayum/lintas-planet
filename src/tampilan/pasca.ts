// Olahan akhir gambar: pendar, berkas sinar, kabur saat melesat, warna film, dan penghalus tepi.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { LAYAR_PENUH } from './glsl.ts';
import type { Setelan } from './setelan.ts';
import type { Suasana } from './tempat.ts';

export class Pasca {
  readonly #r: THREE.WebGLRenderer; #adegan: THREE.WebGLRenderTarget; readonly #akhir: THREE.WebGLRenderTarget;
  readonly #pendar = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.17, 0.55, 1.25);
  readonly #campur: THREE.ShaderMaterial; readonly #halus: THREE.ShaderMaterial; readonly #kuas = new FullScreenQuad();
  #s: Pick<Setelan, 'pasca' | 'cahaya' | 'tepi'> = { pasca: 0, cahaya: 0, tepi: 0 }; #sampel = 0;
  /** 0..1, diisi tiap frame oleh Tampilan. */ readonly rasa = { melesat: 0, kena: 0, sekarat: 0, kilat: 0, gelap: 0, /** Amarah Mars: pinggir layar menghangat. */ panas: 0, /** Lapis lagu: makin lengkap makin kaya warnanya. */ kaya: 0 }; #jenuh = 1;

  constructor(r: THREE.WebGLRenderer) {
    this.#r = r;
    this.#adegan = this.#buat(0);
    this.#akhir = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false });
    this.#campur = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, vertexShader: LAYAR_PENUH, defines: { PENUH: 0, SINAR: 0 },
      uniforms: { t: { value: null }, pajanan: { value: 1 }, terang: { value: new THREE.Vector3(1, 1, 1) }, gelapW: { value: new THREE.Vector3() }, jenuh: { value: 1 }, melesat: { value: 0 }, kena: { value: 0 }, sekarat: { value: 0 }, kilat: { value: 0 }, gelap: { value: 0 }, panas: { value: 0 }, waktu: { value: 0 }, surya: { value: new THREE.Vector3() }, suryaW: { value: new THREE.Color() }, rasio: { value: 1 } },
      fragmentShader: /* glsl */`varying vec2 vUv; uniform sampler2D t; uniform float pajanan, jenuh, melesat, kena, sekarat, kilat, gelap, panas, waktu, rasio; uniform vec3 terang, gelapW, surya, suryaW;
        float acak(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
        // Kurva film ACES (Stephen Hill): terang sekali tetap berwarna, tidak langsung putih.
        vec3 film(vec3 c){ c = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c; c = (c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c, 0., 1.); }
        void main(){
          vec2 q = vUv - .5; vec3 w;
          #if PENUH
            float ab = kena*.012 + melesat*.005; vec2 g = q*dot(q,q)*ab*8.;
            w = vec3(texture2D(t, vUv + g).r, texture2D(t, vUv).g, texture2D(t, vUv - g).b);
            if(melesat > .02){ vec3 s = vec3(0.); float j = acak(gl_FragCoord.xy + waktu); for(int i=0;i<8;i++) s += texture2D(t, .5 + q*(1. - melesat*.11*(float(i)+j)/8.*smoothstep(.08,.5,length(q)))).rgb; w = mix(w, s/8., min(1., melesat*1.6)*.85); }
          #else
            w = texture2D(t, vUv).rgb;
          #endif
          #if SINAR
            if(surya.z > 0.){ vec2 l = (surya.xy - vUv); float n = 20., j = acak(gl_FragCoord.xy + waktu*1.7), b = 0.; for(int i=0;i<20;i++){ vec2 p = vUv + l*(float(i)+j)/n*.9; vec3 c = texture2D(t, clamp(p,.001,.999)).rgb; b += smoothstep(1.1, 5., dot(c, vec3(.3,.5,.2))) * (1. - float(i)/n*.55); } w += suryaW * min(b/n, .4) * .17 * (1. - smoothstep(.1, 1.25, length(l*vec2(rasio,1.)))) * surya.z; }
          #endif
          w += kilat * vec3(1.,.93,.8) * .5;
          w = film(w * pajanan * terang + gelapW*.35);
          float a = dot(w, vec3(.2126,.7152,.0722)); w = max(vec3(0.), mix(vec3(a), w, jenuh*(1.-sekarat*.45)));
          w = mix(w, w*w*(3.-2.*w), .22);
          float v = dot(q*vec2(1.05,1.15), q*vec2(1.05,1.15)); 
          #if PENUH
            w *= 1. - smoothstep(.12, .85, v)*.75;
          #endif
          w = mix(w, vec3(.55,.02,.0), clamp((sekarat*(.75+.25*sin(waktu*5.)) + kena*.7)*smoothstep(.1,.55,v), 0., .8)*.8);
          w = mix(w, vec3(.95,.2,.015), panas * .55 * smoothstep(.17, .62, v + .035*sin(vUv.x*11. + waktu*1.3)*sin(vUv.y*8. - waktu*1.9)));
          w *= 1. - gelap;
          gl_FragColor = vec4(mix(12.92*w, 1.055*pow(max(w,vec3(1e-5)), vec3(1./2.4)) - .055, step(.0031308, w)), 1.);
          #if PENUH
            gl_FragColor.rgb += (acak(gl_FragCoord.xy*.7 + fract(waktu)*91.) - .5)*.018; // butir film, sesudah gamma supaya gelap tidak bersemut
          #endif
        }`,
    });
    this.#halus = new THREE.ShaderMaterial({ ...FXAAShader, uniforms: THREE.UniformsUtils.clone(FXAAShader.uniforms), depthTest: false, depthWrite: false });
  }
  #buat(sampel: number) { return new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: sampel }); }
  get tinggi() { return this.#adegan.height; }
  get lebar() { return this.#adegan.width; }

  atur(s: Pick<Setelan, 'pasca' | 'cahaya' | 'tepi'>) {
    this.#s = { ...s };
    this.#campur.defines = { PENUH: s.pasca > 1 ? 1 : 0, SINAR: s.cahaya > 1 ? 1 : 0 }; this.#campur.needsUpdate = true;
    const sampel = s.tepi > 1 ? 4 : 0;
    if (sampel !== this.#sampel) { const { width, height } = this.#adegan; this.#adegan.dispose(); this.#adegan = this.#buat(this.#sampel = sampel); this.#adegan.setSize(width, height); }
  }
  ukur(w: number, h: number) {
    this.#adegan.setSize(w, h); this.#akhir.setSize(w, h); this.#pendar.setSize(w / 2, h / 2);
    this.#halus.uniforms.resolution!.value.set(1 / w, 1 / h); this.#campur.uniforms.rasio!.value = w / h;
  }
  warna(s: Suasana) { const u = this.#campur.uniforms; u.pajanan!.value = s.pajanan; u.terang!.value.set(...s.film.terang); u.gelapW!.value.set(...s.film.gelap); this.#jenuh = s.film.jenuh; }

  /** Bahan yang disiapkan sebelum gambar pertama: ke gambar antara, dan ke layar. */
  bahan(): [antara: THREE.Material[], layar: THREE.Material[]] {
    const p = this.#pendar, halus = this.#s.tepi === 1;
    return [[p.materialHighPassFilter, ...p.separableBlurMaterials, p.compositeMaterial, p.blendMaterial, ...(halus ? [this.#campur] : [])], [halus ? this.#halus : this.#campur]];
  }
  /** Siapkan semua bahan di adegan dengan cahaya yang sudah terpasang. */
  async siapkan(adegan: THREE.Scene, kamera: THREE.Camera) { const r = this.#r; r.setRenderTarget(this.#adegan); const siap = r.compileAsync(adegan, kamera); r.setRenderTarget(null); await siap; }

  gambar(adegan: THREE.Scene, kamera: THREE.PerspectiveCamera, waktu: number, surya: THREE.Vector3, suryaWarna: THREE.Color) {
    const r = this.#r, u = this.#campur.uniforms;
    r.setRenderTarget(this.#adegan); r.clear(); r.render(adegan, kamera);
    if (this.#s.pasca > 0) this.#pendar.render(r, this.#adegan, this.#adegan, 0, false);
    u.t!.value = this.#adegan.texture; u.waktu!.value = waktu % 1000;
    for (const k of ['melesat', 'kena', 'sekarat', 'kilat', 'gelap', 'panas'] as const) u[k]!.value = this.rasa[k];
    u.jenuh!.value = this.#jenuh * (1 + 0.1 * this.rasa.kaya); this.#pendar.strength = 0.17 + 0.05 * this.rasa.kaya;
    if (this.#s.cahaya > 1) { // letak matahari di layar; z = seberapa searah dengan kamera
      const depan = surya.dot(kamera.getWorldDirection(new THREE.Vector3())), p = surya.clone().multiplyScalar(500).add(kamera.position).project(kamera);
      u.surya!.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5, Math.max(0, Math.min(1, depan * 2.5 - 0.5))); u.suryaW!.value.copy(suryaWarna);
    }
    const halus = this.#s.tepi === 1;
    this.#kuas.material = this.#campur; r.setRenderTarget(halus ? this.#akhir : null); this.#kuas.render(r);
    if (halus) { this.#halus.uniforms.tDiffuse!.value = this.#akhir.texture; this.#kuas.material = this.#halus; r.setRenderTarget(null); this.#kuas.render(r); }
  }
}
