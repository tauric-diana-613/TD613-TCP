"""Run verified native Dollhouse entry points in a temporary offline estate."""
import argparse
import io
import json
import os
import subprocess
import tempfile
from pathlib import Path

from bundle import encode, inventory, read_zip, sha, write_new

ENTRIES = {
    "audit": "scripts/run-dollhouse-skill-audit.mjs",
    "design": "scripts/run-dollhouse-design.mjs",
}
NATIVE_MANIFEST = "dollhouse-kit.manifest.json"


def node(root, entry, args, *, cwd=None, stdin=None, smoke=False):
    env = dict(os.environ)
    env.pop("NODE_OPTIONS", None)
    env.pop("NODE_PATH", None)
    if smoke:
        env = {key: value for key, value in env.items() if not key.startswith("TD613_")}
    return subprocess.run(
        ["node", str(root / entry), *args], cwd=cwd or root, input=stdin,
        capture_output=True, env=env, check=False, timeout=90,
    )


def native_files(data):
    files = read_zip(io.BytesIO(data))
    manifest = json.loads(files[NATIVE_MANIFEST])
    by_path = {row["path"]: {"bytes": row["bytes"], "sha256": row["sha256"]}
               for row in manifest["files"]}
    actual = inventory({path: data for path, data in files.items() if path != NATIVE_MANIFEST})
    if actual != by_path:
        raise ValueError("Native runtime files differ from the exporter manifest")
    return files, manifest["source"]


def checkout_path(path, source):
    path = path.resolve(strict=True)
    values = subprocess.check_output(
        ["git", "-C", str(path), "rev-parse", "HEAD", "HEAD^{tree}"], text=True,
    ).splitlines()
    if values != [source["revision"], source["tree"]]:
        raise ValueError("Checkout HEAD or tree differs from the runtime source")
    if subprocess.check_output(
        ["git", "-C", str(path), "status", "--porcelain", "--untracked-files=no"],
    ):
        raise ValueError("Choose a clean checkout for revision-bound evidence")
    return path


def invoke(root, kind, fixture, *, cwd=None, smoke=False):
    spec = json.loads(fixture)
    if not isinstance(spec, dict):
        raise ValueError("The fixture must contain a JSON object")
    if smoke and "commission_record" in spec:
        raise ValueError("Smoke fixtures must be unsigned and local")
    if kind == "audit":
        if isinstance(spec.get("options"), dict):
            spec["options"].pop("operator_explicit_output", None)
        flags = []
    else:
        flags = ["--stdin"]
    return node(root, ENTRIES[kind], [*flags, "--format", "json"],
                cwd=cwd, stdin=encode(spec), smoke=smoke)


def run_skill(data, kind, fixture, checkout=None):
    files, source = native_files(data)
    with tempfile.TemporaryDirectory(prefix="dollhouse-runtime-") as directory:
        root = Path(directory).resolve()
        write_new(root, files)
        cwd = checkout_path(checkout, source) if checkout else root
        return invoke(root, kind, fixture, cwd=cwd)


def add_run_arguments(parser):
    parser.add_argument("--input", required=True, type=Path, help="Commission or audit JSON")
    parser.add_argument("--checkout", type=Path, help="Optional exact TD613 checkout for Git-bound claims")


def emit_result(proc):
    import sys
    sys.stdout.buffer.write(proc.stdout)
    sys.stderr.buffer.write(proc.stderr)
    return proc.returncode


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    add_run_arguments(parser)
    args = parser.parse_args()
    skill = Path(__file__).resolve().parent.parent
    asset = (skill / "assets" / "native-runtime.zip").read_bytes()
    manifest = json.loads((skill / "assets" / "edition.json").read_bytes())
    if sha(asset) != manifest["runtime_sha256"]:
        parser.exit(2, "Dollhouse runtime ZIP differs from its skill manifest\n")
    return emit_result(run_skill(asset, manifest["entrypoint"], args.input.read_bytes(), args.checkout))


if __name__ == "__main__":
    raise SystemExit(main())
