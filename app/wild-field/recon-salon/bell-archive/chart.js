import {range,bit,partition} from '../../../engine/recon-salon-v3/bell-archive/field.js'
const tau=Math.PI*2
const point=(a,r)=>[320+Math.sin(a)*r,224-Math.cos(a)*r]
const path=(d,stroke,width=1,extra='')=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${extra}/>`
const line=(a,b,c,w=1)=>path('M'+a+'L'+b,c,w)
const circle=(x,y,r,c,fill='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}"/>`
export const folio=i=>String(i+1).padStart(2,'0')
export function chart(q,s,pin,peek) {
  const ids=range(q.prior.length),N=ids.length
  const phi=i=>tau*(i+.5)/N
  const ops=q.ops.filter(o=>!o.suspect)
  const tide=q.ops.find(o=>o.key===peek)
  const alive=i=>s.ids.includes(i)
  const active='#96dfc7',dim='#345557',gold='#f4c37b'
  let drawing=range(4).map(j=>circle(320,224,66+j*37,dim)).join('')
  for(let k=0;k<120;k++){
    const a=tau*k/120
    drawing+=line(point(a,k%5?206:202),point(a,210),k%5?dim:'#9bb6ac')
  }
  for(const i of ids){
    const a=phi(i)
    drawing+=line(point(a,54),point(a,200),alive(i)?'#54867b':dim)
    for(let j=0;j<q.axes.length;j++) {
      const [x,y]=point(a,76+j*23)
      drawing+=circle(x,y,5,alive(i)?active:dim,bit(i,j)?alive(i)?active:dim:'#0a262c')
    }
  }
  // Each contour interpolates the support function of the proposed observation cell.
  const groups=tide?partition(s.ids,i=>tide.values[i]):[[0,s.ids]]
  for(const [v,g] of groups) {
    const hue=tide?(v%2?gold:active):active
    for(let k=0;k<10;k++){
      const points=range(241).map(j=>{
        const a=tau*j/240
        const weight=g.length?Math.max(...g.map(i=>Math.cos(a-phi(i)))):0
        return point(a,40+k*2+(103+k*2)*Math.max(0,weight)**(N*.9))
      })
      drawing+=path('M'+points.map(p=>p.map(x=>x.toFixed(1))).join('L')+'Z',hue,k===9?1.5:.8,'opacity="'+(k===9?.88:.29)+'"')
    }
  }
  drawing+=circle(320,224,47,dim,'#0a262c')
  drawing+=`<text x="320" y="231" text-anchor="middle" style="font:36px var(--serif);fill:#f5ebd5">${s.ids.length}</text><text x="320" y="248" text-anchor="middle" style="font-size:10px">VIABLE</text>`
  const r=195
  for(const i of ids) {
    const [x,y]=point(phi(i),r)
    const c=pin===i?gold:alive(i)?active:dim
    drawing+=`<g data-world="${i}" class="world" role="button" tabindex="0" aria-label="World ${folio(i)}, ${alive(i)?'compatible':'excluded'}" aria-pressed="${pin===i}">${circle(x,y,24,c,pin===i?'#77532f':'#0a262c')}<text x="${x}" y="${y+6}" text-anchor="middle" style="${alive(i)?'':'fill:#87a09b;text-decoration:line-through'}">${folio(i)}</text></g>`
  }
  for(const [j,o] of ops.entries()){
    const x=j%2?597:43,y=125+Math.floor(j/2)*65
    const c=s.used.includes(o.key)?gold:s.budget>=o.cost&&(!o.after||s.used.includes(o.after))?active:dim
    drawing+=line([x,y],[j%2?530:110,y],dim)+circle(x,y,6,c,c)+`<text x="${x}" y="${y+23}" text-anchor="middle">${j+1} / ${o.cost}</text>`
  }
  return `<svg id="map" viewBox="0 0 640 448" aria-label="Compatible worlds in observation space" role="group"><g id="dial">${path('M320,13 L324,26 L320,22 L316,26 Z',gold,2)}</g>${drawing}</svg>`
}
export function braid(frames,n) {
  const x=k=>40+480*k/Math.max(1,frames.length-1)
  const y=(k,i)=>34+190*(frames[k].ids.indexOf(i)+.5)/Math.max(1,frames[k].ids.length)
  let d=''
  frames.forEach((frame,k)=>{
    d+=`<text x="${x(k)}" y="20" text-anchor="middle">${k} · ${frame.ids.length}</text>`
    for(const i of frame.ids){
      d+=circle(x(k),y(k,i),3,'#98e6cf','#98e6cf')
      if(!frames[k+1])continue
      const m=(x(k)+x(k+1))/2
      const alive=frames[k+1].ids.includes(i)
      d+=alive?path(`M${x(k)} ${y(k,i)} C${m} ${y(k,i)},${m} ${y(k+1,i)},${x(k+1)} ${y(k+1,i)}`,'#98e6cf',1.5):path(`M${x(k)} ${y(k,i)} L${m} ${y(k,i)}`,'#ff9b82',2,'stroke-dasharray="3 3"')
    }
  })
  return `<svg class="chart" role="img" aria-label="Survival by acquisition, ${n} initial worlds, ${frames.at(-1).ids.length} remain" viewBox="0 0 560 235">${d}</svg>`
}
