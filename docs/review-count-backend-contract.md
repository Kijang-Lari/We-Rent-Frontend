# Integrasi BE: Number of Review

FE untuk user story Number of Review membaca agregat database melalui REST dan menerima notifikasi perubahan melalui Server-Sent Events (SSE). Endpoint SSE berikut adalah kontrak integrasi yang diusulkan; BE perlu menyediakannya.

## Konfigurasi FE

Tambahkan ke `.env.local`, lalu restart server frontend:

```env
API_BASE_URL=http://localhost:3002
NEXT_PUBLIC_API_BASE_URL=/api/backend
NEXT_PUBLIC_USE_MOCK_API=false
NEXT_PUBLIC_REALTIME_MODE=polling
NEXT_PUBLIC_POLLING_INTERVAL_MS=10000
NEXT_PUBLIC_API_WITH_CREDENTIALS=false
```

Konfigurasi default memakai proxy Next.js `/api/backend/products/*` menuju `API_BASE_URL`. Browser mengakses origin FE yang sama, sehingga request produk dan review tidak bergantung pada CORS BE. Restart frontend setelah mengubah konfigurasi proxy. Jika mengakses BE langsung, gunakan URL BE yang dapat diakses browser. Pada pengujian lewat ponsel, `localhost` mengarah ke ponsel; gunakan alamat LAN komputer BE. Jangan memakai port FE sebagai API base URL. Environment `NEXT_PUBLIC_*` dibaca ke bundle browser saat build, jadi production perlu dibuild ulang ketika nilainya berubah. Mode `polling` menonaktifkan SSE; mode mock tidak membuka koneksi BE.

## 1. Agregat review

Integrasi jumlah review tidak memerlukan fitting. Respons minimal yang diterima adalah `{"reviewCount": 0}`. `productId` opsional; jika dikirim, nilainya harus sesuai ID yang diminta. `fitSummary` opsional atau null selama API fitting belum siap. FE tetap menampilkan jumlah review, loading/error, dan **Be the first to review** untuk nilai nol tanpa membuat distribusi fitting palsu. Struktur lengkap di bawah berlaku jika backend sudah menyediakan fitting.

`GET /products/:productId/review-summary`

```json
{
  "productId": "product-123",
  "reviewCount": 24,
  "fitSummary": {
    "totalResponses": 20,
    "overallFit": "TRUE_TO_SIZE",
    "distribution": {
      "runsSmall": { "count": 3, "percentage": 15 },
      "trueToSize": { "count": 14, "percentage": 70 },
      "runsLarge": { "count": 3, "percentage": 15 }
    }
  }
}
```

- `reviewCount`: integer >= 0, dihitung oleh BE dari review yang termasuk kebijakan publikasi produk. Bukan panjang daftar yang sudah dipaginasi.
- Jika disertakan, `productId` harus sama dengan ID produk yang diminta. Request gagal atau respons invalid ditampilkan sebagai error, bukan dianggap 0 review.
- `overallFit`: `RUNS_SMALL`, `TRUE_TO_SIZE`, `RUNS_LARGE`, `MIXED`, atau `null`.
- Jika tidak ada review, kirim 200 dengan `reviewCount: 0`. Jika fitting juga disertakan, gunakan `totalResponses: 0`, `overallFit: null`, dan semua count/percentage distribusi 0.
- Gunakan respons terbaru; hindari cache CDN/server yang mengembalikan count lama setelah event diterbitkan. FE melakukan request `cache: no-store`.

## 2. Notifikasi SSE

`GET /products/:productId/review-summary/events`

Headers respons:

```http
Content-Type: text/event-stream
Cache-Control: no-cache
```

Setelah transaksi database berhasil commit (review ditambahkan, dihapus, atau status publikasinya berubah), kirim:

```text
id: event-123
event: review-summary.updated
data: {"productId":"product-123"}

```

Setiap event diakhiri satu baris kosong. Pesan tanpa nama event (`message`) dengan payload JSON yang sama juga didukung. Kirim heartbeat komentar, misalnya `: keepalive` diikuti baris kosong, dan nonaktifkan proxy buffering bila infrastruktur menggunakannya.

FE hanya menerima event dengan `productId` yang sesuai. Event memicu pengambilan ulang agregat REST, bukan `count + 1`. Event duplikat tidak menggandakan jumlah. BE harus menerbitkan event setelah data REST sudah dapat dibaca, agar FE tidak mengambil count sebelum commit.

FE berbagi satu koneksi per produk dan QueryClient. EventSource melakukan reconnect otomatis; ketika stream terbuka kembali, FE mengambil agregat terbaru. Polling tetap berjalan sebagai rekonsiliasi/cadangan ketika stream belum tersedia atau koneksi terputus. Saat pindah produk/unmount, koneksi lama ditutup. Browser yang tidak mendukung EventSource tetap memakai polling. Pembaruan tab yang tidak aktif mengikuti penjadwalan browser; FE mengambil ulang saat tab difokuskan atau jaringan kembali.

## CORS dan autentikasi

Izinkan origin FE pada REST dan SSE. Default endpoint summary diasumsikan publik. Bila BE memakai cookie lintas origin, set `NEXT_PUBLIC_API_WITH_CREDENTIALS=true`, izinkan credentials di BE, dan kirim origin spesifik pada CORS. EventSource native tidak mendukung custom Authorization header; jika BE hanya menerima bearer token, tim perlu menyepakati proxy same-origin atau transport streaming lain. Jangan menyimpan token di `NEXT_PUBLIC_*` atau URL SSE.

## Perilaku UI

- Count terlihat di dekat rating produk dan judul bagian `REVIEWS (n)`.
- Count 0 menampilkan teks persis **Be the first to review**, tanpa rating atau preview review contoh.
- Loading dan error bukan 0. Error awal menyediakan retry pada bagian ringkasan; refetch yang gagal mempertahankan count terakhir yang valid.
- Semua lokasi count berbagi cache yang sama dan diperbarui tanpa refresh manual.
- Di mode BE, review contoh Figma disembunyikan. Detail produk, daftar review, suka, dan checkout tetap merupakan integrasi terpisah di luar user story ini.

## Verifikasi dengan BE

1. Aktifkan mode API dan SSE; pastikan REST mengembalikan 0.
2. Buka halaman produk. Pastikan teks nol muncul dan preview contoh tidak tampil.
3. Tambah review di BE. Setelah commit dan event, pastikan count berubah menjadi 1 tanpa reload.
4. Kirim event yang sama lagi; jumlah harus tetap 1.
5. Hapus review terakhir; setelah event, teks nol muncul kembali.
6. Putuskan stream dan ubah data; polling harus menyelaraskan count. Sambungkan kembali dan periksa sinkronisasi.
7. Kembalikan HTTP error dari summary; FE tidak boleh mengarang count 0.

Perhitungan database dan penerbitan event adalah tanggung jawab BE. Tes FE memakai stub agar kontrak dan perilaku UI dapat diperiksa sebelum BE tersedia; kelulusan end-to-end dengan BE nyata tetap perlu diverifikasi bersama tim.

## Overall Fitting: aturan agregasi dan CTA

Kontrak algoritma yang diusulkan untuk BE (perlu disepakati tim):

- Gunakan review terpublikasi untuk produk yang diminta. `reviewCount` menghitung semua review tersebut; `totalResponses` hanya menghitung review dengan satu jawaban fitting valid.
- Kelompokkan jawaban menjadi `RUNS_SMALL`, `TRUE_TO_SIZE`, dan `RUNS_LARGE`. Jumlah ketiga count harus sama dengan `totalResponses`, dan tidak melebihi `reviewCount`.
- Persentase setiap kategori = count / totalResponses × 100. Pembulatan ke integer atau dua desimal diperbolehkan.
- `overallFit` adalah kategori dengan count terbanyak, bukan rata-rata ukuran. Jika dua atau tiga kategori sama-sama tertinggi, gunakan `MIXED`. Jika totalResponses nol, gunakan null dan seluruh count/persentase nol.
- FE memvalidasi struktur, total, persentase, dan hasil overallFit sebelum memasukkan respons ke cache. Respons invalid menjadi error/retry; data terakhir yang valid dipertahankan saat refetch gagal.
- Perubahan jawaban fitting juga harus memicu `review-summary.updated` setelah commit, meskipun jumlah review tidak berubah.

FE menampilkan label overall fit di atas distribusi. Bila tidak ada jawaban fitting, FE menyembunyikan grafik dan menampilkan bantuan memilih ukuran. Kondisi ini berlaku untuk reviewCount nol maupun positif.

CTA **Contact customer support** membuka formulir inline: email pengguna dan pertanyaan ukuran wajib diisi. ID produk dan URL produk disertakan otomatis. Formulir mengirim POST dengan header `Accept: application/json` ke `https://formspree.io/f/xdegnwoz`, sesuai [pola AJAX Formspree](https://formspree.io/blog/formspree-ajax/). Endpoint publik ini bukan API key. Override dengan `NEXT_PUBLIC_FORMSPREE_ENDPOINT` jika diperlukan lalu build ulang; konfigurasi lama `NEXT_PUBLIC_CUSTOMER_SUPPORT_URL` tidak lagi dipakai.

Tombol kirim dinonaktifkan selama request berlangsung. Respons sukses menampilkan konfirmasi penerimaan; HTTP error, jaringan gagal, atau timeout 20 detik mempertahankan input dan memberi opsi mencoba lagi. Konfirmasi hanya berarti endpoint menerima request, bukan bukti email sudah tiba.

Verifikasi manual dengan akun tim: pastikan form aktif, penerima email terverifikasi, dan pengaturan domain/CAPTCHA sesuai deployment. Kirim satu pertanyaan dari browser, cek dashboard Formspree dan inbox, lalu pastikan tim dapat membalas ke email pengguna. Tes otomatis memakai fetch mock dan tidak mengirim email nyata.

Tambahkan verifikasi BE: kategori dominan masing-masing, hasil seri, review tanpa jawaban fit, nol review, dan perubahan fit melalui SSE tanpa perubahan count. Pastikan CTA membuka formulir dan pesan sampai ke kanal support yang benar. Tes lokal FE tidak membuktikan implementasi agregasi database atau ketersediaan support produksi.

## Integrasi fitting BE (aktif)

FE menerima `fitSummary.distribution` dengan key enum `RUNS_SMALL`, `TRUE_TO_SIZE`, `RUNS_LARGE`; setiap key berisi `{ "count": 1, "percentage": 20 }`. Adapter memetakan key tersebut ke model grafik internal. Jumlah kategori harus sesuai `totalResponses`, tidak melebihi `reviewCount`, dan `overallFit` harus sesuai kategori terbanyak (seri: `MIXED`). Persentase boleh dibulatkan.

Grafik menampilkan label overall, jumlah jawaban, serta tiga batang persentase. Total jawaban nol menampilkan CTA customer support. Placeholder lama dengan tiga angka nol masih diterima hanya jika total jawaban nol. Data fitting invalid tidak menghilangkan jumlah review; grafik disembunyikan dengan pesan unavailable dan CTA support. Rating contoh tidak ditampilkan dalam mode API. Polling yang sudah ada memperbarui grafik dan count bersama.
