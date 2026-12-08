import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const base='app/wild-field/the-same-floor-twice/index.html';
const html=await readFile(base);
const server=createServer((req,res)=>{res.setHeader('Content-Type',req.url.startsWith('/site-epoch')?'application/javascript':'text/html; charset=utf-8');res.end(req.url.startsWith('/site-epoch')?'':html);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/the-same-floor-twice';
const output='artifacts/tsft-mobile';
await mkdir(output,{recursive:true});
const failures=[],results=[],continuity=[];
const check=(condition,message)=>{if(!condition)failures.push(message);};
// Sample the actual composed screenshot, not a synthetic renderer readback.
// Three exposed strips reject the previously observed opaque-black upper stage.
async function inspectOpticalFrame(page,buffer,label){
 const strips=await page.evaluate(async base64=>{
  const img=new Image();img.src='data:image/png;base64,'+base64;await img.decode();
  const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;
  const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
  return [[.23,.32],[.32,.41],[.41,.48]].map(([a,b])=>{
   const x=Math.floor(img.width*.1),y=Math.floor(img.height*a),w=Math.floor(img.width*.8),h=Math.floor(img.height*(b-a));
   const d=ctx.getImageData(x,y,w,h).data;let visible=0;
   for(let i=0;i<d.length;i+=4)if(Math.max(d[i],d[i+1],d[i+2])>18)visible++;
   return visible/(d.length/4);
  });
 },buffer.toString('base64'));
 continuity.push({label,strips});
 check(strips.every(v=>v>=.35),label+' optical layer blackout: '+strips.join(','));
}
// Targeted PR witness: one mobile viewport, five screenshots, seven room checks.
const channel=process.env.TSFT_MOBILE_BROWSER_CHANNEL;
for(const [engine,type] of [['chromium',chromium]]) {
 const browser=await type.launch({headless:true,timeout:20000,...(channel?{channel}:{})});
 try {
  for(const [width,height] of [[390,844]]) {
   const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2});
   const page=await context.newPage(); const errors=[];
   page.setDefaultTimeout(12000); page.setDefaultNavigationTimeout(20000);
   page.on('pageerror',e=>errors.push(String(e)));
   try {
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000});
    await page.locator('.nav-dot').first().waitFor({timeout:20000});
    for(let i=0;i<7;i++){
     await page.locator('.nav-dot').nth(i).tap();
     await page.waitForTimeout(450);
     const info=await page.evaluate(()=>{
      const c=document.querySelector('[data-el="floorCanvas"],[data-el="loomCanvas"],[data-el="orreryCanvas"]');
      const r=c?.getBoundingClientRect();
      return {overflow:document.documentElement.scrollWidth>innerWidth+1,canvas:r?{x:r.x,y:r.y,w:r.width,h:r.height,touch:getComputedStyle(c).touchAction,center:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===c}:null,rose:!!document.querySelector('.astrarium-dock')?.getClientRects().length};
     });
     check(!info.overflow,engine+' '+width+' room '+(i+1)+' horizontal overflow');
     if([0,2,3].includes(i)){check(info.canvas?.touch==='none',engine+' '+width+' room '+(i+1)+' touch ownership');check(info.canvas?.h>=180&&info.canvas?.center,engine+' '+width+' room '+(i+1)+' stage too small or blocked');}
     if(i===0)check(!info.rose,engine+' '+width+' mobile rose visible');
     if([0,2,3].includes(i)){
      const capture=await page.screenshot({path:output+'/'+engine+'-'+width+'x'+height+'-room-'+(i+1)+'.png',timeout:20000});
      if(i===2)await inspectOpticalFrame(page,capture,'Room III closed');
     }
     if(i===2){
      const controls=page.locator('[data-act="mobileControls"]');
      const readStatus=()=>page.evaluate(()=>window.__THE_SAME_FLOOR_TWICE__.getActiveRoomView().getRoomStatus());
      const beforeOpen=await readStatus();
      check(beforeOpen.performance?.gpu?.preserveDrawingBuffer===true,engine+' mobile optical drawing buffer retention inactive');
      await controls.tap();check(await controls.getAttribute('aria-expanded')==='true',engine+' controls failed to open');
      const openCapture=await page.screenshot({path:output+'/'+engine+'-'+width+'x'+height+'-room-3-controls.png',timeout:20000});
      await inspectOpticalFrame(page,openCapture,'Room III expanded');
      const dock=page.locator('.foundry-dock');
      await dock.evaluate(el=>{el.scrollTop=el.scrollHeight;});
      const reachable=await controls.evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el;});
      check(reachable,engine+' close control unreachable after console scroll');
      await controls.tap();
      check(await controls.getAttribute('aria-expanded')==='false',engine+' controls failed to close');
      await page.waitForTimeout(650);
      const afterClose=await readStatus();
      check(afterClose.physicsFinite&&afterClose.performance.paints>beforeOpen.performance.paints,engine+' Room III frame progression failed across controls');
      continuity.push({label:'Room III controls transition',before:beforeOpen.performance,after:afterClose.performance});
      if(engine==='chromium'){
       const c=page.locator('[data-el="loomCanvas"]'),b=await c.boundingBox();
       const status=()=>page.evaluate(()=>window.__THE_SAME_FLOOR_TWICE__.getActiveRoomView().getRoomStatus());
       const before=await status(),j=before.projectedJoints.sternum;
       const x=b.x+j.x,y=b.y+j.y,session=await context.newCDPSession(page);
       await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
       const held=await status();
       check(!!held.activeDragPin||held.activeJointId==='sternum',engine+' '+width+' manikin touch failed to acquire anatomical anchor');
       await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+18,y:y-12,id:1}]});
       await page.waitForTimeout(120);
       await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
       const after=await status();check(!after.activeDragPin&&after.physicsFinite,engine+' '+width+' manikin touch release invalid');
       await page.waitForTimeout(650);
       const settled=await status();
       check(settled.physicsFinite&&!settled.activeDragPin&&settled.performance.paints>after.performance.paints,engine+' Room III did not continue rendering after drag');
       const dragCapture=await page.screenshot({path:output+'/'+engine+'-'+width+'x'+height+'-room-3-after-drag.png',timeout:20000});
       await inspectOpticalFrame(page,dragCapture,'Room III after drag');
      }
     }
     if(i===3){
      const c=page.locator('[data-el="orreryCanvas"]'),b=await c.boundingBox();
      const old=await page.locator('[data-ctl="gamma"]').inputValue();
      await page.touchscreen.tap(b.x+b.width*.8,b.y+b.height*.65);
      check(await page.locator('[data-ctl="gamma"]').inputValue()!==old,engine+' '+width+' orrery tap did not alter gamma');
     }
     if(i===0&&engine==='chromium'){
      const c=page.locator('[data-el="floorCanvas"]'),b=await c.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
      const session=await context.newCDPSession(page);
      const read=()=>page.locator('[data-el="camReadout"]').textContent();
      const old=await read();
      await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x-25,y,id:1},{x:x+25,y,id:2}]});
      await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-65,y,id:1},{x:x+65,y,id:2}]});
      await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await page.waitForTimeout(150);
      check((await read())!==old,engine+' '+width+' pinch did not change camera readout');
     }
     results.push({engine,width,height,room:i+1,...info});
    }
    check(errors.length===0,engine+' '+width+' page errors: '+errors.join('; '));
   }catch(e){failures.push(engine+' '+width+' '+String(e));}
   finally{await context.close();}
  }
 }finally{await browser.close();}
}
server.close();
await writeFile(output+'/receipt.json',JSON.stringify({results,failures,continuity,physical_device:false,browser_channel:channel||'bundled-chromium',viewport:{width:390,height:844},screenshot_budget:5,scope:'rooms I, III, IV visual; all seven room overflow and targeted touch assertions'},null,2));
assert.equal(failures.length,0,failures.join('\n'));
