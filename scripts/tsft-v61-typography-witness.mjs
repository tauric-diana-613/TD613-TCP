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
    const api=window.__THE_SAME_FLOOR_TWICE__, title=document.querySelector('.brand-title'),hud=document.querySelector('.hud-top'),seal=document.querySelector('.floating-seal');
    return {scope:api.typography.status().scarScope,local:api.typography.status().localOrbit,actualFlips:api.controller.state.cumulativeFlips,actualDigest:api.controller.state.floor.digest,actualStart:api.controller.state.startFloor.digest,glyphTransition:getComputedStyle(title.querySelector('.tau-glyph')).transitionProperty,trackingTransition:getComputedStyle(title.querySelector('.tau-title-run')).transitionProperty,t:api.controller.state.clock.snapshot().domains.ambient,regime:api.typography.status().regime,weight:[...title.querySelectorAll('.tau-glyph')].map(g=>g.style.fontVariationSettings),lift:[...title.querySelectorAll('.tau-glyph')].map(g=>g.style.transform),tracking:title.querySelector('.tau-title-run').style.getPropertyValue('--tau-tracking'),shellTracking:title.closest('.exhibition-shell').style.getPropertyValue('--tau-tracking')||title.style.getPropertyValue('--tau-tracking'),scars:[...title.querySelectorAll('[data-scar="1"]')].map(g=>({idx:g.dataset.idx,after:getComputedStyle(g,'::after').backgroundImage})),glyphWidths:[...title.querySelectorAll('.tau-glyph')].map(g=>g.offsetWidth),gleams:[...title.querySelectorAll('.tau-gleam')].map(g=>({opacity:g.style.opacity,rect:g.getBoundingClientRect().height,background:getComputedStyle(g).backgroundImage})),vertical:[...title.querySelectorAll('.tau-glyph')].map(g=>new DOMMatrixReadOnly(g.style.transform||'none').m42),label:title.getAttribute('aria-label'),font:getComputedStyle(title).fontFamily,overflow:document.documentElement.scrollWidth>innerWidth+1,hudEnd:hud.getBoundingClientRect().bottom,sealTop:seal?.getBoundingClientRect().top};
   });
   const a=await sample();await page.waitForTimeout(1600);const z=await sample();
   check(a.weight.length===17&&a.label==='The Same Floor Twice',name+' title glyph segmentation');
   check(a.font.includes('Syne'),name+' Rave variable display font');
   check(a.gleams.length===0&&a.shellTracking==='',name+' artificial gleam or shell-wide tracking regression');
   check(a.actualFlips===0&&z.actualFlips===0&&a.actualDigest===z.actualDigest&&z.actualDigest===z.actualStart,name+' title orbit mutated exhibition floor');
   if(reduced){
    check(a.regime==='STILL'&&z.regime==='STILL'&&JSON.stringify(a.weight)===JSON.stringify(z.weight)&&JSON.stringify(a.lift)===JSON.stringify(z.lift)&&JSON.stringify(a.gleams)===JSON.stringify(z.gleams),name+' reduced motion changed');
    check(a.scars.length===0&&z.scars.length===0,name+' reduced motion created scars');
    receipt.push({name,still:a});
   }else{
    check(z.t>a.t&&a.weight.some((w,i)=>w!==z.weight[i])&&new Set(z.weight).size>5,name+' original independent variable-font morph not changing');
    check(a.tracking!==z.tracking&&a.shellTracking===z.shellTracking&&z.shellTracking==='',name+' original tracking must vary only inside title');
    check(z.lift.every(v=>!v.includes('scale')),name+' artificial scale morph regression');
    check(z.scope==='TITLE_LOCAL_EXACT_ORBIT'&&z.local?.cumulativeFlips>0&&z.scars.length>0&&z.regime==='DRIFT'&&z.vertical.some(y=>Math.abs(y)>0.01),name+' fresh default title lacks original orbit and scars');
    check(z.glyphTransition.includes('transform')&&z.trackingTransition.includes('letter-spacing'),name+' original easing removed');
    check(z.weight.some(w=>Number(w.match(/\d+$/)?.[0])%10!==0),name+' original single-unit weight precision lost');
    check(Math.abs(a.hudEnd-z.hudEnd)<1,name+' animated title resized HUD');
    const parity=await page.evaluate(()=>{const {controller,tauGate,typography}=window.__THE_SAME_FLOOR_TWICE__;const local=typography.status().localOrbit;const sigma=tauGate.sigmaFromActual(...local.sigma);return tauGate.generateFloor(controller.state.field,{sigma,tieMode:'APPROACH'}).digest===local.digest;});
    check(parity,name+' local orbit digest differs from exact floor kernel');
    await page.locator('[data-act="rest"]').click();
    const defaultPixels=await pixelWitness(page,'[data-scar="1"]','.tau-glyph[data-scar="1"]::after{visibility:hidden!important}',name+'-default');
    check(defaultPixels.dimensionsMatch&&defaultPixels.changed>=8&&defaultPixels.chromatic>=4,name+' default local scars missing in rendered pixels');
    await page.locator('[data-act="rest"]').click();
    await page.evaluate(()=>{const {controller,tauGate}=window.__THE_SAME_FLOOR_TWICE__;controller.moveSigma(tauGate.sigmaFromActual(.42,.25),{tag:'TYPOGRAPHY_WITNESS'});});
    await page.waitForTimeout(300);const d=await sample();await page.waitForTimeout(900);const e=await sample();
    check(d.scope==='EXHIBITION_FLOOR'&&e.scope==='EXHIBITION_FLOOR'&&d.regime==='DRIFT'&&e.regime==='DRIFT',name+' phason did not enter drift');
    check(d.lift.some((v,i)=>v!==e.lift[i]),name+' independent glyph lift not changing');
    check(e.scars.length>0&&e.scars.every(v=>v.after.includes('linear-gradient')),name+' lost prismatic scar styling');
    if(name==='mobile')check(!e.overflow&&e.sealTop>=e.hudEnd+4,name+' restored type causes header overlap');
    await page.locator('.hud-brand').screenshot({path:output+'/typography-'+name+'.png'});
    await page.locator('[data-act="rest"]').click();const f=await sample();await page.waitForTimeout(650);const g=await sample();
    check(f.regime==='STILL'&&g.regime==='STILL'&&JSON.stringify(f.weight)===JSON.stringify(g.weight)&&JSON.stringify(f.lift)===JSON.stringify(g.lift),name+' Rest failed');
    const scarPixels=await pixelWitness(page,'[data-scar="1"]','.tau-glyph[data-scar="1"]::after{visibility:hidden!important}',name);
    check(scarPixels.dimensionsMatch&&scarPixels.changed>=8&&scarPixels.chromatic>=4,name+' real scars absent in actual screenshot: '+JSON.stringify(scarPixels));
    await page.locator('[data-act="rest"]').click();await page.waitForTimeout(800);const h=await sample();
    check(h.t>g.t&&h.regime==='DRIFT',name+' Rest resume failed');
    await page.evaluate(()=>{const {controller}=window.__THE_SAME_FLOOR_TWICE__;controller.returnToStartDirect();});
    await page.waitForTimeout(300);const ret=await sample();
    check(ret.regime==='RETURNED'&&ret.vertical.every(y=>y===0)&&ret.scars.length>0,name+' exact return baseline or scars failed');
    receipt.push({name,defaultOrbit:[a,z],defaultPixels,parity,drift:[d,e],rest:[f,g],resume:h,return:ret,scarPixels});
   }
   check(errors.length===0,name+' page errors: '+errors.join(';'));
  }catch(e){failures.push(name+' '+String(e));}finally{await ctx.close();}
 }
}finally{await browser.close();server.close();}
await writeFile(output+'/typography-receipt.json',JSON.stringify({receipt,failures,physical_device:false},null,2));
assert.equal(failures.length,0,failures.join('\n'));
