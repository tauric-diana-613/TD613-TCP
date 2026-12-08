import {chromium,webkit} from 'playwright';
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
const failures=[],results=[];
const check=(condition,message)=>{if(!condition)failures.push(message);};
for(const [engine,type] of [['chromium',chromium],['webkit',webkit]]) {
 const browser=await type.launch({headless:true});
 try {
  for(const [width,height] of [[390,844],[360,640],[430,932]]) {
   const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2});
   const page=await context.newPage(); const errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   try {
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
    await page.locator('.nav-dot').first().waitFor({timeout:60000});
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
     await page.screenshot({path:output+'/'+engine+'-'+width+'x'+height+'-room-'+(i+1)+'.png',timeout:60000});
     if(i===2){
      const controls=page.locator('[data-act="mobileControls"]');
      await controls.tap();check(await controls.getAttribute('aria-expanded')==='true',engine+' controls failed to open');
      await page.screenshot({path:output+'/'+engine+'-'+width+'x'+height+'-room-3-controls.png'});
      await controls.tap();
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
       await page.screenshot({path:output+'/'+engine+'-'+width+'x'+height+'-room-3-after-drag.png'});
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
await writeFile(output+'/receipt.json',JSON.stringify({results,failures,physical_device:false},null,2));
assert.equal(failures.length,0,failures.join('\n'));
