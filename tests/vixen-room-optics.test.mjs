import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=n=>readFileSync(new URL('../app/encyclopedia/vixen-estate/'+n,import.meta.url),'utf8');
test('full-page Salon mesh is driven by its existing clock, without another RAF',()=>{
 const mesh=read('vixen-live-mesh-rgi13.mjs'),salon=read('vixen-folded-cuirass.mjs');
 assert(mesh.includes('renderHostFrame:'));
 assert.match(salon,/const scene=visible\?lastScene:null;/);
 assert.match(salon,/scene,stageRect:\{left:r.left,top:r.top,width:r.width,height:r.height\}/);
 assert(mesh.includes('ctx.translate(origin.x,origin.y)'));
 assert(mesh.includes("HOST_FRAME"));
 assert.match(salon,/VixenLivingMesh\?\.renderHostFrame\?\.\(\{\s*time:clock.time/);
 assert.match(salon,/if\(geometryPainted\|\|lightDue\)publishHost\(forceHost\);/);
 assert.equal((salon.match(/VixenLivingMesh\?\.renderHostFrame\?\.\(/g)||[]).length,1);
 assert(!mesh.includes('requestAnimationFrame(renderHostFrame)'));
});
test('Observatory mesh inherits its host clock and is enabled by default',()=>{
 const f=read('observatory-electric-foundry.mjs'),css=read('vixen-electrical-breath-rgi13.css');
 assert(f.includes("dataset.vixenOpticalMeshObservatory==='off'"));
 assert(f.includes("renderHostFrame?.({time:state.time,view:'observatory',"));
 assert(f.includes("sourceIds:opticalField?.source_ids||[],opticalField"));
 assert(f.includes("held:!state.playing||globalMotionHeld(document),force"));
 assert(css.includes('data-vixen-optical-mesh-observatory="off"'));
});
