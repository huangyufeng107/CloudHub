#!/usr/bin/env python3
"""Export one version as a local, view-only archive. Never grants Loop authority."""
from __future__ import annotations

import argparse
import copy
import hashlib
import html
import importlib.util
from html.parser import HTMLParser
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import tempfile
from datetime import datetime, timezone
from urllib.parse import quote, unquote, urljoin, urlsplit

SCHEMA = 'single-version-view@1'
MANIFEST = 'view-manifest.json'
EXCLUDED_DIRS = {'.git', 'node_modules', 'tools', '__pycache__', '.playwright-cli', '.pytest_cache', 'playwright-report', 'test-results'}
EXCLUDED_FILES = {'.DS_Store'}
RESERVED_OUTPUTS = {MANIFEST, 'index.html', 'README.md', '版本清单.json', '版本清单.js', 'export-metadata.json', '.nojekyll'}
STYLE = "body{max-width:1080px;margin:40px auto;padding:0 24px;color:#263746;background:#f4f6f8;font:15px/1.7 -apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif}a{color:#176dd1}h1{font-size:27px}section,pre{background:#fff;padding:20px;border:1px solid #dce3eb;border-radius:8px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.8 ui-monospace,monospace}li{margin:8px 0}.note{color:#657281}"

class ExportError(RuntimeError):
    pass


def sha(raw: bytes) -> str:
    return hashlib.sha256(raw).hexdigest()


def write_json(path: Path, value: object) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def plain_path(raw: str | Path) -> Path:
    path = Path(raw).expanduser().absolute()
    for component in [path, *path.parents]:
        if component.is_symlink():
            raise ExportError('Symbolic-link path is forbidden: ' + str(component))
    return path.resolve()


def segment(value: str) -> str:
    if not isinstance(value, str) or not value or value in {'.', '..'} or value != value.strip() or value.endswith('.') or re.search(r'[/\\:\x00-\x1f]', value):
        raise ExportError('Invalid version directory')
    return value


def relative_file(value: str) -> PurePosixPath:
    if not isinstance(value, str) or '\\' in value or '\x00' in value:
        raise ExportError('Invalid relative path')
    path = PurePosixPath(value)
    if path.is_absolute() or not path.parts or any(x in {'.', '..'} for x in path.parts):
        raise ExportError('Relative path escapes the package')
    return path


def support_layout(project: Path) -> dict[str, str]:
    """Read the physical support directories; legacy projects keep root outputs."""
    result = {'public_directory': '.', 'tools_directory': 'tools'}
    registry = project / 'memory/path-relocations.json'
    if not registry.is_file():
        return result
    if registry.is_symlink():
        raise ExportError('Linked support layout registry is forbidden')
    data = json.loads(registry.read_text(encoding='utf-8'))
    layout = data.get('support_layout')
    if layout is None:
        return result
    if not isinstance(layout, dict) or layout.get('schema') != 'project-support-layout@1':
        raise ExportError('Invalid support layout')
    expected = {'public_directory': 'memory/public', 'tools_directory': 'memory/tools'}
    for key, value in expected.items():
        if layout.get(key) != value:
            raise ExportError('Unsupported support directory: ' + key)
        candidate = project / value
        if any(path.is_symlink() for path in [candidate, *candidate.parents]):
            raise ExportError('Linked support directory is forbidden')
    result.update(expected)
    return result


def public_index_path(project: Path) -> Path:
    return project / support_layout(project)['public_directory'] / '版本清单.json'


def check_runtime_dependencies(output: Path, label: str, entrypoint: str) -> dict:
    """Validate shipped view assets, without executing historical source material."""
    errors, external, historical = [], set(), []
    checked = 0
    pending = [output / 'index.html', output / '阅读/index.html', output / 'prototype/index.html', output / entrypoint]
    seen = set()
    class Links(HTMLParser):
        def __init__(self):
            super().__init__()
            self.links = []
        def handle_starttag(self, tag, attrs):
            attrs = dict(attrs)
            if tag in {'script', 'img', 'iframe', 'audio', 'video', 'source', 'embed', 'input'} and attrs.get('src'):
                self.links.append((tag, attrs['src'], True, True))
            if tag == 'object' and attrs.get('data'):
                self.links.append((tag, attrs['data'], True, True))
            if tag in {'link', 'a'} and attrs.get('href'):
                self.links.append((tag, attrs['href'], tag == 'link', 'download' not in attrs))
    def check(source, raw, required, frozen=False, follow=True):
        nonlocal checked
        raw = raw.strip()
        if not raw or raw.startswith('#'):
            return
        try:
            parts = urlsplit(urljoin(source.as_uri(), raw))
        except ValueError:
            errors.append({'file':source.relative_to(output).as_posix(), 'href':raw, 'reason':'invalid_url'})
            return
        if parts.scheme in {'http', 'https'}:
            if required:
                external.add(parts.geturl())
            return
        if parts.scheme in {'data', 'blob', 'about', 'mailto', 'tel', 'javascript'}:
            return
        raw_target = Path(unquote(parts.path))
        target = raw_target.resolve(strict=False)
        linked = any(component.is_symlink() for component in [raw_target, *raw_target.parents])
        inside = parts.scheme == 'file' and not parts.netloc and not linked and target.is_relative_to(output)
        valid = inside and (target.is_file() if required else target.exists())
        checked += 1
        if not valid:
            record = {'file':source.relative_to(output).as_posix(), 'href':raw, 'reason':'missing' if inside else 'outside_package'}
            # Standard frozen HTML retains original anchors, and its immutable
            # guard blocks non-snapshot navigation. Resources must still exist.
            if frozen and not required:
                historical.append(record)
            else:
                errors.append(record)
        elif follow and target.suffix.lower() in {'.html', '.htm', '.css'}:
            pending.append(target)
    prototype = (output / entrypoint).parent
    for relative in ['version-history.html', 'flowcharts/business-process.html', 'flowcharts/sequence-interaction.html', 'related-systems/index.html']:
        candidate = prototype / relative
        if candidate.is_file():
            pending.append(candidate)
    workflow = output / label / 'prototype/config/workflow.json'
    include_doc = False
    if workflow.is_file():
        value = json.loads(workflow.read_text(encoding='utf-8'))
        include_doc = value.get('currentIteration', {}).get('requestedDeliverables', {}).get('interactionDoc') is True
    else:
        frozen = frozen_configuration(prototype)
        include_doc = bool(frozen and frozen.get('includeInteractionDoc') is True)
    if include_doc:
        check(prototype / 'index.html', 'docs/interaction.html', True)
    while pending:
        source = pending.pop().resolve()
        if source in seen:
            continue
        seen.add(source)
        if source.suffix.lower() in {'.html', '.htm'}:
            text = source.read_text(encoding='utf-8', errors='replace')
            parser = Links()
            parser.feed(text)
            for _, raw, required, follow in parser.links:
                check(source, raw, required, 'HistorySnapshot' in text, follow)
        elif source.suffix.lower() == '.css':
            css = re.sub(r'/\*.*?\*/', '', source.read_text(encoding='utf-8', errors='replace'), flags=re.S)
            urls = re.findall(r'url\(\s*[\"\']?([^\"\')]+)', css, flags=re.I)
            urls += re.findall(r'@import\s+[\"\']([^\"\']+)', css, flags=re.I)
            for raw in urls:
                check(source, raw, True)
    if errors:
        raise ExportError('Local view dependency unavailable: ' + json.dumps(errors[:30], ensure_ascii=False))
    retained_html = {path.resolve() for path in (output / label).rglob('*.html') if path.is_file()}
    unconfigured = sorted(path.relative_to(output).as_posix() for path in retained_html - seen)
    return {'checked_local_references':checked, 'checked_html_css_files':len(seen), 'missing_runtime_references':0, 'external_runtime_resources':sorted(external), 'preserved_guarded_historical_navigation':historical, 'retained_unconfigured_html_count':len(unconfigured), 'retained_unconfigured_html_examples':unconfigured[:40], 'scope':'Configured prototype views, requested optional interaction document, reading entrypoints and their reachable local HTML/CSS resources. Unconfigured historical HTML is preserved as source, not promoted to a current runtime view. No JavaScript execution or network fetch.'}


def ensure_tree_plain(root: Path) -> None:
    if root.is_symlink():
        raise ExportError('Symbolic-link source root is forbidden: ' + str(root))
    for base, dirs, files in os.walk(root, followlinks=False):
        for name in dirs + files:
            if (Path(base) / name).is_symlink():
                raise ExportError('Symbolic-link content is forbidden: ' + str((Path(base) / name).relative_to(root)))


def copy_version(source: Path, target: Path, frozen: bool = False) -> None:
    ensure_tree_plain(source)
    def ignore(directory: str, names: list[str]) -> set[str]:
        if frozen:
            return set()
        return {name for name in names if name in EXCLUDED_DIRS or name in EXCLUDED_FILES or name.endswith('.pyc')}
    shutil.copytree(source, target, copy_function=shutil.copy2, ignore=ignore)


def files(root: Path) -> dict[str, dict]:
    result = {}
    for path in sorted(root.rglob('*')):
        if path.is_symlink():
            raise ExportError('Symbolic-link output is forbidden')
        if path.is_file():
            raw = path.read_bytes()
            result[path.relative_to(root).as_posix()] = {'sha256': sha(raw), 'bytes': len(raw)}
    return result


def frozen_configuration(prototype: Path) -> dict | None:
    entry = prototype / 'index.html'
    if not entry.is_file():
        return None
    text = entry.read_text(encoding='utf-8', errors='replace')
    if 'HistorySnapshot' not in text:
        return None
    match = re.search(r'\bconst\s+config\s*=\s*', text)
    if match:
        try:
            value, _ = json.JSONDecoder().raw_decode(text[match.end():])
            if value.get('snapshotId') and value.get('returnHref'):
                return value
        except (ValueError, TypeError):
            pass
    raise ExportError('Frozen historical view has no supported immutable configuration')


def local_href(raw: object, label: str, output: Path) -> str | None:
    if not isinstance(raw, str) or not raw.strip():
        return None
    decoded = raw.strip()
    try:
        for _ in range(4):
            again = unquote(decoded)
            if again == decoded:
                break
            decoded = again
        parts = urlsplit(decoded)
        if parts.scheme or parts.netloc or '\\' in decoded or re.search(r'[\x00-\x1f]', decoded):
            return None
        path = relative_file(parts.path)
    except (ValueError, ExportError):
        return None
    if path.parts[0] != label:
        return None
    target = output / Path(path)
    if not target.exists():
        return None
    return quote(path.as_posix(), safe='/._-') + ('?' + parts.query if parts.query else '') + ('#' + parts.fragment if parts.fragment else '')


def scoped_projection(index: dict, version: dict, label: str, output: Path, entrypoint: str) -> dict:
    selected = copy.deepcopy(version)
    selected['working_href'] = entrypoint
    for change in selected.get('changes', []):
        pages = []
        for page in change.get('public_pages', []):
            href = local_href(page.get('href'), label, output)
            if href:
                pages.append({**page, 'href': href})
        change['public_pages'] = pages
    snapshots = []
    for snapshot in selected.get('snapshots', []):
        href = local_href(snapshot.get('href'), label, output)
        if href:
            snapshots.append({**snapshot, 'href': href})
    selected['snapshots'] = snapshots
    if 'open_items_href' in selected:
        href = local_href(selected['open_items_href'], label, output)
        if href:
            selected['open_items_href'] = href
        else:
            selected.pop('open_items_href', None)
    result = {key: copy.deepcopy(index[key]) for key in ('schema', 'project') if key in index}
    result.update({'generated_at': datetime.now(timezone.utc).isoformat(), 'current_version_id': selected['version_id'], 'versions': [selected]})
    result['content_id'] = sha(json.dumps(result, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode())
    return result


def projection_script(index: dict, project_root_relative: str = './') -> str:
    encoded = json.dumps(json.dumps(index, ensure_ascii=False, separators=(',', ':')), ensure_ascii=False).replace('<', '\\u003c')
    return "/* View-only display projection; no approval or execution authority. */\n(() => {\n'use strict';\nconst script=document.currentScript;\nif(!script||!script.hasAttribute('data-project-version-index'))throw new Error('INVALID_PROJECT_INDEX_SCRIPT');\nconst source=new URL(script.src);\nfunction freeze(value){if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}\nconst data=JSON.parse(" + encoded + ");\nObject.defineProperty(window,'ProjectVersionIndex',{value:freeze({schema:'project-version-script@1',data,content_id:data.content_id,projectRoot:new URL(" + json.dumps(project_root_relative) + ",source).href}),writable:false,configurable:false});\n})();\n"


def write_public_projection(output: Path, index: dict, public_directory: str = '.') -> None:
    """Write one canonical pair matching the copied prototype references."""
    directory = output / public_directory
    write_json(directory / '版本清单.json', index)
    directory.mkdir(parents=True, exist_ok=True)
    project_root_relative = os.path.relpath(output, directory).replace(os.sep, '/') + '/'
    (directory / '版本清单.js').write_text(projection_script(index, project_root_relative), encoding='utf-8')


def page(title: str, body: str) -> str:
    return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + html.escape(title) + '</title><style>' + STYLE + '</style><body>' + body + '</body></html>\n'


def migration_rows(project: Path, label: str) -> tuple[list[dict], object | None]:
    registry = project / 'memory/migrations/20261020-link-repair/links.json'
    if not registry.is_file():
        return [], None
    helper_path = project / support_layout(project)['tools_directory'] / 'migration_links.py'
    if not helper_path.is_file() or helper_path.is_symlink():
        raise ExportError('Migration link helper unavailable')
    spec = importlib.util.spec_from_file_location('view_migration_links', helper_path)
    helper = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(helper)
    rows = helper.load_records(project)
    if isinstance(rows, dict):
        rows = rows['rows']
    return rows, helper


def packaged_source(output: Path, source: str) -> Path | None:
    relative = Path(relative_file(source))
    for candidate in (output / relative, output / '关联资料' / relative):
        if candidate.is_file():
            if any(p.is_symlink() for p in [candidate, *candidate.parents]):
                raise ExportError('Linked migration source in export')
            return candidate
    return None


def prepare_migration_links(project: Path, output: Path, label: str, catalog: list[dict]) -> tuple[list[dict], dict[str, str]]:
    """Close over registered links in every source copied into the package."""
    destinations, associated_versions, selected = {}, set(), {}

    def copy_target(row):
        relative = relative_file(row['target'])
        source = project / Path(relative)
        if not source.is_file() or any(p.is_symlink() for p in [source, *source.parents]):
            raise ExportError('Migration target unavailable or linked: ' + str(relative))
        if relative.parts[0] == label:
            target = output / Path(relative)
            if not target.is_file() or sha(target.read_bytes()) != sha(source.read_bytes()):
                raise ExportError('Selected-version migration target differs from source')
        else:
            target = output / '关联资料' / Path(relative)
            target.parent.mkdir(parents=True, exist_ok=True)
            if len(relative.parts) == 3 and relative.parts[1:] == ('prototype', 'index.html'):
                prototype_target = target.parent
                if not target.exists():
                    # A runnable linked prototype needs its complete local asset
                    # tree, not only an index that would hide missing resources.
                    # A previous closure edge may have copied a README into the
                    # same directory. Merge only equal originals; never overwrite
                    # a conflicting prior copy or introduce source symlinks.
                    ensure_tree_plain(source.parent)
                    for existing in prototype_target.rglob('*'):
                        if existing.is_file():
                            original = source.parent / existing.relative_to(prototype_target)
                            if not original.is_file() or existing.read_bytes() != original.read_bytes():
                                raise ExportError('Associated prototype conflicts with copied document')
                    def ignore(directory, names):
                        return {name for name in names if name in EXCLUDED_DIRS or name in EXCLUDED_FILES or name.endswith('.pyc')}
                    shutil.copytree(source.parent, prototype_target, dirs_exist_ok=True, copy_function=shutil.copy2, ignore=ignore)
                associated_versions.add(relative.parts[0])
            if target.exists() and target.read_bytes() != source.read_bytes():
                raise ExportError('Conflicting associated document')
            if not target.exists():
                shutil.copy2(source, target)
        destinations[row['target']] = target.relative_to(output).as_posix()

    while True:
        fresh = []
        for row in catalog:
            source = packaged_source(output, row['source'])
            if source is not None and row['id'] not in selected:
                selected[row['id']] = {**row, 'package_source':source.relative_to(output).as_posix()}
                fresh.append(row)
        if not fresh:
            break
        for row in fresh:
            copy_target(row)

    rows = [selected[row['id']] for row in catalog if row['id'] in selected]
    source_names = {row['source'] for row in rows}
    for canonical, package_target in destinations.items():
        target = output / package_target
        parts = target.relative_to(output).parts
        if canonical not in source_names and target.suffix.lower() == '.md' and (parts[0] == '关联资料' or len(parts) < 2 or parts[1] not in {'需求', '开发交付包'}):
            view = target.with_name(target.name + '.html')
            raw = quote(os.path.relpath(target, view.parent).replace(os.sep, '/'), safe='/._-')
            body = '<p><a href="' + raw + '" download>下载原始 Markdown</a></p><p class="note">关联资料的派生阅读视图；原文与摘要保留。其他文内历史坐标按原文显示，未声明为可用跳转。</p><pre>' + html.escape(target.read_text(encoding='utf-8', errors='replace')) + '</pre>'
            view.write_text(page(canonical, body), encoding='utf-8')
    if associated_versions:
        associated = output / '关联资料'
        index = json.loads(public_index_path(project).read_text(encoding='utf-8'))
        versions = []
        for selected in index['versions']:
            if selected.get('label') in associated_versions:
                versions.extend(scoped_projection(index, selected, selected['label'], associated, selected['label'] + '/prototype/index.html')['versions'])
        projection = {key:copy.deepcopy(index[key]) for key in ('schema', 'project') if key in index}
        projection.update({'generated_at':datetime.now(timezone.utc).isoformat(), 'current_version_id':versions[0]['version_id'], 'versions':versions})
        projection['content_id'] = sha(json.dumps(projection, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode())
        write_public_projection(associated, projection, support_layout(project)['public_directory'])
        links = ''.join('<li><a href="' + quote(v + '/prototype/index.html', safe='/._-') + '">' + html.escape(v) + ' 原型关联查看</a></li>' for v in sorted(associated_versions))
        (associated / 'index.html').write_text(page('关联原型查看', '<p><a href="../index.html">返回导出包总览</a></p><p class="note">原型原字节和本地资源的只读副本；展示已有状态，不授予审批或执行权。</p><ul>' + links + '</ul>'), encoding='utf-8')
        (associated / 'prototype').mkdir(exist_ok=True)
        (associated / 'prototype/index.html').write_text(page('返回关联资料', '<p><a href="../index.html">返回关联资料</a></p>'), encoding='utf-8')
    return rows, destinations


def migration_click_target(output: Path, target: str, destinations: dict[str, str], source_names: set[str] | None = None) -> Path:
    raw = output / destinations[target]
    canonical_view = output / '阅读' / (target + '.html')
    if target in (source_names or set()) or canonical_view.is_file():
        return canonical_view
    reading_view = output / '阅读' / (destinations[target] + '.html')
    if reading_view.is_file():
        return reading_view
    if raw.suffix.lower() == '.md':
        parts = Path(destinations[target]).parts
        if parts[0] == '关联资料' or len(parts) < 2 or parts[1] not in {'需求', '开发交付包'}:
            return raw.with_name(raw.name + '.html')
        candidate = output / '阅读' / (destinations[target] + '.html')
        return candidate
    return raw


def additional_migration_views(output: Path, rows: list[dict], destinations: dict[str, str], helper: object) -> None:
    """Every registered source has a safe reading page, including frozen HTML."""
    for source_rel in dict.fromkeys(row['source'] for row in rows):
        package_source = next(row['package_source'] for row in rows if row['source'] == source_rel)
        source = output / Path(relative_file(package_source))
        view = output / '阅读' / (source_rel + '.html')
        matching = [row for row in rows if row['source'] == source_rel]
        def href_for_target(target):
            click = migration_click_target(output, target, destinations, {row['source'] for row in rows})
            return quote(os.path.relpath(click, view.parent).replace(os.sep, '/'), safe='/._-')
        # Ensure the target reading view path is deterministic before all extra
        # pages exist, so a linked prototype README also uses its reading page.
        def declared_href(target):
            target_source = target if target in {row['source'] for row in rows} else None
            if target_source:
                click = output / '阅读' / (target_source + '.html')
                return quote(os.path.relpath(click, view.parent).replace(os.sep, '/'), safe='/._-')
            return href_for_target(target)
        if not view.exists():
            raw = quote(os.path.relpath(source, view.parent).replace(os.sep, '/'), safe='/._-')
            text = source.read_text(encoding='utf-8', errors='replace')
            linked = helper.render_linked_text(text, source_rel, rows, declared_href) if source.suffix.lower() == '.md' else html.escape(text)
            view.parent.mkdir(parents=True, exist_ok=True)
            view.write_text(page(source_rel, '<p><a href="' + raw + '" download>下载原件</a></p><p class="note">迁移派生阅读视图；HTML 原件仅显示文本，不执行脚本。历史原件保持字节。</p><pre>' + linked + '</pre>'), encoding='utf-8')
        anchors = '<section><h2>本页登记的迁移路径定位</h2><ul>'
        for row in matching:
            anchors += '<li>' + html.escape(str(row['id'])) + ' · <a href="' + declared_href(row['target']) + '">' + html.escape(row['target']) + '</a></li>'
        anchors += '</ul></section>'
        view.write_text(view.read_text(encoding='utf-8').replace('</body>', anchors + '</body>'), encoding='utf-8')


def write_migration_links(project: Path, output: Path, rows: list[dict], destinations: dict[str, str], catalog: list[dict]) -> None:
    records, body = [], ['<p><a href="index.html">返回资料索引</a></p><h1>迁移路径定位</h1><p class="note">技术定位，不改变历史审批或来源字节。跨版本资料为最小只读副本。</p><ul>']
    for row in rows:
        source = output / Path(relative_file(row['package_source']))
        view = output / '阅读' / (row['source'] + '.html')
        target = output / destinations[row['target']]
        click = migration_click_target(output, row['target'], destinations)
        if not source.is_file() or not view.is_file() or not click.is_file():
            raise ExportError('Migration source, target, or reading view missing')
        source_sha = sha(source.read_bytes())
        if row['mode'] == 'preserved' and source_sha != row.get('source_sha256'):
            raise ExportError('Protected migration source changed')
        href = quote(os.path.relpath(click, view.parent).replace(os.sep, '/'), safe='/._-')
        record = {**row, 'view': view.relative_to(output).as_posix(), 'package_target': target.relative_to(output).as_posix(), 'click_target': click.relative_to(output).as_posix(), 'anchor_href': href, 'target_sha256':sha(target.read_bytes()), 'source_sha256':source_sha}
        records.append(record)
        located = quote(os.path.relpath(click, output / '阅读').replace(os.sep, '/'), safe='/._-')
        origin = quote(os.path.relpath(view, output / '阅读').replace(os.sep, '/'), safe='/._-')
        body.append('<li>' + html.escape(str(row['id'])) + ' · <a href="' + origin + '">' + html.escape(row['source']) + ':' + str(row.get('line', '')) + '</a> · <a href="' + located + '">' + html.escape(row['target']) + '</a></li>')
    body.append('</ul>')
    (output / '阅读/迁移定位.html').write_text(page('迁移路径定位', ''.join(body)), encoding='utf-8')
    write_json(output / 'export-migration-links.json', {'schema':'migration-link-export@1', 'authority':'view_only', 'catalog':catalog, 'closure_source_count':len({row['source'] for row in rows}), 'rows':records})


def verify_migration_links(root: Path) -> int:
    registry = root / 'export-migration-links.json'
    if not registry.is_file():
        return 0
    record = json.loads(registry.read_text(encoding='utf-8'))
    if record.get('schema') != 'migration-link-export@1' or not isinstance(record.get('rows'), list):
        raise ExportError('Invalid exported migration link records')
    if 'catalog' in record:
        catalog = record['catalog']
        expected = {row['id']:row for row in catalog if packaged_source(root, row['source']) is not None}
        actual = {row['id']:row for row in record['rows']}
        if len(actual) != len(record['rows']) or set(expected) != set(actual):
            raise ExportError('Exported migration source closure is incomplete')
        for identity, original in expected.items():
            row = actual[identity]
            if any(row.get(key) != original.get(key) for key in ('source', 'target', 'mode', 'old_href', 'new_href')):
                raise ExportError('Exported migration closure record differs from catalog')
            source = packaged_source(root, original['source'])
            if row.get('package_source') != source.relative_to(root).as_posix():
                raise ExportError('Exported migration package source differs')
            if original['mode'] == 'preserved' and sha(source.read_bytes()) != original['source_sha256']:
                raise ExportError('Exported closure protected source changed')
    class Anchors(HTMLParser):
        def __init__(self):
            super().__init__()
            self.hrefs = []
        def handle_starttag(self, tag, attrs):
            if tag == 'a' and dict(attrs).get('href'):
                self.hrefs.append(dict(attrs)['href'])
    for row in record['rows']:
        source = root / Path(relative_file(row.get('package_source', row['source'])))
        view, target, click = [root / Path(relative_file(row[key])) for key in ('view', 'package_target', 'click_target')]
        for path in (source, view, target, click):
            if not path.is_file() or any(p.is_symlink() for p in [path, *path.parents]):
                raise ExportError('Exported migration file unavailable')
        if sha(target.read_bytes()) != row['target_sha256']:
            raise ExportError('Exported migration target digest changed')
        if row['mode'] == 'preserved' and sha(source.read_bytes()) != row['source_sha256']:
            raise ExportError('Exported protected source digest changed')
        parser = Anchors()
        parser.feed(view.read_text(encoding='utf-8'))
        href = row['anchor_href']
        parsed = urlsplit(urljoin(view.as_uri(), href))
        if href not in parser.hrefs or parsed.scheme != 'file' or parsed.netloc or Path(unquote(parsed.path)).resolve() != click.resolve():
            raise ExportError('Exported migration anchor missing or points to wrong file')
    return len(record['rows'])


def reading_index(output: Path, label: str, exported_version: Path, rows: list[dict] | None = None, destinations: dict[str, str] | None = None, helper: object | None = None) -> tuple[str, int]:
    rows, destinations = rows or [], destinations or {}
    entries = []
    count = 0
    for area in ('需求', '开发交付包'):
        directory = exported_version / area
        if not directory.is_dir():
            continue
        group = []
        for source in sorted(directory.rglob('*')):
            if not source.is_file() or source.suffix.lower() not in {'.md', '.html', '.htm', '.pdf', '.xlsx', '.csv'}:
                continue
            rel = source.relative_to(output).as_posix()
            display = source.relative_to(directory).as_posix()
            html_source = source.suffix.lower() in {'.html', '.htm'} and source.relative_to(directory).parts[:2] != ('分析工作区', 'outputs')
            if source.suffix.lower() == '.md' or html_source:
                view = output / '阅读' / (rel + '.html')
                back = os.path.relpath(output / '阅读/index.html', view.parent).replace(os.sep, '/')
                raw_link = os.path.relpath(source, view.parent).replace(os.sep, '/')
                view.parent.mkdir(parents=True, exist_ok=True)
                text = source.read_text(encoding='utf-8', errors='replace')
                note = ''
                raw_attribute = ''
                raw_label = '原始 Markdown'
                if html_source:
                    class VisibleText(HTMLParser):
                        def __init__(self):
                            super().__init__()
                            self.parts, self.hidden = [], 0
                        def handle_starttag(self, tag, attrs):
                            if tag in {'script', 'style', 'noscript'}:
                                self.hidden += 1
                            if tag in {'p', 'div', 'br', 'tr', 'li', 'h1', 'h2', 'h3', 'h4'}:
                                self.parts.append('\n')
                            if tag in {'td', 'th'}:
                                self.parts.append(' | ')
                        def handle_endtag(self, tag):
                            if tag in {'script', 'style', 'noscript'}:
                                self.hidden = max(0, self.hidden - 1)
                            if tag in {'p', 'div', 'tr', 'li', 'h1', 'h2', 'h3', 'h4'}:
                                self.parts.append('\n')
                        def handle_data(self, data):
                            if not self.hidden:
                                self.parts.append(data)
                    visible = VisibleText()
                    visible.feed(text)
                    text = re.sub(r'\n[ \t]*\n(?:[ \t]*\n)+', '\n\n', ''.join(visible.parts)).strip()
                    note = '<p class="note">HTML 来源原件的文本阅读视图，不执行原站脚本。原件中的官网相对链接、样式和历史运行资源保持原文，未作为当前原型依赖；可下载原件追溯。</p>'
                    raw_attribute = ' download'
                    raw_label = '下载原始 HTML'
                linked = html.escape(text)
                if helper is not None and source.suffix.lower() == '.md':
                    def href_for_target(target):
                        raw = migration_click_target(output, target, destinations, {row['source'] for row in rows})
                        return quote(os.path.relpath(raw, view.parent).replace(os.sep, '/'), safe='/._-')
                    linked = helper.render_linked_text(text, rel, rows, href_for_target)
                view.write_text(page(display, '<p><a href="' + quote(back, safe='/._-') + '">返回资料索引</a> · <a' + raw_attribute + ' href="' + quote(raw_link, safe='/._-') + '">' + raw_label + '</a></p><h1>' + html.escape(display) + '</h1>' + note + '<pre>' + linked + '</pre>'), encoding='utf-8')
                rel = view.relative_to(output).as_posix()
            href = os.path.relpath(output / rel, output / '阅读').replace(os.sep, '/')
            group.append('<li><a href="' + quote(href, safe='/._-') + '">' + html.escape(display) + '</a></li>')
            count += 1
        entries.append('<h2>' + area + '</h2><section><ul>' + ''.join(group) + '</ul></section>')
    body = '<p><a href="../index.html">返回版本总览</a></p><h1>' + html.escape(label) + ' · 资料阅读索引</h1><p class="note">源资料原文保留；Markdown 阅读页按原文显示。外部 Wiki、接口服务或历史来源链接可能需要联网。此包不包含可携带的 Loop 运行环境，不授予批准或实施权限。</p>' + ('<p><a href="迁移定位.html">查看迁移路径定位</a></p>' if rows else '') + ''.join(entries)
    target = output / '阅读/index.html'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(page(label + ' · 资料阅读', body), encoding='utf-8')
    return '阅读/index.html', count


def verify_export(root: str | Path) -> dict:
    root = plain_path(root)
    manifest = json.loads((root / MANIFEST).read_text(encoding='utf-8'))
    if manifest.get('schema') != SCHEMA or manifest.get('authority') != 'view_only':
        raise ExportError('Invalid view manifest')
    expected = manifest.get('files')
    if not isinstance(expected, dict) or MANIFEST in expected:
        raise ExportError('Invalid view file list')
    actual = files(root)
    actual.pop(MANIFEST, None)
    if actual != expected:
        missing = sorted(set(expected) - set(actual))
        extra = sorted(set(actual) - set(expected))
        changed = sorted(k for k in set(actual) & set(expected) if actual[k] != expected[k])
        raise ExportError('View content changed: ' + json.dumps({'missing': missing, 'extra': extra, 'changed': changed}, ensure_ascii=False))
    verify_migration_links(root)
    return {'status': 'verified', 'authority': 'view_only', 'version_id': manifest['version_id'], 'file_count': len(actual), 'entrypoint': manifest['entrypoint']}


def export_version(project_root: str | Path, requested: str, destination: str | Path, shared_files: list[tuple[str, str]] | None = None) -> dict:
    project = plain_path(project_root)
    destination = plain_path(destination)
    if not project.is_dir():
        raise ExportError('Project root unavailable')
    if destination.exists():
        raise ExportError('New destination required; existing output is never overwritten')
    if destination == project or destination.is_relative_to(project):
        raise ExportError('Destination must be outside the source project')
    index_raw = public_index_path(project).read_bytes()
    index = json.loads(index_raw)
    if index.get('schema') != 'project-version-index@1' or not isinstance(index.get('versions'), list):
        raise ExportError('Public version index unavailable')
    candidates = [v for v in index['versions'] if requested in (v.get('version_id'), v.get('label'))]
    if len(candidates) != 1:
        raise ExportError('Version must identify exactly one registered version')
    version = candidates[0]
    label = segment(version['label'])
    source = project / label
    if not source.is_dir() or not (source / 'prototype/index.html').is_file():
        raise ExportError('Version-first source with prototype/index.html required')
    ensure_tree_plain(source)
    destination.parent.mkdir(parents=True, exist_ok=True)
    stage = Path(tempfile.mkdtemp(prefix=destination.name + '.view-staging-', dir=destination.parent))
    try:
        frozen = frozen_configuration(source / 'prototype')
        target = stage / label
        copy_version(source, target)
        # Frozen raw originals remain byte-for-byte at their shallow original
        # location. A separate five-level view preserves their historic return URL.
        entrypoint = quote(label, safe='._-') + '/prototype/index.html'
        frozen_report = None
        if frozen:
            historical_id = segment(frozen['snapshotId'])
            deep = target / '历史只读视图/snapshots' / historical_id / 'prototype'
            if deep.exists():
                if files(deep) != files(source / 'prototype'):
                    raise ExportError('Existing historical view differs from frozen originals')
            else:
                copy_version(source / 'prototype', deep, frozen=True)
            original_files = files(source / 'prototype')
            if files(target / 'prototype') != original_files or files(deep) != original_files:
                raise ExportError('Frozen original bytes were not preserved')
            entrypoint = deep.relative_to(stage).as_posix() + '/index.html'
            returning = urlsplit(urljoin((stage / entrypoint).as_uri(), frozen['returnHref']))
            if returning.scheme != 'file' or returning.netloc or Path(unquote(returning.path)) != stage / 'prototype/index.html':
                raise ExportError('Unsupported historical return depth; no immutable file was rewritten')
            frozen_report = {'snapshot_id': historical_id, 'raw_original_root': label + '/prototype', 'view_root': deep.relative_to(stage).as_posix(), 'file_count': len(original_files), 'byte_identical': True, 'raw_historical_return_preserved': True}
        shared = []
        public_directory = PurePosixPath(support_layout(project)['public_directory'])
        public_outputs = {public_directory / '版本清单.json', public_directory / '版本清单.js'}
        for source_name, target_name in shared_files or []:
            shared_source = plain_path(source_name)
            relative = relative_file(target_name)
            if relative in public_outputs or any(part in EXCLUDED_DIRS for part in relative.parts) or relative.parts[0] in {label, '阅读', 'prototype'} or relative.parts[0] in RESERVED_OUTPUTS:
                raise ExportError('Shared file target conflicts with generated output')
            if not shared_source.is_file():
                raise ExportError('Shared source file unavailable')
            target_file = stage / Path(relative)
            if target_file.exists():
                raise ExportError('Duplicate shared target')
            target_file.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(shared_source, target_file)
            shared.append({'path': relative.as_posix(), 'sha256': sha(shared_source.read_bytes())})
        projection = scoped_projection(index, version, label, stage, entrypoint)
        if frozen_report:
            for snapshot in projection['versions'][0]['snapshots']:
                if snapshot.get('snapshot_id') == frozen_report['snapshot_id']:
                    snapshot['href'] = entrypoint
            projection.pop('content_id', None)
            projection['content_id'] = sha(json.dumps(projection, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode())
        write_public_projection(stage, projection, support_layout(project)['public_directory'])
        catalog, helper = migration_rows(project, label)
        rows, destinations = prepare_migration_links(project, stage, label, catalog)
        reading, document_count = reading_index(stage, label, target, rows, destinations, helper)
        if rows:
            additional_migration_views(stage, rows, destinations, helper)
            write_migration_links(project, stage, rows, destinations, catalog)
        missing_development = not (source / '开发交付包').is_dir()
        body = '<h1>' + html.escape(label) + ' · 单版本资料查看包</h1><p class="note">仅供离线查看与追溯。展示原有状态，不生成审批、不授权开发，不包含可携带 Loop 运行时。</p><section><ul><li><a href="' + quote(entrypoint, safe='/._-%') + '">打开本版原型' + ('（冻结历史只读视图）' if frozen else '') + '</a></li><li><a href="' + quote(reading, safe='/._-') + '">查看需求与交付资料</a></li></ul></section>'
        if rows:
            body += '<p><a href="阅读/迁移定位.html">查看迁移路径定位与关联资料</a></p>'
        if missing_development:
            body += '<p>本版未提供开发交付包；本次导出未补造正式开发交付。</p>'
        if frozen:
            body += '<p class="note">原始冻结文件完整保留于本版 prototype；正式查看入口使用另存的深层只读副本，使原有返回链接回到本包总览。原文件内的历史相对路径未改写。</p>'
        (stage / 'index.html').write_text(page(label + ' · 单版本资料查看包', body), encoding='utf-8')
        (stage / 'prototype').mkdir()
        (stage / 'prototype/index.html').write_text(page('返回本版总览', '<p><a href="../index.html">返回本版总览</a></p><script>location.replace(new URL("../index.html",location.href).href)</script>'), encoding='utf-8')
        readme = '# ' + label + ' 单版本资料查看包\n\n直接双击 `index.html`。也可在此目录启动普通静态 HTTP 服务查看。\n\n这是 view-only 资料副本，不是正式 DevPack、不包含可携带 Loop 运行时，也不授予批准或执行权限。真实阶段及审批状态按导出时已有记录展示。\n\n本包默认选中 ' + version['version_id'] + '；原项目全局当前版本为 ' + str(index.get('current_version_id', '未提供')) + '。本地选中不改变原项目当前版本。\n\n资料原文和历史证据中的本机路径、外部 Wiki 或来源链接保留为历史坐标，不代表本包能执行相应维护命令。若需要继续 Loop，应回到原项目运行环境。\n\n完整性校验：使用维护环境中的 export_version_view.py verify 本包路径。清单覆盖除清单自身外的所有文件，摘要只能检验完整性，不是审批或数字签名。\n'
        (stage / 'README.md').write_text(readme, encoding='utf-8')
        (stage / '.nojekyll').write_bytes(b'')
        dependencies = check_runtime_dependencies(stage, label, entrypoint)
        metadata = {'schema': SCHEMA, 'authority': 'view_only', 'project': copy.deepcopy(index.get('project')), 'version_id': version['version_id'], 'label': label, 'exported_at': datetime.now(timezone.utc).isoformat(), 'source_public_index_sha256': sha(index_raw), 'source_current_version_id': index.get('current_version_id'), 'entrypoint': 'index.html', 'prototype_entrypoint': entrypoint, 'document_count': document_count, 'development_directory_present': not missing_development, 'formal_development_package_created': False, 'portable_loop_runtime': False, 'shared_files': shared, 'frozen': frozen_report, 'runtime_dependency_check':dependencies, 'source_reference_policy': 'Historical source coordinates remain original text; they are not portable execution references.'}
        write_json(stage / 'export-metadata.json', metadata)
        manifest = {**metadata, 'files': files(stage)}
        write_json(stage / MANIFEST, manifest)
        verify_export(stage)
        # Claim a brand-new directory exclusively. rename() alone may replace an
        # existing empty directory on POSIX during a concurrent destination race.
        destination.mkdir(exist_ok=False)
        for child in stage.iterdir():
            child.rename(destination / child.name)
        stage.rmdir()
        return {**verify_export(destination), 'destination': str(destination), 'prototype_entrypoint': entrypoint, 'frozen': frozen_report}
    except Exception:
        # A failed new staging directory is retained for diagnosis. Source and
        # pre-existing destination are never modified or removed.
        raise


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    export = sub.add_parser('export')
    export.add_argument('project_root')
    export.add_argument('--version', required=True)
    export.add_argument('--out', required=True)
    export.add_argument('--shared-file', action='append', default=[], metavar='SOURCE=PACKAGE_PATH')
    verify = sub.add_parser('verify')
    verify.add_argument('root')
    args = parser.parse_args()
    try:
        if args.command == 'verify':
            result = verify_export(args.root)
        else:
            shared = []
            for value in args.shared_file:
                if '=' not in value:
                    raise ExportError('Shared file syntax is SOURCE=PACKAGE_PATH')
                shared.append(tuple(value.split('=', 1)))
            result = export_version(args.project_root, args.version, args.out, shared)
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0
    except (ExportError, OSError, ValueError, KeyError) as error:
        print(json.dumps({'status': 'failed', 'error': str(error)}, ensure_ascii=False))
        return 2


if __name__ == '__main__':
    raise SystemExit(main())
