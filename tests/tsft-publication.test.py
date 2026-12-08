import sys
# This suite precedes a clean-tree browser witness. Never write source-tree
# bytecode, including when invoked directly without the CI runner's -B flag.
sys.dont_write_bytecode = True
import hashlib, importlib.util, io, json, subprocess, tempfile, unittest, zipfile
from pathlib import Path
SOURCE = Path(__file__).resolve().parents[1]/"scripts"/"prepare-tsft-publication.py"
CACHE = Path(importlib.util.cache_from_source(str(SOURCE)))
def cache_state():
    return (CACHE.stat().st_mtime_ns, CACHE.stat().st_size) if CACHE.exists() else None
CACHE_BEFORE = cache_state()
SPEC=importlib.util.spec_from_file_location("tsft",SOURCE)
M=importlib.util.module_from_spec(SPEC); SPEC.loader.exec_module(M)
CACHE_AFTER = cache_state()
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
    m={"title":"The Same Floor Twice","canonical_path":M.ROUTE,"edition":"v3.0.0","source_edition_sha256":source,"artifacts":{"hosted_html":entry("index.html",host,M.ROUTE),"companion_zip":dict(entry(name,z,M.ROUTE+name),entries=len(M.REQUIRED)+len(extra or []))}}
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
            self.assertIn(f"[AIx companion]({M.ROUTE}{r['companion_file']})",discovery)
            self.assertIn(f"[Manifest]({M.ROUTE}manifest.json)",discovery)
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
        pub=root/"app"/M.ROUTE.strip("/")
        report,_,_=M.validate(pub)
        self.assertEqual(report["status"],"STRUCTURALLY_VALIDATED_CANDIDATE")
        self.assertEqual(report["edition"],"v6.1.0")
        self.assertFalse(report["publication_authority"])
        text=(pub/"index.html").read_text(encoding="utf-8")
        parser=M.Meta();parser.feed(text)
        self.assertEqual(len(parser.csp),1)
        for directive in ("default-src 'none'","script-src 'self'","object-src 'none'","base-uri 'none'","form-action 'none'"):
            self.assertIn(directive,parser.csp[0])
        shim='<script id="td613-sitewide-reset-preflight" src="/site-epoch-preflight.js?v=20260927-v1"></script>'
        self.assertEqual(text.count(shim),1)
        self.assertLess(text.index("Content-Security-Policy"),text.index(shim))
        manifest=json.loads((pub/"manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest["edition"],"v6.1.0")
        self.assertEqual(manifest["status"],"CANDIDATE_UNPUBLISHED")
        self.assertEqual(report["source_edition_sha256"],"d7b1aed0a9a4b37f2de2841a8fa7aa30cff2f7ffc5d28fe1b54fd44bb9647e71")
        self.assertEqual(report["hosted_sha256"],"206bcc6d1804e3d4609e451884192d1c1a557c607509b3d093a5f6a9bd52aab0")
        self.assertEqual(report["companion_sha256"],"0a825ef5906c38b0e2675dbeecd8b285c9d65ecbc495f6048328673c8a6bb93e")
        self.assertEqual(report["companion_file"],"The_Same_Floor_Twice_AIx_Companion_v6.1.0.zip")
        self.assertEqual(report["entries"],147)
        self.assertEqual((pub/(report["companion_file"]+".sha256")).read_text(encoding="utf-8"),report["companion_sha256"]+"  "+report["companion_file"]+"\n")
        discovery=(pub/"llms.txt").read_text(encoding="utf-8")
        for value in (report["edition"],report["source_edition_sha256"],report["hosted_sha256"],report["companion_sha256"],M.ROUTE+report["companion_file"]):
            self.assertIn(value,discovery)
        site_discovery=(root/"app"/"llms.txt").read_text(encoding="utf-8")
        self.assertIn(report["edition"],site_discovery)
        self.assertIn(report["companion_file"],site_discovery)
    def test_exact_companion_reproduction_and_mechanics(self):
        root=Path(__file__).resolve().parents[1]
        pub=root/"app"/M.ROUTE.strip("/")
        report,host,companion=M.validate(pub)
        # Structural validator remains non-executing. This separate, explicit test
        # runs only the reviewed, digest-bound patch edition in a disposable tree.
        self.assertEqual(report["companion_sha256"],"0a825ef5906c38b0e2675dbeecd8b285c9d65ecbc495f6048328673c8a6bb93e")
        self.assertEqual(report["hosted_sha256"],"206bcc6d1804e3d4609e451884192d1c1a557c607509b3d093a5f6a9bd52aab0")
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
            self.assertIn("--gleam-phase",chrome)
            self.assertIn("--gleam-period",chrome)
            self.assertIn("@keyframes tsft-nav-gleam",css)
            self.assertNotIn("--gleam-offset",css)
            self.assertIn("AETHER",(workspace/"src/app/body-of-light/physics-body.mjs").read_text(encoding="utf-8"))
            def run_node(script):
                result=subprocess.run(["node",script],cwd=workspace,check=True,capture_output=True,text=True,encoding="utf-8",timeout=180)
                return json.loads(result.stdout)
            result=run_node("build/stage-publication.mjs")
            self.assertEqual(result["offline_html_sha256"],"70461da283408b2794427ecd54d35b4cf8d54efe5c0eedb1fe06cf4b2aac21cb")
            self.assertEqual(result["hosted_html_sha256"],report["hosted_sha256"])
            self.assertEqual(result["companion_zip_sha256"],report["companion_sha256"])
            rebuilt=workspace/"public-publication-candidate"/M.ROUTE.strip("/")
            self.assertEqual((rebuilt/"index.html").read_bytes(),host)
            self.assertEqual((rebuilt/report["companion_file"]).read_bytes(),companion)
            for script in ("verify/verify_edition.mjs","verify/test_tsft48_dynamics.mjs","verify/test_tsft49_performance.mjs","verify/test_tsft51_aether.mjs","verify/verify_publication_candidate.mjs","verify/verify_zip_portability.mjs"):
                with self.subTest(script=script):
                    self.assertEqual(run_node(script)["overall"],"PASS")
    def test_routes_locked_and_scoped(self):
        root=Path(__file__).resolve().parents[1]
        v=json.loads((root/"vercel.json").read_text());self.assertIs(v["git"]["deploymentEnabled"],False)
        rules={x["source"]:x["destination"] for x in v["rewrites"]}
        self.assertEqual(rules[M.ROUTE],"/app"+M.ROUTE+"index.html")
        self.assertEqual(rules[M.ROUTE+"(.*)"],"/app"+M.ROUTE+"$1")
        self.assertEqual(rules["/llms.txt"],"/app/llms.txt")
        self.assertLess(list(rules).index(M.ROUTE),list(rules).index("/(.*)"))
if __name__=="__main__":unittest.main()
