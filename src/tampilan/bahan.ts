// Satu pabrik bahan untuk semua benda: PBR bawaan Three.js + tekstur tiga sisi + kabut yang warnanya diambil dari langit.
import * as THREE from 'three';
import { ARAH_LANGIT, BELOK, DERAU } from './glsl.ts';
import type { JenisTekstur, Tekstur } from './tekstur.ts';

/** Nilai yang sama untuk semua shader. Diubah sekali per frame. */
export const bersama = {
  uLangit: { value: null as THREE.Texture | null },
  /** kepadatan, susut per tinggi, tinggi dasar, batas paling tebal */ uKabut: { value: new THREE.Vector4(0.002, 0, 0, 1) },
  uKabutWarna: { value: new THREE.Color(1, 1, 1) },
  uSurya: { value: new THREE.Vector3(0, 1, 0) }, uSuryaWarna: { value: new THREE.Color(1, 1, 1) },
  uWaktu: { value: 0 }, uTempuh: { value: 0 },
  /** Arah belokan jalan yang sedang terlihat, sudah dihaluskan. */ uBelok: { value: new THREE.Vector2() },
};

export const KABUT_PARS = /* glsl */`
uniform sampler2D uLangit; uniform vec4 uKabut; uniform vec3 uKabutWarna, uSurya, uSuryaWarna; ${ARAH_LANGIT}
vec3 beriKabut(vec3 warna, vec3 pos){
  vec3 v = pos - cameraPosition; float d = length(v); vec3 a = v / d;
  float y0 = cameraPosition.y - uKabut.z, b = uKabut.y;
  // Kabut menebal ke bawah. Integral sepanjang garis pandang, jadi mulus dari dekat sampai cakrawala.
  float t = b > 0. ? exp(-clamp(b*y0, -6., 20.)) * (abs(a.y) > 1e-3 ? (1. - exp(-clamp(b*a.y*d, -8., 40.))) / (b*a.y) : d) : d;
  float f = min(uKabut.w, 1. - exp(-uKabut.x * max(0., t)));
  vec3 arah = normalize(vec3(a.x, max(a.y, .015), a.z));
  return mix(warna, textureLod(uLangit, titikLangit(arah), 3.).rgb * uKabutWarna, f);
}`;

export interface OpsiBahan {
  tekstur?: JenisTekstur; /** Ulangan tekstur per satuan jarak. */ skala?: number; warna?: number; kasar?: number; logam?: number;
  /** Kekuatan lekuk permukaan. */ lekuk?: number;
  /** Tekstur menempel di dunia yang bergerak, bukan di benda. */ dunia?: boolean; /** Tekstur untuk bagian landai. */ landai?: JenisTekstur;
  /** Warna tiap benda mengalikan seluruh permukaan, bukan hanya bagian yang menyala. */ kalikan?: boolean;
  /** Jendela menyala di sisi gedung. */ jendela?: boolean;
  /** Bagian di bawah tinggi ini larut ke awan. */ larut?: number; dua?: boolean; /** Bagian bawah menyala seperti bara. */ bara?: boolean;
  /** Muncul samar dari jauh: belum ada di z 255, utuh di z 190. Untuk benda yang datang bersama jalan. */ samar?: boolean;
}
export type BahanPbr = THREE.MeshStandardMaterial & { userData: { kilat: { value: THREE.Color } } };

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
    const u: Record<string, THREE.IUniform> = { tWarna: { value: null }, tArah: { value: null }, tWarna2: { value: null }, tArah2: { value: null }, uSkala: { value: o.skala ?? 0.35 }, uLekuk: { value: o.lekuk ?? 1 }, uKilat: kilat, ...bersama };
    this.#isi(o, u); this.#semua.push({ o, u });
    const m = new THREE.MeshStandardMaterial({ color: o.warna ?? 0xffffff, roughness: o.kasar ?? 1, metalness: o.logam ?? 1, vertexColors: true, side: o.dua ? THREE.DoubleSide : THREE.FrontSide }) as BahanPbr;
    m.userData = { kilat };
    m.defines = { ...m.defines, ...(o.dunia ? { DUNIA: 1 } : {}), ...(o.landai ? { LANDAI: 1 } : {}), ...(o.kalikan ? { KALIKAN: 1 } : {}), ...(o.jendela ? { JENDELA: 1 } : {}), ...(o.bara ? { BARA: 1 } : {}), ...(o.samar ? { SAMAR: 1 } : {}), ...(o.larut === undefined ? {} : { LARUT: o.larut.toFixed(1) }) };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec3 aMat; varying vec3 vMat, vNyala, vTex, vNo, vPosDunia; flat varying mat3 vPutar; flat varying float vBenih; uniform float uTempuh; ${BELOK}`)
        .replace('#include <project_vertex>', `#include <project_vertex>
          mvPosition.xyz = belokkan(mvPosition.xyz); gl_Position = projectionMatrix * mvPosition;`)
        .replace('#include <color_vertex>', `vColor = vec4(1.); vNyala = vec3(1.);
          #ifdef USE_COLOR
            vColor.rgb *= color;
          #endif
          #ifdef USE_INSTANCING_COLOR
            vNyala = instanceColor.rgb;
            #ifdef KALIKAN
              vColor.rgb *= instanceColor.rgb;
            #endif
          #endif
          vMat = aMat;`)
        .replace('#include <fog_vertex>', `vec4 pd = vec4(transformed, 1.); vNo = objectNormal; vPutar = normalMatrix; vTex = transformed; vBenih = 0.;
          #ifdef USE_INSTANCING
            pd = instanceMatrix * pd;
            vec3 sk = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
            vPutar = normalMatrix * mat3(instanceMatrix[0].xyz/sk.x, instanceMatrix[1].xyz/sk.y, instanceMatrix[2].xyz/sk.z);
            vTex *= sk; vBenih = fract(sk.x*7.31 + sk.y*3.17 + instanceMatrix[3].x*.137);
          #endif
          pd = modelMatrix * pd; vPosDunia = pd.xyz;
          #ifdef DUNIA
            vTex = pd.xyz; vTex.z -= uTempuh; vNo = inverseTransformDirection(normalMatrix * objectNormal, viewMatrix); vPutar = mat3(viewMatrix);
          #endif`);
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vMat, vNyala, vTex, vNo, vPosDunia; flat varying mat3 vPutar; flat varying float vBenih;
          uniform sampler2D tWarna, tArah, tWarna2, tArah2; uniform float uSkala, uLekuk, uWaktu; uniform vec3 uKilat; ${KABUT_PARS} ${DERAU}`)
        .replace('#include <map_fragment>', `
          #ifdef LARUT
            if (smoothstep(LARUT - 12., LARUT + 12., vPosDunia.y + (texture2D(tWarna, vTex.xz * .02).r - .5) * 16.) < fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard;
          #endif
          #ifdef SAMAR
            if (smoothstep(255., 190., -vPosDunia.z) < fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard;
          #endif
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
          diffuseColor.rgb *= tw.rgb * tw.rgb * 2.;
          float nyalaJendela = 0.; vec3 warnaJendela = vec3(0.);
          #ifdef JENDELA
            if (abs(no.y) < .4 && vMat.z < .01) {
              vec2 g = vec2(abs(no.x) > .5 ? vTex.z : vTex.x, vTex.y) / vec2(1.5, 1.9), q = fract(g), i = floor(g);
              float bingkai = step(.24, q.x) * step(q.x, .76) * step(.26, q.y) * step(q.y, .8);
              float palang = step(.03, abs(q.x - .5)) * step(.025, abs(q.y - .55));
              float h = acak1(vec3(i, floor(vBenih * 97.) + sign(no.x) * 3. + sign(no.z)));
              diffuseColor.rgb *= mix(1., .16, bingkai);
              if (h > .5) { nyalaJendela = bingkai * palang * mix(.5, 1.6, fract(h * 13.)); warnaJendela = mix(vec3(1., .5, .16), vec3(1., .78, .42), fract(h * 7.)); }
            }
          #endif`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness * vMat.x * (.35 + tw.a * .8), .06, 1.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness * vMat.y;')
        .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + vPutar * miring * uLekuk);')
        .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += vColor.rgb * vNyala * vMat.z + uKilat + warnaJendela * nyalaJendela * 2.2;
          #ifdef BARA
            { float r = fbm(vec3(vTex.xz * .22, uWaktu * .1), 256., 4); float retak = smoothstep(.1, .0, abs(fbm(vec3(vTex.xz * .09 + r * .5, uWaktu * .03), 256., 3) - .5)), leleh = smoothstep(-9.5, -14.5, vPosDunia.y + (r - .5) * 6.);
              totalEmissiveRadiance += vec3(2.1, .3, .025) * leleh * (.12 + .5 * smoothstep(.48, .66, r)) + vec3(4.2, 1.3, .2) * leleh * retak * (.35 + r)
                + vColor.rgb * vec3(2.6, .62, .16) * exp(-max(0., vPosDunia.y + 13.) * .055) * (.3 + max(0., -no.y * .5 + .5)); }
          #endif`)
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= celah; reflectedLight.indirectSpecular *= celah; reflectedLight.directDiffuse *= mix(1., celah, .35);')
        .replace('#include <opaque_fragment>', 'outgoingLight = beriKabut(outgoingLight, vPosDunia);\n#include <opaque_fragment>');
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
