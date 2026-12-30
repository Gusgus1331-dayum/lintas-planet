import type { Pembicara } from './tipe.ts';

/** Cara bicara tokoh. Kalimat yang sama selalu berbunyi sama, karena nadanya dipilih dari hurufnya. */
export interface SuaraTokoh {
  /** `mulut` orang, sisanya mesin. */ bunyi: 'mulut' | 'bip' | 'gerigi' | 'cap';
  /** Nada tengah (MIDI), dan selebar apa naik turunnya dalam setengah nada. */ dasar: number; rentang: number;
  /** Ukuran rongga mulut: 1 orang dewasa, makin besar makin anak-anak. */ rongga?: number;
  /** Detik tiap bunyi. */ lama: number; /** Berbunyi tiap sekian huruf. */ tiap: number; kuat: number; /** Bagian yang bergema. */ gema?: number;
  /** Naik turun tetap dari nada dasar lagu, menggantikan nada dari huruf. */ alun?: readonly number[]; /** Tekanan tiap bunyi, berulang. */ tekan?: readonly number[];
}
/** Nama panggung, warna, dan suara tiap tokoh. `tempo` milidetik per huruf. */
export const TOKOH: Record<Exclude<Pembicara, ''>, { panggilan: string; warna: string; tempo: number; suara: SuaraTokoh }> = {
  Sena: { panggilan: 'Sena Dua Roti', warna: '#ffb25e', tempo: 32, suara: { bunyi: 'mulut', rongga: 1.12, dasar: 57, rentang: 5, lama: 0.07, tiap: 2, kuat: 0.5 } },
  Pipit: { panggilan: 'Pipit Kapal Pos', warna: '#ffd970', tempo: 30, suara: { bunyi: 'bip', dasar: 74, rentang: 7, lama: 0.035, tiap: 2, kuat: 0.62 } },
  Kala: { panggilan: 'Kala Sang Navigator', warna: '#cdbcff', tempo: 50, suara: { bunyi: 'mulut', rongga: 1.18, dasar: 50, rentang: 0, lama: 0.17, tiap: 3, kuat: 0.46, gema: 0.6, alun: [7, 9, 16, 14, 11, 12, 7] } },
  Elang: { panggilan: 'Nakhoda Elang', warna: '#9fc3e8', tempo: 44, suara: { bunyi: 'mulut', rongga: 0.88, dasar: 45, rentang: 2, lama: 0.1, tiap: 3, kuat: 0.55 } },
  Dara: { panggilan: 'Dara Anak Genteng', warna: '#ff9ab0', tempo: 22, suara: { bunyi: 'mulut', rongga: 1.5, dasar: 70, rentang: 9, lama: 0.045, tiap: 2, kuat: 0.56 } },
  Togar: { panggilan: 'Togar Tiga Harga', warna: '#ff8a5c', tempo: 36, suara: { bunyi: 'mulut', rongga: 0.94, dasar: 41, rentang: 0, lama: 0.085, tiap: 2, kuat: 0.8, alun: [0, 0, 7, 0, 5, 0, 3, 0], tekan: [1, 0.4, 0.8, 0.4] } },
  'Mbok Obeng': { panggilan: 'Mbok Obeng', warna: '#c6df8a', tempo: 40, suara: { bunyi: 'mulut', rongga: 1.26, dasar: 58, rentang: 0, lama: 0.11, tiap: 2, kuat: 0.46, alun: [0, 4, 7, 12, 11, 7, 4, 2] } },
  Jali: { panggilan: 'Jali Gas Pol', warna: '#7fd8e8', tempo: 16, suara: { bunyi: 'mulut', rongga: 1.04, dasar: 52, rentang: 8, lama: 0.032, tiap: 2, kuat: 0.7 } },
  Purnama: { panggilan: 'Purnama, Penjaga Bumi', warna: '#f3ead0', tempo: 62, suara: { bunyi: 'mulut', rongga: 0.72, dasar: 36, rentang: 4, lama: 0.34, tiap: 4, kuat: 0.5, gema: 0.8 } },
  Sipir: { panggilan: 'Sipir Gembok', warna: '#a9bcc6', tempo: 42, suara: { bunyi: 'cap', dasar: 50, rentang: 0, lama: 0.06, tiap: 3, kuat: 0.6 } },
  Panen: { panggilan: 'Panen-07', warna: '#9be37f', tempo: 46, suara: { bunyi: 'gerigi', dasar: 38, rentang: 3, lama: 0.09, tiap: 2, kuat: 0.5 } },
};

/** Celetukan tokoh di dermaga. Diganti tiap kunjungan. */
export const CELETUKAN = {
  Togar: [
    'Tiga harga, kawan. Harga teman, harga orang asing, dan harga orang bohong.',
    'Barang ini tidak curian. Kutemukan sebelum hilang.',
    'Kau tanya aku kapan tidur? Kau tanya dulu kapan aku bangun.',
    'Semua barangku bergaransi. Sampai kau belok di tikungan itu.',
    'Aku ada di setiap pos? Bah, mungkin mukaku saja yang pasaran.',
  ],
  'Mbok Obeng': [
    'Kapal itu kayak wajan. Makin gosong makin enak.',
    'Yang bunyi itu biarkan. Yang tidak bunyi, itu baru gawat.',
    'Mesinnya kadang anget sendiri kalau malam. Mbok diemin saja.',
    'Baut sisa satu. Tenang, biasanya memang sisa.',
  ],
} as const;
