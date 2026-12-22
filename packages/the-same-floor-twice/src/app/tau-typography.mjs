/**
 * ◆ SUCCESSOR · `tau-typography.mjs` — Applying *The Same Floor Twice* to Typography
 *
 * Refuses inert system-fallback typography and static form labels by routing the
 * exhibition's living letterforms directly through the exact Z[τ] Penrose floor state,
 * Antigravity Phoenix's `computePhasonicInterference(u, γ)`, and Atlas holonomy return:
 *
 *   1. Golden-ratio modular scale (`τ = 1.6180339887...`) and variable-axis weight
 *      modulation (`Syne` 500..800, `Cormorant Garamond` 400..700 + italic).
 *   2. Individual `.tau-glyph` optical micro-levitation and tracking driven by live
 *      phason shift σ and interference wave H(u, γ).
 *   3. Same Baseline Twice + Kintsugi Letter Scars: when a closed phason loop returns
 *      to exact SHA-256 origin (`HOLD_DISTINCT_HISTORY_NOT_ERASED`), every glyph settles
 *      back onto `translateY(0)` while retaining molten-gold/teal kintsugi baseline ticks
 *      under every glyph bucket that witnessed a boundary flip.
 *   4. Impossible Typographic Regimes:
 *        - `INCLUDE_ALL` (Supernova) → chromatic ghost double-exposure letterforms.
 *        - `EXCLUDE_ALL` (Abyss)     → hollow gold-stroked outline letterforms exposing
 *                                       the caustic cosmos through the ink.
 *        - `Rest (𝄐)` (Still)        → instant serene zero-motion lock without penalty.
 */
import { computePhasonicInterference } from '../../antecedent/td613-rendering-apparatus-vi-v1/apparatus/phasonic/design-grammar.mjs';
import * as TG from '../tau-gate/index.mjs';

// Native browser variable-font rendering, with layout-independent explicit advances.
function makeTitleRaster(title, run, glyphs, words) {
  const canvas = document.createElement('canvas');
  canvas.className = 'tau-title-raster';
  canvas.dataset.spritePolicy='NATIVE_DEMAND_ONLY';
  let lightStrategy=false;
  canvas.setAttribute('aria-hidden','true');
  const scars = document.createElement('span');
  scars.className = 'tau-native-scars';
  scars.setAttribute('aria-hidden','true');
  run.append(canvas,scars);
  const ctx=canvas.getContext('2d');
  const metricCanvas=document.createElement('canvas');metricCanvas.hidden=true;run.append(metricCanvas);const metricCtx=metricCanvas.getContext('2d');const fastMetricCtx=document.createElement('canvas').getContext('2d');let fastMetrics=null,metricStyleKey='';
  if(!ctx) {canvas.remove();scars.remove();return null;}
  const scarEls=glyphs.map(()=>{const el=document.createElement('span');el.className='tau-glyph tau-scar-proxy';el.setAttribute('aria-hidden','true');el.hidden=true;scars.appendChild(el);return el;});
  let scarLifts=[];
  const scarState=glyphs.map(()=>({visible:null,width:null,height:null,transform:null}));
  const pad=24, cache=new Map(), sprites=new Map();
  // The embedded font assets are the sole worker inputs; no network retrieval.
  // The browser-native path remains authoritative if the worker is unavailable
  // or its measurements fail the exact local admission checks.
  let fontsReady=false,destroyed=false,metricWorker=null,workerDisabled=false;
  let metricEpoch=0,metricRequest='',metricTable=null,workerHits=0,nativeMisses=0;
  let warmPending=false,warmDisabled=false,warmHits=0,warmAdmitted=0,warmVerified='',warmWeights=[];
  const metricChars=[...new Set(glyphs.map(g=>typeof g==='string'?g:g.textContent))]
    .filter(ch=>typeof ch==='string'&&/^[\x20-\x7e]$/.test(ch)).slice(0,64);
  const metricIndices=new Map(metricChars.map((ch,i)=>[ch,i]));
  function metricWorkerMain(){
    const mc=new OffscreenCanvas(1,1).getContext('2d');
    let fontLoad=null;
    self.onmessage=async({data:d})=>{
      try{
        if(!fontLoad){
          fontLoad=(async()=>{
            for(const f of d.faces){
              const b64=f.src.match(/base64,([A-Za-z0-9+/=]+)/)?.[1];
              if(!b64)throw new Error('EMBEDDED_FONT_REQUIRED');
              const raw=Uint8Array.from(atob(b64),s=>s.charCodeAt(0));
              const face=new FontFace(f.family,raw.buffer,{weight:f.weight,style:f.style,unicodeRange:f.unicodeRange});
              await face.load();self.fonts.add(face);
            }
          })();
        }
        await fontLoad;
        if(d.kind==='sprites'){
          const {size,family,line,dpr,color}=d.style, margin=5;
          const scratch=new OffscreenCanvas(1,1), entries=[];
          try{
            for(const x of d.requests){
              const w=Math.ceil(x.advance+margin*2+4),h=Math.ceil(line+margin*2+4);
              const cw=Math.ceil(w*dpr),ch=Math.ceil(h*dpr);
              if(scratch.width!==cw)scratch.width=cw;
              if(scratch.height!==ch)scratch.height=ch;
              const p=scratch.getContext('2d');
              p.setTransform(dpr,0,0,dpr,0,0);p.font=x.weight+' '+size+'px '+family;
              p.textBaseline='alphabetic';p.textAlign='left';p.fillStyle=color;
              p.fillText(x.ch,margin,margin+x.baseline);
              entries.push({...x,canvas:scratch.transferToImageBitmap(),w:cw/dpr,h:ch/dpr,margin,bytes:cw*ch*4});
            }
            self.postMessage({id:d.id,kind:'sprites',color,entries},entries.map(x=>x.canvas));
          }catch(e){for(const x of entries)x.canvas.close();throw e;}
          return;
        }
        const {size,family,spacing}=d.style;
        mc.letterSpacing=spacing==='normal'?'0px':spacing;
        const out=new Float64Array(401*d.chars.length*3);
        let k=0;
        for(let w=400;w<=800;w++){
          mc.font=w+' '+size+'px '+family;
          for(const ch of d.chars){
            const m=mc.measureText(ch);
            out[k++]=m.width;out[k++]=m.fontBoundingBoxAscent;out[k++]=m.fontBoundingBoxDescent;
          }
        }
        self.postMessage({id:d.id,table:out},[out.buffer]);
      }catch(e){self.postMessage({id:d.id,kind:d.kind,error:String(e)});}
    };
  }
  function metricState(value){
    if(canvas.dataset.metricCache!==value)canvas.dataset.metricCache=value;
  }
  function invalidateMetricWorker(){
    ++metricEpoch;metricRequest='';metricTable=null;warmPending=false;warmWeights=[];warmVerified='';metricState(workerDisabled?'FALLBACK':'COLD');
  }
  function disableMetricWorker(){
    workerDisabled=true;metricTable=null;warmPending=false;metricWorker?.terminate();metricWorker=null;metricState('FALLBACK');
  }
  function embeddedFaces(){
    const out=[];
    for(const sheet of document.styleSheets){
      let rules;try{rules=sheet.cssRules;}catch{continue;}
      for(const rule of rules){
        if(rule.type!==CSSRule.FONT_FACE_RULE)continue;
        const x=rule.style,family=x.fontFamily.replace(/^['"]|['"]$/g,'');
        if(!['Syne','Cormorant Garamond'].includes(family))continue;
        const src=x.getPropertyValue('src');
        if(!/base64,[A-Za-z0-9+/=]+/.test(src))continue;
        out.push({family,src,weight:x.fontWeight,style:x.fontStyle,unicodeRange:x.getPropertyValue('unicode-range')});
      }
    }
    return out;
  }
  function tableOffset(ch,weight){
    const i=metricIndices.get(ch);
    return i===undefined||!Number.isInteger(weight)||weight<400||weight>800?-1:((weight-400)*metricChars.length+i)*3;
  }
  function admitMetricTable(d){
    if(destroyed||d.id!==metricEpoch)return;
    if(d.error||!(d.table instanceof Float64Array)||d.table.length!==401*metricChars.length*3){disableMetricWorker();return;}
    const t=d.table;
    // Reject non-finite, altered or stale results. Compare exact attached
    // native widths and font bounding boxes for every admitted character
    // at the lower, central and upper axis points, and all already-used keys.
    for(const n of t)if(!Number.isFinite(n)){disableMetricWorker();return;}
    for(const weight of [400,650,800]){
      metricCtx.font=weight+' '+style.size+'px '+style.family;
      for(const ch of metricChars){
        const i=tableOffset(ch,weight),m=metricCtx.measureText(ch);
        if(m.width!==t[i]||m.fontBoundingBoxAscent!==t[i+1]||m.fontBoundingBoxDescent!==t[i+2]){disableMetricWorker();return;}
      }
    }
    for(const [key,m] of cache){
      const at=key.lastIndexOf('|'),i=tableOffset(key.slice(0,at),Number(key.slice(at+1)));
      if(i>=0&&(m.advance!==t[i]||m.baseline!==style.line/2+(t[i+1]-t[i+2])/2)){disableMetricWorker();return;}
    }
    metricTable=t;metricState('WORKER_EXACT');
  }
  function scheduleMetricWorker(){
    if(!fontsReady||destroyed||workerDisabled||!style||!metricChars.length||metricRequest===metricStyleKey)return;
    metricRequest=metricStyleKey;
    const id=metricEpoch,requestStyle={size:style.size,family:style.family,spacing:style.spacing};
    metricState('WARMING');
    document.fonts.load('650 '+requestStyle.size+'px '+requestStyle.family,metricChars.join('')).then(()=>{
      if(destroyed||workerDisabled||id!==metricEpoch)return;
      let faces;
      try{
        if(!metricWorker){
          if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function'){disableMetricWorker();return;}
          faces=embeddedFaces();if(!faces.length){disableMetricWorker();return;}
          const url=URL.createObjectURL(new Blob(['('+metricWorkerMain.toString()+')()'],{type:'application/javascript'}));
          try{metricWorker=new Worker(url);}finally{URL.revokeObjectURL(url);}
          metricWorker.onmessage=e=>e.data.kind==='sprites'?admitWarmSprites(e.data):admitMetricTable(e.data);
          metricWorker.onerror=()=>disableMetricWorker();
        }
        metricWorker.postMessage({id,faces,style:requestStyle,chars:metricChars});
      }catch{disableMetricWorker();}
    }).catch(()=>disableMetricWorker());
  }
  function metricStatus(){return {state:canvas.dataset.metricCache||'COLD',workerHits,nativeMisses,warmHits,warmAdmitted,warmPending,warmDisabled,rasterPaints,rasterReuses,spritePolicy:canvas.dataset.spritePolicy};}
  function setLightStrategy(next){
    next=Boolean(next);if(next===lightStrategy)return;
    lightStrategy=next;
    canvas.dataset.spritePolicy=next?'RELEASED_WORKER_ASSISTED':'NATIVE_DEMAND_ONLY';
    warmWeights=[];
  }
  function scheduleWarmSprites(items,regime){
    if(!lightStrategy)return;
    const previous=warmWeights;warmWeights=items.map(g=>g.weight);
    if(!metricTable||!metricWorker||!bitmapCapable||warmPending||warmDisabled||!dims||regime==='ABYSS'||regime==='SUPERNOVA')return;
    const requests=new Map(), color=style.color;
    const enqueue=(g,weight)=>{
      const i=tableOffset(g.ch,weight),key=g.ch+'|'+weight+'|'+color;
      if(i<0||sprites.has(key)||requests.has(key)||requests.size>=48)return;
      requests.set(key,{key,ch:g.ch,weight,advance:metricTable[i],baseline:style.line/2+(metricTable[i+1]-metricTable[i+2])/2});
    };
    // Native rendering remains synchronous. Speculative work uses only exact
    // integer axis values; it never changes the optical trajectory or draw time.
    for(const g of items)enqueue(g,g.weight);
    for(const ahead of [1,2,3])for(let i=0;i<items.length;i++){
      const g=items[i],delta=g.weight-(previous[i]??g.weight);
      const predicted=g.weight+delta*ahead;
      enqueue(g,predicted);enqueue(g,predicted+1);enqueue(g,predicted-1);
      if(delta===0){enqueue(g,g.weight+ahead);enqueue(g,g.weight-ahead);}
    }
    if(!requests.size)return;
    warmPending=true;
    try{metricWorker.postMessage({id:metricEpoch,kind:'sprites',requests:[...requests.values()],style:{size:style.size,family:style.family,line:style.line,dpr:dims.dpr,color}});}
    catch{warmPending=false;warmDisabled=true;}
  }
  function admitWarmSprites(d){
    const entries=d.entries||[];
    const discard=()=>{for(const x of entries)x.canvas?.close();};
    if(destroyed||d.id!==metricEpoch){discard();return;}
    warmPending=false;
    if(!lightStrategy){discard();return;}
    if(d.error||warmDisabled||!style||d.color!==style.color){discard();if(d.error)warmDisabled=true;return;}
    if(!entries.length)return;
    // Check the actual browser raster path before admitting this style/color.
    // The independent witness also compares warmed output pixels in every regime.
    const epochColor=metricStyleKey+'|'+d.color;
    if(warmVerified!==epochColor){
      const x=entries[0], q=makeNativeSprite(x,{advance:x.advance,baseline:x.baseline},d.color);
      let exact=false;
      try{
        const probe=new OffscreenCanvas(q.canvas.width,q.canvas.height);
        const p=probe.getContext('2d',{willReadFrequently:true});
        const pixels=b=>{p.clearRect(0,0,probe.width,probe.height);p.drawImage(b,0,0);return p.getImageData(0,0,probe.width,probe.height).data;};
        const a=pixels(q.canvas),b=pixels(x.canvas);
        exact=q.canvas.width===x.canvas.width&&q.canvas.height===x.canvas.height&&a.every((v,i)=>v===b[i]);
      }catch{}finally{q.canvas.close?.();}
      if(!exact){warmDisabled=true;discard();return;}
      warmVerified=epochColor;
    }
    for(const x of entries){
      if(sprites.has(x.key)){x.canvas.close();continue;}
      cacheSprite(x.key,{canvas:x.canvas,w:x.w,h:x.h,margin:x.margin,bytes:x.bytes,worker:true});warmAdmitted++;
    }
  }

  let lastRasterSignature=null,rasterPaints=0,rasterReuses=0;
  let easeNow=NaN; const easeCache=new Map();
  let spriteBytes=0; const MAX_SPRITE_BYTES=48*1024*1024;
  const bitmapCapable=typeof OffscreenCanvas==='function'&&typeof OffscreenCanvas.prototype.transferToImageBitmap==='function';
  const scratch=bitmapCapable?new OffscreenCanvas(1,1):null;
  const resetCaches=()=>{lastRasterSignature=null;cache.clear();for(const q of sprites.values())q.canvas.close?.();sprites.clear();spriteBytes=0;};
  let style=null, values=null, lastRegime='', tracking={from:.035,to:.035,start:0}, lifts=[], dirty=true, dims=null, lastDraw=-1;
  const cubic=(p,a,b)=>3*(1-p)*(1-p)*p*a+3*(1-p)*p*p*b+p*p*p;
  function eased(p,x1,y1,x2,y2){if(p<=0)return 0;if(p>=1)return 1;let lo=0,hi=1;for(let i=0;i<12;i++){const m=(lo+hi)/2;if(cubic(m,x1,x2)<p)lo=m;else hi=m;}return cubic((lo+hi)/2,y1,y2);}
  function val(v,now,d,x1,y1,x2,y2){
    if(v.from===v.to)return v.to;
    if(now!==easeNow){easeNow=now;easeCache.clear();}
    const key=d+':'+v.start;
    let q=easeCache.get(key);if(q===undefined){q=eased((now-v.start)/d,x1,y1,x2,y2);easeCache.set(key,q);}
    return v.from+(v.to-v.from)*q;
  }
  function target(v,to,now,d,x1,y1,x2,y2,still){if(v.to===to&&!still)return v;return {from:still?to:val(v,now,d,x1,y1,x2,y2),to,start:now};}
  function refresh(){const c=getComputedStyle(title), shell=title.closest('.exhibition-shell');const p=getComputedStyle(shell),r=title.getBoundingClientRect();const spacing=getComputedStyle(metricCanvas).letterSpacing;style={spacing,family:c.fontFamily,size:parseFloat(c.fontSize),line:parseFloat(c.lineHeight),color:c.color,teal:p.getPropertyValue('--teal').trim(),gold:p.getPropertyValue('--gold').trim(),wrap:c.flexWrap!=='nowrap',shadow:c.textShadow!=='none'};const dpr=Math.min(2,devicePixelRatio||1),w=Math.ceil(r.width),h=Math.ceil(r.height);const nextMetricStyle=[dpr,style.family,style.size,style.line,style.spacing].join('|');if(nextMetricStyle!==metricStyleKey){metricStyleKey=nextMetricStyle;resetCaches();fastMetrics=null;invalidateMetricWorker();if(fastMetricCtx&&'letterSpacing' in fastMetricCtx)fastMetricCtx.letterSpacing=style.spacing==='normal'?'0px':style.spacing;}const key=[w,h,nextMetricStyle,style.color,style.teal,style.gold].join('|');if(dims?.key!==key){lastRasterSignature=null;dims={key,w,h,dpr};for(const c of [canvas]){c.width=Math.ceil((w+pad*2)*dpr);c.height=Math.ceil((h+pad*2)*dpr);}dirty=true;}scheduleMetricWorker(); }
  const refreshStatic = () => {
    refresh();
    if (lastRegime === 'STILL' && dirty) { lastDraw = -1; draw(performance.now()); }
  };
  const ro=new ResizeObserver(refreshStatic);ro.observe(title);document.fonts.ready.then(()=>{if(destroyed)return;refresh();resetCaches();fastMetrics=null;invalidateMetricWorker();fontsReady=true;scheduleMetricWorker();dirty=true;});
  function set(next,now,regime,regChanged=false){if(regChanged||!style){refresh();lastDraw=-1;}const still=regime==='STILL',first=!values;const realTracking=next.rave?next.tracking:.04;tracking=first?{from:realTracking,to:realTracking,start:now}:target(tracking,realTracking,now,260,.25,.1,.25,1,still);lifts=next.items.map((g,i)=>first?{from:g.lift,to:g.lift,start:now}:target(lifts[i],g.lift,now,220,.22,1,.36,1,still));scarLifts=next.items.map((g,i)=>first?{from:g.scarLift,to:g.scarLift,start:now}:target(scarLifts[i],g.scarLift,now,220,.22,1,.36,1,still));values=next;lastRegime=regime;scheduleWarmSprites(next.items,regime);const scarRegime=next.scarRegime||regime;if(scars.dataset.scarRegime!==scarRegime)scars.dataset.scarRegime=scarRegime;dirty=true;}
  function metrics(g){const k=g.ch+'|'+g.weight;let m=cache.get(k);if(m)return m;const wi=tableOffset(g.ch,g.weight);if(metricTable&&wi>=0){m={advance:metricTable[wi],baseline:style.line/2+(metricTable[wi+1]-metricTable[wi+2])/2};cache.set(k,m);workerHits++;return m;}nativeMisses++;const font=`${g.weight} ${style.size}px ${style.family}`;let x;if(fastMetrics===null){metricCtx.font=font;x=metricCtx.measureText(g.ch);if(fastMetricCtx&&'letterSpacing' in fastMetricCtx){fastMetricCtx.font=font;const y=fastMetricCtx.measureText(g.ch);fastMetrics=x.width===y.width&&x.fontBoundingBoxAscent===y.fontBoundingBoxAscent&&x.fontBoundingBoxDescent===y.fontBoundingBoxDescent;}else fastMetrics=false;}else{const mc=fastMetrics?fastMetricCtx:metricCtx;mc.font=font;x=mc.measureText(g.ch);}m={advance:x.width,baseline:style.line/2+(x.fontBoundingBoxAscent-x.fontBoundingBoxDescent)/2};cache.set(k,m);return m;}
  function makeNativeSprite(g,m,color){const d=dims.dpr, margin=2, w=Math.ceil(m.advance+margin*2+2),h=Math.ceil(style.line+margin*2+2);const c=lightStrategy?(scratch||document.createElement('canvas')):(bitmapCapable?new OffscreenCanvas(1,1):document.createElement('canvas'));const cw=Math.ceil(w*d),ch=Math.ceil(h*d);if(c.width!==cw)c.width=cw;if(c.height!==ch)c.height=ch;const p=c.getContext('2d');p.setTransform(d,0,0,d,0,0);p.font=`${g.weight} ${style.size}px ${style.family}`;p.textBaseline='alphabetic';p.textAlign='left';p.fillStyle=color;p.fillText(g.ch,margin,margin+m.baseline);return {canvas:lightStrategy&&bitmapCapable?c.transferToImageBitmap():c,w:c.width/d,h:c.height/d,margin,bytes:c.width*c.height*4};}
  function cacheSprite(k,q){sprites.set(k,q);spriteBytes+=q.bytes;while(spriteBytes>MAX_SPRITE_BYTES&&sprites.size>1){const first=sprites.keys().next().value;spriteBytes-=sprites.get(first).bytes;sprites.get(first).canvas.close?.();sprites.delete(first);}return q;}
  function sprite(g,m,color){const k=g.ch+'|'+g.weight+'|'+color;let q=sprites.get(k);if(q){sprites.delete(k);sprites.set(k,q);if(q.worker)warmHits++;return q;}return cacheSprite(k,makeNativeSprite(g,m,color));}
  function draw(now){if(!values||!dims||(!dirty&&lastRegime==='STILL')||now-lastDraw<7)return;lastDraw=now;dirty=false;const {w,h,dpr}=dims,{size,line,color,teal,gold}=style;const space=size*.34,ls=val(tracking,now,260,.25,.1,.25,1)*size;const measured=values.items.map(metrics),still=lastRegime==='STILL';
    const advances=measured.map(m=>Math.round((m.advance+ls)*64)/64);
    const positions=values.items.map((g,i)=>still?g.lift:val(lifts[i],now,220,.22,1,.36,1));
    // Exact output key, not a coarse cadence or a visual approximation. Scar
    // proxies have their own independent interpolation and remain frame-paced.
    const signature=JSON.stringify([dims.key,lastRegime,values.items.map((g,i)=>[g.ch,g.weight,advances[i],positions[i],measured[i].baseline])]);
    const repaint=signature!==lastRasterSignature;
    if(repaint){ctx.setTransform(dpr,0,0,dpr,pad*dpr,pad*dpr);ctx.clearRect(-pad,-pad,w+pad*2,h+pad*2);ctx.textBaseline='alphabetic';ctx.textAlign='left';rasterPaints++;}else rasterReuses++;
    let x=0,y=0,idx=0;
    for(const word of words){if(word===null){if(x+space>w&&style.wrap){x=0;y+=line;}else x+=space;continue;}const widths=word.map(i=>advances[i]);const wordW=widths.reduce((a,b)=>a+b,0);if(style.wrap&&x>0&&x+wordW>w+.01){x=0;y+=line;}for(let j=0;j<word.length;j++){const i=word[j],g=values.items[i],m=measured[i],lift=positions[i],base=y+lift+m.baseline,advance=widths[j];if(repaint){if(lastRegime==='SUPERNOVA'){ctx.font=`${g.weight} ${size}px ${style.family}`;ctx.fillStyle='rgba(255,61,154,.72)';ctx.fillText(g.ch,x-3,base-1);ctx.fillStyle='rgba(0,245,212,.68)';ctx.fillText(g.ch,x+3,base+1.5);ctx.fillStyle='#fff6e0';ctx.fillText(g.ch,x,base);}else if(lastRegime==='ABYSS'){ctx.font=`${g.weight} ${size}px ${style.family}`;ctx.strokeStyle=gold;ctx.lineWidth=1.1;ctx.strokeText(g.ch,x,base);}else {const q=sprite(g,m,color);ctx.drawImage(q.canvas,x-q.margin,y+lift-q.margin,q.w,q.h);}}
      // Restore the actual CSS pseudo-element, with its original 8%/92%
      // bounds, 1.5px height, 0.72 alpha, and return glow. Only the optical
      // proxy moves; the raster glyph position and weight remain untouched.
      const scar=scarEls[i];
      const visible=Boolean(g.scar),prev=scarState[i];
      if(prev.visible!==visible){scar.hidden=!visible;scar.dataset.scar=visible?'1':'0';prev.visible=visible;}
      if(visible){
        const scarLift=still?g.scarLift:val(scarLifts[i],now,220,.22,1,.36,1);
        const sw=advance+'px',sh=line+'px',st=`translate3d(${x}px, ${y+scarLift}px, 0px)`;
        if(prev.width!==sw){scar.style.width=sw;prev.width=sw;}
        if(prev.height!==sh){scar.style.height=sh;prev.height=sh;}
        if(prev.transform!==st){scar.style.transform=st;prev.transform=st;}
      }
      x+=advance;idx++;
    }}
    if(repaint)lastRasterSignature=signature;
  }
  function destroy(){destroyed=true;metricWorker?.terminate();metricWorker=null;metricTable=null;ro.disconnect();resetCaches();metricCanvas.remove();canvas.remove();scars.remove();}
  return {set,draw,destroy,refresh,metricStatus,setLightStrategy};
}

// This private optical orbit consumes only bit 0, not the diagnostic bits.
 // Certified negative edges conclusively exclude a candidate; uncertain edges
 // fall through to the complete exact oracle, including tie resolution.
export function opticalScarMembership(c,sigma,approach) {
  const W=TG.WINDOWS[c.k];
  if(!W)return false;
  if(W.point)return Boolean(TG.decide(c,sigma,approach,'APPROACH')&1);
  const pxf=c.p2xf/2-sigma.xf,pyf=c.p2yf/2-sigma.yf;
  let uncertain=false;
  for(const e of W.edges){
    const dx=pxf-e.from.xf,dy=pyf-e.from.yf;
    const cf=e.exf*dy-e.eyf*dx,bound=TG.certifiedCrossBound(c,sigma,dx,dy);
    if(Number.isFinite(cf)&&Math.abs(cf)>bound){if(cf<0)return false;}
    else uncertain=true;
  }
  return uncertain?Boolean(TG.decide(c,sigma,approach,'APPROACH')&1):true;
}
export function createTauTypography(shellEl, titleEl) {
  let currentTitle = '';
  let glyphEls = [];
  const scarredBuckets = new Set();
  let lastRegister = null;
  let raster=null,run=null,wordsLayout=[],lastBucket=-1,lastState="";
  // Title-local exact crossing history, solely for the optical scar layer.
  // The accepted letter trajectories, weights and exhibition floor stay untouched.
  let opticalOrbit=null;
  const opticalScars=new Set();
  function advanceOpticalScars(state,snap) {
    const t=snap?.domains?.ambient??0;
    if(state.layers.autoOrbit || state.cumulativeFlips>0 || state.floor.digest!==state.startFloor.digest) {
      opticalOrbit=null; opticalScars.clear(); return;
    }
    if(!opticalOrbit || opticalOrbit.field!==state.field || opticalOrbit.home!==state.startFloor) {
      opticalOrbit={field:state.field,home:state.startFloor,keys:state.floor.keys.slice(),sigma:state.sigma,digest:state.floor.digest,last:t,flips:0,
        candidates:state.field.list.filter(c=>c.inDisk).sort((a,b)=>a.key-b.key)};
      opticalScars.clear();
    }
    const o=opticalOrbit;
    if(snap?.ambient_frozen || state.clock.rest || state.clock.reducedMotion || state.activeRoom!=='featured' || state.register!=='WILD_RAVE') {o.last=t;return;}
    if(t-o.last<4/30)return;
    o.last=t;
    const a=t*.42,r=.28+.46*(.5+.5*Math.sin(a*1.618034));
    const sigma=TG.sigmaFromActual(r*Math.cos(a),r*Math.sin(a+.35*Math.sin(a*2)));
    const approach=TG.approachVector(o.sigma,sigma), keys=[];
    for(const c of o.candidates)if(opticalScarMembership(c,sigma,approach))keys.push(c.key);
    let i=0,j=0,flips=0;
    while(i<o.keys.length&&j<keys.length){if(o.keys[i]===keys[j]){i++;j++;}else if(o.keys[i]<keys[j]){i++;flips++;}else{j++;flips++;}}
    flips+=o.keys.length-i+keys.length-j;
    o.keys=keys;o.sigma=sigma;o.flips+=flips;
    if(o.flips>0&&glyphEls.length){
      const digest=TG.sha256Hex(`${TG.TAU_GATE_SCHEMA}|R=${o.field.radius}|${keys.join(',')}`);
      o.digest=digest;
      const seed=parseInt(digest.slice(0,6),16)||13;
      const n=Math.min(glyphEls.length,Math.max(2,Math.ceil(Math.log2(1+o.flips)*2.1)));
      for(let k=0;k<n;k++)opticalScars.add((seed+k*7)%glyphEls.length);
    }
  }


  function setTitle(text) {
    const clean = String(text || 'The Same Floor Twice').trim() || 'The Same Floor Twice';
    if (clean === currentTitle && glyphEls.length > 0) return;
    currentTitle = clean;
    titleEl.innerHTML = '';
    titleEl.setAttribute('aria-label', clean);
    glyphEls = [];
    raster?.destroy();run=document.createElement('span');run.className='tau-title-run';wordsLayout=[];

    const words = clean.split(/(\s+)/);
    let idx = 0;
    const totalChars = clean.replace(/\s+/g, '').length || 1;

    for (const seg of words) {
      if (/^\s+$/.test(seg)) {
        const sp = document.createElement('span');
        sp.className = 'tau-space';
        sp.textContent = ' ';
        titleEl.appendChild(sp);wordsLayout.push(null);
        continue;
      }
      const wordSpan = document.createElement('span');
      wordSpan.className = 'tau-word';const group=[];wordsLayout.push(group);
      for (const ch of seg) {
        const g = document.createElement('span');
        g.className = 'tau-glyph';
        g.textContent = ch;
        g.dataset.u = (idx / totalChars).toFixed(4);
        g.dataset.idx = String(idx);
        wordSpan.appendChild(g);
        glyphEls.push(g);group.push(idx);g.className='tau-size-glyph';g.style.fontVariationSettings='"wght" 800';
        idx++;
      }
      titleEl.appendChild(wordSpan);
    }
    titleEl.append(run);raster=makeTitleRaster(titleEl,run,glyphEls,wordsLayout);
  }

  function resolveRegime(state, snap) {
    if (snap?.ambient_frozen || state.clock.rest || state.clock.reducedMotion) return 'STILL';
    if (state.floor.tieMode === 'INCLUDE_ALL' && !state.integrity.valid_penrose_patch) return 'SUPERNOVA';
    if (state.floor.tieMode === 'EXCLUDE_ALL' && !state.integrity.valid_penrose_patch) return 'ABYSS';
    if (state.floor.digest === state.startFloor.digest && state.cumulativeFlips > 0) return 'RETURNED';
    if (state.floor.digest !== state.startFloor.digest) return 'DRIFT';
    return 'ORIGIN';
  }

  function sync(state, snap) {
    if (!shellEl || !titleEl) return;
    raster?.setLightStrategy(state.activeRoom==='chamber'||state.activeRoom==='fitting');
    const regime = resolveRegime(state, snap);
    const registerChanged = state.register !== lastRegister;
    lastRegister = state.register;
    const rc=shellEl.getAttribute('data-typo-regime')!==regime;if(rc)shellEl.setAttribute('data-typo-regime', regime);const now=performance.now(),bucket=Math.floor((snap?.domains?.ambient??0)*30),key=state.floor.digest+':'+state.cumulativeFlips+':'+state.register+':'+regime;if(lastState===key&&lastBucket===bucket){raster?.draw(now);return;}lastBucket=bucket;lastState=key;

    const [sx, sy] = TG.sigmaActual(state.sigma);
    const radius = Math.hypot(sx, sy);
    const angle = (Math.atan2(sy, sx) + Math.PI) / (2 * Math.PI);
    const gamma = Math.min(1.5, 0.36 + radius * 0.78);
    const t = snap?.domains?.ambient ?? 0;

    // Record permanent kintsugi glyph scars whenever flips occur in phason space
    if (state.cumulativeFlips > 0 && glyphEls.length > 0) {
      const targetScars = Math.min(glyphEls.length, Math.max(2, Math.ceil(Math.log2(1 + state.cumulativeFlips) * 2.1)));
      const seed = parseInt(state.floor.digest.slice(0, 6), 16) || 13;
      for (let k = 0; k < targetScars; k++) {
        scarredBuckets.add((seed + k * 7) % glyphEls.length);
      }
    } else if (state.cumulativeFlips === 0) {
      scarredBuckets.clear();
    }

    const isRave = state.register === 'WILD_RAVE';
    const isStill = regime === 'STILL';
    const isReturned = regime === 'RETURNED' || regime === 'ORIGIN';

    // Drive CSS custom properties for reactive tracking and golden harmonic tension
    const hCenter = computePhasonicInterference(angle + (isStill ? 0 : t * 0.03), gamma);
    const trackingEm = isStill ? 0.035 : (0.03 + Math.abs(hCenter.interference) * (isRave ? 0.045 : 0.02));
    advanceOpticalScars(state,snap);
    const localScarRegime=opticalOrbit?(isStill?'STILL':opticalOrbit.digest===state.startFloor.digest?(opticalOrbit.flips>0?'RETURNED':'ORIGIN'):'DRIFT'):regime;
    const [ox,oy]=opticalOrbit?TG.sigmaActual(opticalOrbit.sigma):[sx,sy];
    const oradius=Math.hypot(ox,oy),oangle=(Math.atan2(oy,ox)+Math.PI)/(2*Math.PI),ogamma=Math.min(1.5,.36+oradius*.78);
    function opticalLift(u,actualLift){
      if(!opticalOrbit)return actualLift;
      if(localScarRegime==='STILL'||localScarRegime==='ORIGIN'||localScarRegime==='RETURNED')return 0;
      const w=computePhasonicInterference(u*.85+oangle+t*.045,ogamma);
      return Number((w.interference*(isRave?3.2:1.6)*Math.min(1.2,.35+oradius)).toFixed(2));
    }
    const items=[];

    for (let i = 0; i < glyphEls.length; i++) {
      const g = glyphEls[i];
      const u = Number(g.dataset.u) || 0;
      const scarred = scarredBuckets.has(i);


      if (isStill) {
        items.push({ch:g.textContent,lift:0,weight:isRave?720:600,scar:scarred||opticalScars.has(i),scarLift:0});
        continue;
      }

      const wave = computePhasonicInterference(u * 0.85 + angle + t * 0.045, gamma);
      const lift = isReturned
        ? 0 // Exact same baseline on return! History survives strictly in kintsugi scars & variable weight!
        : (wave.interference * (isRave ? 3.2 : 1.6) * Math.min(1.2, 0.35 + radius));
      const wghtBase = isRave ? 660 : 520;
      const wghtSpan = isRave ? 140 : 140;
      const wght = Math.max(400, Math.min(800, Math.round((wghtBase + wave.quasiperiodic_phi * wghtSpan + (scarred ? 45 : 0)) / 4) * 4));

      items.push({ch:g.textContent,lift:Number(lift.toFixed(2)),weight:wght,scar:scarred||opticalScars.has(i),scarLift:opticalLift(u,Number(lift.toFixed(2)))});
    }
    raster?.set({items,tracking:Number(trackingEm.toFixed(4)),rave:isRave,scarRegime:localScarRegime},now,regime,rc || registerChanged);raster?.draw(now);
  }

  return {
    setTitle,
    sync,
    status: () => ({
      title: currentTitle,
      glyphs: glyphEls.length,
      scarredGlyphs: scarredBuckets.size,
      opticalScarredGlyphs: opticalScars.size,
      opticalScarScope: "TITLE_LOCAL_EXACT_ORBIT",
      regime: shellEl?.getAttribute('data-typo-regime') || 'ORIGIN'
    })
  };
}

const REGISTER_JEWEL_META = {
  WILD_RAVE: { short: 'RAVE', name: 'Wild Rave' },
  OBSIDIAN_CAUSTIC: { short: 'OBSIDIAN', name: 'Obsidian Caustic' },
  VELLUM_FOLIO: { short: 'VELLUM', name: 'Vellum Folio' }
};

export function createRegisterJewel(btnEl) {
  if (!btnEl) return { sync: () => {}, status: () => ({}) };

  let lastRegister = '';
  let charSpans = [];
  let hovered = false;
  let focused = false;

  btnEl.textContent = '';
  btnEl.classList.add('tau-register-jewel');

  const pipsRow = document.createElement('span');
  pipsRow.className = 'tau-reg-pips';
  pipsRow.setAttribute('aria-hidden', 'true');
  const pipMap = new Map();
  for (const regKey of ['WILD_RAVE', 'OBSIDIAN_CAUSTIC', 'VELLUM_FOLIO']) {
    const pip = document.createElement('span');
    pip.className = 'tau-reg-pip';
    pip.dataset.pip = regKey;
    pipsRow.appendChild(pip);
    pipMap.set(regKey, pip);
  }

  const labelWrap = document.createElement('span');
  labelWrap.className = 'tau-reg-label';

  btnEl.appendChild(pipsRow);
  btnEl.appendChild(labelWrap);

  btnEl.addEventListener('pointerenter', () => { hovered = true; });
  btnEl.addEventListener('pointerleave', () => { hovered = false; });
  btnEl.addEventListener('focus', () => { focused = true; });
  btnEl.addEventListener('blur', () => { focused = false; });

  function rebuildChars(shortLabel) {
    labelWrap.textContent = '';
    charSpans = [];
    const total = Math.max(1, shortLabel.length);
    for (let i = 0; i < shortLabel.length; i++) {
      const ch = document.createElement('span');
      ch.className = 'tau-reg-char';
      ch.textContent = shortLabel[i];
      ch.dataset.u = (i / total).toFixed(4);
      labelWrap.appendChild(ch);
      charSpans.push(ch);
    }
  }

  function sync(state, snap) {
    const reg = state?.register || 'WILD_RAVE';
    const meta = REGISTER_JEWEL_META[reg] || REGISTER_JEWEL_META.WILD_RAVE;
    if (reg !== lastRegister) {
      lastRegister = reg;
      rebuildChars(meta.short);
      btnEl.dataset.activeRegister = reg;
      btnEl.setAttribute('aria-label', `Switch typographic register (active: ${meta.name})`);
      btnEl.title = `Register: ${meta.name} — click to cycle RAVE / OBSIDIAN / VELLUM`;
      for (const [key, pip] of pipMap.entries()) {
        pip.classList.toggle('is-current', key === reg);
      }
    }

    const frozen = Boolean(snap?.ambient_frozen || state?.clock?.rest || state?.clock?.reducedMotion);
    btnEl.classList.toggle('is-frozen', frozen);

    if (frozen) {
      for (const ch of charSpans) {
        if(ch.style.fontVariationSettings !== '"wght" 600') ch.style.fontVariationSettings = '"wght" 600';
        if(ch.style.transform !== 'translate3d(0, 0, 0)') ch.style.transform = 'translate3d(0, 0, 0)';
      }
      return;
    }

    const t = snap?.domains?.ambient ?? 0;
    const activeInteract = hovered || focused;
    if (!activeInteract) {
      for (const ch of charSpans) {
        if(ch.style.fontVariationSettings !== '"wght" 680') ch.style.fontVariationSettings = '"wght" 680';
        if(ch.style.transform !== 'translate3d(0, 0, 0)') ch.style.transform = 'translate3d(0, 0, 0)';
      }
      return;
    }

    for (let i = 0; i < charSpans.length; i++) {
      const ch = charSpans[i];
      const u = Number(ch.dataset.u) || 0;
      const w = computePhasonicInterference(u * 0.9 + t * 0.14, 1.15);
      const wght = Math.round(580 + w.quasiperiodic_phi * 190);
      const dy = w.interference * 1.45;
      ch.style.fontVariationSettings = `"wght" ${Math.max(400, Math.min(800, wght))}`;
      ch.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0)`;
    }
  }

  return {
    sync,
    status: () => ({
      register: lastRegister || 'WILD_RAVE',
      label: (REGISTER_JEWEL_META[lastRegister] || REGISTER_JEWEL_META.WILD_RAVE).short,
      chars: charSpans.length
    })
  };
}

/**
 * Living Exhibition Guide `?` Glyph (`TSFT-26`):
 * Participates in continuous phasonic variable-font modulation and triggers a brief
 * optical-typographic electrification shimmer on pointer hover or keyboard focus.
 */
export function createGuideGlyph(btnEl) {
  if (!btnEl) return { sync: () => {}, electrify: () => {}, status: () => ({}) };
  let markEl = btnEl.querySelector('[data-el="guideMark"]');
  if (!markEl) {
    markEl = document.createElement('span');
    markEl.className = 'guide-glyph-mark';
    markEl.textContent = '?';
    btnEl.prepend(markEl);
  }
  let electrifyTimer = null;
  let activeHover = false;

  const triggerElectrify = () => {
    if (btnEl.classList.contains('is-frozen')) return;
    btnEl.setAttribute('data-electrified', '1');
    if (electrifyTimer) clearTimeout(electrifyTimer);
    electrifyTimer = setTimeout(() => {
      btnEl.removeAttribute('data-electrified');
      electrifyTimer = null;
    }, 520);
  };

  btnEl.addEventListener('pointerenter', () => { activeHover = true; triggerElectrify(); });
  btnEl.addEventListener('pointerleave', () => { activeHover = false; });
  btnEl.addEventListener('focus', () => { activeHover = true; triggerElectrify(); });
  btnEl.addEventListener('blur', () => { activeHover = false; });

  let lastGuideBucket = null;
  function sync(state, snap) {
    const frozen = Boolean(snap?.ambient_frozen || state?.clock?.rest || state?.clock?.reducedMotion);
    btnEl.classList.toggle('is-frozen', frozen);
    if (frozen) {
      if (markEl.style.fontVariationSettings !== '"wght" 620') markEl.style.fontVariationSettings = '"wght" 620';
      if (markEl.style.transform !== 'translate3d(0, 0, 0)') markEl.style.transform = 'translate3d(0, 0, 0)';
      return;
    }
    const t = snap?.domains?.ambient ?? 0;
    const bucket = Math.floor(t * (activeHover ? 24 : 12));
    if (bucket === lastGuideBucket) return;
    lastGuideBucket = bucket;
    const [sx, sy] = TG.sigmaActual(state.sigma);
    const angle = (Math.atan2(sy, sx) + Math.PI) / (2 * Math.PI);
    const w = computePhasonicInterference(angle + t * 0.08, 0.88);
    const rawWght = activeHover ? Math.min(800, 720 + w.quasiperiodic_phi * 80) : (600 + w.quasiperiodic_phi * 140);
    const wght = Math.round(Math.max(400, Math.min(800, rawWght)) / 10) * 10;
    const lift = activeHover ? w.interference * 1.4 : w.interference * 0.7;
    const weightStr = `"wght" ${wght}`;
    const transformStr = `translate3d(0, ${lift.toFixed(2)}px, 0)`;
    if (markEl.style.fontVariationSettings !== weightStr) markEl.style.fontVariationSettings = weightStr;
    if (markEl.style.transform !== transformStr) markEl.style.transform = transformStr;
  }

  return {
    sync,
    electrify: triggerElectrify,
    status: () => ({ electrified: btnEl.hasAttribute('data-electrified'), frozen: btnEl.classList.contains('is-frozen') })
  };
}
