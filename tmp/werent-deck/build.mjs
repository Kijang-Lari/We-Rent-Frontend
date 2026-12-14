import fs from 'node:fs/promises';
import path from 'node:path';
import {Presentation,PresentationFile} from '@oai/artifact-tool';
const SKILL='/Users/user/.codex/plugins/cache/openai-primary-runtime/presentations/26.1130.10127/skills/presentations';
const {defineLayoutSlot,fillLayoutSlot,addSlideNumber}=await import(SKILL+'/container_tools/native_layout_slots.mjs');
const {makeSpeakerNotesParagraphs,finalizePresentation}=await import(SKILL+'/container_tools/artifact_tool_utils.mjs');
const root=process.cwd(), work=path.join(root,'tmp/werent-deck');
const p=Presentation.create({slideSize:{width:1280,height:720}});
const C={green:'#2B6646',gold:'#CDAA44',ink:'#173B2A',muted:'#56645B',paper:'#FAF9F5',light:'#E7EEE7'};
const font='Arial';
function txt(s,t,x,y,w,h,size=24,color=C.ink,bold=false,name='Text'){let q=s.shapes.add({name,geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:{fill:'none',width:0}});q.text=t;q.text.style={fontFamily:font,fontSize:size+'pt',color,bold,insets:0};return q;}
function rect(s,x,y,w,h,fill){return s.shapes.add({geometry:'rect',position:{left:x,top:y,width:w,height:h},fill,line:{fill:'none',width:0}});}
const master=p.masters.add('WeRent body');txt(master,'WeRent Frontend',64,674,350,22,10,C.muted);addSlideNumber(master,{position:{left:1160,top:674,width:52,height:22},style:{fontFamily:font,fontSize:'10pt',color:C.muted}});
const layout=p.layouts.add('Title and content');layout.setParentLayoutId(master.id);
const titleSlot=defineLayoutSlot(layout,{name:'Title',type:'title',index:0,position:{left:64,top:48,width:1152,height:62},style:{fontFamily:font,fontSize:'32pt',bold:true,color:C.ink,insets:0}});
const subSlot=defineLayoutSlot(layout,{name:'Subtitle',type:'subtitle',index:1,position:{left:64,top:125,width:1152,height:60},style:{fontFamily:font,fontSize:'18pt',color:C.muted,insets:0}});
function base(title,sub){const s=p.slides.add({layoutId:layout.id});s.background.fill=C.paper;fillLayoutSlot(s,titleSlot,title);fillLayoutSlot(s,subSlot,sub);return s;}
function notes(s,cues,sources){s.speakerNotes.text=makeSpeakerNotesParagraphs({cues,sources});}
function section(s,title,body,x,y,w=520){txt(s,title,x,y,w,40,23,C.ink,true,'Panel heading');rect(s,x,y+53,w,2,C.gold);txt(s,body,x,y+78,w,Math.min(240,640-y-78),20,C.muted);}
function row(s,n,title,body,y){txt(s,n,64,y,65,55,30,C.green,true);txt(s,title,160,y,360,50,22,C.ink,true,'Panel heading');txt(s,body,560,y,640,85,20,C.muted);}
function band(s,t){rect(s,64,572,1152,60,C.light);txt(s,t,86,586,1108,40,18,C.ink);}
// 1
let s=p.slides.add();s.background.fill=C.green;
const b=await fs.readFile(path.join(root,'public/images/werent/product.png'));s.images.add({blob:b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),contentType:'image/png',alt:'Produk contoh WeRent, Black Kaftan with Embellishment',fit:'cover',position:{left:800,top:0,width:480,height:720}});
txt(s,'WeRent\nFrontend',64,170,620,190,56,'#FFFFFF',true,'Title');txt(s,'Detail produk dan pengalaman review\nuntuk aplikasi web mobile',68,390,580,110,24,'#FFFFFF',false,'Subtitle');txt(s,'Presentasi fitur dan demo aplikasi',68,580,580,40,17,'#E2EADC');
notes(s,['Perkenalkan scope aplikasi FE: membantu calon penyewa memeriksa produk dan kecocokan ukuran sebelum menyewa. Jelaskan mode API dan mode demo ketika berpindah di antara keduanya.'],['docs/frontend-guide.md, bagian 1 dan 5','public/images/werent/product.png. Kredit pada UI mock: Amina Moroccan Abaya.']);
//2
s=base('Membantu pengguna menilai produk sewa','Fokus implementasi: detail produk, review summary, dan bantuan ukuran');
row(s,'01','Periksa produk','Lihat nama, gambar, biaya, dan durasi sewa.',228);
row(s,'02','Pelajari pengalaman pengguna','Baca jumlah review dan ringkasan fitting.',338);
row(s,'03','Minta bantuan ukuran','Kirim pertanyaan dengan konteks produk melalui form support.',448);
band(s,'Web mobile menjadi fokus pengalaman pengguna. Checkout belum tersedia.');
notes(s,['Gunakan skenario calon penyewa yang masih ragu tentang ukuran. Tunjukkan bagaimana informasi produk dan fitting membantu mereka mengevaluasi pilihan.'],['docs/frontend-guide.md, bagian 1 dan 5','src/app/werent.css']);
//3
s=base('Detail produk dari backend','Informasi produk mengikuti ID pada route aplikasi');
section(s,'Informasi untuk calon penyewa','Nama dan deskripsi produk\n\nGambar dengan fallback saat gagal\n\nHarga dalam rupiah dan durasi sewa',64,225);
section(s,'Perilaku saat mengambil data','Loading saat request berlangsung\n\nTry again ketika request gagal\n\nMode mock untuk demo tanpa backend',680,225);
band(s,'Route: /products/[productId]');
notes(s,['Demo: buka produk yang diketahui tersedia di BE. Cocokkan nama, harga, dan durasi dengan respons Network. Tombol ADD masih nonaktif.'],['src/features/reviews/components/product-page.tsx','src/features/reviews/services/product.service.ts']);
//4
s=base('Jumlah review konsisten di seluruh halaman','Backend mengirim agregat, lalu komponen berbagi cache berdasarkan produk');
txt(s,'Number of Review',64,226,600,55,30,C.ink,true,'Panel heading');txt(s,'Jumlah yang sama muncul di tautan produk dan bagian reviews.',64,312,530,150,26,C.muted);
section(s,'State yang pengguna lihat','Data tersedia: tampilkan jumlah review\n\nNol: Be the first to review\n\nRequest awal gagal: error dan retry',680,226);
band(s,'Saat refetch gagal, UI mempertahankan count terakhir yang valid.');
notes(s,['Jelaskan bahwa count tidak dihitung dari kartu review yang kebetulan tampil. Demo kondisi nol dengan data testing, bukan dengan membuat error jaringan.'],['src/features/reviews/hooks/use-review-summary.ts','src/features/reviews/components/product-reviews.tsx','docs/review-count-backend-contract.md, Perilaku UI']);
//5
s=base('Overall Fitting membantu memilih ukuran','Ringkasan menampilkan kategori dominan dan distribusi jawaban fitting');
const cats=[['Runs small','Ukuran terasa kecil'],['True to size','Ukuran terasa sesuai'],['Runs large','Ukuran terasa besar']];
for(let i=0;i<3;i++){let x=64+i*400;txt(s,cats[i][0],x,230,350,50,26,C.ink,true,'Panel heading');rect(s,x,295,350,5,i===1?C.green:C.gold);txt(s,cats[i][1],x,327,350,80,21,C.muted);}
section(s,'Hasil seri','Kategori tertinggi yang sama menghasilkan Mixed fit.',64,450,520);
section(s,'Data fitting belum tersedia','Grafik disembunyikan dan pengguna dapat meminta bantuan.',680,450,520);
notes(s,['Grafik aplikasi memakai distribusi dari API. Tidak semua review harus memiliki jawaban fitting. Fitting invalid tetap membiarkan count valid tampil.'],['docs/frontend-guide.md, bagian 6','src/features/reviews/services/fit-summary.ts','src/features/reviews/components/review-ui.tsx']);
//6
s=base('Interaksi review tersedia dalam mode demo','Daftar kartu memakai data contoh lokal, belum terhubung ke daftar review backend');
section(s,'Temukan review yang relevan','Filter rating\n\nFilter foto\n\nUrutan review terbaru',64,225);
section(s,'Baca isi review','Perluas teks review\n\nBuka foto dan tutup dengan Escape\n\nSuka review melalui state lokal',680,225);
band(s,'Mode API menyembunyikan kartu contoh. Suka belum tersimpan ke backend.');
notes(s,['Nyatakan mode mock sebelum mendemokan filter. Label Photos/Videos pada UI saat ini memfilter foto. Count agregat contoh bukan jumlah kartu contoh.'],['src/features/reviews/components/reviews-page.tsx','src/features/reviews/components/review-ui.tsx','src/features/reviews/data/reviews.ts']);
//7
s=base('Summary diperbarui tanpa reload','Polling aktif, dengan SSE opsional untuk memicu pengambilan ulang data');
section(s,'Polling','FE mengambil agregat berkala.\n\nKonfigurasi contoh: setiap 10 detik.\n\nRespons terbaru mengganti data cache.',64,225);
section(s,'Server-Sent Events','BE mengirim event setelah perubahan.\n\nFE mengambil ulang summary REST.\n\nPolling tetap menjadi cadangan.',680,225);
band(s,'Event duplikat tidak menambah count secara lokal.');
notes(s,['Demo bersama BE: catat baseline, tambah review testing, lalu amati perubahan tanpa reload. Latensi polling mencakup interval dan waktu respons. SSE memerlukan endpoint BE dan konfigurasi proxy yang sesuai.'],['src/features/reviews/services/review-summary.events.ts','src/features/reviews/hooks/use-review-summary.ts','.env.example','docs/review-summary-polling-verification.md']);
//8
s=base('Bantuan ukuran membawa konteks produk','Pengguna membuka Contact customer support lalu mengisi form');
row(s,'01','Isi pertanyaan','Email dan pertanyaan ukuran wajib diisi.',230);
row(s,'02','Kirim melalui Formspree','Form menyertakan ID serta URL produk secara otomatis.',340);
row(s,'03','Terima status pengiriman','Tombol menunggu request. Saat gagal, input tetap tersedia untuk retry.',450);
band(s,'Status sukses berarti endpoint menerima request. Delivery email perlu verifikasi tim.');
notes(s,['Buka form dan jelaskan konteks produk otomatis. Jangan mengirim pesan nyata saat demo tanpa memastikan form dan penerima testing. Tes otomatis menggunakan mock fetch.'],['src/features/reviews/components/fit-support.tsx','src/features/reviews/components/fit-support.test.tsx']);
//9
s=base('Arsitektur memisahkan UI dan akses data','Next.js menyediakan route serta proxy produk menuju backend');
const blocks=[['Browser','React + TypeScript'],['Cache dan service','TanStack Query'],['Server FE','Proxy Next.js'],['Backend','Produk dan summary']];
for(let i=0;i<4;i++){let x=64+i*300;rect(s,x,245,250,160,i===3?C.green:C.light);txt(s,blocks[i][0],x+18,266,215,62,22,i===3?'#FFFFFF':C.ink,true,'Panel heading');txt(s,blocks[i][1],x+18,346,215,55,17,i===3?'#FFFFFF':C.muted);if(i<3){s.shapes.add({geometry:'rightArrow',position:{left:x+260,top:307,width:28,height:22},fill:C.gold,line:{fill:'none',width:0}});}}
txt(s,'Tailwind CSS dan komponen UI mengatur tampilan mobile first.',64,469,1100,55,22,C.ink);txt(s,'Service memvalidasi respons sebelum UI menggunakan data.',64,540,1100,55,22,C.muted);
notes(s,['Jelaskan cache bersama per productId. REST summary adalah sumber data count dan fitting, sedangkan SSE hanya memberi sinyal untuk refetch. Formspree merupakan jalur pengiriman support terpisah.'],['src/lib/query-provider.tsx','next.config.ts','package.json','src/features/reviews/services/review-summary.service.ts']);
//10
s=base('61 tes FE lulus pada pemeriksaan lokal','Hasil tercatat pada 14 Desember 2026, mencakup 7 file tes');
txt(s,'61',64,220,420,170,100,C.green,true);txt(s,'tes lulus',72,400,400,65,30,C.ink,true);txt(s,'Vitest + Testing Library',72,485,470,55,20,C.muted);
section(s,'Cakupan pengujian','Produk dan retry\nCount, validasi fitting, dan kondisi nol\nPolling, SSE, serta cleanup\nForm bantuan dan kegagalan request',680,225);
band(s,'Tes memakai mock/stub. Uji FE + BE, mobile, dan email tetap diperlukan.');
notes(s,['Angka mengacu hasil npm test yang tercatat dalam dokumentasi, bukan klaim cakupan persentase kode. Build, lint, serta pengujian produksi tidak termasuk hasil ini.'],['docs/frontend-testing.md, bagian 5','Hasil npm test pada penyusunan dokumentasi: 7 file passed, 61 tests passed']);
//11
s=base('Status implementasi dan pengembangan lanjutan','Presentasi membedakan fungsi API, interaksi contoh, dan pekerjaan berikutnya');
section(s,'Tersedia di frontend','Detail produk dari API\n\nCount dan fitting dengan polling/SSE\n\nForm bantuan ukuran',64,220);
section(s,'Masih perlu dilanjutkan','Daftar review dari backend\n\nPersistensi suka dan submit review\n\nCheckout serta bukti uji deployment',680,220);
band(s,'Filter dan kartu review saat ini hanya untuk demo mock.');
notes(s,['Jelaskan bahwa dukungan FE untuk endpoint tidak otomatis membuktikan deployment BE sudah siap. Kesesuaian penuh dengan PRD dan prioritas pekerjaan lanjutan perlu keputusan tim.'],['docs/frontend-guide.md, bagian 1','docs/project-deliverables.md, bagian 3 dan 7']);
//12
s=base('Alur demo aplikasi','Tunjukkan perjalanan pengguna dan satu pembaruan data tanpa reload');
row(s,'01','Buka produk API','Periksa harga, count, dan fitting pada produk testing.',225);
row(s,'02','Ubah data melalui BE','Amati polling atau SSE memperbarui summary.',330);
row(s,'03','Tunjukkan interaksi pengguna','Demo filter dalam mode mock dan buka form bantuan ukuran.',435);
txt(s,'Repository',64,580,220,35,17,C.ink,true,'Panel heading');txt(s,'github.com/Kijang-Lari/We-Rent-Frontend',260,580,920,38,18,C.green);
notes(s,['Siapkan ID produk dan data testing sebelum presentasi. Uji nol/error dapat menjadi demo tambahan. Bersihkan hanya review testing setelah selesai. URL deployment belum terverifikasi sehingga deck tidak menampilkan URL produksi.'],['docs/project-deliverables.md, bagian 6 dan 7','https://github.com/Kijang-Lari/We-Rent-Frontend']);
await fs.mkdir(work,{recursive:true});
for(let i=0;i<p.slides.items.length;i++){const png=await p.export({slide:p.slides.items[i],format:'png',scale:1});await fs.writeFile(path.join(work,`slide-${i+1}.png`),new Uint8Array(await png.arrayBuffer()));}
const candidatePath=path.join(work,'candidate.pptx');await (await PresentationFile.exportPptx(p)).save(candidatePath);
await finalizePresentation({workspaceDir:root,candidatePath,finalPath:path.join(root,'output/presentations/WeRent-Frontend-Fitur-dan-Demo.pptx'),pythonExecutable:'/Users/user/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python',integrityValidatorPath:SKILL+'/container_tools/inspect_presentation_package_integrity.py',layoutValidatorPath:SKILL+'/container_tools/inspect_presentation_layout_geometry.py',layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry'],fontPolicy:{basis:'design',families:[font]},verifyArtifactToolImport:true,receiptPath:path.join(work,'validation.json')});
console.log('Created 12 slides');
