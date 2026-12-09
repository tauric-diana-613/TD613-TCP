#!/usr/bin/env python3
"""Exact-input V6.1 render-budget repair; no cadence, CSS, or gate changes."""
import hashlib,json,re,shutil,subprocess,tempfile,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PUB=ROOT/'app/wild-field/the-same-floor-twice'
ZIP='The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip'
OLD=('7bc600feabc5215bec2bbb845b8d972d04975b916058b37465c92a2ac67fca50','1003b3954c72e6f94016f1e117a4f818920e3e85b11ba028eb9ea5c41620c38c','9c49967ace9f86131826e5355183f2b2e4a69599b0254d43a89ab8976bb1dd4f','dbb86c056304c927c36e6b0897ced0170caec85b16c00844d1d88597b9a4f7d3')
def swap(s,a,b):
    assert s.count(a)==1,(a[:150],s.count(a))
    return s.replace(a,b)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def stage(w):return json.loads(subprocess.check_output(['node','build/stage-publication.mjs'],cwd=w,text=True))
with tempfile.TemporaryDirectory(prefix='tsft1837-') as tmp:
    w=Path(tmp)
    assert sha(PUB/ZIP)==OLD[2] and sha(PUB/'index.html')==OLD[1]
    with zipfile.ZipFile(PUB/ZIP) as z:z.extractall(w)
    before=stage(w)
    assert (before['hosted_html_sha256'],before['companion_zip_sha256'],before['offline_html_sha256'])==OLD[1:]
    p=w/'src/app/tau-typography.mjs';s=p.read_text()
    # Exact style epochs and detached metric context with native fallback.
    s=swap(s,"const metricCtx=metricCanvas.getContext('2d');","const metricCtx=metricCanvas.getContext('2d');const fastMetricCtx=document.createElement('canvas').getContext('2d');let fastMetrics=null,metricStyleKey='';")
    s=swap(s,"style={family:c.fontFamily,size:parseFloat(c.fontSize)","const spacing=getComputedStyle(metricCanvas).letterSpacing;style={spacing,family:c.fontFamily,size:parseFloat(c.fontSize)")
    s=swap(s,"const key=[w,h,dpr,style.family,style.size,style.line,style.color,style.teal,style.gold].join('|');","const nextMetricStyle=[dpr,style.family,style.size,style.line,style.spacing].join('|');if(nextMetricStyle!==metricStyleKey){metricStyleKey=nextMetricStyle;resetCaches();fastMetrics=null;if(fastMetricCtx&&'letterSpacing' in fastMetricCtx)fastMetricCtx.letterSpacing=style.spacing==='normal'?'0px':style.spacing;}const key=[w,h,nextMetricStyle,style.color,style.teal,style.gold].join('|');")
    s=swap(s,"c.height=Math.ceil((h+pad*2)*dpr);}resetCaches();dirty=true;","c.height=Math.ceil((h+pad*2)*dpr);}dirty=true;")
    s=swap(s,"document.fonts.ready.then(()=>{refresh();resetCaches();dirty=true;});","document.fonts.ready.then(()=>{refresh();resetCaches();fastMetrics=null;dirty=true;});")
    s=swap(s,"metricCtx.font=`${g.weight} ${style.size}px ${style.family}`;const x=metricCtx.measureText(g.ch);","const font=`${g.weight} ${style.size}px ${style.family}`;let x;if(fastMetrics===null){metricCtx.font=font;x=metricCtx.measureText(g.ch);if(fastMetricCtx&&'letterSpacing' in fastMetricCtx){fastMetricCtx.font=font;const y=fastMetricCtx.measureText(g.ch);fastMetrics=x.width===y.width&&x.fontBoundingBoxAscent===y.fontBoundingBoxAscent&&x.fontBoundingBoxDescent===y.fontBoundingBoxDescent;}else fastMetrics=false;}else{const mc=fastMetrics?fastMetricCtx:metricCtx;mc.font=font;x=mc.measureText(g.ch);}")
    s=swap(s,"c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);const p=c.getContext('2d');","const cw=Math.ceil(w*d),ch=Math.ceil(h*d);if(c.width!==cw)c.width=cw;if(c.height!==ch)c.height=ch;const p=c.getContext('2d');")
    s=swap(s,"ctx.textAlign='left';let x=0,y=0,idx=0;","ctx.textAlign='left';for(const g of values.items)metrics(g);let x=0,y=0,idx=0;")
    p.write_text(s)
    after=stage(w);out=w/'public-publication-candidate/wild-field/the-same-floor-twice'
    m=json.loads((PUB/'manifest.json').read_text());newsrc=json.loads((out/'manifest.json').read_text())['source_edition_sha256']
    new=(newsrc,after['hosted_html_sha256'],after['companion_zip_sha256'],after['offline_html_sha256'])
    assert all(x!=y for x,y in zip(OLD,new))
    assert sha(out/'index.html')==new[1] and sha(out/ZIP)==new[2]
    # Approved stylesheet and optical title algorithm must remain byte-identical.
    oldhtml=(PUB/'index.html').read_text();newhtml=(out/'index.html').read_text()
    extract=lambda h,a,b:h[h.index(a):h.index(b,h.index(a))]
    assert extract(oldhtml,'<style>','</style>')==extract(newhtml,'<style>','</style>')
    assert extract(oldhtml,'function createTauTypography(','const REGISTER_JEWEL_META')==extract(newhtml,'function createTauTypography(','const REGISTER_JEWEL_META')
    oldsize=m['artifacts']['companion_zip']['bytes']
    m['source_edition_sha256']=new[0];m['artifacts']['hosted_html'].update(sha256=new[1],bytes=(out/'index.html').stat().st_size)
    m['artifacts']['companion_zip'].update(sha256=new[2],bytes=(out/ZIP).stat().st_size)
    with zipfile.ZipFile(out/ZIP) as z:assert len(z.infolist())==m['artifacts']['companion_zip']['entries']==147
    (PUB/'manifest.json').write_text(json.dumps(m,indent=2)+'\n')
    for n in ['index.html',ZIP,ZIP+'.sha256']:shutil.copyfile(out/n,PUB/n)
    for target in [ROOT/'tests/tsft-publication.test.py',PUB/'llms.txt']:
        t=target.read_text()
        for a,b in zip(OLD,new):t=t.replace(a,b)
        if target.name=='llms.txt':t=t.replace(str(oldsize)+' bytes',str(m['artifacts']['companion_zip']['bytes'])+' bytes')
        target.write_text(t)
    doc=ROOT/'docs/research/wild-field/tsft-publication/START_HERE.md'
    doc.write_text('# V6.1 render-budget successor — PR #1837\n\nExact style-epoch glyph caches, inherited spacing resolved explicitly on a detached measuring context with native fallback, batched metrics before painting, unchanged optical title equations and immutable sprite semantics. Approved CSS and title optical algorithm unchanged; no change to performance gates. Source '+new[0]+'; hosted '+new[1]+'; companion '+new[2]+'. Browser equivalence and performance qualification are separate. No release authority.\n\n---\n\n'+doc.read_text())
    print(json.dumps(dict(zip(['source','host','zip','offline'],new)),indent=2))
