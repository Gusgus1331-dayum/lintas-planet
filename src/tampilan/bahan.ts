// Satu pabrik bahan untuk semua benda: PBR bawaan Three.js + tekstur tiga sisi + kabut yang warnanya diambil dari langit.
import * as THREE from 'three';
import type { Dunia } from '../aturan/simulasi.ts';
import { LAJU_MAJU } from '../aturan/tetap.ts';
import { ARAH_LANGIT, BELOK, DERAU, LENGKUNG, TITIK } from './glsl.ts';
import type { JenisTekstur, Tekstur } from './tekstur.ts';

/** Nilai yang sama untuk semua shader. Diubah sekali per frame. */
export const bersama = {
  uLangit: { value: null as THREE.Texture | null },
  /** kepadatan, susut per tinggi, tinggi dasar, batas paling tebal */ uKabut: { value: new THREE.Vector4(0.002, 0, 0, 1) },
  uKabutWarna: { value: new THREE.Color(1, 1, 1) },
  /** Kabut yang menelan kaki benda: tinggi bendanya habis (cuma di atas lautan awan), tinggi kabutnya penuh, dan tinggi mulainya. */ uAwan: { value: new THREE.Vector3(-1e6, -1e6, -1e6) },
  uSurya: { value: new THREE.Vector3(0, 1, 0) }, uSuryaWarna: { value: new THREE.Color(1, 1, 1) },
  uWaktu: { value: 0 }, uTempuh: { value: 0 },
  /** Lengkung jalan di depan, diisi `lengkungkan`. */ uBelok: { value: new Float32Array(LENGKUNG.n * 4) },
  /** Arah hadap kapal di langit, dalam bagian gambar langit. */ uHadap: { value: new THREE.Vector2() },
  /** x = denyut ketukan 1 ke 0, y = nomor ketukan dengan pecahannya, z = seberapa gelap (0 sampai 1) */ uDenyut: { value: new THREE.Vector3() },
  /** Terang langit dan kabut, turun saat gelap. */ uTerang: { value: 1 },
  /** Arah angin ke samping. */ uAngin: { value: 0 }, /** Sejauh apa udara sudah terbawa angin. */ uHanyut: { value: new THREE.Vector2() },
  /** Ujung jarak pandang: belum ada, lalu utuh. */ uUjung: { value: new THREE.Vector2(700, 560) },
};

/** Tikungan sekuat 1 membelokkan jalan sekian radian per satuan jarak. */
export const TEKUK = 0.0036;
/** Kemiringan tanjakan sekuat 1. */
export const TANJAK = 0.17;
const mulus = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/**
 * Bentuk jalan di depan dihitung dari tikungan yang sudah terjadwal, jadi belokannya terlihat dari jauh lalu didekati, bukan jalan yang meliuk di tempat.
 * Lengkungnya baru berlaku mulai 10 sampai 70 satuan di depan. Supaya tikungannya terasa pas saat sampai di kapal, jadwalnya digeser setengah bagian itu.
 */
export function lengkungkan(d: Dunia | null) {
  const o = bersama.uBelok.value, S = 10, tikung = d?.bahaya.filter((b) => b.jenis === 'tikung') ?? [];
  if (!d || !tikung.length) { o.fill(0); return; }
  const kuat = (z: number, i: 0 | 1) => { const k = d.ketuk + (z - 40) / LAJU_MAJU / d.spb; let n = 0; for (const b of tikung) n += b.f[i] * Math.max(0, Math.min(1, k - b.t, b.t + b.lama - k)); return n; };
  let x = 0, y = 0, mx = 0, my = 0, naik = kuat(0, 1);
  for (let j = 0; j < LENGKUNG.n; j++) {
    o.set([x, y, mx, my], j * 4);
    for (let i = 0; i < LENGKUNG.jarak / S; i++) {
      const z = j * LENGKUNG.jarak + (i + 0.5) * S, w = mulus(10, 70, z), n = kuat(z + S / 2, 1), bx = kuat(z, 0) * TEKUK * w * S, by = (n - naik) * TANJAK * w; naik = n;
      x += (mx + bx / 2) * S; y += (my + by / 2) * S; mx += bx; my += by;
    }
  }
}
/** Geseran jalan sejauh z di depan, sama dengan yang di shader. */
export function geserJalan(z: number): [x: number, y: number] {
  const o = bersama.uBelok.value, J = LENGKUNG.jarak, t = Math.max(0, Math.min(LENGKUNG.n - 1.001, z / J)), i = Math.floor(t) * 4, f = t % 1;
  const g = (a: number) => { const p = o[i + a]!, q = o[i + a + 4]!; return p + (q - p) * f * f * (3 - 2 * f) + J * f * (1 - f) * (o[i + a + 2]! * (1 - f) - o[i + a + 6]! * f) + o[i + a + 6]! * Math.max(0, z - J * (LENGKUNG.n - 1)); };
  return [g(0), g(1)];
}

export const KABUT_PARS = /* glsl */`
uniform sampler2D uLangit; uniform vec4 uKabut; uniform vec3 uKabutWarna, uSurya, uSuryaWarna, uDenyut; uniform float uTerang; ${ARAH_LANGIT}
/** Warna udara ke arah ini. */
vec3 udara(vec3 a){ return textureLod(uLangit, langitKini(normalize(vec3(a.x, max(a.y, .015), a.z))), 3.).rgb * uKabutWarna * uTerang; }
vec3 beriKabut(vec3 warna, vec3 pos){
  vec3 v = pos - cameraPosition; float d = length(v); vec3 a = v / d;
  float y0 = cameraPosition.y - uKabut.z, b = uKabut.y;
  // Kabut menebal ke bawah. Integral sepanjang garis pandang, jadi mulus dari dekat sampai cakrawala.
  float t = b > 0. ? exp(-clamp(b*y0, -6., 20.)) * (abs(a.y) > 1e-3 ? (1. - exp(-clamp(b*a.y*d, -8., 40.))) / (b*a.y) : d) : d;
  float f = min(uKabut.w, 1. - exp(-uKabut.x * max(0., t)));
  return mix(warna, udara(a), f);
}`;

export interface OpsiBahan {
  tekstur?: JenisTekstur; /** Ulangan tekstur per satuan jarak. */ skala?: number; warna?: number; kasar?: number; logam?: number;
  /** Kekuatan lekuk permukaan. */ lekuk?: number;
  /** Riak angin di pasir, 0 sampai 1. Hanya untuk bahan `dunia`. */ riak?: number;
  /** Tekstur menempel di dunia yang bergerak, bukan di benda. */ dunia?: boolean; /** Tekstur untuk bagian landai. */ landai?: JenisTekstur;
  /** Warna tiap benda mengalikan seluruh permukaan, bukan hanya bagian yang menyala. */ kalikan?: boolean;
  /** Jendela menyala di sisi gedung. */ jendela?: boolean;
  /** Bagian di bawah tinggi ini larut ke awan. */ larut?: number; dua?: boolean; /** Bagian bawah menyala seperti bara. */ bara?: boolean;
  /**
   * true: muncul samar dari jauh, belum ada di z 255 dan utuh di z 190. Untuk benda yang datang bersama jalan.
   * 'ujung': samar di ujung jarak pandang. 'benda': samarnya diatur satu-satu lewat `Kumpulan.tambah`, dan tepinya berpendar saat gelap.
   */ samar?: boolean | 'ujung' | 'benda';
  /** Bergoyang tertiup angin, makin jauh dari pangkalnya makin kuat. */ goyang?: number;
  /** Cahaya tipis dari arah kamera, supaya bentuknya terbaca walau membelakangi matahari. */ isi?: number;
  /** Bagian yang menyala berdenyut mengikuti ketukan, 0 sampai 1. */ ikut?: number;
}
export type BahanPbr = THREE.MeshStandardMaterial & { userData: { kilat: { value: THREE.Color }; /** Jarak belum ada dan utuh. */ samar: { value: THREE.Vector2 } } };

export class PabrikBahan {
  readonly #tekstur: Record<JenisTekstur, Tekstur>;
  readonly #semua: { o: OpsiBahan; u: Record<string, THREE.IUniform> }[] = [];
  constructor(tekstur: Record<JenisTekstur, Tekstur>) { this.#tekstur = { ...tekstur }; }
  /** Ganti kualitas tekstur tanpa merakit ulang bahan. */
  gantiTekstur(baru: Record<JenisTekstur, Tekstur>) {
    for (const id of Object.keys(baru) as JenisTekstur[]) { this.#tekstur[id].warna.dispose(); this.#tekstur[id].arah.dispose(); this.#tekstur[id] = baru[id]; }
    for (const { o, u } of this.#semua) this.#isi(o, u);
  }
  #isi(o: OpsiBahan, u: Record<string, THREE.IUniform>) {
    const a = this.#tekstur[o.tekstur ?? 'polos'], b = this.#tekstur[o.landai ?? o.tekstur ?? 'polos'];
    u.tWarna!.value = a.warna; u.tArah!.value = a.arah; u.tWarna2!.value = b.warna; u.tArah2!.value = b.arah;
  }
  buat(o: OpsiBahan): BahanPbr {
    const kilat = { value: new THREE.Color(0, 0, 0) };
    const u: Record<string, THREE.IUniform> = { tWarna: { value: null }, tArah: { value: null }, tWarna2: { value: null }, tArah2: { value: null }, uSkala: { value: o.skala ?? 0.35 }, uLekuk: { value: o.lekuk ?? 1 }, uKilat: kilat, uGoyang: { value: o.goyang ?? 0 }, uIkut: { value: o.ikut ?? 0 }, uIsi: { value: o.isi ?? 0 }, uTepi: { value: o.samar === 'benda' ? 1 : 0 },
      // Pembeda ringan jadi nilai, bukan program sendiri: tiap program tambahan menahan layar memuat sekitar 0,3 detik di Firefox.
      uRiak: { value: o.riak ?? 0 }, uKalikan: { value: +!!o.kalikan }, uJendela: { value: +!!o.jendela }, uDekat: { value: +!!o.samar },
      uSamar: o.samar === 'ujung' ? bersama.uUjung : { value: !o.samar || o.samar === 'benda' ? new THREE.Vector2(1e6, 1e5) : new THREE.Vector2(255, 190) }, ...bersama };
    this.#isi(o, u); this.#semua.push({ o, u });
    const m = new THREE.MeshStandardMaterial({ color: o.warna ?? 0xffffff, roughness: o.kasar ?? 1, metalness: o.logam ?? 1, vertexColors: true, side: o.dua ? THREE.DoubleSide : THREE.FrontSide }) as BahanPbr;
    m.userData = { kilat, samar: u.uSamar as { value: THREE.Vector2 } };
    m.defines = { ...m.defines, ...(o.dunia ? { DUNIA: 1 } : {}), ...(o.landai ? { LANDAI: 1 } : {}), ...(o.bara ? { BARA: 1 } : {}), ...(o.larut === undefined ? {} : { LARUT: o.larut.toFixed(1) }) };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec3 aMat; varying vec3 vMat, vNyala, vTex, vNo, vPosDunia; flat varying mat3 vPutar; flat varying float vBenih; flat varying vec2 vLain; uniform float uTempuh, uWaktu, uGoyang, uAngin, uKalikan; ${BELOK}`)
        .replace('#include <project_vertex>', `#include <project_vertex>
          if (uGoyang > 0.) {
            float t = max(0., abs(position.y) - 1.), b = 0.;
            #ifdef USE_INSTANCING
              b = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .3;
            #endif
            vec2 g = (vec2(sin(uWaktu*1.6 + b + position.y*.2), cos(uWaktu*1.2 + b*1.7)) * .5 + vec2(uAngin*.25, 0.)) * uGoyang * t*t * .012;
            mvPosition.xyz += viewMatrix[0].xyz*g.x + viewMatrix[2].xyz*g.y;
          }
          mvPosition.xyz = belokkan(mvPosition.xyz); gl_Position = projectionMatrix * mvPosition;`)
        .replace('#include <color_vertex>', `vColor = vec4(1.); vNyala = vec3(1.); vLain = vec2(0.);
          #ifdef USE_COLOR
            vColor.rgb *= color;
          #endif
          #ifdef USE_INSTANCING_COLOR
            vec3 isi = floor(instanceColor.rgb / 64.); vLain = isi.xy / 255.; vNyala = instanceColor.rgb - isi*64.; // lihat Kumpulan.tambah
            vColor.rgb *= mix(vec3(1.), vNyala, uKalikan);
          #endif
          vMat = aMat;`)
        .replace('#include <fog_vertex>', `vec4 pd = vec4(transformed, 1.); vNo = objectNormal; vPutar = normalMatrix; vTex = position; vBenih = 0.;
          #ifdef USE_INSTANCING
            pd = instanceMatrix * pd;
            vec3 sk = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
            vPutar = normalMatrix * mat3(instanceMatrix[0].xyz/sk.x, instanceMatrix[1].xyz/sk.y, instanceMatrix[2].xyz/sk.z);
            vTex *= sk; vBenih = fract(sk.x*7.31 + sk.y*3.17 + instanceMatrix[3].x*.137);
          #endif
          pd = modelMatrix * pd; vPosDunia = pd.xyz;
          #ifdef DUNIA
            vTex = pd.xyz; vTex.z -= uTempuh; vNo = inverseTransformDirection(normalMatrix * objectNormal, viewMatrix); vPutar = mat3(viewMatrix);
          #endif
          vPosDunia.xy += geserJalan(-pd.z);`);
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vMat, vNyala, vTex, vNo, vPosDunia; flat varying mat3 vPutar; flat varying float vBenih; flat varying vec2 vLain;
          uniform sampler2D tWarna, tArah, tWarna2, tArah2; uniform float uSkala, uLekuk, uWaktu, uIkut, uTepi, uIsi, uJendela, uDekat, uRiak; uniform vec3 uAwan; uniform vec2 uSamar; uniform vec3 uKilat; ${KABUT_PARS} ${DERAU}`)
        .replace('#include <map_fragment>', `
          #ifdef LARUT
            if (smoothstep(LARUT - 12., LARUT + 12., vTex.y + (texture2D(tWarna, vTex.xz * .02).r - .5) * 16.) < ${TITIK}) discard;
          #endif
          #ifndef LARUT
            if (vPosDunia.y < uAwan.x + 20. && smoothstep(uAwan.x - 12., uAwan.x + 12., vPosDunia.y) < ${TITIK}) discard;
          #endif
          // 0 belum ada, 1 utuh. Titiknya penuh lebih dulu selagi warnanya masih warna udara, jadi yang terlihat siluet tipis yang pelan-pelan berisi.
          float ada = (1. - vLain.x) * (1. - smoothstep(uSamar.y, uSamar.x, -vPosDunia.z));
          // Yang lewat di antara kamera dan kapal memudar.
          if (min(smoothstep(0., .45, ada), mix(1., smoothstep(4., 10.5, 1. / gl_FragCoord.w), uDekat)) < ${TITIK}) discard;
          vec3 no = normalize(vNo), bT = pow(abs(no), vec3(5.)); bT /= bT.x + bT.y + bT.z;
          vec3 pT = vTex * uSkala;
          vec4 tw = texture2D(tWarna, pT.zy)*bT.x + texture2D(tWarna, pT.xz)*bT.y + texture2D(tWarna, pT.xy)*bT.z;
          vec3 ax = texture2D(tArah, pT.zy).rgb, ay = texture2D(tArah, pT.xz).rgb, az = texture2D(tArah, pT.xy).rgb;
          #ifdef LANDAI
            float datar = smoothstep(.62, .82, no.y + (tw.r - .55) * .35);
            tw = mix(tw, texture2D(tWarna2, pT.xz * 1.3), datar); ay = mix(ay, texture2D(tArah2, pT.xz * 1.3).rgb, datar);
          #endif
          #ifdef DUNIA
            float luas = texture2D(tWarna, pT.xz * .11).r + texture2D(tWarna, pT.zy * .13).g * .6; tw.rgb *= mix(.82, 1.14, clamp(luas - .5, 0., 1.));
          #endif
          float celah = ax.b*bT.x + ay.b*bT.y + az.b*bT.z;
          ax = ax*2. - 1.; ay = ay*2. - 1.; az = az*2. - 1.;
          vec3 miring = vec3(0., ax.y, ax.x)*bT.x + vec3(ay.x, 0., ay.y)*bT.y + vec3(az.x, az.y, 0.)*bT.z;
          #ifdef DUNIA
            if (uRiak > 0.) { // garisnya hampir searah jalan, supaya tidak berkedip-kedip waktu dilewati cepat
              vec2 r = vTex.xz; float f = r.x*.78 + r.y*.13 + derau(vec3(r*.045, 1.), 256.)*5. + derau(vec3(r*.17, 5.), 256.)*1.3, k = uRiak * smoothstep(.34, .1, fwidth(f)) * smoothstep(.6, .88, no.y) * (.12 + .88*smoothstep(.3, .75, derau(vec3(r*.031, 9.), 256.)));
              miring += vec3(.78, 0., .13) * cos(f*6.2831853) * k; tw.rgb *= 1. + .13*k*sin(f*6.2831853);
            }
          #endif
          diffuseColor.rgb *= tw.rgb * tw.rgb * 2.;
          float nyalaJendela = 0.; vec3 warnaJendela = vec3(0.);
          if (uJendela > 0. && abs(no.y) < .4 && vMat.z < .01) {
            vec2 g = vec2(abs(no.x) > .5 ? vTex.z : vTex.x, vTex.y) / vec2(1.5, 1.9), q = fract(g), i = floor(g);
            float bingkai = step(.24, q.x) * step(q.x, .76) * step(.26, q.y) * step(q.y, .8);
            float palang = step(.03, abs(q.x - .5)) * step(.025, abs(q.y - .55));
            float h = acak1(vec3(i, floor(vBenih * 97.) + sign(no.x) * 3. + sign(no.z)));
            diffuseColor.rgb *= mix(1., .16, bingkai);
            if (h > .5) { nyalaJendela = bingkai * palang * mix(.5, 1.6, fract(h * 13.)) * (1. + uIkut * uDenyut.x * step(.6, fract(h * 31. + floor(uDenyut.y) * .381))); warnaJendela = mix(vec3(1., .5, .16), vec3(1., .78, .42), fract(h * 7.)); }
          }`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness * vMat.x * (.35 + tw.a * .8), .06, 1.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness * vMat.y;')
        .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + vPutar * miring * uLekuk);')
        .replace('#include <emissivemap_fragment>', `
          float irama = mix(1., .45 + 1.25*uDenyut.x, uIkut);
          totalEmissiveRadiance += vColor.rgb * vNyala * vMat.z * irama + diffuseColor.rgb * uIsi * max(0., normal.z) + uKilat + vLain.y * vec3(2.6, 2.4, 2.1) + warnaJendela * nyalaJendela * 2.2;
          if (uDenyut.z > 0.) { // gelap: tiap ketukan melepas gelombang cahaya ke depan, dan tepi benda yang datang tetap terlihat
            float q = fract(uDenyut.y), j = length(vPosDunia) - q*150.;
            totalEmissiveRadiance += uDenyut.z * ((diffuseColor.rgb + .03) * vec3(.55, .85, 1.) * exp(-j*j*(j > 0. ? .02 : .0009)) * (1. - q)*1.6
              + uTepi * vec3(1., .5, .26) * (.3 + .9*uDenyut.x) * pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.));
          }
          #ifdef BARA
            { float r = fbm(vec3(vTex.xz * .22, uWaktu * .1), 256., 4); float retak = smoothstep(.1, .0, abs(fbm(vec3(vTex.xz * .09 + r * .5, uWaktu * .03), 256., 3) - .5)), leleh = (1. - smoothstep(-14.5, -9.5, vTex.y + (r - .5) * 6.)) * mix(1., .7 + .75*uDenyut.x, uIkut);
              totalEmissiveRadiance += vec3(2.1, .3, .025) * leleh * (.1 + .4 * smoothstep(.48, .66, r)) + vec3(3.6, 1., .14) * leleh * retak * (.2 + r*.8)
                + vColor.rgb * vec3(2.6, .62, .16) * exp(-max(0., vTex.y + 13.) * .055) * (.3 + max(0., -no.y * .5 + .5)); }
          #endif`)
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= celah; reflectedLight.indirectSpecular *= celah; reflectedLight.directDiffuse *= mix(1., celah, .35);')
        .replace('#include <opaque_fragment>', `outgoingLight = beriKabut(outgoingLight, vPosDunia);
          #ifdef LARUT
            outgoingLight = mix((uSuryaWarna * .15 + .12) * uTerang, outgoingLight, smoothstep(LARUT - 6., LARUT + 24., vTex.y)); // warnanya sudah warna awan sebelum titiknya menipis
          #else
            if (vPosDunia.y < uAwan.z + 8.) { // tepinya bergulung pelan, jadi kakinya hilang ditelan kabut dan tidak kelihatan ujungnya
              float gulung = derau(vec3(vPosDunia.xz * .035 + uWaktu * .05, vPosDunia.y * .05 - uWaktu * .09), 256.) - .5;
              vec3 kabutnya = uAwan.x > -1e5 ? (uSuryaWarna * .15 + .12) * uKabutWarna * uTerang : udara(normalize(vPosDunia - cameraPosition));
              outgoingLight = mix(kabutnya, outgoingLight, smoothstep(uAwan.y, uAwan.z, vPosDunia.y + gulung * 16.));
            }
          #endif
          if (ada < 1.) outgoingLight = mix(udara(normalize(vPosDunia - cameraPosition)), outgoingLight, smoothstep(.12, 1., ada));
          #include <opaque_fragment>`);
    };
    return m;
  }
}

/** Shader tanpa pencahayaan bawaan, tetap kena kabut yang sama. */
export function bahanSendiri(o: { vertex: string; fragment: string; uniforms?: Record<string, THREE.IUniform>; lain?: THREE.ShaderMaterialParameters }): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...bersama, ...o.uniforms }, vertexShader: `${BELOK} ${o.vertex}`,
    fragmentShader: `${KABUT_PARS} ${DERAU} ${o.fragment}`.replace('/*akhir*/', '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n'),
    ...o.lain,
  });
}

/** Bahan polos yang menyala sendiri, tapi tetap ikut belok bersama benda lain. */
export function bahanNyala(o?: THREE.MeshBasicMaterialParameters): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial(o);
  m.onBeforeCompile = (s) => {
    s.uniforms.uBelok = bersama.uBelok;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${BELOK}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nmvPosition.xyz = belokkan(mvPosition.xyz); gl_Position = projectionMatrix * mvPosition;');
  };
  return m;
}
