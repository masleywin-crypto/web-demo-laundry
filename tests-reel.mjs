import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadImage} from '@napi-rs/canvas'
const seen=new Set()
let total=0,mobile=0
for(const name of ['key','even-a','even-b','odd-a','odd-b']){
 const buffer=readFileSync('dist/reel/'+name+'.bin')
 total+=buffer.length
 if(!name.startsWith('odd'))mobile+=buffer.length
 for(let off=0;off<buffer.length;){
  const id=buffer[off],size=buffer.readUInt32LE(off+1)
  off+=5
  assert(id<=96&&!seen.has(id)&&size>0&&off+size<=buffer.length)
  seen.add(id)
  assert.equal(id%2===1,name.startsWith('odd'))
  assert.equal(id%6===0,name==='key')
  const bytes=buffer.subarray(off,off+size)
  if(!id)assert(bytes.equals(readFileSync('dist/reel/cover.webp')))
  const frame=await loadImage(bytes)
  assert.deepEqual([frame.width,frame.height],[800,640])
  off+=size
 }
}
assert.equal(seen.size,97)
assert(mobile<2000000 && total<4000000)
console.log('PASS: studio sequence', {frames:seen.size,mobile,total})
