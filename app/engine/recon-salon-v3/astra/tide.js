// One-bit observation codecs. Decoders consume sample arrays only.
import {check,range} from './field.js'
export function plate(side,w=320,h=144) {
  const pixels=new Uint8ClampedArray(w*h*4)
  for(let i=0;i<w*h;i++){
    const x=i%w,y=Math.floor(i/w)
    const d=Math.hypot(x-w*(side?.72:.28),y-h*.38)
    const intensity=Math.round(y/h*40+10*Math.sin(x*.15+Math.floor(y/3)))
    const rgb=d<h*.12?[255,211,125]:y>h*.66?[18,57+intensity,66+intensity]:[11,31+intensity,45+intensity]
    pixels.set([...rgb,255],4*i)
  }
  return pixels
}
export function readPlate(pixels,w){
  let moment=0,n=0
  for(let i=0;i<pixels.length;i+=4)if(pixels[i]>190&&pixels[i+1]>135){moment+=i/4%w;n++}
  return n<8||Math.abs(moment/n-w/2)<w*.04?null:+(moment/n>w/2)
}
export function chime(twice) {
  const pcm=new Int16Array(16000)
  for(const start of twice?[900,8000]:[900]) for(let j=0;j<5600;j++) {
    const t=j/8000
    pcm[start+j]=16000*Math.exp(-6*t)*(Math.sin(2*Math.PI*523*t)+.3*Math.sin(2*Math.PI*793*t))
  }
  return pcm
}
export function readChime(pcm,rate=8000) {
  let count=0,last=-rate
  for(let i=0;i<pcm.length;i++)if(Math.abs(pcm[i])>1800) {
    if(i-last>rate*.18)count++
    last=i
  }
  return [1,2].includes(count)?count-1:null
}
export function wav(pcm) {
  const a=new ArrayBuffer(44+pcm.byteLength), b=new DataView(a)
  const tag=(i,s)=>[...s].forEach((v,j)=>b.setUint8(i+j,v.charCodeAt(0)))
  tag(0,'RIFF');tag(8,'WAVEfmt ');tag(36,'data')
  for(const [k,v] of [[4,a.byteLength-8],[16,16],[24,8000],[28,16000],[40,pcm.byteLength]]) b.setUint32(k,v,true)
  for(const [k,v] of [[20,1],[22,1],[32,2],[34,16]])b.setUint16(k,v,true)
  new Int16Array(a,44).set(pcm)
  return new Blob([a],{type:'audio/wav'})
}
// Sensor schedule at two asynchronous phases. Pose, clock and observer parity are unknown.
// A missed window is an erasure. Reliability bounds count independent channel faults.
export function calibrate(observations,errors=0) {
  check(Number.isInteger(errors)&&errors>=0&&observations.every(r=>['camera','mic','clock','anchor','lens'].includes(r.channel)&&Number.isInteger(r.tick)&&[0,1,null].includes(r.value)),'Bad trial')
  const worlds=range(8).map(i=>({event:i&1,clock:i>>1&1,lens:i>>2}))
  return worlds.map(w=>{
    const wrong=observations.filter(r=>{
      const phase=w.event^(r.tick&1)
      const v=({camera:phase^w.lens,mic:phase^w.clock,clock:w.clock,anchor:w.event,lens:w.lens})[r.channel]
      return r.value!=null&&r.value!==v
    })
    return {...w,faults:[...new Set(wrong.map(r=>r.channel))]}
  }).filter(w=>w.faults.length<=errors)
}

// Relative thresholds calibrated on controlled two-sided plates and separated bursts.
// Keep the original absolute readers above as frozen comparators for the stress assay.
export function relativePlate(rgba,width) {
  let peak=0,sum=0,n=0
  for(let j=0;j<rgba.length;j+=4) peak=Math.max(peak,rgba[j])
  for(let j=0;j<rgba.length;j+=4) if(peak>60&&rgba[j]>=.82*peak) {
    sum+=j/4%width
    n++
  }
  return n>8?+(sum/n>width/2):null
}
export function relativeChime(pcm,rate=8000) {
  const peak=pcm.reduce((m,v)=>Math.max(m,Math.abs(v)),0)
  let last=-rate,count=0
  for(let k=0;k<pcm.length;k++) if(peak>200&&Math.abs(pcm[k])>=peak*.22) {
    if(k-last>.04*rate) count++
    last=k
  }
  return [1,2].includes(count)?count-1:null
}
