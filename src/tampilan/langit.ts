// Langit: hamburan cahaya di atmosfer dihitung sekali per tempat, lalu dipakai untuk latar, kabut, dan cahaya pantul.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { bersama } from './bahan.ts';
import { ARAH_LANGIT, DERAU, LAYAR_PENUH } from './glsl.ts';
import type { Suasana } from './tempat.ts';

const HAMBURAN = /* glsl */`
const float RB = 6360., RA = 6460.; const vec3 BR = vec3(5.8e-3, 13.5e-3, 33.1e-3); const float BM = 3.996e-3;
vec2 bola(vec3 o, vec3 d, float r){ float b = dot(o,d), c = dot(o,o) - r*r, h = b*b - c; if(h < 0.) return vec2(1e9,-1e9); h = sqrt(h); return vec2(-b-h, -b+h); }
vec3 hambur(vec3 d, vec3 s, float debu){
  vec3 o = vec3(0., RB + .4, 0.); float ujung = bola(o, d, RA).y; vec2 t = bola(o, d, RB); if(t.x > 0.) ujung = min(ujung, t.x);
  const int N = 20; float l = ujung / float(N); vec3 jr = vec3(0.), jm = vec3(0.); float hr = 0., hm = 0., mu = dot(d, s);
  for(int i=0;i<N;i++){
    vec3 p = o + d*l*(float(i)+.5); float y = length(p) - RB, a = exp(-y/8.)*l, b = exp(-y/1.2)*l; hr += a; hm += b;
    float ls = bola(p, s, RA).y / 8., r2 = 0., m2 = 0.; bool teduh = false;
    for(int j=0;j<8;j++){ float h = length(p + s*ls*(float(j)+.5)) - RB; if(h < -1.){ teduh = true; break; } r2 += exp(-max(h,0.)/8.)*ls; m2 += exp(-max(h,0.)/1.2)*ls; }
    if(!teduh){ vec3 x = exp(-(BR*(hr+r2) + BM*debu*1.1*(hm+m2))); jr += a*x; jm += b*x; }
  }
  float pr = .0596831*(1.+mu*mu), g = .78, pm = .1193662*((1.-g*g)*(1.+mu*mu))/((2.+g*g)*pow(1.+g*g-2.*g*mu, 1.5));
  return 22. * (jr*BR*pr + jm*BM*debu*pm + (jr*BR)*.035);
}`;

const bahanBumi = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: LAYAR_PENUH, fragmentShader: `varying vec2 vUv; ${DERAU}
      void main(){ float a = (vUv.x-.5)*6.2831853, b = (vUv.y-.5)*3.1415927; vec3 d = vec3(cos(a)*cos(b), sin(b), sin(a)*cos(b)) + 4.;
        vec3 l = vec3(fbm(d*3.,256.,4), fbm(d*3.+9.,256.,4), fbm(d*3.+17.,256.,4)) - .5;
        float t = fbm(d*1.5 + l*.7, 256., 8)*1.05 + .02, k = fbm(d*3.+30., 256., 6);
        float kota = step(.515,t)*smoothstep(.56,.8,fbm(d*14.+3.,256.,4))*pow(derau(d*160.,1024.),3.)*3.;
        vec3 p = d*2.2 + l*1.6; float aw = fbm(p*vec3(1.,1.9,1.)+50., 256., 8)*1.18 + .1*sin(d.y*9.);
        gl_FragColor = vec4(t, smoothstep(.35,.65,k), clamp(kota,0.,1.), clamp(aw,0.,1.)); }` });

export class Langit {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  readonly #r: THREE.WebGLRenderer;
  readonly #gambar: THREE.WebGLRenderTarget; readonly #pantul: THREE.WebGLRenderTarget; #bumi: THREE.WebGLRenderTarget | null = null;
  readonly #kuas: THREE.ShaderMaterial; readonly #pmrem: THREE.PMREMGenerator; #env: THREE.WebGLRenderTarget | null = null;
  /** Arah matahari di langit. `bersama.uSurya` adalah arah yang sama dilihat dari kapal, jadi ikut berputar saat membelok. */ readonly surya = new THREE.Vector3(0, 1, 0);

  constructor(r: THREE.WebGLRenderer) {
    this.#r = r;
    const o = { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping } as const;
    this.#gambar = new THREE.WebGLRenderTarget(1024, 512, { ...o, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.#pantul = new THREE.WebGLRenderTarget(256, 128, o);
    this.#pantul.texture.mapping = THREE.EquirectangularReflectionMapping;
    this.#pmrem = new THREE.PMREMGenerator(r);
    this.#kuas = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, vertexShader: LAYAR_PENUH,
      uniforms: { s: { value: this.surya }, atas: { value: new THREE.Color() }, ufuk: { value: new THREE.Color() }, tanah: { value: new THREE.Color() }, campur: { value: 0 }, terang: { value: 1 }, debu: { value: 1 }, serat: { value: 0 }, tipis: { value: 0 }, pantul: { value: 0 }, halo: { value: new THREE.Vector2() }, haloWarna: { value: new THREE.Color() }, cahaya: bersama.uSuryaWarna },
      fragmentShader: `varying vec2 vUv; uniform vec3 s, atas, ufuk, tanah, cahaya, haloWarna; uniform vec2 halo; uniform float campur, terang, debu, serat, tipis, pantul; ${DERAU} ${HAMBURAN}
        void main(){
          float a = (vUv.x-.5)*6.2831853, b = (vUv.y-.5)*3.1415927; vec3 d = vec3(cos(a)*cos(b), sin(b), sin(a)*cos(b)), h = normalize(vec3(d.x, max(d.y, .02), d.z));
          vec3 w = campur < 1. ? hambur(h, normalize(vec3(s.x, max(s.y,.01), s.z)), debu) * terang : vec3(0.);
          w = mix(w, mix(ufuk, atas, mix(pow(clamp(h.y,0.,1.), .45), 1. - exp(-h.y*13.), tipis)), campur);
          if(campur < 1.) w = mix(w, ufuk * (.75 + 1.1*pow(max(0., dot(h, s)), 5.)), exp(-h.y*7.)*.85); // hamburan sekali membuat ufuk kehijauan
          if(halo.x > 0.){ float r = acos(clamp(dot(h, s), -1., 1.))/halo.x; w = mix(w, haloWarna*(.4 + .8*exp(-r*r*5.)), min(1., halo.y)*exp(-r*r)); }
          if(serat > 0. && h.y > .01){
            vec2 q = h.xz / (h.y + .12); float n = fbm(vec3(q*vec2(1.1,2.6), 4.), 256., 6), m = fbm(vec3(q*.5, 9.), 256., 4);
            float k = smoothstep(.5,.78, n*.7 + m*.42) * smoothstep(.01,.2,h.y) * serat; float dekat = pow(max(0., dot(h, s)), 6.);
            w = mix(w, w*.7 + cahaya * (.1 + .5*dekat), k*.75);
          }
          if(pantul > .5) w = mix(w, tanah, smoothstep(.03, -.12, d.y));
          w /= 1. + dot(w, vec3(.25,.6,.15)) * .55; // langit di dekat matahari tidak boleh menelan pemandangan
          gl_FragColor = vec4(w, 1.);
        }`,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: {
        ...bersama, balik: { value: new THREE.Matrix4() }, tBumi: { value: null }, tAwan: { value: null },
        surya: { value: this.surya }, jari: { value: 0 }, piringanWarna: { value: new THREE.Color() },
        bintang: { value: 0 }, pita: { value: new THREE.Vector3() }, bumi: { value: new THREE.Vector4() }, pakaiAwan: { value: 0 }, /** kelip bintang, puting debu */ mars: { value: new THREE.Vector2() }, gunung: { value: new THREE.Vector4(0, 1, 0, 0) }, halo: { value: new THREE.Vector2() }, haloWarna: { value: new THREE.Color() }, bulan: { value: new THREE.Vector4(0, 1, 0, 0) },
      },
      vertexShader: 'uniform mat4 balik; varying vec3 vArah; varying vec2 vUv; void main(){ vUv = uv; vec4 p = balik * vec4(position.xy, 1., 1.); vArah = p.xyz / p.w; gl_Position = vec4(position.xy, 1., 1.); }',
      fragmentShader: `varying vec3 vArah; varying vec2 vUv; uniform sampler2D uLangit, tBumi, tAwan; uniform vec4 bumi, bulan, gunung; uniform vec3 pita, piringanWarna, surya, haloWarna; uniform vec2 halo, mars; uniform float bintang, uWaktu, pakaiAwan, jari, uTerang;
        ${DERAU} ${ARAH_LANGIT}
        void main(){
          vec3 d = normalize(vArah), w = textureLod(uLangit, titikLangit(d), 0.).rgb; float tutup = 0.;
          if(bumi.w > 0.){
            vec3 c = bumi.xyz; float R = bumi.w, b = dot(d, c), h2 = dot(c,c) - b*b, h = sqrt(h2);
            if(h < R && b > 0.){
              vec3 n = normalize(d*(b - sqrt(R*R - h2)) - c); float siang = dot(n, surya), pinggir = 1. - max(0., dot(n, -d));
              float a = uWaktu*.0012; vec3 q = vec3(n.x*cos(a)+n.z*sin(a), n.y, n.z*cos(a)-n.x*sin(a)); vec2 uv = titikLangit(q);
              float lod = 1.2; vec4 t = textureLod(tBumi, uv, lod); float awan = textureLod(tBumi, uv + vec2(uWaktu*.00016, 0.), lod).a;
              vec3 laut = mix(vec3(.004,.03,.085), vec3(.01,.11,.17), smoothstep(.3,.5,t.r)), darat = mix(mix(vec3(.05,.12,.035), vec3(.3,.22,.11), t.g), vec3(.75), smoothstep(.78,.9,abs(q.y)+t.r*.1));
              float ld = smoothstep(.5,.515,t.r); vec3 warna = mix(laut, darat, ld);
              float terang = smoothstep(-.06,.28,siang); vec3 r = reflect(d, n);
              vec3 k = warna*terang*2.1 + (1.-ld)*pow(max(0.,dot(r,surya)), 40.)*vec3(1.,.8,.55)*1.6*terang;
              k = mix(k, vec3(1.,1.02,1.06)*(terang*.8 + .008), smoothstep(.42,.75,awan)*.92);
              k += vec3(1.,.62,.24)*t.b*smoothstep(.08,-.12,siang)*2.4*(1.-smoothstep(.4,.7,awan)*.8);
              k = mix(k, vec3(.22,.5,1.)*(.03 + 1.05*smoothstep(-.18,.4,siang)), pow(pinggir, 2.6)*.9);
              k += vec3(1.,.35,.1)*smoothstep(.16,.0,abs(siang-.02))*.25*pinggir;
              w = k; tutup = 1.;
            } else if(b > 0.){
              vec3 n = normalize(d*b - c); float siang = smoothstep(-.25,.35,dot(n,surya)), j = (h-R)/R;
              w += vec3(.18,.45,1.)*(exp(-j*95.)*1.7 + exp(-j*24.)*.22)*siang;
            }
          }
          if(gunung.w > 0. && d.y < gunung.z*1.1){ // gunung perisai: lereng landai, kaldera di puncak, dan tebing di kakinya
            float u = (atan(d.x, -d.z) - gunung.x)/gunung.y, a = abs(u), t = step(a, 1.)*gunung.z*(.13 + .87*pow(max(0., 1.-pow(a, 1.3)), .85))*(1. - .05*smoothstep(.13,.09,abs(u-.02))) + .0016*(derau(vec3(u*70., 3., 3.), 256.) - .5);
            tutup = smoothstep(.0012, -.0012, d.y - t); w = mix(w, w*vec3(.5,.42,.48) + haloWarna*halo.y*.02, tutup*gunung.w*smoothstep(-.01, gunung.z*.7, d.y));
          }
          if(bintang > 0. && tutup < .5){
            vec3 q = d*150., i = floor(q); vec3 a = acak3(i); float jr = length(fract(q)-.5-(a-.5)*.5), ada = step(.965, a.x);
            float kedip = .75 + .25*sin(uWaktu*(1.+a.y*3.)+a.z*40.);
            w += ada*smoothstep(.17,.0,jr)*mix(vec3(1.,.72,.5),vec3(.65,.8,1.),a.y)*(1.+7.*pow(a.z,7.))*kedip*bintang*smoothstep(-.02,.2,d.y + step(1.5,bintang));
            vec3 g = pita; float sabuk = exp(-pow(dot(d,g)*3.6,2.)), n = fbm(d*4.+7.,256.,5), z = fbm(d*9.+2.,256.,5);
            w += sabuk*(smoothstep(.35,.8,n)*vec3(.09,.075,.12) + smoothstep(.45,.85,z)*vec3(.13,.07,.06))*(1.-.75*smoothstep(.45,.6,fbm(d*6.+20.,256.,4)))*bintang;
          }
          if(mars.x > 0. && tutup < .5 && d.y > .01){ // satu bintang besar per petak langit: inti, pendar, dan dua garis kilau yang ikut berkelip
            vec3 q = d*27., i = floor(q), a = acak3(i + 57.), t = abs(fract(q) - .5), p = normalize(i + .5 + (a - .5)*.5), e = d - p, u = normalize(cross(vec3(0,1,0), p)); float ada = step(.87, fract(a.x*7.3 + a.z*3.1));
            if(ada > 0.){
              float k = .5 + .5*sin(uWaktu*(1.7 + 4.*a.x) + a.z*60.)*sin(uWaktu*(1.1 + 2.3*a.y) + a.x*31.), b = .22 + 1.5*pow(a.y, 4.), j = .001 + .001*b, r = length(e), x = abs(dot(e, u)), y = abs(dot(e, cross(p, u)));
              float g = exp(-r*r/(j*j))*3.2 + .7*j*j/(r*r + j*j*4.)*smoothstep(.014,.002,r) + (exp(-x/(j*(2. + 5.*k)))*exp(-y*y/(j*j*.13)) + exp(-y/(j*(2. + 5.*k)))*exp(-x*x/(j*j*.13)))*k*.9;
              w += mix(vec3(1.,.74,.46), vec3(.74,.87,1.), step(.45, a.z))*g*b*(.4 + .95*k)*mars.x*smoothstep(.02,.26,d.y + step(1.5,bintang))*smoothstep(.5,.34,max(t.x, max(t.y, t.z)));
            }
          }
          if(mars.y > 0. && d.y > -.02 && d.y < .24) for(int i=0;i<3;i++){ // corong debu yang meliuk, makin lebar ke atas
            float n = float(i), y = d.y/(.13 + .035*n), f = atan(d.x, -d.z) - (-.62 + n*.55 + .12*sin(uWaktu*.021 + n*2.4)) - .016*sin(y*4.2 - uWaktu*.55 + n*2.)*(.3 + y);
            float l = .005 + .028*y*y + .009*y, x = f/l, s = .55 + .45*sin(asin(clamp(x, -1., 1.))*2. + y*(26. - 9.*y) - uWaktu*4.5), k = smoothstep(1.25, .3, abs(x))*smoothstep(1., .35, y)*mix(.65, 1., s) + .7*exp(-f*f*2200.)*exp(-max(0.,y)*13.);
            w = mix(w, w*.62 + piringanWarna*(.08 + .3*smoothstep(-1., 1., x*sign(surya.x)))*(.6 + .6*s), clamp(k, 0., 1.)*mars.y*.75);
          }
          if(bulan.w > 0.){
            float c = dot(d, bulan.xyz), r = sqrt(max(0.,1.-c*c))/bulan.w;
            if(c > 0. && r < 1.){ vec3 u = normalize(cross(vec3(0,1,0), bulan.xyz)), v = cross(bulan.xyz, u); vec2 p = vec2(dot(d,u),dot(d,v))/bulan.w; float z = sqrt(1.-r*r); vec3 n = vec3(p, z);
              float laut = smoothstep(.42,.62,fbm(n*2.2+5.,256.,5)), kw = smoothstep(.0,.25,sel(n*4.+3.,256.).x); w = mix(w, vec3(1.,.95,.84)*mix(1.,.55,laut)*mix(.8,1.,kw)*(.7+.5*z)*1.9, smoothstep(1.,.965,r)); }
            else if(c > 0.) w += vec3(.75,.8,1.)*(.05/(r*r+.2));
          }
          float c = dot(d, surya);
          if(tutup < .5){ float r = acos(clamp(c,-1.,1.))/max(jari,1e-4); w += piringanWarna*(smoothstep(1.,.82,r)*26. + .25/(1.+r*r*.6)*step(1e-3,jari)); }
          if(halo.x > 0. && tutup < .5){ float r = acos(clamp(c,-1.,1.))/halo.x; w += haloWarna*halo.y*(.9*exp(-r*r*70.) + .28*exp(-r*r*16.)); }
          if(pakaiAwan > .5){ vec4 a = texture2D(tAwan, vUv); w = w*(1.-a.a) + a.rgb; }
          gl_FragColor = vec4(w * uTerang, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = -100;
    bersama.uLangit.value = this.#gambar.texture;
  }

  /** Bahan yang disiapkan sebelum tempat pertama dipasang. */
  bahan() { this.#r.setRenderTarget(this.#pantul); this.#pmrem.compileEquirectangularShader(); this.#r.setRenderTarget(null); return [this.#kuas, bahanBumi]; }

  #bakarBumi() {
    if (this.#bumi) return;
    this.#bumi = new THREE.WebGLRenderTarget(2048, 1024, { depthBuffer: false, wrapS: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const q = new FullScreenQuad(bahanBumi);
    this.#r.setRenderTarget(this.#bumi); q.render(this.#r); this.#r.setRenderTarget(null);
    q.dispose();
  }

  /** Hitung ulang langit dan cahaya pantulnya untuk satu tempat. */
  atur(s: Suasana, adegan: THREE.Scene) {
    const u = this.#kuas.uniforms, v = this.mesh.material.uniforms, q = new FullScreenQuad(this.#kuas);
    bersama.uSurya.value.copy(this.surya.set(...s.surya).normalize());
    bersama.uSuryaWarna.value.set(s.suryaWarna).multiplyScalar(s.suryaKuat);
    u.atas!.value.set(s.langit.atas).multiplyScalar(s.langit.terang); u.ufuk!.value.set(s.langit.ufuk).multiplyScalar(s.langit.terang);
    u.tanah!.value.set(s.langit.tanah).multiplyScalar(s.langit.terangTanah ?? 0.5);
    u.campur!.value = s.langit.campur; u.terang!.value = s.langit.hambur ?? 1; u.debu!.value = s.langit.debu ?? 1; u.serat!.value = s.langit.serat ?? 0; u.tipis!.value = s.langit.tipis ?? 0;
    for (const k of [u, v]) { k.halo!.value.set(s.halo?.lebar ?? 0, s.halo?.kuat ?? 0); k.haloWarna!.value.set(s.halo?.warna ?? 0); }
    u.pantul!.value = 0; this.#r.setRenderTarget(this.#gambar); q.render(this.#r);
    u.pantul!.value = 1; this.#r.setRenderTarget(this.#pantul); q.render(this.#r);
    this.#r.setRenderTarget(null); q.dispose();
    this.#env?.dispose();
    this.#env = this.#pmrem.fromEquirectangular(this.#pantul.texture);
    adegan.environment = this.#env.texture;
    if (s.bumi) this.#bakarBumi();
    v.tBumi!.value = this.#bumi?.texture ?? null;
    v.bumi!.value.set(...(s.bumi ?? [0, 0, 0, 0]));
    v.bintang!.value = s.bintang ?? 0; v.mars!.value.set((s.kelip ?? 0) * Math.min(1, (s.bintang ?? 0) * 3), s.puting ?? 0);
    const g = s.gunung; v.gunung!.value.set(g?.arah ?? 0, g?.lebar ?? 1, g?.tinggi ?? 0, g?.tebal ?? 0);
    v.pita!.value.set(...(s.galaksi ?? [0.35, 0.75, -0.55])).normalize();
    v.jari!.value = s.piringan ?? 0; v.piringanWarna!.value.set(s.suryaWarna);
    const b = new THREE.Vector3(...(s.bulan ?? [0, 1, 0])).normalize();
    v.bulan!.value.set(b.x, b.y, b.z, s.bulan ? 0.075 : 0);
  }
  /** Dipanggil tiap frame, setelah kamera ditaruh. `putar` mengubah arah dari kapal menjadi arah di langit. */
  ikuti(kamera: THREE.PerspectiveCamera, awan: THREE.Texture | null, putar: THREE.Matrix4) {
    const u = this.mesh.material.uniforms;
    u.balik!.value.extractRotation(kamera.matrixWorld).premultiply(putar).multiply(kamera.projectionMatrixInverse);
    u.tAwan!.value = awan; u.pakaiAwan!.value = awan ? 1 : 0;
  }
}
