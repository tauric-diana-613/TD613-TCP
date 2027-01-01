#!/usr/bin/env python3
"""Independent candidate pin and disposable extracted-byte mutation checks.
The reference is a proposed review target, not ratification or origin proof.
"""
import copy, hashlib, io, json, re, sys, tempfile, zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
REF=json.loads((ROOT/'tests/tsft-aix-sr1-reference.json').read_text())
PUB=ROOT/'app/wild-field/the-same-floor-twice'
sha=lambda b:hashlib.sha256(b).hexdigest()
def require(c,m):
    if not c: raise ValueError(m)
def verify_members(members,reference):
    for name,digest in reference['files'].items():
        require(name in members and sha(members[name])==digest,'pinned member '+name)
    cm=json.loads(members['CAPABILITY_MANIFEST.json'])['work']
    c=reference['contract']
    require(cm['aix_contract']==c and cm['commission_modes']['default']==c['default_mode'],'machine scope mismatch')
    require(c['default_mode']=='new_sovereign_work' and c['human_review']=='RESERVED' and c['empirical_credit']==0,'unsupported authority')
    require(c['authority_sha256']==sha(members[c['authority']]),'authority digest mismatch')
    require(c['contract_sha256']==sha(members['src/aix/contract.mjs']),'contract digest mismatch')
    require(c['acquisition'] in members['START_HERE.md'].decode(),'entry mismatch')
def readzip(data):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        require(len(z.namelist())==len(set(z.namelist())),'duplicate members')
        return {n:z.read(n) for n in z.namelist()}
def verify_pair(host,archive,manifest,discovery,reference):
    require(manifest['aix_contract']==reference['contract'],'public authority')
    require(manifest['source_edition_sha256']==reference['source_edition_sha256'],'source identity')
    require(manifest['artifacts']==reference['artifacts'],'artifact pin')
    for content,key in [(host,'hosted_html'),(archive,'companion_zip')]:
        p=manifest['artifacts'][key]
        require(sha(content)==p['sha256'] and len(content)==p['bytes'],'artifact bytes '+key)
    require(sha(discovery)==reference['discovery_sha256'],'discovery pin')
    match=re.search(r'window\.__TSFT_EDITION__\s*=\s*(\{[^\n]+\});',host.decode())
    require(match,'missing hosted metadata')
    e=json.loads(match.group(1))
    require(e['aix_contract']==reference['contract'] and e['source_edition_sha256']==reference['source_edition_sha256'],'embedded authority')
    require(e['companion']['sha256']==sha(archive) and e['companion']['bytes']==len(archive),'mixed pair')
    verify_members(readzip(archive),reference)
def expect_fail(label,check,results):
    try: check()
    except (ValueError,KeyError) as error: results[label]=str(error)
    else: raise AssertionError('Mutation admitted: '+label)
def main():
    manifest=json.loads((PUB/'manifest.json').read_text())
    host=(PUB/'index.html').read_bytes(); archive=(PUB/manifest['artifacts']['companion_zip']['file']).read_bytes(); discovery=(PUB/'llms.txt').read_bytes()
    verify_pair(host,archive,manifest,discovery,REF)
    members=readzip(archive);results={}
    name=REF['contract']['authority']
    # Operate on actual extracted member bytes, not generated labels.
    missing=members.copy();del missing[name]
    expect_fail('missing_mandate',lambda:verify_members(missing,REF),results)
    contrary=members.copy();contrary[name]=members[name].replace(b'new sovereign work',b'exhibition adaptation')
    require(contrary[name]!=members[name],'mutation did not alter bytes')
    expect_fail('contrary_mandate',lambda:verify_members(contrary,REF),results)
    cm=json.loads(contrary['CAPABILITY_MANIFEST.json']);cm['work']['aix_contract']['authority_sha256']=sha(contrary[name])
    contrary['CAPABILITY_MANIFEST.json']=json.dumps(cm).encode()
    expect_fail('contrary_self_rehashed',lambda:verify_members(contrary,REF),results)
    defaults=members.copy();defaults['src/aix/contract.mjs']=defaults['src/aix/contract.mjs'].replace(b"default_mode: 'new_sovereign_work'",b"default_mode: 'tsft_reproduction_or_adaptation'")
    expect_fail('machine_only_default',lambda:verify_members(defaults,REF),results)
    stale=members.copy();stale['START_HERE.md']=b'Always adapt the exhibition.'
    expect_fail('stale_entry',lambda:verify_members(stale,REF),results)
    unsupported=copy.deepcopy(manifest);unsupported['aix_contract']['empirical_credit']=1
    expect_fail('unsupported_credit',lambda:verify_pair(host,archive,unsupported,discovery,REF),results)
    mixed=bytearray(archive);mixed[-1]^=1
    expect_fail('mixed_artifact',lambda:verify_pair(host,bytes(mixed),manifest,discovery,REF),results)
    if len(sys.argv)>1:
        historical=Path(sys.argv[1]).read_bytes()
        expect_fail('actual_historical_zip_mixed',lambda:verify_pair(host,historical,manifest,discovery,REF),results)
    # Legitimate revision mechanism: separately reviewed reference must change; this is an expressly synthetic test.
    revised=members.copy();revised['START_HERE.md']+=b'\nReview note (synthetic).\n'
    new_ref=copy.deepcopy(REF);new_ref['files']['START_HERE.md']=sha(revised['START_HERE.md'])
    verify_members(revised,new_ref)
    print(json.dumps({'candidate':REF['candidate'],'positive_pair':'PASS','negative_controls':results,'synthetic_reviewed_reference_update':'PASS (no ratification)','empirical_credit':0},indent=2))
if __name__=='__main__':main()
