"""Build a reproducible Dollhouse installer from inspected, committed source."""
import argparse
import io
import json
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

from bundle import CHECKSUMS, checksum_list, encode, inventory, sha

HERE = Path(__file__).resolve().parent
SKILLS = ("dollhouse-audit", "dollhouse-design")
ROLES = ("pedagogue", "aperture", "atlas", "fadt", "temporal-custodian", "orchestrator")
MANIFEST = "dollhouse-kit.manifest.json"


def git(root, *args):
    return subprocess.check_output(["git", "-C", str(root), *args])


def zip_bytes(files):
    target = io.BytesIO()
    with ZipFile(target, "w", compression=ZIP_DEFLATED, compresslevel=8) as archive:
        for name, data in sorted(files.items()):
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, ZIP_DEFLATED, compresslevel=8)
    return target.getvalue()


def archive_files(root):
    return {path.relative_to(root).as_posix(): path.read_bytes()
            for path in root.rglob("*") if path.is_file()}


def export(root, directory, profile):
    subprocess.run(["node", "scripts/export-dollhouse.mjs", str(directory), "--profile", profile],
                   cwd=root, stdout=subprocess.DEVNULL, check=True)
    files = archive_files(directory)
    manifest = json.loads(files[MANIFEST])
    if manifest["source"]["modified_bundled_paths"]:
        raise ValueError("Canonical installer requires committed runtime files")
    return files, manifest


def frontmatter(text):
    if not text.startswith("---\n"):
        raise ValueError("Expected role or skill frontmatter")
    _, metadata, body = text.split("---\n", 2)
    return metadata, body


def escaped(value):
    return json.dumps(value, ensure_ascii=False)


def role_adapters(name, data):
    metadata, body = frontmatter(data.decode())
    facts = dict(line.split(": ", 1) for line in metadata.splitlines()
                 if line.startswith(("name: ", "description: ")))
    desc = facts["description"]
    if facts["name"] != name:
        raise ValueError(f"Role name mismatch: {name}")
    instruction = (
        "Follow the receiving workspace's authority and use verified Dollhouse engine receipts. "
        "The project installation carries the canonical estate at "
        "`vendor/td613-dollhouse/TD613-Dollhouse-Installer.zip`. "
        "Use its START-HERE guide for engine execution and canonical cross-references. "
        "Record native dispatch only when the host reports an actual invocation.\n\n"
    ) + body.lstrip()
    common = f"name: {name}\ndescription: {escaped(desc)}\n"
    for fmt, extra, extension in (
        ("markdown", "", ".md"),
        ("copilot", "", ".agent.md"),
        ("gemini", "kind: local\n", ".md"),
        ("opencode", "mode: subagent\n", ".md"),
        ("antigravity", f"mainAgent: {'true' if name.endswith('orchestrator') else 'false'}\n"
                        "subagent: true\nmodel: inherit\ncommandExecutionPolicy: sandbox\n", ".md"),
    ):
        yield f"host-agents/{fmt}/{name}{extension}", f"---\n{common}{extra}---\n\n{instruction}".encode()
    yield f"host-agents/toml/{name}.toml", (
        f"name = {escaped(name)}\ndescription = {escaped(desc)}\n"
        f"developer_instructions = {escaped(instruction)}\n"
    ).encode()
    yield f"host-agents/kiro/{name}.json", encode({"name": name, "description": desc, "prompt": instruction})


def portable_skill(name, canonical, native_zip, source):
    prefix = f"canonical/.agents/skills/{name}/"
    exact = canonical[f"{prefix}SKILL.md"]
    metadata, body = frontmatter(exact.decode())
    kind = name.removeprefix("dollhouse-")
    adapted = (
        f"---\n{metadata}---\n\n"
        f"# {name.replace('-', ' ').title()} · portable execution\n\n"
        f"Runtime revision `{source['revision']}`. Read the [canonical skill contract](references/canonical-skill.md). "
        "The repository paths there describe the canonical checkout. This edition carries its native executable "
        "closure and role definitions.\n\n"
        "For the actual typed commission or audit specification, run from this skill folder:\n\n"
        "```sh\npython3 scripts/run.py --input /absolute/specification.json\n```\n\n"
        "Use Node.js 22.5+ with node:sqlite and Python 3. For commit-bound evidence, supply "
        "`--checkout /absolute/exact-checkout` with the cited Git objects. For offline synthetic Audit, "
        "declare `SYNTHETIC_TEST_FIXTURE` and `WORKING_TREE_UNCOMMITTED`. "
        "Report native machine fields and the actual exit code. Preserve holds, completed work, dissent, "
        "scientific scope and human closure. If the host lacks code execution, report instruction registration "
        "and route the supplied input to a capable workspace for execution.\n"
    ).encode()
    files = {
        "SKILL.md": adapted,
        "assets/native-runtime.zip": native_zip,
        "assets/edition.json": encode({"source": source, "entrypoint": kind,
                                        "runtime_sha256": sha(native_zip)}),
        "scripts/run.py": (HERE / "runner.py").read_bytes(),
        "scripts/bundle.py": (HERE / "bundle.py").read_bytes(),
        "references/canonical-skill.md": exact,
    }
    files.update({key.removeprefix(prefix): data for key, data in canonical.items()
                  if key.startswith(prefix + "references/")})
    for role, data in canonical.items():
        if role.startswith("canonical/.agents/agents/"):
            files[f"references/roles/{Path(role).name}"] = data
    return zip_bytes({f"{name}/{path}": data for path, data in files.items()})


def build(root):
    with tempfile.TemporaryDirectory(prefix="dollhouse-build-") as temp:
        native, native_manifest = export(root, Path(temp) / "native", "native-skills")
        estate, estate_manifest = export(root, Path(temp) / "current", "current")
    source = estate_manifest["source"]
    if source != native_manifest["source"] or estate_manifest["profile"] != "current":
        raise ValueError("Exporter profiles disagree on current source")
    skill_files = git(root, "ls-tree", "-r", "--name-only", "HEAD", "--",
                      *(f".agents/skills/{name}" for name in SKILLS)).decode().splitlines()
    roles = [f".agents/agents/dollhouse-{name}.md" for name in ROLES]
    reference_paths = [*skill_files, *roles, "AGENTS.md", "DOLLHOUSE.md", "ATLAS.md", "FADT.md",
                       "APERTURE.md", "PEDAGOGUE.md", "dollhouse/README.md",
                       "dollhouse/lineage/README.md",
                       "dollhouse/lineage/aperture-v33-mathematical-inheritance.md",
                       "docs/DOLLHOUSE_COMMISSION_RECORD.md"]
    canonical = {f"canonical/{path}": git(root, "show", f"{source['revision']}:{path}")
                 for path in sorted(set(reference_paths))}
    native_zip = zip_bytes(native)
    files = {
        "__main__.py": (HERE / "installer.py").read_bytes(),
        "bundle.py": (HERE / "bundle.py").read_bytes(),
        "runner.py": (HERE / "runner.py").read_bytes(),
        "START-HERE.md": (HERE / "README.md").read_bytes(),
        "HANDOFF-ACTIVATION.md": (HERE / "HANDOFF-ACTIVATION.md").read_bytes(),
        "profiles.json": (HERE / "profiles.json").read_bytes(),
        "assets/estate.zip": zip_bytes(estate),
        **canonical,
    }
    for path in sorted((HERE / "fixtures").glob("*.json")):
        files[f"fixtures/{path.name}"] = path.read_bytes()
    for path in roles:
        files.update(role_adapters(Path(path).stem, canonical[f"canonical/{path}"]))
    for name in SKILLS:
        files[f"skills/{name}.zip"] = portable_skill(name, canonical, native_zip, source)

    # Ignore only commit/tree identity when deciding whether to refresh the installer.
    # A new main commit with unrelated changes cannot create a publication loop.
    source_data = {name: data for name, data in files.items()
                   if not name.startswith(("assets/", "skills/"))}
    source_data["builder"] = (HERE / "build.py").read_bytes()
    source_data.update({f"native/{p}": b for p, b in native.items() if p != MANIFEST})
    source_data.update({f"estate/{p}": b for p, b in estate.items() if p != MANIFEST})
    files[CHECKSUMS] = checksum_list(inventory(files))
    manifest = {
        "schema": "td613.dollhouse.portable-installer/v1",
        "source": source,
        "content_fingerprint": sha(encode(inventory(source_data))),
        "canonical_native_manifest": native_manifest["manifest_sha256"],
        "canonical_current_manifest": estate_manifest["manifest_sha256"],
        "historical_sources": "PRESERVED_IN_CANONICAL_LINEAGE_CATALOGUE",
        "files": inventory(files),
    }
    files["PACK-MANIFEST.json"] = encode(manifest)
    return zip_bytes(files), manifest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=HERE.parents[1])
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--refresh", action="store_true", help="Replace the existing generated bundle only on content changes")
    args = parser.parse_args()
    data, manifest = build(args.source.resolve(strict=True))
    target = args.output
    if args.refresh and target.exists():
        with ZipFile(target) as previous:
            old = json.loads(previous.read("PACK-MANIFEST.json"))
        digest_path = target.with_suffix(target.suffix + ".sha256")
        previous_digest = f"{sha(target.read_bytes())}  {target.name}\n"
        if (old["content_fingerprint"] == manifest["content_fingerprint"]
                and digest_path.is_file() and digest_path.read_text() == previous_digest):
            print("Installer content is current")
            return 0
    target.parent.mkdir(parents=True, exist_ok=True)
    with target.open("wb" if args.refresh else "xb") as stream:
        stream.write(data)
    digest = sha(data)
    checksum = f"{digest}  {target.name}\n"
    target.with_suffix(target.suffix + ".sha256").write_text(checksum)
    print(json.dumps({"sha256": digest, "bytes": len(data), "source": manifest["source"]}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
