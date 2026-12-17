#!/usr/bin/env python3
"""Actual host-clock Room III performance and responsiveness witness; no manual stepping except overload probe."""
import argparse, pathlib, time, json, math, hashlib
from playwright.sync_api import sync_playwright
P=pathlib.Path(__file__).resolve().parents[1];W='window.__THE_SAME_FLOOR_TWICE__';S=f'{W}.getActiveRoomView().getRoomStatus()'
A=argparse.ArgumentParser();A.add_argument('--chromium');A.add_argument('--baseline',type=pathlib.Path);A.add_argument('--out',type=pathlib.Path);A.add_argument('--content-only',action='store_true');a=A.parse_args()
new=P/'dist/The_Same_Floor_Twice_v6.0.3.html';pairs=([('baseline',a.baseline)] if a.baseline else [])+[('successor',new)];R={'transport':'document injection' if a.content_only else 'file navigation','runs':{},'empirical_credit':0}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=a.chromium,headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl']);R['chromium']=b.version
 for label,html in pairs:
  page=b.new_page(viewport={'width':1280,'height':900},reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  if a.content_only:page.set_content(html.read_text(),wait_until='domcontentloaded')
  else:page.goto(html.resolve().as_uri(),wait_until='domcontentloaded')
  page.wait_for_function(W);page.locator('[data-room=foundry]').click();page.evaluate(f'()=>{{let c={W}.controller.state.clock;c.setReducedMotion(false);c.start()}}')
  page.evaluate('''()=>{window.__perf49={gaps:[],long:[]};let prev=performance.now();window.__perf49.raf=requestAnimationFrame(function f(t){window.__perf49.gaps.push(t-prev);prev=t;window.__perf49.raf=requestAnimationFrame(f)});try{new PerformanceObserver(l=>window.__perf49.long.push(...l.getEntries().map(e=>e.duration))).observe({entryTypes:['longtask']})}catch{}}''')
  box=page.locator('[data-el=loomCanvas]').bounding_box();modes={}
  for mode in ['opaline','mesh','swarm','cuirass']:
   page.locator(f'[data-geom={mode}]').click();page.evaluate('()=>{window.__perf49.gaps=[];window.__perf49.long=[]}');q=page.evaluate(S);pt=q['projectedJoints']['rWrist'];x=pt['x']+box['x'];y=pt['y']+box['y'];page.mouse.move(x,y);page.mouse.down();pin=page.evaluate(S)['activeDragPin'];start=time.monotonic()
   for k in range(1,9):page.mouse.move(x+60*math.sin(k/8*math.pi),y-70*k/8);page.wait_for_timeout(25)
   page.mouse.up();page.wait_for_timeout(400);data=page.evaluate('window.__perf49');now=page.evaluate(S);g=sorted(v for v in data['gaps'] if v>=0);modes[mode]={'frames':len(g),'p50_ms':g[len(g)//2] if g else None,'p95_ms':g[min(len(g)-1,int(len(g)*.95))] if g else None,'max_ms':max(g,default=0),'long_tasks':len(data['long']),'wall_s':time.monotonic()-start,'pin':bool(pin),'finite':now['physicsFinite'],'perf':now.get('performance')};assert pin and now['physicsFinite'],(label,mode)
  page.evaluate(f'{W}.controller.state.clock.stop()');overload=None
  if label=='successor':
   before=page.evaluate(S)['performance'];page.evaluate(f'{W}.controller.state.clock.step(250)');after=page.evaluate(S)['performance'];overload={'steps':after['physicsSteps']-before['physicsSteps'],'discarded_seconds':after['droppedSimulationSeconds']-before['droppedSimulationSeconds']};assert overload['steps']<=4 and overload['discarded_seconds']>.20,overload
  assert not errors,errors;R['runs'][label]={'sha256':hashlib.sha256(html.read_bytes()).hexdigest(),'modes':modes,'overload':overload,'errors':errors};page.close()
 b.close()
R['overall']='PERFORMANCE_WITNESS_RECORDED';R['scope']='Frame intervals are local observations, not a universal FPS or experiential guarantee. Consult renderer in successor diagnostics; 2D fallback does not witness GPU caustics.';out=json.dumps(R,indent=2)+'\n';print(out)
if a.out:a.out.write_text(out,encoding='utf-8')
