// Rupa Saturnus: padang emas di dalam kabut. Semua letak dibaca dari aturan, tidak ada yang dihitung ulang di sini.
import * as THREE from 'three';
import { bunyi } from '../../src/tampilan/suara.ts';
import { beriKabar, seru } from '../inti/hud.ts';
import { mulai } from '../inti/jalan.ts';
import type { Laga } from '../inti/laga.ts';
import { kotak, polos } from '../inti/panggung.ts';
import type { Rupa } from '../inti/panggung.ts';
import { jarakBenda, pada } from '../inti/serangan.ts';
import type { Serangan } from '../inti/serangan.ts';
import { ARUS, LONGGAR, arus, diJejak, jejak, lepas, pintas } from './arus.ts';
import { LOMBA, menempel } from './kancil.ts';
import { SATURNUS } from './planet.ts';
import { TITAN, memilihDiam, tandaKini, tanyaKini } from './titan.ts';

const KABUT = 0x9a8f78, PADANG = 0xd9c08a, CAHAYA = 0xf4ead0, RERUNTUHAN = 0x3b352c, BATU = 0x7b6a4a, EMAS = 0xffc64a, AMAN = 0x34ff94, ES = 0xa8ecff;
const pasang = <T extends THREE.Object3D>(g: THREE.Object3D, m: T, x: number, y: number, z: number): T => { m.position.set(x, y, z); g.add(m); return m; };
const nyala = (w: number, o = 1) => new THREE.MeshBasicMaterial({ color: w, transparent: o < 1, opacity: o, depthWrite: o >= 1, fog: false });
const lingkar = (r: number, tebal: number, b: THREE.Material) => new THREE.Mesh(new THREE.TorusGeometry(r, tebal, 6, 40), b);

// ---------- Kapal, Kancil, dan Titan ----------
let pipit: THREE.Group | null = null, layar: THREE.Mesh | null = null, badanKancil: THREE.Group | null = null, asap: THREE.Mesh[] = [], mata: THREE.Mesh[] = [], titan: THREE.Group | null = null;
function buatKancil() {
  const g = new THREE.Group(), b = badanKancil = new THREE.Group(); g.add(b); pasang(b, new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 0), polos(ES, 0.45)), 0, 0, 0);
  for (const s of [-1, 1]) { pasang(b, kotak(0.45, 0.8, 0.3, 0x24343c, 0), s * 0.6, 0.35, -1.7); const t = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.8, 5), polos(ES, 0.45)); t.rotation.z = -s * 0.35; pasang(b, t, s * 0.8, 2, 0); }
  asap = [0, 1, 2].map((i) => { const c = new THREE.Mesh(new THREE.ConeGeometry(1.5 - i * 0.3, 7 - i, 7, 1, true), nyala(0xe8fbff, 0.22)); c.rotation.x = Math.PI / 2; return pasang(b, c, 0, 0, 3.4 + i * 1.6); }); return g;
}
function buatTitan() {
  const g = titan = new THREE.Group(), kepala = pasang(g, new THREE.Mesh(new THREE.IcosahedronGeometry(13, 1), polos(BATU, 0.12)), 0, 10, 0); kepala.scale.set(1, 1.15, 0.9);
  pasang(g, kotak(20, 3, 4, 0x5d4f37, 0.1), 0, 15, 10); mata = [-1, 1].map((s) => pasang(g, kotak(4, 1.6, 1, CAHAYA, 1), s * 5, 12, 12)); pasang(g, kotak(14, 9, 5, 0xb9a878, 0.1), 0, -1, 8);
  pasang(g, kotak(62, 16, 16, BATU, 0.08), 0, -14, -4); for (const s of [-1, 1]) pasang(g, kotak(12, 34, 12, 0x6a5a3e, 0.08), s * 32, -24, 0); return g;
}
/** Tangan terbuka menghadap pemain, kira-kira 9 x 9. */
function tangan() { const g = new THREE.Group(); pasang(g, kotak(6.4, 6, 1.4, BATU, 0.1), 0, -0.6, 0); for (let i = 0; i < 4; i++) pasang(g, kotak(1.3, 3.8 + (i % 3 ? 0.8 : 0), 1.2, 0x6a5a3e, 0.1), -2.5 + i * 1.65, 4.2, 0.2); const j = pasang(g, kotak(1.4, 3.6, 1.2, 0x6a5a3e, 0.1), 4, 0.4, 0.3); j.rotation.z = -0.7; return g; }

// ---------- Tulisan di layar yang menyesuaikan planet tanpa senjata ----------
const hud = document.getElementById('hud')!, petunjuk = hud.querySelector('.tombol')!, saranCelah = hud.querySelector('[data-h=celah] span')!;
petunjuk.innerHTML = petunjuk.innerHTML.replace('klik: tembak', 'klik, tahan: lepas tangan');
const kotakJawab = document.createElement('div'); kotakJawab.id = 'jawab'; kotakJawab.hidden = true; const jawaban = [0, 1].map(() => { const x = document.createElement('div'), t = document.createElement('span'), i = document.createElement('i'); x.append(t, i); kotakJawab.append(x); return { x, t, i }; }), pertanyaan = document.createElement('p'); jawaban[0]!.x.after(pertanyaan); hud.append(kotakJawab);
/** Kalah dari Kancil dan Titan bukan jatuh. */
const JUDUL: Record<string, string> = { titan: 'Titan menurunkanmu pelan', garis: 'Kancil sampai duluan' };

const tambah: Rupa['tambah'] = (adegan) => {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), arah = new THREE.Vector3(), depan = new THREE.Vector3(0, 0, 1), letak = new THREE.Vector3(), satu = new THREE.Vector3(1, 1, 1), warna = new THREE.Color();
  const banyak = (g: THREE.BufferGeometry, b: THREE.Material, n: number) => { const x = new THREE.InstancedMesh(g, b, n); x.frustumCulled = false; adegan.add(x); return x; };
  const kolam = <T extends THREE.Object3D>(n: number, buat: () => T) => Array.from({ length: n }, () => { const o = buat(); adegan.add(o); return o; });
  // Saturnus dan cincinnya di langit.
  pasang(adegan, new THREE.Mesh(new THREE.SphereGeometry(62, 40, 24), nyala(0xc9b483)), -96, 92, -400); const cincin = [[78, 96, 0.55], [100, 128, 0.4], [132, 142, 0.25]].map(([a, b, o]) => { const c = new THREE.Mesh(new THREE.RingGeometry(a, b, 80), nyala(CAHAYA, o)); (c.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide; c.rotation.set(-1.25, 0.25, 0); return pasang(adegan, c, -96, 92, -400); }); void cincin;
  // Ladang: batang es yang rebah mengikuti arus.
  const N = 420, batang = banyak(new THREE.ConeGeometry(0.32, 1, 3).translate(0, 0.5, 0) as THREE.BufferGeometry, polos(0xe6cf95, 0.2), N), garis = banyak(new THREE.BoxGeometry(0.07, 0.07, 3.4), nyala(CAHAYA, 0.62), 80);
  const nisan = banyak(new THREE.BoxGeometry(1, 1.9, 0.22), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }), 16); for (let i = 0; i < 16; i++) nisan.setColorAt(i, warna.set(CAHAYA));
  const panah = pasang(adegan, new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.5, 4), nyala(CAHAYA, 0.95)), 0, 0, 0), warnaPanah = panah.material as THREE.MeshBasicMaterial;
  const jalan = pasang(adegan, lingkar(ARUS.nisan.dekat, 0.07, nyala(AMAN, 0.8)), 0, 0, 0), emas = pasang(adegan, lingkar(ARUS.nisan.pintas, 0.26, nyala(EMAS)), 0, 0, 0);
  // Benda serangan.
  const gerbang = kolam(3, () => { const g = new THREE.Group(); pasang(g, lingkar(1.16, 0.15, polos(RERUNTUHAN, 0.1)), 0, 0, 0); return g; }), bongkah = kolam(5, () => new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 0), polos(0xdfe9e4, 0.2)));
  const ombak = kolam(3, () => new THREE.Mesh(new THREE.BoxGeometry(90, 1, 3), nyala(CAHAYA, 0.3))), rebah = kolam(3, () => new THREE.Mesh(new THREE.BoxGeometry(1, 44, 3), nyala(0xe6cf95, 0.32))), tirai = kolam(2, () => new THREE.Mesh(new THREE.BoxGeometry(60, 60, 0.2), nyala(0xb8ad95, 0.5)));
  const es = kolam(3, () => new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), polos(ES, 0.5))), telapak = kolam(3, tangan), lengan = kolam(1, () => new THREE.Mesh(new THREE.BoxGeometry(4.6, 46, 4), polos(BATU, 0.1)));
  // Tanda Titan, dan zona di belakang Kancil.
  const tanda = new THREE.Group(), pinggir = pasang(tanda, lingkar(1, 0.05, nyala(0xffffff)), 0, 0, 0), isi = pasang(tanda, new THREE.Mesh(new THREE.CircleGeometry(1, 32), nyala(CAHAYA, 0.75)), 0, 0, 0.05), dasar = pasang(tanda, new THREE.Mesh(new THREE.CircleGeometry(1, 32), nyala(0x2b2418, 0.45)), 0, 0, -0.05), kepal = tangan(); adegan.add(tanda, kepal);
  const zona = pasang(adegan, lingkar(1, 0.035, nyala(CAHAYA, 0.9)), 0, 0, 0), potong = pasang(adegan, new THREE.Mesh(new THREE.BoxGeometry(0.16, 22, 0.16), nyala(EMAS, 0.85)), 0, 0, 0); zona.scale.set(LOMBA.tempel.x, LOMBA.tempel.y, 1);
  const kabut = adegan.fog as THREE.Fog, dekat = kabut.near, jauh = kabut.far;
  let lalu: Laga | null = null, tepat = 0, kaliPintas = 0, gesa = 0, geserX = 0, geserY = 0, waktu = 0, turun = 0, judul = '';

  return (d, w, tempuh) => {
    const dt = Math.min(0.05, w - waktu), k = d?.khas ?? {}, a = d ? arus(d) : { x: 2.5 * Math.sin(w * 0.3), y: 0 }, id = d?.babak.id ?? ''; waktu = w;
    if (d && d !== lalu) { tepat = kaliPintas = gesa = turun = 0; judul = ''; saranCelah.textContent = id === 'kancil' ? 'Tempel dia sekarang' : 'Sentuh tandanya'; } lalu = d;
    // Kabar dari mekanik khas.
    if ((k.tepat ?? 0) > tepat) { tepat = k.tepat!; if (id === 'lewat') bunyi('pungut'); else { bunyi('tepat'); if (id !== 'titan') seru('Tepat!'); } }
    if ((k.kaliPintas ?? 0) > kaliPintas) { kaliPintas = k.kaliPintas!; bunyi('hadiah'); beriKabar('Memotong jalan. Satu bagian terlewati'); }
    if ((k.kaliGesa ?? 0) > gesa) { gesa = k.kaliGesa!; if (gesa > 1) beriKabar('Tergesa. Meluncur empat ketukan'); }
    if (d?.hasil === 'kalah') judul = JUDUL[id === 'titan' ? id : d.sebab ?? ''] ?? ''; else if (!d && judul) { const h = document.querySelector('#layar.mati h2'); if (h) { h.textContent = judul; judul = ''; } }

    // Padang dan arus.
    for (let i = 0; i < N; i++) {
      const p = (i * 0.618) % 1, s = (i * 0.381) % 1, x = (p - 0.5) * 130, z = -190 + ((i * 200 / N * 7 + tempuh) % 200), t = 2.4 + s * 3, c = a.x * 0.09 + Math.sin(w * 1.3 + x * 0.1 + z * 0.05) * 0.16;
      m.set(1, c * t, 0, x, 0, t, 0, -13, 0, 0, 1, z, 0, 0, 0, 1); batang.setMatrixAt(i, m);
    }
    batang.instanceMatrix.needsUpdate = true;
    geserX += a.x * dt * 1.6; geserY += a.y * dt * 1.6; q.setFromUnitVectors(depan, arah.set(a.x * 1.5, a.y * 1.5, 11).normalize());
    for (let i = 0; i < 80; i++) { const p = (i * 0.7549) % 1, s = (i * 0.5698) % 1, bungkus = (v: number, l: number) => ((v % l) + l) % l - l / 2; m.compose(letak.set(bungkus(p * 52 + geserX, 52), bungkus(s * 28 + geserY, 28), -80 + ((i * 7.3 + tempuh * 0.8) % 82)), q, satu); garis.setMatrixAt(i, m); }
    garis.instanceMatrix.needsUpdate = true;
    const kuat = Math.hypot(a.x, a.y); panah.visible = !!d && d.hasil === 'jalan' && kuat > 0.8;
    if (panah.visible) { panah.position.set(d!.x + a.x / kuat * 2.9, d!.y + a.y / kuat * 2.4, 0.4); panah.rotation.z = Math.atan2(-a.x, a.y); panah.scale.setScalar(0.65 + Math.min(1, kuat / 8) * 0.6); warnaPanah.color.setHex(lepas(d!) ? AMAN : k.melawan ? 0xff9a3a : CAHAYA); }

    // Pipit Layar: layarnya mengembang saat lepas tangan, dan kendur saat tenaganya habis.
    if (layar) { const buka = d ? lepas(d) ? 1 : k.kendur ? 0.25 : 0.5 : 0.9; layar.scale.y += (buka - layar.scale.y) * 0.15; layar.rotation.y = -a.x * 0.05; }
    if (pipit && d?.hasil === 'kalah') { turun += dt; pipit.visible = true; pipit.rotation.set(0, 0, 0); pipit.position.set(d.x, d.y - turun * (id === 'titan' ? 3 : 5), 0); }

    // Yang Pernah Lewat: kabutnya menipis selama jejaknya diikuti.
    const nisanan = id === 'lewat' && d!.hasil === 'jalan'; nisan.visible = jalan.visible = nisanan; const di = nisanan && diJejak(d!), tuju = id === 'lewat' ? di ? 0.72 : 0.42 : 1; kabut.near += (dekat * tuju - kabut.near) * 0.04; kabut.far += (jauh * tuju - kabut.far) * 0.04;
    if (nisanan) {
      const awal = Math.ceil(d!.ketuk * 2 - 1) / 2; for (let i = 0; i < 16; i++) { const t = awal + i / 2, j = jejak(d!, t), lewat = t < d!.ketuk + 0.4; m.makeTranslation(j.x, j.y - 1.6, -(t - d!.ketuk) * d!.spb * 40); nisan.setMatrixAt(i, m); nisan.setColorAt(i, warna.setHex(lewat && di ? 0xffffff : t - d!.ketuk < 5 ? 0xd9e6c8 : 0xa89e86)); }
      nisan.instanceMatrix.needsUpdate = nisan.instanceColor!.needsUpdate = true; const j = jejak(d!, d!.ketuk); jalan.position.set(j.x, j.y, 0);
    }
    const p = d ? pintas(d) : null; emas.visible = !!p; if (p) emas.position.set(p.x, p.y, -(p.t - d!.ketuk) * d!.spb * 40);

    // Benda serangan: letak dan ukurannya dari serangan itu sendiri.
    const ada = d?.hasil === 'jalan' ? d.serangan.filter((s) => s.tampil && d.ketuk < s.t + s.def.lama + 0.4) : [];
    const letakkan = <T extends THREE.Object3D>(o: T[], id: readonly string[], f: (o: T, s: Serangan, z: number) => void) => { const s = ada.filter((x) => id.includes(x.id)); o.forEach((b, i) => { const x = s[i]; b.visible = !!x; if (x) f(b, pada(x, d!.ketuk), Math.max(-1, jarakBenda(x, d!.ketuk, d!.spb))); }); };
    letakkan(gerbang, ['gerbang'], (o, s, z) => { const r = o.scale.x + (s.def.r + 0.35 - o.scale.x) * 0.25; o.scale.set(r, r, 2); o.position.set(s.x, s.y, -z); });
    letakkan(bongkah, ['bongkah'], (o, s, z) => { o.position.set(s.x, s.y, -z - 2); o.rotation.set(w * 0.4, w * 0.5 + s.no, 0); });
    letakkan(ombak, ['ombak', 'ekor'], (o, s, z) => { o.scale.y = s.def.r * 1.7; o.position.set(0, s.y, -z - 2); }); letakkan(rebah, ['rebah', 'rambu'], (o, s, z) => { o.scale.x = s.def.r * 1.7; o.position.set(s.x, 0, -z - 2); });
    letakkan(tirai, ['kabut'], (o, s) => { const x = s.sisi === 'kiri' ? s.x - 30 : s.sisi === 'kanan' ? s.x + 30 : 0, y = s.sisi === 'atas' ? s.y + 30 : s.sisi === 'bawah' ? s.y - 30 : 0; o.position.set(x, y, -5); });
    letakkan(es, ['es', 'sergap'], (o, s, z) => { const l = d!.lawan[0], f = Math.min(1, z / (s.def.aba * d!.spb * 40)); o.position.set(l ? s.x + (l.x - s.x) * f : s.x, l ? s.y + (l.y - s.y) * f : s.y, -(l ? l.z * f : z)); o.rotation.set(w * 5, w * 4, 0); });
    letakkan(telapak, ['telapak'], (o, s, z) => { o.position.set(s.x, s.y, -z * 0.7 - 3.5); o.scale.setScalar(s.def.r / 4.4); }); letakkan(lengan, ['lengan'], (o, s, z) => { o.position.set(s.x, 0, -z * 0.5 - 6); });

    // Kancil: zona tempat menempel di bidang kapal, atau garis yang harus dipotong setelah dia berasap.
    const l = d?.lawan[0], balap = id === 'kancil' && d!.hasil === 'jalan' && d!.ketuk > 1; zona.visible = balap; potong.visible = balap && d!.fase > 0 && d!.ketuk > (k.potongLagi ?? 0);
    if (balap) { zona.position.set(l!.x, l!.y, 0); (zona.material as THREE.MeshBasicMaterial).color.setHex(menempel(d!) ? AMAN : CAHAYA); (zona.material as THREE.MeshBasicMaterial).opacity = d!.fase ? 0.35 : 0.9; potong.position.set(l!.x, l!.y, 0); }
    if (badanKancil && id === 'kancil') { badanKancil.rotation.y += ((d!.celah || d!.ketuk - (k.ngambek ?? -9) < 2 ? Math.PI : 0) - badanKancil.rotation.y) * 0.12; badanKancil.rotation.z = Math.sin(w * 3) * 0.2; const f = d!.fase ? 2.2 : 1; asap.forEach((o, i) => { o.scale.set(f + Math.sin(w * 9 + i) * 0.1, 1, f); }); const loncat = Math.max(0, 1 - (d!.ketuk - (k.lompat ?? -9)) / 2); badanKancil.position.set(0, Math.sin(loncat * Math.PI) * 3, -Math.sin(loncat * Math.PI) * 20); }

    // Titan: tandanya di telapak atau di dalam genggaman, dan matanya terpejam kalau kamu memilih diam.
    const t = id === 'titan' && d!.hasil === 'jalan' ? tandaKini(d!) : null, g = ada.find((s) => s.id === 'genggam'); tanda.visible = !!t; kepal.visible = !!t || !!g;
    if (t) { const f = Math.min(1, (k.sentuh ?? 0) / TITAN.tahan), denyut = 1 + Math.sin(w * 5) * 0.04; tanda.position.set(t.x, t.y, -0.6); pinggir.scale.setScalar(t.r * denyut); (pinggir.material as THREE.MeshBasicMaterial).color.setHex(t.siap ? AMAN : 0x8c8372); isi.scale.setScalar(Math.max(0.12, f) * t.r); dasar.scale.setScalar(t.r); }
    if (g) { kepal.position.set(g.x, g.y, -Math.max(4, jarakBenda(g, d!.ketuk, d!.spb) * 0.6)); kepal.scale.setScalar((lepas(d!) ? LONGGAR.genggam! : g.def.r) / 3); } else if (t) { kepal.position.set(t.x, t.y - 0.4, -4); kepal.scale.setScalar(t.r / 2.7); }
    if (titan && id === 'titan') { titan.rotation.set(d!.fase ? 0.22 : 0, titan.rotation.y * 0.4, 0); const buka = ada.some((s) => s.id === 'tatap') ? 1.9 : memilihDiam(d!) || d!.hasil === 'menang' ? 0.15 : d!.celah ? 0.6 : 1; for (const o of mata) o.scale.y += (buka - o.scale.y) * 0.05; }
    const tanya = d?.hasil === 'jalan' && id === 'titan' ? tanyaKini(d) : null; if (kotakJawab.hidden === !!tanya) kotakJawab.hidden = !tanya;
    if (tanya && pertanyaan.textContent !== tanya.tanya) pertanyaan.textContent = tanya.tanya;
    if (tanya) jawaban.forEach((j, i) => { if (j.t.textContent !== tanya.jawab[i]) j.t.textContent = tanya.jawab[i]!; j.x.classList.toggle('pilih', tanya.pilih === i); j.i.style.transform = `scaleX(${Math.max(0, tanya.sisa).toFixed(3)})`; });
  };
};
/** Gerbang batu yang berdiri sendirian. Muat di kotak 1 x 1 x 1. */
const lengkung = (() => { const s = new THREE.Shape([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([x, y]) => new THREE.Vector2(x, y))), l = new THREE.Path(); l.moveTo(-0.28, -0.499); l.lineTo(0.28, -0.499); l.lineTo(0.28, 0.12); l.absarc(0, 0.12, 0.28, 0, Math.PI, false); l.lineTo(-0.28, -0.499); s.holes.push(l); return new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -0.15); })();
mulai(SATURNUS, {
  langit: KABUT, lantai: PADANG, garis: 0xc4a768, hiasan: RERUNTUHAN, kabut: [60, 240], tebal: true, bentukHiasan: lengkung, tambah,
  kapal: (p) => {
    pipit = p; p.getObjectByName('api')!.visible = false; pasang(p, kotak(0.12, 3, 0.12, 0x6b4a1e), 0, 1.6, 0.2);
    layar = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 2.4, 10, 1, true, Math.PI - 0.7, 1.4).translate(0, 1.2, 2.2) as THREE.BufferGeometry, nyala(0xfff6dc, 0.55)); (layar.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide; pasang(p, layar, 0, 0.8, 0.2);
  },
  lawan: (id) => id === 'kancil' ? buatKancil() : buatTitan(),
});
