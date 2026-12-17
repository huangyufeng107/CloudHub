#!/usr/bin/env python3
"""Synchronize index.html's project-local script/link JS and CSS cache versions.

Maintenance: after each local JS/CSS change, run this script, then run it again
with --check before verification or delivery. The version is the first 12 hex
digits of the asset's actual SHA-256. Run from any directory:

    python3 scripts/sync_asset_versions.py
    python3 scripts/sync_asset_versions.py --check

Only index.html is written. External URLs and resolved paths outside this
project are unchanged. Other query parameters and fragments are preserved,
except js/delivery-nav.js: this loop-owned resource keeps that exact canonical
URL because loop_preflight requires the complete src without a query.
Missing in-project JS/CSS fails before any write. --check never writes.
"""

from __future__ import annotations

import argparse
import hashlib
import html
from html.parser import HTMLParser
import os
from pathlib import Path
import re
import sys
import tempfile
from urllib.parse import unquote, unquote_plus, urlsplit, urlunsplit


HASH_LENGTH = 12
# The delivery-nav preflight contract compares the complete src literally.
FIXED_ASSET_URLS = {"js/delivery-nav.js": "js/delivery-nav.js"}
ATTRIBUTES = re.compile(
    r'''(?P<name>[^\s<>=/]+)\s*=\s*(?:"(?P<double>[^"]*)"|'(?P<single>[^']*)'|(?P<bare>[^\s>]+))''',
    re.DOTALL,
)


class AssetSyncError(Exception):
    """A source or local asset cannot be read safely and completely."""


def versioned_url(value: str, digest: str) -> str:
    """Replace all v parameters once, leaving other raw query tokens intact."""
    parts = urlsplit(value)
    tokens = parts.query.split("&") if parts.query else []
    updated = []
    inserted = False
    for token in tokens:
        if unquote_plus(token.split("=", 1)[0]) == "v":
            if not inserted:
                updated.append("v=" + digest)
                inserted = True
        else:
            updated.append(token)
    if not inserted:
        updated.append("v=" + digest)
    return urlunsplit((parts.scheme, parts.netloc, parts.path, "&".join(updated), parts.fragment))


class AssetParser(HTMLParser):
    def __init__(self, source: str, root: Path):
        super().__init__(convert_charrefs=False)
        self.source = source
        self.root = root.resolve()
        self.line_offsets = [0] + [match.end() for match in re.finditer("\n", source)]
        self.replacements: list[tuple[int, int, str, str]] = []
        self.errors: list[str] = []
        self.asset_count = 0
        self.digests: dict[Path, str] = {}
        self.literal_container: str | None = None

    def handle_starttag(self, tag: str, attrs):
        if self.literal_container:
            return
        self.record_asset(tag)
        if tag in {"script", "style", "textarea", "title"}:
            self.literal_container = tag

    def handle_startendtag(self, tag: str, attrs):
        if not self.literal_container:
            self.record_asset(tag)

    def handle_endtag(self, tag: str):
        if tag == self.literal_container:
            self.literal_container = None

    def record_asset(self, tag: str):
        attribute = "src" if tag == "script" else "href" if tag == "link" else None
        if attribute is None:
            return
        raw = self.get_starttag_text()
        line, column = self.getpos()
        tag_start = self.line_offsets[line - 1] + column
        for match in ATTRIBUTES.finditer(raw):
            if match.group("name").lower() != attribute:
                continue
            group = next(name for name in ("double", "single", "bare") if match.group(name) is not None)
            original = match.group(group)
            value = html.unescape(original)
            try:
                parts = urlsplit(value)
                if parts.scheme or parts.netloc or value.startswith("\\\\"):
                    continue
                path = unquote(parts.path)
                if not path or Path(path).suffix.lower() not in {".js", ".css"}:
                    continue
                asset = (self.root / path.lstrip("/")).resolve()
                if not asset.is_relative_to(self.root):
                    continue
                if not asset.is_file():
                    raise AssetSyncError(f"Missing local JS/CSS: {parts.path}")
                fixed_url = FIXED_ASSET_URLS.get(asset.relative_to(self.root).as_posix())
                if fixed_url is not None:
                    updated = fixed_url
                else:
                    if asset not in self.digests:
                        self.digests[asset] = hashlib.sha256(asset.read_bytes()).hexdigest()[:HASH_LENGTH]
                    self.asset_count += 1
                    updated = versioned_url(value, self.digests[asset])
                if updated == value:
                    continue
                encoded = html.escape(updated, quote=True)
                # A bare attribute needs quotes once its new query contains '='.
                if group == "bare":
                    encoded = '"' + encoded + '"'
                self.replacements.append(
                    (tag_start + match.start(group), tag_start + match.end(group), encoded, parts.path)
                )
            except (OSError, ValueError, AssetSyncError) as error:
                self.errors.append(str(error))


def build_plan(source: str, root: Path) -> AssetParser:
    parser = AssetParser(source, root)
    try:
        parser.feed(source)
        parser.close()
    except Exception as error:
        raise AssetSyncError(f"Cannot parse index.html: {error}") from error
    if parser.errors:
        raise AssetSyncError("\n".join(parser.errors))
    return parser


def apply_replacements(source: str, replacements) -> str:
    for start, end, value, _path in sorted(replacements, reverse=True):
        source = source[:start] + value + source[end:]
    return source


def write_atomic(path: Path, original: bytes, updated: bytes):
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(prefix=".index-assets-", suffix=".tmp", dir=path.parent, delete=False) as stream:
            temporary = Path(stream.name)
            stream.write(updated)
        os.chmod(temporary, path.stat().st_mode & 0o777)
        if path.read_bytes() != original:
            raise AssetSyncError("index.html changed during synchronization; no update was applied")
        os.replace(temporary, path)
    finally:
        if temporary is not None and temporary.exists():
            temporary.unlink()


def main(argv=None) -> int:
    argument_parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    argument_parser.add_argument("--check", action="store_true", help="report outdated versions without writing; exit 1 if updates are needed")
    arguments = argument_parser.parse_args(argv)
    root = Path(__file__).resolve().parent.parent
    index = root / "index.html"
    try:
        if not index.resolve().is_relative_to(root):
            raise AssetSyncError("index.html must be inside this project")
        original = index.read_bytes()
        source = original.decode("utf-8")
        plan = build_plan(source, root)
        changed = len(plan.replacements)
        if arguments.check:
            if changed:
                print(f"OUTDATED: {changed} of {plan.asset_count} local JS/CSS URLs need content hashes; index.html was not changed.")
                for path in list(dict.fromkeys(change[3] for change in plan.replacements))[:20]:
                    print("  " + path)
                return 1
            print(f"OK: all {plan.asset_count} local JS/CSS URLs match their content hashes; no files written.")
            return 0
        if changed:
            updated = apply_replacements(source, plan.replacements).encode("utf-8")
            write_atomic(index, original, updated)
        print(f"{'UPDATED' if changed else 'UNCHANGED'}: {changed} of {plan.asset_count} local JS/CSS URLs; index.html only.")
        return 0
    except (OSError, UnicodeError, AssetSyncError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
