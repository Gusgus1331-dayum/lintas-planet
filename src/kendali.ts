import type { Masukan } from './aturan/simulasi.ts';

type Aksi = 'kiri' | 'kanan' | 'atas' | 'bawah' | 'tembak' | 'hindar' | 'pulih' | 'kilat';
const TOMBOL: Record<string, Aksi> = {
  KeyA: 'kiri', ArrowLeft: 'kiri', KeyD: 'kanan', ArrowRight: 'kanan', KeyW: 'atas', ArrowUp: 'atas', KeyS: 'bawah', ArrowDown: 'bawah',
  KeyJ: 'tembak', Space: 'hindar', KeyK: 'hindar', KeyE: 'pulih', KeyL: 'pulih', KeyQ: 'kilat', KeyI: 'kilat',
};
const ditekan = new Set<Aksi>(), baru = new Set<Aksi>();

/** aktif: true saat terbang. Di menu, tombol dibiarkan bekerja seperti biasa. */
export function pasangKendali(kanvas: HTMLElement, aktif: () => boolean) {
  addEventListener('keydown', (e) => {
    const a = TOMBOL[e.code];
    if (!a || !aktif() || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (!e.repeat) baru.add(a);
    ditekan.add(a);
  });
  addEventListener('keyup', (e) => { const a = TOMBOL[e.code]; if (a) ditekan.delete(a); });
  kanvas.addEventListener('pointerdown', (e) => { if (aktif() && e.button === 0) { ditekan.add('tembak'); baru.add('tembak'); } });
  // Klik kanan mengirim Paket Kilat, jadi menu klik kanan browser ditahan selama terbang.
  kanvas.addEventListener('contextmenu', (e) => { if (aktif()) { e.preventDefault(); baru.add('kilat'); } });
  addEventListener('pointerup', () => ditekan.delete('tembak'));
  addEventListener('blur', lepasSemua);
}
export function lepasSemua() { ditekan.clear(); baru.clear(); }

/** Ketukan yang lebih pendek dari satu langkah tetap terbaca lewat `baru`. */
export function bacaMasukan(): Masukan {
  const p = (a: Aksi) => ditekan.has(a) || baru.has(a) ? 1 : 0;
  const m = { x: p('kanan') - p('kiri'), y: p('atas') - p('bawah'), tembak: !!p('tembak'), hindar: baru.has('hindar'), pulih: baru.has('pulih'), kilat: baru.has('kilat') };
  baru.clear();
  return m;
}
