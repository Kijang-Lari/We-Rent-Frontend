# Verifikasi polling review summary — KAN-19

Cakupan tiket: pembaruan count dan fitting melalui polling, tanpa form review dan tanpa reload. SSE bukan prasyarat pengujian tiket ini. Implementasi awal sudah berada di main; PR ini menambahkan bukti tes otomatis dan prosedur verifikasi, bukan mengajukan ulang implementasi awal.

## Konfigurasi

```env
API_BASE_URL=http://localhost:3002
NEXT_PUBLIC_API_BASE_URL=/api/backend
NEXT_PUBLIC_USE_MOCK_API=false
NEXT_PUBLIC_REALTIME_MODE=polling
NEXT_PUBLIC_POLLING_INTERVAL_MS=10000
```

Restart FE setelah konfigurasi berubah. Gunakan port yang ditampilkan terminal. Contoh halaman: `http://localhost:3000/products/00000000-0000-4000-a000-000000000002`.

## Bukti otomatis

Jalankan `npm test` dan `npx tsc --noEmit`.

`src/features/reviews/hooks/use-review-summary.polling.test.tsx` memeriksa:

- Request pada interval yang dikonfigurasi (1000 ms pada tes dengan fake timers).
- Data count dan fitting diganti oleh aggregate terbaru, bukan ditambahkan secara lokal.
- Respons identik berulang tidak menggandakan count.
- Setelah pindah produk, polling lama berhenti dan data produk baru digunakan.
- Polling tetap berjalan jika masih ada consumer untuk produk yang sama; berhenti setelah consumer terakhir unmount.
- Request gagal mempertahankan aggregate terakhir dan polling berikutnya dapat memulihkan status.

Tes ini memakai mock service, bukan bukti perubahan database BE atau keberhasilan deployment. Tes komponen/API yang sudah ada juga memeriksa grafik fitting, loading, error/retry, dan nol review.

## Verifikasi manual FE + BE

Gunakan database testing. Jangan menghapus review asli. Catat ID unik review pengujian.

| Langkah | PIC | Tindakan | Hasil yang diharapkan |
| --- | --- | --- | --- |
| 1 | FE | Buka produk; DevTools Network, filter review-summary. Catat count dan fitting awal. | Request REST sukses; jumlah dan grafik sesuai respons. |
| 2 | FE | Biarkan tab aktif dan tunggu beberapa interval. | Request berkala mengikuti interval; data tidak bertambah jika BE tidak berubah. |
| 3 | BE | Insert satu review RUNS_SMALL untuk produk tersebut melalui script/database testing. Catat ID dan waktu commit. | Summary REST mengembalikan aggregate baru setelah commit. Tidak perlu menerbitkan event SSE. |
| 4 | FE | Tetap pada tab yang sama, tanpa reload atau berpindah fokus. | Polling berikutnya memperbarui count dan fitting; latensi termasuk interval dan waktu respons. |
| 5 | FE | Pindah ke produk lain melalui navigasi aplikasi; amati request setelah transisi selesai. | Data cocok dengan produk baru; tidak ada polling berkala untuk produk lama jika tidak ada consumer lain. |
| 6 | FE + BE | Simulasikan API gagal pada lingkungan testing, lalu pulihkan. | Halaman tidak crash; data valid terakhir tetap ada, error terlihat, polling pulih. |
| 7 | FE | Navigasikan tab keluar dari halaman produk/review atau tutup tab. | Timer consumer dibersihkan; tidak ada request berkala dari halaman yang ditinggalkan. |
| 8 | BE + FE | Hapus hanya review pengujian; buka kembali produk dan cek summary. | Aggregate kembali ke baseline. |

Navigasi dari detail produk ke halaman reviews produk yang sama dapat tetap memiliki consumer summary; polling yang berlanjut pada kondisi ini memang diperlukan. Tab tersembunyi berbeda dari unmount: polling default tidak dipaksakan di background, dan fokus/reconnect dapat memicu refetch tambahan.

## Catatan hasil untuk Jira

Isi dengan hasil aktual, jangan menandai lulus sebelum dijalankan:

- Tanggal, PIC FE/BE, commit FE/BE:
- Lingkungan dan URL FE/BE:
- Product ID dan review ID pengujian:
- Count/fitting sebelum dan sesudah:
- Interval, waktu commit BE, waktu respons polling, waktu perubahan UI:
- Hasil product switching / error recovery / unmount:
- Tautan rekaman Network dan UI tanpa reload:
- Status pembersihan data pengujian:
- URL PR, reviewer, hasil review, dan merge commit:

## Batas status Done

Tes otomatis yang lulus tidak menggantikan uji manual BE dan deployment. Pembuatan PR belum berarti telah direview atau di-merge. Lengkapi bukti pengujian bersama serta persetujuan reviewer dan merge sesuai DoD sebelum menutup tiket. Jangan menganggap PR verifikasi ini sebagai bukti bahwa commit implementasi lama pernah melalui PR.
