# WeRent Frontend

Next.js + TypeScript + Tailwind, dengan Card dari shadcn/ui. UI mengikuti file Figma WeRent Review Page dan memakai layout mobile first.

## Live demo

- Produk: https://we-rent-frontend-pi.vercel.app/products/product-123
- Review: https://we-rent-frontend-pi.vercel.app/products/product-123/reviews

Versi live di Vercel memakai data contoh (`NEXT_PUBLIC_USE_MOCK_API=true`) karena backend belum terhubung. Setelah backend siap, ubah variabel tersebut menjadi `false`, isi `API_BASE_URL`, lalu redeploy.

## Menjalankan aplikasi

```bash
npm install
cp .env.example .env.local
npm run dev
```

- Produk: `http://localhost:3000/products/product-123`
- Review: `http://localhost:3000/products/product-123/reviews`

Review mendukung filter foto, rating, urutan terbaru, baca selengkapnya, dan pembesaran foto dengan Escape/tombol tutup. Tombol suka hanya mengubah state lokal; daftar review memakai contoh dari Figma, belum terhubung ke endpoint review. Checkout belum tersedia sehingga tombol ADD dinonaktifkan.

Ringkasan fit dan jumlah review menggunakan data layer yang sudah ada. Konfigurasi `.env.example` menggunakan backend `http://localhost:3002` dengan `GET /products/:productId/review-summary` dan polling setiap 10 detik. Salin konfigurasi ke `.env.local` lalu restart server frontend. Untuk demo tanpa backend, set `NEXT_PUBLIC_USE_MOCK_API=true` (24 review dengan distribusi fit 15/70/15). Loading, error/retry, dan nilai nol ditangani. Count 0 menampilkan **Be the first to review** dan menyembunyikan preview contoh. Jika backend menyediakan SSE, set `NEXT_PUBLIC_REALTIME_MODE=sse` untuk memperbarui cache agregat melalui event, dengan polling sebagai cadangan tanpa increment lokal. Di mode API, daftar review contoh tidak ditampilkan.

Aset desain dan font Montserrat disimpan lokal di `public/images/werent` dan `public/fonts`.

```bash
npm run build
npm run lint
npm run format:check
npm run test
```

## Integrasi real-time jumlah review

Kontrak REST, endpoint SSE yang perlu disediakan BE, konfigurasi environment, CORS, dan skenario pengujian tersedia di [panduan integrasi](docs/review-count-backend-contract.md).

Overall fitting menampilkan hasil agregat (Runs small, True to size, Runs large, atau Mixed fit). Tanpa jawaban fitting, grafik disembunyikan dan bantuan memilih ukuran ditampilkan. Tombol **Contact customer support** membuka formulir bantuan ukuran yang mengirim email, pertanyaan, ID produk, dan URL produk melalui Formspree (`https://formspree.io/f/xdegnwoz`). Endpoint dapat diganti melalui `NEXT_PUBLIC_FORMSPREE_ENDPOINT`, lalu build ulang. Formulir memiliki status pengiriman, konfirmasi berhasil, dan retry tanpa menghapus input saat gagal. Aturan agregasi, hasil seri, validasi respons, dan skenario pengujian BE dijelaskan dalam panduan integrasi di atas.
