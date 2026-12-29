// node studio/pack.mjs /tmp/reel
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
const dir=process.argv[2]
const base='dist/reel'
mkdirSync(base,{recursive:true})
const weights=Float32Array.from({length:766},(_,d)=>Math.exp(-(d*d)/(2*78**2)))
for(let n=0;n<=96;n++){
 const file=dir+'/f'+String(n).padStart(3,'0')+'.png'
 if(!existsSync(file))throw Error(file)

 const img=await loadImage(file)
 const {width:w,height:h}=img
 const canvas=createCanvas(w,h),ctx=canvas.getContext('2d')
 ctx.drawImage(img,0,0)
 const pixels=ctx.getImageData(0,0,w,h),out=pixels.data,data=out.slice()
 // Edge-aware spatial filter for low sample-count Cycles renders. Preserve silhouettes.
 for(let y=3;y<h-3;y++)for(let x=3;x<w-3;x++){
  const i=(y*w+x)*4
  if(data[i+3]<245)continue
  let r=0,g=0,b=0,sum=0,cr=0,cg=0,cb=0,count=0,near=0,lo=255,hi=0,gx=0,gy=0
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){
   const j=i+(a*w+c)*4
   if(data[j+3]>244){cr+=data[j];cg+=data[j+1];cb+=data[j+2];count++
    gx+=data[j+1]*c;gy+=data[j+1]*a
    lo=Math.min(lo,data[j+1]);hi=Math.max(hi,data[j+1])
    if(Math.abs(data[i+1]-data[j+1])<40)near++}
  }
  // Distinguish coherent edges from isolated bright samples on metal.
  const flat=count===9 && (hi-lo<64 || gx*gx+gy*gy<1.8*(hi-lo)**2)
  const sharp=!flat&&near>=3&&Math.abs(cr/count-data[i])+Math.abs(cg/count-data[i+1])+Math.abs(cb/count-data[i+2])>112
  cr=sharp?data[i]:Math.round(cr/count);cg=sharp?data[i+1]:Math.round(cg/count);cb=sharp?data[i+2]:Math.round(cb/count)
  for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){
   const j=i+(a*w+c)*4
   if(data[j+3]<245)continue
   const d=Math.abs(cr-data[j])+Math.abs(cg-data[j+1])+Math.abs(cb-data[j+2])
   const f=weights[flat?d>>1:d]/(5+a*a+c*c)
   r+=f*data[j];g+=f*data[j+1];b+=f*data[j+2];sum+=f
  }
  out[i]=r/sum;out[i+1]=g/sum;out[i+2]=b/sum
 }
 // Clamp remaining isolated fireflies against the nearest opposing pair.
 const filtered=out.slice()
 for(let i=w*4+4;i<out.length-w*4-4;i+=4){
  if(filtered[i+3]<250)continue
  let deviation=Infinity,best=0
  for(const step of [4,w*4,w*4-4,w*4+4]){
   if(filtered[i-step+3]<250||filtered[i+step+3]<250){best=0;break}
   const d=Math.abs(filtered[i-step+1]-filtered[i+1])+Math.abs(filtered[i+step+1]-filtered[i+1])
   if(d<deviation){best=step;deviation=d}
  }
  if(best&&deviation>65)for(let k=i;k<i+3;k++)out[k]=(filtered[k-best]+filtered[k+best])*.5
 }
 ctx.putImageData(pixels,0,0)
 // Project the footprint from the opaque bottom edge. Bake both shadows
 // into the frames so the browser needs only a single bitmap draw.
 const foot=[]
 for(let x=0;x<w;x++){
  for(let y=h-1;y>h*.69;y--){
   if(out[(y*w+x)*4+3]>240){foot.push([x,y]);break}
  }
 }
 if(foot.length){
  const lowest=Math.max(...foot.map(p=>p[1]))
  ctx.save()
  ctx.globalCompositeOperation='destination-over'
  ctx.lineCap='round'
  for(const [blur,thickness,alpha] of [[4,9,.84],[15,22,.6]]){
   ctx.filter='blur('+blur+'px)'
   ctx.strokeStyle='rgba(0,10,30,'+alpha+')'
   ctx.lineWidth=thickness
   ctx.beginPath()
   let lastX=-1
   for(const [x,y] of foot){
    if(y<lowest-68)continue
    if(x!==lastX+1)ctx.moveTo(x,y)
    else ctx.lineTo(x,y)
    lastX=x
   }
   ctx.stroke()
  }
  ctx.restore()
 }
 const webp=canvas.toBuffer('image/webp',n%48===0?86:66)
 if(n%2===0){
  const compact=createCanvas(560,448),c=compact.getContext('2d')
  c.imageSmoothingQuality='high'
  c.drawImage(canvas,0,0,560,448)
  writeFileSync(file+'.mobile.webp',compact.toBuffer('image/webp',n%48===0?84:74))
 }
 writeFileSync(file+'.webp',webp)
 if(!n)writeFileSync(base+'/cover.webp',webp)
 console.log(n,webp.length)
}
if(existsSync(dir+'/f096.png.webp')){
 // Each record has a 1-byte frame number and a little-endian 32-bit WebP length.
 for(const [name,step,first] of [['key',6,0],['even-a',2,2],['even-b',2,50],['odd-a',2,1],['odd-b',2,49],['mobile-key',6,0],['mobile-even',2,2]]){
  const blocks=[]
  for(let i=first;i<=(name.endsWith('-a')?47:96);i+=step){
   if(name.includes('even')&&i%6===0)continue
   const file=dir+'/f'+String(i).padStart(3,'0')+(name.startsWith('mobile')?'.png.mobile.webp':'.png.webp')
   if(!existsSync(file))throw Error(file)
   const image=readFileSync(file)
   const header=Buffer.alloc(5);header[0]=i;header.writeUInt32LE(image.length,1)
   blocks.push(header,image)
  }
  writeFileSync(base+'/'+name+'.bin',Buffer.concat(blocks))
 }
}
