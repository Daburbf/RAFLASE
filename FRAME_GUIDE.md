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
