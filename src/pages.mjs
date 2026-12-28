import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import '../dist/catalog.js'
const layout=readFileSync('src/layout.html','utf8')
const select=re=>layout.match(re)[0]
const block=id=>select(new RegExp('<section [^>]*id="'+id+'"[^>]*>[\\s\\S]*?</section>'))
const head=select(/^[\s\S]*?<main>/)
const foot=select(/<section class="bottom">[\s\S]*?<\/dialog>/)
const steps=select(/<section class="wrap pad"><div class="center"><div class="kicker">Cara pesan[\s\S]*?<\/section>/)
const hero=layout.slice(head.length,layout.indexOf(block('layanan')))
const intro=(label,title,copy)=>`<section class="splash"><div class="wrap"><div class="kicker">${label}</div><h1>${title}</h1><p>${copy}</p></div></section>`
const link=(id,label)=>`<a class="more" href="#${id}">${label} <span aria-hidden="true">→</span></a>`
function save(path,title,description,main){
 const root='../'.repeat(path.split('/').filter(Boolean).length)||'./'
 const active=path.split('/')[0]||'beranda'
 let html=head+main+foot+(path?' </body></html>':layout.slice(layout.lastIndexOf('<script>')))
 if(path)html=html.replace(/<title>.*?<\/title>/,'<title>'+title+' | Bilas Laundry</title>')
  .replace(/name="description" content="[^"]*"/,'name="description" content="'+description+'"')
  .replace('id="beranda"','class="inside"')
 html=html.replace(/<nav .*?<\/nav>/,nav=>nav.replace(' class="active"','').replace('href="#'+active+'"','href="#'+active+'" class="active" aria-current="page"'))
 .replace(/href="#([a-z-]+)"/g,(_,id)=>'href="'+root+(id==='beranda'?'':id+'/')+'"')
 .replace(/(src|href)="([\w.-]+\.(?:js|css|woff2|webp))"/g,'$1="'+root+'$2"')
 mkdirSync('dist/'+path,{recursive:true})
 writeFileSync('dist/'+path+'/index.html',html)
}
const tips=[
 ['kiloan','Kosongkan saku dan pisahkan pakaian yang mudah luntur. Beri tahu kami kalau kamu ingin cucian tanpa pewangi.','Butuh cepat? Pilih express 6 jam dengan tambahan Rp6.000/kg dan jadwal jemput pagi.'],
 ['satuan','Pisahkan kemeja dan blus dari cucian kiloan. Tulis letak noda di bagian catatan agar mudah diperiksa.','Jas dan pakaian berbahan sutra perlu pemeriksaan terpisah sebelum harga ditentukan.'],
 ['sepatu','Keluarkan benda kecil dari sepatu. Sertakan tali supaya bisa dibersihkan bersama bagian luar dan sol.','Paket ini khusus sepatu kanvas. Sepatu kulit dan suede perlu pemeriksaan bahan terlebih dahulu.'],
 ['bed-cover','Periksa label bahan dan ukuran. Lepaskan sarung bantal dan sprei sebelum menyerahkan bed cover.','Harga berlaku untuk ukuran single dan double. Beri tahu kami jika ada jahitan terbuka atau bagian yang robek.']
]
const cards=services.map(([name,price,unit,time,desc],i)=>{
 const [slug,prep,note]=tips[i]
 const cost='Rp'+price.toLocaleString('id-ID')
 const photo=`<img src="pic${i}.webp" width="627" height="627" alt="" style="height:auto">`
 const dest='layanan/'+slug
 save(dest,name,desc,`<section class="detail"><div class="wrap duo pad"><div>${photo}</div><div><a class="kicker" href="#layanan">← Layanan & harga</a><h1>${name}</h1><h3>${cost}/${unit} · ${time}</h3><p>${desc}</p><button class="primary" data-item="${i}">Hitung biaya ${name.toLowerCase()}</button></div></div></section>
 <section class="wrap pad notes"><h2>Sebelum dijemput</h2><p>${prep}</p><p>${note}</p>${link('lokasi','Cek area jemput')}</section>`)
 return `<article><a href="#${slug}" aria-label="Detail ${name}">${photo}</a><div class="info"><h3><a href="#${slug}">${name}</a></h3><p>${desc}</p><small><i data-i="clock-3"></i>${time}</small><div class="price"><span><b>${cost}</b> /${unit}</span><button data-item="${i}" aria-label="Pilih ${name}"><i data-i="plus"></i></button></div>${link(slug,'Lihat detail')}</div></article>`
}).join('').replace(/href="#(.*?)"/g,'href="layanan/$1/"')
const listing=block('layanan').replace('id="cards">','id="cards">'+cards)
const promo=block('promo')
const more=(section,id,label)=>section.replace('</section>',`<div class="center jump">${link(id,label)}</div></section>`)
save('','','',hero+more(listing,'layanan','Semua layanan & harga')+more(promo,'promo','Lihat syarat promo')+steps+
 `<section class="wrap portals"><a href="#lokasi"><i data-i="map-pin"></i><h3>Jemput di mana?</h3><p>4 cabang di Jakarta Selatan dan Tangerang Selatan.</p><b>Cek kecamatan →</b></a><a href="#faq"><i data-i="search"></i><h3>Masih ada pertanyaan?</h3><p>Cari tahu soal ongkir, waktu cuci, dan garansi.</p><b>Buka FAQ →</b></a></section>`)
save('layanan','Layanan & Harga','Bandingkan harga dan waktu pengerjaan empat layanan Bilas.',
 intro('Layanan & harga','Mau cuci <em>apa hari ini?</em>','Pilih layanan untuk melihat detail atau tekan tombol + untuk menghitung biaya.')+
 listing.replace(/<div class="center">.*?<\/h2><\/div>/,'').replaceAll('href="layanan/','href="../layanan/')+
 '<div class="wrap express"><b>Kiloan express · 6 jam</b><p>Tambah Rp6.000/kg dan pilih penjemputan pukul 08.00–11.00 WIB.</p><button class="primary" data-cost>Hitung biaya</button></div>'+steps)
save('promo','Promo Laundry','Cek syarat dan coba kode promo di kalkulator Bilas.',
 promo.replace('<h2>Cuci lebih hemat</h2>','<h1>Cuci lebih hemat</h1>')+
 `<section class="wrap pad notes"><h2>Cara pakai promo</h2><p>Pilih salah satu kode di atas, lalu atur jumlah cucian. Potongan langsung terlihat di rincian biaya jika pesanan memenuhi syarat.</p><p>Misalnya, untuk 5 kg cucian reguler seharga Rp40.000, pelanggan baru cukup membayar Rp32.000 dengan BILAS20. Antar jemput tetap gratis karena ongkir dihitung sebelum diskon.</p>${link('layanan','Lihat harga layanan')}</section>`)
const heading=s=>s.replace('<h2>','<h1>').replace('</h2>','</h1>')
save('lokasi','Lokasi & Area Jemput','Temukan cabang Bilas yang melayani kecamatanmu.',heading(block('lokasi'))+
 '<section class="wrap pad"><h2>Cabang Bilas</h2><div id="outlets" class="portals"></div></section>')
save('faq','Pertanyaan yang Sering Diajukan','Cari jawaban tentang tarif, antar jemput, layanan dan garansi.',heading(block('faq'))+
 `<div class="wrap express"><h3>Ingin cek ongkir?</h3>${link('lokasi','Cari cabang terdekat')}</div>`)
