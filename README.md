# RAFLASE

Studio photobooth online berbasis browser yang memproses kamera, filter warna, pelacakan wajah multi-orang, dan ekspor strip foto sepenuhnya di perangkat pengguna tanpa backend maupun database.

## Fitur Utama

- **100% Lokal di Browser**: Seluruh pemrosesan gambar dan ekspor PNG/JPG dijalankan menggunakan HTML5 Canvas tanpa mengunggah foto ke server.
- **Koleksi Frame per Genre & Layout (2 sampai 6 Slot)**: Mendukung genre *Anime, Playful, Music / Band, Fun, Retro, Vintage, Cute, Animals, Art, Movie,* dan *Minimal* dengan layout 2, 3, 4 (Strip & Grid 2x2), 5, hingga 6 slot foto.
- **Pakai Frame Sendiri**: Unggah file PNG transparan langsung di browser melalui drag & drop untuk pratinjau dan penggunaan instan.
- **Studio Foto Interaktif**:
  - Mode **Kamera Langsung** (timer `0d / 3d / 5d / 10d`, cermin horizontal, balik atas-bawah, ganti kamera depan/belakang, Flash LED perangkat jika tersedia, serta Flash Layar).
  - Mode **Unggah Foto** dari galeri perangkat.
  - **Filter Warna** (`Asli`, `Hitam Putih`, `Warm Film`, `Vintage`, `Cool Tone`, `Kontras`).
  - **Filter Wajah Multi-Orang** (hingga 5 wajah sekaligus secara real-time menggunakan MediaPipe FaceLandmarker).
- **Responsif**: Tata letak beradaptasi untuk desktop, tablet, dan ponsel (dilengkapi floating bottom navigation bar di layar ponsel).

## Teknologi

- React 19 + TypeScript + Vite
- HTML5 Canvas 2D & MediaDevices API
- MediaPipe Tasks Vision (`FaceLandmarker`)

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
```

## Menambahkan Frame Kustom

Lihat panduan ukuran kanvas dan format pendaftaran frame di [FRAME_GUIDE.md](./FRAME_GUIDE.md).
