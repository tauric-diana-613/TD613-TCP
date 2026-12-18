// Usage from the extracted repository root: node docs/research/wild-field/recon-salon-v3/bell-archive/stress/score.mjs /tmp/stim
import {pathToFileURL} from 'node:url'
import {resolve,join} from 'node:path'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const {readPlate,readChime,relativePlate,relativeChime}=await import(pathToFileURL(resolve('app/engine/recon-salon-v3/bell-archive/tide.js')))
const dir=process.argv[2]
const hash=data=>createHash('sha256').update(data).digest('hex')
const score=(pred,truth)=>({n:truth.length,position:pred.filter((p,i)=>p[0]===truth[i][0]).length,pulses:pred.filter((p,i)=>p[1]===truth[i][1]).length,pairs:pred.filter((p,i)=>p.join()===truth[i].join()).length,abstain:pred.filter(p=>p.includes(null)).length})
const original=[],adjusted=[]
for(let i=0;i<12;i++){
  const rgb=readFileSync(join(dir,i+'.ppm')).subarray(-168*72*3)
  const data=readFileSync(join(dir,i+'.pcm'))
  const pcm=Int16Array.from({length:16000},(_,k)=>data.readInt16LE(k*2))
  const rgba=new Uint8Array(168*72*4)
  for(let j=0;j<168*72;j++)rgba.set(rgb.subarray(j*3,j*3+3),j*4)
  const y=readChime(pcm)
  original.push([readPlate(rgba,168),y==null?null:y+1])
  const count=relativeChime(pcm)
  adjusted.push([relativePlate(rgba,168),count===null?null:count+1])
}
const key=readFileSync(dir+'.key')
const {seed,rows}=JSON.parse(key)
const primary=hash(key)===readFileSync(new URL('./prior-sha256.txt',import.meta.url),'utf8').trim()
const direct=primary?JSON.parse(readFileSync(new URL('./direct.json',import.meta.url))):null
const out={seed,sha256:hash(key),primary,original:score(original,rows),alternative:score(adjusted,rows)}
if(primary)Object.assign(out,{direct:score(direct,rows),predictions:{direct,original,adjusted},rows})
console.log(JSON.stringify(out))
