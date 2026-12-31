# Panduan Menambahkan Frame Kustom (PNG / SVG)

Website ini dirancang agar semua frame kustom Anda bisa ditambahkan dengan mudah tanpa mengubah kode kamera maupun ekspor.

## 1. Ukuran Kanvas yang Direkomendasikan

Buat desain frame dalam format **PNG transparan** (bagian lubang foto harus transparan/bolong) sesuai ukuran layout berikut:

| Layout | ID Layout | Ukuran Kanvas (px) | Jumlah Slot |
| --- | --- | --- | --- |
| Strip 2 Foto | `strip-2` | `900 x 1620` | 2 foto |
| Strip 3 Foto | `strip-3` | `900 x 2160` | 3 foto |
| Strip 4 Foto | `strip-4` | `900 x 2700` | 4 foto |
| Grid 2x2 (4 Foto) | `grid-2x2` | `1200 x 1800` | 4 foto |
| Kolase 5 Foto | `grid-5` | `1200 x 2100` | 5 foto |
| Grid 2x3 (6 Foto) | `grid-6` | `1200 x 2400` | 6 foto |

## 2. Cara Memasukkan Frame ke Website

1. Simpan file PNG transparan Anda ke folder `public/frames/` (misal: `public/frames/anime-sakura.png`).
2. Buka `src/data/frames.ts` lalu tambahkan objek baru ke array `DEFAULT_FRAMES`:

```ts
{
  id: 'anime-sakura',
  name: 'Sakura Panel',
  genre: 'anime', // anime | playful | music-band | fun | retro | vintage | cute | animals | art | movie | minimal
  layout: 'strip-4', // strip-4 | strip-3 | grid-2x2
  description: 'Frame anime edisi khusus.',
  backgroundColor: '#F5EBD0',
  accentColor: '#7F011F',
  textColor: '#7F011F',
  footerLabel: '',
  pattern: 'solid',
  overlayUrl: '/frames/anime-sakura.png',
}
```

## 3. Tes Cepat Tanpa Edit Kode

Anda juga bisa langsung mengetes file PNG frame melalui tombol **Unggah Frame PNG Sendiri** di halaman website. File dimuat lokal di browser dan langsung bisa dicoba bersama kamera atau foto galeri.

## Seri Studio

Cari **Seri Studio** di katalog. Salinan 12 desain tersedia di folder `RAFLASE-SVG`. Setiap ukuran memiliki dua contoh.

1. Buka SVG di Inkscape atau impor ke Figma. Gunakan ukuran kanvas asli.
2. Pertahankan jalur `paper` agar jendela foto tetap transparan. Ubah motif pada grup `illustration` dan judul pada `lettering`. Font mengikuti perangkat, jadi periksa kembali lebar judul sebelum mengekspor.
3. Sisakan bagian paling bawah untuk catatan dan tanggal. Keduanya ditambahkan oleh studio.
4. Ekspor SVG atau PNG transparan, unggah melalui katalog dan pilih layout sesuai akhiran nama file. Cek setiap slot sebelum menyimpan hasil foto.

Untuk mengubah desain bawaan di aplikasi, edit `src/data/editions.ts`.
## Sumber reproduksi lukisan

- [The Starry Night, Vincent van Gogh](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg)
- [Almond Blossom, Vincent van Gogh](https://commons.wikimedia.org/wiki/File:Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg)
- [Water Lilies, Claude Monet](https://commons.wikimedia.org/wiki/File:Monet_-_Seerosen_1906.jpg)
- [The Great Wave, Katsushika Hokusai](https://commons.wikimedia.org/wiki/File:Great_Wave_off_Kanagawa2.jpg)
- [Girl with a Pearl Earring, Johannes Vermeer](https://commons.wikimedia.org/wiki/File:Meisje_met_de_parel.jpg)

## Aset Doctor Doom

- [Doctor Doom di takhta Latveria, Publinews](https://www.publinews.gt/geek/2026/08/16/marvel-revela-mas-de-doctor-doom-en-nuevo-trailer-de-avengers-doomsday/)
- [Doctor Doom dengan kedua tangan terbuka, Good Morning America](https://www.goodmorningamerica.com/culture/story/new-avengers-trailer-drops-d23-featuring-robert-downey-135561482)
- [Doctor Doom dari sudut rendah, WIRED](https://www.wired.com/story/marvel-has-assigned-42-hours-of-homework-before-avengers-doomsday/)
- [Logo Avengers Doomsday, TMDB](https://www.themoviedb.org/movie/1003596-avengers-doomsday/images/logos)

Ketersediaan gambar di situs tersebut tidak menjamin izin distribusi komersial.

## Wave to Earth

- [cherry flavoured love inside your heart](https://www.youtube.com/watch?v=Swe_BLPq2Sc) dan [sampul bad pieces](https://www.youtube.com/watch?v=F-P7KPVxegY)
- [love.](https://www.youtube.com/watch?v=Q49pnA4jsp8) dan [0.1 flaws and all.](https://music.apple.com/cd/song/1770274550)

Bingkai ini menggunakan detail gambar pratinjau dan sampul. Tidak ada audio yang disertakan.
