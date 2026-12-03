"""TD613 Dollhouse offline installer. Run this ZIP with Python 3."""
import argparse
import io
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import BadZipFile

from bundle import checked_path, classify, encode, inventory, read_zip, sha, verify, write_new
from runner import add_run_arguments, emit_result, invoke, node, run_skill

INSTALLER = "TD613-Dollhouse-Installer.zip"
VENDOR = "vendor/td613-dollhouse"
STATE = f"{VENDOR}/INSTALLATION.json"
NAMES = ("dollhouse-audit", "dollhouse-design")
MANIFEST = "PACK-MANIFEST.json"


def emit(value):
    print(json.dumps(value, indent=2, ensure_ascii=False))


def matches_runtime(payload, root):
    bundled = read_zip(io.BytesIO(payload["assets/estate.zip"]))
    for name, data in bundled.items():
        if name.startswith(("app/", "scripts/")):
            target = checked_path(root, name)
            if not target.is_file() or target.read_bytes() != data:
                return False
    return True


def install_files(payload, archive, profile, root, *, reuse_existing=True):
    profiles = json.loads(payload["profiles.json"])
    config = profiles[profile]
    files, canonical = {}, []
    matching_runtime = None
    # Register portable skill folders before staging agent definitions and the estate.
    if config["skills"]:
        for name in NAMES:
            location = f"{config['skills']}/{name}"
            target = checked_path(root, f"{location}/SKILL.md")
            original = payload[f"canonical/.agents/skills/{name}/SKILL.md"]
            if (reuse_existing and profile == "antigravity" and target.is_file()
                    and target.read_bytes() == original):
                if matching_runtime is None:
                    matching_runtime = matches_runtime(payload, root)
                if matching_runtime:
                    canonical.append(location)
                    continue
                raise ValueError(f"{location} refers to a different workspace runtime. "
                                 "Use a clean receiving workspace for the portable edition.")
            skill = read_zip(io.BytesIO(payload[f"skills/{name}.zip"]))
            for relative, data in skill.items():
                files[f"{config['skills']}/{relative}"] = data
    if config["agents"]:
        prefix = f"host-agents/{config['format']}/"
        for name, data in sorted(payload.items()):
            if name.startswith(prefix):
                filename = name.removeprefix(prefix)
                location = f"{config['agents']}/{filename}"
                target = checked_path(root, location)
                original = payload.get(f"canonical/.agents/agents/{filename}")
                if (reuse_existing and profile == "antigravity" and original is not None
                        and target.is_file() and target.read_bytes() == original):
                    canonical.append(location)
                else:
                    files[location] = data
    files[f"{VENDOR}/{INSTALLER}"] = archive
    files[f"{VENDOR}/START-HERE.md"] = payload["START-HERE.md"]
    files[f"{VENDOR}/HANDOFF-ACTIVATION.md"] = payload["HANDOFF-ACTIVATION.md"]
    return files, canonical


def new_state(root, desired, manifest, archive, profile, canonical):
    additions, existing = classify(root, desired)
    state_path = checked_path(root, STATE)
    if state_path.exists():
        previous = json.loads(state_path.read_bytes())
        if previous["archive_sha256"] != sha(archive) or previous["host"] != profile:
            raise ValueError(f"A different Dollhouse install already owns {STATE}")
        owned = {*previous["created"], *additions}
    else:
        owned = set(additions)
    state = {
        "schema": "td613.dollhouse.installation/v1",
        "host": profile,
        "source": manifest["source"],
        "archive_sha256": sha(archive),
        "created": inventory({path: data for path, data in desired.items() if path in owned}),
        "reused": [path for path in existing if path not in owned] + canonical,
        "installation_witness": "WORKSPACE_FILES",
        "host_discovery": "UNWITNESSED",
        "native_invocation": "UNWITNESSED",
    }
    return additions, state, state_path


def remove_installation(root, profile):
    state_path = checked_path(root, STATE)
    state = json.loads(state_path.read_bytes())
    archive = checked_path(root, f"{VENDOR}/{INSTALLER}").read_bytes()
    if state["archive_sha256"] != sha(archive) or state["host"] != profile:
        raise ValueError("Installed archive or host differs from the removal target")
    payload = read_zip(io.BytesIO(archive))
    verify(payload, MANIFEST)
    expected, _ = install_files(payload, archive, profile, root, reuse_existing=False)
    created = state["created"]
    if any(name not in expected or inventory({name: expected[name]})[name] != row
           for name, row in created.items()):
        raise ValueError("Removal receipt exceeds the installed package inventory")
    for name, data in expected.items():
        if name in created and checked_path(root, name).read_bytes() != data:
            raise ValueError(f"Edited file preserved: {name}")
    for name in reversed(list(created)):
        checked_path(root, name).unlink()
    state_path.unlink()
    emit({"status": "REMOVED", "files": len(created), "reused": state["reused"]})


def verify_estate(payload, *, receipts=None):
    full = read_zip(io.BytesIO(payload["assets/estate.zip"]))
    with tempfile.TemporaryDirectory(prefix="dollhouse-estate-") as directory:
        root = Path(directory).resolve()
        write_new(root, full)
        verified = node(root, "scripts/export-dollhouse.mjs", ["--verify", str(root)], smoke=True)
        if verified.returncode:
            raise ValueError(verified.stderr.decode(errors="replace"))
        result = json.loads(verified.stdout)
        expected = {
            "audit-loss": ("audit", 1, "HELD"),
            "audit-retain": ("audit", 0, "SUPPORTED"),
            "audit-five-roles": ("audit", 0, "SUPPORTED"),
            "design": ("design", 0, "INSPECT"),
            "design-provisional": ("design", 0, "HELD"),
        }
        logs = {"full-profile.json": verified.stdout}
        checks = {}
        for name, (kind, rc, disposition) in expected.items():
            spec = payload[f"fixtures/{name}.json"]
            proc = invoke(root, kind, spec, smoke=True)
            logs[f"{name}.machine.json"] = proc.stdout
            logs[f"{name}.stderr.txt"] = proc.stderr
            if proc.returncode != rc:
                raise ValueError(f"{name}: exit {proc.returncode}; {proc.stderr.decode(errors='replace')}")
            record = json.loads(proc.stdout)
            if kind == "audit":
                actual = record["overall_decision"]
            elif name == "design":
                actual = record["operation_study"]["decision"]
                if record["operation_study"].get("candidate_count", 0) != 0:
                    raise ValueError("INSPECT exercised a study")
            else:
                actual = record["endorsement_status"]
                if (not record["provisional"] or len(record["candidates"]) < 2
                        or not record["refractive_variant"]):
                    raise ValueError("Design restitution check failed")
            if actual != disposition:
                raise ValueError(f"{name}: expected {disposition}, got {actual}")
            if name == "audit-five-roles" and len(record["roles_executed"]) != 5:
                raise ValueError("The five-specialist audit did not execute all roles")
            checks[name] = {"exit": rc, "disposition": actual}
        if receipts:
            receipts.mkdir(parents=True, exist_ok=True)
            write_new(receipts.resolve(strict=True), classify(receipts.resolve(strict=True), logs)[0])
        return {**result, "smoke": checks}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    command = parser.add_subparsers(dest="command", required=True)
    verify_cmd = command.add_parser("verify", help="Verify the bundle, then optionally run offline tests")
    verify_cmd.add_argument("--smoke", action="store_true")
    verify_cmd.add_argument("--receipts", type=Path)
    command.add_parser("profiles", help="List supported workspace layouts")
    for name in ("unpack", "skills", "plan", "install", "uninstall"):
        action = command.add_parser(name)
        action.add_argument("--into", required=True, type=Path)
        if name in {"plan", "install", "uninstall"}:
            action.add_argument("--host", default="portable")
    run = command.add_parser("run", help="Run a canonical skill from the embedded runtime")
    run.add_argument("skill", choices=("audit", "design"))
    add_run_arguments(run)
    args = parser.parse_args()

    archive = Path(sys.argv[0]).read_bytes()
    payload = read_zip(io.BytesIO(archive))
    manifest = verify(payload, MANIFEST)
    if args.command == "profiles":
        emit(json.loads(payload["profiles.json"]))
        return 0
    if args.command == "verify":
        result = {"status": "CARRIED_MANIFEST_VERIFIED", "archive_sha256": sha(archive),
                  "records": len(manifest["files"]), "source": manifest["source"]}
        if args.smoke:
            result["offline_runtime"] = verify_estate(payload, receipts=args.receipts)
        emit(result)
        return 0
    if args.command == "run":
        proc = run_skill(payload["assets/estate.zip"], args.skill,
                         args.input.read_bytes(), args.checkout)
        return emit_result(proc)

    root = args.into.resolve()
    if args.command in {"unpack", "skills"}:
        if args.command == "unpack":
            files = {f"estate/{name}": data for name, data in
                     read_zip(io.BytesIO(payload["assets/estate.zip"])).items()}
            files.update({f"reference/{name.removeprefix('canonical/')}": data
                          for name, data in payload.items() if name.startswith("canonical/")})
        else:
            files = {f"{name}.zip": payload[f"skills/{name}.zip"] for name in NAMES}
        root.mkdir(parents=True, exist_ok=True)
        write_new(root, classify(root, files)[0])
        emit({"status": "EXTRACTED", "directory": str(root), "files": len(files)})
        return 0
    if not root.is_dir():
        raise ValueError("Select an existing receiving workspace directory")
    if args.host not in json.loads(payload["profiles.json"]):
        raise ValueError(f"Unknown host {args.host}. Run profiles to list supported layouts")
    if args.command == "uninstall":
        remove_installation(root, args.host)
        return 0
    desired, canonical = install_files(payload, archive, args.host, root)
    additions, state, state_path = new_state(root, desired, manifest, archive, args.host, canonical)
    if state_path.exists() and additions:
        # Receipt already records files owned by this edition. If files were manually
        # removed, restore owned files without taking ownership of unrelated paths.
        previous = json.loads(state_path.read_bytes())
        if not additions.keys() <= previous["created"].keys():
            raise ValueError("Existing installation layout differs from the receipt")
    if args.command == "install":
        if not state_path.exists():
            additions[STATE] = encode(state)
        write_new(root, additions)
    emit({"status": "PLANNED" if args.command == "plan" else "WORKSPACE_INSTALLED",
          "directory": str(root), "changes": sorted(additions), **state})
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (BadZipFile, OSError, ValueError, KeyError, subprocess.SubprocessError) as err:
        raise SystemExit(f"Dollhouse installer held: {err}") from None
