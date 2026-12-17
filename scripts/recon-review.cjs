// Browser integration across actual delivered controls. Run with the same Playwright as bell-archive-browser.cjs.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
  const sp=process.env.CHROMIUM_PACKAGE?(await import(process.env.CHROMIUM_PACKAGE)).default:null
  const browser=await chromium.launch(sp?{executablePath:await sp.executablePath(),args:sp.args.filter(a=>a!=='--single-process')}: {})
  const result=[],errors=[],requests=[]
  const url=process.argv[2]
  const nav=async(p,id)=>{await p.click('#instruments summary');await p.click('[data-page="'+id+'"]')}
  async function tab(width){
    const p=await browser.newPage({viewport:{width,height:880},reducedMotion:'reduce'})
    p.setDefaultTimeout(6500)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))requests.push(r.url())})
    await p.goto(url);await nav(p,'play');await p.waitForSelector('#map');return p
  }
  async function download(p,selector){
    const dl=p.waitForEvent('download');await p.click(selector);return (await dl).path()
  }
  async function transfer(a,b,step){
    const file=await download(a,'#send')
    assert.equal(JSON.parse(fs.readFileSync(file)).body.type,step)
    await b.setInputFiles('#receive',file)
    await b.waitForFunction(()=>/verified locally|Create your own/.test(document.querySelector('#notice').textContent))
  }
  try{
    for(const width of [360,1365]){
      const p=await tab(width)
      const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),await p.innerText('h1'))
      const click=k=>p.click('#'+k)
      const renderer=await p.getAttribute('#map','data-renderer')
      assert.equal(await p.getAttribute('#rest','aria-pressed'),'true')
      await p.focus('[data-world="0"]');await p.keyboard.press('Space')
      await click('swapView');assert.equal(await p.getAttribute('#map','data-renderer'),'engraving')
      await click('swapView');await p.selectOption('#case','lock');await click('new')
      await p.click('[data-key="key"]');await p.click('[data-key="ledger"]');await click('lab')
      await p.selectOption('#faults','0');await p.selectOption('#faults','1')
      await p.locator('#at').press('ArrowLeft');await click('remodel')
      assert.match(await p.innerText('main'),/turn 1/i)
      assert.equal(await p.inputValue('#channel'),'ledger');await fits()
      await click('copies');assert.match(await p.innerText('main'),/74%/)
      await click('journal');await click('clean')
      if(process.argv[3]){
        for(const [key,ext] of [['plate','png'],['bell','wav']]){
          await p.selectOption('#channel',key)
          await p.click('#localMedia summary')
          await p.setInputFiles('#signal',process.argv[3]+'/test.'+ext)
          await p.waitForFunction(()=>document.querySelector('#signalResult').textContent.includes('Proposed'))
          assert.equal(await p.inputValue('#outcome'),'1')
          await click('admit')
        }
        const saved=JSON.parse(fs.readFileSync(await download(p,'#journal')))
        assert.equal(saved.entries.length,2);assert.ok(saved.entries.every(e=>e.artifact.digest.length===64))
      }
      await nav(p,'archive');await click('sample');await p.waitForSelector('#trace')
      await click('trace');await p.selectOption('#depth','3');await fits()
      await click('admit');await click('admit');await p.selectOption('#loss','decision')
      await nav(p,'clock');await click('regime');await click('estimate');await fits()
      await nav(p,'inverse');await click('small')
      assert.match(await p.innerText('main'),/disjoint intervals/)
      await click('relay');await fits()
      await nav(p,'shield');await click('shift');await fits()
      const shift=JSON.parse(fs.readFileSync(await download(p,'#saveMenu')))
      assert.equal(shift.menu.results.find(r=>r.name==='Release 0, 1, 2, 3').held.success,0)
      await p.close()
      result.push({width,renderer,engraving:true,media:Boolean(process.argv[3]),fusion:true,clock:true,inverse:true,holdout:true})
    }
    for(const mode of ['Host / investigator','Parallel reconstruction','Reciprocal challenge','Sword / Shield']){
      const a=await tab(1024),b=await tab(390)
      for(const p of [a,b])await nav(p,'duet')
      await a.selectOption('#mode',mode)
      await a.click('#invite');await transfer(a,b,'invite')
      if(mode==='Reciprocal challenge'){await b.selectOption('#challenge','operator');await b.click('#invite')}
      await transfer(b,a,'accept')
      assert.equal(await a.innerText('code'),await b.innerText('code'))
      for(const p of [a,b]){
        await p.fill('#guess','test judgement')
        if(await p.locator('[data-finding]').count())await p.locator('[data-finding]').first().check()
        await p.click('#submit');await p.waitForSelector('[data-resend=lock]')
      }
      await transfer(a,b,'lock');await transfer(b,a,'lock')
      for(const p of [a,b]){await p.click('#open');await p.waitForSelector('[data-resend=open]')}
      await transfer(b,a,'open');await transfer(a,b,'open')
      for(const p of [a,b]){
        assert.match(await p.innerText('main'),/Revise/)
        await p.click('#duetBench');await p.click('#remodel')
        assert.match(await p.innerText('main'),/turn 1/i)
        await p.close()
      }
      result.push({mode,twoWay:true,specificityRejected:true,bench:true})
    }
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
    console.log(JSON.stringify({result,errors,requests},null,2))
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
