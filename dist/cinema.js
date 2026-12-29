// The poster and the booking controls remain usable without animation.
const track=document.querySelector('.wash-track')
const hero=track.querySelector('.hero'),copy=track.querySelector('.copy')
const film=track.querySelector('.film'),ctx=film.getContext('2d')
const stage=track.querySelector('.appliance'),switcher=track.querySelector('.spin-mode')
const dots=[...track.querySelectorAll('[data-phase]')]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const small=matchMedia('(max-width: 760px), (pointer: coarse)').matches
if(small&&ctx){
 film.width=560;film.height=448
 ctx.scale(.7,.7)
}
const blobs=new Map(),cache=new Map(),pending=new Set()
let active=true,manual=false,loaded=false,raf=0,current=0,goal=0,displayed=-1,requested=-1
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function range(){
 const span=Math.max(1,track.offsetHeight-hero.offsetHeight)
 const offset=(parseFloat(getComputedStyle(hero).top)||0)-track.getBoundingClientRect().top
 return {span,offset}
}
function schedule(){
 if(!raf&&active&&!manual&&!document.hidden&&!reduce.matches&&blobs.size)raf=requestAnimationFrame(draw)
}
function scroll(){
 const {span,offset}=range()
 goal=clamp(offset/span)
 schedule()
}
function layout(){
 const pin=Math.min(document.querySelector('header').offsetHeight,document.documentElement.clientHeight-hero.offsetHeight)
 track.style.setProperty('--pin',pin+'px')
 scroll()
}
// Two halves of the same water trail pass behind and in front of the assembly.
function trail(id,front){
 const t=id/96,alpha=ease((t-.24)/.2)*(1-ease((t-.56)/.2))
 if(!alpha)return
 ctx.save()
 ctx.globalAlpha=.85*alpha
 const band=ctx.createLinearGradient(70,0,730,0)
 for(const [x,c] of [[0,'#39ecff00'],[.23,'#57dfff66'],[.56,'#efffff'],[.81,'#64edff'],[1,'#70e7ff00']])band.addColorStop(x,c)
 ctx.strokeStyle=band;ctx.lineWidth=1.8;ctx.shadowColor='#04baff';ctx.shadowBlur=11
 const start=front?Math.PI:0
 const point=a=>[397+340*Math.cos(a),340-87*Math.sin(a)+56*Math.cos(a)+14*Math.sin(a*3+t*19)]
 ctx.beginPath()
 for(let j=0;j<=90;j++)ctx.lineTo(...point(start+j*Math.PI/90))
 ctx.stroke()
 ctx.fillStyle='#cefcff'
 for(let i=0;i<52;i++){
  const a=(i*2.4+t*10)%(2*Math.PI)
  if((a>Math.PI)!==front)continue
  const [x,y]=point(a),r=i%9===0?2.8:1.1
  ctx.beginPath();ctx.arc(x,y+Math.sin(i*83)*14,r,0,Math.PI*2);ctx.fill()
 }
 ctx.restore()
}
function show(id){
 const bitmap=cache.get(id)
 if(!bitmap||manual||id===displayed||reduce.matches||!active)return
 ctx.clearRect(0,0,800,640)
 trail(id,false)
 ctx.drawImage(bitmap,0,0,800,640)
 trail(id,true)
 displayed=id
 film.hidden=false
}
async function decode(id){
 if(!blobs.has(id)||pending.has(id)||cache.has(id))return
 pending.add(id)
 try{
  const bitmap=await createImageBitmap(blobs.get(id))
  if(reduce.matches||manual||!active){bitmap.close();return}
  cache.set(id,bitmap)
  if(id===requested||Math.abs(requested-id)<Math.abs(requested-displayed))show(id)
  if(cache.size>(small?5:10)){
   const far=[...cache.keys()].sort((a,b)=>Math.abs(b-requested)-Math.abs(a-requested))[0]
   cache.get(far).close();cache.delete(far)
  }
 }catch{blobs.delete(id)}finally{pending.delete(id)}
}
let last=0
function draw(time){
 raf=0
 if(!active||manual||reduce.matches||!blobs.size)return
 const dt=Math.min(80,time-last);last=time
 current=Math.abs(goal-current)<.001?goal:goal+(current-goal)*Math.exp(-dt/68)
 const n=current*96
 const ids=[...blobs.keys()].sort((a,b)=>Math.abs(a-n)-Math.abs(b-n))
 requested=ids[0]
 if(cache.has(requested))show(requested)
 else if(pending.size<3)decode(requested)
 else schedule()
 if(pending.size<2)decode(ids[1])
 const focus=ease((current-.055)/.25)*(1-ease((current-.705)/.27))
 const spread=ease((current-.16)/.31)*(1-ease((current-.55)/.29))
 track.style.setProperty('--cycle',current)
 track.style.setProperty('--focus',focus)
 track.style.setProperty('--spread',spread)
 copy.inert=focus>.7
 dots.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(current<.26?0:current<.75?1:2))))
 if(current!==goal)schedule()
}
function release(){
 cancelAnimationFrame(raf);raf=0
 for(const bitmap of cache.values())bitmap.close()
 cache.clear()
}
async function pack(name){
 const res=await fetch('./reel/'+name+'.bin')
 if(!res.ok)throw Error('frame pack')
 const buf=await res.arrayBuffer(),v=new DataView(buf),batch=new Map()
 for(let i=0;i<buf.byteLength;){
  const id=v.getUint8(i),len=v.getUint32(i+1,true)
  i+=5
  if(id>96||len<12||i+len>buf.byteLength||v.getUint32(i)!==0x52494646)throw Error('frame data')
  batch.set(id,new Blob([new Uint8Array(buf,i,len)],{type:'image/webp'}))
  i+=len
 }
 batch.forEach((blob,id)=>blobs.set(id,blob))
}
let busy=false
async function load(){
 if(!ctx||!window.createImageBitmap||busy||manual||reduce.matches||!active)return
 busy=true
 try{
  if(!blobs.size)await pack(small?'mobile-key':'key')
  if(!manual&&!reduce.matches&&ctx&&window.createImageBitmap){
   track.classList.add('ready','cinematic')
   layout()
  }
  const packs=small?[[2,'mobile-even']]:[[2,'even-a'],[50,'even-b'],[1,'odd-a'],[49,'odd-b']]
  for(const [id,name] of packs){
   if(!active||manual||reduce.matches)break
   if(!blobs.has(id)){await pack(name);schedule()}
  }
 }catch{/* Keep the best available sequence, or the poster on network failure. */}
 finally{busy=false}
}
function reset(){
 last=0
 release();current=0;displayed=-1;film.hidden=true;copy.inert=false
 track.classList.remove('cinematic','ready')
 for(const key of ['--focus','--spread','--cycle'])track.style.removeProperty(key)
}
function resume(){
 manual=false;stage.hidden=true;switcher.setAttribute('aria-pressed','false')
 switcher.querySelector('span').textContent='Putar 360°'
 reset();load()
}
track.addEventListener('reelresume',resume)
switcher.onclick=async()=>{
 if(manual){track.dispatchEvent(new Event('reelstop'));return}
 manual=true;switcher.disabled=true
 try{
  stage.hidden=false
  if(loaded)track.dispatchEvent(new Event('reelstart'))
  else{await import('./washer.js');loaded=true}
  if(!stage.querySelector('canvas')){switcher.hidden=true;resume();return}
  release();track.classList.remove('cinematic')
  copy.inert=false
  for(const key of ['--focus','--spread'])track.style.removeProperty(key)
  switcher.setAttribute('aria-pressed','true')
  switcher.querySelector('span').textContent='Kembali'
  stage.focus({preventScroll:true})
 }catch{resume()}finally{switcher.disabled=false}
}
dots.forEach(b=>b.addEventListener('click',()=>{
 if(manual)return
 const {span,offset}=range()
 window.scrollTo({top:scrollY-offset+span*Number(b.dataset.phase),behavior:'smooth'})
}))
reduce.addEventListener('change',()=>{if(!manual){reset();load()}})
window.addEventListener('scroll',()=>{if(active&&!manual&&blobs.size&&!reduce.matches)scroll()},{passive:true})
document.addEventListener('visibilitychange',()=>document.hidden?release():schedule())
new ResizeObserver(layout).observe(hero)
new IntersectionObserver(([entry])=>{
 active=entry.isIntersecting
 if(active){load();scroll()}else release()
},{rootMargin:'120px'}).observe(track)
const gpu=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true})
switcher.hidden=!gpu
gpu?.getExtension('WEBGL_lose_context')?.loseContext()
if(ctx&&window.createImageBitmap)load()
