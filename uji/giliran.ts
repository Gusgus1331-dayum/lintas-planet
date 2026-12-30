// Giliran memakai laptop, supaya beberapa sesi yang bekerja bersamaan tidak saling merusak hasil ukur.
// 'foto': satu browser pemotret dalam satu waktu. 'cek': selama `npm run cek` mengukur fps, yang lain menunggu.
import { existsSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const berkas = { foto: join(tmpdir(), 'lintas-planet-foto.kunci'), cek: join(tmpdir(), 'lintas-planet-cek.kunci') } as const, BASI = 90000;
const dipakai = (f: string) => { try { return existsSync(f) && Date.now() - statSync(f).mtimeMs < BASI && readFileSync(f, 'utf8') !== String(process.pid); } catch { return false; } };
export async function tungguGiliran(nama: keyof typeof berkas) { for (let i = 0; dipakai(berkas[nama]); i++) { if (!i) console.log(`menunggu giliran ${nama}`); await new Promise((r) => setTimeout(r, 1000)); } }
/** Mengambil giliran. Panggil hasilnya untuk melepas. Kunci yang ditinggal mati dianggap basi setelah 90 detik. */
export async function ambilGiliran(nama: keyof typeof berkas): Promise<() => void> {
  const f = berkas[nama]; await tungguGiliran(nama); writeFileSync(f, String(process.pid));
  const jaga = setInterval(() => { try { utimesSync(f, new Date(), new Date()); } catch { /* sudah dilepas */ } }, 20000); jaga.unref();
  const lepas = () => { clearInterval(jaga); try { if (readFileSync(f, 'utf8') === String(process.pid)) rmSync(f); } catch { /* sudah hilang */ } };
  process.once('exit', lepas); return lepas;
}
