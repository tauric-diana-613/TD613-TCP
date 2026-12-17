"""Relocation adapter 2.1. Supply verified intake, authentic detached checkout and a fresh output directory."""
import subprocess as sp, json, hashlib, sys, shutil, zipfile, platform, tempfile
from pathlib import Path
if not __debug__: raise RuntimeError('Assertions required')
intake, repo, out = (Path(x).resolve() for x in sys.argv[1:])
out.mkdir(parents=True, exist_ok=False)
temp = tempfile.TemporaryDirectory()
lab = Path(temp.name)
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def run(cwd,*args):
    return sp.check_output(args,cwd=cwd,encoding='utf8').strip()
def save(name,x): (out/name).write_text(json.dumps(x,indent=2)+'\n')
def unzip(z,d):
    with zipfile.ZipFile(z) as f: f.extractall(d)
def verify(d):
    checks=(d/'SHA256SUMS').read_text().splitlines()
    for line in checks:
        h,p=line.split(None,1)
        assert digest(d/p)==h,p
    return len(checks)
def first(p): return next(lab.glob(p))
def git(*args): return run(repo,'git',*args)
def clean():
    assert git('rev-parse','HEAD')=='9d88e3c4d98d3f3df3d718bf9c3325c5ebc4e0b0'
    assert git('rev-parse','HEAD^{tree}')=='6ae2778059b1db8402fa46a7a74407aea2596df7'
    assert not git('status','--porcelain') and git('rev-parse','--abbrev-ref','HEAD')=='HEAD'
clean()
print(run(intake,sys.executable,'verify_handoff.py'))
original=next(intake.glob('03*/*.zip'))
assert digest(original)=='7ef4d8bed31bce23e6e2478cf3914f000f89fe154b8266ef58bc7a3e2ca104fc'
unzip(original,lab)
unzip(next(intake.glob('05*/TD613_Recon*.zip')),lab/'recovery')
recovery=json.loads(first('recovery/*json').read_text())['files']
for rec in recovery: assert digest(lab/'recovery'/rec['zip_path'])==rec['sha256']
ledger={'archive':digest(original),'outer':verify(lab),'recovery':len(recovery),'verified':{}}
for pat,d in [('Kit','v11'),('Activation','v1'),('Order','soq'),('Delta','delta')]:
    z=first('*'+pat+'*zip')
    unzip(z,lab/d)
    ledger['verified'][z.name]={'sha256':digest(z),'checks':verify(lab/d)}
save('restitution.json',ledger)
ae=first('soq/01*')
assert ae.read_bytes()==next(intake.glob('90*/original_effective*')).read_bytes()
m=json.loads(ae.read_text())
R,H,P,S,K,T=list(m.values())[3:]
for row in R['frozen_file_checksums']:
    f=repo/row['path']
    assert digest(f)==row['sha256'] and f.stat().st_size==row['bytes']
for path,row in R['three_file_least_privilege_custody_closure'].items():
    assert digest(repo/path)==row['sha256']==digest(lab/'v11/frozen-custody-runtime'/path)
for name in ('package','package-lock'):
    assert T[name.replace('-','_')+'_json_sha256']==digest(repo/(name+'.json'))
v1=json.loads(first('v1/FROZEN*').read_text())
for field in ('frozen_solver_configurations','frozen_preregistered_thresholds'):
    assert T[field]==v1[field]
for v,d in zip(H.values(),['v1','v11']):
    archive=lab/v['archive_filename']
    assert digest(archive)==v['archive_sha256'] and archive.stat().st_size==v['archive_bytes']
    if 'archive_entries' in v: assert len(zipfile.ZipFile(archive).namelist())==v['archive_entries']
for row in P['v1_1_example_schemas']: assert digest(lab/'v11'/row['file'])==row['sha256']
for scope in (H,P,S,K):
    hashes={digest(f):f.relative_to(lab).as_posix() for d in ('v1','v11','soq') for f in (lab/d).rglob('*') if f.is_file()}
    hashes.update({digest(f):f.name for f in lab.glob('*.zip')})
    import re
    for h in re.findall('[a-f0-9]{64}',json.dumps(scope)): assert h in hashes,h
actual=dict(node=run(repo,'node','-v'),npm=run(repo,'npm','--version'),os_platform=sys.platform,arch=platform.machine().replace('x86_64','x64'))
receipt=dict(manifest=digest(ae),components=m,actual=actual,match=actual==T['runtime_environment'],git=[git('rev-parse','HEAD'),git('rev-parse','HEAD^{tree}')],resolved={h:hashes[h] for h in re.findall('[a-f0-9]{64}',json.dumps([H,P,S,K]))})
save('apparatus.json',receipt)
def execute(cwd,tag,*args):
    print(tag,flush=True)
    with open(out/(tag+'.log'),'wb') as log:
        sp.run(args,cwd=cwd,stdout=log,stderr=sp.STDOUT,check=True)
execute(repo,'checks-v21','node','scripts/run-reconstruction-lab-qualification-v21.mjs','--format','json')
execute(lab/'v11','portable','node',str(first('v11/tools/*.mjs')),'verify-freeze','--standalone-bundle','frozen-custody-runtime')
work=lab/'new'
scratch=work/'scratch'
shutil.copytree(lab/'delta/drivers',scratch)
pre=scratch/'epoch01-preflight'
soq=scratch/'epoch01-soq'
shutil.copy(first('v1/tools/*.mjs'),pre)
shutil.copy(first('v11/tools/*.mjs'),soq)
# Restore the original static stage inputs (including the hand-authored dependency graph).
for folder,dest in [('v1',scratch/'epoch01-activation-packet-stage'),('v11',soq/'participant-kit-v1.1-stage'),('soq',soq/'soq-capsule-stage')]:
    for src in (lab/folder).rglob('*'):
        if src.suffix=='.md' or src.name.startswith(('02_OBSERVER','13_ACTIVATION')):
            target=dest/src.relative_to(lab/folder)
            target.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy(src,target)
mapping={'/home/antigravity/tauric-diana-613/TD613-TCP':str(repo),'/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/9788d409-f5e5-43bb-b0e8-63d11715e0df':str(work)}
drivers={}
for driver in ['run_disposable_preflight','verify_frontier_readiness','build_activation_packet','run_observer_and_admission_probes','test_harness_v1_1','run_expectation_sensitivity_assay','build_soq_and_participant_kit']:
    f=next(scratch.glob('epoch01-*/'+driver+'.mjs'))
    src=f.read_text()
    before=digest(f)
    for old,new in mapping.items(): src=src.replace(old,new)
    f.write_text(src)
    execute(work,driver,'node',str(f))
    drivers[driver]=dict(source=before,relocated=digest(f),exit=0)
    if driver=='build_activation_packet':
        # The SOQ builder explicitly requires the archived v1 ZIP and staging bytes.
        v=first('*Activation*zip')
        drivers[driver]['new_zip']=digest(work/v.name)
        shutil.copy(v,work)
        stage=scratch/'epoch01-activation-packet-stage'
        stage.rename(work/'rebuilt')
        shutil.copytree(lab/'v1',stage)
    save('drivers.json',drivers)
for d in (pre,soq):
    for file in d.glob('*receipt.json'): shutil.copy(file,out)
new=json.loads(next((soq/'soq-capsule-stage').glob('01*')).read_text())
receipt['builder_delta']={k:[m[k],new[k]] for k in m if m[k]!=new[k]}
with zipfile.ZipFile(first('*Kit*.zip')) as a, zipfile.ZipFile(next(work.glob('*Kit*.zip'))) as b:
    receipt['kit_member_delta']=[n for n in sorted(set(a.namelist()+b.namelist())) if n not in a.namelist() or n not in b.namelist() or a.read(n)!=b.read(n)]
assert json.loads((out/'harness_v1_1_verification_receipt.json').read_text())['section_XIII_roster_lock_and_invalidation_verified']['invalidated_terminal_state_verified']
save('apparatus.json',receipt)
clean()
execute(work,'forward','node',str(Path(__file__).resolve().with_name('recon-forward.mjs')),str(soq/'v11-test-work'),str(lab/'v11'))
print('Verified archived components. New builder differences:',list(receipt['builder_delta']))
