// Isi dengan nomor WhatsApp bisnis dalam format internasional (62...) untuk menerima draf.
const whatsapp=''
const services=[
 ['Laundry Kiloan',8000,'kg','2 hari','Cuci, kering, setrika, dan lipat untuk baju harian. Minimal 3 kg.'],
 ['Laundry Satuan',15000,'helai','2 hari','Kemeja kerja dan blus biasa, disetrika lalu digantung.'],
 ['Cuci Sepatu',45000,'pasang','3 hari','Perawatan bagian luar, sol, dan tali sepatu berbahan kanvas.'],
 ['Bed Cover',55000,'buah','3 hari','Cuci dan keringkan bed cover ukuran single atau double.']
]
const promos=[
 ['BILAS20','Diskon pertama 20%','Untuk pesanan pertama. Hemat hingga Rp20.000 dari biaya layanan.'],
 ['CUCI10','Potongan Rp10.000','Untuk pesanan minimal Rp75.000 sebelum biaya antar jemput.']
]
const zones=[
 ['Kebayoran Baru','Gandaria'],['Kebayoran Lama','Gandaria'],['Cilandak','Fatmawati'],['Pasar Minggu','Fatmawati'],['Pondok Aren','Bintaro'],['Ciputat Timur','Bintaro'],['Serpong','BSD'],['Serpong Utara','BSD']
]
const faq=[
 ['Harga','Berapa biaya laundry kiloan?','Rp8.000/kg untuk cuci, kering, setrika, dan lipat. Minimal tagihan 3 kg atau Rp24.000. Berat akhir ditentukan saat penimbangan.'],
 ['Jemput','Kapan antar jemput gratis?','Ongkos pulang-pergi gratis untuk biaya layanan mulai Rp40.000 sebelum diskon di kecamatan yang terdaftar. Di bawah itu dikenakan Rp10.000 per pesanan.'],
 ['Layanan','Apakah pakaian saya dicampur dengan milik orang lain?','Tidak. Pakaian setiap pelanggan dicuci terpisah. Beri tahu kami jika ada bahan yang butuh perhatian khusus.'],
 ['Jemput','Bagaimana cara memesan penjemputan?','Pilih Pesan Jemput, tentukan jumlah cucian, lalu pilih alamat dan waktu. Periksa draf pesanan. Pada demo ini, jadwal hanya simulasi dan tidak dikirim ke kurir.'],
 ['Layanan','Berapa lama sampai cucian selesai?','Kiloan dan satuan biasanya selesai dalam 2 hari. Sepatu dan bed cover membutuhkan 3 hari. Durasi dihitung sejak cucian diterima dan harga disetujui. Waktu perjalanan kurir tidak termasuk.'],
 ['Harga','Apakah ada layanan express atau kilat?','Ada. Tambahkan Rp6.000/kg untuk proses 6 jam khusus kiloan. Pilih penjemputan pagi. Barang lain dalam pesanan yang sama tetap mengikuti durasi reguler.'],
 ['Layanan','Bisakah saya meminta tanpa pewangi?','Bisa. Tulis “tanpa pewangi” di kolom catatan saat mengatur penjemputan.'],
 ['Harga','Bagaimana cara menggunakan promo?','Pilih BILAS20 untuk pesanan pertama atau CUCI10 untuk transaksi mulai Rp75.000. Satu pesanan hanya bisa memakai satu promo. Diskon tidak berlaku untuk ongkos kirim.'],
 ['Jemput','Apakah area saya terjangkau?','Cek nama kecamatan di bagian Lokasi. Saat ini kami melayani delapan kecamatan di Jakarta Selatan dan Tangerang Selatan.'],
 ['Garansi','Bagaimana jika hasil cucian belum bersih?','Laporkan dalam 24 jam setelah pengantaran dengan foto dan bukti pesanan. Tim memeriksa kondisi barang sebelum menjadwalkan cuci ulang tanpa biaya.'],
 ['Layanan','Bisa cuci jas, sutra, atau sepatu kulit?','Jenis bahan tersebut perlu pemeriksaan khusus. Paket satuan di sini untuk kemeja dan blus biasa, sedangkan paket sepatu hanya untuk kanvas.']
]
const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const rupiah=v=>'Rp'+v.toLocaleString('id-ID')
const icon=n=>'<i aria-hidden="true">'+icons[n]+'</i>'
all('[data-i]').forEach(e=>e.innerHTML=icons[e.dataset.i])
$('#cards').innerHTML=services.map(([name,price,unit,time,desc],i)=>`<article><img src="pic${i}.webp" width="627" height="627" alt="" loading="lazy" style="height:auto"><div class="info"><h3>${name}</h3><p>${desc}</p><small>${icon('clock-3')}${time}</small><div class="price"><span><b>${rupiah(price)}</b> /${unit}</span><button data-item="${i}" aria-label="Pilih ${name}">${icon('plus')}</button></div></div></article>`).join('')
$('#coupons').innerHTML=promos.map(([code,title,desc],i)=>`<article>${icon(i?'wallet':'gift')}<h3>${title}</h3><p>${desc}</p><button data-promo="${i}">Pakai ${code}</button></article>`).join('')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let offerIndex=0
setInterval(()=>{
 if(!motion.matches&&!document.hidden&&!$('#order').open){
  offerIndex=1-offerIndex
  $('#offer').textContent=offerIndex?'Hemat Rp10.000 dengan CUCI10':'Diskon 20% untuk cucian pertamamu!'
 }
},5500)
function menu(open){
 $('#nav').classList.toggle('open',open)
 $('.menu').setAttribute('aria-expanded',open)
 $('.menu').setAttribute('aria-label',open?'Tutup navigasi':'Buka navigasi')
 $('.menu').innerHTML=icon(open?'x':'menu')
}
document.addEventListener('click',e=>menu(e.target.closest('.menu')&&!$('#nav').classList.contains('open')?true:false))
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const links=all('nav a')
function highlight(){
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<=135).pop()||links[0]
 links.forEach(a=>a.classList.toggle('active',a===current))
}
addEventListener('scroll',highlight,{passive:true});highlight()
const area=$('#area'),district=$('#district')
area.innerHTML=district.innerHTML=zones.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')
function branch(){
 const [name,place]=zones[area.value]
 $('#branch').innerHTML=`<h3>Bilas ${place}</h3><p>${name} masuk area jemput cabang ${place}. Antar jemput gratis untuk pesanan mulai Rp40.000.</p><p><b>Slot penjemputan</b><br>08.00–11.00 · 11.00–14.00 · 14.00–17.00</p>`
 district.value=area.value
}
area.onchange=branch;branch()
let category='Semua'
const filters=['Semua',...new Set(faq.map(x=>x[0]))]
$('#filters').innerHTML=filters.map(t=>'<button>'+t+'</button>').join('')
function search(){
 const q=$('#query').value.trim().toLowerCase()
 all('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===category))
 const found=faq.filter(([tag,title,answer])=>(category==='Semua'||category===tag)&&(title+' '+answer).toLowerCase().includes(q))
 $('#answers').innerHTML=found.map(([,title,answer],i)=>`<details ${!i?'open':''}><summary>${title}</summary><p>${answer}</p></details>`).join('')||'<p>Belum ada jawaban yang cocok.</p><button class="outline" id="reset">Tampilkan semua</button>'
 if($('#reset'))$('#reset').onclick=()=>{category='Semua';$('#query').value='';search()}
}
$('#query').oninput=search;all('#filters button').forEach(b=>b.onclick=()=>{category=b.textContent;search()});search()
const order=$('#order'),code=$('#code'),fast=$('#fast'),date=$('#date'),slot=$('#slot')
let qty=[3,0,0,0]
code.innerHTML='<option value="">Tanpa promo</option>'+promos.map(([key])=>'<option>'+key+'</option>').join('')
$('#items').innerHTML=services.map(([name,price,unit],i)=>`<div class="row"><b>${name}<small>${rupiah(price)}/${unit}${i?'':' · min. 3 kg'}</small></b><button type="button" data-q="${i}" data-d="-1" aria-label="Kurangi ${name}">${icon('minus')}</button><output>0</output><button type="button" data-q="${i}" data-d="1" aria-label="Tambah ${name}">${icon('plus')}</button></div>`).join('')
function prices(){
 const subtotal=qty.reduce((t,n,i)=>t+n*services[i][1],0)+(fast.checked?qty[0]*6000:0)
 const shipping=subtotal&&subtotal<40000?10000:0
 const discount=code.value==='BILAS20'?Math.min(subtotal*.2,20000):code.value==='CUCI10'&&subtotal>=75000?10000:0
 return {subtotal,shipping,discount,total:subtotal+shipping-discount}
}
function update(){
 if(!qty[0])fast.checked=false
 $('#fastlabel').hidden=!qty[0]
 all('output').forEach((o,i)=>o.value=qty[i])
 all('[data-q]').forEach(b=>b.disabled=qty[b.dataset.q]===(+b.dataset.d===1?99:0))
 const {subtotal,shipping,discount,total}=prices()
 $('#bill').innerHTML=`<div>Layanan<span>${rupiah(subtotal)}</span></div><div>Antar jemput<span>${shipping?rupiah(shipping):subtotal?'Gratis':'–'}</span></div>${discount?'<div>Promo '+code.value+'<span>−'+rupiah(discount)+'</span></div>':''}<div><strong>Estimasi total</strong><strong>${rupiah(total)}</strong></div>${code.value==='CUCI10'&&!discount?'<small>Belum mencapai Rp75.000. Promo belum berlaku.</small>':code.value==='BILAS20'?'<small>Khusus pelanggan baru, maksimal Rp20.000.</small>':''}`
 $('#next').disabled=!total
}
all('[data-q]').forEach(b=>b.onclick=()=>{
 const i=+b.dataset.q,d=+b.dataset.d
 qty[i]+=!i&&((!qty[i]&&d===1)||(qty[i]===3&&d===-1))?d*3:d
 update()
})
code.onchange=fast.onchange=update
function stage(n){
 $('#title').textContent=['Hitung biaya','Jadwal penjemputan','Draf pesanan'][n]
 $('#estimate').hidden=$('#next').hidden=n!==0
 all('#pickup input,#pickup select,#pickup textarea').forEach(field=>field.disabled=n!==1)
 $('#pickup').hidden=$('#review').hidden=$('#back').hidden=n!==1
 $('#summary').hidden=n!==2;$('#book').hidden=n===2
 order.scrollTop=0
}
function show(item,promo){
 if(item!==undefined){qty=services.map((_,i)=>i===item?(i?1:3):0);fast.checked=false}
 if(promo!==undefined)code.value=promos[promo][0]
 update();stage(0);order.showModal()
}
all('[data-order],[data-cost]').forEach(b=>b.onclick=()=>show())
all('[data-item]').forEach(b=>b.onclick=()=>show(+b.dataset.item))
all('[data-promo]').forEach(b=>b.onclick=()=>show(undefined,+b.dataset.promo))
$('#close').onclick=()=>order.close()
function day(offset){
 return new Date(Date.now()+7*3600000+86400000*offset).toISOString().slice(0,10)
}
$('#next').onclick=()=>{
 date.min=day(1);date.max=day(14)
 if(!date.value||date.value<date.min||date.value>date.max)date.value=date.min
 slot.innerHTML=(fast.checked?['08.00–11.00']:['08.00–11.00','11.00–14.00','14.00–17.00']).map(t=>'<option>'+t+'</option>').join('')
 stage(1)
}
$('#back').onclick=()=>stage(0)
$('#edit').onclick=()=>stage(1)
$('#address').oninput=e=>e.target.setCustomValidity(e.target.value.trim()?'':'Isi alamat penjemputan.')
$('#book').onsubmit=e=>{
 e.preventDefault()
 if($('#pickup').hidden||!prices().total)return
 const {subtotal,shipping,discount,total}=prices()
 const lines=qty.map((q,i)=>q?services[i][0]+(i===0&&fast.checked?' express':'')+' · '+q+' '+services[i][2]:'').filter(Boolean)
 const [name,place]=zones[district.value]
 const message=['Halo Bilas '+place+', saya ingin pesan penjemputan.',...lines,'Layanan '+rupiah(subtotal)+' • Ongkir '+rupiah(shipping),discount?'Promo '+code.value+' −'+rupiah(discount):'','Estimasi '+rupiah(total),$('#customer').value.trim(),$('#address').value.trim()+', '+name,date.value+' • '+slot.value+' WIB',$('#note').value.trim(),'Mohon konfirmasi jadwal dan biaya akhirnya.'].filter(Boolean).join('\n')
 $('#message').textContent=message;$('#status').textContent=''
 if(/^62\d{8,13}$/.test(whatsapp)){
  $('#wa').hidden=false;$('#wa').href='https://wa.me/'+whatsapp+'?text='+encodeURIComponent(message)
  $('#disclaimer').textContent='Lanjutkan di WhatsApp untuk meminta konfirmasi.'
 }
 stage(2)
}
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('#message').textContent);$('#status').textContent='Pesan disalin.'}
 catch{const r=document.createRange();r.selectNodeContents($('#message'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('#status').textContent='Salin teks yang dipilih secara manual.'}
}
let craft
function sync(){craft?.destroy();craft=motion.matches?null:window.ScrollCraft?.mount($('main'))}
motion.addEventListener('change',sync);sync()
