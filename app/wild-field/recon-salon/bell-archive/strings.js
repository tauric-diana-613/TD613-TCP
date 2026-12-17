// Parametric ruled surfaces. Each strand family represents one latent assignment.
// The same coefficient vector drives the fallback line integral and the GPU surface.
import {bit,range} from '../../../engine/recon-salon-v3/bell-archive/field.js'
const tau=2*Math.PI
const polar=(a,r)=>[400+Math.sin(a)*r,400-Math.cos(a)*r]
export function plateMarkup(q,s,pin){
  const N=q.prior.length
  const ticks=range(180).map(i=>{
    const angle=i*tau/180,major=i%5===0
    return 'M'+polar(angle,major?333:338).join(' ')+' L'+polar(angle,344).join(' ')
  }).join(' ')
  const points=range(N).map(i=>{
    const [x,y]=polar(tau*(i+.5)/N,346)
    const alive=s.ids.includes(i),n=String(i+1).padStart(2,'0')
    return `<button class="station ${alive?'':'cut'}" style="left:${x/8}%;top:${y/8}%" data-world="${i}" aria-label="World ${n}, ${alive?'compatible':'excluded'}" aria-pressed="${i===pin}">${n}</button>`
  }).join('')
  return `<div id="map" class="armillary">
    <svg class="graticule" aria-hidden="true" viewBox="0 0 800 800" fill="none">
      <circle cx="400" cy="400" r="324"/><circle cx="400" cy="400" r="352"/>
      <path d="${ticks}"/><path opacity=".4" d="M0 400H800M400 0V800M134 134L666 666M666 134L134 666" stroke-dasharray="2 7"/>
      <g id="dial" stroke="#f5ce84"><path d="M400 36l-5 -14 5 3 5 -3ZM400 764l5 14-5 -3-5 3Z"/></g>
    </svg>
    <canvas id="silk" aria-hidden="true"></canvas>
    <div class="hub"><span>${String(s.ids.length).padStart(2,'0')}</span><small>viable</small></div>${points}
    </div>`
}

const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec2 uv;
uniform vec4 coeff;
uniform vec4 mode;
uniform vec3 view;
out vec3 coord;
out vec2 strip;
out float varyingPhase;
vec3 at(float a,float w) {
  float frequency=coeff.x, p=coeff.y, zmin=mode.z;
  float b=frequency*a+p+view.x;
  float shift=coeff.w*.2*sin(3.*a-p);
  float wobble=sin(b+shift+.78*w);
  float polar=a+.085*w+.055*wobble;
  float twist=2.*a-p+.45*sin(b)+view.x*.29;
  float radius=.543+.126*cos(b+.42*w)+.042*coeff.z*sin((frequency-1.)*a+p)
    +(.115*w+.014*cos(8.*w+twist))*cos(twist)+mode.w*.056;
  float depth=.232*wobble+.175*w*sin(twist)+zmin*.10+.06*sin(a+p);
  vec3 pos=vec3(sin(polar)*radius,cos(polar)*radius,depth);
  float rot=view.y;
  pos.xy=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*pos.xy;
  pos.yz=mat2(cos(view.z),sin(view.z),-sin(view.z),cos(view.z))*pos.yz;
  return pos;
}
void main(){
  strip=uv;
  coord=at(uv.x,uv.y);
  varyingPhase=coeff.y;
  gl_Position=vec4(coord.xy*mode.x,-coord.z,1.-.195*coord.z);
}`
const fragment=`#version 300 es
precision highp float;
in vec3 coord;
in vec2 strip;
in float varyingPhase;
uniform vec3 tint;
uniform vec4 mode;
out vec4 outColor;
void main(){
  vec3 norm=normalize(cross(dFdx(coord),dFdy(coord)));
  if(norm.z<0.) norm=-norm;
  vec3 l=normalize(vec3(-.5,.72,.9));
  float spec=pow(abs(dot(norm,l)),21.);
  float sparkle=pow(abs(dot(norm,normalize(vec3(.77,-.45,.74)))),27.);
  float fres=pow(1.-abs(norm.z),2.);
  float strands=strip.y*59.+.33*sin(17.*strip.x+varyingPhase);
  float thread=.5+.5*cos(strands);
  float visible=1.-smoothstep(1.8,4.7,fwidth(strands));
  float silk=mix(.82,.52+.48*pow(thread,.7),visible);
  float twist=.75+.25*cos(strip.y*5.+strip.x*3.);
  float light=clamp(.75+coord.z*.96,.21,1.5)*(.71+.43*dot(norm,l));
  vec3 warm=vec3(1.,.865,.61);
  vec3 c=tint*(light*silk*twist+fres*.46)+.013;
  c+=mix(tint,vec3(1.),.47)*(spec+.61*sparkle)*(.4+thread*.77);
  float edge=1.-smoothstep(.005,.027+fwidth(strip.y),1.-abs(strip.y));
  c+=warm*(edge*.77+fres*.13);
  float stitch=smoothstep(.94,1.,cos(strip.y*31.42))*(1.-smoothstep(1.2,3.,fwidth(strip.y)*31.42));
  c+=mix(tint,warm,.6)*stitch*.4;
  c=mix(vec3(.027,.05,.102),c,mode.y);
  outColor=vec4(c,1.);
}`
const palette=[[.23,.66,1.12],[1.25,.46,.19],[.24,.91,.83],[1.06,.81,.47],[.44,.75,1],[.96,.45,.33]]
function surface(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:'low-power'})
  if(!gl)return null
  const program=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const s=gl.createShader(type)
    gl.shaderSource(s,source);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(program,s);gl.deleteShader(s)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
  const points=[]
  for(let i=0;i<=320;i++)for(let j=0;j<=16;j++)points.push(tau*i/320,j/8-1)
  const triangles=[]
  for(let i=0;i<320;i++)for(let j=0;j<16;j++){
    const k=i*17+j
    triangles.push(k,k+17,k+1,k+1,k+17,k+18)
  }
  const pos=gl.createBuffer(),idx=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,pos);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW)
  const loc=Object.fromEntries(['tint','mode','view','coeff'].map(k=>[k,gl.getUniformLocation(program,k)]))
  return {draw(bands,view){
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform3fv(loc.view,view)
    for(const b of bands){
      gl.uniform3fv(loc.tint,b.tint);gl.uniform4fv(loc.mode,b.mode);gl.uniform4fv(loc.coeff,b.coeff)
      gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0)
    }
  },close(){
    gl.deleteBuffer(pos);gl.deleteBuffer(idx);gl.deleteProgram(program)
  }}
}

function etched(canvas){
  const ctx=canvas.getContext('2d')
  return {draw(bands,[t,yaw,tilt]){
    if(!ctx)return
    const r=canvas.width/2
    ctx.setTransform(r,0,0,r,r,r);ctx.clearRect(-1,-1,2,2)
    ctx.lineWidth=1.3/r
    for(const {coeff:[freq,p,k,d],mode:[zoom,fade,z,lift],tint} of bands){
      for(let j=-12;j<=12;j++){
        const w=j/12
        ctx.strokeStyle='rgba('+tint.map(x=>Math.min(255,Math.round(x*255))).join(',')+','+fade*(Math.abs(j)===12?.92:.56)+')'
        ctx.beginPath()
        for(let i=0;i<=192;i++){
          const a=tau*i/192,b=freq*a+p+t,twist=2*a-p+.45*Math.sin(b)+t*.29
          const wave=Math.sin(b+d*.2*Math.sin(3*a-p)+.78*w)
          const angle=a+.085*w+.055*wave-yaw
          const radius=.543+.126*Math.cos(b+.42*w)+.042*k*Math.sin((freq-1)*a+p)+(.115*w+.014*Math.cos(8*w+twist))*Math.cos(twist)+lift*.056
          const depth=.232*wave+.175*w*Math.sin(twist)+z*.10+.06*Math.sin(a+p)
          const y=Math.cos(angle)*radius
          const scale=zoom/(1-.195*(depth*Math.cos(tilt)+y*Math.sin(tilt)))
          ctx.lineTo(scale*Math.sin(angle)*radius,-scale*(y*Math.cos(tilt)-depth*Math.sin(tilt)))
        }
        ctx.stroke()
      }
    }
  },close(){}}
}
let yaw=0,tilt=.26,zoom=1,phase=0,shared=null
export function strings(q,state,pin,probe,fallback=false){
  const host=document.querySelector('#map')
  let canvas=host.querySelector('canvas')
  // Reuse the WebGL context when the DOM re-renders a reading.
  if(shared&&!fallback){canvas.replaceWith(shared);canvas=shared}
  let engine
  try{engine=fallback?null:surface(canvas)}catch{engine=null}
  if(!engine){
    const replacement=document.createElement('canvas')
    replacement.id='silk';replacement.setAttribute('aria-hidden','true')
    canvas.replaceWith(replacement);canvas=replacement;engine=etched(canvas);host.dataset.renderer='engraving'
  }else{shared=canvas;host.dataset.renderer='webgl2'}
  let current=probe,rest=false,frame=0,last=0,drag=null,off=false
  const live=new Set(state.ids)
  function paint(){
    if(off)return
    const w=Math.round(Math.min(1350,Math.max(1,host.clientWidth)*Math.min(2,devicePixelRatio||1)))
    if(w!==canvas.width){canvas.width=w;canvas.height=w}
    const channel=q.ops.find(o=>o.key===current)
    const bands=range(q.prior.length).filter(i=>live.has(i)).map(i=>{
      const p=channel?channel.values[i]:0,picked=i===pin
      const act=pin===null||picked||!live.has(pin)
      const b=q.axes.map((_,j)=>2*bit(i,j)-1)
      const c=channel?palette[p%palette.length]:palette[i%palette.length]
      return {coeff:[q.axes.length+1,tau*(i+.5)/q.prior.length,b[0],b[1]??1],
        mode:[zoom,act?1:.32,channel?2*(p%2)-1:0,picked?1:0],tint:c}
    })
    engine.draw(bands,[phase,yaw,tilt])
    host.querySelector('#dial')?.setAttribute('transform','rotate('+(phase*180/Math.PI)+' 400 400)')
  }
  function animate(now){
    if(rest||off||document.hidden)return
    if(!last)last=now
    if(now-last>=(host.dataset.renderer==='webgl2'?30:65)){
      phase+=Math.min(now-last,80)*.00029
      last=now;paint()
    }
    frame=requestAnimationFrame(animate)
  }
  function motion(value){
    rest=value;cancelAnimationFrame(frame);last=0
    if(!rest&&!off&&!document.hidden)frame=requestAnimationFrame(animate)
  }
  function change(a,b,z){
    yaw+=a;tilt=Math.max(-1.25,Math.min(1.25,tilt+b));zoom=Math.max(.65,Math.min(1.18,zoom*z));paint()
  }
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{if(!drag)return;change((e.clientX-drag[0])*.009,(e.clientY-drag[1])*.009,1);drag=[e.clientX,e.clientY]}
  canvas.onlostpointercapture=()=>{drag=null}
  const resize=new ResizeObserver(paint)
  resize.observe(host)
  paint()
  return {motion,preview(key){current=key;paint()},change,close(){
    off=true;cancelAnimationFrame(frame);resize.disconnect();canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=null;engine.close()
  }}
}
