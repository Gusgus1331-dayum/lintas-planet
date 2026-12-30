// Tekstur PBR dibuat kartu grafis saat game dibuka: warna, kekasaran, dan arah permukaan. Tidak ada berkas gambar yang diunduh.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { DERAU, LAYAR_PENUH } from './glsl.ts';

export type JenisTekstur = 'batu' | 'tanah' | 'logam' | 'karat' | 'tembok' | 'polos' | 'air';
/** warna: rgb = pengali warna (akar kuadrat), a = kekasaran. arah: rg = kemiringan, b = celah gelap. */
export interface Tekstur { warna: THREE.Texture; arah: THREE.Texture }

// Tiap resep mengisi tinggi permukaan di t(p). p berulang mulus di 0..1.
const RESEP: Record<JenisTekstur, { tinggi: string; warna: string; kuat: number }> = {
  batu: { kuat: 5,
    tinggi: 'vec2 c = sel(vec3(p*5., 1.), 5.); float r = abs(fbm(vec3(p*4., 3.), 4., 6) - .5) * 2.; return .55*r + .3*smoothstep(0., .35, c.y-c.x) + .35*fbm(vec3(p*16., 7.), 16., 4);',
    warna: 'float n = fbm(vec3(p*3., 9.), 3., 5); w = mix(vec3(.62,.6,.6), vec3(1.12,1.08,1.), smoothstep(.25,.75,h)) * mix(.8, 1.18, n); k = mix(.98, .74, h);' },
  tanah: { kuat: 3.2,
    tinggi: 'return .5*fbm(vec3(p*6., 2.), 6., 6) + .5*pow(fbm(vec3(p*vec2(40.,40.), 5.), 40., 3), 1.5) + .25*smoothstep(.22,.0, sel(vec3(p*18., 4.), 18.).x);',
    warna: 'float n = fbm(vec3(p*5., 11.), 5., 5); w = mix(vec3(.6,.62,.5), vec3(1.2,1.16,.98), h) * mix(vec3(.86,.96,.78), vec3(1.12,1.02,.94), smoothstep(.35,.65,n)); k = .96;' },
  logam: { kuat: 2.2,
    tinggi: `vec2 g = p*4.; float b = floor(g.y); g.x += .5*mod(b,2.); vec2 q = fract(g), i = mod(floor(g), 4.);
      float tepi = min(min(q.x,1.-q.x), min(q.y,1.-q.y)); float s = smoothstep(.0,.022,tepi); float beda = acak1(vec3(i, 3.));
      if(beda > .55){ vec2 z = fract(q*2.); s *= mix(1., smoothstep(.0,.03,min(min(z.x,1.-z.x),min(z.y,1.-z.y))), .6); }
      vec2 baut = abs(q-.5); float bt = smoothstep(.022,.012, length(baut-vec2(.44,.42)));
      return .7*s + .16*beda + .18*bt + .03*fbm(vec3(p*64.,1.), 64., 2);`,
    warna: 'vec2 g = p*4.; g.x += .5*mod(floor(g.y),2.); float beda = acak1(vec3(mod(floor(g),4.), 8.)); float gores = fbm(vec3(p*vec2(6.,90.), 2.), 90., 3), kotor = fbm(vec3(p*5., 4.), 5., 6); w = vec3(mix(.86,1.08,beda)) * mix(.72, 1.06, smoothstep(.25,.6,kotor)) * mix(.72,1.,smoothstep(.2,.7,h)); k = clamp(.34 + .34*smoothstep(.55,.3,kotor) + .22*(gores-.5) + .1*beda, .2, 1.);' },
  karat: { kuat: 3.4,
    tinggi: 'float n = fbm(vec3(p*6., 6.), 6., 6); return .6*n + .4*fbm(vec3(p*30., 2.), 30., 3) - .25*smoothstep(.5,.62,n);',
    warna: 'float n = fbm(vec3(p*6., 6.), 6., 6), ka = smoothstep(.42,.6,n); w = mix(vec3(.82,.84,.86), vec3(1.25,.72,.42)*mix(.55,1.1,h), ka); k = mix(.5,.95,ka);' },
  tembok: { kuat: 1.6,
    tinggi: 'return .6*fbm(vec3(p*22., 3.), 22., 4) + .4*smoothstep(.02,.05, abs(fbm(vec3(p*4.,12.),4.,5)-.5));',
    warna: 'float n = fbm(vec3(p*vec2(5.,2.), 7.), 10., 5), t = fbm(vec3(p*vec2(16.,3.), 1.), 48., 4); w = vec3(1.04) * mix(.74,1.06,smoothstep(.3,.62,n)) * mix(.86,1.,smoothstep(.35,.6,t)); k = .9;' },
  air: { kuat: 5,
    tinggi: 'vec2 q = p*4. + vec2(fbm(vec3(p*4.,2.),4.,3), fbm(vec3(p*4.,8.),4.,3))*1.2; float a = 1.-abs(fbm(vec3(q,5.),4.,5)*2.-1.), b = fbm(vec3(p*14.,3.),14.,4); return .6*a*a + .4*b;',
    warna: 'w = vec3(h); k = .1;' },
  polos: { kuat: 0.7,
    tinggi: 'return fbm(vec3(p*24., 3.), 24., 4);',
    warna: 'float n = fbm(vec3(p*5., 7.), 5., 5); w = vec3(mix(.9,1.06,n)); k = mix(.82,1.,n);' },
};
export const DAFTAR_TEKSTUR = Object.keys(RESEP) as JenisTekstur[];

const KUAS = { glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, vertexShader: 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }' } as const;
/** Dua tahap per tekstur: tinggi permukaan dulu, lalu warna dan arahnya dibaca dari tinggi itu. */
const kuasTekstur = DAFTAR_TEKSTUR.map((id) => ({ id,
  tinggi: new THREE.ShaderMaterial({ ...KUAS, fragmentShader: `in vec2 vUv; out vec4 o; ${DERAU} float t(vec2 p){ ${RESEP[id].tinggi} } void main(){ o = vec4(clamp(t(vUv), 0., 1.), 0., 0., 1.); }` }),
  warna: new THREE.ShaderMaterial({ ...KUAS, uniforms: { tTinggi: { value: null }, uUkuran: { value: 1 } }, fragmentShader: `layout(location=0) out vec4 oWarna; layout(location=1) out vec4 oArah; in vec2 vUv; uniform sampler2D tTinggi; uniform float uUkuran; ${DERAU}
    float t(vec2 p){ return texture(tTinggi, p).r; }
    void main(){
      vec2 p = vUv; float e = 1. / uUkuran, h = t(p);
      vec2 m = vec2(t(p + vec2(e,0)) - t(p - vec2(e,0)), t(p + vec2(0,e)) - t(p - vec2(0,e))) * uUkuran * ${(RESEP[id].kuat / 128).toFixed(5)};
      vec3 w; float k; ${RESEP[id].warna}
      m /= sqrt(1. + dot(m,m));
      oWarna = vec4(sqrt(clamp(w * .5, 0., 1.)), clamp(k, 0., 1.));
      oArah = vec4(-m * .5 + .5, mix(.35, 1., smoothstep(.05, .5, h)), 1.);
    }` }),
}));
export const bahanTekstur = kuasTekstur.flatMap((k) => [k.tinggi, k.warna]);

export function buatTekstur(r: THREE.WebGLRenderer, ukuran: number): Record<JenisTekstur, Tekstur> {
  const hasil = {} as Record<JenisTekstur, Tekstur>, lama = r.getRenderTarget(), ulang = { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping } as const;
  const tinggiT = new THREE.WebGLRenderTarget(ukuran, ukuran, { ...ulang, type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), kuas = new FullScreenQuad();
  for (const { id, tinggi, warna } of kuasTekstur) {
    const t = new THREE.WebGLRenderTarget(ukuran, ukuran, { ...ulang, count: 2, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: Math.min(8, r.capabilities.getMaxAnisotropy()) });
    kuas.material = tinggi; r.setRenderTarget(tinggiT); kuas.render(r);
    warna.uniforms.tTinggi!.value = tinggiT.texture; warna.uniforms.uUkuran!.value = ukuran;
    kuas.material = warna; r.setRenderTarget(t); kuas.render(r);
    hasil[id] = { warna: t.textures[0]!, arah: t.textures[1]! };
  }
  tinggiT.dispose(); kuas.dispose(); r.setRenderTarget(lama);
  return hasil;
}

export const bahanDerau = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false, uniforms: { z: { value: 0 } }, vertexShader: LAYAR_PENUH,
  fragmentShader: `varying vec2 vUv; uniform float z; ${DERAU}
    float gembung(vec3 p, float n){ return 1. - min(1., sel(p*n, n).x); }
    void main(){ vec3 p = vec3(vUv, z);
      float w = gembung(p,4.)*.6 + gembung(p,8.)*.27 + gembung(p,16.)*.13, f = fbm(p*4., 4., 5);
      gl_FragColor = vec4(clamp((f - (1.-w)*.55) * 1.75, 0., 1.), gembung(p,8.)*.6 + gembung(p,16.)*.4, gembung(p,20.), 1.); }`,
});

/** Kubus derau untuk awan bervolume. r = gumpalan besar, g dan b = serat halus. */
export function buatDerau3D(r: THREE.WebGLRenderer, n: number): THREE.WebGL3DRenderTarget {
  const t = new THREE.WebGL3DRenderTarget(n, n, n, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  t.texture.wrapS = t.texture.wrapT = t.texture.wrapR = THREE.RepeatWrapping;
  const kuas = new FullScreenQuad(bahanDerau), lama = r.getRenderTarget();
  for (let i = 0; i < n; i++) { bahanDerau.uniforms.z!.value = (i + 0.5) / n; r.setRenderTarget(t, i); kuas.render(r); }
  r.setRenderTarget(lama);
  kuas.dispose();
  return t;
}
