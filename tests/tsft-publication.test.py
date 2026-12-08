import hashlib, importlib.util, io, json, tempfile, unittest, zipfile
from pathlib import Path
SPEC=importlib.util.spec_from_file_location("tsft",Path(__file__).resolve().parents[1]/"scripts"/"prepare-tsft-publication.py")
M=importlib.util.module_from_spec(SPEC); SPEC.loader.exec_module(M)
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
    def test_validated_candidate_not_accepted(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);fixture(root);r,_,_=M.validate(root)
            self.assertEqual(r["status"],"STRUCTURALLY_VALIDATED_CANDIDATE");self.assertFalse(r["publication_authority"])
            out=root/"staged";M.stage(root,out);self.assertTrue((out/"manifest.json").is_file());self.assertIn("Unpublished",(out/"llms.txt").read_text())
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
    def test_routes_locked_and_scoped(self):
        root=Path(__file__).resolve().parents[1]
        v=json.loads((root/"vercel.json").read_text());self.assertIs(v["git"]["deploymentEnabled"],False)
        rules={x["source"]:x["destination"] for x in v["rewrites"]}
        self.assertEqual(rules[M.ROUTE],"/app"+M.ROUTE+"index.html")
        self.assertEqual(rules[M.ROUTE+"(.*)"],"/app"+M.ROUTE+"$1")
        self.assertEqual(rules["/llms.txt"],"/app/llms.txt")
        self.assertLess(list(rules).index(M.ROUTE),list(rules).index("/(.*)"))
if __name__=="__main__":unittest.main()
