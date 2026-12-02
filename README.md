# baim-link-net — Landing Page Resmi Agen Linknet SMB (Paket Micro UMKM)

Project website statis responsif (Desktop & Mobile) untuk pemasaran **Linknet SMB – Paket Micro UMKM** oleh Agen Penjualan Resmi PT Link Net Tbk.

## Fitur Utama
- **Desain Resmi PT Link Net Tbk**: Palet kuning emas (`#FBB900`), crimson (`#C80A4B`), warm peach-cream, tipografi `Plus Jakarta Sans`, serta ilustrasi konsultan Muslim tanpa fitur wajah yang menyatu transparan di background Hero.
- **Animasi & Interaksi Modern**: Animasi headline *per-word crossfade*, *scroll reveal* bertahap, penghitung angka statistik otomatis, progress bar scroll, *floating badges* + efek paralaks halus di Hero, dan **Pemilih Rekomendasi Paket Interaktif** (`Warung`, `Toko & Bengkel`, `Online Shop`).
- **Cek Coverage 1–2 Klik Langsung ke WhatsApp**:
  - **Klik 1**: Tekan **1. Ambil Titik GPS Saya** atau tap/geser pin merah langsung di peta interaktif (plus kotak cari kelurahan/area).
  - **Klik 2**: Tekan **2. Kirim Titik Maps ke WhatsApp** untuk langsung membuka chat WA ke Agen Resmi dengan link koordinat Google Maps.

## Struktur Folder
- `index.html` — Struktur halaman lengkap (13 section termasuk Testimoni 8 Warung & Peta Coverage).
- `styles.css` — Styling responsif, animasi, dan aksesibilitas (`prefers-reduced-motion`).
- `script.js` — Animasi teks/scroll, recommender paket, peta Leaflet + pencarian OpenStreetMap Nominatim, GPS, dan generator pesan WhatsApp.
- `assets/hero-consultant-cutout.png` — Ilustrasi hero cutout transparan PNG.

## Cara Mengubah Data
1. **Nomor WhatsApp**: Ubah `WA_NUMBER` di baris pertama `script.js`, serta link `https://wa.me/6287744940323` di `index.html`.
2. **Daftar 8 Warung & Testimoni**: Cari komentar `<!-- 3 Kartu Testimoni Utama -->` dan `<!-- Daftar 8 Warung Terpasang -->` di `index.html`, lalu ganti dengan nama pemilik, nama warung, dan kutipan asli pelanggan Anda.

## Cara Preview & Deploy
- **Preview lokal**: Buka `index.html` langsung di browser atau jalankan `python -m http.server 8080` di folder project. *(Catatan: izin GPS `Geolocation` di beberapa browser mewajibkan `https://` atau `localhost`.)*
- **Deploy gratis**: Upload seluruh isi folder `baim-link-net` ke **Netlify Drop**, **Vercel**, **Cloudflare Pages**, atau **cPanel / shared hosting**.
