"""Independent algorithms, same author. Run from the checkout root with Python 3 and Node 22+.
Only the observations cross the stdin boundary. The scorer independently enumerates
counterworlds, transcript sets, measurement intervals and rational likelihoods.
"""
from fractions import Fraction as F
from functools import lru_cache
from itertools import product
from pathlib import Path
import json, random, subprocess, sys, hashlib

seed = int(sys.argv[1]) if len(sys.argv)>1 else 6131852
rng = random.Random(seed)
program = """
import {custom} from './app/engine/recon-salon-v3/bell-archive/field.js'
import {resilience} from './app/engine/recon-salon-v3/bell-archive/resilience.js'
import {forecastRisk} from './app/engine/recon-salon-v3/bell-archive/inverse.js'
import {grade} from './app/engine/recon-salon-v3/bell-archive/duet.js'
import {compile,fuse} from './app/engine/recon-salon-v3/bell-archive/fusion.js'
import {readFileSync} from 'node:fs'
const batch=JSON.parse(readFileSync(0,'utf8'))
const out=batch.map(t=>{
  if(t.factors)return fuse(compile(t.factors),t.readings).mixture
  if(t.valuesToTest)return forecastRisk(t.valuesToTest,t.radius)
  const r=resilience(custom(t.geometry),t.history,t.faults,null,t.sourceText)
  const ids=r.candidates.map(c=>c.i)
  return {ids,pair:r.obstruction,plan:r.plan,specific:ids.length?grade(ids,[ids[0]]).complete:null}
})
console.log(JSON.stringify(out))
"""
def require(x,example):
    if not x: raise RuntimeError(str(example))
def run(batch):
    buf=json.dumps(batch).encode()
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',program],input=buf))

def transcript_case():
    axes=rng.randint(1,3)
    n=2**axes
    width=rng.randint(2,5)
    cost=[rng.randint(1,2) for j in range(width)]
    budget=rng.randint(2,min(5,sum(cost)))
    masks=[''.join(rng.choice('01') for _ in range(n)) for _ in range(width)]
    # Every channel must have two attainable outputs in this assay.
    masks=[s if len(set(s))==2 else '0'+s[2:]+'1' for s in masks]
    sources=[rng.randrange(width) for j in range(width)]
    f=rng.randint(0,1)
    prefix=rng.choice([(),(rng.randrange(2),)])
    case=dict(geometry=dict(axes=list('abc')[:axes],budget=budget,
             values=[['Reading',cost[j],m] for j,m in enumerate(masks)]),
             sourceText={'p'+str(j):'stamp'+str(v) for j,v in enumerate(sources)},
             faults=f,history=[{'key':'p0','value':prefix[0]}] if prefix else [])
    # Enumerate *complete response sheets* before considering any policy.
    possible={}
    for t in product(range(2),repeat=width):
        if t[:len(prefix)]!=prefix: continue
        worlds=[i for i in range(n) if len({sources[j] for j in range(width) if int(masks[j][i])!=t[j]})<=f]
        if worlds: possible[t]=worlds
    @lru_cache(None)
    def best(sheets,columns,credits):
        truths=set(i for t in sheets for i in possible[t])
        risk=(len(truths),0)
        if len(truths)<2:return risk
        for c in columns:
            if cost[c]>credits:continue
            children=[best(tuple(t for t in sheets if t[c]==v),tuple(j for j in columns if j!=c),credits-cost[c]) for v in range(2)]
            risk=min(risk,(max(a for a,b in children),cost[c]+max(b for a,b in children)))
        return risk
    optimum=best(tuple(possible),tuple(range(len(prefix),width)),budget-sum(cost[:len(prefix)]))
    expected=sorted({i for t in possible for i in possible[t]})
    return case,expected,optimum,possible

def execute():
    controls=[transcript_case() for _ in range(192)]
    batch=[r[0] for r in controls]
    answers=run(batch)
    require(len(answers)==len(batch),'Missing result')
    collisions=specific=0
    for (case,ids,risk,possible),got in zip(controls,answers):
        require(got['ids']==ids,(case,ids,got))
        require((got['plan']['worst'],got['plan']['cost'])==risk,(case,risk,got))
        alias=any(len(w)>1 for w in possible.values())
        require(alias==bool(got['pair']),(case,alias,got))
        if alias:
            collisions+=1
            p=got['pair']
            sheet=tuple(h['value'] for h in case['history']+p['common'])
            require(set(p['pair'])<=set(possible[sheet]),(case,p))
        if len(ids)>1:
            specific+=1
            require(got['specific'] is False,got)
    numeric=[]
    for _ in range(256):
        u=2.**rng.randint(-45,35)
        numeric.append(dict(valuesToTest=[u*rng.randrange(-15,16) for i in range(12)],radius=u*rng.randrange(6)))
    rounded=0
    for t,a in zip(numeric,run(numeric)):
        def reference(v):
            r=t['radius']
            return max(sum(a-r<=b+r<=a+r for a in v) for b in v),sum(a+r<b-r for a in v for b in v)
        vals=t['valuesToTest']
        require(reference(vals)==(a['worst'],a['separated']),(t,a))
        rounded+=reference([round(x,4) for x in vals])!=reference(vals)
    factors=[];expected=[]
    for _ in range(96):
        likelihood=[rng.sample(range(1,100),4) for _ in range(3)]
        observations=[rng.randrange(2) for _ in range(3)]
        probs=[F(1,4)]*4
        channels=[];readings=[]
        for k,row in enumerate(likelihood):
            name='reading'+str(k)
            channels.append(dict(key=name,scope=['a','b'],cost=1,access='authorized',labels=['0','1'],
                                 table=[[1-x/100,x/100] for x in row]))
            readings.append(dict(key=name,id='id'+str(k),sequence=k,value=str(observations[k]),source='',parents=[]))
            for i,x in enumerate(row):probs[i]*=F(x if observations[k] else 100-x,100)
        expected.append([float(p/sum(probs)) for p in probs])
        factors.append(dict(factors=dict(variables={'a':['0','1'],'b':['0','1']},target='a',budget=3,channels=channels),readings=readings))
    error=max(abs(y-x) for a,b in zip(expected,run(factors)) for x,y in zip(a,b))
    require(error<1e-12,error)
    print(json.dumps(dict(seed=seed,geometryDigest=hashlib.sha256(json.dumps(batch).encode()).hexdigest(),
        policyChecks=len(controls),constructiveCollisions=collisions,unsupportedSingletonsRejected=specific,
        intervalChecks=len(numeric),fourDecimalMutantCaught=rounded,rationalPosteriorChecks=len(factors),worstAbsoluteError=error,
        standing="Independent calculations in separate processes. Shared authorship, synthetic controls."),indent=2))
if __name__=='__main__':execute()
