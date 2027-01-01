// Direct operation registry. No exhibition, renderer, aggregate barrel or implicit preset.
const path = '../';
const grain = 'antecedent/td613-rendering-apparatus-vi-v1/apparatus/bilateral/bias-grain.mjs';
const entry = (id, terms, source, exports, input, output, loss, assumptions, intervention, fallback, kind='primitive') =>
  Object.freeze({id, terms, source, exports, input, output, loss, assumptions, intervention, fallback, kind,
    runtime:'Node >=20 or native ESM; JSON adapter', rights:'See THIRD_PARTY_LICENSES.md and source notices'});
export const OPERATIONS = Object.freeze([
  entry('tau-sign','exact mathematical boundary decision inequality','src/tau-gate/zt.mjs',['zt','sign'],
    '{a:"integer",b:"integer"}','exact sign -1/0/1','magnitude not returned','Z[tau] integer pair','vary b across sign boundary','inspect exact pair'),
  entry('floor','spatial mathematical finite tiling change','src/tau-gate/tau-gate.mjs',['buildCandidateField','generateFloor','sigmaFromActual'],
    '{radius: positive <=8, x: number, y: number}','finite native floor','outside finite patch not observed','bounded field, quantized input phason','change phason or tie','native vertices and tiles'),
  entry('optical','interference expressive investigative cancellation field','src/app/body-of-light/optical-field.mjs',['evaluateSignedPsiField'],
    '{field:{sources:[{x,y,polarity,amplitude?,phase?}],latticeCoupling},x,y,time?}','signed complex field and intensity','no actual radiometry','synthetic field stage units','reverse source polarity','numeric field'),
  entry('camera','spatial orientation quaternion temporal interpolation','src/app/camera-3d.mjs',['qAxisAngle','qSlerp'],
    '{axis:[x,y,z],angle, fraction}','unit quaternion','no geometry or device rendering','nonzero axis, radians','vary fraction','numeric quaternion'),
  entry('grain','text nonvisual investigative editorial relation',''+grain,['buildGrainCorpus','composeBiasGrain'],
    '{original:string,return:string}','two directional grain results','short words/punctuation may disappear; no semantic inference','native tokenizer; raw text kept separately','substitute noun or short word','both literal drafts and native threads','procedure'),
  entry('ui-motion','temporal expressive rhythm pacing interface','src/operahouse/ui-apparatus.mjs',['createLivingVariableTypography'],
    '{time:number,frozen:boolean}','weight and tracking frame','no rendered typography','host supplied time','freeze or vary time','static text frame'),
  entry('body-motion','temporal dynamics motion choreography abstract carrier','src/app/body-of-light/physics-body.mjs',['createPhysicsSimulationState','stepBodyPhysics'],
    '{pose?:object,steps:1..120,gravityMode:"AETHER"|"POSE"|"WEIGHTLESS"|"TERRESTRIAL",choreography?:boolean}','pose and landmark trajectory','body model retained in dependency but no figure rendered; stage units','bounded dt=1/120; internal rig required','change environment or choreography','numeric path, nonfigurative carrier','procedure')
]);
export function discover(query='') {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return OPERATIONS.filter(o=>terms.every(t=>[o.id,o.terms,o.input,o.output].join(' ').toLowerCase().includes(t)));
}
export function inspect(id) {
  const operation = OPERATIONS.find(o=>o.id===id);
  if (!operation) throw new Error('Unlisted operation: propose an extension without manufacturing an installed ID');
  return operation;
}
export const PROPOSE_EXTENSION = 'Use descendant originate or compose with your own procedure, provenance, observable, falsifier and accessible fallback; catalogue membership is not required.';
const number = (n, label) => {if(typeof n !== 'number' || !Number.isFinite(n)) throw new TypeError(label+' must be finite'); return n;};
function int(n,min,max) {if(!Number.isInteger(n)||n<min||n>max)throw new RangeError('integer outside supported bounds');return n;}
function integerString(s) {if(typeof s!=='string'||!/^[-+]?\d{1,1000}$/.test(s)) throw new TypeError('integer string required');return s;}
function string(s) {if(typeof s!=='string')throw new TypeError('text required');return s;}
export async function loadOperation(id) {
  const o = inspect(id);
  const module = await import(new URL(o.source.startsWith('src/') ? path+o.source.slice(4) : '../../'+o.source, import.meta.url));
  for (const key of o.exports) if (typeof module[key] !== 'function') throw new Error('Missing export '+key);
  return module;
}
export async function execute(id, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('operation input must be object');
  const m=await loadOperation(id), v=input;
  switch(id) {
    case 'tau-sign': return m.sign(m.zt(integerString(v.a),integerString(v.b)));
    case 'floor': return m.generateFloor(m.buildCandidateField({radius:int(v.radius,1,8)}),{sigma:m.sigmaFromActual(number(v.x,'x'),number(v.y,'y'))});
    case 'optical': {
      if (!v.field || !Array.isArray(v.field.sources) || v.field.sources.length>256) throw new TypeError('bounded source array required');
      for(const s of v.field.sources) {number(s.x,'source x');number(s.y,'source y');number(s.polarity,'polarity'); if(s.amplitude!==undefined)number(s.amplitude,'amplitude');if(s.phase!==undefined)number(s.phase,'phase');}
      for(const k of ['symmetryFold','twist','gain','latticeCoupling'])if(v.field[k]!==undefined)number(v.field[k],k);
      return m.evaluateSignedPsiField(v.field,number(v.x,'x'),number(v.y,'y'),number(v.time??0,'time'));
    }
    case 'camera': {
      if (!Array.isArray(v.axis)||v.axis.length!==3||Math.hypot(...v.axis.map(x=>number(x,'axis')))===0)throw new TypeError('nonzero axis required');
      const f=number(v.fraction,'fraction');if(f<0||f>1)throw new RangeError('fraction');
      return m.qSlerp([1,0,0,0],m.qAxisAngle(...v.axis,number(v.angle,'angle')),f);
    }
    case 'grain': {
      const corpus=m.buildGrainCorpus([{work_id:'A',title:'Original',text:string(v.original)},{work_id:'B',title:'Return',text:string(v.return)}]);
      return [false,true].map(reversed=>m.composeBiasGrain(corpus,{workIdA:'A',workIdB:'B',reversed}));
    }
    case 'ui-motion': {
      if(typeof v.frozen!=='boolean')throw new TypeError('frozen required');
      return m.createLivingVariableTypography().evaluate(number(v.time,'time'),{frozen:v.frozen});
    }
    case 'body-motion': {
      if(!Object.hasOwn(m.GRAVITY_ENVIRONMENTS,v.gravityMode))throw new RangeError('unknown gravity mode');
      const steps=int(v.steps,1,120);
      const sim=m.createPhysicsSimulationState(v.pose??{}), trajectory=[];
      for(let i=0;i<steps;i++){
        m.stepBodyPhysics(sim,sim.pose,{gravityMode:v.gravityMode,dtSec:1/120,time:i/120,choreography:v.choreography??true});
        trajectory.push({landmarks:structuredClone(sim.pos),pose:structuredClone(sim.pose)});
      }
      return trajectory;
    }
    default: throw new Error('Unknown operation');
  }
}
// Explicit, lossless types for JSON transport of native BigInt, Map and Set.
export function nativeJson(value) {
  return JSON.stringify(value,(_k,v)=>typeof v==='bigint'?{type:'BigInt',decimal:String(v)}:
    v instanceof Set?{type:'Set',values:[...v]}:v instanceof Map?{type:'Map',entries:[...v]}:
    typeof v==='number'&&!Number.isFinite(v)?{type:'NonFinite',value:String(v)}:v);
}
