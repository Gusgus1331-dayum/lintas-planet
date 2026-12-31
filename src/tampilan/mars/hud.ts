// Papan terbang Mars: amarah dan pasir di sekeliling kapal, pelat dan gema. Letak dan warnanya di hud.css.
// Tiap keadaan beda bentuk, supaya kebaca dari sudut mata: Tenang garis polos, Panas berlidah api, Meledak delapan bara yang padam satu tiap ketukan.
import { AMARAH, batasPanas } from '../../aturan/amarah.ts';
import type { Dunia } from '../../aturan/simulasi.ts';
import { tenang } from '../dialog.ts';

type Tulis = (kunci: string, nilai: string, f: (v: string) => void) => void;
const P = (r: number, s: number) => `${(Math.cos(s / 57.3) * r).toFixed(1)} ${(Math.sin(s / 57.3) * r).toFixed(1)}`;
/** Kurung di kiri kapal, dari bawah ke atas. Derajat, searah jarum jam dari kanan. Yang kanan cerminannya. */
const AWAL = 144, LEBAR = 74, REL = 80, sudut = (n: number) => AWAL + LEBAR * n;
const rel = `M${P(REL, AWAL)} A${REL} ${REL} 0 0 1 ${P(REL, sudut(1))}`;
/** Satu lidah api ke-i dari n, berdiri di jari-jari r: runcing, cekung di kedua sisinya, dan condong ke atas. */
const lidah = (i: number, n: number, r: number, t: number) => { const a = sudut(i / n), c = LEBAR / n; return `<path d="M${P(r, a)} Q${P(r + t * 0.22, a + c * 0.3)} ${P(r + t, a + c * 1.1)} Q${P(r + t * 0.2, a + c * 0.8)} ${P(r, a + c)}Z"/>`; };
/** Satu sisi kurung. Dipasang dua kali, jadi terbaca dari mana pun matamu datang. */
const kurung = () => `<path class="alas" d="${rel}"/><path class="alur" d="${rel}" pathLength="1"/>
    <g class="ambang"><path d="M72 0H88"/><path d="M99 -5L89 0L99 5Z"/></g>
    <g class="lidah">${Array.from({ length: LIDAH }, (_, i) => lidah(i, LIDAH, REL + 3, [12, 20, 11, 24, 14, 27, 13, 30, 17, 33][i]!)).join('')}</g>
    <g class="hitung">${Array.from({ length: BARA }, (_, i) => lidah(i, BARA, REL - 5, i % 2 ? 37 : 29)).join('')}</g>`;
const LIDAH = 10, BARA = AMARAH.ledak, BUTIR = 24;
/** Mangkuk di dalam busur irama. Pasirnya naik dari dasar (`DASAR`) sampai bibirnya. */
const DASAR = 58, DALAM = 25;

export const DALAM_IRAMA = `
  <svg class="mangkuk" data-h="mangkuk" viewBox="-100 -100 200 200" hidden>
    <defs><clipPath id="mangkuk"><path d="M${P(DASAR, 145)} A${DASAR} ${DASAR} 0 0 0 ${P(DASAR, 35)}Z"/></clipPath>
      <pattern id="butir-pasir" width="7" height="6" patternUnits="userSpaceOnUse"><path class="tanah" d="M0 0h7v6H0z"/><path class="butir" d="M1.5 1.500h.1M5 4.500h.1"/></pattern></defs>
    <path class="wadah" d="M${P(DASAR, 145)} A${DASAR} ${DASAR} 0 0 0 ${P(DASAR, 35)}Z"/>
    <g clip-path="url(#mangkuk)"><g data-h="pasir"><path fill="url(#butir-pasir)" d="M-60 3 Q-30 -3 -4 -4 T60 3 V40 H-60Z"/><path class="muka" d="M-60 3 Q-30 -3 -4 -4 T60 3"/></g></g>
  </svg>
  <svg class="sumbat" data-h="sumbat" viewBox="-100 -100 200 200" hidden><circle class="lampu" r="4.500"/><g class="silang"><path class="gumpal" d="M${P(62, 58)} A62 62 0 0 0 ${P(62, 38)}"/><path d="M-7 -7L7 7M7 -7L-7 7" transform="translate(${P(62, 48)})"/></g></svg>
  <svg class="amarah" data-h="amarah" viewBox="-100 -100 200 200" hidden>${kurung()}<g transform="scale(-1 1)">${kurung()}</g></svg>
  <div class="rasa" data-h="rasa" hidden><b></b><span></span></div>
  <div class="gema" data-h="gema" hidden><svg viewBox="0 0 30 24"><path d="M4 9a5 5 0 0 1 0 6M10 5a11 11 0 0 1 0 14M16 1a17 17 0 0 1 0 22"/></svg>Gema, 2x</div>
  <div class="obat" data-h="obat" hidden>Lepas tembak <i><u></u></i><i><u></u></i></div>`;
export const DALAM_UKUR = '<div class="pelat" data-h="pelat" hidden></div>';
const PIRING = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5.500"/><path d="M13 1L9 8L14 12L10 17L12 23"/></svg>';

/** Bara yang tersisa. Padamnya di ketukan, walau meledaknya mulai di tengah ketukan. */
export const sisaBara = (ketuk: number, ledak: number) => ledak > 0 ? Math.min(BARA, Math.ceil(ledak), Math.round(ketuk + ledak) - Math.floor(ketuk)) : 0;

export function pasangHudMars(hud: HTMLElement, tulis: Tulis) {
  const ambil = (n: string) => hud.querySelector<HTMLElement>(`[data-h=${n}]`)!, tampak = (e: Element, ya: boolean) => e.toggleAttribute('hidden', !ya);
  const amarah = ambil('amarah'), alur = amarah.querySelectorAll<SVGPathElement>('.alur'), ambang = amarah.querySelectorAll('.ambang'), lidahApi = amarah.querySelectorAll('.lidah path'), bara = amarah.querySelectorAll('.hitung path'), rasa = ambil('rasa');
  const mangkuk = ambil('mangkuk'), pasir = ambil('pasir'), sumbat = ambil('sumbat'), lampu = sumbat.querySelector('.lampu')!, obat = ambil('obat'), titik = [...obat.querySelectorAll<HTMLElement>('u')], gema = ambil('gema'), pelat = ambil('pelat');
  return (d: Dunia) => {
    const a = d.amarah, k = d.kapal;
    // Pelat juga bisa dibawa pulang ke Bumi, jadi tidak ikut syarat Mars.
    tulis('pelat', k.perisai ? `${d.perisai}/${k.perisai}` : '', (v) => { tampak(pelat, !!v); pelat.classList.toggle('habis', !d.perisai); if (v) { pelat.innerHTML = `${PIRING.repeat(k.perisai)}<span>${d.perisai ? 'Pelat siap' : 'Pelat pecah'}</span>`; [...pelat.children].forEach((e, i) => e.classList.toggle('pecah', i >= d.perisai && i < k.perisai)); } });
    tulis('gema', String(d.gema), (v) => tampak(gema, v === 'true'));
    tulis('mars', a ? 'ya' : '', (v) => { hud.classList.toggle('mars', !!v); tampak(amarah, !!v); if (!v) for (const e of [rasa, mangkuk, sumbat, obat]) tampak(e, false); });
    if (!a) return;

    const t = a.tingkat, f = d.ketuk - Math.floor(d.ketuk), panas = batasPanas(k), hitung = sisaBara(d.ketuk, a.ledak);
    tulis('tingkat', t, (v) => {
      amarah.dataset.tingkat = v; rasa.dataset.tingkat = v; tampak(rasa, v !== 'Tenang'); rasa.lastElementChild!.textContent = v === 'Meledak' ? 'Sel terkunci' : '';
    });
    tulis('panas', String(panas), (v) => ambang.forEach((e) => e.setAttribute('transform', `rotate(${sudut(Number(v) / AMARAH.penuh)})`)));
    tulis('amarah', (a.nilai / AMARAH.penuh).toFixed(2), (v) => { for (const e of alur) e.style.strokeDashoffset = String(1 - Number(v)); });
    tulis('lidah', String(t === 'Panas' ? Math.floor(a.nilai / AMARAH.penuh * LIDAH) : 0), (v) => lidahApi.forEach((e, i) => e.classList.toggle('ada', i % LIDAH < Number(v))));
    tulis('bara', String(hitung), (v) => bara.forEach((e, i) => e.classList.toggle('ada', i % BARA < Number(v))));
    tulis('kata', t === 'Meledak' ? String(hitung) : t === 'Panas' ? t : '', (v) => { const b = rasa.firstElementChild!; b.textContent = v; if (!tenang.matches) b.animate([{ scale: 1.35 }, { scale: 1 }], { duration: 160, easing: 'ease-out' }); });
    if (!tenang.matches) amarah.style.transform = t === 'Tenang' ? '' : `scale(${(1 + (t === 'Panas' ? 0.03 : 0.07) * Math.exp(-f * 5)).toFixed(3)})`;

    // Pasir naik selama badai. Waktu macet, permukaannya turun seiring kamu berhenti menembak.
    const isi = a.macet ? 1 - a.bersih / AMARAH.bersih : a.pasir, ke = ((Math.floor(d.ketuk) % 4) + 4) % 4;
    tulis('pasir', (Math.ceil(isi * BUTIR) / BUTIR).toFixed(2), (v) => { tampak(mangkuk, v !== '0.00'); pasir.setAttribute('transform', `translate(0 ${(DASAR + 4 - (DALAM + 4) * Number(v)).toFixed(1)})`); });
    tulis('macet', String(a.macet), (v) => { const ya = v === 'true'; tampak(sumbat, ya); tampak(obat, ya); mangkuk.classList.toggle('macet', ya); });
    if (!a.macet) return;
    tulis('ketukan', String(ke), (v) => { lampu.setAttribute('transform', `translate(${P(62, 130 - Number(v) * 28)})`); sumbat.classList.toggle('kini', v === '3'); });
    titik.forEach((e, i) => tulis(`obat${i}`, Math.max(0, Math.min(1, a.bersih / AMARAH.bersih * 2 - i)).toFixed(1), (v) => { e.style.transform = `scaleX(${v})`; }));
  };
}
