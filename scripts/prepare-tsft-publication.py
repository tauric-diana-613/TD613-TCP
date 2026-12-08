#!/usr/bin/env python3
"""Validate/stage a TSFT candidate, never publish, execute its code, or install it."""
import argparse, hashlib, io, json, re, shutil, stat, tempfile, zipfile
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath

ROUTE="/the-same-floor-twice"
RESOURCE_PATH=ROUTE+"/"
STORAGE_PATH="wild-field/the-same-floor-twice"
V2_SOURCE="665e30b784e0dc307373fbc81019abe2080e11d18d36f66d1bcd3ef67612c325"
V2_ZIP="0f623b76cecb5091abfeffebf8051e45e90786cc250d152f9bff399cce06d12a"
MAX_ARCHIVE=64*1024*1024
MAX_TOTAL=128*1024*1024
MAX_MEMBER=32*1024*1024
MAX_ENTRIES=5000
REQUIRED={"START_HERE.md","CAPABILITY_MANIFEST.json","CALLABLE_CONTRACTS.md","AUTHORSHIP_AND_QUALIFICATION.md","THIRD_PARTY_LICENSES.md","verify/verify_capabilities.mjs","verify/verify_edition.mjs","build/bundle-offline.mjs"}
def require(condition,message):
    if not condition: raise ValueError(message)
def digest(data): return hashlib.sha256(data).hexdigest()
def safe_name(name):
    require(isinstance(name,str) and len(name)<240 and "\\" not in name and "\0" not in name,"unsafe path")
    p=PurePosixPath(name)
    parts=name.rstrip("/").split("/")
    require(not p.is_absolute() and all(parts) and all(x not in (".","..") for x in parts),"unsafe relative path")
    for x in parts:
        require(not x.endswith((".", " ")) and not re.search(r'[<>:"|?*\x00-\x1f]',x),"nonportable path")
        require(not re.match(r'^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)',x,re.I),"Windows reserved name")
        require(x.casefold() not in {".git",".env",".ssh","node_modules","private_research_continuity_and_witnesses","05_private_research_continuity_and_witnesses"} and not x.casefold().startswith(".env."),"forbidden member")
    return "/".join(parts)
class Meta(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True);self.values={};self.csp=[]
    def handle_starttag(self,tag,attrs):
        if tag!="meta": return
        a=dict(attrs)
        if a.get("name","").startswith("tsft-"):self.values.setdefault(a["name"],[]).append(a.get("content"))
        if a.get("http-equiv","").lower()=="content-security-policy":self.csp.append(a.get("content",""))
def checked_file(root, filename, meta, limit):
    require(safe_name(filename)==filename and "/" not in filename,"flat artifact filename required")
    p=root/filename
    require(p.is_file() and not p.is_symlink(),"missing or symlink artifact")
    require(p.stat().st_size<=limit and p.stat().st_size==meta.get("bytes"),"byte count mismatch")
    body=p.read_bytes(); require(digest(body)==meta.get("sha256"),"digest mismatch")
    return body
def inspect_zip(data):
    require(len(data)<=MAX_ARCHIVE,"archive budget")
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        infos=z.infolist();require(len(infos)<=MAX_ENTRIES,"entry budget")
        seen={};total=0
        for i in infos:
            name=safe_name(i.filename);fold=name.casefold()
            require(fold not in seen,"case-fold collision"); seen[fold]=i.is_dir()
            mode=(i.external_attr>>16)&0o170000
            require(mode in (0,stat.S_IFREG,stat.S_IFDIR) and (mode!=stat.S_IFDIR or i.is_dir()) and (mode!=stat.S_IFREG or not i.is_dir()),"symlink/special member")
            require(not(i.flag_bits&1),"encrypted archive member")
            require(i.file_size<=MAX_MEMBER and i.file_size<=max(1,i.compress_size)*200,"member size/ratio budget")
            total+=i.file_size;require(total<=MAX_TOTAL,"expanded budget")
        for name in seen:
            parts=name.split("/")
            for k in range(1,len(parts)):
                prefix="/".join(parts[:k]);require(prefix not in seen or seen[prefix],"file/directory collision")
        names={i.filename for i in infos if not i.is_dir()}
        require(REQUIRED<=names,"missing orientation/callable/verification/licensing files")
        require(not any(n.lower().endswith((".zip",".tar",".tar.gz",".7z")) for n in names),"recursive archive")
        require(z.testzip() is None,"corrupt archive member")
        cm=json.loads(z.read("CAPABILITY_MANIFEST.json"))
        require(cm.get("work",{}).get("title")=="The Same Floor Twice","companion work identity")
        return {"entries":len(infos),"expanded_bytes":total,"capability_manifest":cm}
def validate(root):
    root=Path(root).resolve(strict=True)
    p=root/"manifest.json";require(p.is_file() and not p.is_symlink() and p.stat().st_size<=256000,"manifest unavailable")
    manifest=json.loads(p.read_text(encoding="utf-8")); require(manifest.get("title")=="The Same Floor Twice" and manifest.get("canonical_path")==ROUTE,"work/route mismatch")
    edition=manifest.get("edition"); source=manifest.get("source_edition_sha256")
    require(isinstance(edition,str) and re.fullmatch(r"v[0-9]+\.[0-9]+\.[0-9]+(?:-[A-Za-z0-9.-]+)?",edition),"edition identity")
    require(isinstance(source,str) and re.fullmatch(r"[a-f0-9]{64}",source),"source identity")
    arts=manifest["artifacts"];host=arts["hosted_html"]; companion=arts["companion_zip"]
    require(host.get("file")=="index.html" and host.get("url")==ROUTE,"hosted route")
    name=companion.get("file");require(isinstance(name,str) and re.fullmatch(r"The_Same_Floor_Twice_AIx_Companion_[A-Za-z0-9_.-]+\.zip",name),"companion filename")
    require(companion.get("url")==RESOURCE_PATH+name,"download route")
    host_bytes=checked_file(root,"index.html",host,MAX_MEMBER)
    zip_bytes=checked_file(root,name,companion,MAX_ARCHIVE)
    parser=Meta();parser.feed(host_bytes.decode("utf-8"))
    for key,value in (("tsft-edition",edition),("tsft-source-sha256",source),("tsft-distribution-mode","hosted")):
        require(parser.values.get(key)==[value],"HTML metadata mismatch: "+key)
    require(parser.csp and "object-src 'none'" in parser.csp[0] and "base-uri 'none'" in parser.csp[0],"baseline CSP missing")
    zipped=inspect_zip(zip_bytes)
    require(companion.get("entries")==zipped["entries"],"archive entry count mismatch")
    require(zipped["capability_manifest"]["work"].get("edition")==edition,"companion edition mismatch")
    return {"schema":"td613.wild-field.tsft.publication-preflight/v1","status":"STRUCTURALLY_VALIDATED_CANDIDATE","edition":edition,"source_edition_sha256":source,"hosted_sha256":digest(host_bytes),"hosted_bytes":len(host_bytes),"companion_file":name,"companion_sha256":digest(zip_bytes),"companion_bytes":len(zip_bytes),"entries":zipped["entries"],"expanded_bytes":zipped["expanded_bytes"],"antecedent_v2":source==V2_SOURCE or digest(zip_bytes)==V2_ZIP,"rights":"UNADJUDICATED","browser":"UNWITNESSED","publication_authority":False},host_bytes,zip_bytes
def stage(root,out):
    report,host,zipped=validate(root)
    out=Path(out)
    require(not out.exists(),"output must be absent; never overwrite")
    parent=out.parent.resolve(strict=True)
    require(not any((p/".git").exists() for p in (parent,*parent.parents)),"use an external candidate directory")
    temp=Path(tempfile.mkdtemp(prefix=".tsft-stage-",dir=parent))
    try:
        name=report["companion_file"]
        (temp/"index.html").write_bytes(host)
        (temp/name).write_bytes(zipped)
        (temp/(name+".sha256")).write_text(report["companion_sha256"]+"  "+name+"\n",encoding="utf-8",newline="\n")
        public={"schema":"wildfield.same-floor.public-manifest/candidate-v1","status":"CANDIDATE_UNPUBLISHED","title":"The Same Floor Twice","edition":report["edition"],"source_edition_sha256":report["source_edition_sha256"],"canonical_path":ROUTE,"artifacts":{"hosted_html":{"file":"index.html","url":ROUTE,"bytes":report["hosted_bytes"],"sha256":report["hosted_sha256"]},"companion_zip":{"file":name,"url":RESOURCE_PATH+name,"bytes":report["companion_bytes"],"sha256":report["companion_sha256"],"entries":report["entries"],"media_type":"application/zip"}}}
        (temp/"manifest.json").write_text(json.dumps(public,indent=2)+"\n",encoding="utf-8",newline="\n")
        text = (
            "# The Same Floor Twice\n\n"
            "> Unpublished inspection candidate; no final acceptance inferred.\n\n"
            "## Work\n\n"
            f"- [Exhibition]({ROUTE}): edition {report['edition']}.\n"
            f"- [AIx companion]({RESOURCE_PATH}{name}): {report['companion_bytes']} bytes; "
            f"SHA-256 {report['companion_sha256']}. Extract and read START_HERE.md; "
            "consult the edition-specific runtime requirements and callable contracts. "
            "Acquisition online; operation offline under its declared profile.\n"
            f"- [Manifest]({RESOURCE_PATH}manifest.json): candidate identity.\n"
        )
        (temp/"llms.txt").write_text(text,encoding="utf-8",newline="\n")
        temp.rename(out)
    except BaseException:
        shutil.rmtree(temp,ignore_errors=True);raise
    return report
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("candidate",type=Path);p.add_argument("--out",type=Path);a=p.parse_args()
    report=stage(a.candidate,a.out) if a.out else validate(a.candidate)[0]
    print(json.dumps(report,indent=2))
if __name__=="__main__":main()
