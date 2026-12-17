"""Resolve recorded project paths through an explicit relocation manifest.

This changes where a record is read, never its stored identity or digest. A copied
project always resolves into its physical copy, even while the original exists.
"""
from __future__ import annotations

import json
from pathlib import Path, PurePosixPath


class RelocationError(ValueError):
    pass


def _plain(path: Path) -> Path:
    path = path.expanduser().absolute()
    for part in (path, *path.parents):
        if part.is_symlink():
            raise RelocationError("Relocation path must not use a symlink: " + str(part))
    return path.resolve()


def _manifest(anchor):
    anchor = _plain(Path(anchor))
    for root in (anchor, *anchor.parents):
        manifest = root / "memory/path-relocations.json"
        if not manifest.exists():
            ledger = root / "memory/project-versions.json"
            if ledger.exists():
                _plain(ledger)
                try:
                    registry = json.loads(ledger.read_text(encoding="utf-8"))
                except (OSError, ValueError) as exc:
                    raise RelocationError("Cannot verify the project relocation contract") from exc
                layout = registry.get("directory_layout", {}) if isinstance(registry, dict) else {}
                if isinstance(layout, dict) and layout.get("schema") == "version-bundle@1":
                    raise RelocationError("Version-bundle project requires memory/path-relocations.json")
            continue
        _plain(manifest)
        try:
            data = json.loads(manifest.read_text(encoding="utf-8"))
        except (OSError, ValueError) as exc:
            raise RelocationError("Invalid path relocation manifest: " + str(manifest)) from exc
        if (not isinstance(data, dict) or data.get("schema") != "path-relocations@1"
                or not isinstance(data.get("project_root"), str)
                or not Path(data["project_root"]).is_absolute()
                or ".." in Path(data["project_root"]).parts
                or not isinstance(data.get("mappings"), list)):
            raise RelocationError("Unsupported path relocation manifest: " + str(manifest))
        original = Path(data["project_root"]).absolute()
        mappings = []
        seen = set()
        for row in data["mappings"]:
            if not isinstance(row, dict) or not isinstance(row.get("from"), str) or not isinstance(row.get("to"), str):
                raise RelocationError("Invalid path relocation mapping")
            source = Path(row["from"])
            dest = PurePosixPath(row["to"])
            if (not source.is_absolute() or ".." in source.parts
                    or not source.is_relative_to(original) or str(source) in seen
                    or not row["to"] or dest.is_absolute()
                    or any(part in ("", ".", "..") for part in row["to"].split("/"))
                    or "\\" in row["to"] or ":" in row["to"]):
                raise RelocationError("Unsafe or duplicate path relocation mapping")
            seen.add(str(source))
            target = _plain(root / dest)
            if not target.is_relative_to(root):
                raise RelocationError("Relocation target escapes the project")
            mappings.append((source, target))
        for source, target in mappings:
            for parent_source, parent_target in mappings:
                if source != parent_source and source.is_relative_to(parent_source):
                    if target != parent_target / source.relative_to(parent_source):
                        raise RelocationError("Conflicting overlapping path relocation mappings")
        mappings.sort(key=lambda pair: len(pair[0].parts), reverse=True)
        return root, original, mappings
    return None


def resolve_path(value, anchor):
    """Resolve a historical absolute/project-relative path beside ``anchor``.

    Unmapped paths inside the recorded project retain their relative location in
    the physical copy. External absolute paths are not reinterpreted. A missing
    mapped target is returned as missing; the original is never a fallback.
    """
    path = Path(value).expanduser()
    found = _manifest(anchor)
    if found is None:
        return _plain(path)
    root, original, mappings = found
    if ".." in path.parts:
        raise RelocationError("Relocation path escapes its root")
    if not path.is_absolute():
        if ".." in path.parts:
            raise RelocationError("Project-relative relocation path escapes its root")
        recorded = original / path
    elif path.is_relative_to(root):
        recorded = original / path.relative_to(root)
    elif path.is_relative_to(original):
        recorded = path
    else:
        return _plain(path)
    for source, target in mappings:
        if recorded.is_relative_to(source):
            return _plain(target / recorded.relative_to(source))
    return _plain(root / recorded.relative_to(original))
