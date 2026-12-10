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

Ringkasan fit dan jumlah review menggunakan data layer yang sudah ada. Default mock menghasilkan 24 review dan distribusi 15/70/15, sehingga angka dapat berbeda dari contoh Figma (7 review, 2/85/13). Ubah `NEXT_PUBLIC_USE_MOCK_API=false` untuk memakai backend `GET /products/:productId/review-summary`. Loading, error/retry, dan nilai nol ditangani. Polling menggunakan nilai agregat backend tanpa increment lokal.

Aset desain dan font Montserrat disimpan lokal di `public/images/werent` dan `public/fonts`.

```bash
npm run build
npm run lint
npm run format:check
npm run test
```
