"""Verified ZIP and additive, reversible workspace file operations."""
import hashlib
import json
import stat
from pathlib import Path, PurePosixPath
from zipfile import ZipFile

MAX_FILES = 4096
MAX_BYTES = 40_000_000
CHECKSUMS = "SHA256SUMS"


def sha(data):
    return hashlib.sha256(data).hexdigest()


def encode(value):
    return (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode()


def parts(name):
    path = PurePosixPath(name)
    if (not name or path.is_absolute() or path.as_posix() != name
            or any(part in (".", "..") or ":" in part or "\\" in part
                   or part.endswith((".", " ")) for part in path.parts)):
        raise ValueError(f"Unsafe member path: {name}")
    return path.parts


def read_zip(source):
    with ZipFile(source) as archive:
        rows = archive.infolist()
        if len(rows) > MAX_FILES or sum(row.file_size for row in rows) > MAX_BYTES:
            raise ValueError("Archive exceeds the installer bounds")
        files = {}
        folded = set()
        for row in rows:
            name = row.filename
            parts(name)
            kind = stat.S_IFMT(row.external_attr >> 16)
            if row.is_dir() or kind not in (0, stat.S_IFREG) or name.casefold() in folded:
                raise ValueError(f"Unsupported or duplicate ZIP member: {name}")
            folded.add(name.casefold())
            files[name] = archive.read(row)
        return files


def inventory(files):
    return {path: {"bytes": len(data), "sha256": sha(data)}
            for path, data in sorted(files.items())}


def checksum_list(records):
    return "".join(f"{record['sha256']}  {path}\n"
                   for path, record in sorted(records.items())
                   if path != CHECKSUMS).encode()


def verify(files, manifest_name):
    manifest = json.loads(files[manifest_name])
    actual = inventory({path: data for path, data in files.items() if path != manifest_name})
    if actual != manifest["files"]:
        missing = sorted(manifest["files"].keys() - actual.keys())
        extra = sorted(actual.keys() - manifest["files"].keys())
        changed = sorted(p for p in actual.keys() & manifest["files"].keys()
                         if actual[p] != manifest["files"][p])
        raise ValueError(f"Manifest mismatch. Missing={missing}; extra={extra}; changed={changed}")
    if CHECKSUMS in files and files[CHECKSUMS] != checksum_list(actual):
        raise ValueError(f"{CHECKSUMS} does not match the carried payload")
    return manifest


def checked_path(root, relative):
    path = root
    for part in parts(relative):
        path = path / part
        try:
            status = path.lstat()
        except FileNotFoundError:
            continue
        if stat.S_ISLNK(status.st_mode) or getattr(status, "st_file_attributes", 0) & 1024:
            raise ValueError(f"Symlink or Windows reparse point at {path}")
    return path


def classify(root, files):
    create, existing = {}, []
    for name, value in files.items():
        path = checked_path(root, name)
        if not path.exists():
            create[name] = value
        elif path.is_file() and path.read_bytes() == value:
            existing.append(name)
        else:
            raise ValueError(f"Existing path has different content: {path}")
    return create, existing


def write_new(root, files):
    """Create only new files and roll back those created by this call on failure."""
    directories, written = [], []
    try:
        for name, value in files.items():
            path = checked_path(root, name)
            pending = []
            parent = path.parent
            while not parent.exists():
                pending.append(parent)
                parent = parent.parent
            for directory in reversed(pending):
                try:
                    directory.mkdir()
                except FileExistsError:
                    if not directory.is_dir() or directory.is_symlink():
                        raise
                else:
                    directories.append(directory)
            with checked_path(root, name).open("xb") as stream:
                written.append(path)
                stream.write(value)
    except (OSError, ValueError, KeyboardInterrupt):
        for path in reversed(written):
            path.unlink(missing_ok=True)
        for directory in reversed(directories):
            try:
                directory.rmdir()
            except OSError:
                pass
        raise
