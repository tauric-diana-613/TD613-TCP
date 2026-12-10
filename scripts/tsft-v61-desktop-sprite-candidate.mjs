// Desktop-only immutable native glyph tiles, backed by the original exact
// worker-admitted metric and native sprite cache. Diagnostic source transform.
export function buildDesktopSpriteCandidate(html) {
  const swap=(s,a,b)=>{
    const n=s.split(a).length-1;if(n!==1)throw Error('Native compositor source anchor expected once, received '+n+': '+a.slice(0,100));
    return s.replace(a,b);
  };
  let s=html;
  const insert=[
    "  const domLayer=document.createElement('span');",
    "  domLayer.className='tau-native-desktop-compositor';",
    "  domLayer.style.cssText='position:absolute;inset:0;pointer-events:none;display:none';",
    "  run.appendChild(domLayer);",
    "  const domGlyphs=glyphs.map(()=>{const c=document.createElement('canvas');c.style.cssText='position:absolute;left:0;top:0;pointer-events:none;will-change:transform';domLayer.appendChild(c);return c;});",
    "  let desktopSprites=false,desktopWeightEpoch='';",
    "  function setDesktopWeightEpoch(next){desktopWeightEpoch=String(next);}",
    "  function setDesktopCompositor(next){next=Boolean(next);if(next===desktopSprites)return;desktopSprites=next;lastRasterSignature=null;dirty=true;}"
  ].join('\n');
  s=swap(s,"  const ctx=canvas.getContext('2d');\n  const metricCanvas=document.createElement('canvas');","  const ctx=canvas.getContext('2d');\n"+insert+"\n  const metricCanvas=document.createElement('canvas');");
  const oldDraw="    if(repaint){ctx.setTransform(dpr,0,0,dpr,pad*dpr,pad*dpr);ctx.clearRect(-pad,-pad,w+pad*2,h+pad*2);ctx.textBaseline='alphabetic';ctx.textAlign='left';rasterPaints++;}else rasterReuses++;";
  const newDraw=[
    "    const useDesktopSprites=desktopSprites&&lastRegime!=='SUPERNOVA'&&lastRegime!=='ABYSS';",
    "    if(useDesktopSprites){",
    "      if(canvas.style.display!=='none'){canvas.style.display='none';domLayer.style.display='block';}",
    "      const filter=title.closest('[data-register=\"VELLUM_FOLIO\"]')?'none':'drop-shadow(0 3px 11px rgba(0,0,0,.8))';",
    "      if(domLayer.style.filter!==filter)domLayer.style.filter=filter;",
    "    }else if(canvas.style.display==='none'){canvas.style.display='block';domLayer.style.display='none';}",
    "    if(repaint){if(!useDesktopSprites){ctx.setTransform(dpr,0,0,dpr,pad*dpr,pad*dpr);ctx.clearRect(-pad,-pad,w+pad*2,h+pad*2);ctx.textBaseline='alphabetic';ctx.textAlign='left';}rasterPaints++;}else rasterReuses++;"
  ].join('\n');
  s=swap(s,oldDraw,newDraw);
  const loopOld="if(repaint){if(lastRegime==='SUPERNOVA'){";
  const loopNew=[
    "if(repaint){if(useDesktopSprites){",
    "  const c=domGlyphs[i],key=[g.ch,g.weight,color,style.family,size,dpr].join('|');",
    "  if(c.dataset.glyphEpoch!==desktopWeightEpoch||c.dataset.styleKey!==[style.family,size,color,dpr].join('|')){",
    "    const q=sprite(g,m,color),cw=q.canvas.width,ch=q.canvas.height;",
    "    if(c.width!==cw)c.width=cw;if(c.height!==ch)c.height=ch;",
    "    const p=c.getContext('2d');p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,cw,ch);p.drawImage(q.canvas,0,0);",
    "    c.style.width=q.w+'px';c.style.height=q.h+'px';c.dataset.glyphKey=key;c.dataset.glyphEpoch=desktopWeightEpoch;c.dataset.styleKey=[style.family,size,color,dpr].join('|');",
    "  }",
    "  const mrg=5,tx='translate3d('+(x-mrg)+'px,'+(y+lift-mrg)+'px,0)';",
    "  if(c.style.transform!==tx)c.style.transform=tx;",
    "}else if(lastRegime==='SUPERNOVA'){"
  ].join('\n');
  s=swap(s,loopOld,loopNew);
  s=swap(s,"resetCaches();metricCanvas.remove();canvas.remove();scars.remove();","resetCaches();metricCanvas.remove();canvas.remove();scars.remove();domLayer.remove();");
  s=swap(s,"return {set,draw,destroy,refresh,metricStatus,setLightStrategy};","return {set,draw,destroy,refresh,metricStatus,setLightStrategy,setDesktopCompositor,setDesktopWeightEpoch};");
  s=swap(s,"    raster?.setLightStrategy(state.activeRoom==='chamber'||state.activeRoom==='fitting');","    raster?.setLightStrategy(state.activeRoom==='chamber'||state.activeRoom==='fitting');\n    raster?.setDesktopCompositor(state.activeRoom==='featured'&&window.matchMedia('(min-width:821px)').matches);");
  s=swap(s,"key=state.floor.digest+':'+state.cumulativeFlips+':'+state.register+':'+regime;if(lastState","key=state.floor.digest+':'+state.cumulativeFlips+':'+state.register+':'+regime;raster?.setDesktopWeightEpoch(key);if(lastState");
  return s;
}
