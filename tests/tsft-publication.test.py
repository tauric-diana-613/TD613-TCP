import sys
# This suite precedes a clean-tree browser witness. Never write source-tree
# bytecode, including when invoked directly without the CI runner's -B flag.
sys.dont_write_bytecode = True
import base64, hashlib, importlib.util, io, json, re, subprocess, tempfile, unittest, zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.request import urlopen
from pathlib import Path
SOURCE = Path(__file__).resolve().parents[1]/"scripts"/"prepare-tsft-publication.py"
CACHE = Path(importlib.util.cache_from_source(str(SOURCE)))
def cache_state():
    return (CACHE.stat().st_mtime_ns, CACHE.stat().st_size) if CACHE.exists() else None
CACHE_BEFORE = cache_state()
SPEC=importlib.util.spec_from_file_location("tsft",SOURCE)
M=importlib.util.module_from_spec(SPEC); SPEC.loader.exec_module(M)
CACHE_AFTER = cache_state()
REFERENCE = json.loads((SOURCE.parents[1]/"tests/tsft-aix-sr31-reference.json").read_text(encoding="utf-8"))["manifest"]
def zip_bytes(extra=None):
    b=io.BytesIO()
    with zipfile.ZipFile(b,"w") as z:
        for n in M.REQUIRED:
            z.writestr(n,json.dumps({"work":{"title":"The Same Floor Twice","edition":"v3.0.0"}}) if n=="CAPABILITY_MANIFEST.json" else "fixture")
        if extra:
            for n in extra:z.writestr(n,"x")
    return b.getvalue()
def fixture(root,extra=None):
    source="a"*64;host=('<meta name="tsft-edition" content="v3.0.0"><meta name="tsft-source-sha256" content="'+source+'"><meta name="tsft-distribution-mode" content="hosted"><meta http-equiv="Content-Security-Policy" content="object-src \'none\'; base-uri \'none\'">').encode()
    z=zip_bytes(extra);name="The_Same_Floor_Twice_AIx_Companion_v3.zip"
    def entry(n,b,u):return {"file":n,"sha256":hashlib.sha256(b).hexdigest(),"bytes":len(b),"url":u}
    (root/"index.html").write_bytes(host);(root/name).write_bytes(z)
    m={"title":"The Same Floor Twice","canonical_path":M.ROUTE,"edition":"v3.0.0","source_edition_sha256":source,"artifacts":{"hosted_html":entry("index.html",host,M.ROUTE),"companion_zip":dict(entry(name,z,M.RESOURCE_PATH+name),entries=len(M.REQUIRED)+len(extra or []))}}
    (root/"manifest.json").write_text(json.dumps(m))
class Publication(unittest.TestCase):
    def test_validator_import_preserves_bytecode_cache_state(self):
        self.assertEqual(CACHE_AFTER,CACHE_BEFORE, "validator import must not create or rewrite repository bytecode")
    def test_validated_candidate_not_accepted(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);fixture(root);r,_,_=M.validate(root)
            self.assertEqual(r["status"],"STRUCTURALLY_VALIDATED_CANDIDATE");self.assertFalse(r["publication_authority"])
            out=root/"staged";M.stage(root,out)
            self.assertTrue((out/"manifest.json").is_file())
            discovery=(out/"llms.txt").read_text(encoding="utf-8")
            self.assertIn("Unpublished",discovery)
            self.assertIn(f"[Exhibition]({M.ROUTE}): edition v3.0.0.",discovery)
            self.assertIn(f"[AIx companion]({M.RESOURCE_PATH}{r['companion_file']})",discovery)
            self.assertIn(f"[Manifest]({M.RESOURCE_PATH}manifest.json)",discovery)
            self.assertIn(r["companion_sha256"],discovery)
            self.assertEqual((out/(r["companion_file"]+".sha256")).read_text(encoding="utf-8"),r["companion_sha256"]+"  "+r["companion_file"]+"\n")
            with self.assertRaises(ValueError):M.stage(root,out)
    def test_archive_negative_controls(self):
        for names in [["../escape"],["C:/x"],["src\\x"],["CON"],["start_here.md"],["START_HERE.md/x"],[".env"],["inside.zip"]]:
            with self.subTest(names=names),self.assertRaises(ValueError):M.inspect_zip(zip_bytes(names))
    def test_tamper_fails(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);fixture(root);(root/"index.html").write_bytes(b"tampered")
            with self.assertRaises(ValueError):M.validate(root)
    def test_wrong_edition_metadata_fails(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);fixture(root);p=root/"manifest.json";m=json.loads(p.read_text());m["edition"]="v4.0.0";p.write_text(json.dumps(m))
            with self.assertRaises(ValueError):M.validate(root)
    def test_v6_patch_candidate_preserves_site_compatibility_and_validates(self):
        root=Path(__file__).resolve().parents[1]
        pub=root/"app"/M.STORAGE_PATH
        report,_,_=M.validate(pub)
        self.assertEqual(report["status"],"STRUCTURALLY_VALIDATED_CANDIDATE")
        self.assertEqual(report["edition"],"v6.2.0")
        self.assertFalse(report["publication_authority"])
        text=(pub/"index.html").read_text(encoding="utf-8")
        self.assertEqual(text.count("<title>the same floor twice</title>"),1)
        self.assertEqual(text.count('<link rel="canonical" href="https://td613.com/the-same-floor-twice">'),1)
        icon=re.search(r'<link rel="icon" type="image/svg\+xml" href="data:image/svg\+xml;base64,([^"]+)">',text)
        self.assertIsNotNone(icon)
        self.assertEqual(base64.b64decode(icon.group(1)),(root/"app/favicon.svg").read_bytes())
        edition_json=json.loads(re.search(r'window\.__TSFT_EDITION__ = (\{[^\n]+\});</script>',text).group(1))
        self.assertEqual(edition_json["companion"]["href"],M.RESOURCE_PATH+report["companion_file"])
        self.assertEqual(edition_json["companion"]["sha256"],report["companion_sha256"])
        parser=M.Meta();parser.feed(text)
        self.assertEqual(len(parser.csp),1)
        for directive in ("default-src 'none'","script-src 'self'","object-src 'none'","base-uri 'none'","form-action 'none'"):
            self.assertIn(directive,parser.csp[0])
        shim='<script id="td613-sitewide-reset-preflight" src="/site-epoch-preflight.js?v=20260927-v1"></script>'
        self.assertEqual(text.count(shim),1)
        self.assertLess(text.index("Content-Security-Policy"),text.index(shim))
        manifest=json.loads((pub/"manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest["edition"],"v6.2.0")
        self.assertEqual(manifest["status"],"CANDIDATE_UNPUBLISHED")
        self.assertEqual(report["source_edition_sha256"],REFERENCE["source_edition_sha256"])
        self.assertEqual(report["hosted_sha256"],REFERENCE["artifacts"]["hosted_html"]["sha256"])
        self.assertEqual(report["companion_sha256"],REFERENCE["artifacts"]["companion_zip"]["sha256"])
        self.assertEqual(report["companion_file"],"The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip")
        self.assertEqual(report["entries"],REFERENCE["artifacts"]["companion_zip"]["entries"])
        self.assertEqual((pub/(report["companion_file"]+".sha256")).read_text(encoding="utf-8"),report["companion_sha256"]+"  "+report["companion_file"]+"\n")
        discovery=(pub/"llms.txt").read_text(encoding="utf-8")
        for value in (report["edition"],report["source_edition_sha256"],report["hosted_sha256"],report["companion_sha256"],M.RESOURCE_PATH+report["companion_file"]):
            self.assertIn(value,discovery)
        site_discovery=(root/"app"/"llms.txt").read_text(encoding="utf-8")
        self.assertIn(report["edition"],site_discovery)
        self.assertIn(report["companion_file"],site_discovery)
        self.assertIn(M.RESOURCE_PATH+"llms.txt",site_discovery)
    def test_exact_companion_reproduction_and_mechanics(self):
        root=Path(__file__).resolve().parents[1]
        pub=root/"app"/M.STORAGE_PATH
        report,host,companion=M.validate(pub)
        # Structural validator remains non-executing. This separate, explicit test
        # runs only the reviewed, digest-bound patch edition in a disposable tree.
        self.assertEqual(report["companion_sha256"],REFERENCE["artifacts"]["companion_zip"]["sha256"])
        self.assertEqual(report["hosted_sha256"],REFERENCE["artifacts"]["hosted_html"]["sha256"])
        with tempfile.TemporaryDirectory(prefix="tsft-exact-rebuild-") as temp:
            workspace=Path(temp)
            with zipfile.ZipFile(io.BytesIO(companion)) as z:
                z.extractall(workspace)
            # V6.1 retains Aether and replaces the separate hold control with the optical shuffle.
            annex=(workspace/"src/rooms/room-annex-rest.mjs").read_text(encoding="utf-8")
            foundry=(workspace/"src/rooms/room-tawanna-amari.mjs").read_text(encoding="utf-8")
            self.assertIn("Return to Dancefloor",annex)
            self.assertNotIn("Return to Floor I",annex)
            self.assertIn("reducedMotion: false, // the host clock, not the renderer, owns the freeze",annex)
            for control in ("swarm","opaline","mesh","cuirass"):
                self.assertIn(f'data-geom="{control}"',foundry)
            for action in ("undo","clearNodes","resetPose","resetRoom","harmonicRing","mirror","bookmarkCompare","acquireFloor","toggleDrawer","acquireCupola","archive","toggleManikin","toggleCouple"):
                self.assertIn(f'data-act="{action}"',foundry)
            self.assertIn("foundry-material-bank",foundry)
            self.assertIn("foundry-action-bank",foundry)
            self.assertIn("foundry-edit-bank",foundry)
            # TSFT-55/56: compact shared camera controls and direct recovery.
            panel=foundry.split('class="foundry-field-dock"',1)[1].split('class="foundry-control-bank foundry-material-bank"',1)[0]
            self.assertEqual(re.findall(r'<section[^>]+aria-label="([^"]+)"',panel),["Light field","Coupling","Reset"])
            self.assertEqual(re.findall(r'data-act="(resetRoom|resetPose)"',panel),["resetRoom","resetPose"])
            for action in ("resetRoom","resetPose"):
                self.assertEqual(foundry.count(f'<button type="button" class="pill" data-act="{action}"'),1)
            drawer=foundry.split('class="foundry-edit-disclosure"',1)[1].split('</details>',1)[0]
            for action in ("resetRoom","resetPose"):
                self.assertNotIn(f'data-act="{action}"',drawer)
            astrarium=(workspace/"src/app/astrarium.mjs").read_text(encoding="utf-8")
            self.assertIn("roseWrap.append(shuffleBtn, svg, compactZoom)",astrarium)
            for action in ("shuffleOrientation","zoomIn","zoomOut"):
                self.assertIn(f"astrariumAct: '{action}'",astrarium)
            camera_probe="""import assert from 'node:assert/strict';
import {createArcballCamera} from './src/app/camera-3d.mjs';
const c=createArcballCamera({autoRotate:false,ambientDrift:false});
c.nudgeZoom(1.16);c.addPan(.12,-.08);
const a=c.getState();
c.shuffleOrientation({durationSec:0,random:()=>.37});
const b=c.getState();
assert.notDeepEqual(a.quaternion,b.quaternion);
for(const key of ['zoom','panX','panY','pivotZ']) assert.equal(a[key],b[key]);
assert.equal(b.animating,false);
c.nudgeZoom(.86);assert.ok(c.getState().zoom<b.zoom);
c.shuffleOrientation({durationSec:.65,random:()=>.73});
assert.ok(c.getState().animating);
for(let i=0;i<60;i++) c.step(1/60);
assert.equal(c.getState().animating,false);
"""
            subprocess.run(["node","--input-type=module","-e",camera_probe],cwd=workspace,check=True,capture_output=True,text=True,timeout=30)
            vellum_probe="import assert from 'node:assert/strict';\nimport {createExhibitionState} from './src/app/state.mjs';\nconst c=createExhibitionState({reducedMotion:false});\nc.state.clock.stop();\nconst id=[c.state.floor.digest,c.state.cupola.digest];\nc.setRegister('OBSIDIAN_CAUSTIC');\nc.setRegister('VELLUM_FOLIO');\nassert.equal(c.state.layers.tilt3d,true);\nassert.equal(c.state.layers.cupola6d,true);\nassert.equal(c.state.layers.autoOrbit,false);\nassert.equal(c.state.layers.fairyLights,true);\nassert.deepEqual([c.state.floor.digest,c.state.cupola.digest],id);\nc.toggleLayer('tilt3d',false);\nc.toggleLayer('fairyLights',false);\nc.setRegister('OBSIDIAN_CAUSTIC');\nc.setRegister('VELLUM_FOLIO');\nassert.equal(c.state.layers.tilt3d,false);\nassert.equal(c.state.layers.fairyLights,false);\nc.toggleLayer('tilt3d',true);\nassert.deepEqual([c.state.floor.digest,c.state.cupola.digest],id);\n"
            probe=subprocess.run(["node","--input-type=module","-e",vellum_probe],cwd=workspace,capture_output=True,text=True,timeout=60)
            self.assertEqual(probe.returncode,0,probe.stdout+"\n"+probe.stderr)
            self.assertTrue((workspace/"verify/witness_tsft50_browser.py").is_file())
            self.assertTrue((workspace/"verify/witness_tsft51_browser.py").is_file())
            self.assertNotIn('data-act="silverHold"',foundry)
            self.assertIn('data-act="shuffleBackground"',foundry)
            self.assertIn('data-act="deckRest"',annex)
            self.assertNotIn('data-el="gravitySelect"',foundry)
            self.assertNotIn('addEventListener(\'dblclick\'',foundry)
            self.assertNotIn("holdArmed",foundry)
            chrome=(workspace/"src/app/main.mjs").read_text(encoding="utf-8")
            css=(workspace/"src/styles/exhibition.css").read_text(encoding="utf-8")
            spec=(workspace/"src/app/exhibition-spec.mjs").read_text(encoding="utf-8")
            for subtitle in ["5D Cut-and-Project · 6D Icosahedral Projection","Exact Z[τ] Acceptance-Window Predicates","Articulated Dynamics · Optical Field Coupling","Tenfold Symmetry · Phasonic Interference","Penrose Patch & Specification Comparison","Exact Rank · Float64 Conditioning","Holonomy Visualization · Ambient Phase Control"]:
                self.assertIn("subtitle: '"+subtitle+"'",spec)
            self.assertNotIn("Tawanna + Amari",spec)
            self.assertNotIn(" — ${room.subtitle}",chrome)
            self.assertNotIn("${room.numeral} ${room.title}",chrome)
            self.assertIn("title: room.title",chrome)
            self.assertIn("--gleam-phase",chrome)
            self.assertIn("--gleam-period",chrome)
            self.assertIn("@keyframes tsft-nav-gleam",css)
            self.assertNotIn("--gleam-offset",css)
            self.assertIn("AETHER",(workspace/"src/app/body-of-light/physics-body.mjs").read_text(encoding="utf-8"))
            def run_node(script):
                result=subprocess.run(["node",script],cwd=workspace,check=True,capture_output=True,text=True,encoding="utf-8",timeout=180)
                return json.loads(result.stdout)
            result=run_node("build/stage-publication.mjs")
            offline_path=workspace/"dist/The_Same_Floor_Twice_v6.2.0.html"
            offline_bytes=offline_path.read_bytes()
            self.assertEqual(hashlib.sha256(offline_bytes).hexdigest(),result["offline_html_sha256"])
            offline_rebuild=run_node("build/bundle-offline.mjs")
            self.assertEqual(offline_rebuild["source_edition_sha256"],report["source_edition_sha256"])
            self.assertEqual(offline_rebuild["sha256"],result["offline_html_sha256"])
            self.assertEqual(offline_path.read_bytes(),offline_bytes)
            offline_text=(workspace/"dist/The_Same_Floor_Twice_v6.2.0.html").read_text(encoding="utf-8")
            self.assertIn("<title>the same floor twice</title>",offline_text)
            icon=re.search(r'<link rel="icon" type="image/svg\+xml" href="data:image/svg\+xml;base64,([^"]+)">',offline_text)
            self.assertIsNotNone(icon)
            self.assertEqual(base64.b64decode(icon.group(1)),(root/"app/favicon.svg").read_bytes())
            self.assertEqual(result["hosted_html_sha256"],report["hosted_sha256"])
            self.assertEqual(result["companion_zip_sha256"],report["companion_sha256"])
            rebuilt=workspace/"public-publication-candidate"/M.STORAGE_PATH
            self.assertEqual((rebuilt/"index.html").read_bytes(),host)
            self.assertEqual((rebuilt/report["companion_file"]).read_bytes(),companion)
            register_probe=subprocess.run(["node","verify/test_register_returns.mjs"],cwd=workspace,capture_output=True,text=True,timeout=180)
            self.assertEqual(register_probe.returncode,0,register_probe.stdout+"\n"+register_probe.stderr)
            for script in ("verify/test_dome_instrument.mjs","verify/verify_operahouse.mjs","verify/verify_edition.mjs","verify/test_tsft48_dynamics.mjs","verify/test_tsft49_performance.mjs","verify/test_tsft51_aether.mjs","verify/verify_publication_candidate.mjs","verify/verify_zip_portability.mjs"):
                with self.subTest(script=script):
                    self.assertEqual(run_node(script)["overall"],"PASS")
    def test_routes_locked_and_scoped(self):
        root=Path(__file__).resolve().parents[1]
        v=json.loads((root/"vercel.json").read_text());self.assertIs(v["git"]["deploymentEnabled"],False)
        name="The_Same_Floor_Twice_AIx_Companion_v6.2.0.zip"
        internal="/app/"+M.STORAGE_PATH+"/"
        old="/"+M.STORAGE_PATH
        rules=v["rewrites"]
        expected={M.ROUTE:internal+"index.html",M.ROUTE+"/":internal+"index.html",
                  old:internal+"index.html",old+"/":internal+"index.html",
                  "/llms.txt":"/app/llms.txt","/favicon.svg":"/app/favicon.svg","/favicon.ico":"/app/favicon.ico"}
        for f in ("index.html","manifest.json","llms.txt",name,name+".sha256"):
            expected[M.RESOURCE_PATH+f]=internal+f
            expected[old+"/"+f]=internal+f
        def resolve(path):
            for rule in rules:
                m=re.fullmatch(rule["source"],path)
                if m:
                    dest=rule["destination"]
                    for i,g in enumerate(m.groups(),1):dest=dest.replace("$"+str(i),g)
                    return dest
            return None
        for path,dest in expected.items():
            self.assertEqual(resolve(path),dest,path)
        # The route contract is witnessed over actual loopback HTTP with the
        # same ordered rewrites and header declarations; never a Vercel deploy.
        class Handler(BaseHTTPRequestHandler):
            def log_message(self,*args): pass
            def do_GET(self):
                dest=resolve(self.path)
                if self.path not in expected or dest!=expected[self.path]:
                    self.send_error(404);return
                data=(root/dest.lstrip("/")).read_bytes()
                self.send_response(200)
                for rule in v["headers"]:
                    if re.fullmatch(rule["source"],self.path):
                        for header in rule["headers"]:
                            self.send_header(header["key"],header["value"])
                self.send_header("Content-Length",str(len(data)))
                self.end_headers();self.wfile.write(data)
        server=ThreadingHTTPServer(("127.0.0.1",0),Handler)
        worker=Thread(target=server.serve_forever,daemon=True);worker.start()
        try:
            for path,dest in expected.items():
                with urlopen("http://127.0.0.1:"+str(server.server_port)+path,timeout=5) as response:
                    self.assertEqual(response.status,200)
                    data=response.read()
                    self.assertEqual(data,(root/dest.lstrip("/")).read_bytes())
                    if path.endswith(".zip"):
                        self.assertEqual(hashlib.sha256(data).hexdigest(),REFERENCE["artifacts"]["companion_zip"]["sha256"])
                        self.assertEqual(response.headers.get("Content-Type"),"application/zip")
                        self.assertEqual(response.headers.get("Content-Disposition"),'attachment; filename="'+name+'"')
                    if path=="/favicon.svg":
                        self.assertEqual(response.headers.get("Content-Type"),"image/svg+xml")
                        self.assertIn("𝌋".encode(),data)
                    if path=="/favicon.ico":
                        self.assertEqual(response.headers.get("Content-Type"),"image/x-icon")
                        self.assertEqual(data[:4],b"\x00\x00\x01\x00")
        finally:
            server.shutdown();server.server_close();worker.join(timeout=5)
        self.assertIn('<link rel="icon" type="image/svg+xml" href="/favicon.svg">',(root/"app/index.html").read_text(encoding="utf-8"))
if __name__=="__main__":unittest.main()
