import type { Pembicara } from './tipe.ts';

/** Nama panggung tiap tokoh dan nada bicaranya (Hz) untuk suara dialog. */
export const TOKOH: Record<Exclude<Pembicara, ''>, { panggilan: string; nada: number; warna: string }> = {
  Sena: { panggilan: 'Sena Dua Roti', nada: 210, warna: '#ffb25e' },
  Pipit: { panggilan: 'Pipit Kapal Pos', nada: 420, warna: '#ffd970' },
  Kala: { panggilan: 'Kala Sang Navigator', nada: 185, warna: '#cdbcff' },
  Elang: { panggilan: 'Nakhoda Elang', nada: 105, warna: '#9fc3e8' },
  Dara: { panggilan: 'Dara Anak Genteng', nada: 340, warna: '#ff9ab0' },
  Togar: { panggilan: 'Togar Tiga Harga', nada: 120, warna: '#ff8a5c' },
  'Mbok Obeng': { panggilan: 'Mbok Obeng', nada: 250, warna: '#c6df8a' },
  Jali: { panggilan: 'Jali Gas Pol', nada: 165, warna: '#7fd8e8' },
  Purnama: { panggilan: 'Purnama, Penjaga Bumi', nada: 80, warna: '#f3ead0' },
  Sipir: { panggilan: 'Sipir Gembok', nada: 95, warna: '#a9bcc6' },
  Panen: { panggilan: 'Panen-07', nada: 70, warna: '#9be37f' },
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
