#!/usr/bin/env python3
"""Integrated exact offline HTML document-injection witness. No physical GPU or hosted-navigation claim."""
import json, math, sys, hashlib, time
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]; H=root/'dist/The_Same_Floor_Twice_v6.2.0.html'; out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
W='window.__THE_SAME_FLOOR_TWICE__'; S=f'{W}.getActiveRoomView().getRoomStatus()'; R={'sha256':hashlib.sha256(H.read_bytes()).hexdigest(),'transport':'document injection','checks':{},'errors':[],'empirical_credit':0};C=R['checks']
def mark(k,v): C[k]=v; print(k,json.dumps(v),flush=True);(out/'report.json').write_text(json.dumps(R,indent=2)+'\n')
def rel(s):return {k:v for k,v in s['foundryState']['pose'].items() if k!='rootPos'}
def body(s):return s['foundryState']['pose']
def close_pose(a,b):
 if isinstance(a,dict):return a.keys()==b.keys() and all(close_pose(a[k],b[k]) for k in a)
 if isinstance(a,list):return len(a)==len(b) and all(close_pose(x,y) for x,y in zip(a,b))
 return abs(a-b)<1e-12 if isinstance(a,(int,float)) else a==b
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=sys.argv[2] if len(sys.argv)>2 else None,headless=True,args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']); R['chromium']=b.version
 page=b.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce');page.on('pageerror',lambda e:R['errors'].append(str(e)));page.set_content(H.read_text(),wait_until='domcontentloaded');page.wait_for_function(W);page.locator('[data-room=foundry]').click()
 state=lambda:page.evaluate(S); initial=page.evaluate(f'{W}.exportRealizationSnapshot()');
 page.evaluate(f'()=>{{const c={W}.controller.state.clock;c.setReducedMotion(false);c.stop()}}');
 def ticks(n):return page.evaluate(f'n=>{{const c={W}.controller.state.clock;for(let i=0;i<n;i++)c.step(1000/30);return {S}}}',n)
 def restore(s=initial):page.evaluate(f's=>{W}.applySpec(s)',s);return state()
 def point(s,j):q=s['projectedJoints'][j];box=page.locator('[data-el=loomCanvas]').bounding_box();return [q['x']+box['x'],q['y']+box['y']]
 def pick(s,j):x,y=point(s,j);page.mouse.move(x,y);page.mouse.down();return (x,y,state()['activeDragPin'])
 def drag(s,j,dx=44,dy=-42):
  x,y,pin=pick(s,j);assert pin,('missing anatomical pin',j,x,y)
  for i in range(1,9):page.mouse.move(x+dx*i/8,y+dy*i/8);s=ticks(3)
  s=ticks(8);q=s['renderedGrabPoint'];box=page.locator('[data-el=loomCanvas]').bounding_box();err=math.dist([x+dx,y+dy],[q['x']+box['x'],q['y']+box['y']]);page.mouse.up();return state(),err,pin
 assert state()['gravityEnvironment']['id']=='AETHER' and page.locator('[data-el=gravitySelect]').count()==0
 assert page.locator('[data-geom]').evaluate_all('(nodes)=>nodes.map(n=>n.dataset.geom)')==['swarm','opaline','mesh','cuirass']
 base=state();s=ticks(90);assert math.dist(body(base)['rootPos'],body(s)['rootPos'])>.02 and s['physicsDiagnostics']['contactCount']==0;mark('aether_motion',{'renderer':s['performance']['renderer'],'root_initial':body(base)['rootPos'],'root_after_3s':body(s)['rootPos'],'physics':s['physicsDiagnostics']})
 for j in ['rWrist','lAnkle','sternum']:
  start=restore();s,err,pin=drag(start,j);assert not s['foundryState']['silverHold'] and s['silverHoldState']=='LIVE';assert s['foundryState']['emitters']==start['foundryState']['emitters'];assert rel(s)!=rel(start) and s['physicsFinite'];after=ticks(15);assert body(after)!=body(s);assert err<18,(j,err);mark('drag_'+j,{'pin':pin['kind'],'joint':pin['jointId'],'error_px':err,'continues_after_release':True,'bone_error':after['boneLengthInvariant']['maxAbsError']})
 assert page.locator('[data-act=silverHold]').count()==0;mark('redundant_seal_absent',True)
 restore();s=ticks(10);rest=page.locator('[data-act=rest]');rest.click();assert page.evaluate(f'{W}.controller.state.clock.snapshot().ambient_frozen');held=body(state());s=ticks(30);assert body(s)==held;rest.click();assert not page.evaluate(f'{W}.controller.state.clock.snapshot().ambient_frozen');s=ticks(25);assert body(s)!=held;mark('rest_still_resume',True)
 page.evaluate(f'{W}.controller.state.clock.setReducedMotion(true)');snap=page.evaluate(f'{W}.exportRealizationSnapshot()');restore();s=restore(snap);assert close_pose(body(s),snap['roomsState']['foundry']['pose']);mark('snapshot_pose_restored',True);page.evaluate(f'{W}.controller.state.clock.setReducedMotion(false)')
 for mode in ['opaline','mesh','cuirass','swarm']:
  page.locator(f'[data-geom={mode}]').click();assert state()['foundryState']['geomMode']==mode and state()['silverHoldState']=='LIVE';ticks(3);page.screenshot(path=str(out/f'live-{mode}.png'))
 restore();s=state();x,y=point(s,'rWrist');page.mouse.dblclick(x,y);assert state()['silverHoldState']=='LIVE' and not state()['foundryState']['emitters'];page.mouse.click(280,290);assert len(state()['foundryState']['emitters'])==1;mark('no_double_click_hold_or_emitter_and_empty_stage_plant',True)
 # Intentional legacy import retains pose and material, but migrates native gravity and releases retired hold.
 page.evaluate(f'{W}.controller.state.clock.setReducedMotion(true)');legacy=json.loads(json.dumps(snap));legacy['roomsState']['foundry']['gravityMode']='LUNAR';legacy['roomsState']['foundry']['silverHold']=True;s=restore(legacy);assert s['gravityEnvironment']['id']=='AETHER' and s['silverHoldState']=='LIVE' and close_pose(body(s),snap['roomsState']['foundry']['pose']);mark('legacy_migration',True)
 page.evaluate(f'{W}.controller.state.clock.setReducedMotion(true)');restore();layouts=[]
 for w,h in [(1280,800),(900,600),(390,844),(360,640)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(150);s=state();boxes=page.evaluate('''()=>Object.fromEntries(['.floating-seal','.foundry-field-dock','.foundry-dock'].map(q=>{const r=document.querySelector('.foundry-room '+q).getBoundingClientRect();return[q,{x:r.x,y:r.y,w:r.width,h:r.height}]}))''')
  for key in ['.foundry-field-dock','.foundry-dock']:
   r=boxes[key];assert r['x']>=0 and r['x']+r['w']<=w+1 and r['y']>=0 and r['y']+r['h']<=h+1,(w,h,key,r)
  hits={}
  for j in ['rWrist','lAnkle','sternum','crown']:
   x,y=point(s,j);hits[j]=page.evaluate('([x,y])=>document.elementFromPoint(x,y)?.dataset.el',[x,y]);assert hits[j]=='loomCanvas',(w,h,j,hits[j],x,y)
  disclosure=page.locator('.foundry-edit-disclosure summary');disclosure.click()
  for action in ['resetRoom','acquireFloor','toggleDrawer']:
   control=page.locator(f'[data-act={action}]');control.scroll_into_view_if_needed();box=control.bounding_box();assert box,action
   assert page.evaluate('([x,y,a])=>document.elementFromPoint(x,y)?.closest("button")?.dataset.act===a',[box['x']+box['width']/2,box['y']+box['height']/2,action]),(w,h,action,box)
  disclosure.click();assert not page.locator('.foundry-edit-disclosure').evaluate('(el)=>el.open')
  assert page.evaluate('document.documentElement.scrollWidth')<=w+1;page.screenshot(path=str(out/f'room3-{w}x{h}.png'));layouts.append({'width':w,'height':h,'boxes':boxes,'joint_hits':hits})
 mark('responsive_geometry',layouts)
 # Exercise original live-clock rendering separately; no fixed-rate or hardware claim.
 page.set_viewport_size({'width':1280,'height':800});page.evaluate(f'()=>{{const c={W}.controller.state.clock;c.setReducedMotion(false);c.start();}}');p0=state();t0=time.monotonic();page.wait_for_timeout(700);p1=state();mark('live_clock_performance',{'elapsed_wall_s':time.monotonic()-t0,'before':p0['performance'],'after':p1['performance'],'body_changed':body(p0)!=body(p1)});page.evaluate(f'{W}.controller.state.clock.setReducedMotion(true)')
 for r in ['featured','chamber','phasonic','bilateral','fitting','annex']:
  page.locator(f'[data-room={r}]').click();assert page.evaluate(f'{W}.controller.state.activeRoom')==r
 mark('other_rooms_mount',True); assert not R['errors'],R['errors'];R['overall']='LIMITED_BROWSER_PASS';(out/'report.json').write_text(json.dumps(R,indent=2)+'\n');b.close()
