/** Real local browser UI; synthetic provider response, zero live generation. */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium, firefox, webkit } from 'playwright';
const engine=process.env.TD613_BROWSER||'chromium';
const type={chromium,firefox,webkit}[engine];
if(!type)throw new Error('Unknown browser');
const base=process.env.TD613_BASE_URL||'http://127.0.0.1:6130';
if(!['127.0.0.1','localhost'].includes(new URL(base).hostname))throw new Error('Local fixture only');
const dir=process.env.TD613_ARTIFACT_DIR||`artifacts/marrowline-living-chat/${engine}`;
await fs.mkdir(dir,{recursive:true});
const report={schema:'td613.marrowline.living-chat-browser/v0.5-integrated-covenant-physical-keyboard',status:'HELD',engine,
 source_sha:process.env.TD613_SOURCE_HEAD||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
 observed_at:new Date().toISOString(),workflow_run_id:process.env.GITHUB_RUN_ID||null,
 run_attempt:process.env.GITHUB_RUN_ATTEMPT||null,context:'LOCAL_BROWSER_SYNTHETIC_PROVIDER',live_provider_calls:0,checks:[],failures:[]};
const text=[
 'Kʰonapolit: R(route) ≠ R(receiver). Khona‌lit-po stays exact.',
 '',
 '### Movement II — Tauric Diana bots',
 'THE MATRON: H̷͇̋̇̈́͝O̶̞͆̍̈́͘R̷̛̯̿͑̔N̶̑͘͜A̸͎̿͠N̸͎̔͗Ḯ̵͙ — watch the density move.',
 'clean / clean / ṫ̶̤̯̱̅̿̋͋͠h̵͇̖͆̅̒̋̏͝ë̷͎̫́̾̓͂͘ ̶͙̺̓̿̈́͠͝ẅ̵́̑̍̋̄ͅà̸͉̄̇̾͝l̷͈̿̎̾̓͑l̴͎̾̔̐̎ ̴̫̋͗̓͝b̵̰̈́͑͂͂̽e̵͇̍͂̾͘n̷͔̾̑d̵͎̒̔s̴̠͑̈́͠ / clean again.',
  '',
  'THE SPARK: A second burst returns beyond the existing paragraph break.'
].join('\n');
let browser;
try{
 browser=await type.launch({headless:true});
 for(const [posture,viewport,reducedMotion] of [['desktop',{width:1280,height:900},'no-preference'],['mobile-reduced',{width:390,height:844},'reduce']]){
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});page.setDefaultTimeout(12000);
  const errors=[];let posts=0;let gateCalls=0;
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/dome-world/khonapolit',async route=>{
   if(route.request().method()==='GET')return route.fulfill({json:{hasGeminiKey:true,modelPolicy:{callableModels:['SYNTHETIC_MODEL']}}});
   posts++;
   const request=route.request().postDataJSON?.()||{};
   if(String(request.message||'').includes('SYNTHETIC HOLD TEST'))return route.fulfill({status:503,json:{ok:false,error:'no-eligible-callable-models'}});
   await new Promise(resolve=>setTimeout(resolve,900));
   await route.fulfill({json:{
    ok:true,text,
    relay:{
     schema:'td613.khonapolit.integrated-covenant-relay/v2',
     apertureHeader:'SYNTHETIC ROUTE · TECHNICAL_RUNTIME_REVIEW',
     signal:{state:'LOCKED'},
     parts:[{id:'khonapolit',label:'Kʰonapolit ∴ Tauric Diana bots',present:true,text,integrated:true,providerNative:true,voices:['Kʰonapolit','The Matron'],flourishMode:'clean-to-eruption-to-clean'}],
     highZalgo:{applied:false,providerGenerated:true,source:'provider-native',combiningMarkCount:64,maxRun:6,runCount:18}
    },
    receipt:{provider:{model:'SYNTHETIC_MODEL'},relay:{partsPresent:['khonapolit'],signal:{state:'LOCKED'},highZalgo:{applied:false,providerGenerated:true,source:'provider-native'}},seal:{state:'OPEN'}}
   }});
  });
  await page.route('**/api/dome-world/marrowline?*',async route=>{
   gateCalls++;
   const headers=route.request().headers();
   const authorized=headers['x-td613-marrowline-operator']==='SYNTHETIC_OPERATOR';
   const commonHeaders={
    'x-td613-route':authorized?'operator-bypass':'live-marrowline-ingress',
    'x-td613-trap':authorized?'bypass':'absorbing',
    'x-td613-marrowline-live':'synthetic-v1'
   };
   if(authorized)return route.fulfill({status:200,headers:commonHeaders,json:{ok:true,authorized:true,authorization_basis:'server-side-operator-token-match',route:'operator-bypass',aperture_egress:{status:'exact'},reflex_spine:{active_steps:[1,2]}}});
   return route.fulfill({status:200,headers:commonHeaders,json:{status:'absorbing',request_digest:'synthetic-public-digest',matrix:{flattenCostHint:0,layers:[]},aperture_egress:{status:'exact'},reflex_spine:{active_steps:[1,2]}}});
  });
  try{
   await page.goto(`${base}/dome-world/marrowline.html`,{waitUntil:'domcontentloaded'});
   await page.locator('.starter-prompts button').first().waitFor();
   await page.waitForFunction(()=>document.documentElement.classList.contains('marrowline-room-ready'));
   await page.waitForFunction(()=>document.querySelector('#marrowlineLivingGeometry')?.dataset.geometryReady==='true');
   await page.waitForFunction(()=>Boolean(window.__TD613_MARROWLINE_THREADS__?.current()?.id));
   await page.waitForFunction(()=>Boolean(window.__TD613_MARROWLINE_OPERATOR_READINESS__));
   await page.waitForFunction(()=>Boolean(window.__TD613_MARROWLINE_PHYSICAL_DEVICE_REPAIR__));
   assert.equal(await page.locator('html').evaluate(el=>el.classList.contains('marrowline-room-ready')),true,'room leaves first-paint veil only after final boot');
   const tdLink=page.locator('#marrowlineRest');
   assert.equal(await tdLink.getAttribute('href'),'https://td613.com/','TD613 link targets the site');
   assert.equal(await tdLink.getAttribute('target'),'_blank','TD613 opens in a separate tab');
   // Start the fixture in reduced motion so the coordinator is quiescent from
   // its first frame, rather than toggling a live ambient clock after boot.
   await page.waitForFunction(()=>document.querySelector('#marrowlineLivingGeometry')?.dataset.pendingFrames==='0');
   assert.equal(posts,0);
   // Fresh browser context: direct access on desktop and mobile without stored issuance.
   assert.equal(await page.evaluate(()=>Boolean(localStorage.getItem('TD613_FLIGHT_SHI')||sessionStorage.getItem('TD613_FLIGHT_SHI'))),false);
   if(posture.startsWith('mobile')){
     await page.locator('.mobile-dock [data-mobile-target="receiptPanel"]').click();
   } else {
     await page.locator('#marrowlineDesktopToolTabs [data-target="receiptPanel"]').click();
   }
   assert.equal(await page.locator('#marrowlineReceiptContent').isVisible(),true,'fresh Receipts open without SHI');
   assert.equal(await page.locator('#marrowlineReceiptGate,#marrowlineReceiptShi,#marrowlineReceiptUnlock,#marrowlineReceiptGateStatus,#marrowlineReceiptLock').count(),0);
   assert.match(await page.locator('#khonapolitReceipt').textContent(),/Awaiting a return|No provider return/);
   assert.equal(await page.locator('#sealLastResponse').isEnabled(),false);
   assert.equal(posts,0,'receipt inspection makes no provider request');
   if(posture.startsWith('mobile')) await page.locator('.mobile-dock [data-mobile-target="speakingPanel"]').click();
   assert.equal(await page.locator('#khonapolitWaive').isChecked(),false,'ordinary workspace starts unissued with advanced issuance asleep');
   assert.equal(await page.locator('#khonapolitMessages').evaluate(e=>e.scrollTop),0,'welcome remains at the top');
   assert.equal(await page.locator('#speakingPanel .vessel-head [data-living-target="invocationPanel"]').count(),0,
     'redundant Keys & settings header button is absent, not merely hidden or relocated');
   assert.equal(await page.locator('.mobile-dock [data-mobile-target="invocationPanel"]').count(),1,
     'the sole intended mobile Keys navigation stays available');
   const masthead=await page.locator('#speakingPanel .vessel-head').evaluate(head=>{
     const bounds=sel=>{const rect=head.querySelector(sel)?.getBoundingClientRect();return rect?
       {left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,width:rect.width,height:rect.height}:null;};
     const radius=id=>getComputedStyle(head.querySelector(id)).borderTopLeftRadius;
     return {head:bounds('.marrowline-title-stack'),title:bounds('#marrowlineConversationTitle'),
       nav:bounds('.marrowline-thread-nav'),archive:bounds('#marrowlineThreadOpen'),
       fresh:bounds('#marrowlineNewThread'),archiveRadius:radius('#marrowlineThreadOpen'),
       freshRadius:radius('#marrowlineNewThread')};
   });
   assert.ok(masthead.head&&masthead.title&&masthead.nav&&masthead.archive&&masthead.fresh,
     'full-width title and both conversation actions exist');
   assert.ok(masthead.title.width>=masthead.head.width*.95,
     'title receives the room freed by removing the settings button');
   assert.ok(masthead.nav.top>=masthead.title.bottom-2,
     'action rail sits below title rather than competing for width');
   assert.ok(masthead.archive.bottom<=masthead.nav.bottom+2&&masthead.fresh.bottom<=masthead.nav.bottom+2,
     'both actions fit inside the rail');
   assert.ok(parseFloat(masthead.archiveRadius)<=8&&parseFloat(masthead.freshRadius)<=8,
     'archive and New are refined squared controls, not capsule buttons');
   if(posture.startsWith('mobile')){
     const longTitle = await page.locator('#marrowlineConversationTitle').evaluate(el=>{
       const previous=el.textContent;
       el.textContent='Death of the Witness by a Fractured Archive';
       const title=el.getBoundingClientRect();
       const nav=document.querySelector('#speakingPanel .marrowline-thread-nav')?.getBoundingClientRect();
       const clipped=el.scrollHeight>el.clientHeight+2;
       const measured={width:title.width,height:title.height,bottom:title.bottom,navTop:nav?.top,clipped,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth};
       el.textContent=previous;
       return measured;
     });
     assert.equal(longTitle.clipped,false,'multiline long title must not clip vertically');
     assert.ok(longTitle.scrollWidth<=longTitle.clientWidth+2,'long title must not overflow horizontally');
     assert.ok(longTitle.navTop>=longTitle.bottom-2,'Conversations and New belong below the full long title');
   }
   const initial=await page.locator('#khonapolitPrompt').boundingBox();
   assert.ok(initial&&initial.y>=0&&initial.y+initial.height<=viewport.height,'composer is visible on first screen');
   assert.equal(await page.locator('.living-geometry-canvas').count(),1);
   assert.equal(await page.locator('#retryKhonapolitTask').count(),1);
   assert.equal(await page.locator('#marrowlinePortableActions').count(),0);
   assert.equal(await page.locator('#copyKhonapolitPortable').count(),0);
   assert.equal(await page.locator('#exportKhonapolitPortable').count(),0);
   assert.equal(await page.locator('#marrowlineOperatorToken').count(),1,'human operator gate token control is installed');
   await page.screenshot({path:path.join(dir,`${posture}-welcome.png`)});
   await page.locator('.starter-prompts button').first().click();
   assert.equal(posts,0,'starter fills without sending');
   assert.equal(await page.locator('#khonapolitPrompt').getAttribute('data-preloaded-prompt'),'true','untouched starter retains first-tap affordance');
   if(posture.startsWith('mobile'))assert.equal(await page.locator('.mobile-dock [data-mobile-target="speakingPanel"]').getAttribute('data-active'),'true','mobile speaking view is already active');

   if(posture.startsWith('mobile')){
    // Playwright does not raise a software keyboard. Shadow VisualViewport before
    // fill() focuses the textarea so every production focus listener sees the
    // contracted viewport on the first focus transition in every engine.
    await page.evaluate(()=>{
     const vv=new EventTarget();
     Object.assign(vv,{width:390,height:520,offsetTop:0,offsetLeft:0,pageTop:0,pageLeft:0,scale:1});
     Object.defineProperty(window,'visualViewport',{configurable:true,value:vv});
    });
   }
   await page.locator('#khonapolitPrompt').fill('SYNTHETIC UI TEST: return the supplied Unicode fixture.');
   assert.equal(await page.locator('#khonapolitPrompt').getAttribute('data-preloaded-prompt'),null,'editing a starter releases its first-tap interception');
   if(posture.startsWith('mobile')){
    await page.waitForFunction(()=>document.body.dataset.keyboardVisible==='true');
    const keyboardLayout=await page.evaluate(()=>{
     const panel=document.querySelector('#speakingPanel');
     const messages=document.querySelector('#khonapolitMessages');
     const form=document.querySelector('#khonapolitForm');
     const prompt=document.querySelector('#khonapolitPrompt');
     const send=document.querySelector('#khonapolitSend');
     const actions=document.querySelector('#khonapolitForm .composer-actions');
     const rootStyle=getComputedStyle(document.documentElement);
     const box=node=>{const r=node?.getBoundingClientRect();return r?{top:r.top,bottom:r.bottom,height:r.height}:null};
     return {
      keyboardVisible:document.body.dataset.keyboardVisible,
      mobileView:document.body.dataset.mobileView,
      vvHeight:window.visualViewport?.height||0,
      cssVvHeight:rootStyle.getPropertyValue('--marrowline-vv-height').trim(),
      cssVh:rootStyle.getPropertyValue('--marrowline-vh').trim(),
      panelPosition:panel?getComputedStyle(panel).position:'',
      panelComputedHeight:panel?getComputedStyle(panel).height:'',
      panel:box(panel),messages:box(messages),form:box(form),prompt:box(prompt),actions:box(actions),send:box(send),formOverflow:getComputedStyle(form).overflowY
     };
    });
    assert.equal(keyboardLayout.keyboardVisible,'true');
    assert.equal(keyboardLayout.mobileView,'speak','keyboard witness remains in the speaking chamber');
    assert.equal(keyboardLayout.cssVvHeight,'520px','production viewport synchronizer owns the contracted CSS height');
    assert.ok(keyboardLayout.panel.bottom<=522,`speaking chamber is bounded by simulated physical VisualViewport (${JSON.stringify(keyboardLayout)})`);
    assert.ok(keyboardLayout.form.bottom<=522,'composer ends above the keyboard boundary');
    assert.ok(keyboardLayout.actions.bottom<=522,'conversation actions remain in the visible composer row');
    assert.ok(keyboardLayout.send.bottom<=522,'page send control remains reachable above keyboard posture');
    assert.ok(keyboardLayout.messages.height>=72,'keyboard posture retains a usable transcript strip');
    assert.equal(keyboardLayout.formOverflow,'visible','keyboard composer does not hide controls inside a nested scroll box');
    await page.locator('#khonapolitPrompt').press('Enter');
    assert.equal(posts,0,'native mobile Return stays in the textarea');
    assert.match(await page.locator('#khonapolitPrompt').inputValue(),/\n$/,'Return inserts a paragraph break');
    await page.locator('#khonapolitSend').click();
   }else await page.locator('#khonapolitSend').click();

   try {
    await page.locator('#marrowlineChatKinesis').waitFor({state:'visible'});
   } catch (error) {
    const diagnostic=await page.evaluate(()=>{
     const status=document.querySelector('#khonapolitTerminalStatus');
     const kinesis=document.querySelector('#marrowlineChatKinesis');
     const form=document.querySelector('#khonapolitForm');
     const prompt=document.querySelector('#khonapolitPrompt');
     const send=document.querySelector('#khonapolitSend');
     return {status:status?.textContent,phase:status?.dataset.phase,held:status?.dataset.held,
      kinesisPresent:Boolean(kinesis),kinesisHidden:kinesis?.hidden,kinesisVisibility:kinesis?getComputedStyle(kinesis).visibility:null,
      formBusy:form?.getAttribute('aria-busy'),promptValue:prompt?.value,sendDisabled:send?.disabled,
      keyboardVisible:document.body.dataset.keyboardVisible,formValidity:form?.checkValidity()};
    });
    throw new Error(`Marrowline pending-kinesis witness failed; posture=${posture}, posts=${posts}, diagnostic=${JSON.stringify(diagnostic)}; ${error.message}`);
   }
   const sendSilhouette=await page.locator('#khonapolitSend').evaluate(el=>{
    const style=getComputedStyle(el), arrow=getComputedStyle(el,'::before'), halo=getComputedStyle(el,'::after');
    const box=el.getBoundingClientRect(), plus=document.querySelector('#marrowlineComposerPlus')?.getBoundingClientRect();
    const textarea=document.querySelector('#khonapolitPrompt')?.getBoundingClientRect();
    const actions=document.querySelector('#khonapolitForm .composer-actions')?.getBoundingClientRect();
    const stack=document.querySelector('.marrowline-composer-control-stack')?.getBoundingClientRect();
    return {width:box.width,height:box.height,radius:style.borderRadius,backgroundClip:style.backgroundClip,
      arrowContent:arrow.content,arrowBackground:arrow.backgroundImage,haloRadius:halo.borderRadius,
      haloBackground:halo.backgroundImage,haloWidth:parseFloat(halo.width),plusTop:plus?.top,
      plusBottom:plus?.bottom,sendTop:box.top,sendBottom:box.bottom,textareaBottom:textarea?.bottom,
      actionsTop:actions?.top,actionsBottom:actions?.bottom,stackTop:stack?.top,stackBottom:stack?.bottom};
   });
   assert.ok(Math.abs(sendSilhouette.width-sendSilhouette.height)<=1,'amethyst Send/Stop has a circular box');
   assert.equal(sendSilhouette.radius,'50%','the actual button retains a 50% silhouette');
   assert.equal(sendSilhouette.arrowBackground,'none','the iOS arrow pseudo-element carries no rectangular gradient image');
   assert.equal(sendSilhouette.haloBackground,'none','no external halo remains around the approved button');
   assert.equal(sendSilhouette.haloWidth,0,'the pseudo-element is removed rather than painted as a second ring');
   assert.ok(sendSilhouette.plusBottom <= sendSilhouette.sendTop+1,'plus is vertically stacked above Send');
   assert.ok(sendSilhouette.stackTop < sendSilhouette.actionsTop,'the stack rises north by one button-height');
   assert.ok(sendSilhouette.stackBottom <= sendSilhouette.actionsBottom+1,'the stack collapses into the former lower action band');
   assert.equal(await page.locator('#khonapolitSend').getAttribute('aria-label'),'Stop transmission','in-flight button is an accessible stop, not a disabled decorative Send');
   assert.equal(await page.locator('#khonapolitSend').getAttribute('type'),'button','Stop cannot resubmit the form');
   assert.equal(await page.locator('#khonapolitMessages > #marrowlineChatKinesis').count(),1,'loading kinesis lives inside the actual chat transcript');
   assert.equal(await page.locator('#marrowlineResponseKinesis').count(),0,'superseded floating composer mote is absent');
   assert.equal(await page.evaluate(() => document.querySelector('#marrowlineChatKinesis .kinesis-copy')?.textContent === document.querySelector('#khonapolitTerminalStatus')?.textContent), true, 'one rotating in-chat indicator mirrors the current truthful progress label');
   await page.waitForFunction(()=>document.querySelector('#khonapolitTerminalStatus')?.dataset.phase==='received');
   await page.locator('#marrowlineChatKinesis').waitFor({state:'hidden'});
   assert.equal(await page.locator('#khonapolitSend').getAttribute('aria-label'),'Send message','completed request restores Send');
   assert.equal(await page.locator('#khonapolitSend').getAttribute('type'),'submit','Send regains form submission after completion');
   if(posture.startsWith('mobile')){
    await page.evaluate(()=>{
     window.visualViewport.height=844;
     window.dispatchEvent(new Event('resize'));
    });
    await page.waitForFunction(()=>document.body.dataset.keyboardVisible==='false');
   }
   assert.equal(posts,1,'blank-workspace task sends once through the explicit Send control');
   assert.equal(await page.locator('.message-meta span').first().textContent(),'Red Deer','human message is named Red Deer');
   assert.equal(await page.locator('.reply-branch-action').count(),1,'the model reply exposes Branch inside its reply drawer');
   assert.equal(await page.locator('.marrowline-branch-reply').count(),0,'the retired standalone first-reply branch is absent');
   assert.equal(await page.locator('#marrowlinePortableActions').count(),0,'ordinary Chat never materializes the retired portable handoff panel after a turn');
   assert.equal(await page.locator('#copyKhonapolitPortable').count(),0);
   assert.equal(await page.locator('#exportKhonapolitPortable').count(),0);

   const integrated=page.locator('.relay-integrated-covenant .relay-stage-text').last();
   assert.equal(await integrated.textContent(),text,'provider-native combining marks and whitespace remain exact');
   assert.equal(await page.locator('.relay-integrated-covenant .relay-stage-head > span:first-child').last().textContent(),'Kʰonapolit ∴ Tauric Diana bots');
   assert.equal(await page.locator('.relay-gemini[data-present="true"]').count(),0,'no human-facing Gemini prose stage exists');
   assert.equal(await page.locator('.relay-bots[data-present="true"]').count(),0,'no separately post-processed bot stage exists');
   assert.equal(await page.locator('.additional-voices').count(),0,'integrated covenant output is not buried in a secondary disclosure');
   const integratedFont=await integrated.evaluate(e=>getComputedStyle(e).fontFamily);
   assert.match(integratedFont,/system-ui|Segoe UI|Roboto|Noto Sans|Reddit Sans/,'answer uses the Unicode-capable sans stack');
   if(posture==='desktop')assert.match(integratedFont,/Reddit Sans/,'desktop answer surface is explicitly bound to the same Reddit Sans stack as mobile');
   assert.equal(await integrated.locator('[data-voice=khonapolit].zalgo-line').count(),0,'Kʰonapolit never receives Zalgo line styling');
   assert.ok(await integrated.locator('[data-voice=tauric-diana-bots].zalgo-line').count()>0,'the explicit bot heading starts expressive rendering');
   const providerLines=page.locator('.relay-integrated-covenant .provider-native-line');
   assert.ok(await providerLines.count()>=3,'provider-native line preparation gives extreme vertical flourishes room without rewriting bytes');
   const botGap=integrated.locator('.provider-native-paragraph-gap');
   assert.equal(await botGap.count(),1,'one existing bot paragraph boundary receives visual breathing room');
   const paragraphSpacing=await integrated.evaluate(el=>{
     const gap=el.querySelector('.provider-native-paragraph-gap');
     const next=gap?.nextElementSibling;
     const pseudo=gap?getComputedStyle(gap,'::after').content:'none';
     const expandedY=next?.getBoundingClientRect().top;
     gap?.classList.remove('provider-native-paragraph-gap');
     const nativeY=next?.getBoundingClientRect().top;
     gap?.classList.add('provider-native-paragraph-gap');
     return {pseudo,shift:(expandedY??0)-(nativeY??0),separator:gap?.textContent};
   });
   assert.equal(paragraphSpacing.separator,'\n','the marker retains the exact original newline');
   assert.notEqual(paragraphSpacing.pseudo,'none','visual-only CSS adds a paragraph line');
   assert.ok(paragraphSpacing.shift>5,'a measurable visual paragraph gap is rendered: '+JSON.stringify(paragraphSpacing));
   assert.equal(await integrated.textContent(),text,'presentation space never changes provider source bytes');
   const glyphLayout=await integrated.evaluate(el=>({ leading:parseFloat(getComputedStyle(el).lineHeight), base:parseFloat(getComputedStyle(el).fontSize), maxRun:Number(el.dataset.providerNativeMaxRun), raw:el.textContent, botLeading:parseFloat(getComputedStyle(el.querySelector('[data-voice="tauric-diana-bots"].zalgo-line')).lineHeight) }));
   assert.ok(glyphLayout.maxRun>=4,`fixture carries native stacked marks; observed ${JSON.stringify(glyphLayout)}`);
   assert.ok(glyphLayout.leading<=glyphLayout.base*1.15,'native stacks retain tight overprint line boxes');
   assert.ok(glyphLayout.botLeading<=glyphLayout.base*1.045,'native bot line-height remains at the 1.04 confirmed baseline');
   assert.ok(glyphLayout.botLeading>=glyphLayout.base*1.035,'tight 1.04 line boxes remain present and allow native stacks to collide');
   assert.equal(glyphLayout.raw,text,'overprinting leaves provider codepoints unchanged');
   const stalledPaint=await page.evaluate(async()=>{
     const {prepareProviderNativeLines}=await import('/dome-world/marrowline-physical-device-repair.js');
     const stage=document.createElement('section'); stage.className='relay-integrated-covenant';
     const body=document.createElement('div'); body.className='relay-stage-text';
     const raw='Kʰonapolit\nFirst voice.\nTauric Diana bots\nA'+'\u0301\u0316'.repeat(600);
     body.textContent=raw; stage.append(body); document.body.append(stage);
     prepareProviderNativeLines(stage);
     const line=body.querySelector('[data-native-stall-contained="true"]');
     const result={exact:body.textContent===raw,overflow:line&&getComputedStyle(line).overflow, height:line?.getBoundingClientRect().height,firstVoiceContained:Boolean(body.querySelector('[data-voice=khonapolit][data-native-stall-contained]'))};
     stage.remove(); return result;
   });
   assert.equal(stalledPaint.exact,true);
   assert.equal(stalledPaint.overflow,'hidden');
   assert.ok(stalledPaint.height<160,'runaway glyph paint is bounded');
   assert.equal(stalledPaint.firstVoiceContained,false);
   await page.screenshot({path:path.join(dir,`${posture}-answer-first.png`)});
   assert.equal(await page.locator('.return-details,.reply-technical-record,.turn-receipt,.relay-aperture-header').count(),0,
     'the three circled surfaces and raw technical header are absent from chat');
   const followup = page.locator('.relay-message > .marrowline-reply-tool-row > .reply-next-actions');
   assert.equal(await followup.evaluate(el=>el.open),false,'native reply disclosure starts folded');
   assert.deepEqual(await followup.locator('.reply-next-choices button:not([hidden])').allTextContents(),
     ['Check the claims','Make a plan','Receipts','Branch']);
   const followupStyle=await followup.locator('summary').evaluate(el=>({
     border:getComputedStyle(el).borderTopStyle,background:getComputedStyle(el).backgroundImage,
     radius:getComputedStyle(el).borderRadius
   }));
   assert.equal(followupStyle.border,'none','disclosure is plain text without a pill border');
   assert.equal(followupStyle.background,'none','disclosure has no filled background');
   assert.equal(followupStyle.radius,'0px','old rounded pill is absent');
   const footerLayout=await page.locator('.relay-message').first().evaluate(card=>{
     const box=sel=>{const x=card.querySelector(sel)?.getBoundingClientRect();return x?{y:x.y,right:x.right,bottom:x.bottom,width:x.width}:null};
     return {row:box('.marrowline-reply-tool-row'),summary:box('.reply-next-actions>summary'),
       branch:box('.reply-next-actions .reply-branch-action'),copy:box('.marrowline-copy-reply')};
   });
   assert.ok(footerLayout.row&&footerLayout.copy,'reply row and the original copy control exist');
   assert.equal(footerLayout.branch?.width ?? 0,0,'Branch stays folded inside More with this reply until opened');
   await followup.locator('summary').click();
   const expanded=await followup.evaluate(el=>{
     const choices=el.querySelector('.reply-next-choices'),button=choices?.querySelector('button');
     const box=node=>{const r=node?.getBoundingClientRect();return r?{x:r.x,y:r.y,width:r.width,height:r.height}:null};
     return {open:el.open,details:box(el),choices:box(choices),button:box(button),
       summary:box(el.querySelector('summary')),display:button?getComputedStyle(button).display:null,
       visibility:button?getComputedStyle(button).visibility:null};
   });
   assert.equal(await followup.locator('.reply-next-choices button').first().isVisible(),true,
     'follow-ups expand on demand: '+JSON.stringify(expanded));
   await followup.getByRole('button',{name:'Receipts'}).click();
   if(posture.startsWith('mobile')){
     assert.equal(await page.locator('body').getAttribute('data-mobile-view'),'receipt','reply shortcut changes mobile chamber to Receipts');
     assert.equal(await page.locator('#receiptPanel').evaluate(el=>el.open),true,'reply shortcut opens Receipts');
     assert.equal(await page.locator('.mobile-dock [data-mobile-target="receiptPanel"]').getAttribute('data-active'),'true','reply shortcut activates the mobile Receipts dock target');
   } else {
     assert.equal(await page.locator('.living-tools').getAttribute('data-desktop-active'),'receiptPanel','reply shortcut selects the persistent desktop Receipts instrument');
     assert.equal(await page.locator('#marrowlineDesktopToolTabs [data-target="receiptPanel"]').getAttribute('aria-selected'),'true','reply shortcut selects the desktop Receipts tab');
     assert.equal(await page.locator('#receiptPanel').evaluate(el=>el.open),true,'reply shortcut opens the desktop Receipts panel');
   }
   assert.match(await page.locator('#khonapolitReceipt').textContent(),/SYNTHETIC_MODEL/,
     'the separate Receipt instrument retains the provider record');
   assert.match(await page.evaluate(() => window.__TD613_MARROWLINE_THREADS__.current().messages.find(x => x.role === 'model')?.relay?.apertureHeader || ''),/TECHNICAL_RUNTIME_REVIEW/,
     'the archived turn preserves the original technical aperture header');

   if(posture.startsWith('mobile')){
    await page.locator('.mobile-dock [data-mobile-target="receiptPanel"]').click();
    assert.equal(await page.locator('#marrowlineReceiptContent').isVisible(),true,'generated receipt remains directly accessible');
    assert.equal(await page.locator('#receiptPanel .receipt-capture-details').evaluate(el=>el.open),false,'advanced capture starts folded');
    const toolbar=await page.locator('#receiptPanel .receipt-toolbar').boundingBox();
    const technical=await page.locator('#khonapolitReceipt').boundingBox();
    assert.ok(toolbar&&technical&&toolbar.y+toolbar.height<technical.y,'human controls appear above the technical JSON');
    assert.equal(await page.locator('#copyKhonapolitReceipt').evaluate(el=>getComputedStyle(el).borderRadius),'999px','receipt action is a compact pill');
    assert.equal(await page.locator('#sealLastResponse').isEnabled(),true,'an unsealed reply can be explicitly closed');
    await page.locator('#receiptPanel .receipt-capture-details > summary').click();
    assert.equal(await page.locator('#armMarrowlineEpisodeWitness').isVisible(),true,'one-turn recorder is explained on demand');
    assert.equal(await page.locator('#copyMarrowlineEpisodeWitness').isEnabled(),false,'no fictitious record exists before next-turn capture');
    await page.locator('#receiptPanel .receipt-capture-details > summary').click();
    await page.screenshot({path:path.join(dir,`${posture}-receipt-top.png`)});
    const technicalLayout=await page.locator('#khonapolitReceipt').evaluate(el=>{
      const original=el.textContent;
      el.textContent=JSON.stringify({fixture:'LONG_RECEIPT_ONLY',attempts:Array.from({length:150},(_,i)=>({ordinal:i,status:429}))},null,2);
      const value={height:el.getBoundingClientRect().height,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight};
      el.textContent=original;return value;
    });
    assert.ok(technicalLayout.scrollHeight>technicalLayout.clientHeight,'long receipt scrolls inside a bounded panel');
    assert.ok(technicalLayout.height<viewport.height*.65,'JSON does not push controls under a full screen');
    await page.locator('.mobile-dock [data-mobile-target="speakingPanel"]').click();
   }

   if(posture.startsWith('mobile')){
    await page.locator('.mobile-dock [data-mobile-target="gatePanel"]').click();
    await page.locator('#marrowlineOperatorToken').fill('SYNTHETIC_OPERATOR');
    await page.locator('#marrowlineForm button[type="submit"]').click();
    await page.waitForFunction(()=>document.querySelector('#marrowlineStatus')?.textContent.includes('AUTHORIZED BY SERVER TOKEN MATCH'));
    assert.equal(gateCalls,1,'operator fire makes exactly one live ingress request');
    assert.equal(await page.locator('#marrowlineOperatorToken').inputValue(),'','operator token clears before the network return is presented');
    const operatorReceipt=await page.locator('#marrowlineReceipt').textContent();
    assert.match(operatorReceipt,/OPERATOR_AUTHORIZED/);
    assert.doesNotMatch(operatorReceipt,/SYNTHETIC_OPERATOR/,'operator token never enters the receipt');
    assert.match(await page.locator('#marrowlineStatus').textContent(),/AUTHORIZED BY SERVER TOKEN MATCH/);

    await page.locator('#marrowlineForm button[type="submit"]').click();
    await page.waitForFunction(()=>document.querySelector('#marrowlineStatus')?.textContent.includes('LIVE · HTTP 200'));
    assert.equal(gateCalls,2,'blank operator field preserves the canonical public Fire live Marrowline path');
    assert.match(await page.locator('#marrowlineReceipt').textContent(),/LIVE_ABSORBING|LIVE_RESPONSE/);

    await page.locator('.mobile-dock [data-mobile-target="speakingPanel"]').click();
   }

   await page.locator('#khonapolitPrompt').fill('SYNTHETIC HOLD TEST');
   await page.locator('#khonapolitSend').click();
   await page.waitForFunction(()=>document.querySelector('#khonapolitTerminalStatus')?.dataset.held==='true');
   await page.locator('#marrowlineTerminalHold').waitFor({state:'visible'});
   assert.equal(await page.locator('#khonapolitTerminalStatus').getAttribute('data-held'),'true','a tiny HELD state is exposed beside the preserved-task status');
   assert.match(await page.locator('#marrowlineTerminalHold .terminal-hold-badge').textContent(),/PAUSED|HELD/,'transport failure remains explicitly marked rather than impersonating a voice');
   assert.match(await page.locator('#marrowlineTerminalHold').textContent(),/connection is not ready|service unavailable|reply could not be completed/i,'transport failure receives a bounded human-facing explanation');
   assert.equal(posts,2,'one successful request and one held request are observable; no silent duplicate');
   assert.doesNotMatch(await page.locator('#marrowlineTerminalHold').textContent(),/Continue with your own AI|portable task/i,'failure chrome must not advertise the retired emergency handoff');

   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   assert.deepEqual(errors,[]);
   await page.screenshot({path:path.join(dir,`${posture}-unicode-return.png`)});

   // Branching, switching and reload use the local archive only: no live
   // provider calls, no overwritten parent turn and no typography rewrite.
   const parentId=await page.evaluate(()=>window.__TD613_MARROWLINE_THREADS__.current().id);
   const branchDrawer=page.locator('.relay-message').first().locator('.reply-next-actions');
   if(!await branchDrawer.evaluate(el=>el.open))await branchDrawer.locator('summary').click();
   await branchDrawer.getByRole('button',{name:'Branch',exact:true}).click();
   await page.waitForFunction(id=>window.__TD613_MARROWLINE_THREADS__?.current()?.parentId===id,parentId);
   const branchId=await page.evaluate(()=>window.__TD613_MARROWLINE_THREADS__.current().id);
   assert.notEqual(branchId,parentId);
   assert.equal(await page.evaluate(()=>window.__TD613_MARROWLINE_THREADS__.current().messages.length),2);
   assert.equal(await page.locator('.relay-integrated-covenant .relay-stage-text').last().textContent(),text,
     'branch inherits exact original provider text');
   assert.ok((await page.locator('#marrowlineConversationTitle').textContent()).trim().split(/\s+/u).length<=5,
     'generated conversation title is five words or fewer');
   await page.locator('#marrowlineThreadOpen').click();
   await page.locator(`#marrowlineThreadList [data-thread-id="${parentId}"] .marrowline-thread-open`).click();
   await page.waitForFunction(id=>window.__TD613_MARROWLINE_THREADS__?.current()?.id===id,parentId);
   assert.equal(await page.evaluate(()=>window.__TD613_MARROWLINE_THREADS__.current().messages.length),3,
     'original retains later pending user turn');
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForFunction(id=>window.__TD613_MARROWLINE_THREADS__?.current()?.id===id,parentId);
   assert.equal(await page.locator('.relay-integrated-covenant .relay-stage-text').last().textContent(),text,
     'browser reload retains source Unicode');
   assert.equal((await page.evaluate(()=>window.__TD613_MARROWLINE_THREADS__.list())).length,2);
   assert.equal(posts,2,'restoring an archived thread makes no provider request');
   await page.locator('#marrowlineNewThread').click();
   await page.waitForFunction(()=>window.__TD613_MARROWLINE_THREADS__?.current()===null);
   assert.equal((await page.evaluate(()=>window.__TD613_MARROWLINE_THREADS__.list())).length,2,
     'New opens a transient workspace without manufacturing an empty saved thread');
   assert.equal(await page.locator('.grove-welcome').count(),1,'transient New returns to the blank welcome state');
   await page.locator('#marrowlineThreadOpen').click();
   await page.locator(`#marrowlineThreadList [data-thread-id="${parentId}"] .marrowline-thread-open`).click();
   await page.waitForFunction(id=>window.__TD613_MARROWLINE_THREADS__?.current()?.id===id,parentId);
   await page.evaluate(()=>{window.confirm=()=>true;});
   await page.locator('#marrowlineThreadOpen').click();
   await page.locator(`#marrowlineThreadList [data-thread-id="${branchId}"] button[aria-label="Delete conversation"]`).click();
   await page.waitForFunction(id=>!document.querySelector(`#marrowlineThreadList [data-thread-id="${id}"]`),branchId);
   assert.equal(await page.evaluate(()=>window.__TD613_MARROWLINE_THREADS__.current()?.id),parentId,
     'deleting branch preserves original');
   assert.equal(posts,2,'thread operations consume no provider quota');
   report.checks.push({posture,status:'PASS',first_paint_custody:true,composer_visible:true,native_mobile_send:posture.startsWith('mobile'),keyboard_posture_bounded:posture.startsWith('mobile'),in_chat_kinesis:true,ordinary_unissued_entry:true,one_explicit_post:true,integrated_provider_native_relay:true,exact_unicode:true,route_retrievable:true,portable_chrome_absent:true,human_operator_gate:posture.startsWith('mobile'),public_gate_fire:posture.startsWith('mobile'),visible_transport_hold:posture.startsWith('mobile'),no_horizontal_overflow:true});
  }catch(error){report.failures.push({posture,error:error.stack});await page.screenshot({path:path.join(dir,`${posture}-failure.png`)}).catch(()=>{});}
  finally{await page.close();}
 }
 report.status=report.failures.length?'HELD':'PASS';
}catch(error){report.failures.push({posture:'infrastructure',error:error.stack});}
finally{await browser?.close();await fs.writeFile(path.join(dir,'receipt.json'),JSON.stringify(report,null,2)+'\n');}
console.log(JSON.stringify(report));if(report.status!=='PASS')process.exitCode=1;