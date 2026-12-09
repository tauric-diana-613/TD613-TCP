import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const html=await readFile('app/wild-field/the-same-floor-twice/index.html');
const server=createServer((req,res)=>{res.setHeader('Content-Type',req.url.startsWith('/site-epoch')?'application/javascript':'text/html; charset=utf-8');res.end(req.url.startsWith('/site-epoch')?'':html);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/the-same-floor-twice';
const output='artifacts/tsft-mobile';await mkdir(output,{recursive:true});
const receipt=[],failures=[];
const check=(ok,msg)=>{if(!ok)failures.push(msg);};
// Inspect actual rendered pixels with the optical layer toggled only in this test.
async function pixelWitness(page,selector,css,name){
 // The pseudo-element extends below the glyph box. The mobile subtitle is
 // hidden, so a locator screenshot of the brand clipped precisely that region.
 const clip=await page.evaluate(()=>{
  const r=document.querySelector('.brand-title').getBoundingClientRect();
  const x=Math.max(0,Math.floor(r.left)),y=Math.max(0,Math.floor(r.top));
  return {x,y,width:Math.min(innerWidth-x,Math.ceil(r.right)+2-x),height:Math.min(innerHeight-y,Math.ceil(r.bottom)+8-y)};
 });
 const before=await page.screenshot({clip});
 const style=await page.addStyleTag({content:css});
 const after=await page.screenshot({clip});
 await style.evaluate(el=>el.remove());
 await writeFile(output+'/scar-visible-'+name+'.png',before);
 await writeFile(output+'/scar-hidden-'+name+'.png',after);
 return page.evaluate(async ({a,b})=>{
  async function pixels(s){const img=new Image();img.src='data:image/png;base64,'+s;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);return {w:c.width,h:c.height,d:ctx.getImageData(0,0,c.width,c.height).data};}
  const x=await pixels(a),y=await pixels(b);
  if(x.w!==y.w||x.h!==y.h)return {changed:0,chromatic:0,dimensionsMatch:false};
  let changed=0,chromatic=0;
  for(let i=0;i<x.d.length;i+=4){const [r,g,bl]=x.d.slice(i,i+3);const delta=Math.max(Math.abs(r-y.d[i]),Math.abs(g-y.d[i+1]),Math.abs(bl-y.d[i+2]));if(delta>25){changed++;if(Math.max(r,g,bl)-Math.min(r,g,bl)>22&&Math.max(r,g,bl)>90)chromatic++;}}
  return {changed,chromatic,dimensionsMatch:true};
 },{a:before.toString('base64'),b:after.toString('base64')});
}
const browser=await chromium.launch({headless:true,channel:process.env.TSFT_MOBILE_BROWSER_CHANNEL||'chrome'});
try {
 for(const [name,width,height,reduced] of [['desktop',1440,900,false],['mobile',390,844,false],['reduced',390,844,true]]){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:width===390,hasTouch:width===390,reducedMotion:reduced?'reduce':'no-preference'});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.goto(url,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!window.__THE_SAME_FLOOR_TWICE__);
   await page.evaluate(()=>document.fonts.ready);
   const sample=()=>page.evaluate(()=>{
    const api=window.__THE_SAME_FLOOR_TWICE__, title=document.querySelector('.brand-title'),hud=document.querySelector('.hud-top'),seal=document.querySelector('.floating-seal'),run=title.querySelector('.tau-title-run'),canvas=run.querySelector('canvas.tau-title-raster');
    return {status:api.typography.status(),t:api.controller.state.clock.snapshot().domains.ambient,actualFlips:api.controller.state.cumulativeFlips,actualDigest:api.controller.state.floor.digest,actualStart:api.controller.state.startFloor.digest,scale:new DOMMatrixReadOnly(getComputedStyle(run).transform).a,raster:canvas.toDataURL(),scars:[...run.querySelectorAll('.tau-scar-proxy[data-scar="1"]')].map(g=>({transform:g.style.transform,after:getComputedStyle(g,'::after').backgroundImage})),scarRegime:run.querySelector('.tau-native-scars').dataset.scarRegime,label:title.getAttribute('aria-label'),font:getComputedStyle(title).fontFamily,overflow:document.documentElement.scrollWidth>innerWidth+1,hudEnd:hud.getBoundingClientRect().bottom,sealTop:seal?.getBoundingClientRect().top};
   });
   const strip=({raster,...rest})=>rest;
   const a=await sample();await page.waitForTimeout(1600);const z=await sample();
   check(a.status.glyphs===17&&a.label==='The Same Floor Twice',name+' title segmentation');
   check(a.font.includes('Syne')&&Math.abs(a.scale-.8464)<.00001,name+' approved font or tightening changed');
   check(a.actualFlips===0&&z.actualFlips===0&&a.actualDigest===z.actualDigest&&z.actualDigest===z.actualStart,name+' title orbit mutated exhibition floor');
   if(reduced){
     check(a.status.regime==='STILL'&&z.status.regime==='STILL'&&a.raster===z.raster&&z.scars.length===0,name+' reduced motion changed');
     receipt.push({name,still:strip(z)});
   }else{
     check(z.t>a.t&&a.raster!==z.raster,name+' accepted raster glyphs static');
     check(z.status.opticalScarredGlyphs>0&&z.scars.length>0&&z.scars.every(g=>g.after.includes('linear-gradient')),name+' default scars absent');
     check(Math.abs(a.hudEnd-z.hudEnd)<1,name+' animated title resized HUD');
     await page.locator('[data-act="rest"]').click();await page.waitForTimeout(150);
     const defaultPixels=await pixelWitness(page,'[data-scar="1"]','.tau-scar-proxy[data-scar="1"]::after{visibility:hidden!important}',name+'-default');
     check(defaultPixels.dimensionsMatch&&defaultPixels.changed>=8&&defaultPixels.chromatic>=4,name+' default scar pixels absent');
     await page.locator('[data-act="rest"]').click();
     await page.evaluate(()=>{const {controller,tauGate}=window.__THE_SAME_FLOOR_TWICE__;controller.moveSigma(tauGate.sigmaFromActual(.42,.25),{tag:'TYPOGRAPHY_WITNESS'});});
     await page.waitForTimeout(300);const d=await sample();await page.waitForTimeout(900);const e=await sample();
     check(d.status.regime==='DRIFT'&&e.status.regime==='DRIFT'&&d.raster!==e.raster,name+' actual drift motion missing');
     check(e.status.scarredGlyphs>0&&e.scars.length>0,name+' actual drift scars absent');
     if(name==='mobile')check(!e.overflow&&e.sealTop>=e.hudEnd+4,name+' header overlap');
     await page.locator('.hud-brand').screenshot({path:output+'/typography-'+name+'.png'});
     await page.locator('[data-act="rest"]').click();await page.waitForTimeout(100);const f=await sample();await page.waitForTimeout(650);const g=await sample();
     check(f.status.regime==='STILL'&&g.status.regime==='STILL'&&f.raster===g.raster&&JSON.stringify(f.scars)===JSON.stringify(g.scars),name+' Rest failed');
     const scarPixels=await pixelWitness(page,'[data-scar="1"]','.tau-scar-proxy[data-scar="1"]::after{visibility:hidden!important}',name);
     check(scarPixels.dimensionsMatch&&scarPixels.changed>=8&&scarPixels.chromatic>=4,name+' actual scar pixels absent');
     await page.locator('[data-act="rest"]').click();await page.waitForTimeout(800);const h=await sample();
     check(h.t>g.t&&h.status.regime==='DRIFT',name+' Rest resume failed');
     await page.evaluate(()=>window.__THE_SAME_FLOOR_TWICE__.controller.returnToStartDirect());
     await page.waitForTimeout(350);const ret=await sample();
     check(ret.status.regime==='RETURNED'&&ret.scarRegime==='RETURNED'&&ret.scars.length>0,name+' exact return scars missing');
     receipt.push({name,defaultOrbit:[strip(a),strip(z)],defaultPixels,drift:[strip(d),strip(e)],rest:[strip(f),strip(g)],resume:strip(h),return:strip(ret),scarPixels});
   }
   check(errors.length===0,name+' page errors: '+errors.join(';'));
  }catch(e){failures.push(name+' '+String(e));}finally{await ctx.close();}
 }
}finally{await browser.close();server.close();}
await writeFile(output+'/typography-receipt.json',JSON.stringify({receipt,failures,physical_device:false},null,2));
assert.equal(failures.length,0,failures.join('\n'));
