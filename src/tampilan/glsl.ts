// Potongan shader yang dipakai bersama: derau, dan cara membaca langit dari arah pandang.
export const DERAU = /* glsl */`
float acak1(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 acak3(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
// Derau nilai yang berulang mulus tiap "ulang" petak.
float derau(vec3 p, float ulang){
  vec3 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  #define H(o) acak1(mod(i + o, ulang))
  return mix(mix(mix(H(vec3(0,0,0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),
             mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm(vec3 p, float ulang, int n){ float a=.5, s=0.; for(int i=0;i<8;i++){ if(i>=n) break; s += a*derau(p, ulang); p*=2.; ulang*=2.; a*=.5; } return s; }
// Jarak ke titik sel terdekat (x) dan kedua terdekat (y).
vec2 sel(vec3 p, float ulang){
  vec3 i = floor(p), f = fract(p); float a=9., b=9.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){
    vec3 o = vec3(x,y,z), r = o + acak3(mod(i+o, ulang)) - f; float d = dot(r,r);
    if(d<a){ b=a; a=d; } else if(d<b) b=d;
  }
  return sqrt(vec2(a,b));
}`;

/** Langit dipanggang jadi satu gambar melingkar. Arah pandang diubah jadi titik di gambar itu. */
export const ARAH_LANGIT = /* glsl */`
uniform vec2 uHadap;
vec2 titikLangit(vec3 d){ return vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1., 1.)) * 0.31830989 + 0.5); }
/** Sama, tapi ikut arah hadap kapal sesudah membelok. */
vec2 langitKini(vec3 d){ return titikLangit(d) + uHadap; }`;

export const LAYAR_PENUH = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }`;

/** Titik acuan lengkung jalan: sekian buah, berjarak sekian satuan. */
export const LENGKUNG = { n: 17, jarak: 50 } as const;
/** Jalan di depan melengkung menurut tikungan yang akan datang. Yang dekat kapal tetap lurus, jadi letak yang terlihat di dekat kapal sama dengan letak yang kena. */
export const BELOK = /* glsl */`uniform vec4 uBelok[${LENGKUNG.n}];
/** Geseran jalan sejauh z di depan kapal. Hermite: xy letak, zw kemiringan. */
vec2 geserJalan(float z){
  const float J = ${LENGKUNG.jarak.toFixed(1)}; float t = clamp(z / J, 0., ${(LENGKUNG.n - 1).toFixed(1)} - .001), f = fract(t); int i = int(t); vec4 a = uBelok[i], b = uBelok[i + 1];
  return a.xy + (b.xy - a.xy)*f*f*(3. - 2.*f) + J*f*(1. - f)*(a.zw*(1. - f) - b.zw*f) + b.zw*max(0., z - J*${(LENGKUNG.n - 1).toFixed(1)});
}
vec3 belokkan(vec3 mata){ vec2 g = geserJalan(-dot(viewMatrix[2].xyz, mata) - cameraPosition.z); return mata + viewMatrix[0].xyz*g.x + viewMatrix[1].xyz*g.y; }
/** Titik dunia ke layar, sudah ikut belokan. Pakai ini di semua shader benda, bukan projectionMatrix * viewMatrix langsung. */
vec4 layarkan(vec4 dunia){ dunia.xy += geserJalan(-dunia.z); return projectionMatrix * viewMatrix * dunia; }`;
/** Pola titik tetap di layar: benda samar digambar sebagian titiknya, jadi tidak perlu diurutkan seperti benda tembus pandang. */
export const TITIK = 'fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))';
