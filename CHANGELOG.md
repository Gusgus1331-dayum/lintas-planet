# Catatan perubahan

Versi terbaru di atas. Angka tengah naik untuk fitur atau planet baru, angka terakhir untuk perbaikan.

## 2.13.0 (2027-01-02): Upgrade lebih berat, dan tidak ada lagi batu melayang

- Setelah Bumi tamat, satu upgrade butuh 2 stage yang ditamatkan, selain serpih. Setelah Mars tamat jadi 3 stage. Stage boleh ditabung. Upgrade yang sudah dimiliki tidak hilang, tapi hitungannya mulai dari nol.
- Tiap upgrade di atas 12 membuat semua serangan di Mars 5% lebih sakit, jadi 20% tiap empat upgrade. Angkanya tampil di meja las dan di tab Kapal. Kesulitan Bumi tidak berubah.
- Pelontar mortir maju selangkah tiap habis melempar. Dulu dia diam di luar jangkauan Amplop Sobek, jadi tidak pernah bisa jatuh.
- Tiang, antena, tebing, dan lorong badai di Pawai Terakhir dan Puncak Olympus berdiri di kaki batu sampai dasar jurang. Kakinya pelan-pelan hilang ditelan kabut yang bergulung, jadi terasa tinggi dan tidak kelihatan ujungnya. Area kenanya tidak berubah.

## 2.12.0 (2027-01-01): Kroco berwajah, angin, dan potret baru

- Kroco Mars datang beregu, 5 sampai 8 ekor dalam empat bentuk barisan. Mereka menyusul dari belakang, berbaris, lalu menukik satu-satu pas ketukan. Sekali tembak tetap jatuh.
- Drone dan penyergap di Mars datang bertiga dan bergiliran.
- Musuh besar Mars punya titik lemah: cincin emas menciut waktu titiknya terbuka, dan tembakan di saat itu tiga kali lebih sakit. Nyawanya ikut naik mengikuti meriam kapal, tapi lebih pelan daripada meriamnya, jadi upgrade tetap terasa.
- Serpih tiap stage Mars setara dengan sebelumnya. Kesulitan Bumi dan nyawa semua boss tidak berubah.
- Kroco digambar ulang dan punya wajah: pesawat mengantuk yang melotot waktu menukik, drone televisi, turet botak, penyergap bergigi.
- Angin di Bumi dan Mars jadi pita tipis yang melengkung dan mengikal, dengan daun atau sobekan selebaran yang ikut terbawa. Makin kencang makin banyak dan makin cepat. Kuat dorongannya tidak berubah.
- Potret Sena, Pipit, Kala, Elang, Dara, Togar, Mbok Obeng, dan Jali digambar ulang. Tokoh lain dapat garis tinta dan latar yang sama.
- Alat baru: `uji/tembakan.ts` menghitung tembakan per musuh, `uji/ramai.ts` menghitung keramaian dan serpih per stage, `uji/potret.ts` memotret semua potret.

## 2.11.0 (2027-01-01): Mars versi lengkap

- Tanda bahaya lebih ramah di Bumi dan Mars: garis tepi tipis bergigi, tengahnya tembus pandang, dan warnanya jadi oranye sesaat sebelum kena. Batas kenanya tidak berubah. Tampilan lama ada di Pengaturan, pilihan Tegas.
- Delapan lagu tempat Mars dari satu tema, dengan empat alat musik baru, dan bunyi sendiri untuk tiap kejadian khas Mars.
- Amarah dan pasir terlihat di sekeliling kapal, boss berdua punya dua batang nyawa, dan boss berzirah memberi tahu kenapa tembakanmu mental.
- Empat musuh Mars, tiang khas tiap tempat, badai pasir dengan lorong berlindung, dan rintangan jalan yang jatuh di ketukan.
- Dunia Valles Marineris, Bangsal Nol, dan Puncak Olympus, plus pembuka yang turun ke Mars dari luar angkasa.
- Peta level Mars: gunung Olympus dibelah menyamping, 18 ruangan bernomor dengan tiga bintang, dan jalan yang bercabang.
- Boss Kompor, Radio Komando, dan Suster Nol punya badan, lagu, dan jurus sendiri.
- Boss Fobos dan Deimos: yang satu meninju dari dekat, yang satu membidik dari jauh. Waktu salah satu tumbang, yang tersisa memungut alat saudaranya. Area kenanya dibesarkan, lalu nyawa dan kerasnya diturunkan supaya seimbang.
- Dunia gurun, hutan karat, ladang bangkai, barak, dan senja biru.
- Warung Uni Bara, persimpangan cerita, tiket antar planet, dialog Mars, potret tokoh, dan wujud kapal Pipit Baja.
- Dokumen lama dihapus atas permintaan pemilik: `docs/arsip/IDE-lama.md`, `docs/laporan/2026-12-30-bumi.md`, dan `docs/laporan/kerangka.md`. Catatan soal sentakan dipindah ke `docs/SPEC-PROTOTIPE.md`. Cara membatalkan: kembalikan commit "Hapus tiga dokumen lama".
- Alat baru `uji/setel.ts` untuk mencoba angka boss dan `uji/lembar.sh` untuk menggabungkan foto.
- Aturan kerja hemat di `CLAUDE.md`: swarm dilarang, subagen paling banyak 2, tes sekali untuk yang diubah, dan cek penuh sekali di akhir. Bagian kerja paralel di `PROTOKOL.md` dipangkas. Cara membatalkan: kembalikan commit "Aturan kerja hemat".
- Graphify dimatikan atas permintaan pemilik. Kewajiban memperbaruinya dihapus dari `CLAUDE.md` dan `PROTOKOL.md`, dan perintah `npm run peta` dilepas. Folder `graphify-out` dibiarkan. Cara membatalkan: kembalikan commit "Matikan graphify di panduan proyek".

## 2.10.0 (2026-12-31): Prototipe Neptunus dan tiga akhir

- Neptunus bisa dimainkan sampai habis, jadi semua planet sekarang punya prototipe.
- Yakin dan ragu: berpindah tempat membuatmu yakin, bertahan di satu tempat membuatmu ragu. Yang yakin menembak lebih kuat dan bisa membuka lentera Kala.
- Triton memberi contoh rangkaian sekali, lalu memainkannya dari belakang. Boleh dilewati.
- Kursi Dewan: delapan kursi, satu jurus tiap planet. Siapa yang duduk tergantung pilihanmu sebelumnya.
- Nakhoda Elang punya tiga fase: kapten, Suar, lalu orang tua.
- Tiga akhir: Nakhoda, Pulang, dan Mengantar. Yang terbuka tergantung jawabanmu dan jejak di tujuh planet.
- Lagu tema baru yang mengutip lagu semua planet.
- Keras lagu tema semua planet disamakan dengan lagu Bumi. Sebelumnya Venus dan Saturnus sekitar 4 dB lebih pelan.
- Laporan `docs/laporan/ringkasan.md`: tautan semua planet, angka kesulitan, dan 10 hal yang perlu dinilai pemilik.

## 2.9.0 (2026-12-31): Prototipe Uranus

- Prototipe Uranus: dunia yang rebah, dan arah bawah yang berputar.
- Diam memulihkan nyawa, tapi terlalu lama diam membuat kapal beku.
- Lima modul yang harus dilepas satu-satu. Yang dilepas dipakai lawan.
- Mang Selo yang cuma bisa ditembak lewat pintu lipatannya, dan boleh dilewati.
- Miranda menjahit modulmu ke badannya, lalu menawarkan satu kembali.
- Pilihan melepas semua modul atau menyimpan satu mengubah pesan Kala.
- Lagu baru: kotak musik yang makin sederhana tiap modul lepas.

## 2.8.0 (2026-12-31): Prototipe Saturnus

- Planet tanpa tembakan. Tahan J untuk lepas tangan: kapal terbawa arus cincin dan tenaganya pulih, tapi kendalinya berkurang.
- Kancil mengajak balapan dan curang terang-terangan. Bisa dimenangkan dengan ngebut, atau dengan mengalah di tikungan terakhir.
- Ladang Cincin dan Yang Pernah Lewat: ikuti arus dan jejak nisan yang menyala di kabut.
- Titan mengajukan pertanyaan, dan letak kapalmu adalah jawabannya. Kalah darinya berarti diturunkan pelan ke padang, bukan hancur.
- Pilihan mengaku atau diam mengubah lawan terakhirnya, dan tersimpan untuk planet berikutnya.
- Lagu tema baru dengan satu alat musik saja.

## 2.7.0 (2026-12-31): Prototipe Bumi Padam

- Bumi Padam: lampu Pipit jadi pilihan. Menyala, tembakan kuat tapi kawanan datang. Mati, kawanan hilang jejak tapi kamu meraba. Terlalu lama di salah satunya melukai.
- Empat bagian setelah pemanasan: Regu Upacara yang bisa dikerubungi kawanan, Langit Sayap, Jalan Festival dengan belokan yang kamu kenal, lalu Purnama Gerhana.
- Pilihan menyalakan lampu kota atau lewat dalam gelap tersimpan, dan mengubah Jalan Festival serta adegan sesudahnya.
- Kawanan lebih ganas kalau induk laron di Merkurius dibunuh.
- Lagu tema baru: lagu festival setengah kecepatan dengan nada yang hilang.
- Tulisan di batang mekanik khas semua prototipe diberi tepi gelap, supaya terbaca di batang yang terang.

## 2.6.0 (2026-12-31): Prototipe Jupiter

- Sumur tarik: pinggirnya memberi menghindar gratis dan dorongan, tengahnya menguras tenaga. Semua peluru membelok ke sana, dan yang luput pulang ke kamu.
- Enam bagian: pemanasan, Jali yang kabur sambil menembak, Jalan Layang Neon dengan taruhan, Mata Badai, Io dengan palunya, dan terbang pulang.
- Tembakan terakhir ke Jali adalah pilihan: tembak atau tahan. Pilihannya tersimpan dan mengubah bagian sesudahnya.
- Lagu tema baru. Di dalam Mata Badai musiknya berhenti, dan setelah Io satu alat musiknya hilang.
- Kerangka prototipe bisa mengambil pilihan dari dalam pertarungan.

## 2.5.0 (2026-12-31): Prototipe Venus

Planet ketiga setelah Bumi, dalam bentuk kasar. Kota di dalam kabut yang mendengar tiap bunyimu.

- Sonar (Q): membuka kabut dan memperlihatkan bahaya lebih awal, tapi terdengar musuh kalau tidak ditutupi lonceng kota.
- Serangan mengejar tempat bunyi terakhirmu, bukan tempat kapalmu.
- Lima bagian: pembuka, Tiga Penagih yang cuma satu punya bayangan, Antar Surat, Pasar Tenggelam, lalu Gema.
- Gema mengulang gerakan dan tembakanmu empat ketukan kemudian. Dia dikalahkan dengan menjebaknya memakai gerakanmu sendiri.
- Pilihan memberi Gema nama atau memecahkan cerminnya tersimpan untuk planet berikutnya.
- Bumi: panel layar disiapkan saat memuat. Sebelumnya Chrome yang baru dibuka macet hampir 1 detik di awal penerbangan pertama, sekarang sekitar 0,13 detik. Membatalkannya: `git revert` commit "Bumi: panel layar disiapkan saat memuat".

## 2.4.0 (2026-12-31): Prototipe Merkurius

Planet kedua setelah Bumi, dalam bentuk kasar. Siangnya tidak pernah selesai.

- Panas: naik di bawah matahari dan tiap kali menembak, turun di bayangan. Kalau penuh, kapal terbakar pelan sampai masuk bayangan.
- Bayangannya berpindah tiap delapan ketukan. Tujuannya digambar dulu, jadi selalu sempat dikejar.
- Sirip cermin (Q): memantulkan sinar kembali ke pengirimnya, tapi kapal tidak bisa menembak selama terbuka.
- Empat bagian setelah pemanasan: Si Suluh yang menyorot benda paling panas, Garis Fajar yang mengejar dari belakang, Kebun Cermin, lalu Induk Laron yang cuma terlihat bayangannya.
- Induk Laron menyergap tempat berteduh, dan di gelap dia mencari mesin yang panas.
- Pilihan membiarkan Induk Laron lewat atau menghabisinya tersimpan untuk planet berikutnya.
- Lagu tema baru. Teredam di bayangan, dan tinggal nina bobo saat gelap.
- Tulisan di pojok kanan prototipe punya alas gelap, supaya terbaca di langit terang.

Untuk yang mengembangkan: alat ukur kesulitan dan alat foto khusus prototipe, dan aturan kerja paralel di `docs/PROTOKOL.md`. `npm run cek` memeriksa tiap planet di proses sendiri, isinya sama. Dokumen dirapikan: `CLAUDE.md` menunjukkan apa yang wajib dibaca, aturan prototipe pindah ke `docs/SPEC-PROTOTIPE.md`, dan ide lama masuk `docs/arsip/`.

## 2.3.0 (2026-12-31): Prototipe Mars

Planet pertama setelah Bumi, dalam bentuk kasar. Dibuka dari halaman prototipe.

- Amarah: naik kalau kena, meleset, atau diejek. Marah membuat tembakan lebih sakit dan menghindar lebih mahal. Kalau meledak, tenaga habis sesudahnya.
- Empat bagian setelah pemanasan: Kompor yang memantulkan tembakan, Ladang Bangkai, Pawai Terakhir, lalu Fobos dan Deimos.
- Kompor boleh dilewati, dari layar gagal atau menu jeda. Yang mengalahkannya dapat satu pelat tambahan dan dialog baru.
- Pilihan menolong Jali atau mengejar Suar tersimpan, dan mengubah bagian setelahnya.
- Lagu tema baru: pawai yang pincang. Makin marah, makin banyak drumnya.
- Kerangka prototipe sekarang bisa memakai lebih dari satu boss, benda terbang yang bisa ditembak, lajur aman yang bergerak, dan adegan yang tergantung pilihan.

Yang berubah di Bumi:
- Bahan tanda serangan punya setelan tebal untuk langit merah. Di Bumi nilainya nol, jadi tampilannya sama.

## 2.2.0 (2026-12-31): Kerangka prototipe

Tempat untuk mencoba planet setelah Bumi dalam bentuk kasar.

- Halaman baru di `/prototipe/`, berisi daftar planet yang bisa dicoba. Isinya baru satu: Arena Uji.
- Arena Uji: pemanasan yang aman, boss dua fase, satu pilihan yang diingat, dan layar gagal yang menyebut sebabnya.
- Aturan baru untuk semua planet: tiap gerakan punya harga. Menghindar beruntun lebih mahal, menembak memperlambat kapal, dan kehabisan tenaga membuat kapal oleng satu ketukan.
- Kemajuan prototipe disimpan terpisah, jadi simpanan Bumi tidak tersentuh.
- Tes bersama memeriksa setiap planet yang terdaftar, di Chrome dan Firefox.

Yang berubah di Bumi:
- Menu utama punya tautan kecil "Prototipe planet" di pojok kanan bawah. Batalkan dengan menghapus tautannya di `src/tampilan/layar.ts`.
- Kode balon dialog pindah dari `hud.ts` ke `balon.ts` supaya bisa dipakai prototipe. Tampilannya tidak berubah.
- Unduhan halaman utama bertambah 3,7 KB (2 KB setelah dikompres).

## 2.1.1 (2026-12-30): Rencana planet

Game tidak berubah. Isinya bahan untuk prototipe planet setelah Bumi.

- `docs/PLANET.md`: vibe, warna, cara main, boss, pilihan, dan target sulit untuk delapan babak setelah Bumi.
- `docs/PROTOKOL.md`: cara kerja dan batas izin untuk sesi yang jalan tanpa pengawasan.
- `docs/ANTREAN.md`: sembilan tugas, satu sesi satu tugas.
- `PRINCIPLES.md` dan `GOALS.md` disetujui pemilik proyek. Prinsip baru: setiap gerakan punya harga.
- Uji tamat tidak lagi kadang gagal karena bot kehabisan uang sebelum membeli senjata.
- Cerita: Jali jadi lawan di Jupiter, Io tidak lagi dipaksa menang, dan akhir bahagia juga butuh pilihan belas kasih.

## 2.1.0 (2026-12-30): Bumi Berirama

Seluruh Bumi sekarang jalan mengikuti lagu. Simpanan lama tetap terbaca.

**Irama dan musik**
- Semua serangan mendarat pas ketukan. Menghindar pas ketukan cuma makan separuh tenaga.
- 18 lagu: menu, dermaga, tiap tempat, tiap boss, dan adegan cerita punya lagu sendiri. Lagunya makin lengkap selama kamu jarang kena.
- Tembakanmu ikut jadi nada di lagu yang sedang bunyi.

**Boss**
- Panen-07 meninju dan melempar rongsokan, Sipir memberi perintah DIAM dan JALAN, Purnama menarik dan menenggelamkan. Tidak ada jurus yang dipakai dua boss.
- Tiap boss berhenti di tengah pertarungan dengan alasannya sendiri. Itu waktu terbaik untuk menembak.
- Boss bicara selama bertarung.

**Terbang**
- Jalannya berbelok, menanjak, dan menukik. Ada hembusan angin saat ngebut.
- Rintangan dan musuh muncul samar dari jauh, tidak lagi mendadak.
- Tiap stage punya kejadian khas: mercusuar dan ombak, bangkai satelit berputar, pintu yang pindah tiap ketukan, pohon tumbang, kereta tanpa masinis.
- Ngarai Karat dirombak supaya tidak sepi.
- Layar gagal memberi tahu apa yang mengenaimu dan cara menghadapinya.

**Kapal**
- Yang kamu beli kelihatan di Pipit, termasuk jumlah laras yang bertambah sampai empat.
- Empat senjata, dan pilihan satu dari tiga bekal di tiap pos.

**Dialog**
- Obrolan saat terbang pindah ke dekat kapal, lengkap dengan wajah. Tiap tokoh punya suara dan irama bicara sendiri.
- Semua dialog Bumi ditulis ulang supaya terdengar seperti orang ngobrol.

**Keputusan**
- Letak kena dihitung di jalan lurus dan tikungannya hanya gambar, supaya adil dan ringan.
- Suara jadi patokan waktu, bukan gambar, karena telinga lebih peka terhadap meleset.
- Kesulitan naik tiap level dan dijaga tes. Upgrade membantu, tapi kapal polos tetap bisa menamatkan Bumi.
- Resolusi otomatis sekarang bisa naik lagi setelah permainan lancar, tidak turun selamanya.
- Pembukaan pertama di Firefox sekitar 2 detik lebih lama dari 2.0, karena benda dan tanda serangannya lebih banyak. Setelah itu tetap 60 fps.
- Situs memasang aturan isi halaman (CSP): hanya berkas dari situs ini yang boleh jalan.

**Belum ada:** planet lain, main di HP.

## 2.0.0 (2026-12-30): Update Besar Bumi

Babak pertama selesai: Bumi dari dermaga sampai balik Bulan, lalu pulang ke kota. Simpanan lama tetap terbaca.

**Cerita dan tokoh**
- 7 lokasi, 19 stage. Baru: Teluk Dermaga, Kaldera Tua, dan Kota Dermaga. Sebagian di Bumi, sebagian di orbit dan Bulan.
- Tokoh baru dengan wajah dan gumaman sendiri: Togar Tiga Harga, Mbok Obeng, Jali Gas Pol, Dara Anak Genteng, Nakhoda Elang, Sipir Gembok, Panen-07.
- Obrolan radio saat terbang, dan Surat Telat yang bisa dicari lalu diantar.

**Cara main**
- Musuh baru: Nyamuk berbaris, Laron, Maling, Ranjau. Rintangan baru: tiang, palang, pintu, laser, angin.
- Hindaran tepat dan Paket Kilat.
- Dua boss baru, dan dua jurus baru untuk Purnama. Stage tengah sampai akhir lebih menantang.
- 4 modul baru, lapak Togar, dan Kacamata Tukang Pos.

**Tampilan dan suara**
- Sepuluh tempat dengan langit, cahaya, dan warna sendiri. Permukaan PBR, atmosfer, awan bervolume, partikel, bayangan, dan efek kamera.
- Pengaturan: paket Ringan, Sedang, Tinggi, Ultra, atau ubah satu-satu. Ada penjaga 60 fps.
- Menu utama baru, peta tua dengan lilin di tiap tempat, dan toko merah berbingkai ukir.
- Efek suara dan musik, semuanya dibuat kode.

**Keputusan**
- Semua gambar, wajah, dan musik dibuat kode: tidak ada aset orang lain, dan unduhannya tetap kecil.
- Kala kakak kandung Sena, dan twist besar di `docs/CERITA.md` sekarang resmi.
- Nomor versi melompat ke 2.0 atas permintaan pemilik proyek.

**Belum ada:** planet lain, main di HP.

## 0.1.3 (2026-12-30)

- Usulan cerita di `docs/IDE.md` ditulis ulang dari arahan pemilik proyek: perjalanan Sena, dua twist, dan tiga ending. Tugas T9 ditambahkan. Permainan tidak berubah.

## 0.1.2 (2026-12-30)

- Usulan cerita, kroco, rintangan, peta taktis, dan grafik di `docs/IDE.md`, lengkap dengan tugas T2 sampai T8. Belum disetujui, permainan tidak berubah.

## 0.1.1 (2026-12-30)

- Game bisa dimainkan langsung dari tautan di README, tanpa memasang apa pun. Terbit otomatis setiap push ke `main`.
- `npm run cek` ikut mencoba game di Firefox kalau terpasang.
- Petunjuk menjalankan di komputer sendiri sekarang menyebut folder yang benar.

## 0.1.0 (2026-12-30)

Base game pertama: planet Bumi bisa dimainkan dari prolog sampai tamat.

**Ada**
- Prolog melawan Purnama yang memang dirancang untuk kalah, lalu 3 level dengan 3 stage dan boss.
- Tenaga dipakai bersama untuk menembak dan menghindar. Boss punya aba-aba dan jendela lengah.
- Ulang dari stage yang gagal. 75% isi palka hilang tapi bisa diambil sekali, atau korbankan kemajuan stage supaya palka utuh.
- Hangar: 4 jenis upgrade, 3 wujud kapal, 6 modul, dan toko.
- Benda di luar pandangan kamera tidak digambar, dan gambar dibatasi 60 fps.
- `npm run cek` dengan bot yang menamatkan Bumi di browser.

**Keputusan**
- Three.js, bukan Phaser: kameranya 3D, sedangkan Phaser mesin 2D.
- Kapal maju otomatis di lorong, bukan terbang bebas: nyaman dengan keyboard laptop dan kesulitannya bisa diukur bot.
- Minimal 3 level per planet, bukan 5.

**Belum ada:** grafik jadi, suara, planet lain, main di HP.
