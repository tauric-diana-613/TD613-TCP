#!/usr/bin/env python3
"""V6.0.3 exact-edition browser witness. Requires externally supplied Playwright/Chromium.
Use --content-only for an explicitly limited about:blank document-injection witness;
this does not claim file://, hosted navigation, shim loading, or download success.
Without --content-only, serve exact staged files and exact repository shim using --hosted-url.
"""
import argparse, hashlib, json, math, pathlib
from playwright.sync_api import sync_playwright
P=pathlib.Path(__file__).resolve().parents[1]
A=argparse.ArgumentParser(); A.add_argument('--chromium'); A.add_argument('--content-only',action='store_true'); A.add_argument('--hosted-url'); A.add_argument('--out',type=pathlib.Path); a=A.parse_args()
if not a.content_only and not a.hosted_url: A.error('--hosted-url is required for full navigation witness')
off=P/'dist/The_Same_Floor_Twice_v6.0.3.html'; hosted=P/'public-publication-candidate/wild-field/the-same-floor-twice/index.html'; comp=hosted.with_name('The_Same_Floor_Twice_AIx_Companion_v6.0.3.zip')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
W='window.__THE_SAME_FLOOR_TWICE__'; status=f'{W}.getActiveRoomView().getRoomStatus()'
report={'mode':'ABOUT_BLANK_EXACT_DOCUMENT_ONLY' if a.content_only else 'FILE_AND_HOSTED_NAVIGATION','offline_sha256':sha(off),'hosted_sha256':sha(hosted),'companion_sha256':sha(comp),'checks':{},'empirical_credit':0}
C=report['checks']
def dist(x,y):return math.dist(x,y)
def mark(k,v): C[k]=v; print(k, json.dumps(v),flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path=a.chromium,args=['--enable-unsafe-swiftshader']); report['chromium']=b.version
 try:
  page=b.new_page(viewport={'width':900,'height':600},reduced_motion='reduce',accept_downloads=True); errors=[]; console=[]; requests=[]; page.on('pageerror',lambda e:errors.append(str(e))); page.on('console',lambda m: console.append(m.text) if m.type=='error' else None); page.on('request',lambda r:requests.append(r.url))
  if a.content_only: page.set_content(off.read_text(encoding='utf-8'),wait_until='domcontentloaded')
  else: page.goto(off.as_uri(),wait_until='domcontentloaded')
  page.wait_for_function(W); assert page.evaluate(f'{W}.edition.distribution_mode')=='offline'; assert not requests or all(x.startswith(('file:','data:','blob:')) for x in requests); mark('offline_startup',{'edition':page.evaluate(f'{W}.edition'),'transport':page.url,'requests':requests[:]})
  page.locator('[data-room=foundry]').click(); assert page.locator('[data-el=gravitySelect]').input_value()=='TERRESTRIAL'; assert page.evaluate(f'{W}.controller.state.clock.snapshot().ambient_frozen'); initial=page.evaluate(f'{W}.exportRealizationSnapshot()'); neutral=page.evaluate(status); assert neutral['foundryState']['pose']['rootPos']==[0,0.04,0]; mark('default_and_reduced_motion',{'gravity':'TERRESTRIAL','ambient_frozen':True,'root':neutral['foundryState']['pose']['rootPos']})
  def point(j):
   s=page.evaluate(status); pt=s['projectedJoints'][j]; box=page.locator('[data-el=loomCanvas]').bounding_box();return box['x']+pt['x'],box['y']+pt['y']
  # Reduced motion keeps intentional articulation accessible without automatic time stepping.
  x,y=point('rWrist');page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+38,y-28,steps=3);page.mouse.up(); red=page.evaluate(status); assert dist([red['projectedJoints']['rWrist']['x'],red['projectedJoints']['rWrist']['y']],[neutral['projectedJoints']['rWrist']['x'],neutral['projectedJoints']['rWrist']['y']])>5; mark('reduced_motion_manual_articulation',True)
  # Restore while mounted; verify exact baseline and subsequent live edit classification.
  page.evaluate(f'(s)=>{W}.applySpec(s)',initial); assert page.evaluate(f'{W}.getRealizationVerification().status')=='VERIFIED_EXACT_MATCH'; assert page.evaluate(status)['foundryState']['pose']==neutral['foundryState']['pose']; mark('mounted_import',True)
  # Keep the actual room and clock subscriber, but drive frame groups manually.
  page.evaluate(f'() => {{const c={W}.controller.state.clock;c.setReducedMotion(false);c.stop();}}')
  grouped={}
  for grav in ['TERRESTRIAL','PHASON_TIDE']:
   states=[]
   for hz in [30,60,120]:
    result=page.evaluate(f'''([s,g,hz])=>{{const w={W},c=w.controller.state.clock; c._ambientSec=0.4; const ss=structuredClone(s);ss.roomsState.foundry.gravityMode=g;w.applySpec(ss);for(let i=0;i<hz/10;i++)c.step(1000/hz);const v=w.getActiveRoomView().getRoomStatus();return {{pose:v.foundryState.pose,joints:v.projectedJoints,bone:v.boneLengthInvariant.maxAbsError,finite:v.physicsFinite}};}}''',[initial,grav,hz]); assert result['finite'] and result['bone']<1e-12; states.append(result)
   base=states[-1]['joints']; maxerr=max(math.dist([v[j][k] for k in ['x','y','z']],[base[j][k] for k in ['x','y','z']]) for v in [s['joints'] for s in states] for j in base); assert maxerr<1e-9,(grav,maxerr); grouped[grav]={'max_joint_delta_px_or_depth':maxerr,'root':states[-1]['pose']['rootPos'],'frames':[3,6,12],'duration_s':0.1}
  mark('actual_frame_grouped_clock',grouped)
  page.evaluate(f'(s)=>{W}.applySpec(s)',initial); assert page.evaluate(status)['gravityEnvironment']['id']=='TERRESTRIAL'; before=page.evaluate(status); x,y=point('rWrist');page.mouse.move(x,y);page.mouse.down(); assert page.evaluate(status)['activeDragPin']['kind']=='JOINT';
  for i in range(1,4):
   page.mouse.move(x+10*i,y-7*i);page.evaluate(f'{W}.controller.state.clock.step(1000/60)')
  during=page.evaluate(status);page.mouse.up(); after=page.evaluate(status); assert after['activeDragPin'] is None and not after['foundryState']['silverHold']; assert during['foundryState']['pose']!=before['foundryState']['pose']; assert after['boneLengthInvariant']['maxAbsError']<1e-12; mark('ordinary_dynamic_joint_drag_release',{'pin':'JOINT','finite':after['physicsFinite'],'bone_error':after['boneLengthInvariant']['maxAbsError']})
  assert page.evaluate(f'{W}.getRealizationVerification().status')=='IMPORTED_VERIFIED_THEN_LOCALLY_MODIFIED'; snap=page.evaluate(f'{W}.exportRealizationSnapshot()'); page.evaluate(f'(s)=>{W}.applySpec(s)',initial); page.evaluate(f'(s)=>{W}.applySpec(s)',snap); assert page.evaluate(f'{W}.exportRealizationSnapshot().roomsState.foundry.pose')==snap['roomsState']['foundry']['pose']; assert page.evaluate(f'{W}.getRealizationVerification().status')=='VERIFIED_EXACT_MATCH'; mark('live_pose_export_and_restore',True)
  # Silver Hold: explicit exceptional rigidity, reposition, release.
  page.evaluate(f'(s)=>{W}.applySpec(s)',initial); x,y=point('sternum');page.mouse.dblclick(x,y); held=page.evaluate(status); assert held['foundryState']['silverHold']; page.evaluate(f'{W}.controller.state.clock.step(1000/30)'); assert page.evaluate(status)['foundryState']['pose']==held['foundryState']['pose']; page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+35,y-20,steps=3); moved=page.evaluate(status); page.mouse.up(); dropped=page.evaluate(status); assert not dropped['foundryState']['silverHold']; assert dist(moved['foundryState']['pose']['rootPos'],held['foundryState']['pose']['rootPos'])>0.02; assert {k:v for k,v in moved['foundryState']['pose'].items() if k!='rootPos'}=={k:v for k,v in held['foundryState']['pose'].items() if k!='rootPos'};mark('silver_hold',{'freeze':True,'rigid_reposition':True,'release':True})
  for m in ['opaline','swarm','mesh','cuirass']:
   page.locator(f'[data-geom={m}]').click();assert page.evaluate(status)['foundryState']['geomMode']==m
  for f in ['V2_CAUSTIC','SIGNED_PSI','V3_CAUSTIC']:
   page.locator(f'[data-field={f}]').click();assert page.evaluate(status)['foundryState']['fieldMode']==f
  page.locator('[data-el=opticSelect]').select_option('PHI_QUASI');assert page.evaluate(status)['foundryState']['optic']=='PHI_QUASI';mark('materials_caustics_optics',True)
  page.locator('[data-act=harmonicRing]').click();assert page.evaluate(status)['foundryState']['emitters'];page.locator('[data-act=bookmarkCompare]').click();assert page.evaluate(status)['bookmarkedCompare'];mark('acquisition_controls',True)
  roomids=['featured','chamber','phasonic','bilateral','fitting','annex']; page.evaluate(f'{W}.controller.state.clock.setReducedMotion(true)');
  for r in roomids:
   page.locator(f'[data-room={r}]').click();assert page.evaluate(f'{W}.controller.state.activeRoom')==r;assert page.evaluate(f'Boolean({W}.getActiveRoomView())')
  mark('other_six_room_mounts',roomids);assert not errors,errors;assert not console,console;mark('offline_browser_errors',{'page':errors,'console':console});page.close()
  hp=b.new_page(viewport={'width':900,'height':600},reduced_motion='reduce',accept_downloads=True); he=[]; hc=[];hp.on('pageerror',lambda e:he.append(str(e)));hp.on('console',lambda m:hc.append(m.text) if m.type=='error' else None)
  if a.content_only:hp.set_content(hosted.read_text(encoding='utf-8'),wait_until='domcontentloaded')
  else:hp.goto(a.hosted_url+'?td613_site_epoch=qualification',wait_until='domcontentloaded');assert 'td613_site_epoch' not in hp.url
  hp.wait_for_function(W); ed=hp.evaluate(f'{W}.edition');assert ed['distribution_mode']=='hosted' and ed['companion']['sha256']==sha(comp);hp.locator('[data-act=instrument]').click();link=hp.locator('.acquire-hero-download'); assert link.get_attribute('download')==comp.name and link.get_attribute('href')=='./'+comp.name
  if not a.content_only:
   with hp.expect_download() as dl:link.click()
   assert sha(pathlib.Path(dl.value.path()))==sha(comp); assert not hc,hc
  assert not he,he;mark('hosted_document',{'edition':ed,'transport':hp.url,'shim_and_download_witnessed':not a.content_only,'page_errors':he,'console_errors':hc});hp.close()
 finally:b.close()
report['overall']='LIMITED_BROWSER_PASS' if a.content_only else 'PASS'; data=json.dumps(report,indent=2)+'\n';print(data)
if a.out:a.out.write_text(data,encoding='utf-8')
