// Awan bervolume: sinar pandang berjalan menembus kubus derau, dihitung di resolusi kecil lalu ditaruh di latar.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { bersama } from './bahan.ts';
import { ARAH_LANGIT } from './glsl.ts';
import { hash } from './relief.ts';
import { bahanDerau, buatDerau3D } from './tekstur.ts';
import type { Suasana } from './tempat.ts';

export class Awan {
  readonly #r: THREE.WebGLRenderer; #t: THREE.WebGLRenderTarget; #lama: THREE.WebGLRenderTarget; #tempuhLama = 0; #hadapLama = 0; readonly #vpLama = new THREE.Matrix4(); readonly #jejak = new THREE.Vector2(); readonly #m = new THREE.Matrix4(); readonly #bahan: THREE.ShaderMaterial; readonly #kuas: FullScreenQuad;
  #derau: THREE.WebGL3DRenderTarget | null = null; #mutu = 0; #kilat = 0;
  constructor(r: THREE.WebGLRenderer) {
    this.#r = r;
    this.#t = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, depthBuffer: false }); this.#lama = this.#t.clone();
    this.#bahan = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, defines: { LANGKAH: 32, LAMPU: 4 },
      uniforms: { ...bersama, balik: { value: new THREE.Matrix4() }, uMata: { value: new THREE.Vector3() }, tDerau: { value: null }, /** bawah, atas, tutupan, kepadatan */ lapis: { value: new THREE.Vector4() }, menara: { value: 0 }, teduh: { value: new THREE.Color() }, tLama: { value: null }, vpLama: { value: new THREE.Matrix4() }, /** xy = letak kapal di langit, zw = cos dan sin arah hadapnya */ arah: { value: new THREE.Vector4(0, 0, 1, 0) }, bingkai: { value: 0 }, ingat: { value: 0 }, /** letak dan kuat kilat */ kilat: { value: new THREE.Vector4() } },
      vertexShader: 'uniform mat4 balik; uniform vec3 uMata; out vec3 vArah; void main(){ vec4 p = balik * vec4(position.xy, 1., 1.); vArah = p.xyz / p.w - uMata; gl_Position = vec4(position.xy, 1., 1.); }',
      fragmentShader: `precision highp sampler3D; in vec3 vArah; out vec4 hasil; uniform sampler3D tDerau; uniform sampler2D uLangit, tLama; uniform mat4 vpLama; uniform float bingkai, ingat; uniform vec4 lapis, arah, kilat; uniform vec3 uSurya, uSuryaWarna, teduh, uKabutWarna, uMata; uniform float menara, uWaktu;
        ${ARAH_LANGIT}
        float padat(vec3 p, bool rinci){
          vec3 q = vec3(p.x*arah.z - p.z*arah.w + arah.x + uWaktu*1.5, p.y, p.x*arah.w + p.z*arah.z + arah.y); float atas = lapis.y, tutup = lapis.z;
          if(menara > 0.){ float m = texture(tDerau, vec3(q.x*.0011, .37, q.z*.0011)).r; float sisi = smoothstep(45., 150., abs(p.x));
            atas = mix(lapis.y, mix(lapis.x + 46., lapis.y, smoothstep(.42, .72, m) * sisi), menara); }
          float h = (p.y - lapis.x) / (atas - lapis.x); if(h < 0. || h > 1.) return 0.;
          float b = texture(tDerau, q * vec3(.0052,.0066,.0052)).r;
          float bentuk = mix(smoothstep(0., .18, h) * smoothstep(1., .35, h), smoothstep(1., .55, h), menara);
          float d = b * bentuk - (1. - tutup); if(d <= 0.) return 0.;
          if(rinci){ vec3 e = texture(tDerau, q * .021 + vec3(0., uWaktu*.004, 0.)).rgb; d -= (1. - (e.g*.65 + e.b*.35)) * .32 * (1. - clamp(d*1.6, 0., 1.)); }
          return max(0., d) * lapis.w;
        }
        float fasa(float c, float g){ float g2 = g*g; return .0795775*(1.-g2)/pow(1.+g2-2.*g*c, 1.5); }
        vec4 jalan(){
          vec3 d = normalize(vArah), o = uMata; float t0 = 0., t1 = 1600.;
          float a = (lapis.x - o.y)/d.y, b = (lapis.y - o.y)/d.y; if(abs(d.y) < 1e-4){ a = -1e6; b = 1e6; }
          t0 = max(12., min(a,b)); t1 = min(t1, max(a,b)); if(t1 <= t0)return vec4(0.);
          float acak = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))) + bingkai);
          float c = dot(d, uSurya), f = mix(fasa(c, .72), fasa(c, -.18), .45) * 9.; vec3 L = vec3(0.); float T = 1., jauh = 0., berat = 0.;
          float n = float(LANGKAH), rasio = pow(t1/t0, 1./n), t = t0 * mix(1., rasio, acak); if(t1/t0 < 6.) rasio = 0.;
          for(int i=0;i<LANGKAH;i++){
            float l = rasio > 0. ? t*(rasio-1.) : (t1-t0)/n; vec3 p = o + d*t; float r = padat(p, t < 700.);
            if(r > .001){
              float s = 0., j = 7.; vec3 q = p; for(int k=0;k<LAMPU;k++){ q += uSurya*j; s += padat(q, false)*j; j *= 1.7; }
              float gelap = exp(-s*.055) + .32*exp(-s*.012), tinggi = clamp((p.y-lapis.x)/(lapis.y-lapis.x), 0., 1.);
              vec3 terang = uSuryaWarna * gelap * f * .62 + teduh * mix(.55, 1.15, tinggi);
              if(kilat.w > 0.){ vec3 e = p - kilat.xyz; e.y *= 1.6; float q = dot(e, e); terang += vec3(1.,.66,.4) * kilat.w * (exp(-q*.00009) + .22*exp(-q*.000012)); }
              float k = exp(-r*l*.075), w = T*(1.-k); L += terang*w; jauh += t*w; berat += w; T *= k; if(T < .02) break;
            }
            t += l; if(t > t1) break;
          }
          float tutup = 1.-T; if(tutup < .003)return vec4(0.);
          jauh /= max(berat, 1e-4); vec3 udara = textureLod(uLangit, langitKini(normalize(vec3(d.x, max(d.y,.015), d.z))), 3.).rgb * uKabutWarna;
          float pudar = 1.-exp(-jauh*.0016); L = mix(L, udara*tutup, pudar);
          return vec4(L, tutup) * smoothstep(1600., 1000., jauh);
        }
        void main(){ // Titik acaknya diganti tiap frame lalu dirata-rata dengan frame sebelumnya, jadi halus tanpa langkah tambahan.
          hasil = jalan(); vec4 q = vpLama * vec4(uMata + normalize(vArah)*260., 1.); vec2 u = q.xy/q.w*.5 + .5;
          if(ingat > .5 && q.w > 0. && all(greaterThan(u, vec2(0.))) && all(lessThan(u, vec2(1.)))) hasil = mix(hasil, texture(tLama, u), kilat.w > 0. ? .7 : .88);
        }`,
    });
    this.#kuas = new FullScreenQuad(this.#bahan);
  }
  /** Bahan yang disiapkan sebelum tempat pertama dipasang. */
  bahan(mutu: number) { this.#langkah(mutu); return mutu > 0 ? [this.#bahan, bahanDerau] : []; }
  #langkah(mutu: number) { this.#bahan.defines = { LANGKAH: mutu > 1 ? 56 : 34, LAMPU: mutu > 1 ? 5 : 3 }; this.#bahan.needsUpdate = true; }
  atur(mutu: number, s: Suasana) {
    this.#mutu = s.awan && mutu > 0 ? mutu : 0;
    if (!this.#mutu) return;
    const n = mutu > 1 ? 96 : 64, u = this.#bahan.uniforms, a = s.awan!;
    if (this.#derau?.width !== n) { this.#derau?.dispose(); this.#derau = buatDerau3D(this.#r, n); u.tDerau!.value = this.#derau.texture; }
    this.#langkah(mutu);
    this.rasa(a);
  }
  /** Ubah tebal, letak, dan warna awan yang sedang tampil tanpa merakit ulang programnya. */
  rasa(a: NonNullable<Suasana['awan']>) {
    const u = this.#bahan.uniforms; this.#kilat = a.kilat ?? 0;
    u.lapis!.value.set(a.bawah, a.atas, a.tutup, a.padat); u.menara!.value = Number(a.menara ?? 0); u.teduh!.value.set(a.teduh).multiplyScalar(a.terang);
  }
  /** Sebagian ketukan menyalakan kilat di satu tempat di dalam awan. */
  #sambar() {
    const [denyut, ketuk] = bersama.uDenyut.value, k = Math.floor(ketuk), a = hash(k, 3), l = this.#bahan.uniforms;
    if (!this.#kilat || a > 0.45) { l.kilat!.value.w = 0; return; }
    const f = ketuk - k, z = -180 - hash(k, 5) * 620; l.kilat!.value.set((hash(k, 7) - 0.5) * -z * 1.7, l.lapis!.value.x + (l.lapis!.value.y - l.lapis!.value.x) * 0.45, z, this.#kilat * denyut * (f > 0.12 && f < 0.2 ? 0.25 : 1));
  }
  gambar(kamera: THREE.PerspectiveCamera, lebar: number, tinggi: number): THREE.Texture | null {
    if (!this.#mutu) return null;
    const bagi = this.#mutu > 1 ? 2 : 3, w = Math.max(2, Math.round(lebar / bagi)), h = Math.max(2, Math.round(tinggi / bagi));
    const u = this.#bahan.uniforms, tempuh = bersama.uTempuh.value, geser = tempuh - this.#tempuhLama; let ingat = Math.abs(geser) < 8 ? 1 : 0;
    if (this.#t.width !== w || this.#t.height !== h) { this.#t.setSize(w, h); this.#lama.setSize(w, h); ingat = 0; }
    [this.#t, this.#lama] = [this.#lama, this.#t];
    u.tLama!.value = this.#lama.texture; u.ingat!.value = ingat;
    // Kapal maju dan berputar di antara awan. Titik yang sama di frame lalu dicari dengan putaran dan geseran yang dibalik.
    const hadap = bersama.uHadap.value.x * Math.PI * 2, c = Math.cos(hadap), s = Math.sin(hadap);
    if (ingat) { this.#jejak.x += s * geser; this.#jejak.y -= c * geser; }
    u.arah!.value.set(this.#jejak.x, this.#jejak.y, c, s);
    u.vpLama!.value.copy(this.#vpLama).multiply(this.#m.makeRotationY(this.#hadapLama - hadap)).multiply(this.#m.makeTranslation(0, 0, -geser)); this.#hadapLama = hadap; u.bingkai!.value = (u.bingkai!.value + 0.61803399) % 1;
    this.#bahan.uniforms.balik!.value.multiplyMatrices(kamera.matrixWorld, kamera.projectionMatrixInverse);
    this.#bahan.uniforms.uMata!.value.setFromMatrixPosition(kamera.matrixWorld);
    this.#sambar(); this.#r.setRenderTarget(this.#t); this.#kuas.render(this.#r); this.#r.setRenderTarget(null);
    this.#tempuhLama = tempuh; this.#vpLama.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse);
    return this.#t.texture;
  }
}
