// node studio/pack.mjs /tmp/reel
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
const dir=process.argv[2]
const base='dist/reel'
mkdirSync(base,{recursive:true})
const weights=Float32Array.from({length:766},(_,d)=>Math.exp(-(d*d)/(2*68**2)))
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
  let r=0,g=0,b=0,sum=0,cr=0,cg=0,cb=0,count=0,near=0
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){
   const j=i+(a*w+c)*4
   if(data[j+3]>244){cr+=data[j];cg+=data[j+1];cb+=data[j+2];count++
    if(Math.abs(data[i+1]-data[j+1])<40)near++}
  }
  const sharp=near>=3&&Math.abs(cr/count-data[i])+Math.abs(cg/count-data[i+1])+Math.abs(cb/count-data[i+2])>112
  cr=sharp?data[i]:Math.round(cr/count);cg=sharp?data[i+1]:Math.round(cg/count);cb=sharp?data[i+2]:Math.round(cb/count)
  for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){
   const j=i+(a*w+c)*4
   if(data[j+3]<245)continue
   const d=Math.abs(cr-data[j])+Math.abs(cg-data[j+1])+Math.abs(cb-data[j+2])
   const f=weights[d]/(5+a*a+c*c)
   r+=f*data[j];g+=f*data[j+1];b+=f*data[j+2];sum+=f
  }
  out[i]=r/sum;out[i+1]=g/sum;out[i+2]=b/sum
 }
 ctx.putImageData(pixels,0,0)
 const webp=canvas.toBuffer('image/webp',n%48===0?86:69)
 writeFileSync(file+'.webp',webp)
 if(!n)writeFileSync(base+'/cover.webp',webp)
 console.log(n,webp.length)
}
if(existsSync(dir+'/f096.png.webp')){
 // Each record has a 1-byte frame number and a little-endian 32-bit WebP length.
 for(const [name,step,first] of [['key',6,0],['even-a',2,2],['even-b',2,50],['odd-a',2,1],['odd-b',2,49]]){
  const blocks=[]
  for(let i=first;i<=(name.endsWith('-a')?47:96);i+=step){
   if(name.startsWith('even')&&i%6===0)continue
   const file=dir+'/f'+String(i).padStart(3,'0')+'.png.webp'
   if(!existsSync(file))throw Error(file)
   const image=readFileSync(file)
   const header=Buffer.alloc(5);header[0]=i;header.writeUInt32LE(image.length,1)
   blocks.push(header,image)
  }
  writeFileSync(base+'/'+name+'.bin',Buffer.concat(blocks))
 }
}
