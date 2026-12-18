"""Fresh calibration corpus. Python generates arrays, Node receives samples only and returns predictions.
An optional directory argument writes two local media controls for recon-review.cjs.
"""
from array import array
import json, math, random, struct, subprocess, sys, wave, zlib
from pathlib import Path
from base64 import b64encode

rng=random.Random(1852613)
trials=[];targets=[]
def encode(a):return b64encode(a).decode('ascii')
def frame(side,amplitude):
    a=bytearray([22,32,43,255]*90*50)
    center=rng.randrange(15,32) if side==0 else rng.randrange(59,75)
    for x in range(90):
        for y in range(50):
            if (x-center)**2+(y-22)**2<50:
                k=4*(x+90*y)
                a[k:k+3]=bytes([amplitude,112,40])
    return a
def recording(two,amplitude,gap):
    seq=array('h',[0]*16000)
    omega=rng.uniform(.14,.7)
    for start in ([1500,3500+gap] if two else [1500]):
        for i in range(2000):seq[start+i]=round(amplitude*math.sin(i*omega))
    if sys.byteorder!='little':seq.byteswap()
    return seq.tobytes()
def sample(image,pcm,label,group):
    trials.append([encode(image),encode(pcm)])
    targets.append((label,group))
for _ in range(100):
    side,two=rng.randrange(2),rng.randrange(2)
    sample(frame(side,rng.randrange(49,190)),recording(two,rng.randrange(310,2600),rng.randrange(1300,7500)),[side,two],'calibration')
for i in range(20):
    impulses=bytearray(32000)
    for x in [1234+i,4050]:struct.pack_into('<h',impulses,2*x,3000)
    sample(bytes([135,135,135,255]*4500),impulses,[None,None],'impostors')
    sample(frame(1,150),recording(1,1400,30),[1,1],'merged_bursts')
for _ in range(64):
    side=rng.randrange(2)
    trace=recording(1,rng.randrange(400,2500),rng.randrange(18,370))
    picture=frame(side,rng.randrange(70,165))
    sample(picture,trace,[side,1],'fresh_subframe')
    sample(picture,trace,[side,0],'identical_dropout_twin')
js="""
import {readFileSync} from 'node:fs'
import {inspectPlate,inspectChime,resolveBursts,relativePlate,relativeChime} from './app/engine/recon-salon-v3/bell-archive/tide.js'
const r=JSON.parse(readFileSync(0,'utf8')).map(([image,audio])=>{
 const pixels=Buffer.from(image,'base64'),buf=Buffer.from(audio,'base64')
 const samples=Int16Array.from({length:buf.length/2},(_,i)=>buf.readInt16LE(2*i))
 return [[relativePlate(pixels,90),relativeChime(samples,16000)],[inspectPlate(pixels,90).value,inspectChime(samples,16000).value],
 [inspectPlate(pixels,90).value,resolveBursts(samples,16000,true).value],
 resolveBursts(samples,16000).value===null]
})
console.log(JSON.stringify(r))
"""
predictions=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],input=json.dumps(trials).encode()))
if len(predictions)!=len(targets):raise RuntimeError('Short return')
scores={}
for (target,group),readings in zip(targets,predictions):
    a=scores.setdefault(group,dict(n=0,relative=0,selective=0,continuous=0,unknownAudioAbstains=0))
    a['n']+=1
    a['unknownAudioAbstains']+=readings[3]
    for j,key in enumerate(['relative','selective','continuous']):a[key]+=readings[j]==target
if len(sys.argv)>1:
    d=Path(sys.argv[1]);d.mkdir(exist_ok=True)
    def chunk(key,data):return struct.pack('>I',len(data))+key+data+struct.pack('>I',zlib.crc32(key+data))
    header=chunk(b'IHDR',struct.pack('>IIBBBBB',90,50,8,6,0,0,0))
    rgba=frame(1,170)
    raw=b''.join(b'\0'+rgba[i:i+360] for i in range(0,len(rgba),360))
    (d/'test.png').write_bytes(b'\x89PNG\r\n\x1a\n'+header+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))
    with wave.open(str(d/'test.wav'),'wb') as out:
        out.setparams((1,2,16000,0,'NONE',''))
        out.writeframes(recording(1,1500,1500))
print(json.dumps(scores,indent=2))
