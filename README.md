# Office Rush

Game manajemen waktu bertema kantor pemerintah. Satu berkas sumber: `index.html`.

## Tiga tempat terbit

| Versi | Cara membangun | Cara memperbarui |
|---|---|---|
| Artifact Claude (termasuk Balapan SKP) | tidak perlu | diperbarui lewat Claude |
| Blogspot (office-rush.blogspot.com) | `node scripts/blogger.mjs` | tempel `dist/tema-blogger.xml` di Blogger > Tema > Edit HTML |
| PWA (GitHub Pages) | `node scripts/pwa.mjs` | commit dan push ke `main`; GitHub Actions menerbitkan folder `pwa/` |

Jalankan perintah dari folder ini. Butuh Node.js 18 atau lebih baru.

## PWA

- `pwa/` berisi game, `manifest.webmanifest`, `sw.js` (offline), dan ikon.
- Service worker mengambil halaman dari jaringan dulu, jadi pembaruan sampai saat pemain online; saat offline, pakai salinan terakhir.
- Ikon dibuat dari `scripts/ikon.html` dan cukup dibuat sekali.
- Mode Balapan SKP hanya ada di artifact Claude; di PWA dan Blogspot tombolnya tersembunyi.
- Progres pemain tersimpan di browser/perangkat masing-masing, terpisah antara artifact, Blogspot, dan PWA.

## Menyiapkan GitHub Pages (sekali saja)

1. Buat repository baru di GitHub, misalnya `office-rush`.
2. Di repository: Settings > Pages > Source: **GitHub Actions**.
3. Push folder ini ke branch `main`. Alamatnya: `https://<username>.github.io/office-rush/`.

## Tantangan Harian dan Piagam

- Tantangan Harian terbuka setelah Minggu 1. Hari, kejadian khusus, dan seed acak diturunkan dari tanggal WIB, jadi semua pemain mendapat hari yang sama. Tanpa barang toko, tanpa cerita, tanpa lembur, 3 percobaan sehari.
- Papan peringkat memakai RPC `public.or_harian` di Supabase Bintang Amal (migration `20261227000000_office_rush_harian.sql`). Di artifact Claude hanya ada skor terbaik lokal.
- Piagam (28 buah) tersimpan di `prog.pg` dan bertahan saat e-Resign. Setiap piagam memberi 150 tukin.

## PNS Fight Club

- Setiap Jumat yang lulus target menawarkan duel satu laga (Dimas, Rani, Bayu, Inspektur menurut minggu), sebelum cerita malam dan promosi. Menang memberi tukin dan predikat Sangat Baik; kalah atau dilewati tidak mengubah apa pun. Hadiah sekali per minggu karier.
- Mode bebas PNS Fight Club dan Running PNS bisa dibuka langsung dari layar judul dan menu.
- Game dimuat dari `/pns-fight-club/` (repo terpisah) lewat iframe, atau sematan artifact di Claude. Terbitkan Fight Club lebih dulu sebelum Office Rush bila protokol pesannya berubah.
