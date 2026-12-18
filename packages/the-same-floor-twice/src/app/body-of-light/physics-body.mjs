/** TSFT-48. Reduced-coordinate articulated rigid-link dynamics.
 * One authoritative configuration (the same FK rig rendered by the manikin),
 * generalized velocities, a mass matrix from rigid-segment quadrature, and
 * Jacobian impulses for a local material-point grab and unilateral contacts.
 * No particle-to-FK reconstruction, IK drag, root grab correction, or event
 * displacement throw. Stage units and seconds are gameplay units, not SI.
 */
import { evaluateManikinFK, normalizeRigPose, matMul, matVec, matTranspose, rotX, rotY, rotZ, rotYXZ, JOINT_LIMITS, manikinFloorSupport, basisFromDownAndBackPole } from './rig-3d.mjs';

const G_REF = 2.0, FLOOR = .78, CEIL = -.88, WALL = .90, DEPTH = .47;
export const GRAVITY_ENVIRONMENTS = Object.freeze({
  AETHER: {id:'AETHER',label:'Aether — Buoyant Suspension',relativeG:0,dynamic:true,description:'Distributed near-neutral buoyancy, weak suspension and gentle drag; stylized artistic dynamics.'},
  POSE: {id:'POSE',label:'Pose (Studio)',relativeG:0,dynamic:false,description:'Deliberate static anatomical composition.'},
  WEIGHTLESS: {id:'WEIGHTLESS',label:'Weightless (0g)',relativeG:0,dynamic:true,description:'No gravitational acceleration; imparted momentum and articulation.'},
  LUNAR: {id:'LUNAR',label:'Lunar (0.165g)',relativeG:.165,dynamic:true,description:'Buoyant falling and swinging at 0.165 of the reference acceleration.'},
  TERRESTRIAL: {id:'TERRESTRIAL',label:'Terrestrial (1.0g)',relativeG:1,dynamic:true,description:'Reference gravity: 2.0 stage units per second squared.'},
  PHASON_TIDE: {id:'PHASON_TIDE',label:'Phason Tide (Orbital)',relativeG:.42,dynamic:true,description:'Time-dependent harmonic optical tide and tangential vortex.'}
});
export const PHYSICS_SCALE = Object.freeze({gRef:G_REF, floorY:FLOOR, ceilingY:CEIL, units:'stage units / seconds; not SI'});
const N=32, EPS=1e-4;
const limbs=['lArm','rArm','lLeg','rLeg'];
const axial=['spineYaw','spinePitch','spineRoll','headYaw','headPitch','headRoll'];
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const sc=(a,s)=>a.map(v=>v*s);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const norm=a=>Math.hypot(...a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const zero=()=>new Float64Array(N);
function rotation(v) {
  const a=norm(v); if(a<1e-12)return [1,0,0,0,1,0,0,0,1];
  const [x,y,z]=sc(v,1/a), c=Math.cos(a),s=Math.sin(a),t=1-c;
  return [c+x*x*t,y*x*t+z*s,z*x*t-y*s,x*y*t-z*s,c+y*y*t,z*y*t+x*s,x*z*t+y*s,y*z*t-x*s,c+z*z*t];
}
function euler(r) {
  const p=Math.asin(clamp(-r[7],-1,1));
  if(Math.abs(Math.cos(p))<1e-7)return [Math.atan2(-r[2],r[0]),p,0];
  return [Math.atan2(r[6],r[8]),p,Math.atan2(r[1],r[4])];
}
function advance(p,d){
  const next={...p,rootPos:p.rootPos.map((v,i)=>v+d[i])};
  if(d[3]||d[4]||d[5]){
    const r=matMul(rotation([d[3],d[4],d[5]]),rotYXZ(p.bodyQuatYaw,p.bodyQuatPitch,p.bodyQuatRoll));
    [next.bodyQuatYaw,next.bodyQuatPitch,next.bodyQuatRoll]=euler(r);
  }
  for(let j=0;j<6;j++)next[axial[j]]=p[axial[j]]+d[j+6];
  for(let j=0;j<4;j++){
    const k=limbs[j], i=12+5*j, arm=j<2, dir=arm?'upperDir':'thighDir', hinge=arm?'elbowFlex':'kneeFlex', end=arm?'handFlex':'footFlex';
    const r=rotation([d[i],d[i+1],d[i+2]]), v=p[k];
    const basis=basisFromDownAndBackPole(v[dir],v.poleLocal);
    next[k]={...v,[dir]:matVec(r,v[dir]),poleLocal:matVec(r,[basis[6],basis[7],basis[8]]),[hinge]:v[hinge]+d[i+3],[end]:v[end]+d[i+4]};
  }
  const result=normalizeRigPose(next);
  for(let j=0;j<4;j++){const k=limbs[j],dir=j<2?'upperDir':'thighDir';const b=basisFromDownAndBackPole(result[k][dir],result[k].poleLocal);result[k].poleLocal=[b[6],b[7],b[8]];}
  return result;
}
// Segment mass fractions approximate an adult articulated mannequin. Local
// quadrature offsets give each link nonzero transverse and axial inertia.
// Contact spheres are conservative approximations of the rendered profiles.
const segments=[
 ['pelvis','pelvis',.17,[0,.012,0],.078,.105],
 ['waist','pelvis',.10,[0,-.095,0],.070,.088],
 ['thorax','sternum',.25,[0,.005,0],.114,.145],
 ['head','neck',.08,[0,-.105,0],.078,.083],
 ['lUpperArm','lShoulder',.028,[0,.125,0],.11,.049],['rUpperArm','rShoulder',.028,[0,.125,0],.11,.049],
 ['lForearm','lElbow',.018,[0,.110,0],.10,.036],['rForearm','rElbow',.018,[0,.110,0],.10,.036],
 ['lHand','lWrist',.007,[0,.045,0],.043,.028],['rHand','rWrist',.007,[0,.045,0],.043,.028],
 ['lThigh','lHip',.10,[0,.145,0],.13,.067],['rThigh','rHip',.10,[0,.145,0],.13,.067],
 ['lCalf','lKnee',.046,[0,.14,0],.13,.052],['rCalf','rKnee',.046,[0,.14,0],.13,.052],
 ['lFoot','lAnkle',.015,[0,.016,.051],.043,.033],['rFoot','rAnkle',.015,[0,.016,.051],.043,.033]
];
const masses=[],contacts=[];
for(const [frame,joint,m,center,half,radius] of segments){
  // Six symmetric quadrature nodes; matching second moments of an elongated link.
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
    const p=[...center];p[axis]+=sign*(axis===1?half:radius*.72);
    masses.push({frame,joint,local:p,m:m/6});
  }
}
// Multiple overlapping support spheres for actual extremities, rather than
// letting a mathematical landmark stop at a floor while its mesh goes through.
function support(frame,joint,local,r){contacts.push({frame,joint,local,r});}
support('pelvis','pelvis',[0,0,0],.119);support('waist','pelvis',[0,-.078,0],.094);
support('thorax','sternum',[0,-.09,0],.13);support('thorax','sternum',[0,.075,0],.115);support('head','neck',[0,-.105,0],.083);support('head','neck',[0,-.165,0],.04);
for(const side of ['l','r']){
 for(const [part,joint,L,r0,r1] of [['UpperArm','Shoulder',.255,.05,.035],['Forearm','Elbow',.235,.037,.025],['Hand','Wrist',.095,.03,.019],['Thigh','Hip',.305,.068,.042],['Calf','Knee',.295,.053,.028]]){
  support(side+part,side+joint,[0,L*.18,0],r0);support(side+part,side+joint,[0,L*.55,0],(r0+r1)/2);support(side+part,side+joint,[0,L*.91,0],r1);
 }
 support(side+'Foot',side+'Ankle',[0,.008,.005],.036);support(side+'Foot',side+'Ankle',[0,.03,.085],.034);
}
const point=(fk,s)=>s.local?add(fk.joints[s.joint],matVec(fk.frames[s.frame],s.local)):s.segment?add(sc(fk.joints[s.segment[0]],1-s.segT),sc(fk.joints[s.segment[1]],s.segT)):fk.joints[s.joint];
function anchorSpec(pin){
 if(pin?.localAnchor&&pin.frame&&pin.anchorJoint)return {frame:pin.frame,joint:pin.anchorJoint,local:pin.localAnchor};
 if(pin?.kind==='BODY_SURFACE'&&pin.segment)return {segment:pin.segment,segT:clamp(Number.isFinite(pin.segT)?pin.segT:.5,0,1)};
 return pin?.jointId?{joint:pin.jointId}:null;
}
function chol(A){const L=new Float64Array(N*N);for(let i=0;i<N;i++)for(let j=0;j<=i;j++){let s=A[i*N+j];for(let k=0;k<j;k++)s-=L[i*N+k]*L[j*N+k];L[i*N+j]=i===j?Math.sqrt(Math.max(s,1e-10)):s/L[j*N+j];}return L;}
function solve(L,b){const x=new Float64Array(b);for(let i=0;i<N;i++){for(let j=0;j<i;j++)x[i]-=L[i*N+j]*x[j];x[i]/=L[i*N+i];}for(let i=N-1;i>=0;i--){for(let j=i+1;j<N;j++)x[i]-=L[j*N+i]*x[j];x[i]/=L[i*N+i];}return x;}
const jdot=(j,v)=>{let s=0;for(let i=0;i<N;i++)s+=j[i]*v[i];return s;};
const jacobianColumns=new WeakMap();
function activeJacobianColumns(fks,base,s){
 if(!s.local)return null;
 let cache=jacobianColumns.get(fks);if(!cache){cache=new Map();jacobianColumns.set(fks,cache);}
 const key=s.joint+'|'+s.frame;
 let columns=cache.get(key);if(columns)return columns;
 const q=base.joints[s.joint],m=base.frames[s.frame];columns=[];
 for(let k=3;k<N;k++){
  const f=fks[k],fq=f.joints[s.joint],fm=f.frames[s.frame];
  if(!q.every((x,i)=>Object.is(x,fq[i]))||!m.every((x,i)=>Object.is(x,fm[i])))columns.push(k);
 }
 cache.set(key,columns);return columns;
}
const fullJacobianColumns=Array.from({length:N-3},(_,i)=>i+3);
function jacobian(fks,base,s){const p=point(base,s),j=[zero(),zero(),zero()];for(let a=0;a<3;a++)j[a][a]=1;
 for(const k of activeJacobianColumns(fks,base,s)||fullJacobianColumns){
  const f=fks[k];let x,y,z;
  if(s.local){const q=f.joints[s.joint],m=f.frames[s.frame],l=s.local;x=q[0]+(m[0]*l[0]+m[3]*l[1]+m[6]*l[2]);y=q[1]+(m[1]*l[0]+m[4]*l[1]+m[7]*l[2]);z=q[2]+(m[2]*l[0]+m[5]*l[1]+m[8]*l[2]);}
  else if(s.segment){const a=f.joints[s.segment[0]],b=f.joints[s.segment[1]],t=s.segT;x=a[0]*(1-t)+b[0]*t;y=a[1]*(1-t)+b[1]*t;z=a[2]*(1-t)+b[2]*t;}
  else [x,y,z]=f.joints[s.joint];
  j[0][k]=(x-p[0])/EPS;j[1][k]=(y-p[1])/EPS;j[2][k]=(z-p[2])/EPS;
 }return {p,j};}
function forceAt(p,mode,time){
 // Each segment quadrature node receives the same near-neutral buoyant law.
 // Weak confinement is continuous and mass-weighted; there is no lifted root or new solver.
 if(mode==='AETHER')return [-.20*p[0]+.026*Math.sin(time*.62+p[1]*1.4),-.24*(p[1]+.12)-.48*Math.max(0,p[1]-.48)+.48*Math.max(0,-.69-p[1]),-.20*p[2]+.020*Math.cos(time*.51+p[0]*1.4)];
 if(mode==='PHASON_TIDE')return [-p[0]*1.65-p[1]*.55,-p[1]*1.45+p[0]*.55+Math.sin(time*1.2)*.15,-p[2]*1.2];return [0,GRAVITY_ENVIRONMENTS[mode].relativeG*G_REF,0];}
function model(p,v,mode,time){
 const memo=Object.create(null),fk=evaluateManikinFK(p,memo),fks=[];for(let k=3;k<N;k++){const d=zero();d[k]=EPS;fks[k]=evaluateManikinFK(advance(p,d),memo);}
 const moving=Math.hypot(...v)>1e-8, h=.001;
 const fplus=moving?evaluateManikinFK(advance(p,Array.from(v,x=>x*h))):fk;
 const fminus=moving?evaluateManikinFK(advance(p,Array.from(v,x=>-x*h))):fk;
 const M=new Float64Array(N*N), F=zero(), GF=zero();
 let energy=0;
 for(const s of masses){const {p:x,j}=jacobian(fks,fk,s),a=forceAt(x,mode,time),xp=point(fplus,s),xm=point(fminus,s);
   for(let z=0;z<3;z++){
     // Convective acceleration is evaluated in the same coordinate chart.
     // At a joint limit, one-sided clamping can create a numerical cusp;
     // bound this term rather than turning it into an artificial impulse.
     const conv=moving?clamp((xp[z]+xm[z]-2*x[z])/(h*h),-3,3):0;
     const row=j[z], force=s.m*(a[z]-conv), u=jdot(row,v);energy+=.5*s.m*u*u;
     // Keep exact accumulation order for nonzero terms; zero columns
     // contribute nothing to a finite matrix initialized at +0.
     const columns=[];for(let k=0;k<N;k++)if(row[k]!==0)columns.push(k);
     for(let i=0;i<N;i++){const ji=row[i];if(Math.abs(ji)<1e-10)continue;F[i]+=ji*force;GF[i]+=ji*s.m*a[z];for(const k of columns){if(k>i)break;M[i*N+k]+=s.m*ji*row[k];}}
   }
 }
 for(let i=0;i<N;i++){M[i*N+i]+=i<3?1e-7:.002;for(let k=0;k<i;k++)M[k*N+i]=M[i*N+k];}
 return {fk,fks,L:chol(M),M,F,GF,energy};
}
function contactRows(m,v,dt){const rows=[];
 const floor=manikinFloorSupport(m.fk).filter(s=>s.world[1]>FLOOR-.10);
 for(const s of [...floor,...contacts]){const {p,j}=jacobian(m.fks,m.fk,s);for(const [a,sign,edge] of (s.world?[[1,1,FLOOR]]:[[0,1,WALL],[0,-1,WALL]])){
   const gap=edge-s.r-sign*p[a], speed=sign*jdot(j[a],v);if(gap>.025&&speed*dt<gap)continue;
   const row=Float64Array.from(j[a],x=>x*sign), w=solve(m.L,row), eff=jdot(row,w);if(eff<1e-7)continue;
   // Speculative contact, no restitution: cannot create bouncing energy.
   const cap=gap<0?0:gap/dt;
   rows.push({row,w,eff,cap,lambda:0,gap,j,a});
 }}return rows;}
function impulse(v,w,j){for(let i=0;i<N;i++)v[i]+=w[i]*j;}
function grabRows(m,pin){const s=anchorSpec(pin);if(!s||!pin.targetWorld)return null;const {p,j}=jacobian(m.fks,m.fk,s);return {p,j,w:j.map(r=>solve(m.L,r)),target:pin.targetWorld,velocity:pin.targetVelocity||[0,0,0],lambda:[0,0,0]};}
function solveGrab(g,v,dt){if(!g)return;let target=g.target.map((x,i)=>clamp((x-g.p[i])*27+clamp(g.velocity[i]||0,-2,2)*.5,-2.5,2.5));
 // Cumulative bounded impulse for a material-point constraint, not a new
 // full-strength impulse on each solver iteration.
 for(let i=0;i<3;i++){const eff=jdot(g.j[i],g.w[i]);if(eff>1e-7){const old=g.lambda[i],next=clamp(old+(target[i]-jdot(g.j[i],v))/eff,-.14,.14);g.lambda[i]=next;impulse(v,g.w[i],next-old);}}
}
function solveContact(c,v){let dl=(jdot(c.row,v)-c.cap)/c.eff;const next=Math.max(0,c.lambda+dl);dl=next-c.lambda;c.lambda=next;impulse(v,c.w,-dl);}
function enforceLimits(p,v,dt){
 for(let i=0;i<3;i++){const lo=[-.82,-.78,-1.05][i],hi=[.82,.72,1.05][i];v[i]=clamp(v[i],(lo-p.rootPos[i])/dt,(hi-p.rootPos[i])/dt);}
 for(let k=0;k<6;k++){const i=k+6,lo=JOINT_LIMITS[axial[k]][0],hi=JOINT_LIMITS[axial[k]][1];v[i]=clamp(v[i],(lo-p[axial[k]])/dt,(hi-p[axial[k]])/dt);}
 for(let j=0;j<4;j++){const i=12+5*j,k=limbs[j],fields=j<2?['elbowFlex','handFlex']:['kneeFlex','footFlex'];for(let a=0;a<2;a++){const f=fields[a],[lo,hi]=JOINT_LIMITS[f];v[i+3+a]=clamp(v[i+3+a],(lo-p[k][f])/dt,(hi-p[k][f])/dt);}}
}
// Project generalized velocity onto the actual admissible coordinate increment.
// This eliminates hidden velocity at hard root and anatomical joint limits.
function rotationLog(r){
 const a=Math.acos(clamp((r[0]+r[4]+r[8]-1)/2,-1,1));
 const k=a<1e-6?.5:a/(2*Math.sin(a));return [(r[5]-r[7])*k,(r[6]-r[2])*k,(r[1]-r[3])*k];
}
function constrainVelocityToPose(p,next,v,dt){
 for(let i=0;i<3;i++)v[i]=(next.rootPos[i]-p.rootPos[i])/dt;
 const base=q=>rotYXZ(q.bodyQuatYaw,q.bodyQuatPitch,q.bodyQuatRoll);
 const r=rotationLog(matMul(base(next),matTranspose(base(p))));for(let i=0;i<3;i++)v[i+3]=r[i]/dt;
 for(let i=0;i<6;i++)v[i+6]=(next[axial[i]]-p[axial[i]])/dt;
 for(let j=0;j<4;j++){const k=limbs[j],i=12+j*5,arm=j<2,dir=arm?'upperDir':'thighDir',hinge=arm?'elbowFlex':'kneeFlex',end=arm?'handFlex':'footFlex';
   const basis=q=>basisFromDownAndBackPole(q[k][dir],q[k].poleLocal),w=rotationLog(matMul(basis(next),matTranspose(basis(p))));
   for(let a=0;a<3;a++)v[i+a]=clamp(w[a]/dt,-5.5,5.5);
   v[i+3]=(next[k][hinge]-p[k][hinge])/dt;v[i+4]=(next[k][end]-p[k][end])/dt;
 }
}
function maxPenetration(fk,support=manikinFloorSupport(fk)){return Math.max(0,...support.map(s=>s.world[1]-FLOOR));}
function updateLandmarks(sim,fk,dt,reset=false){const prev=sim.pos;sim.pos=Object.fromEntries(Object.entries(fk.joints).map(([k,p])=>[k,[...p]]));sim.prev=Object.fromEntries(Object.entries(fk.joints).map(([k,p])=>[k,reset||!prev?.[k]?[...p]:[...prev[k]]]));sim.lastDt=dt;}
function aetherChoreographyTarget(time){
 const d2r=Math.PI/180, smooth=t=>{const x=clamp(t,0,1);return x*x*(3-2*x);};
 // Smooth opening bloom from DEFAULT_RIG_ANGLES into lifted port-de-bras Gerono-lemniscate dance
 const bloom=smooth(time/4.8);
 const mkArm=(outDeg,fwdDeg,elbowDeg,handDeg,pole,side)=>{
  const th=outDeg*d2r, fw=fwdDeg*d2r;
  const l=Math.hypot(side*Math.sin(th),Math.cos(th)*Math.cos(fw),Math.sin(fw))||1;
  return {upperDir:[side*Math.sin(th)/l,Math.cos(th)*Math.cos(fw)/l,Math.sin(fw)/l],poleLocal:pole,elbowFlex:elbowDeg*d2r,handFlex:handDeg*d2r};
 };
 const mkLeg=(abdDeg,fwdDeg,kneeDeg,footDeg,pole,side)=>{
  const th=abdDeg*d2r, fw=fwdDeg*d2r;
  const l=Math.hypot(side*Math.sin(th),Math.cos(th)*Math.cos(fw),Math.sin(fw))||1;
  return {thighDir:[side*Math.sin(th)/l,Math.cos(th)*Math.cos(fw)/l,Math.sin(fw)/l],poleLocal:pole,kneeFlex:kneeDeg*d2r,footFlex:footDeg*d2r};
 };
 const sw=(a,b)=>a+(b-a)*bloom;
 return normalizeRigPose({
  rootPos:[sw(0,.12*Math.sin(.38*time)),sw(.04,-.06+.024*Math.sin(.76*time)),sw(0,.06*Math.sin(.76*time))],
  bodyQuatYaw:sw(0,.34*Math.sin(.36*time)),
  bodyQuatPitch:sw(0,.035*Math.sin(.52*time)),
  bodyQuatRoll:sw(0,-.045*Math.cos(.38*time)),
  pelvisPitch:sw(0,.04*Math.sin(.58*time)),
  pelvisRoll:sw(0,.06*Math.sin(.38*time)),
  pelvisYaw:sw(0,.10*Math.sin(.42*time)),
  spinePitch:sw(.03,-.04+.045*Math.cos(.54*time)),
  spineRoll:sw(0,.09*Math.sin(.38*time+.4)),
  spineYaw:sw(0,.26*Math.sin(.46*time+.6)),
  headPitch:sw(.03,-.04+.035*Math.sin(.48*time)),
  headRoll:sw(0,-.07*Math.sin(.38*time)),
  headYaw:sw(0,-.20*Math.sin(.42*time+.35)),
  lArm:mkArm(sw(26,74+16*Math.sin(.44*time)),sw(10,24+12*Math.cos(.40*time)),sw(22,38+14*Math.sin(.50*time)),sw(6,12*Math.sin(.62*time)),[-.28,.08,-.95],-1),
  rArm:mkArm(sw(26,78+16*Math.cos(.42*time+.4)),sw(10,22+12*Math.sin(.44*time)),sw(22,42+14*Math.cos(.48*time)),sw(6,12*Math.cos(.60*time)),[.28,.08,-.95],1),
  lLeg:mkLeg(sw(9,11+4*Math.sin(.44*time)),sw(5,9+14*Math.sin(.50*time)),sw(10,16+18*Math.max(0,Math.sin(.50*time))),sw(0,22+10*Math.sin(.50*time)),[-.08,0,-.996],-1),
  rLeg:mkLeg(sw(9,11+4*Math.cos(.44*time)),sw(5,9-14*Math.sin(.50*time)),sw(10,16+18*Math.max(0,-Math.sin(.50*time))),sw(0,22-10*Math.sin(.50*time)),[.08,0,-.996],1)
 });
}
function aetherPoseError(p,target){
 const e=zero();
 for(let i=0;i<3;i++)e[i]=target.rootPos[i]-p.rootPos[i];
 const base=q=>rotYXZ(q.bodyQuatYaw,q.bodyQuatPitch,q.bodyQuatRoll);
 const rb=rotationLog(matMul(base(target),matTranspose(base(p))));
 for(let i=0;i<3;i++)e[i+3]=rb[i];
 for(let i=0;i<6;i++)e[i+6]=target[axial[i]]-p[axial[i]];
 for(let j=0;j<4;j++){const k=limbs[j],i=12+j*5,arm=j<2,dir=arm?'upperDir':'thighDir',hinge=arm?'elbowFlex':'kneeFlex',end=arm?'handFlex':'footFlex';
   const basis=q=>basisFromDownAndBackPole(q[k][dir],q[k].poleLocal),w=rotationLog(matMul(basis(target),matTranspose(basis(p))));
   for(let a=0;a<3;a++)e[i+a]=w[a];
   e[i+3]=target[k][hinge]-p[k][hinge];e[i+4]=target[k][end]-p[k][end];
 }
 return e;
}
export function createPhysicsSimulationState(initialPose){const pose=normalizeRigPose(initialPose),sim={pose,v:zero(),pos:{},prev:{},lastDt:1/120,restTime:0,sleeping:false,releaseBlend:1};updateLandmarks(sim,evaluateManikinFK(pose),1/120,true);return sim;}
export function syncPhysicsFromPose(sim,pose,zeroVelocity=true){sim.pose=normalizeRigPose(pose);if(zeroVelocity)sim.v=zero();sim.sleeping=false;sim.restTime=0;sim.energyCap=null;sim.releaseBlend=zeroVelocity?1:0;updateLandmarks(sim,evaluateManikinFK(sim.pose),sim.lastDt,true);}
// Compatibility callable: a bounded world velocity impulse, expressed in stage units/s.
// Normal pointer release never calls it; the existing velocity is carried through.
export function applyPhysicsImpulse(sim,jointId,vx,vy,vz=0){if(!sim?.v)return;const m=model(sim.pose,sim.v,'WEIGHTLESS',0),s={joint:jointId||'pelvis'},g=jacobian(m.fks,m.fk,s);for(let a=0;a<3;a++){const w=solve(m.L,g.j[a]),eff=jdot(g.j[a],w);if(eff>1e-7)impulse(sim.v,w,clamp([vx,vy,vz][a]||0,-2,2)/eff);}sim.sleeping=false;sim.restTime=0;sim.energyCap=null;}
export function stepBodyPhysics(sim,curPose,{gravityMode='POSE',silverHold=false,dtSec=.016,time=0,dragPin=null,choreography=true}={}){
 const env=GRAVITY_ENVIRONMENTS[gravityMode]||GRAVITY_ENVIRONMENTS.POSE;
 if(!env.dynamic||silverHold){syncPhysicsFromPose(sim,curPose,true);return sim.pose;}
 const dt=clamp(dtSec,1/1000,.025);
 if(dragPin||sim.mode!==gravityMode){sim.sleeping=false;sim.restTime=0;sim.energyCap=null;}sim.mode=gravityMode;
 if(sim.sleeping&&!dragPin){sim.diagnostics={...sim.diagnostics,maxSpeed:0,kineticEnergy:0,sleeping:true};return sim.pose;}
 if(gravityMode==='WEIGHTLESS'&&!dragPin&&Math.hypot(...sim.v)<1e-10)return sim.pose;
 const aetherDance=gravityMode==='AETHER'&&choreography;
 if(dragPin){sim.releaseBlend=0;}else if(aetherDance){const rb=Number.isFinite(sim.releaseBlend)?sim.releaseBlend:1;sim.releaseBlend=Math.min(1,rb+dt/2.2);}
 const p=sim.pose,v=sim.v,m=model(p,v,gravityMode,time);
 const kinetic=(vv)=>{let e=0;for(let i=0;i<N;i++)for(let j=0;j<N;j++)e+=.5*vv[i]*m.M[i*N+j]*vv[j];return Math.max(0,e);};
 const initialK=kinetic(v);
 if(!dragPin&&!aetherDance&&Number.isFinite(sim.energyCap)&&initialK>sim.energyCap+1e-9){const f=Math.sqrt(Math.max(0,sim.energyCap)/initialK);for(let i=0;i<N;i++){v[i]*=f;m.F[i]=m.GF[i]+(m.F[i]-m.GF[i])*f*f;}}
 const K0=kinetic(v),a=solve(m.L,m.F);
 if(aetherDance&&!dragPin){
  const rb=sim.releaseBlend??1, danceGain=rb*rb*(3-2*rb);
  const target=aetherChoreographyTarget(time), err=aetherPoseError(p,target);
  for(let i=0;i<N;i++){
   const kp=i<3?4.5:(i<6?5.5:6.2), kd=i<3?4.2:(i<6?4.6:5.0);
   a[i]+=danceGain*(kp*err[i]-kd*v[i]);
  }
 }
 for(let i=0;i<N;i++){v[i]+=clamp(a[i],i<3?-35:-100,i<3?35:100)*dt;v[i]*=Math.exp(-(gravityMode==='AETHER'?(i<3?.34:.90):(i<3?(gravityMode==='WEIGHTLESS'?.015:.10):2.6))*dt);v[i]=clamp(v[i],i<3?-3:-10,i<3?3:10);}
 const cs=contactRows(m,v,dt),g=grabRows(m,dragPin);
 const freeK=kinetic(v);
 for(let it=0;it<9;it++){solveGrab(g,v,dt);for(const c of cs)solveContact(c,v);enforceLimits(p,v,dt);}
 // Friction dissipates tangential contact motion; impulses are bounded by
 // normal reaction. Do not introduce a separate restitution/throw term.
 for(const c of cs){if(c.lambda<=0||c.a!==1)continue;for(const axis of [0,2]){const row=c.j[axis],w=solve(m.L,row),eff=jdot(row,w);if(eff>1e-7)impulse(v,w,clamp(-jdot(row,v)/eff,-.55*c.lambda,.55*c.lambda));}}
 // Re-project normal contact after friction; friction at one point can
 // otherwise drive another already-supported link into the floor.
 for(let it=0;it<5;it++){for(const c of cs)solveContact(c,v);enforceLimits(p,v,dt);}
 // Contact damping is strictly dissipative and operates only on an
 // ungrabbed figure bearing floor load, not on freely falling bodies.
 if(!dragPin&&cs.some(c=>c.a===1&&c.lambda>1e-6&&c.gap<.015)){
   const decay=Math.exp(-4.0*dt);for(let i=0;i<N;i++)v[i]*=decay;
 }
 let speedFactor=1;
 for(let i=0;i<N;i++)speedFactor=Math.min(speedFactor,(i<3?2.5:5.5)/Math.max(1e-9,Math.abs(v[i])));
 for(const id of Object.keys(m.fk.joints)){const {j}=jacobian(m.fks,m.fk,{joint:id}),speed=Math.hypot(...j.map(row=>jdot(row,v)));speedFactor=Math.min(speedFactor,2.5/Math.max(1e-9,speed));}
 if(speedFactor<1)for(let i=0;i<N;i++)v[i]*=speedFactor;
 if(!dragPin){const k=kinetic(v), cap=freeK*1.001+1e-8;if(k>cap){const scale=Math.sqrt(cap/k);for(let i=0;i<N;i++)v[i]*=scale;}}
 let next=advance(p,Array.from(v,x=>x*dt)),fk=evaluateManikinFK(next);
 for(let pass=0;pass<3;pass++){
  const speed=Math.max(...Object.keys(fk.joints).map(id=>norm(sub(fk.joints[id],m.fk.joints[id]))/dt));if(speed<=2.55)break;
  const f=2.5/speed;for(let i=0;i<N;i++)v[i]*=f;next=advance(p,Array.from(v,x=>x*dt));fk=evaluateManikinFK(next);
 }
 constrainVelocityToPose(p,next,v,dt);
 // Split contact correction: eliminate residual floor penetration only, never
 // correct a grab by translating the body. Correction is not fed into velocity.
 let floorSupport=manikinFloorSupport(fk);const penetration=maxPenetration(fk,floorSupport);if(penetration>1e-8){next=normalizeRigPose({...next,rootPos:[next.rootPos[0],next.rootPos[1]-penetration,next.rootPos[2]]});fk=evaluateManikinFK(next);floorSupport=manikinFloorSupport(fk);if(v[1]>0)v[1]=0;}
 // Bound unforced kinetic energy by the preceding kinetic energy plus
 // actual field work. The guard accounts for numerical chart/contact error;
 // it cannot add energy. Pointer work remains an external input.
 if(!dragPin&&!aetherDance){let work=0;for(const s of masses){const old=point(m.fk,s),now=point(fk,s),f=forceAt(sc(add(old,now),.5),gravityMode,time);work+=s.m*dot(f,sub(now,old));}sim.energyCap=Math.max(0,K0+work)+1e-8;}else sim.energyCap=null;
 sim.pose=next;updateLandmarks(sim,fk,dt);
 const maxSpeed=Math.max(...Object.keys(sim.pos).map(k=>norm(sub(sim.pos[k],sim.prev[k]))/dt));
 const supports=floorSupport.filter(s=>s.world[1]>FLOOR-.012);
 const massTotal=masses.reduce((sum,s)=>sum+s.m,0),com=[0,0,0];for(const s of masses){const x=point(fk,s);for(let a=0;a<3;a++)com[a]+=x[a]*s.m/massTotal;}
 const supported=supports.length>=2&&[0,2].every(a=>com[a]>=Math.min(...supports.map(s=>s.world[a]))-.035&&com[a]<=Math.max(...supports.map(s=>s.world[a]))+.035);
 // Rest only after sustained low motion in a contacting, ungrabbed gravity state.
 if(!dragPin&&gravityMode!=='AETHER'&&gravityMode!=='WEIGHTLESS'&&gravityMode!=='PHASON_TIDE'&&supported&&maxSpeed<.075){sim.restTime+=dt;if(sim.restTime>.60){sim.v=zero();sim.sleeping=true;}}else sim.restTime=0;
 sim.diagnostics={maxSpeed,contactCount:cs.filter(c=>c.lambda>0).length,penetration:maxPenetration(fk,floorSupport),sleeping:sim.sleeping,kineticEnergy:sim.sleeping?0:kinetic(v),supported,grabWorld:g?point(fk,anchorSpec(dragPin)):null,grabTargetWorld:g?[...g.target]:null,grabError:g?norm(sub(point(fk,anchorSpec(dragPin)),g.target)):null};
 return sim.pose;
}
