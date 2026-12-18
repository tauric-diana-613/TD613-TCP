#!/usr/bin/env python3
"""Integrated pointer event witness, manually grouped clock. Document injection only; ordered screenshots, not continuous real-time video."""
import json,math,sys,pathlib,hashlib,time
from playwright.sync_api import sync_playwright
P=pathlib.Path(__file__).resolve().parents[1];O=pathlib.Path(sys.argv[1]);O.mkdir(parents=True,exist_ok=True);H=P/'dist/The_Same_Floor_Twice_v6.0.3.html';W='window.__THE_SAME_FLOOR_TWICE__';S=f'{W}.getActiveRoomView().getRoomStatus()';R={'sha256':hashlib.sha256(H.read_bytes()).hexdigest(),'transport':'about:blank document injection','clock':'manual 30Hz frames, 120Hz physics','scenarios':[],'errors':[]};N=0

def angles(s):
 j=s['worldJoints'];ret=[]
 for a,b,c in [('lShoulder','lElbow','lWrist'),('rShoulder','rElbow','rWrist'),('lHip','lKnee','lAnkle'),('rHip','rKnee','rAnkle'),('lElbow','lShoulder','lHip'),('rElbow','rShoulder','rHip'),('lKnee','lHip','lShoulder'),('rKnee','rHip','rShoulder')]:
  u=[x-y for x,y in zip(j[a],j[b])];v=[x-y for x,y in zip(j[c],j[b])];ret.append(math.degrees(math.acos(max(-1,min(1,sum(x*y for x,y in zip(u,v))/(math.hypot(*u)*math.hypot(*v)))))))
 return ret
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--enable-unsafe-swiftshader']);R['chromium']=b.version;page=b.new_page(viewport={'width':1280,'height':900},reduced_motion='reduce');page.on('pageerror',lambda e:R['errors'].append(str(e)));page.set_content(H.read_text(),wait_until='domcontentloaded');page.wait_for_function(W);page.locator('[data-room=foundry]').click();initial=page.evaluate(f'{W}.exportRealizationSnapshot()');page.evaluate(f'()=>{{let c={W}.controller.state.clock;c.setReducedMotion(false);c.stop()}}')
 def state():return page.evaluate(S)
 def ticks(n):return page.evaluate(f'n=>{{let c={W}.controller.state.clock;for(let i=0;i<n;i++)c.step(1000/30);return {S}}}',n)
 def reset(g,yaw=0):page.evaluate(f'([s,g,y])=>{{s.roomsState.foundry.gravityMode=g;s.roomsState.foundry.viewYaw=y;{W}.applySpec(s)}}',[initial,g,yaw]);return state()
 def point(s,j):
  q=s['projectedJoints'][j];box=page.locator('[data-el=loomCanvas]').bounding_box();return q['x']+box['x'],q['y']+box['y']
 def shot(label):
  global N
  N+=1;page.screenshot(path=str(O/f'{N:03d}_{label}.png'))
 def save(): (O/'report.json').write_text(json.dumps(R,indent=2)+'\n')
 start=time.monotonic();s=reset('TERRESTRIAL');shot('fall_start');R['fall']=[]
 for i in range(12):
  s=ticks(15 if i<4 else 30);R['fall'].append({'t':(i+1)*.5 if i<4 else 2+i-3,'physics':s['physicsDiagnostics'],'root':s['foundryState']['pose']['rootPos']});
  if i in [0,2,7,11]:shot(f'fall_{i}')
 save();print('fall',[(x['t'],x['physics']['maxSpeed'],x['physics']['penetration']) for x in R['fall']],flush=True)
 for g in ['TERRESTRIAL','LUNAR','WEIGHTLESS']:
  for j,yaw,h in [('rWrist',0,.56),('lAnkle',.42,.65),('sternum',1.1,.35)]:
   name=g+'_'+j;s=reset(g,yaw);base=angles(s);x,y=point(s,j);scale=s['viewport']['stageScale'];dx=scale*.16;dy=-scale*h;page.mouse.move(x,y);page.mouse.down();pin=state()['activeDragPin'];r={'gravity':g,'requested':j,'yaw':yaw,'pin':pin,'samples':[]};R['scenarios'].append(r)
   if not pin:page.mouse.up();save();print('NO PIN',name,flush=True);continue
   for i in range(1,12):
    f=min(1,i/8);target=[x+dx*f,y+dy*f];page.mouse.move(*target);s=ticks(4 if i<=8 else 12);q=s['renderedGrabPoint'];box=page.locator('[data-el=loomCanvas]').bounding_box();e=math.dist(target,[q['x']+box['x'],q['y']+box['y']]) if q else None;r['samples'].append({'error_px':e,'angles':angles(s),'physics':s['physicsDiagnostics']})
    if i in [8,11]:shot(name+f'_held_{i}')
   page.mouse.up();r['release_pin']=state()['activeDragPin'];s=ticks(15);r['after_release']={'angles':angles(s),'physics':s['physicsDiagnostics'],'root':s['foundryState']['pose']['rootPos']};shot(name+'_released');r['max_angle_delta_deg']=max(abs(x-y) for sm in r['samples'] for x,y in zip(sm['angles'],base));r['last_error_px']=r['samples'][-1]['error_px'];print(name,r['last_error_px'],r['max_angle_delta_deg'],flush=True);save()
 s=reset('TERRESTRIAL');x,y=point(s,'sternum');page.mouse.dblclick(x,y);held=state();shot('silver_frozen');page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+40,y-30,steps=4);moved=state();shot('silver_moved');page.mouse.up();released=state();ticks(15);shot('silver_released');R['silver']={'frozen':held['foundryState']['silverHold'],'relative_pose_preserved':{k:v for k,v in held['foundryState']['pose'].items() if k!='rootPos'}=={k:v for k,v in moved['foundryState']['pose'].items() if k!='rootPos'},'released':not released['foundryState']['silverHold']}
 s=reset('TERRESTRIAL');ticks(8);before=state()['foundryState']['pose'];R['materials']=[]
 for m in ['opaline','swarm','mesh','cuirass']:
  page.locator(f'[data-geom={m}]').click();s=state();R['materials'].append({'mode':m,'pose_unchanged_at_switch':before==s['foundryState']['pose']});s=ticks(3);before=s['foundryState']['pose']
 snap=page.evaluate(f'{W}.exportRealizationSnapshot()');reset('TERRESTRIAL');page.evaluate(f's=>{W}.applySpec(s)',snap);R['restoration']=page.evaluate(f'{W}.exportRealizationSnapshot().roomsState.foundry.pose')==snap['roomsState']['foundry']['pose'];R['wall_seconds']=time.monotonic()-start;save();b.close()
