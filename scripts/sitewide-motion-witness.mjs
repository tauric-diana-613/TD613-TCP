import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
const route='app/wild-field/the-same-floor-twice/index.html';
const base=await readFile('.tsft-render-production/'+route,'utf8'),candidate=await readFile(route,'utf8');
const oldGateway=await readFile('.tsft-render-production/app/browser-main.js','utf8'),newGateway=await readFile('app/browser-main.js','utf8');
const rows=[],failures=[];
const check=(ok,msg)=>{if(!ok)failures.push(msg);};
const extract=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return s.slice(i,j);};
const deadline=Function(extract(candidate,'function foundryPaintDeadline(','function createFoundryRoom(')+';return foundryPaintDeadline;')();
for(const hz of [59.94,60,119.88,120,144]){
 let next=-Infinity,count=0;
 for(let i=0;i<=hz*10;i++){
   const t=i/hz+(i%2===0?0:.0001);
   if(t+.00075>=next){next=deadline(next,t);count++;}
 }
 check(count>=Math.min(hz,60)*9.85&&count<=Math.min(hz,60)*10.05+1,'Foundry phase pacing '+hz+' Hz: '+count);
}
const server=createServer((req,res)=>{if(req.url.startsWith('/site-epoch')){res.setHeader('Content-Type','application/javascript');res.end('');return;}res.setHeader('Content-Type','text/html; charset=utf-8');res.end(req.url.startsWith('/base')?base:candidate);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true});
const percentile=(a,p)=>{const x=[...a].sort((a,b)=>a-b);return x[Math.min(x.length-1,Math.ceil(x.length*p)-1)]??0;};
try {
 // Same path geometry, different command count; compare actual canvas pixels.
 const page=await browser.newPage();
 await page.setContent('<canvas id="a" width="640" height="360"></canvas><canvas id="b" width="640" height="360"></canvas>');
 const a=extract(oldGateway,'  function drawGatewayPreviewMoireField(','  function drawGatewayPreviewMain(');
 const b=extract(newGateway,'  const gatewayLatticePaths =','  function drawGatewayPreviewMain(').replace('function drawGatewayPreviewMoireField(','function optimized(');
 await page.addScriptTag({content:'const gatewayPreview={fieldTick:0};'+a+b+';window.testDraw=[drawGatewayPreviewMoireField,optimized];window.testState=gatewayPreview;'});
 const gateway=await page.evaluate(()=>{
  const contexts=['a','b'].map(id=>document.getElementById(id).getContext('2d',{willReadFrequently:true}));
  const draws=[0,0],times=[0,0],errors=[];
  for(let i=0;i<20;i++){
   window.testState.fieldTick=i*45;
   for(let k=0;k<2;k++){
    const c=contexts[k];c.clearRect(0,0,640,360);
    const original=c.stroke;c.stroke=function(...args){draws[k]++;return original.apply(this,args);};
    const start=performance.now();window.testDraw[k](c,640,360);times[k]+=performance.now()-start;c.stroke=original;
   }
   const x=contexts[0].getImageData(0,0,640,360).data,y=contexts[1].getImageData(0,0,640,360).data;
   let sum=0,large=0;for(let p=0;p<x.length;p+=4){const d=Math.abs(x[p+3]-y[p+3]);sum+=d;if(d>8)large++;}
   errors.push({meanAlphaDifference:sum/(640*360),largeFraction:large/(640*360)});
  }
  return {draws,times,errors};
 });
 await page.close();
 check(gateway.draws[1]===40&&gateway.draws[0]>gateway.draws[1]*100,'Gateway lattice draw-call reduction not established');
 check(gateway.errors.every(x=>x.meanAlphaDifference<.25&&x.largeFraction<.01),'Gateway lattice raster appearance materially changed');
 // Use real CSS-pixel and DPR pairings, not just a 1x software workload.
 for(const profile of [{name:'desktop-retina',width:1440,height:900,dpr:2},{name:'mobile-retina',width:390,height:844,dpr:3}]){
  for(const version of ['base','candidate']){
   const ctx=await browser.newContext({viewport:{width:profile.width,height:profile.height},deviceScaleFactor:profile.dpr,isMobile:profile.name.startsWith('mobile'),hasTouch:profile.name.startsWith('mobile'),reducedMotion:'no-preference'});
   const p=await ctx.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(String(e)));
   try{
    await p.goto(origin+'/'+version,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>!!window.__THE_SAME_FLOOR_TWICE__);
    await p.evaluate(()=>document.fonts.ready);
    const cdp=await ctx.newCDPSession(p);await cdp.send('Performance.enable');
    const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
    for(let room=0;room<7;room++){
     await p.locator('.nav-dot').nth(room).click();
     await p.waitForTimeout(450);
     const before=await metrics();
     const sample=await p.evaluate(async()=>{
       const raf=[],longFrames=[],title=document.querySelector('.tau-title-raster');
       const before=title?.toDataURL();
       let last=null,obs;const start=performance.now();
       if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
         obs=new PerformanceObserver(list=>{for(const e of list.getEntries())longFrames.push(e.duration);});obs.observe({type:'long-animation-frame'});
       }
       await new Promise(resolve=>{function tick(t){if(last!==null)raf.push(t-last);last=t;if(t-start>=1500){resolve();return;}requestAnimationFrame(tick);}requestAnimationFrame(tick);});
       obs?.disconnect();
       return {raf,longFrames,elapsed:performance.now()-start,moving:before!==title?.toDataURL()};
     });
     const after=await metrics();
     rows.push({profile:profile.name,version,room:room+1,frameCount:sample.raf.length,p95:percentile(sample.raf,.95),p99:percentile(sample.raf,.99),longFrames:sample.longFrames.length,longFrameMs:sample.longFrames.reduce((s,v)=>s+v,0),taskMsPerSec:1000*(after.TaskDuration-before.TaskDuration)/(sample.elapsed/1000),moving:sample.moving});
     check(sample.raf.length>=5&&sample.moving,profile.name+' '+version+' room '+(room+1)+' lost live rendering');
    }
    check(errors.length===0,profile.name+' '+version+' errors '+errors.join(';'));
   }finally{await ctx.close();}
  }
 }
 for(const profile of ['desktop-retina','mobile-retina'])for(let room=1;room<=7;room++){
  const a=rows.find(r=>r.profile===profile&&r.room===room&&r.version==='base'),b=rows.find(r=>r.profile===profile&&r.room===room&&r.version==='candidate');
  check(!!a&&!!b,profile+' room '+room+' missing comparison');if(!a||!b)continue;
  // The runner is software-rendered and short-sample variability is substantial.
  // Reject material regressions; report delivered frame gaps, not a hardware FPS claim.
  check(b.p95<=a.p95*1.5+12,profile+' room '+room+' material high-DPR p95 regression');
  check(b.taskMsPerSec<=a.taskMsPerSec*1.5+35,profile+' room '+room+' material high-DPR task regression');
 }
 await mkdir('artifacts/tsft-mobile',{recursive:true});
 await writeFile('artifacts/tsft-mobile/sitewide-motion-witness.json',JSON.stringify({baseline:'3e83eacc67232ba59c7d1011a50702de7845e022',gateway,rows,failures,ceiling:'headless Chrome; physical-device presentation not witnessed'},null,2));
 console.log(JSON.stringify({gateway,rows,failures},null,2));
 assert.equal(failures.length,0,failures.join('\n'));
}finally{await browser.close();server.close();}
