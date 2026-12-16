// Contained fixture author. No solver imports. Write the answer key separately.
import {writeFileSync,mkdirSync} from 'node:fs'
import {randomBytes,createHash} from 'node:crypto'
import {resolve} from 'node:path'
const dir=resolve(process.argv[2]), seed=process.argv[3]??randomBytes(16).toString('hex')
mkdirSync(dir,{recursive:true})
const key=[]
for(let i=0;i<32;i++) {
  const rnd=createHash('sha256').update(seed+'|'+i).digest()
  const side=rnd[0]%2,pulses=1+rnd[1]%2
  const rgb=Buffer.alloc(3*200*80)
  for(let j=0;j<16000;j++) {
    const x=j%200,y=Math.floor(j/200)
    const on=Math.abs(x-(side*98+32+rnd[2]%30))+Math.abs(y-38)<16 && x%7!==0
    rgb.set(on?[240,218,160]:[19,32+rnd[j%32]%45,77],j*3)
  }
  const pcm=Buffer.alloc(32000)
  for(let j=0;j<16000;j++){
    const local=j-600-rnd[3]-(j>7000&&pulses===2?7300:0)
    const tone=local>0&&local<3200?Math.sin((.25+rnd[4]/800)*local)*15300*Math.sin(Math.PI*local/3200):0
    pcm.writeInt16LE(Math.round(tone+3*(rnd[j%32]-128)),2*j)
  }
  writeFileSync(resolve(dir,i+'.ppm'),Buffer.concat([Buffer.from('P6\n200 80\n255\n'),rgb]))
  writeFileSync(resolve(dir,i+'.pcm'),pcm)
  key.push([side,pulses])
}
const answer=JSON.stringify({seed,key})
writeFileSync(dir+'.answers.json',answer,{flag:'wx'})
console.log(createHash('sha256').update(answer).digest('hex'))
