#!/usr/bin/env python3
"""Actual canvas continuity + responsive control witness; explicit document-injection transport."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, hashlib, sys
root=Path(__file__).resolve().parents[1]
html=(root/'dist/The_Same_Floor_Twice_v6.0.3.html').read_text()
W='window.__THE_SAME_FLOOR_TWICE__'; canvas='[data-el=dir3dCanvas]'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=sys.argv[1] if len(sys.argv)>1 else None,headless=True,args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce'); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html,wait_until='domcontentloaded');page.wait_for_function(W)
 page.locator('[data-room=annex]').click();page.evaluate(f'() => {{const c={W}.controller.state.clock;c.setReducedMotion(false);c.stop();c.step(1723);}}')
 snapshot=lambda:page.evaluate(f'{W}.controller.state.clock.snapshot()')
 pixels=lambda:hashlib.sha256(page.locator(canvas).evaluate('(c)=>c.toDataURL()').encode()).hexdigest()
 before=pixels(); time=snapshot()['domains']['ambient'];page.locator('[data-act=restBtn]').click();assert snapshot()['rest'];assert pixels()==before,'freeze changed exact canvas pixels';page.locator('[data-act=returnDancefloor]').click();assert page.locator('[data-el=stillWhisper]').is_hidden();assert page.evaluate(f'{W}.controller.state.activeRoom')=='annex';assert snapshot()['domains']['ambient']==time
 page.mouse.move(240,360);page.mouse.down();page.wait_for_timeout(100);bloom1=pixels();assert bloom1!=before;page.mouse.move(425,460,steps=4);page.wait_for_timeout(100);bloom2=pixels();assert bloom2!=bloom1;assert snapshot()['domains']['ambient']==time;page.mouse.up();page.wait_for_timeout(100);assert pixels()==before,'release changed held projection'
 page.locator('[data-act=sanctuary]').click();page.evaluate(f'''() => {{const c={W}.controller.state.clock;const start=c.start;c.start=()=>c.snapshot();document.querySelector('[data-act=restBtn]').click();c.start=start;}}''');assert not snapshot()['rest'];assert pixels()==before,'resume first frame discontinuity';page.evaluate(f'{W}.controller.state.clock.step(17)');assert pixels()!=before;assert snapshot()['domains']['ambient']>time
 page.evaluate(f'{W}.controller.state.clock.setReducedMotion(true)');page.locator('[data-room=foundry]').click();assert page.evaluate(f'{W}.getActiveRoomView().getRoomStatus().foundryState.geomMode')=='swarm';assert page.locator('[data-geom]').evaluate_all('(nodes)=>nodes.map(n=>n.dataset.geom)')==['swarm','opaline','mesh','cuirass'];assert page.locator('.foundry-control-group').count()==6
 for size in [(1280,800),(900,600),(390,844)]:
  page.set_viewport_size({'width':size[0],'height':size[1]});page.wait_for_timeout(120)
  assert page.locator('[data-el=loomCanvas]').evaluate('(c)=>{const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i])return true;return false;}'), 'held canvas cleared after resize'
  for selector in ['[data-geom=opaline]','[data-el=gravitySelect]','[data-act=resetRoom]','[data-act=toggleDrawer]']:
   loc=page.locator(selector);loc.scroll_into_view_if_needed();box=loc.bounding_box();assert box and box['x']>=0 and box['x']+box['width']<=size[0]+1,(size,selector,box)
  page.locator('[data-act=toggleDrawer]').click();assert page.locator('[data-el=drawer]').is_visible();page.locator('[data-act=toggleDrawer]').click()
  if len(sys.argv)>2:page.screenshot(path=str(Path(sys.argv[2])/f'room3-{size[0]}.png'))
 assert not errors,errors
 print(json.dumps({'overall':'PASS','transport':'document injection','freeze_pixel_identical':True,'resume_first_frame_identical':True,'pointer_bloom_motion':True,'pointer_release_restores_frame':True,'ambient_time_held':True,'return_stays_in_room':True,'material_order':['swarm','opaline','mesh','cuirass'],'responsive_widths':[1280,900,390],'page_errors':errors,'empirical_credit':0}))
 b.close()
