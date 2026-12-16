// Run in the extracted repository capsule root with Node 22+. Write stimulus arrays before scoring.
// The independent variable is salience and inter-pulse spacing. Identities carry no answers.
import {createHash,randomBytes} from 'node:crypto'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
const [dir,provided]=process.argv.slice(2)
const digest=x=>createHash('sha256').update(x).digest('hex')
const seed=provided??randomBytes(16).toString('hex')
mkdirSync(dir)
const rows=[]
for(let k=0;k<12;k++){
  const r=createHash('sha256').update(seed+'-trial-'+k).digest()
  const left=!(r[0]&1),two=!!(r[1]&1),quiet=(k%3===1),dense=k%3===2
  const w=168,h=72,rgb=Buffer.alloc(w*h*3)
  for(let j=0;j<w*h;j++){
    const [x,y]=[j%w,Math.floor(j/w)]
    const dx=x-((left?29:111)+r[3]%28)
    const inside=Math.abs(dx)<12&&Math.abs(y-35)<17&&Math.abs(dx)>2
    rgb.set(inside?(quiet?[161,152,93]:[220,200,158]):[25,33+r[x%32]%32,62],j*3)
  }
  const pcm=Buffer.alloc(32000)
  for(let j=0;j<16000;j++){
    const gap=dense?2050:6900
    const x=j-900-r[4],t=two&&x>=gap?x-gap:x
    const v=t>=0&&t<1450?(quiet?1500:14800)*Math.sin(.41*t)*Math.sin(Math.PI*t/1450):0
    pcm.writeInt16LE(Math.round(v),2*j)
  }
  writeFileSync(join(dir,k+'.ppm'),Buffer.concat([Buffer.from('P6\n168 72\n255\n'),rgb]))
  writeFileSync(join(dir,k+'.pcm'),pcm)
  rows.push([+!left,two?2:1])
}
const key=JSON.stringify({seed,rows})
writeFileSync(dir+'.key',key,{flag:'wx'})
console.log(digest(key))
