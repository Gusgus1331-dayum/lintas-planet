// Peta tua buatan Kala. Digambar sekali ke kanvas dari peta ketinggian acak berbenih, lalu dipakai ulang.
const TINTA = '#3b2110';
const acak = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function derau(x: number, y: number) { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (acak(i, j) * (1 - u) + acak(i + 1, j) * u) * (1 - v) + (acak(i, j + 1) * (1 - u) + acak(i + 1, j + 1) * u) * v; }
function fbm(x: number, y: number, n = 5) { let s = 0, a = 0.5, t = 0; for (let i = 0; i < n; i++) { s += a * derau(x, y); t += a; x = x * 2.03 + 11.3; y = y * 2.03 + 5.1; a *= 0.5; } return s / t; }
const bukit = (u: number, v: number, x: number, y: number, r: number, t: number) => t * Math.exp(-(((u - x) * 1.7) ** 2 + (v - y) ** 2) / (r * r));
/** Lengkung Bumi: di bawahnya darat dan laut, di atasnya langit. */
const ufuk = (u: number) => 0.59 + 0.085 * ((u - 0.5) * 2) ** 2;
const PANTAI = 0.5;
const tinggi = (u: number, v: number) => fbm(u * 9 + 3, v * 6.5 + 1) + bukit(u, v, 0.72, 0.8, 0.19, 0.42) + bukit(u, v, 0.5, 0.97, 0.15, 0.34) + bukit(u, v, 0.95, 0.95, 0.2, 0.25) - bukit(u, v, 0.22, 0.8, 0.17, 0.4) - bukit(u, v, 0.47, 0.72, 0.09, 0.25) - 0.14 * Math.max(0, 1 - (v - ufuk(u)) * 14);

let jadi: HTMLCanvasElement | null = null;
export function kertasPeta(): HTMLCanvasElement {
  const W = Math.max(960, innerWidth), H = Math.max(540, innerHeight);
  if (jadi?.width === W && jadi.height === H) return jadi;
  const kv = jadi = document.createElement('canvas'); kv.width = W; kv.height = H; kv.className = 'kertas'; kv.setAttribute('aria-hidden', 'true');
  const c = kv.getContext('2d')!, X = (u: number) => u * W, Y = (v: number) => v * H, S = H / 900;

  // Kertas, noda, dan arsiran darat dihitung kecil lalu dibesarkan.
  const w = 480, h = Math.round(w * H / W), kecil = document.createElement('canvas'); kecil.width = w; kecil.height = h;
  const ck = kecil.getContext('2d')!, gb = ck.createImageData(w, h), t = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) t[j * w + i] = tinggi(i / w, j / h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = i / w, v = j / h, k = j * w + i, di = v - ufuk(u);
    const noda = fbm(u * 5 + 20, v * 4, 4), serat = fbm(u * 70, v * 22 + 9, 2), tepi = Math.min(u * 1.78, (1 - u) * 1.78, v, 1 - v) + (fbm(u * 16, v * 10 + 40, 3) - 0.5) * 0.09;
    let q = 0.8 + noda * 0.3 + (serat - 0.5) * 0.1, r = 222, g = 180, b = 112;
    if (di > 0) {
      const a = t[k]! - PANTAI;
      if (a > 0) { const miring = (t[k]! - (t[k + 1] ?? t[k]!)) * 9 + (t[k]! - (t[k + w] ?? t[k]!)) * 5; r = 214 - a * 90; g = 162 - a * 110; b = 88 - a * 80; q *= 1 + Math.max(-0.4, Math.min(0.3, miring)); }
      else { r = 205; g = 178; b = 118; q *= 1 - Math.min(0.2, -a * 0.6); }
    } else { const naik = Math.min(1, -di * 1.7); r = 196 - 104 * naik; g = 146 - 88 * naik; b = 84 - 48 * naik; q += Math.exp(di * 26) * 0.42; }
    q *= Math.min(1, 0.32 + Math.max(0, tepi) * 7.5);
    gb.data.set([r * q, g * q, b * q, 255], k * 4);
  }
  ck.putImageData(gb, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(kecil, 0, 0, W, H);
  c.strokeStyle = c.fillStyle = TINTA; c.lineCap = c.lineJoin = 'round';
  const garis = (tebal: number, alfa: number, f: () => void) => { c.lineWidth = tebal * S; c.globalAlpha = alfa; c.beginPath(); f(); c.stroke(); };

  // Garis pantai dan riak laut di sekelilingnya, ditarik dari kontur ketinggian.
  const kontur = (n: number) => { for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
    if (j / h < ufuk(i / w) + 0.012) continue;
    const a = t[j * w + i]! - n, b = t[j * w + i + 1]! - n, d = t[(j + 1) * w + i]! - n, e = t[(j + 1) * w + i + 1]! - n, p: number[] = [];
    if (a * b < 0) p.push(i + a / (a - b), j); if (b * e < 0) p.push(i + 1, j + b / (b - e)); if (d * e < 0) p.push(i + d / (d - e), j + 1); if (a * d < 0) p.push(i, j + a / (a - d));
    for (let q = 0; q + 3 < p.length; q += 4) { c.moveTo(X(p[q]! / w), Y(p[q + 1]! / h)); c.lineTo(X(p[q + 2]! / w), Y(p[q + 3]! / h)); }
  } };
  garis(2.4, 0.95, () => kontur(PANTAI)); garis(1, 0.5, () => kontur(PANTAI - 0.022)); garis(0.9, 0.34, () => kontur(PANTAI - 0.045)); garis(0.8, 0.2, () => kontur(PANTAI - 0.075));

  // Lengkung Bumi dan garis orbit.
  const busur = (naik: number) => { for (let i = 0; i <= 80; i++) c.lineTo(X(i / 80), Y(ufuk(i / 80) - naik)); };
  garis(3, 0.9, () => busur(0)); garis(1, 0.6, () => busur(0.012));
  c.setLineDash([2 * S, 7 * S]); garis(1.6, 0.55, () => busur(0.09)); garis(1.4, 0.45, () => busur(0.215)); c.setLineDash([]);

  const pada = (u: number, v: number) => t[Math.min(h - 1, Math.floor(v * h)) * w + Math.min(w - 1, Math.floor(u * w))]!;
  const jauh = (u: number, v: number, x: number, y: number) => Math.hypot((u - x) * W / H, v - y);
  const gunung = (x: number, y: number, s: number) => {
    c.globalAlpha = 1; c.fillStyle = '#c99550'; c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x - s * 0.35, y - s * 0.7, x, y - s * 1.25); c.quadraticCurveTo(x + s * 0.45, y - s * 0.6, x + s, y); c.fill();
    garis(1.8, 0.95, () => { c.moveTo(x - s, y); c.quadraticCurveTo(x - s * 0.35, y - s * 0.7, x, y - s * 1.25); c.quadraticCurveTo(x + s * 0.45, y - s * 0.6, x + s, y); });
    garis(1, 0.7, () => { for (let i = 0; i < 7; i++) { const a = i / 7; c.moveTo(x + a * s * 0.5, y - s * (1.2 - a * 0.75)); c.lineTo(x + a * s * 0.62 + s * 0.1, y - s * (0.55 - a * 0.42)); } });
  };
  const pohon = (x: number, y: number, s: number) => { c.globalAlpha = 1; c.fillStyle = '#a9813f'; c.beginPath(); c.arc(x, y - s, s * 0.72, 0, 7); c.fill(); garis(1.3, 0.9, () => { c.arc(x, y - s, s * 0.72, 0, 7); c.moveTo(x, y - s * 0.3); c.lineTo(x, y + s * 0.25); }); garis(1, 0.6, () => c.arc(x, y - s, s * 0.42, -0.6, 1.4)); };
  const isi: [number, () => void][] = [];
  for (let i = 0; i < 900; i++) {
    const u = acak(i, 3), v = 0.6 + acak(i, 9) * 0.38, a = pada(u, v) - PANTAI;
    if (v < ufuk(u) + 0.05 || a < 0.05 || jauh(u, v, 0.45, 0.88) < 0.1 || jauh(u, v, 0.71, 0.8) < 0.14 || u > 0.985 || v > 0.965) continue;
    if (a > 0.2 && i % 3 === 0) isi.push([v, () => gunung(X(u), Y(v), (12 + acak(i, 5) * 13) * S)]);
    else if (a < 0.24 && i % 2) isi.push([v, () => pohon(X(u), Y(v), (6 + acak(i, 6) * 4) * S)]);
  }
  // Kaldera Tua berasap.
  isi.push([0.815, () => {
    const x = X(0.71), y = Y(0.82), s = 78 * S; c.globalAlpha = 1; c.fillStyle = '#b87a3c';
    const badan = () => { c.moveTo(x - s * 1.25, y); c.quadraticCurveTo(x - s * 0.5, y - s * 0.35, x - s * 0.34, y - s * 1.05); c.quadraticCurveTo(x, y - s * 0.88, x + s * 0.34, y - s * 1.05); c.quadraticCurveTo(x + s * 0.5, y - s * 0.35, x + s * 1.25, y); };
    c.beginPath(); badan(); c.fill(); garis(2.6, 1, badan); garis(1.1, 0.7, () => { for (let i = 0; i < 16; i++) { const a = i / 15; c.moveTo(x + s * (0.02 + a * 0.36), y - s * (0.9 - a * 0.1)); c.lineTo(x + s * (0.1 + a * 0.98), y - s * (0.25 - a * 0.22)); } });
    c.fillStyle = '#9c2f1c'; c.globalAlpha = 0.85; c.beginPath(); c.ellipse(x, y - s, s * 0.32, s * 0.09, 0, 0, 7); c.fill();
    garis(2, 0.75, () => { for (let i = 0; i < 5; i++) { const q = s * (0.16 + i * 0.045), px = x + s * (0.06 + i * 0.13) + (i % 2) * s * 0.1, py = y - s * (1.22 + i * 0.2); c.moveTo(px + q, py); c.arc(px, py, q, 0, 5.2); } });
  }]);
  // Kota Dermaga dan mercusuar teluk.
  isi.push([0.9, () => { for (let i = 0; i < 17; i++) { const x = X(0.45) + (i % 6 - 2.6) * 25 * S + acak(i, 1) * 7 * S, y = Y(0.905) + Math.floor(i / 6) * 19 * S - 26 * S, s = (9 + acak(i, 2) * 4) * S; c.globalAlpha = 1; c.fillStyle = '#e0b56c'; c.fillRect(x - s, y - s, s * 2, s * 1.5); c.fillStyle = '#8f3420'; c.beginPath(); c.moveTo(x - s * 1.25, y - s); c.lineTo(x, y - s * 2); c.lineTo(x + s * 1.25, y - s); c.fill(); garis(1.3, 0.95, () => { c.rect(x - s, y - s, s * 2, s * 1.5); c.moveTo(x - s * 1.25, y - s); c.lineTo(x, y - s * 2); c.lineTo(x + s * 1.25, y - s); }); } }]);
  isi.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());

  // Laut: riak, kapal, dan naga laut penjaga peta.
  garis(1.1, 0.45, () => { for (let i = 0; i < 260; i++) { const u = acak(i, 21), v = 0.62 + acak(i, 22) * 0.35; if (v < ufuk(u) + 0.04 || pada(u, v) > PANTAI - 0.09) continue; const x = X(u), y = Y(v), s = 8 * S; c.moveTo(x - s, y); c.quadraticCurveTo(x - s / 2, y - s * 0.7, x, y); c.quadraticCurveTo(x + s / 2, y + s * 0.7, x + s, y); } });
  { const x = X(0.1), y = Y(0.755), q = 24 * S, tubuh = () => { for (let i = 0; i < 3; i++) { c.moveTo(x + i * q * 1.7 + q * (0.72 - i * 0.12), y); c.arc(x + i * q * 1.7, y, q * (0.72 - i * 0.12), 0, Math.PI, true); } c.moveTo(x - q * 1.45, y); c.bezierCurveTo(x - q * 1.1, y - q * 1.1, x - q * 2, y - q * 1.5, x - q * 1.5, y - q * 2.1); c.quadraticCurveTo(x - q * 1.2, y - q * 2.4, x - q * 0.75, y - q * 2.05); };
    garis(12, 1, tubuh); c.strokeStyle = '#a9813f'; garis(7.5, 1, tubuh); c.strokeStyle = TINTA; garis(1.4, 0.8, () => { for (let i = -2; i < 4; i++) { c.moveTo(x + i * q * 1.1 - q * 0.5, y + q * 0.25); c.quadraticCurveTo(x + i * q * 1.1, y + q * 0.45, x + i * q * 1.1 + q * 0.5, y + q * 0.25); } }); c.globalAlpha = 1; c.beginPath(); c.arc(x - q * 1.15, y - q * 2.24, q * 0.09, 0, 7); c.fill(); }
  // Mawar angin.
  { const x = X(0.075), y = Y(0.42), s = 58 * S; c.save(); c.translate(x, y); for (let i = 0; i < 16; i++) { c.save(); c.rotate(i * Math.PI / 8); const p = i % 4 === 0 ? 1.15 : i % 2 === 0 ? 0.8 : 0.5; c.globalAlpha = 0.9; c.fillStyle = i % 4 === 0 ? '#7c2416' : '#e9c98a'; c.beginPath(); c.moveTo(0, -s * p); c.lineTo(s * 0.1, -s * 0.16); c.lineTo(0, 0); c.fill(); c.fillStyle = TINTA; c.beginPath(); c.moveTo(0, -s * p); c.lineTo(-s * 0.1, -s * 0.16); c.lineTo(0, 0); c.fill(); c.restore(); } garis(1.6, 0.8, () => { c.arc(0, 0, s * 0.62, 0, 7); c.moveTo(s * 0.68, 0); c.arc(0, 0, s * 0.68, 0, 7); }); c.restore(); }

  // Langit: bintang, rasi, rongsokan orbit, stasiun, dan dua sisi Bulan.
  c.strokeStyle = c.fillStyle = '#f0cf8c';
  const bintang = (x: number, y: number, s: number, a: number) => { c.globalAlpha = a; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.28 : s, q = i * Math.PI / 4; c.lineTo(x + Math.sin(q) * r, y - Math.cos(q) * r); } c.fill(); };
  for (let i = 0; i < 230; i++) { const u = acak(i, 31), v = acak(i, 32) * 0.58; if (v < ufuk(u) - 0.05) bintang(X(u), Y(v), (1.4 + acak(i, 33) ** 5 * 7) * S, 0.3 + acak(i, 34) * 0.55); }
  const RASI = [[[0.14, 0.2], [0.18, 0.15], [0.23, 0.17], [0.27, 0.11], [0.23, 0.17], [0.245, 0.25]], [[0.52, 0.09], [0.55, 0.16], [0.6, 0.14], [0.63, 0.22], [0.58, 0.27], [0.55, 0.16]], [[0.85, 0.3], [0.88, 0.38], [0.93, 0.36], [0.95, 0.45]]] as const;
  for (const r of RASI) { garis(1, 0.4, () => r.forEach(([u, v]) => c.lineTo(X(u), Y(v)))); for (const [u, v] of r) bintang(X(u), Y(v), 6 * S, 0.9); }
  c.strokeStyle = TINTA;
  for (let i = 0; i < 46; i++) { // sabuk rongsok
    const u = 0.26 + acak(i, 41) * 0.34, x = X(u), y = Y(ufuk(u) - 0.09 + (acak(i, 42) - 0.5) * 0.055), s = (3 + acak(i, 43) ** 2 * 10) * S; c.globalAlpha = 1; c.fillStyle = i % 4 ? '#a87a42' : '#8f3420'; c.beginPath(); for (let q = 0; q < 6; q++) c.lineTo(x + Math.cos(q * 1.05) * s * (0.6 + acak(i, q) * 0.5), y + Math.sin(q * 1.05) * s * (0.6 + acak(i, q + 9) * 0.5)); c.closePath(); c.fill(); c.lineWidth = 1.2 * S; c.stroke();
  }
  { const x = X(0.67), y = Y(0.385), s = 40 * S; c.save(); c.translate(x, y); c.rotate(-0.25); c.globalAlpha = 1; c.fillStyle = '#c1904f'; for (const q of [-1, 1]) { c.fillRect(q * s * 1.75 - s * 0.5, -s * 0.3, s, s * 0.6); garis(1.3, 1, () => { c.rect(q * s * 1.75 - s * 0.5, -s * 0.3, s, s * 0.6); for (let i = 1; i < 4; i++) { c.moveTo(q * s * 1.75 - s * 0.5 + i * s / 4, -s * 0.3); c.lineTo(q * s * 1.75 - s * 0.5 + i * s / 4, s * 0.3); } c.moveTo(q * s * 0.8, 0); c.lineTo(q * s * 1.25, 0); }); } c.beginPath(); c.arc(0, 0, s * 0.82, 0, 7); c.arc(0, 0, s * 0.58, 0, 7, true); c.fill(); c.beginPath(); c.arc(0, 0, s * 0.24, 0, 7); c.fill(); garis(1.8, 1, () => { for (const q of [0.82, 0.58, 0.24]) { c.moveTo(s * q, 0); c.arc(0, 0, s * q, 0, 7); } for (let i = 0; i < 6; i++) { c.moveTo(Math.cos(i * 1.047) * s * 0.24, Math.sin(i * 1.047) * s * 0.24); c.lineTo(Math.cos(i * 1.047) * s * 0.58, Math.sin(i * 1.047) * s * 0.58); } }); c.restore(); }
  const bulan = (u: number, v: number, s: number, gelap: boolean) => {
    const x = X(u), y = Y(v); c.save(); c.translate(x, y); c.globalAlpha = 1; c.fillStyle = gelap ? '#4a2c18' : '#e8c88c'; c.beginPath(); c.arc(0, 0, s, 0, 7); c.fill(); c.clip(); c.strokeStyle = gelap ? '#d9ac62' : TINTA;
    garis(1, gelap ? 0.5 : 0.55, () => { for (let i = 0; i < 26; i++) { const a = i / 26; c.moveTo(s * (0.1 + a), -s); c.quadraticCurveTo(s * (0.5 + a), 0, s * (0.1 + a), s); } });
    garis(1.5, 0.85, () => { for (let i = 0; i < 13; i++) { const px = (acak(i, 51 + +gelap) - 0.62) * s * 1.5, py = (acak(i, 53) - 0.5) * s * 1.7, r = (0.05 + acak(i, 55) ** 2 * 0.2) * s; c.moveTo(px + r, py); c.ellipse(px, py, r, r * 0.8, 0, 0, 7); } });
    if (gelap) { c.fillStyle = '#c1531f'; c.beginPath(); c.ellipse(0, 0, s * 0.34, s * 0.2, 0, 0, 7); c.fill(); c.fillStyle = '#2a130a'; c.beginPath(); c.arc(0, 0, s * 0.13, 0, 7); c.fill(); garis(2, 1, () => { c.ellipse(0, 0, s * 0.34, s * 0.2, 0, 0, 7); for (let i = 0; i < 9; i++) { const q = -2.6 + i * 0.26; c.moveTo(Math.cos(q) * s * 0.42, Math.sin(q) * s * 0.3); c.lineTo(Math.cos(q) * s * 0.56, Math.sin(q) * s * 0.44); } }); }
    c.restore(); c.strokeStyle = gelap ? '#d9ac62' : TINTA; garis(2.4, 1, () => c.arc(x, y, s, 0, 7)); c.strokeStyle = '#f0cf8c'; garis(1, 0.5, () => c.arc(x, y, s * 1.12, 0, 7));
  };
  bulan(0.4, 0.2, 92 * S, false); bulan(0.73, 0.13, 74 * S, true);
  c.strokeStyle = TINTA; garis(2.6, 0.75, () => c.rect(20 * S, 20 * S, W - 40 * S, H - 40 * S)); garis(1, 0.6, () => c.rect(28 * S, 28 * S, W - 56 * S, H - 56 * S));
  c.globalAlpha = 1;
  return kv;
}
