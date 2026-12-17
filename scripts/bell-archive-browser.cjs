// Run against a local static server or standalone HTML. Tested with Playwright Chromium.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
  const sp=process.env.CHROMIUM_PACKAGE?(await import(process.env.CHROMIUM_PACKAGE)).default:null
  const browser=await chromium.launch(sp?{executablePath:await sp.executablePath(),args:sp.args.filter(a=>a!=='--single-process')}: {})
  const results=[]
  try{
    for(const width of [1365,390]){
      const errors=[],remote=[]
      const p=await browser.newPage({viewport:{width,height:width>400?900:844}})
      p.setDefaultTimeout(5000)
      p.on('pageerror',e=>errors.push(e.message))
      p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))remote.push(r.url())})
      const url=process.argv[2]||'http://127.0.0.1:4379/wild-field/recon-salon/bell-archive/'
      await p.goto(url)
      const click=s=>p.locator(s).click(), page=async s=>{await click('#instruments summary');await click('[data-page='+s+']')}
      await page('play');await p.waitForSelector('#map')
      await p.evaluate(()=>document.fonts.ready)
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+width+'.png',fullPage:true})
      const pacing=await p.evaluate(()=>new Promise(resolve=>{
        const times=[]
        function frame(t){times.push(t);if(times.length<51) requestAnimationFrame(frame)
          else resolve(times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b)[47])}
        requestAnimationFrame(frame)
      }))
      const redraw=await p.evaluate(()=>new Promise((resolve,reject)=>{
        const stamps=[],dial=document.querySelector('#dial')
        const timer=setTimeout(()=>{observer.disconnect();reject(Error('Missing instrument updates'))},12000)
        const observer=new MutationObserver(()=>{
          stamps.push(performance.now())
          if(stamps.length===25){
            clearTimeout(timer);observer.disconnect()
            const dt=stamps.slice(1).map((t,i)=>t-stamps[i]).sort((a,b)=>a-b)
            resolve({renderer:document.querySelector('#map').dataset.renderer,medianMs:dt[11],p95Ms:dt[22]})
          }
        })
        observer.observe(dial,{attributes:true,attributeFilter:['transform']})
      }))
      const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+width+' '+await p.locator('h1').innerText())
      await fits()
      await p.focus('[data-world="1"]');await p.keyboard.press('Enter')
      assert.match(await p.innerText('#selected'),/02/)
      await click('#rest')
      const phase=()=>p.locator('#dial').getAttribute('transform')
      const frozen=await phase();await p.waitForTimeout(160);assert.equal(await phase(),frozen)
      await click('[data-key=plate]');await click('#auto')
      await click('[data-key=bell]');assert(await p.evaluate(()=>document.querySelector('audio').paused&&!document.querySelector('audio').controls))
      await click('#rest');await click('#auto')
      const alive=p.locator('[data-world][aria-label*="compatible"]')
      assert.equal(await alive.count(),1)
      await alive.first().press('Enter')
      await click('#lock')
      assert.match(await p.innerText('aside'),/supported/)
      await click('#transfer');await fits()
      await p.fill('#review','independent note');await click('#addReview')
      const download=p.waitForEvent('download');await click('#export')
      const file=await (await download).path()
      await p.setInputFiles('#verify',file)
      await p.waitForSelector('#verified pre')
      assert.match(await p.innerText('#verified'),/"valid": true/)
      await p.setInputFiles('#verify',{name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{')})
      await p.waitForFunction(()=>document.querySelector('#verified').textContent.includes('INVALID_BUNDLE_JSON'))
      await page('play');await p.selectOption('#case','lock');await click('#new');await click('#help')
      await click('[data-key=key]');await click('[data-key=ledger]')
      assert.equal(await alive.count(),1)
      await page('archive');await click('#sample')
      await p.waitForSelector('[data-probe="trace"]');await fits()
      await click('[data-probe="trace"]');await click('#undo')
      await p.fill('[name=title]','local');await p.fill('[name=text]','my private string');await p.check('#entry input[type=checkbox]')
      await click('#entry button');await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('registered'))
      async function sendFile(tab,selector='#send'){
        const dl=tab.waitForEvent('download')
        await tab.click(selector)
        return (await dl).path()
      }
      const local=await sendFile(p,'#keep')
      await p.selectOption('#sight','WWW')
      const visible=await sendFile(p,'#keep')
      const payload=JSON.parse(require('node:fs').readFileSync(visible))
      assert.deepEqual(payload.observations,[])
      assert(!(await p.innerText('main')).includes('my private string'))
      for(const panel of ['clock','inverse','shield','duet']){await page(panel);await fits()}
      await click('#invite');await p.waitForSelector('#send')
      const partner=await browser.newPage({viewport:{width,height:844}})
      partner.setDefaultTimeout(5000)
      partner.on('pageerror',e=>errors.push(e.message))
      await partner.goto(url)
      await partner.click('#instruments summary');await partner.click('[data-page=duet]')
      async function transfer(sender,recipient,selector='#send'){
        await recipient.setInputFiles('#receive',await sendFile(sender,selector))
        await recipient.waitForFunction(()=>document.querySelector('#notice').textContent.includes('verified locally'))
      }
      await transfer(p,partner)
      await transfer(partner,p)
      assert.equal(await p.innerText('code'),await partner.innerText('code'))
      for(const tab of [p,partner]){
        await tab.fill('#guess','I observed '+await tab.inputValue('#share'))
        await tab.click('#submit')
        await tab.waitForSelector('[data-resend=lock]')
        assert.equal(await tab.locator('#open').count(),0)
      }
      await transfer(p,partner)
      await transfer(partner,p)
      for(const tab of [p,partner]){
        await tab.click('#open')
        await tab.waitForSelector('[data-resend=open]')
      }
      await transfer(p,partner)
      await transfer(partner,p)
      assert.match(await p.innerText('h3'),/Joint world/)
      assert.equal(await p.innerText('h3'),await partner.innerText('h3'))
      await partner.close()
      await p.reload();await page('play');await p.waitForSelector('#map')
      await page('archive')
      await p.setInputFiles('#restore',local)
      await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Restored as fresh'))
      assert((await p.textContent('main')).includes('my private string'))
      assert.deepEqual(errors,[]);assert.deepEqual(remote,[])
      results.push({width,redraw,rafP95ms:+pacing.toFixed(2),errors,remote,flow:'pass'})
      await p.close()
    }
    console.log(JSON.stringify(results))
  } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
