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
    return {t:api.controller.state.clock.snapshot().domains.ambient,regime:api.typography.status().regime,weight:[...title.querySelectorAll('.tau-glyph')].map(g=>g.style.fontVariationSettings),lift:[...title.querySelectorAll('.tau-glyph')].map(g=>g.style.transform),tracking:title.closest('.exhibition-shell').style.getPropertyValue('--tau-tracking'),scars:[...title.querySelectorAll('[data-scar="1"]')].map(g=>({idx:g.dataset.idx,after:getComputedStyle(g,'::after').backgroundImage})),label:title.getAttribute('aria-label'),font:getComputedStyle(title).fontFamily,overflow:document.documentElement.scrollWidth>innerWidth+1,hudEnd:hud.getBoundingClientRect().bottom,sealTop:seal?.getBoundingClientRect().top};
   });
   const a=await sample();await page.waitForTimeout(1600);const z=await sample();
   check(a.weight.length===17&&a.label==='The Same Floor Twice',name+' title glyph segmentation');
   check(a.font.includes('Syne'),name+' Rave variable display font');
   if(reduced){
    check(a.regime==='STILL'&&z.regime==='STILL'&&JSON.stringify(a.weight)===JSON.stringify(z.weight)&&JSON.stringify(a.lift)===JSON.stringify(z.lift),name+' reduced motion changed');
   }else{
    check(z.t>a.t&&a.weight.some((w,i)=>w!==z.weight[i]),name+' ambient title weight not changing');
    check(a.tracking!==z.tracking,name+' ambient tracking not changing');
    await page.evaluate(()=>{const {controller,tauGate}=window.__THE_SAME_FLOOR_TWICE__;controller.moveSigma(tauGate.sigmaFromActual(.42,.25),{tag:'TYPOGRAPHY_WITNESS'});});
    await page.waitForTimeout(300);const d=await sample();await page.waitForTimeout(900);const e=await sample();
    check(d.regime==='DRIFT'&&e.regime==='DRIFT',name+' phason did not enter drift');
    check(d.lift.some((v,i)=>v!==e.lift[i]),name+' independent glyph lift not changing');
    check(e.scars.length>0&&e.scars.every(v=>v.after.includes('linear-gradient')),name+' lost prismatic scar styling');
    if(name==='mobile')check(!e.overflow&&e.sealTop>=e.hudEnd+4,name+' restored type causes header overlap');
    await page.locator('.brand-title').screenshot({path:output+'/typography-'+name+'.png'});
    await page.locator('[data-act="rest"]').click();const f=await sample();await page.waitForTimeout(650);const g=await sample();
    check(f.regime==='STILL'&&g.regime==='STILL'&&JSON.stringify(f.weight)===JSON.stringify(g.weight)&&JSON.stringify(f.lift)===JSON.stringify(g.lift),name+' Rest failed');
    await page.locator('[data-act="rest"]').click();await page.waitForTimeout(800);const h=await sample();
    check(h.t>g.t&&h.regime==='DRIFT',name+' Rest resume failed');
    await page.evaluate(()=>{const {controller,tauGate}=window.__THE_SAME_FLOOR_TWICE__;controller.moveSigma(tauGate.SIGMA_CENTER,{tag:'TYPOGRAPHY_RETURN_WITNESS'});});
    await page.waitForTimeout(300);const ret=await sample();
    check(ret.regime==='RETURNED'&&ret.lift.every(v=>v==='translate3d(0px, 0px, 0px)' || /^translate3d\(0(?:px)?, 0(?:\.00)?(?:px)?, 0(?:px)?\)$/.test(v))&&ret.scars.length>0,name+' exact return baseline or scars failed');
    receipt.push({name,origin:[a,z],drift:[d,e],rest:[f,g],resume:h,return:ret});
   }
   check(errors.length===0,name+' page errors: '+errors.join(';'));
  }catch(e){failures.push(name+' '+String(e));}finally{await ctx.close();}
 }
}finally{await browser.close();server.close();}
await writeFile(output+'/typography-receipt.json',JSON.stringify({receipt,failures,physical_device:false},null,2));
assert.equal(failures.length,0,failures.join('\n'));
