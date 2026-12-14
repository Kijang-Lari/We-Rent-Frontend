# Perencanaan, deliverables, dan pengumpulan WeRent FE

Dokumen pendamping [panduan aplikasi](frontend-guide.md), berdasarkan ketentuan tugas yang diberikan. Teks **PERLU DIISI** berarti informasi/bukti belum tersedia atau belum terverifikasi; bukan pekerjaan yang sudah selesai. Task card di bawah adalah draf untuk dipindahkan ke board tim, bukan bukti tiket telah dibuat.

## 1. Pemetaan ketentuan tugas

| Ketentuan                          | Dokumentasi/bukti yang diperlukan                           | Status saat penyusunan                                  |
| ---------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------- |
| Review PRD                         | Catatan ruang lingkup dan referensi acceptance criteria PRD | Link tersedia; isi belum dapat diverifikasi             |
| Meeting dan pembagian tugas        | Notulen, peserta, keputusan, PIC                            | PERLU DIISI oleh tim                                    |
| Diskusi user stories               | Daftar stories dan keputusan scope                          | Draf berdasarkan kode tersedia di bagian 3              |
| Pilihan teknologi dan approval SDC | Stack, alasan, tanggal dan bukti persetujuan                | Stack tercatat; approval PERLU DIISI                    |
| Task cards Jira/Trello             | Assignee, judul, deskripsi, prasyarat, AC/DoD, poin         | Template dan draf tersedia; URL tiket/PIC PERLU DIISI   |
| Bobot dan pemerataan tugas         | Rekap total poin per anggota                                | Metode tersedia; pembagian aktual PERLU DIISI           |
| Repository dan development setup   | Source code dan petunjuk menjalankan                        | Repository FE dan README tersedia                       |
| Implementasi web mobile            | Fitur dan pengujian viewport mobile                         | Kode mobile first tersedia; bukti manual perlu dicatat  |
| Micro-commits konvensional         | Riwayat commit/PR aktual                                    | Panduan tersedia; kepatuhan riwayat belum diaudit       |
| Dokumentasi komprehensif           | README, panduan FE, pengujian, integrasi                    | Tersedia di repository; data tim masih perlu dilengkapi |
| Presentasi demo                    | Deck dan demo fitur/user stories                            | Alur demo disiapkan; deck final perlu diperiksa tim     |
| Final submission                   | Link source code, deployment FE dan BE                      | URL repository FE tersedia; link lain PERLU DIISI       |

## 2. Catatan PRD, meeting, dan persetujuan

Sumber: [PRD WeRent](https://drive.google.com/open?id=1eTDLQRAlhTpghCNxc11-xRf3nkG9HS6m&usp=drive_copy). Dokumen FE disusun dari repository karena isi PRD belum dapat dibaca melalui akses yang tersedia. Sebelum submission, tim perlu menambahkan nomor/teks requirement PRD yang relevan dan mengecek apakah scope FE ini memenuhi pembagian proyek yang disepakati.

Template notulen:

- Tanggal dan kanal meeting: **PERLU DIISI**.
- Peserta dan peran FE/BE: **PERLU DIISI**.
- Requirement PRD yang dibahas: **PERLU DIISI**.
- Scope yang disetujui, ditunda, dan alasannya: **PERLU DIISI**.
- Pembagian PIC dan target selesai: **PERLU DIISI**.
- Keputusan kontrak produk, summary, polling/SSE: **PERLU DIISI**.
- Tautan notulen/bukti meeting: **PERLU DIISI**.

Persetujuan teknologi: Next.js, React, TypeScript, Tailwind CSS, TanStack Query, dan Vitest sebagaimana [panduan teknologi](frontend-guide.md). Nama SDC, tanggal, keputusan, dan tautan bukti: **PERLU DIISI**. Penggunaan teknologi dalam kode tidak menggantikan persetujuan SDC.

## 3. User stories dan acceptance criteria

ID US di sini merupakan ID dokumentasi, bukan ID resmi PRD/Jira. Status “tersedia” merujuk kode FE; kelulusan bersama BE harus dibuktikan terpisah.

| ID    | User story                                                                                        | Acceptance criteria                                                                                                                   | Status/cakupan                                |
| ----- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| US-01 | Sebagai calon penyewa, saya ingin melihat detail dan biaya produk agar dapat menilai pilihan sewa | Nama, gambar/fallback, harga dan durasi dari produk yang diminta; loading dan retry tersedia                                          | API dan mock tersedia                         |
| US-02 | Sebagai calon penyewa, saya ingin melihat jumlah review agar mengetahui banyaknya ulasan          | Semua lokasi memakai count agregat sama; nol menampilkan Be the first to review; error tidak menjadi nol                              | API dan tes FE tersedia                       |
| US-03 | Sebagai calon penyewa, saya ingin melihat fitting agar memilih ukuran dengan lebih tepat          | Label dan distribusi sesuai agregat; seri menjadi Mixed fit; kosong/invalid tidak menampilkan grafik palsu                            | API dan tes FE tersedia                       |
| US-04 | Sebagai pengguna, saya ingin summary diperbarui tanpa reload                                      | Polling mengganti agregat; event SSE produk sesuai memicu REST ulang; event duplikat tidak menambah count; cleanup saat pindah produk | Polling/SSE FE tersedia; bukti BE diperlukan  |
| US-05 | Sebagai pengguna, saya ingin menyaring dan membaca review                                         | Filter rating/foto, urutan terbaru, perluasan teks/foto bekerja pada contoh                                                           | Demo mock saja; daftar API belum tersedia     |
| US-06 | Sebagai calon penyewa, saya ingin meminta bantuan ukuran                                          | Email dan pertanyaan wajib; konteks produk ikut terkirim; status sending/success/error; input tersimpan saat gagal                    | Formspree tersedia; delivery perlu verifikasi |

Di luar implementasi saat ini: checkout, autentikasi pengguna aplikasi, pembuatan review, persistensi suka, dan daftar review BE. Jangan menampilkan fungsi tersebut sebagai fitur selesai dalam presentasi.

## 4. Task cards dan story point

Gunakan bobot tugas sesuai arahan: bug fix 1, fitur sederhana 2, fitur kompleks 3. Pecah pekerjaan yang terlalu besar menjadi kartu yang dapat ditinjau. Estimasi berikut adalah usulan, bukan rekaman beban kerja historis.

Setiap kartu aktual wajib memuat:

```text
ID / URL Jira atau Trello:
Judul:
Assigned member: [nama anggota, bukan hanya peran]
Deskripsi dan user story terkait:
Prasyarat: [ID task / kontrak / tidak ada]
Acceptance criteria:
Definition of Done:
Story point: [1 / 2 / 3]
Bukti: [PR, test, screenshot/rekaman, deployment]
Status dan target selesai:
```

| ID draf | Judul dan deskripsi                                             | Assigned member | Prasyarat                                 | Acceptance criteria khusus                                                                | Poin |
| ------- | --------------------------------------------------------------- | --------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------- | ---- |
| FE-01   | Siapkan environment: instalasi, konfigurasi contoh, route dasar | PERLU DIISI     | Tidak ada                                 | Anggota lain dapat menjalankan aplikasi dari README tanpa rahasia repo                    | 2    |
| FE-02   | Integrasikan detail produk sesuai US-01                         | PERLU DIISI     | FE-01; kontrak GET product                | Data produk sesuai ID; loading/error/retry dan fallback gambar bekerja                    | 2    |
| FE-03   | Integrasikan count dan fitting sesuai US-02/03                  | PERLU DIISI     | FE-01; kontrak summary BE                 | Count valid tampil konsisten; nol/error/fit kosong/invalid ditangani                      | 3    |
| FE-04   | Verifikasi polling sesuai US-04                                 | PERLU DIISI     | FE-03; data BE testing                    | Pembaruan tanpa reload; pindah produk, cleanup dan recovery lolos; bukti Network tersedia | 3    |
| FE-05   | Integrasikan SSE opsional sesuai US-04                          | PERLU DIISI     | FE-03; endpoint SSE BE                    | Event sesuai memicu fetch; duplikat aman; reconnect dan fallback polling diverifikasi     | 3    |
| FE-06   | Sediakan interaksi daftar mock sesuai US-05                     | PERLU DIISI     | FE-01; aset/data contoh                   | Filter dan pembesaran berfungsi; mode API tidak menampilkan review palsu                  | 2    |
| FE-07   | Integrasikan bantuan ukuran sesuai US-06                        | PERLU DIISI     | FE-03; form tim aktif                     | Validasi/status/retry bekerja; penerimaan dan balasan support diverifikasi tim            | 3    |
| FE-08   | Lengkapi dokumentasi dan demo                                   | PERLU DIISI     | Hasil FE-02 sampai FE-07; keputusan scope | Instruksi dapat diikuti; status fitur jujur; link dan bukti final tersedia                | 2    |

Total usulan: 20 poin. FE-05 bersifat opsional tergantung scope yang disetujui. Panduan polling yang sudah ada menyebut KAN-19; cocokkan dengan board asli sebelum membuat tiket agar tidak menduplikasi pekerjaan.

DoD bersama untuk setiap kartu: AC terpenuhi, pemeriksaan relevan lulus, reviewer menyetujui PR, dokumentasi diperbarui, dan bukti integrasi/deployment dilampirkan jika disyaratkan kartu. Tiket tidak ditutup hanya karena kode atau draf PR tersedia.

Rekap pembagian aktual:

| Anggota     | Task aktual | Total poin  | Kapasitas/kendala | Kesepakatan penyeimbangan |
| ----------- | ----------- | ----------- | ----------------- | ------------------------- |
| PERLU DIISI | PERLU DIISI | PERLU DIISI | PERLU DIISI       | PERLU DIISI               |

Jumlahkan poin tiap anggota, bandingkan dengan kapasitasnya, lalu pindahkan atau pecah tugas bila beban timpang. Catat keputusan meeting; jumlah tiket yang sama belum tentu berarti beban sama.

## 5. Alur kontribusi

1. Ambil task yang sudah memiliki PIC, prasyarat, AC dan poin.
2. Buat branch dengan nama jelas, misalnya `docs/frontend-guide` atau `feat/review-summary`.
3. Kerjakan satu perubahan logis per commit; hindari mencampur format massal dengan perubahan fitur.
4. Jalankan pemeriksaan yang relevan dan cantumkan hasil pada PR.
5. Minta review, tindak lanjuti, lalu merge sesuai aturan tim. Tambahkan tautan PR/commit ke tiket.

Contoh pesan mengikuti [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/):

```text
feat(reviews): display backend review count
fix(reviews): preserve count after failed refresh
test(reviews): verify polling recovery
docs(frontend): document setup and submission
```

Contoh ini adalah panduan kontribusi, bukan klaim bahwa semua commit lama mengikuti konvensi.

## 6. Rencana presentasi dan demo

Alokasi usulan 7–10 menit:

| Bagian                        | Materi / tindakan                                                        | Bukti yang ditampilkan                      |
| ----------------------------- | ------------------------------------------------------------------------ | ------------------------------------------- |
| Konteks (1 menit)             | Masalah pengguna, scope web mobile dan user stories                      | Ringkasan scope yang telah disetujui        |
| Arsitektur (1 menit)          | FE → proxy → BE; cache summary; polling/SSE                              | Diagram/alur data sederhana dari panduan    |
| Demo API (3 menit)            | Detail produk, count, fitting; ubah data BE testing dan tunggu pembaruan | UI dan Network; tanpa reload                |
| Kondisi khusus (1 menit)      | Nol review, fitting kosong, error/retry                                  | Respons testing yang disiapkan              |
| Demo mock/support (1–2 menit) | Nyatakan mode mock saat demo filter; tunjukkan form support              | Jelaskan batas persistensi dan status email |
| Penutup (1–2 menit)           | Hasil tes, keterbatasan, kontribusi, URL FE/BE                           | Bukti tes dan checklist final               |

Sebelum demo, siapkan produk/data testing, FE/BE aktif, dan tentukan mode yang digunakan. Jangan mengganti mock/API diam-diam ketika integrasi gagal. Siapkan rekaman berlabel lingkungan/tanggal sebagai cadangan.

Ada file presentasi lokal `docs/presentations/WeRent-Frontend-Anton.pptx`; isinya belum ditinjau dalam pekerjaan dokumentasi ini. Periksa kesesuaian fitur, anggota, bukti, serta URL sebelum dipakai sebagai deck final.

## 7. Checklist final submission

| Item                                  | Nilai / bukti                                   | Status                                          |
| ------------------------------------- | ----------------------------------------------- | ----------------------------------------------- |
| Repository FE                         | https://github.com/Kijang-Lari/We-Rent-Frontend | URL dari git remote; akses reviewer perlu dicek |
| Repository BE                         | PERLU DIISI                                     | Belum terverifikasi                             |
| Deployment FE                         | PERLU DIISI                                     | Wajib sesuai tugas                              |
| Deployment BE                         | PERLU DIISI                                     | Wajib sesuai tugas                              |
| Commit/tag FE dan BE yang dikumpulkan | PERLU DIISI                                     | Untuk reproduksi                                |
| Board Jira/Trello dan task lengkap    | PERLU DIISI                                     | PIC, AC/DoD, prasyarat, poin wajib ada          |
| Notulen dan pembagian tugas           | PERLU DIISI                                     | Sertakan bukti aktual                           |
| Persetujuan teknologi SDC             | PERLU DIISI                                     | Nama, tanggal, dan bukti                        |
| Pemetaan requirement PRD              | PERLU DIISI                                     | Validasi scope terhadap PRD asli                |
| Hasil pengujian FE                    | [Panduan dan hasil](frontend-testing.md)        | Tes lokal tidak menggantikan E2E                |
| Uji FE + BE dan viewport mobile       | PERLU DIISI                                     | Rekaman/screenshot dan hasil aktual             |
| Deck final / rekaman demo             | PERLU DIISI                                     | Pastikan sesuai aplikasi yang dikumpulkan       |
| Dokumentasi di revision submission    | README dan docs                                 | Commit/permalink final PERLU DIISI              |

Dokumentasi dapat dikumpulkan sebagai Markdown di repository. Jika reviewer meminta satu dokumen, ekspor panduan dan lampiran relevan ke PDF setelah placeholder penting dilengkapi. Pastikan tautan tetap dapat diklik dan tabel tidak terpotong.
