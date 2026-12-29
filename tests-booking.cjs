const {JSDOM}=require('jsdom'), fs=require('fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const paths=['','layanan/','promo/','lokasi/','faq/',...['kiloan','satuan','sepatu','bed-cover'].map(s=>'layanan/'+s+'/')]
async function audit(){
const titles=new Set()
for(const path of paths){
const dom=new JSDOM(read(path+'index.html'),{runScripts:'outside-only',url:'https://example.com/'+path})
const w=dom.window,d=w.document,$=s=>d.querySelector(s), all=s=>[...d.querySelectorAll(s)]
const bill=n=>assert($("#bill strong:last-child").textContent===n,$("#bill").textContent)
w.matchMedia=()=>({matches:true,addEventListener(){}})
w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
w.HTMLDialogElement.prototype.close=function(){this.open=false}
w.eval(read('catalog.js')+';'+read('icons.js')+';\n'+read('app.js'))
assert(!titles.has(d.title));titles.add(d.title)
assert.equal(all('h1').length,1)
assert.equal(all('nav [aria-current]').length,1)
assert.equal($('nav .active').pathname,'/'+(path.split('/')[0]||'')+(path?'/':''))
assert.equal(read(path+'index.html').includes('washer.js'),!path)
for(const a of all('a[href]'))assert(paths.includes(a.pathname.slice(1)),a.href)
for(const el of all('img,script[src],link[href]'))assert(fs.existsSync('dist'+new URL(el.src||el.href).pathname))
$('.menu').click();assert($('#nav').classList.contains('open'))
$('[data-order]').click();assert($('#order').open);$('#close').click()
if(!path||path==='layanan/') assert.equal(all('.services article').length,4)
if(path==='promo/'){$('[data-promo="1"]').click();assert.equal($('#code').value,'CUCI10')}
if(path.startsWith('layanan/')&&path!=='layanan/'){
 $('[data-item]').click();assert.equal(all('output').findIndex(o=>Number(o.value)>0),paths.indexOf(path)-5)
}
if(path==='faq/'){
assert.equal(all('#answers details').length,11)
$('#query').value='uji '.repeat(5000)
$('#query').oninput()
assert($('#reset'))
$('#reset').click()
$('#query').value='pewangi';$('#query').oninput();assert.equal(all('#answers details').length,1)
$('#query').value='zzz';$('#query').oninput();$('#reset').click()
assert.equal(all('#answers details').length,11)
}
if(path==='lokasi/'){
assert.equal(all('#outlets button').length,8);all('#outlets button')[6].click();assert.equal($('#district').value,'6');$('#close').click()
$('#area').value='4';$('#area').onchange();assert($('#branch').textContent.includes('Bintaro'))
$('[data-order]').click()
bill('Rp34.000')
$('[data-d="-1"]').click();assert($('#next').disabled)
$('[data-d="1"]').click();bill('Rp34.000')
$('#fast').click();bill('Rp42.000')
$('#code').value='BILAS20';$('#code').onchange();bill('Rp33.600')
$('#next').click();assert.equal($('#slot').options.length,1);assert(!$('#book').checkValidity())
$('#customer').value='Ayu';$('#address').value='Jalan Uji 12';assert($('#book').checkValidity());$('#review').click()
assert(!$('#summary').hidden);assert($('#message').textContent.includes('Bintaro'));assert($('#wa').hidden)
$('#edit').click();$('#back').click();$('#close').click()
}
if(!path){
$('[data-item="2"]').click();$('#code').value='CUCI10';$('#code').onchange();bill('Rp45.000')
$('[data-q="2"][data-d="1"]').click();bill('Rp80.000')
$('#next').click();assert.equal($('#slot').options.length,3)
 w.Date.now=()=>Date.parse('2026-12-31T17:01:00Z')
 $('#back').click()
 $('#next').click()
 assert.equal($('#date').min,'2027-01-02')
 assert.equal($('#date').max,'2027-01-15')
 const input=(id,value)=>{
   $(id).value=value
   $(id).dispatchEvent(new w.Event('input',{bubbles:true}))
 }
 input('#customer','   ')
 input('#address','Jalan Uji 12')
 assert(!$('#book').checkValidity())
 input('#customer','Nadia 🧺')
 input('#address','   ')
 assert(!$('#book').checkValidity())
 input('#address','شارع 12')
 assert($('#book').checkValidity())
 $('#review').click()
 const draft=$('#message').textContent
 assert(draft.includes('Nadia 🧺') && draft.includes('شارع 12'))
 $('#edit').click()
 assert.equal($('#customer').value,'Nadia 🧺')
 $('#review').click()
 assert.equal($('#message').textContent,draft)
 Object.defineProperty(w.navigator,'clipboard',{value:{
   async writeText(){throw new w.DOMException('Denied','NotAllowedError')}
 }})
 await $('#copy').onclick()
 assert.equal(w.getSelection().toString(),draft)
 assert.match($('#status').textContent,/manual/)
 }
dom.window.close()
}
console.log('PASS: 9 pages, assets, links, navigation, services, FAQ, locations, promo, prices, schedule and draft')
console.log('PASS: long search, blank inputs, emoji, Arabic text, WIB rollover, edit and clipboard denial')
}
module.exports=audit()
