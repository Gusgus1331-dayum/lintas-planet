# Ringkasan prototipe semua planet

Semua planet dari Mars sampai Neptunus sudah bisa dimainkan dalam bentuk kasar. Gambarnya sengaja polos. Yang perlu dicoba cara mainnya, bossnya, lagunya, dan ceritanya.

**Mulai dari sini:** https://gusgus1331-dayum.github.io/lintas-planet/prototipe/

Mainkan berurutan dari Mars. Pilihanmu di tiap planet tersimpan, dan Neptunus membacanya untuk menentukan akhir cerita.

## Semua planet

| Planet | Cara main khasnya | Boss pembuka | Boss utama | Laporan |
|---|---|---|---|---|
| [Mars](https://gusgus1331-dayum.github.io/lintas-planet/prototipe/mars/) | Amarah: tembakan lebih sakit, tapi bisa meledak | Kompor | Fobos dan Deimos | [mars.md](mars.md) |
| [Merkurius](https://gusgus1331-dayum.github.io/lintas-planet/prototipe/merkurius/) | Panas: bertahan di bayangan yang terus pindah | Si Suluh | Induk Laron | [merkurius.md](merkurius.md) |
| [Venus](https://gusgus1331-dayum.github.io/lintas-planet/prototipe/venus/) | Sonar: membuka kabut, tapi musuh ikut mendengar | Tiga Penagih | Gema | [venus.md](venus.md) |
| [Jupiter](https://gusgus1331-dayum.github.io/lintas-planet/prototipe/jupiter/) | Sumur tarik: meluncur di pinggirnya | Jali Gas Pol | Io | [jupiter.md](jupiter.md) |
| [Bumi Padam](https://gusgus1331-dayum.github.io/lintas-planet/prototipe/bumi-padam/) | Lampu: kuat tapi dikerubungi, atau aman tapi meraba | Regu Upacara | Purnama Gerhana | [bumi-padam.md](bumi-padam.md) |
| [Saturnus](https://gusgus1331-dayum.github.io/lintas-planet/prototipe/saturnus/) | Lepas tangan: tanpa tembakan, ikut arus cincin | Kancil | Titan | [saturnus.md](saturnus.md) |
| [Uranus](https://gusgus1331-dayum.github.io/lintas-planet/prototipe/uranus/) | Melepas modul kapal, di dunia yang berputar | Mang Selo | Miranda | [uranus.md](uranus.md) |
| [Neptunus](https://gusgus1331-dayum.github.io/lintas-planet/prototipe/neptunus/) | Yakin dan ragu: berpindah atau bertahan | Triton | Nakhoda Elang | [neptunus.md](neptunus.md) |

## Kesulitan

Persentase menang bot santai dalam sekali coba. Makin kecil makin sulit. Bot jago menang 90% atau lebih di semua boss, dan pemain yang diam selalu kalah.

| Planet | Boss pembuka | Boss utama | Target boss utama |
|---|---|---|---|
| Mars | 43% | 42,5% | 33 sampai 50% |
| Merkurius | 57% | 26% | 25 sampai 33% |
| Venus | 38,5% | 23,5% | 20 sampai 25% |
| Jupiter | 29,5% | 16% | 12 sampai 17% |
| Bumi Padam | 44,5% | 19% | 17 sampai 20% |
| Saturnus | 56% | 24% | 20 sampai 25% |
| Uranus | 47,5% | 12,5% | 11 sampai 14% |
| Neptunus | 30% | 8% | 7 sampai 10% |

Bumi Padam dan Saturnus memang lebih longgar daripada Jupiter. Setelah kehilangan suara Pipit, ceritanya butuh napas sebelum naik lagi. Bot cuma patokan, jadi rasa sulitnya yang sebenarnya tetap kamu yang tahu.

## 10 hal yang paling perlu kamu nilai

1. **Lagunya.** Belum ada yang mendengarkannya. Tes cuma memeriksa nada, pola, dan kerasnya. Mana yang cocok, mana yang mengganggu setelah lama?
2. **Cara main khas tiap planet.** Mana yang terasa seperti pilihan, dan mana yang cuma tombol tambahan? Ini yang menentukan planet mana yang dilanjutkan.
3. **Venus:** menekan sonar bersamaan dengan lonceng terasa sebagai irama, atau sebagai menunggu?
4. **Jupiter:** tembakan terakhir ke Jali adalah pilihan tanpa menu. Waktunya cukup, atau terasa diburu?
5. **Jupiter:** setengah menit tanpa suara Pipit. Pas, atau kepanjangan?
6. **Bumi Padam:** gelapnya nyaman di layarmu? Ketahuan bahwa badan Purnama jangan ditembak?
7. **Saturnus:** Titan jauh lebih gampang kalau kamu diam soal pintu itu (bot santai menang 75,5% lawan 24%). Pantas, atau membuat pilihan jujur terasa rugi?
8. **Uranus:** dunia yang berputar enak dilihat, atau pusing?
9. **Neptunus:** fase terakhir Elang terasa sedih, atau seperti boss yang kehabisan jurus?
10. **Tiga akhir:** catatan di akhir cukup jelas tanpa terasa menyuruh mengulang?

Pertanyaan lain ada di bagian "Perlu dinilai pemilik" di tiap laporan.

## Yang belum

- Belum ada manusia yang memainkannya. Semua angka dari bot.
- Surat Telat belum dibuat, jadi belum ikut dihitung di akhir cerita.
- Grafiknya sengaja belum dipoles. Itu menunggu kamu memilih planet mana yang dilanjutkan.

## Cara kerjanya

Aturan awalnya satu sesi baru per planet. Sejak Venus, planetnya dikerjakan beberapa agen bersamaan atas permintaan pemilik, lalu digabung satu per satu. Tiap planet diukur ulang, dilihat fotonya, dan baru terbit setelah `npm run cek` hijau di Chrome dan Firefox.

Di akhir, bot memainkan delapan planet berurutan dalam satu simpanan, sekali untuk tiap akhir cerita. Semua pilihannya terbawa sampai Neptunus. Keras semua lagu tema juga disamakan dengan lagu Bumi.
