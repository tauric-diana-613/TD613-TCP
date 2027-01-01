#!/usr/bin/env python3
"""Proposed pins plus independently specified policy and executable controls.
Run only the reviewed local candidate and deliberate synthetic mutations.
"""
import argparse, copy, hashlib, importlib.util, io, json, re, subprocess, sys, tempfile, zipfile
from pathlib import Path
sys.dont_write_bytecode=True
ROOT=Path(__file__).resolve().parents[1]
def load(p):return json.loads(p.read_text())
def sha(b):return hashlib.sha256(b).hexdigest()
def require(c,m):
    if not c:raise ValueError(m)
def members(b):
    with zipfile.ZipFile(io.BytesIO(b)) as z:
        require(len(set(z.namelist()))==len(z.namelist()),'duplicate member')
        return {n:z.read(n) for n in z.namelist()}
def zero(x):
    if isinstance(x,dict):
        for k,v in x.items():
            if k=='empirical_credit':require(type(v) is int and v==0,'unsupported credit')
            if k=='human_review':require(v=='RESERVED','unsupported review')
            zero(v)
    elif isinstance(x,list):
        for v in x:zero(v)
def verify_members(ms,ref,policy):
    require({n:sha(v) for n,v in ms.items()}==ref['files'],'exact member pins')
    cm=json.loads(ms['CAPABILITY_MANIFEST.json']);w=cm['work'];c=w['aix_contract']
    zero(cm)
    for k in ('revision','base_commit','default_mode','human_review','empirical_credit','authority_sha256'):
        require(c[k]==policy[k],'independent policy '+k)
    for k in ('edition','candidate_status','human_review','empirical_credit'):
        require(w[k]==policy[k],'capability policy '+k)
    require(c==ref['manifest']['aix_contract'] and w['commission_modes']['default']==policy['default_mode'],'contract identity')
    for n,k in [(c['authority'],'authority_sha256'),('src/aix/contract.mjs','contract_sha256'),('AIX_COLLABORATOR_CHARTER.md','annex_sha256')]:
        require(sha(ms[n])==c[k],'contract member '+n)
    require(c['acquisition'] in ms['START_HERE.md'].decode(),'entry mandate')
def verify_pair(host,archive,m,discovery,ref,policy):
    zero(m)
    require(m==ref['manifest'],'exact review manifest')
    require(m['edition']==policy['edition'] and m['status']==policy['candidate_status'],'public policy')
    for b,k in [(host,'hosted_html'),(archive,'companion_zip')]:
        p=m['artifacts'][k];require(sha(b)==p['sha256'] and len(b)==p['bytes'],'artifact '+k)
    require(sha(discovery)==ref['discovery_sha256'],'discovery pin')
    match=re.search(r'window\.__TSFT_EDITION__\s*=\s*(\{[^\n]+\});',host.decode())
    require(match,'metadata missing');e=json.loads(match.group(1));zero(e)
    for k in ('edition','candidate_status','human_review','empirical_credit'):
        require(e[k]==policy[k],'embedded policy '+k)
    require(e['aix_contract']==m['aix_contract'] and e['source_edition_sha256']==m['source_edition_sha256'],'embedded contract')
    require(e['companion']['sha256']==sha(archive) and e['companion']['bytes']==len(archive),'mixed pair')
    verify_members(members(archive),ref,policy)
def behavior(ms,policy):
    with tempfile.TemporaryDirectory() as t:
        p=Path(t)/'contract.mjs';p.write_bytes(ms['src/aix/contract.mjs'])
        code="""import assert from 'node:assert/strict';
import {resolveScope,prepareHandoff,authorizeEffect} from './contract.mjs';
assert.equal(resolveScope().mode,process.argv[1]);
const handoff=prepareHandoff('opaque X',{exclude:['body-motion']});
assert.throws(()=>authorizeEffect(handoff,{operation:'body-motion'}),/Excluded/);
assert.equal(resolveScope({mode:'tsft_reproduction_or_adaptation'}).renderer,'explicit_exhibition_adaptation');
"""
        r=subprocess.run(['node','--input-type=module','-e',code,policy['default_mode']],cwd=t,capture_output=True,text=True)
        require(r.returncode==0,'effective behavior: '+r.stderr.splitlines()[0] if r.stderr else 'effective behavior')
def rejected(label,f,result):
    try:f()
    except (ValueError,KeyError,TypeError) as e:result[label]=str(e)
    else:raise AssertionError('admitted '+label)
def main():
    a=argparse.ArgumentParser();a.add_argument('--candidate',type=Path,default=ROOT/'app/wild-field/the-same-floor-twice');a.add_argument('--source',type=Path);a.add_argument('--historical',type=Path);a.add_argument('--reference',type=Path,default=ROOT/'tests/tsft-aix-sr31-reference.json');a.add_argument('--policy',type=Path,default=ROOT/'tests/tsft-aix-sr31-policy.json');a.add_argument('--preflight',type=Path,default=ROOT/'scripts/prepare-tsft-publication.py');args=a.parse_args()
    ref=load(args.reference);policy=load(args.policy);p=args.candidate
    m=load(p/'manifest.json');h=(p/'index.html').read_bytes();z=(p/m['artifacts']['companion_zip']['file']).read_bytes();d=(p/'llms.txt').read_bytes()
    verify_pair(h,z,m,d,ref,policy);ms=members(z);behavior(ms,policy)
    spec=importlib.util.spec_from_file_location('preflight',args.preflight);pre=importlib.util.module_from_spec(spec);spec.loader.exec_module(pre)
    pre.validate(p);result={};pre_results={}
    def memmut(label,mut):
        q=ms.copy();mut(q);rejected(label,lambda:verify_members(q,ref,policy),result)
    name=m['aix_contract']['authority']
    memmut('missing_mandate',lambda q:q.pop(name))
    def contrary(q):q[name]=q[name].replace(b'new sovereign work',b'exhibition adaptation');require(q[name]!=ms[name],'mutation ineffective')
    memmut('contrary_mandate',contrary)
    def rehashed(q):
        contrary(q);c=json.loads(q['CAPABILITY_MANIFEST.json']);c['work']['aix_contract']['authority_sha256']=sha(q[name]);q['CAPABILITY_MANIFEST.json']=json.dumps(c).encode()
    memmut('contrary_self_rehashed',rehashed)
    memmut('machine_only_default',lambda q:q.update({'src/aix/contract.mjs':q['src/aix/contract.mjs'].replace(b"default_mode: 'new_sovereign_work'",b"default_mode: 'tsft_reproduction_or_adaptation'")}))
    memmut('stale_entry',lambda q:q.update({'START_HERE.md':b'Always adapt exhibition.'}))
    for label,edit in [('nested_credit',lambda q:q['aix_contract'].update(empirical_credit=1)),('top_credit',lambda q:q.update(empirical_credit=1)),('status',lambda q:q.update(status='HUMAN_RATIFIED')),('edition',lambda q:q.update(edition='v9.0.0'))]:
        q=copy.deepcopy(m);edit(q);rejected(label,lambda:verify_pair(h,z,q,d,ref,policy),result)
        with tempfile.TemporaryDirectory() as temp:
            t=Path(temp);(t/'manifest.json').write_text(json.dumps(q));(t/'index.html').write_bytes(h);(t/'llms.txt').write_bytes(d);(t/m['artifacts']['companion_zip']['file']).write_bytes(z)
            rejected(label,lambda:pre.validate(t),pre_results)
    rejected('mixed_artifact',lambda:verify_pair(h,z[:-1]+bytes([z[-1]^1]),m,d,ref,policy),result)
    rejected('discovery',lambda:verify_pair(h,z,m,d+b'x',ref,policy),result)
    if args.historical:
        old=args.historical.read_bytes();rejected('actual_historical_zip_mixed',lambda:verify_pair(h,old,m,d,ref,policy),result)
        with tempfile.TemporaryDirectory() as temp:
            t=Path(temp);(t/'manifest.json').write_text(json.dumps(m));(t/'index.html').write_bytes(h);(t/'llms.txt').write_bytes(d);(t/m['artifacts']['companion_zip']['file']).write_bytes(old)
            rejected('actual_historical_zip_mixed',lambda:pre.validate(t),pre_results)
    # Test structurally consistent rewrites at preflight, not merely digest mismatch.
    with tempfile.TemporaryDirectory() as temp:
        t=Path(temp);comp=m['artifacts']['companion_zip']['file'];(t/comp).write_bytes(z);(t/'index.html').write_bytes(h);(t/'manifest.json').write_text(json.dumps(m));(t/'llms.txt').write_bytes(d+b'x')
        rejected('discovery',lambda:pre.validate(t),pre_results)
        match=re.search(rb'window\.__TSFT_EDITION__\s*=\s*(\{[^\n]+\});',h)
        e=json.loads(match.group(1));e['empirical_credit']=1
        modified=h[:match.start(1)]+json.dumps(e,separators=(',',':')).encode()+h[match.end(1):]
        q=copy.deepcopy(m);q['artifacts']['hosted_html'].update(sha256=sha(modified),bytes=len(modified));(t/'index.html').write_bytes(modified);(t/'manifest.json').write_text(json.dumps(q));(t/'llms.txt').write_bytes(pre.review_discovery(q))
        rejected('embedded_credit_self_rehashed',lambda:pre.validate(t),pre_results)
        rejected('embedded_credit_self_rehashed',lambda:verify_pair(modified,z,q,pre.review_discovery(q),ref,policy),result)
    if args.source:
        pre.validate(args.source,'source')
        with tempfile.TemporaryDirectory() as temp:
            t=Path(temp)
            for f in args.source.iterdir():
                if f.is_file():(t/f.name).write_bytes(f.read_bytes())
            raw=load(t/'manifest.json')
            for label,edit in [('source_credit',lambda q:q.update(empirical_credit=1)),('source_nested_credit',lambda q:q['aix_contract'].update(empirical_credit=1)),('source_status',lambda q:q.update(status='HUMAN_RATIFIED')),('source_edition',lambda q:q.update(edition='v9.0.0')),('source_artifact',lambda q:q['artifacts']['hosted_index'].update(bytes=0))]:
                altered=copy.deepcopy(raw);edit(altered);(t/'manifest.json').write_text(json.dumps(altered))
                rejected(label,lambda:pre.validate(t,'source'),pre_results)
    bad=ms.copy();key='src/aix/contract.mjs'
    bad[key]=ms[key].replace(b':CONTRACT.default_mode;',b":'tsft_reproduction_or_adaptation';")
    require(bad[key]!=ms[key],'fallback mutation ineffective')
    # Simulated re-pin of the altered contract, matching every byte declaration.
    def repin(q):
        rr=copy.deepcopy(ref);cm=json.loads(q['CAPABILITY_MANIFEST.json']);cm['work']['aix_contract']['contract_sha256']=sha(q[key]);q['CAPABILITY_MANIFEST.json']=json.dumps(cm).encode();rr['manifest']['aix_contract']=cm['work']['aix_contract'];rr['files']={n:sha(v) for n,v in q.items()};return rr
    verify_members(bad,repin(bad),policy)
    rejected('effective_default_unchanged_policy_strings',lambda:behavior(bad,policy),result)
    benign=ms.copy();benign[key]+=b'\n// Synthetic reviewed comment only.\n';verify_members(benign,repin(benign),policy);behavior(benign,policy)
    print(json.dumps({'candidate':policy['revision'],'positive_pair':'PASS','negative_controls':result,'preflight_negative_controls':pre_results,'synthetic_reviewed_reference_update':'PASS (no ratification)','empirical_credit':0},indent=2))
if __name__=='__main__':main()
