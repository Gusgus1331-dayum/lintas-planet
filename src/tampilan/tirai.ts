// Selubung tembus pandang: berkas cahaya, pasir yang jatuh, kabut tipis, dan udara di pinggir planet.
// Satu program untuk semuanya. Bedanya dititipkan di titik bentuknya, jadi beberapa jenis boleh digabung jadi satu benda.
import * as THREE from 'three';
import { bahanSendiri } from './bahan.ts';

const JENIS = { berkas: 0, jatuh: 1, kabut: 2, udara: 3 };
/** Titipan di aMat: letak melintang -1 sampai 1, letak membujur 0 sampai 1, lalu jenis ditambah kuatnya. */
function titip(g: THREE.BufferGeometry, jenis: keyof typeof JENIS, warna: number, kuat: number, u: (x: number, y: number) => number, v: (x: number, y: number) => number) {
  const p = g.attributes.position!, n = p.count, c = new THREE.Color(warna), w = new Float32Array(n * 3), m = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { w.set([c.r, c.g, c.b], i * 3); m.set([u(p.getX(i), p.getY(i)), v(p.getX(i), p.getY(i)), JENIS[jenis] + Math.min(0.98, kuat)], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(w, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(m, 3)); g.deleteAttribute('uv');
  return g.index ? g.toNonIndexed() : g;
}
/** Lembar tegak menghadap +z, pangkalnya di y 0. `lekuk` membungkusnya ke belakang supaya tidak rata. */
export function lembar(jenis: 'berkas' | 'jatuh' | 'kabut', lebar: number, tinggi: number, warna: number, kuat: number, lekuk = 0): THREE.BufferGeometry {
  const g = titip(new THREE.PlaneGeometry(lebar, tinggi, 6, 8).translate(0, tinggi / 2, 0), jenis, warna, kuat, (x) => x / lebar * 2, (_x, y) => y / tinggi), p = g.attributes.position!;
  if (lekuk) for (let i = 0; i < p.count; i++) p.setZ(i, -lekuk * (p.getX(i) / lebar * 2) ** 2);
  return g;
}
/** Udara tipis yang membungkus bola planet. */
export const selubung = (jari: number, warna: number, kuat: number) => titip(new THREE.IcosahedronGeometry(jari, 24), 'udara', warna, kuat, () => 0, () => 0);

export const bahanTirai = (derau: THREE.Texture) => bahanSendiri({
  uniforms: { tDerau: { value: derau }, /** Jarak belum ada dan utuh, hanya untuk udara planet. */ uSamar: { value: new THREE.Vector2(1e6, 1e5) } },
  lain: { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor },
  vertex: /* glsl */`attribute vec3 color, aMat; varying vec3 vU, vW, vP, vN; varying float vB;
    void main(){ vec4 d = vec4(position, 1.); vN = normal; vB = 0.; vW = color;
      #ifdef USE_INSTANCING
        d = instanceMatrix * d; vN = mat3(instanceMatrix) * normal; vB = fract(instanceMatrix[3].x*.137 + instanceMatrix[3].y*.071 + instanceMatrix[3].z*.0313);
      #endif
      #ifdef USE_INSTANCING_COLOR
        vW *= instanceColor;
      #endif
      d = modelMatrix * d; vN = mat3(modelMatrix) * vN; vU = aMat; vP = d.xyz; vP.xy += geserJalan(-d.z); gl_Position = layarkan(d); }`,
  fragment: /* glsl */`uniform sampler2D tDerau; uniform vec2 uUjung, uSamar; uniform float uWaktu; varying vec3 vU, vW, vP, vN; varying float vB;
    void main(){
      float jenis = floor(vU.z), kuat = fract(vU.z), u = vU.x, v = vU.y, t = uWaktu, z = -vP.z, a = 0.; vec3 w = vec3(0.), pandang = normalize(vP - cameraPosition);
      // Menipis di dekat kapal, jadi tidak pernah menutupi yang sedang datang.
      float ada = smoothstep(14., 60., z) * (1. - smoothstep(uUjung.y, uUjung.x, z));
      vec3 atas = textureLod(uLangit, vec2(.5, .8), 6.).rgb * uTerang; float searah = max(0., dot(pandang, uSurya));
      if(jenis < .5){
        float n = texture2D(tDerau, vec2(u*.3 + vB*7. + t*.012, v*.7 - t*.008)).r, m = texture2D(tDerau, vec2(u*.11 - t*.004, vB*3. + v*.2)).r, k = 1. - u*u;
        w = vW * uSuryaWarna * k*k * smoothstep(0., .35, v) * (1. - smoothstep(.75, 1., v)) * (.25 + n + m) * kuat * .3 * (.45 + 1.4*searah*searah) * uTerang;
      } else if(jenis < 1.5){
        float n = texture2D(tDerau, vec2(u*.45 + vB*5., vP.y*.009 + t*.17)).r, m = texture2D(tDerau, vec2(u*1.3 + vB*3., vP.y*.021 + t*.34)).r;
        float tepi = 1. - smoothstep(.3, 1., abs(u)*mix(1., 1.35, v) + (n - .55)*.7);
        a = tepi * clamp(.2 + n*.7 + (m - .45)*1.3, 0., 1.) * kuat * smoothstep(0., .14, v) * (1. - smoothstep(.96, 1., v)) * ada;
        w = vW * (uSuryaWarna*(.1 + .1*m + .5*pow(searah, 4.)) + atas*1.1) * (.55 + .9*m);
      } else if(jenis < 2.5){
        float n = texture2D(tDerau, vec2(u*.16 + vB*5. + t*.013, v*.2 + vB*9.)).r, m = texture2D(tDerau, vec2(u*.41 - t*.021 + vB, v*.37 + t*.01)).r, r = length(vec2(u, v*2. - 1.));
        a = pow(1. - smoothstep(.05, 1., r + (n*.7 + m*.5 - .6)*.8*r), 1.4) * kuat * ada;
        w = vW * (uSuryaWarna*(.1 + .9*pow(searah, 5.)) + atas*1.3) * (.7 + .5*m);
      } else { // udara menebal di pinggir bola, dan hanya di sisi yang kena matahari
        vec3 n = normalize(vN); float h = abs(dot(n, pandang)), siang = smoothstep(-.35, .55, dot(n, uSurya));
        w = vW * (pow(1. - h, 2.2)*smoothstep(0., .3, h)*2.6 + .1) * siang * kuat * uTerang; ada = 1. - smoothstep(uSamar.y, uSamar.x, z);
      }
      gl_FragColor = jenis > .5 && jenis < 2.5 ? vec4(beriKabut(w, vP)*a, a) : vec4(w*ada, 0.); /*akhir*/
    }`,
});
