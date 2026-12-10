# WeRent Frontend

Scaffold teknis aplikasi WeRent berdasarkan acceptance criteria frontend untuk **Number of Review** dan **Overall Fitting**. Implementasi UI sengaja belum dibuat dan akan mengikuti proses slicing Figma.

## Menjalankan aplikasi

```bash
npm install
cp .env.example .env.local
npm run dev
```

Route awal tersedia di `http://localhost:3000/products/product-123`, tetapi belum merender UI.

Secara default data layer memakai mock API untuk pengembangan. Ubah `NEXT_PUBLIC_USE_MOCK_API=false` untuk menghubungkan endpoint backend `GET /products/:productId/review-summary`.

## Perintah

```bash
npm run dev
npm run build
npm run lint
npm run format:check
npm run test
```

Polling menggunakan nilai agregat terbaru dari backend (bukan increment lokal), sehingga response yang sama tidak menyebabkan double-count.
