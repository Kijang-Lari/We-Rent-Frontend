# WeRent Frontend

Next.js + TypeScript + Tailwind, dengan Card dari shadcn/ui. UI mengikuti file Figma WeRent Review Page dan memakai layout mobile first.

## Menjalankan aplikasi

```bash
npm install
cp .env.example .env.local
npm run dev
```

- Produk: `http://localhost:3000/products/product-123`
- Review: `http://localhost:3000/products/product-123/reviews`

Review mendukung filter foto, rating, urutan terbaru, baca selengkapnya, dan pembesaran foto dengan Escape/tombol tutup. Tombol suka hanya mengubah state lokal; daftar review memakai contoh dari Figma, belum terhubung ke endpoint review. Checkout belum tersedia sehingga tombol ADD dinonaktifkan.

Ringkasan fit dan jumlah review menggunakan data layer yang sudah ada. Default mock menghasilkan 24 review dan distribusi 15/70/15, sehingga angka dapat berbeda dari contoh Figma (7 review, 2/85/13). Ubah `NEXT_PUBLIC_USE_MOCK_API=false` untuk memakai backend `GET /products/:productId/review-summary`. Loading, error/retry, dan nilai nol ditangani. Count 0 menampilkan **Be the first to review** dan menyembunyikan preview contoh. Listener SSE memperbarui cache agregat bersama, dengan polling sebagai cadangan tanpa increment lokal. Di mode API, daftar review contoh tidak ditampilkan.

Aset desain dan font Montserrat disimpan lokal di `public/images/werent` dan `public/fonts`.

```bash
npm run build
npm run lint
npm run format:check
npm run test
```

## Integrasi real-time jumlah review

Kontrak REST, endpoint SSE yang perlu disediakan BE, konfigurasi environment, CORS, dan skenario pengujian tersedia di [panduan integrasi](docs/review-count-backend-contract.md).
