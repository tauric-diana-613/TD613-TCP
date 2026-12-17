"""Independent decimal oracle for Emergence HQ's paired-mechanism counterexample.
No imports from the estimator, scorer, UI or JavaScript source under test.
Run from a checkout root or give the path to an extracted comparator checkout.
"""
from decimal import Decimal, getcontext
import json
import subprocess
import sys

getcontext().prec = 70
program = """
import {observer} from './app/engine/recon-salon-v3/bell-archive/inverse.js'
const make = x=>({x,prev:0,sensor:0,clock:0})
const result=JSON.parse(process.argv[1]).map(({y,t})=>{
 const fit=observer(y.map((value,x)=>({...make(x),y:value})),[make(3)],t)
 return {values:fit.classes.map(c=>c.forecast[0]),equations:fit.classes.flatMap(c=>c.aliases)}
})
console.log(JSON.stringify(result))
"""
from pathlib import Path
if len(sys.argv)>1 and not (Path(sys.argv[1])/'app/engine/recon-salon-v3/bell-archive').is_dir():
    program=program.replace('/bell-archive/','/astra/')
tests = []
for order in (-12, -9, -7, -5, -3, 0, 3):
    for sign in (-1, 1):
        slope = Decimal(sign) * Decimal(10)**order
        f = lambda x: slope*x
        g = lambda x: slope*(3*x*x-x*x*x)/2
        assert all(f(i)==g(i) for i in range(3))
        tests.append((slope, [f(3),g(3)], {'y':[float(f(i)) for i in range(3)], 't':float(abs(slope)/1000)}))
output = subprocess.check_output(['node','--input-type=module','-e',program,json.dumps([t[2] for t in tests])],
                                 cwd=sys.argv[1] if len(sys.argv)>1 else '.')
records = []
for (slope, expected, trial), result in zip(tests,json.loads(output,parse_float=Decimal)):
    errors = [min([abs(x-y) for x in result['values']],default=Decimal('Infinity')) for y in expected]
    records.append(dict(slope=str(slope), expected=list(map(str,expected)), radius=trial['t'],
        discrepancies=list(map(str,errors)), survived=all(e <= abs(slope)/Decimal(10**10) for e in errors)))
print(json.dumps({'method':'HQ polynomial and line / exact decimal, black-box predictions',
    'passed':sum(r['survived'] for r in records),'records':records},indent=2))
sys.exit(0 if all(r['survived'] for r in records) else 1)
