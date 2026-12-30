// Halaman daftar. Tidak memuat Three.js, jadi langsung terbuka.
import { DAFTAR } from './daftar.ts';
import { muat } from './inti/simpanan.ts';

const s = muat();
document.querySelector('#daftar ul')!.replaceChildren(...DAFTAR.map((p) => {
  const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), rasa = document.createElement('span'), status = document.createElement('i');
  const pilihan = p.alur.flatMap((x) => x.jenis === 'pilih' ? x.opsi : []).find((o) => o.id === s.jejak[p.id]);
  a.href = `./${p.id}/`; b.textContent = p.nama; rasa.textContent = p.rasa; status.textContent = pilihan ? `Pilihanmu: ${pilihan.nama}` : s.dibuka.includes(p.id) ? 'Pernah dibuka' : 'Belum dibuka';
  a.append(b, rasa, status); li.append(a); return li;
}));
