"""Independent integer trace enumeration. No imports from the browser, no private answers in runner input."""
import itertools as it, json, random, subprocess, sys
if not __debug__: raise RuntimeError("Assertions required")
seed=int(sys.argv[1]) if len(sys.argv)>1 else 202612161853
rnd=random.Random(seed)
def model(m,cout):
    # Unseen structures. Different histories feed a saturating gate after an offset pulse.
    rows=[[rnd.randrange(3),rnd.randrange(4),rnd.randrange(2)] for _ in range(m)]
    directions=[rnd.randrange(2) for _ in rows]
    paths=[rnd.sample(range(6),3) for _ in rows]
    worlds=[dict(name='w'+str(j),state=x,weight=1,edges=[[x[0],directions[j]]],path=paths[j]) for j,x in enumerate(rows)]
    parity=rnd.randrange(2)
    setup=[('a',0,[['edge',parity]]),('b',1,[['power',2],['mod',3]]),('c',2,[['lag',1],['equal',2]]),('d',2,[['fold',2],['mod',5]]),('e',0,[['mul',1],['add',1],['mod',4]])]
    costs=[1,1,1,2,rnd.randint(1,2)]
    probes=[dict(id=n,title=n,tool='Observer',slot=i,steps=s,labels=[],cost=costs[k],quality='original',after='a' if k==3 else '') for k,(n,i,s) in enumerate(setup)]
    case=dict(schema='salon.foundry/2',title='Independent histories',brief='Custom challenge',budget=cout,worlds=worlds,probes=probes,axes=['x','y','z'])
    def reply(j,k,last):
        x,y,z=rows[j]
        a,b,c=paths[j]
        return [int(directions[j]==parity),int(y in (1,2)),int(z+last==2),(8*z+4*a+2*b+c)%5,(x*y+1)%4][k]
    # Exhaustive tree, no transition cache, independent ordering or floating-point comparisons.
    def all_words(pool,used,budget,last):
        best=len(pool),0
        for i,fee in enumerate(costs):
            if i in used or fee>budget or (i==3 and 0 not in used): continue
            nxt={}
            for j in pool: nxt.setdefault(reply(j,i,last),[]).append(j)
            residual=[all_words(g,used+[i],budget-fee,t) for t,g in nxt.items()]
            best=min(best,(max(q[0] for q in residual),fee+max(q[1] for q in residual)))
        return best
    def price(x,y):
        prices=[]
        for size in range(1,6):
            for seq in it.permutations(range(5),size):
                cost=sum(costs[k] for k in seq)
                if cost>cout or (3 in seq and 0 not in seq[:seq.index(3)]): continue
                last=1
                for k in seq:
                    if reply(x,k,last)!=reply(y,k,last):
                        prices.append(cost)
                        break
                    last=reply(x,k,last)
        return min(prices,default=None)
    plans=all_words(range(m),[],cout,1)
    pairs=[price(x,y) for x,y in it.combinations(range(m),2)]
    fixed=m
    for size in range(1,6):
        for seq in it.permutations(range(5),size):
            if sum(costs[k] for k in seq)>cout or (3 in seq and 0 not in seq[:seq.index(3)]): continue
            def transcript(j):
                t=[1]
                for k in seq:t.append(reply(j,k,t[-1]))
                return tuple(t)
            ts=[transcript(j) for j in range(m)]
            fixed=min(fixed,max(ts.count(x) for x in ts))
    return case,[*plans,pairs],fixed
cases=[model(rnd.randint(4,10),rnd.randint(1,5)) for _ in range(160)]
program="""
import {strategy,twins,inspect} from './app/engine/recon-salon-v3/bell-archive/foundry.js'
import {readFileSync} from 'node:fs'
const cases=JSON.parse(readFileSync(0,'utf8'))
console.log(JSON.stringify(cases.map(c=>{
  const a=strategy(c),s=inspect(c)
  return [a.worst,a.cost,s.ids.flatMap(i=>s.ids.slice(i+1).map(j=>twins(c,s,i,j)?.price??null))]
})))"""
answers=json.loads(subprocess.check_output(['node','--input-type=module','-e',program],input=json.dumps([c[0] for c in cases]).encode()))
wins=[]
for idx,((c,w,f),a) in enumerate(zip(cases,answers,strict=True)):
    assert a==w,(idx,a,w)
    assert f>=a[0]
    if f>a[0]: wins.append(dict(case=idx,adaptive=a[0],fixed=f))
print(json.dumps(dict(seed=seed,plans=len(answers),pairChecks=sum(len(a[2]) for a in answers),unresolved=sum(a[2].count(None) for a in answers),adaptiveWins=len(wins),witness=(dict(**wins[0],geometry=cases[wins[0]['case']][0]) if wins else None)),indent=2))
