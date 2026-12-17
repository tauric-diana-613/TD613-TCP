// The rosette is a level-set plot of the categorical forecast. Each lobe is
// one possible reading. Each vessel is an admissible world. Rotation is cosmetic.
const tau=Math.PI*2
export function atlas(canvas,groups,weights,select,etch,focus=[]){
  const ctx=canvas.getContext('2d')
  if(!ctx)return null
  const n=groups.length,d=760,C=d/2,points=[],curves=[]
  canvas.width=canvas.height=d
  const ink='#f5d498',jade='#7ad3bf'
  function pt(x,y,a,r){return [x+r*Math.cos(a),y+r*Math.sin(a)]}
  function path(v,color,width=1){
    ctx.beginPath()
    v.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
  }
  function word(x,y,s,size,color){
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=size+'px "JetBrains Mono", monospace';ctx.fillText(s,x,y)
  }
  function disc(x,y,r,stroke,fill){
    ctx.beginPath();ctx.arc(x,y,r,0,tau)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    ctx.strokeStyle=stroke;ctx.stroke()
  }
  function seq(n,f){return Array.from({length:n},(_,i)=>f(i))}
  const count=groups.reduce((v,[,g])=>v+g.length,0)
  const ring=n===1?0:n<4?151:204
  const big=n<8
  const hosts=groups.map(([v,g],k)=>{
    const theta=tau*(k/n-.5)
    let [x,y]=pt(C,C,theta,ring)
    if(!big){x=C+((k%6)-2.5)*82;y=C+(Math.floor(k/6)-(Math.ceil(n/6)-1)/2)*82}
    const radius=n===1?244:n===2?141:n<4?113:n<8?Math.min(98,563/n):36
    return {x,y,v,g,radius,k}
  })
  function chart(){
    ctx.fillStyle='#081f28';ctx.fillRect(0,0,d,d)
    for(let j=0;j<360;j++){
      const a=tau*j/360
      path([pt(C,C,a,339),pt(C,C,a,j%10?346:357)],j%10?'#54797b':ink,j%10?1:2)
      if(j%30===0)path([pt(C,C,a,35),pt(C,C,a,335)],'#21424a')
    }
    for(let r=38;r<=335;r+=37)disc(C,C,r,'#1d4048')
    disc(C,C,338,'#b69f73')
    disc(C,C,363,'#57767a')
    for(let j=0;j<4;j++)word(...pt(C,C,tau*j/4,321),['0°','90°','180°','270°'][j],15,ink)
    if(!etch)for(let i=-46;i<=46;i++){
      const y=i*6.6,span=Math.sqrt(310**2-y*y)
      path(seq(121,j=>{
        const x=(j/60-1)*span
        const lift=hosts.reduce((q,h)=>q+Math.exp(-((x+C-h.x)**2+(y+C-h.y)**2)/(h.radius**2))*(h.g.length/count),0)
        return [C+x,C+y+lift*(24*Math.sin(x/41)+21*Math.sin(y/45))+3*Math.sin(x/38+i*.28)]
      }),'#42696e',.8)
    }
    for(const {x,y,v,g,radius:r,k} of hosts){
      const hue=k%2?ink:jade
      const freq=3+g.length%6,phase=v*.45
      for(let j=etch?2:21;j>=1;j--){
        const f=j/(etch?2:21)
        const p=seq(145,t=>{
          const a=t/144*tau
          return pt(x,y,a,r*f*(1+.096*Math.sin(a*freq+phase+f*3)+.058*Math.sin(a*7-f*5)))
        })
        path(p,hue+(etch?'bd':j%4?'71':'df'),j%4?1.1:2)
        if(j===(etch?2:21)){ctx.fillStyle=k%2?'#41382b':'#103d43';ctx.fill()}
      }
      if(big){disc(x,y,31,hue,'#081f28');word(x,y,String(v),25,hue)}
      g.forEach((id,i)=>{
        const a=tau*(i/g.length-.25),rank=g.length>12?i%2:0
        const [u,w]=pt(x,y,a,big?r*(rank?.48:.75):g.length===1?0:r*.62)
        const rr=Math.min(big?24:16,14+Math.log2(1+weights[id]),r*2.2/g.length+6)
        points.push({u,w,id})
        disc(u,w,rr+2,hue,focus.includes(id)?hue:'#081f28')
        word(u,w,String(id+1),rr+2,focus.includes(id)?'#081f28':'#fff7da')
      })
      curves.push({x,y,r})
    }
  }
  chart()
  const base=ctx.getImageData(0,0,d,d)
  let frame=0,stopped=true
  function animate(t){
    ctx.putImageData(base,0,0)
    curves.forEach(({x,y,r},k)=>{
      const a=t/6900+k
      path(seq(20,j=>pt(x,y,a+j/82,r*1.12)),k%2?ink:jade,3)
    })
    if(!stopped)frame=requestAnimationFrame(animate)
  }
  canvas.onclick=e=>{
    const r=canvas.getBoundingClientRect()
    const dist=({u,w})=>Math.hypot(u-(e.clientX-r.left)*d/r.width,w-(e.clientY-r.top)*d/r.height)
    const nearest=points.sort((a,b)=>dist(a)-dist(b))[0]
    if(nearest&&dist(nearest)<32)select(nearest.id)
  }
  function motion(rest){
    stopped=rest||etch||document.hidden
    cancelAnimationFrame(frame)
    if(stopped)ctx.putImageData(base,0,0)
    else frame=requestAnimationFrame(animate)
  }
  return {motion,close(){stopped=true;cancelAnimationFrame(frame)}}
}

// The same ordered history determines the geometry and the table. No hidden
// world, future response or candidate likelihood enters the drawing.
export function passage(c,s){
  const width=950,height=285,left=34
  const layers=[{ids:c.worlds.map((_,i)=>i),id:'start'},...s.frames]
  const step=(width-left*2)/Math.max(1,layers.length-1)
  const y=(ids,i)=>38+(height-80)*(ids.indexOf(i)+.5)/ids.length
  let paths='',labels=''
  layers.forEach((layer,j)=>{
    const x=left+step*j,next=layers[j+1],suspect=layer.quality==='suspect'
    const stroke=suspect?'#ffaa91':layer.quality==='copy'?'#d0b38b':'#91d6c9'
    labels+=`<g transform="translate(${x} 0)"><path d="M0 28 V250" stroke="${stroke}" opacity=".45" ${suspect?'stroke-dasharray="3 4"':''}/><text y="17">${j}</text><text y="274">${layer.ids.length}</text></g>`
    for(const id of layer.ids){
      const a=y(layer.ids,id)
      labels+=`<circle cx="${x}" cy="${a}" r="3" fill="${stroke}"/>`
      if(!next)continue
      const survive=next.ids.includes(id),b=survive?y(next.ids,id):a
      const z=survive?x+step:x+step*.77
      paths+=`<path d="M${x} ${a} C${x+.48*step} ${a} ${x+.52*step} ${b} ${z} ${b}" fill="none" stroke="${survive?id%2?'#e7bb79':'#72c8c1':'#e18874'}" opacity="${survive?.85:.54}" stroke-width="${survive?1.75:1}" ${survive?'':'stroke-dasharray="5 3"'}/>`
    }
  })
  return `<div class="scroll"><svg width="100%" style="min-width:480px" viewBox="0 0 ${width} ${height}" role="img" aria-label="Ordered hypothesis trails by turn. ${layers.map(f=>f.ids.length).join(', ')} routes remain."><g fill="#f4e3bf" font-size="17" text-anchor="middle">${paths}${labels}</g></svg></div>`
}
