"""V6.2.0. With Playwright Chromium installed, supply the served slashless route in TSFT_URL."""
import os
from playwright.sync_api import sync_playwright

URL = os.getenv("TSFT_URL", "http://127.0.0.1:8080/the-same-floor-twice")
REGISTERS = ["WILD_RAVE", "OBSIDIAN_CAUSTIC", "VELLUM_FOLIO"]
LAYOUTS = [(1730,697,False), (390,745,True), (844,350,True), (820,1050,True), (1100,820,True)]
INIT = """() => {
  window.app = window.__THE_SAME_FLOOR_TWICE__;
  window.c = app.controller;
  window.s = c.state;
  window.q = sel => document.querySelector(sel);
  window.act = name => q('[data-act="'+name+'"]');
  window.seen = node => !!node?.offsetWidth && getComputedStyle(node).visibility==='visible';
  window.click = name => {
    const b = act(name);
    if (!seen(b)) throw Error('unreachable '+name);
    b.click();
  };
  window.check = (ok,label) => { if(!ok) throw Error(label); };
  window.layout = (touch,land) => {
    check(!!q('.astrarium-dock')===!touch && !!app.getActiveRoomView().getAstrarium()===!touch,'compass');
    check(seen(q('.floating-dock .center-actions'))===!(touch&&land),'orientation');
    const actions = q('.floating-dock').getBoundingClientRect(), dial = q('.floating-astrolabe').getBoundingClientRect();
    check(actions.right<=dial.left || actions.top>=dial.bottom,'wheel clearance');
    if(land) check(actions.height<68,'one row '+actions.height);
    check(q('[data-el=roomEyebrow]').textContent==='I · Information Dome','eyebrow');
    check(q('[data-room=featured]').title==='Information Dome' && s.spec.title==='The Same Floor Twice','title');
    check([...q('.astrolabe-actions').children].map(b=>b.textContent).join('|')==='⟲|(0,0)|Home|Proof →','wheel order');
  };
  window.finish = name => {
    const reg = s.register;
    click(name);
    check(reg!==s.register && document.documentElement.dataset.register===s.register,'finish '+name);
  };
  window.studio = () => {
    if(q('.foundry-room').dataset.input==='touch') {
      if (seen(act('mobileControls'))) click('mobileControls');
      q('button[data-panel=studio]').click();
    } else q('.foundry-edit-disclosure summary').click();
  };
  window.view = () => app.getActiveRoomView().getFloorView();
  window.press = (sel) => q(sel).click();
  window.allPressed = mode => [...document.querySelectorAll('[data-mode="'+mode+'"][aria-pressed=true]')].length===2;
  s.clock.stop();
}"""

def check_profile(browser, width, height, touch, reg, fallback):
    errors = []
    p = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch, is_mobile=touch)
    p.set_default_timeout(16000)
    p.on("pageerror", lambda error: (print(error.stack[:530]), errors.append(str(error))))
    p.goto(URL)
    run = p.evaluate
    run(INIT)
    run("([r,t,l])=>{ c.setRegister(r); layout(t,l); }", [reg,touch,width>height])
    dial = p.locator('[data-el=dialCanvas]')
    dial.focus()
    p.keyboard.press("ArrowLeft")
    run("""() => {
      check(s.trail.length>1,'wheel move');
      click('toggleDrawer');
      click('reset');
      window.home=s.startSigma;
      check(home===s.sigma, 'wheel home');
      press('.arrangements [data-mode=INCLUDE_ALL]');
      check(allPressed('INCLUDE_ALL'),'two controls');
    }""")
    if touch:
        p.set_viewport_size(dict(width=height, height=width))
        run("()=>check(!q('#collision-drawer').hidden && home===s.startSigma && allPressed('INCLUDE_ALL'),'rotated')")
        run("()=>{press('.arrangements [data-mode=EXCLUDE_ALL]');check(allPressed('EXCLUDE_ALL'),'Abyss');press('.arrangements [data-mode=INCLUDE_ALL]')}")
        p.set_viewport_size(dict(width=width,height=height))
    run("""() => {
      const before=s.register;
      check(allPressed('INCLUDE_ALL') && home===s.startSigma,'turn back');
      press('[data-layer=floatShadow]');
      check(seen(q('[data-note=shadow]')), 'shadow');
      const budgets = ['AUTO','FULL','FLUID','CALM'].map(k=>{
        press('[data-perf='+k+']'); return view().pace(s).faces;
      });
      check(budgets[1]>budgets[2] && budgets[2]>budgets[3],'pace '+budgets);
      const cam=view().camera;
      cam.addPan(.2,.14); cam.nudgeZoom(1.3);
      press('[data-cam=recenter]');
      check(!cam.panX && !cam.panY && cam.zoom===1,'recenter');
      press('[data-cam=orbitMode]');
      check(cam.orbitMode==='TURNTABLE','drag mode');
      press('[data-el=cupolaCoupled]');
      check(s.cupolaControl.shift[0]===0,'linked');
      press('[data-window-kind=BOX]');
      check(s.cupolaControl.windowKind==='BOX','box');
      press('[data-cam=zoomIn]');
      const zoom=cam.zoom;
      click('mix');
      check(s.register===before && home===s.startSigma && allPressed('INCLUDE_ALL') && zoom===cam.zoom,'shuffle exclusions');
      click('resetDome');
      check(home===s.startSigma && s.register===before && s.trail.length===1 && s.performanceTier==='AUTO' && cam.orbitMode==='TRACKBALL','full reset');
      click('collapse');
      click('return');
      check(s.sigma===home,'return');
      click('toggleDrawer');press('[data-layer=floatShadow]');click('collapse');
      click('resetDial');
      check(s.layers.floatShadow && s.startSigma===home && s.trail.length===1 && s.register===before,'local reset');
      if(seen(q('.floating-dock .center-actions'))) {
        press('.floating-dock [data-mode=EXCLUDE_ALL]');
        check(allPressed('EXCLUDE_ALL'),'dock to drawer');
      }
      c.setRoom('foundry');
    }""")
    run("""touch=>{
      const before=s.register;
      if(touch) {
        click('mobileControls');
        check(seen(act('toggleCouple')) && !seen(act('resetRoom')), 'light tab');
        press('button[data-panel=reset]');
      }
      for (const name of ['resetRoom','resetPose','resetMaterial']) {
        click(name);check(s.register===before,name);
      }
      if(touch) {
        click('closeControls');
        click('mobileResetRoom');
        check(s.register===before,'mobile reset');
      }
      finish('shuffleBackground');
      finish('shuffleMaterial');
      click('toggleWardrobe');finish('mixWardrobe');click('closeWardrobe');
      studio();
      finish('mixStudio');
      click('toggleDrawer');
      check(q('.foundry-edit-disclosure').open===touch,'parent');
      const was = JSON.stringify(s.foundryState);
      finish('mixInstrument');
      check(JSON.stringify(s.foundryState)!==was && seen(q('[data-el=resGrid]')), 'instrument');
      press('[data-res-mode=mute]');
      const active = s.foundryState.resonators.crown.active;
      press('[data-res-id=crown]');
      check(s.foundryState.resonators.crown.active!==active,'mute');
      click('helpLight');
      check(seen(q('.light-guide')) && !seen(q('[data-el=resGrid]')),'guide');
      q('.light-guide details:last-child').open = true;
      const drawer=q('.foundry-instrument-drawer');
      drawer.scrollTop=drawer.scrollHeight;
      check(drawer.scrollTop>0 && drawer.scrollWidth <= drawer.clientWidth+1, 'guide scroll '+drawer.scrollWidth+'/'+drawer.clientWidth);
    }""", touch)
    p.keyboard.press("Escape")
    run("""touch=>{
      check(!seen(q('.light-guide')) && seen(q('[data-el=resGrid]')), 'guide dismissed');
      const gain=s.foundryState.gain;
      click('closeDrawer');
      check(q('.foundry-edit-disclosure').open===touch && !seen(q('.foundry-instrument-drawer')), 'close');
      if(!touch) studio();
      click('toggleDrawer');
      check(gain===s.foundryState.gain,'persist');
      click('closeDrawer');
      const finish=s.register;
      c.setRoom('phasonic');check(s.register===finish,'IV');
      c.setRoom('featured');check(s.register===finish && home===s.startSigma,'I');
      click('instrument');press('[data-tab=compile]');click('resetSpec');
      check(s.register===finish,'global reset');
    }""", touch)
    assert not errors, errors
    p.close()
    print("PASS",width,height,reg, "Canvas" if fallback else "WebGL eligible", flush=True)

if __name__ == "__main__":
    fallback = bool(os.getenv('TSFT_CANVAS'))
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=(
            ["--disable-webgl", "--disable-gpu"] if fallback else ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"]))
        for reg in REGISTERS:
            for w,h,t in LAYOUTS:
                check_profile(browser,w,h,t,reg,fallback)
        browser.close()
