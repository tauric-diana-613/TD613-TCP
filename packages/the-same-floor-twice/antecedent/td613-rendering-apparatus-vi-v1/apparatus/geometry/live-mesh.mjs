/** Vixen's room-wide optical cloth. Salon hands over the SAME prepaint scene
 * and its viewport origin; only the complement of its stage is drawn here.
 * Ordinary rooms use the same cloth grammar and a neutral/declared Work seed.
 * Observatory opts in and owns its phase. One active owner, no host-frame RAF.
 * Artistic display, never source interpretation or empirical evidence.
 * OPERAHOUSE ≠ OPERA ≠ PERFORMER. Human closure RESERVED; Flight HELD.
 */
import {measureCoutureBeats} from '../fields/beat-radiometry.mjs';
import {buildSalonField,paintSalonField,pointOnFieldPath} from './salon-ambient-field.mjs';
import {CARRIERS} from '../fields/foundry-kernel.mjs';
import {paintSalonChargePresentation} from './folded-cuirass.mjs';
export const MESH_CONTRACT=Object.freeze({
 schema:'td613.vixen.rgi13-electrical-breath/v2',estate:'VIXEN_OPERA',surface:'VISUAL_ONLY',
 model_families:Object.freeze(['DOME_D3','DOME_PHI','LOOM_39','COUTURE_111']),
 source_rule:'DECLARED_WORK_SELECTION_OR_NEUTRAL_VIXEN_SEED',
 source_mutation:false,cross_estate_promotion:false,empirical_credit:0,experiment_b_flight:'HELD',
 operator_motion_control:'motionBtn[aria-pressed]',reduced_motion:'STATIC_ONE_FRAME',auto_deploy:false,
 shared_scene:'IDENTICAL_GEOMETRY_DISJOINT_VIEWPORTS',
 authorized_preview_field:'RENDER_SEEDS_AND_OPTICS_ONLY_NOT_HUMAN_AUTHORITY'
});
export const ELECTRIC_COUTURE=Object.freeze({
 pearl:'#FFF8F3',blush:'#FFE3EB',rose:'#FF91AF',fuchsia:'#FF3F9E',
 champagne:'#FFF2A9',core:'#FFFBE2',chrome:'#D9E1E8',black:'#08090D'
});
const hash=s=>{let n=2166136261;for(const c of s){n^=c.codePointAt(0);n=Math.imul(n,16777619)>>>0}return n};
const smoothstep=(e0,e1,x)=>{const u=Math.max(0,Math.min(1,(x-e0)/Math.max(1e-6,e1-e0)));return u*u*(3-2*u);};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function normalizeComposerVisualField(input){
 if(!input||input.schema!=='td613.vixen.observatory.visual-field/v1'||
  input.status!=='SUPPORTED_PREVIEW_ONLY'||input.release_authority!==false||
  input.canonical_mutation!==false||!Array.isArray(input.source_ids)||
  !input.source_ids.length||input.source_ids.length>2||
  input.source_ids.some(x=>typeof x!=='string'||x.length<1||x.length>200)||
  typeof input.form_id!=='string'||!input.form_id||input.form_id.length>120||
  !/^[0-9a-f]{64}$/.test(input.score_digest||'')||
  !Number.isFinite(input.mesh_strength)||input.mesh_strength<0||input.mesh_strength>1||
  !Number.isFinite(input.fold_strength)||input.fold_strength<0||input.fold_strength>1)return null;
 return Object.freeze({schema:input.schema,status:input.status,
  source_ids:Object.freeze(input.source_ids.slice()),form_id:input.form_id,
  score_digest:input.score_digest,mesh_strength:input.mesh_strength,
  fold_strength:input.fold_strength,preview_only:true,source_ids_as_seeds_only:true,
  empirical_credit:0,canonical_mutation:false,release_authority:false});
}
// iOS viewport scroll and fixed-canvas paints do not share a synchronous
// layout epoch. Small screens use the already-declared z-index:2 foreground
// instead of sampling animated rectangle cutouts at 125/250ms intervals.
// Prior 390px witness measured about 1ms per paint, while a fixed 30Hz cap
// visibly limited fluidity. Use the normal 60Hz display budget, with one clock.
export const MESH_ANIMATION_TARGET_FPS=60;
// Faster artistic optical phase; human/source/custody clocks stay unchanged.
export const MESH_VISUAL_TEMPO=2.75;
export function meshFrameIntervalMs(_viewportWidth){
 return 1000/MESH_ANIMATION_TARGET_FPS;
}
export const MOBILE_STACKING_ONLY_MAX_WIDTH=740;
// Foreground stacking now handles panel coverage on ALL viewport widths.
// Desktop DOM-rectangle mask recomputations previously forced layout while
// painting; avoiding that scroll-epoch race also reduces compositor stalls.
export function meshOcclusionMode(_viewportWidth){
 return 'STACKING_ONLY_NO_SCROLL_RECT_MASKS';
}
// Bounded, reversible raster-detail reduction only when measured frame
// presentation or paint cost exceeds the 60Hz budget. The model, carrier
// identities, joint vertices, temporal phase and source claim remain exact.
export function adaptMeshPaintQuality(state,{paintMs=0,frameMs=0}={}){
 const current=state||{stride:1,slow:0,fast:0};
 const stride=[1,2,4].includes(current.stride)?current.stride:1;
 const budget=1000/MESH_ANIMATION_TARGET_FPS;
 const stressed=paintMs>budget*.46||frameMs>budget*1.42;
 const severe=paintMs>budget*.75||frameMs>budget*2.25;
 if(!Number.isFinite(paintMs)||!Number.isFinite(frameMs)||frameMs<=0)return {...current,stride};
 if(stressed){
  const slow=(current.slow||0)+(severe?2:1);
  if(slow>=5)return {stride:Math.min(4,stride*2),slow:0,fast:0};
  return {stride,slow,fast:0};
 }
 const fast=(current.fast||0)+1;
 if(fast>=150&&stride>1)return {stride:stride/2,slow:0,fast:0};
 return {stride,slow:0,fast};
}
export function buildLivingMesh({width=1440,height=900,time=0,view='overview',sourceIds=[],
 pointer={x:.5,y:.5},scroll=0,opticalField=null}={}){
 if(![width,height,time].every(Number.isFinite)||width<=0||height<=0)
  throw new RangeError('MESH_REQUIRES_POSITIVE_VIEWPORT');
 const preview=normalizeComposerVisualField(opticalField);
 const ids=(preview?.source_ids||sourceIds.slice(0,2)).map(String);
 const seed=hash((ids.join('|')||'VIXEN_NEUTRAL')+(preview?'|'+preview.form_id:''));
 // Magnify the autonomous display clock consistently across measured
 // radiometry and the connected geometry. Host prepaint scenes bypass this.
 const opticalTime=time*MESH_VISUAL_TEMPO;
 const field=measureCoutureBeats({width:360,height:420,time:opticalTime,seed});
 const cx=width*(view==='overview'?.82:.74)+(Math.max(0,Math.min(1,pointer.x))-.5)*16+
  (preview?(preview.mesh_strength-.5)*26:0);
 const cy=height*.52-Math.min(18,Math.max(0,scroll)*.008)+
  (preview?(preview.fold_strength-.5)*14:0);
 const scale=Math.min(width,height)*.82*(preview?.fold_strength!==undefined?
  .78+.44*preview.fold_strength:1);
 const scene=buildSalonField({width,height,time:opticalTime,field,cx,cy,scale,sourceIds:ids});
 const edge=Math.max(24,Math.min(width,height)*.065);
 // Keep every prepaint vertex a single identity through edge deflection.
 // Previous optical copies discarded depth and left pulse/cross-link geometry
 // in the old coordinates, visibly detaching particles and beams.
 const vertexMap=new Map();
 const deflected=scene.trails.map(t=>{
  const points=t.points.map(p=>{
   const known=vertexMap.get(p);if(known)return known;
   const [px,py,pz]=p;
   const dx=px<edge?(1-smoothstep(0,edge,px))*10:(px>width-edge?-(1-smoothstep(0,edge,width-px))*10:0);
   const dy=py<edge?(1-smoothstep(0,edge,py))*8:(py>height-edge?-(1-smoothstep(0,edge,height-py))*8:0);
   if(!dx&&!dy){vertexMap.set(p,p);return p;}
   const sign=t.id%2===0?1:-1;
   const next=[px+dx+dy*.45*sign,py+dy-dx*.45*sign,pz];
   vertexMap.set(p,next);return next;
  });
  return {...t,points,contact:vertexMap.get(t.contact)||t.contact,
   pulse:pointOnFieldPath(points,t.phase)};
 });
 const deflectedScene={...scene,trails:deflected,
  crossings:scene.crossings.map(link=>({...link,
   points:link.points.map(p=>vertexMap.get(p)||p)})),
  nodes:scene.nodes.map(n=>({...n,point:deflected[n.trailId].pulse})),
  contacts:scene.contacts.map(c=>({...c,point:vertexMap.get(c.point)||c.point}))
 };
 return {schema:MESH_CONTRACT.schema,width,height,phase:time,view,field,scene:deflectedScene,seed,
  source_mode:ids.length===2?'DECLARED_WORK_COORDINATES':'NEUTRAL_STAGE_NO_ASSIGNED_WORK',
  visual_form_id:preview?.form_id||null,preview_score_digest:preview?.score_digest||null,
  field_strength:preview?.mesh_strength??null,
  fibers:CARRIERS,empirical_credit:0};
}
/** Partition exclusions into minimal disjoint layers and clip via 'evenodd' viewport complement. */
export function clipMeshExclusions(ctx,width,height,rects){
 const buckets=[];
 const overlaps=(a,b)=>a.left<b.left+b.width&&a.left+a.width>b.left&&a.top<b.top+b.height&&a.top+a.height>b.top;
 for(const r of rects){
  if(!r||![r.left,r.top,r.width,r.height].every(Number.isFinite)||r.width<=0||r.height<=0)continue;
  let placed=false;
  for(const bucket of buckets){
   if(!bucket.some(other=>overlaps(r,other))){bucket.push(r);placed=true;break;}
  }
  if(!placed)buckets.push([r]);
 }
 for(const bucket of buckets){
  ctx.beginPath();
  ctx.rect(0,0,width,height);
  for(const r of bucket)ctx.rect(r.left,r.top,r.width,r.height);
  ctx.clip('evenodd');
 }
}
export function paintLivingMesh(ctx,model,{intensity=1,scene=model.scene,origin={x:0,y:0},
 exclusions=[],detailStride=1,presentationTime=null}={}){
 if(!ctx||!scene?.trails)throw new TypeError('MESH_PAINT_REQUIRES_MODEL_AND_CONTEXT');
 ctx.clearRect(0,0,model.width,model.height);ctx.save();
 clipMeshExclusions(ctx,model.width,model.height,exclusions);
 ctx.translate(origin.x,origin.y);
 // Same back/front order as the local stage, including the same pulse points.
 paintSalonField(ctx,{scene},{layer:'back',intensity,detailStride});
 paintSalonField(ctx,{scene},{layer:'front',intensity,detailStride});
 // The Salon charge overlay uses exactly the local garment presentation
 // time and geometry; do not erase the just-painted background.
 if(Number.isFinite(presentationTime)){
  ctx.globalCompositeOperation='screen';
  paintSalonChargePresentation(ctx,scene,{time:presentationTime,clear:false});
 }
 ctx.restore();
 return {schema:MESH_CONTRACT.schema,painted:true,source_mode:model.source_mode,
  model_carriers:39,tracks:scene.trails.length,contacts:scene.contacts.filter(c=>c.junctionId!==null).length,
  phase:scene.time,visual_form_id:model.visual_form_id||null,
  preview_score_digest:model.preview_score_digest||null,empirical_credit:0};
}
