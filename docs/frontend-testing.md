# Panduan pengujian Frontend WeRent

## 1. Tujuan dan lingkungan

Pengujian memastikan UI produk, count, fitting, polling/SSE, dan form bantuan mengikuti kontrak FE. Vitest memakai Testing Library/jsdom dengan mock/stub; hasilnya tidak membuktikan database BE, deployment, atau pengiriman email produksi.

Pasang dependency sesuai [README](../README.md). Untuk uji manual API, jalankan FE dan BE dengan data testing serta ID produk yang diketahui. Gunakan mode mock hanya untuk skenario yang ditandai mock.

## 2. Pemeriksaan otomatis

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
npm run format:check
```

| Area             | File tes dalam `src/features/reviews/`      | Fokus                                                                             |
| ---------------- | ------------------------------------------- | --------------------------------------------------------------------------------- |
| Produk           | `components/product-page.test.tsx`          | Data API, gambar gagal, retry                                                     |
| Agregasi fitting | `services/fit-summary.test.ts`              | Kategori dominan, seri, pembulatan dan validasi                                   |
| Service summary  | `services/review-summary.service.test.ts`   | Mock/API, request, count nol, payload invalid                                     |
| UI fitting BE    | `components/backend-fitting.test.tsx`       | Adaptasi fitting, grafik kosong/invalid, count tetap ada                          |
| Hook dan SSE     | `hooks/use-review-summary.test.tsx`         | Cache/stream bersama, event salah/duplikat, reconnect, loading/error/nol, cleanup |
| Polling          | `hooks/use-review-summary.polling.test.tsx` | Interval, penggantian agregat, pindah produk, consumer terakhir, pemulihan        |
| Bantuan ukuran   | `components/fit-support.test.tsx`           | Payload, status, cegah kirim berulang, validasi dan kegagalan                     |

Jalankan satu file dengan `npm test -- src/features/reviews/hooks/use-review-summary.polling.test.tsx`. Gunakan `npm run test:watch` saat mengembangkan. Perintah format seluruh repo dapat melaporkan file di luar perubahan dokumentasi; jangan otomatis memformat semuanya tanpa meninjau diff.

## 3. Matriks pengujian manual

Semua baris berikut adalah skenario yang harus dijalankan, bukan laporan lulus. Catat hasil aktual pada template bagian 4.

| ID   | Mode/prasyarat              | Langkah                                                            | Hasil yang diharapkan                                                                                   |
| ---- | --------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| M-01 | Mock                        | Buka `/`, kemudian halaman reviews                                 | Produk contoh muncul, tautan route benar, tidak ada request API produk/summary atau SSE                 |
| M-02 | API; produk tersedia        | Buka `/products/<id>`                                              | Nama/harga/durasi cocok dengan BE; gambar memiliki fallback                                             |
| M-03 | API; count 0                | Buka detail dan reviews                                            | Be the first to review; tidak ada rating/kartu contoh palsu                                             |
| M-04 | API; fitting valid          | Sediakan tiap kategori dominan dan hasil seri                      | Label, jumlah jawaban, dan persentase cocok respons; seri Mixed fit                                     |
| M-05 | API; fitting kosong/invalid | Ubah payload pada lingkungan testing                               | Grafik disembunyikan, bantuan tersedia, count valid tidak hilang                                        |
| M-06 | API; polling                | Catat baseline, ubah review di BE, tunggu interval                 | Count/fitting terbaru muncul tanpa reload; data identik tidak menambah count                            |
| M-07 | API; SSE aktif              | Kirim event sesuai, duplikat, ID produk lain; putus/sambung stream | Refetch hanya untuk event valid; tidak double count; fallback polling/reconnect bekerja                 |
| M-08 | API; dapat simulasi gagal   | Gagalkan request awal dan refetch, kemudian pulihkan               | Error/retry awal; refetch gagal mempertahankan data terakhir; pemulihan memperbarui data                |
| M-09 | API; dua produk             | Pindah produk lalu tinggalkan halaman                              | Data tidak tercampur; stream/timer lama berhenti jika tidak ada consumer                                |
| M-10 | Mock; count positif         | Filter rating/foto, pilih terbaru, perluas teks/foto, tekan Escape | Hasil sesuai contoh, teks/foto dapat dibuka dan ditutup; suka hanya lokal                               |
| M-11 | Form tim testing            | Kirim email/pertanyaan valid, lalu simulasi kegagalan              | Status sending/success/error benar; kegagalan mempertahankan input; cek dashboard/inbox terpisah        |
| M-12 | Mobile                      | Uji viewport 360×800 dan 390×844 serta ponsel nyata bila tersedia  | Konten terbaca, tidak overflow horizontal, kontrol dapat disentuh, footer tidak menutupi konten penting |
| M-13 | Keyboard                    | Tab melalui tautan, filter, tombol dan form                        | Fokus terlihat, label dapat dimengerti, aksi utama dapat digunakan tanpa mouse                          |
| M-14 | Deployment FE/BE            | Buka URL publik dan ulangi produk, summary serta polling           | Proxy/HTTPS/environment benar, tidak bergantung pada localhost penguji                                  |

Prosedur FE+BE yang lebih rinci: [verifikasi polling](review-summary-polling-verification.md) dan [kontrak/SSE](review-count-backend-contract.md). Gunakan review testing yang dapat dilacak dan hapus hanya data uji setelah selesai.

## 4. Template bukti pengujian

```text
Tanggal / penguji:
Commit FE / BE:
Lingkungan / URL FE / BE:
Browser / perangkat / viewport:
Mode mock/API dan polling/SSE:
Product ID / ID review testing:
Skenario:
Prasyarat dan data awal:
Langkah aktual:
Hasil yang diharapkan:
Hasil aktual:
Status: PASS / FAIL / BLOCKED / NOT RUN
Bukti screenshot/rekaman/Network (tanpa token/data pribadi):
Bug / URL tiket tindak lanjut:
Status pembersihan data testing:
```

## 5. Hasil pemeriksaan saat penyusunan dokumentasi

Pemeriksaan pada 14 Desember 2026 terhadap working tree lokal:

| Pemeriksaan                             | Hasil aktual                                          |
| --------------------------------------- | ----------------------------------------------------- |
| `npm test`                              | PASS — 7 file tes, 61 tes lulus                       |
| Lint, typecheck, build aplikasi         | Tidak dijalankan ulang pada perubahan dokumentasi ini |
| Manual FE+BE, mobile, email, deployment | NOT RUN — perlu bukti pengujian bersama tim           |

Tes mencakup file polling yang sudah ada sebagai perubahan lokal sebelum penyusunan dokumentasi; pastikan file tersebut masuk revision submission jika hasil ini dijadikan bukti. Tidak ada klaim lulus end-to-end.
