# WeRent Frontend

Frontend web mobile untuk melihat detail produk sewa, jumlah review, dan ringkasan kecocokan ukuran (overall fitting). Dibangun dengan Next.js App Router, React, TypeScript, Tailwind CSS, dan TanStack Query.

> Cakupan repository saat ini adalah detail produk dan pengalaman review/fitting. Checkout, pengiriman review, serta daftar review dari backend belum tersedia. Dokumentasi ini tidak menyatakan seluruh PRD WeRent telah selesai.

## Live demo

- Produk: https://we-rent-frontend-pi.vercel.app/products/00000000-0000-4000-a000-000000000003
- Review: https://we-rent-frontend-pi.vercel.app/products/00000000-0000-4000-a000-000000000003/reviews

Versi live di Vercel terhubung ke backend di Render (`https://we-rent-backend.onrender.com`) melalui proxy `/api/backend`, dengan `NEXT_PUBLIC_USE_MOCK_API=false` dan polling 10 detik. Perubahan environment variable di Vercel hanya berlaku setelah redeploy.

## Dokumentasi

| Dokumen                                                                  | Isi                                                                                                            |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| [Panduan aplikasi FE](docs/frontend-guide.md)                            | Setup, teknologi, arsitektur, fitur, panduan pengguna, integrasi, deployment, troubleshooting                  |
| [Perencanaan dan pengumpulan](docs/project-deliverables.md)              | Pemetaan ketentuan tugas, user stories, task cards, pembagian poin, bukti tim, alur demo, checklist submission |
| [Pengujian FE](docs/frontend-testing.md)                                 | Perintah pemeriksaan, cakupan tes, skenario manual, pencatatan hasil                                           |
| [Kontrak review summary dan SSE](docs/review-count-backend-contract.md)  | Payload API, event SSE, fitting, dan koordinasi FE/BE                                                          |
| [Verifikasi polling KAN-19](docs/review-summary-polling-verification.md) | Prosedur uji polling bersama BE dan bukti untuk tiket                                                          |

Markdown adalah sumber utama dokumentasi. PDF dapat diekspor untuk pengumpulan setelah informasi tim dan hasil verifikasi dilengkapi; PDF bukan format wajib dalam ketentuan tugas yang diberikan.

## Mulai cepat

Prasyarat: Git, npm, dan Node.js minimal 20.9 sesuai panduan Next.js yang terpasang. Gunakan versi Node yang kompatibel dengan seluruh dependency dan sama dengan lingkungan tim/CI.

```bash
git clone https://github.com/Kijang-Lari/We-Rent-Frontend.git
cd We-Rent-Frontend
npm ci
cp .env.example .env.local
```

Jika `.env.local` sudah ada, sesuaikan isinya tanpa menimpa konfigurasi pribadi.

**Demo tanpa backend:** ubah `NEXT_PUBLIC_USE_MOCK_API=true` di `.env.local`, lalu:

```bash
npm run dev
```

Buka URL yang ditampilkan terminal (biasanya `http://localhost:3000`). `/` mengarahkan ke `/products/00000000-0000-4000-a000-000000000002`. Mode mock menampilkan data contoh; jumlah agregat 24 bukan jumlah kartu contoh yang tersedia.

**Integrasi backend:** gunakan `NEXT_PUBLIC_USE_MOCK_API=false`, `API_BASE_URL=http://localhost:3002`, `NEXT_PUBLIC_API_BASE_URL=/api/backend`, dan `NEXT_PUBLIC_REALTIME_MODE=polling`. Pastikan ID produk ada di BE atau buka `/products/<id-produk-BE>` secara langsung. Restart FE setelah mengubah environment.

## Perintah pengembangan

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
npm start
```

`npm start` menjalankan hasil build produksi. Jalankan `npm run format:check` untuk memeriksa format; `npm run format` memformat seluruh repository, sehingga periksa diff sebelum commit.

## Status fitur

- Detail produk: API atau mock, termasuk harga, durasi sewa, gambar, loading, dan retry.
- Jumlah review dan fitting: agregat API, polling, dukungan SSE dengan polling cadangan.
- Review contoh: filter rating/foto, urutan terbaru, baca selengkapnya, pembesaran foto, dan suka lokal; hanya mode mock.
- Bantuan ukuran: formulir Formspree dengan status pengiriman dan retry. Keberhasilan penerimaan email harus diverifikasi dengan akun tim.
- Checkout: tombol `ADD` dinonaktifkan.

Aset gambar dan font Montserrat tersimpan di `public/images/werent` dan `public/fonts`. Tautan repository: [We-Rent-Frontend](https://github.com/Kijang-Lari/We-Rent-Frontend). Tautan demo FE tercantum di atas. Ketersediaan deployment, integrasi BE, dan bukti persetujuan tim belum diverifikasi dalam penggabungan dokumentasi ini; lengkapi [checklist submission](docs/project-deliverables.md).
