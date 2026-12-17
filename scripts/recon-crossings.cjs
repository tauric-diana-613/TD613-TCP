// Two separate browser contexts. Simulated viewports and local files only.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
  const sp=process.env.CHROMIUM_PACKAGE?(await import(process.env.CHROMIUM_PACKAGE)).default:null
  const browser=await chromium.launch(sp?{executablePath:await sp.executablePath(),args:sp.args.filter(a=>a!=='--single-process')}: {})
  const [url,d,kit]=process.argv.slice(2)
  const errors=[],out=[],remote=[]
  const tab=async(width)=>{
    const p=await browser.newPage({viewport:{width,height:width===390?844:910}})
    p.setDefaultTimeout(4500)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))remote.push(r.url())})
    await p.goto(url)
    await p.waitForSelector('#compass')
    await p.evaluate(()=>document.fonts.ready)
    return p
  }
  async function download(p,id){
    const request=p.waitForEvent('download')
    await p.click('#'+id)
    return (await request).path()
  }
  async function go(p,k){
    if(k==='port'||k==='archive')await p.click('#instruments summary')
    await p.click('[data-page="'+k+'"]')
  }
  const fits=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)
  const status=p=>p.textContent('#notice')
  const wait=async(p,s)=>{try{await p.waitForSelector(s)}catch(e){throw Error(s+' · '+await status(p)+' · '+(await p.locator('main').innerText()).slice(0,240))}}
  const shot=(p,n)=>p.screenshot({path:d+'/'+n+'.png',fullPage:true})
  try{
    for(const width of [1365,390]){
      const p=await tab(width)
      assert(await fits(p));await shot(p,'crossing-'+width)
      const pacing=await p.evaluate(async()=>{
        const times=[]
        for(let i=0;i<42;i++)times.push(await new Promise(r=>requestAnimationFrame(r)))
        return times.slice(1).map((x,i)=>x-times[i]).sort((a,b)=>a-b)[38]
      })
      await p.click('#rest')
      const stamp=()=>p.evaluate(()=>document.querySelector('#compass').toDataURL())
      const paused=await stamp();await p.waitForTimeout(130);assert.equal(await stamp(),paused)
      const reading=await p.textContent('.legend p')
      await p.click('#etch');assert.equal(await p.textContent('.legend p'),reading)
      await p.click('#rest');await p.focus('#buy');await p.keyboard.press('Enter');await wait(p,'#signal')
      await p.click('#buy');await wait(p,'audio')
      const i=+(await p.textContent('.legend p')).split('→ ').at(-1)
      await p.click('[data-pick="'+(i-1)+'"]')
      await p.fill('#reason','Intersection of both readings');await p.click('#submitRoute')
      await wait(p,'#continue')
      assert.match(await p.innerText('main'),/The set holds/)
      await p.click('#transfer');await wait(p,'#outBench')
      await shot(p,'bench-'+width)
      const file=await download(p,'outBench')
      await p.focus('#asAt');await p.keyboard.press('Home');await wait(p,'#diff')
      await p.click('#diff');assert.match(await p.innerText('#difference'),/costs/)
      await p.setInputFiles('#readBench',file);await wait(p,'#asAt')
      await p.reload();await wait(p,'#route');assert.match(await p.textContent('#route'),/1\/10/)
      await p.click('#route');await p.click('#restoreLast');await wait(p,'#outBench')
      await go(p,'campaign');await p.click('#route');await p.click('[data-start="9"]')
      await p.click('#buy');await p.click('#buy')
      await shot(p,'compound-'+width);assert(await fits(p))
      await go(p,'archive');await p.click('#sample');await p.click('#newRoute');await wait(p,'#compass')
      assert.match(await p.textContent('h1'),/paper trail/)
      await go(p,'foundry');await p.fill('#spec','{"schema":"secret"}');await p.click('#validate')
      await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('schema'))
      await p.click('#original')
      const original=JSON.parse(await p.inputValue('#spec'))
      original.title='A guest mechanism';original.worlds[0].edges=[[3,1]]
      await p.fill('#spec',JSON.stringify(original));await p.click('#validate');await p.click('[data-add=pipe]');await p.click('#publish')
      await wait(p,'#publication')
      const publicFile=await download(p,'publication')
      assert(!fs.readFileSync(publicFile,'utf8').includes('"salt"'))
      await p.setInputFiles('#checkDesign',publicFile);await wait(p,'#toLog');assert(await fits(p))
      await shot(p,'foundry-'+width)
      await go(p,'port')
      for(const id of ['admitted','portable','keys'])await p.setInputFiles('#'+id,kit+'/'+id+'.json')
      for(const [id,v] of Object.entries({id:'EXAMPLE-V11-FAM-B-01',custodian:'EXAMPLE_CUSTODIAN',reader:'EXAMPLE_APERTURE',anchor:'epoch:EPOCH-01|disposable|clock:local-only'}))await p.fill('#'+id,v)
      await p.click('#authenticate');await wait(p,'#backA')
      for(const [id,original] of [['backA','admitted'],['backP','portable'],['returnSub','external'],['returnSub','receipt']]){
        if(id==='returnSub'){await p.setInputFiles('#external',kit+'/'+original+'.json');await p.click('#readSub');await p.waitForFunction(t=>document.body.innerText.includes('Validated '+t),original)}
        assert(fs.readFileSync(await download(p,id)).equals(fs.readFileSync(kit+'/'+original+'.json')))
      }
      await shot(p,'port-'+width)
      assert(await fits(p));out.push({width,p95Ms:pacing,keyboard:true,rest:true,reload:true,foundry:true,bridge:4})
      await p.close()
    }
    const a=await tab(1365),b=await tab(390)
    for(const p of [a,b])await go(p,'partners')
    const pass=async(p,q,first=false)=>{
      const f=await download(p,'send')
      if(first)await q.fill('#finger',await p.locator('main section pre').first().textContent())
      await q.setInputFiles('#transferFile',f);await q.click('#receive2')
      await q.waitForFunction(()=>document.querySelector('#notice').textContent.length)
      assert.match(await status(q),/verified/)
      return f
    }
    await a.click('#host');await wait(a,'#send');await pass(a,b,true)
    await b.click('#host');await wait(b,'#send');await pass(b,a,true)
    for(const p of [a,b]){
      await p.fill('#reason2','One share')
      for(const i of p===a?[0,2]:[0,1])await p.check('[name=route][value="'+i+'"]')
      await p.click('#seal2');await p.waitForFunction(()=>document.querySelector('#send').textContent.includes('seal'))
    }
    const stale=await pass(a,b);await pass(b,a)
    await a.click('#backup');await a.waitForFunction(()=>document.querySelector('#notice').textContent.includes('snapshot'))
    await a.reload();await go(a,'partners');await a.click('#recover');await wait(a,'#disclose2')
    await b.setInputFiles('#transferFile',stale);await b.click('#receive2')
    await b.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Stale'))
    for(const phase of ['disclose','gold']){
      for(const p of [a,b]){await p.click('#'+phase+'2');await p.waitForFunction(t=>document.querySelector('#send').textContent.includes(t),phase)}
      await pass(a,b);await pass(b,a)
    }
    await wait(a,'#judgment')
    await a.fill('#reason3','Keep alternatives');await a.click('#judgment');await a.waitForFunction(()=>document.querySelector('#send').textContent.includes('review'));await pass(a,b)
    await shot(b,'duet-390');await shot(a,'duet-1365')
    await b.click('#analysis2');await wait(b,'#asAt');assert.match(await b.innerText('main'),/1 histories remain/)
    await a.click('#erase')
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[])
    console.log(JSON.stringify({out,duet:'two contexts · recovery, stale rejection, both locks, reveal, review, fused set',errors,remote},null,2))
  }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,850),e.stack.split('\n').slice(-4).join('\n').slice(-450));process.exitCode=1})
