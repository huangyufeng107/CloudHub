#!/usr/bin/env python3
"""Location-only reading views for registered migration defects; no source rewrite."""
from __future__ import annotations

import argparse
from collections import Counter
import hashlib
import html
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
from urllib.parse import quote, unquote, urlsplit

RECORDS = Path('memory/migrations/20261020-link-repair/links.json')
STYLE = 'body{max-width:1100px;margin:32px auto;padding:0 20px;font:15px/1.7 sans-serif;color:#263746}a{color:#176dd1}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f5f7fa;padding:20px}td,th{border:1px solid #ccd4df;padding:8px;text-align:left;overflow-wrap:anywhere}table{border-collapse:collapse;width:100%}code{overflow-wrap:anywhere}'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None


def inside(project, value, allow_directory=False):
    if not isinstance(value, str) or not value or '\\' in value:
        raise ValueError('Invalid migration path')
    raw = project / value
    if Path(value).is_absolute() or any(p.is_symlink() for p in [raw, *raw.parents]):
        raise ValueError('Migration path must be plain and project relative: ' + value)
    target = raw.resolve()
    if not target.is_relative_to(project) or not (target.is_file() or allow_directory and target.is_dir()):
        raise ValueError('Migration target unavailable: ' + value)
    return target


def load_records(project):
    project = Path(project).resolve()
    path = project / RECORDS
    if not path.exists():
        return []
    data = json.loads(path.read_text(encoding='utf-8'))
    if data.get('schema') != 'migration-link-repair@1' or not isinstance(data.get('rows'), list):
        raise ValueError('Invalid migration link records')
    rows = data['rows']
    if len({r['id'] for r in rows}) != len(rows):
        raise ValueError('Duplicate migration record id')
    for row in rows:
        source = inside(project, row['source'])
        inside(project, row['target'], allow_directory=True)
        if row['mode'] not in {'active', 'preserved'}:
            raise ValueError('Invalid migration repair mode')
        if row['mode'] == 'preserved' and digest(source) != row['source_sha256']:
            raise ValueError('Protected source changed: ' + row['source'])
    counts = Counter((r['source'], r['old_href'], r['new_href'], r['mode']) for r in rows)
    for (source, old, new, mode), count in counts.items():
        text = inside(project, source).read_text(encoding='utf-8')
        expected = old if mode == 'preserved' else new
        if text.count(expected) < count:
            raise ValueError('Registered coordinate missing or stale: ' + source + ' ' + expected)
        if mode == 'active' and old != new and old in text:
            raise ValueError('Old active coordinate reintroduced: ' + source + ' ' + old)
    return rows


def render_linked_text(text, source_rel, rows, href_for_target):
    """Escape source text and activate only explicitly registered Markdown links."""
    mapping = {}
    for row in rows:
        if row['source'] == source_rel:
            mapping[row['old_href']] = row['target']
            mapping[row['new_href']] = row['target']
    result, position = [], 0
    for match in re.finditer(r'\[([^\]\n]+)\]\(([^)\n]+)\)', text):
        target = mapping.get(match.group(2))
        if target is None:
            continue
        result.append(html.escape(text[position:match.start()]))
        result.append('<a href="' + html.escape(href_for_target(target), quote=True) + '">' + html.escape(match.group(1)) + '</a>')
        position = match.end()
    result.append(html.escape(text[position:]))
    return ''.join(result)


def page(title, body):
    return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + html.escape(title) + '</title><style>' + STYLE + '</style><body>' + body + '</body></html>\n'


def view_path(source):
    return RECORDS.parent / 'read' / (source + '.html')


def relative_href(target, view):
    return quote(os.path.relpath(target, view.parent).replace(os.sep, '/') + ('/' if target.is_dir() else ''), safe='/._-')


def generate_views(project):
    project = Path(project).resolve()
    rows = load_records(project)
    if not rows:
        raise ValueError('No migration records available')
    directory = project / RECORDS.parent
    directory.mkdir(parents=True, exist_ok=True)
    preserved = {r['source'] for r in rows if r['mode'] == 'preserved'}
    views, manifest_rows = [], []
    for source_rel in sorted({r['source'] for r in rows}):
        source = inside(project, source_rel)
        view = project / view_path(source_rel)
        relevant = [r for r in rows if r['source'] == source_rel]
        def href(target):
            path = project / view_path(target) if target in preserved else inside(project, target, allow_directory=True)
            return relative_href(path, view)
        links = []
        for row in relevant:
            target = inside(project, row['target'], allow_directory=True)
            links.append('<li id="' + row['id'] + '"><code>' + html.escape(row['old_href']) + '</code> → <a href="' + html.escape(href(row['target']), quote=True) + '">' + html.escape(row['target']) + '</a> ' + html.escape(row.get('reason', '')) + '</li>')
            manifest_rows.append({**row, 'view':view.relative_to(project).as_posix(), 'source_current_sha256':digest(source), 'target_sha256':digest(target), 'resolved_href':href(row['target'])})
        body = '<p><a href="' + relative_href(directory / 'index.html', view) + '">返回迁移定位表</a> · <a download href="' + relative_href(source, view) + '">下载原件</a></p><h1>' + html.escape(source_rel) + '</h1><p>技术派生阅读视图，仅修复下列迁移坐标。原件 SHA256：<code>' + digest(source) + '</code>。原件和业务审批保持原记录；未登记的历史坐标原文显示，不代表已验证。</p><ul>' + ''.join(links) + '</ul><pre>' + render_linked_text(source.read_text(encoding='utf-8'), source_rel, rows, href) + '</pre>'
        view.parent.mkdir(parents=True, exist_ok=True)
        view.write_text(page(source_rel, body), encoding='utf-8')
        views.append(view.relative_to(project).as_posix())
    table = []
    for row in manifest_rows:
        view = project / row['view']
        target = project / view_path(row['target']) if row['target'] in preserved else inside(project, row['target'], allow_directory=True)
        table.append('<tr><td>' + row['id'] + '</td><td><a href="' + relative_href(view, directory / 'index.html') + '#' + row['id'] + '">' + html.escape(row['source']) + ':' + str(row['line']) + '</a></td><td><code>' + html.escape(row['old_href']) + '</code></td><td><a href="' + relative_href(target, directory / 'index.html') + '">' + html.escape(row['target']) + '</a></td><td>' + ('保留原件，派生阅读定位' if row['mode'] == 'preserved' else '活跃坐标已修正') + '；' + html.escape(row.get('reason', '')) + '</td></tr>')
    body = '<p><a href="' + relative_href(project / 'index.html', directory / 'index.html') + '">返回版本总览</a></p><h1>2026-10-20 迁移资料定位表</h1><p>登记' + str(len(rows)) + '处迁移及历史阅读坐标。源文件和新目标均使用已校正定位的阅读入口；原件下载与摘要可追溯。历史原件内的旧坐标仍按原字节保留，逐项计入下表，没有从扫描中排除。此表不授予业务、开发或发布批准。</p><table><tr><th>编号</th><th>源文件与原行</th><th>旧坐标</th><th>新目标</th><th>处理</th></tr>' + ''.join(table) + '</table>'
    (directory / 'index.html').write_text(page('迁移资料定位表', body), encoding='utf-8')
    result = {'schema':'migration-link-repair-view@1', 'authority':'location_only', 'rows':manifest_rows, 'views':views}
    (directory / 'view-manifest.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return verify(project)


def verify(project):
    project = Path(project).resolve()
    rows = load_records(project)
    manifest = json.loads((project / RECORDS.parent / 'view-manifest.json').read_text(encoding='utf-8'))
    if [r['id'] for r in manifest['rows']] != [r['id'] for r in sorted(rows, key=lambda r:(r['source'], r['id']))]:
        if {r['id'] for r in manifest['rows']} != {r['id'] for r in rows}:
            raise ValueError('Migration view records differ')
    class Links(HTMLParser):
        def __init__(self): super().__init__(); self.hrefs=[]; self.links=[]
        def handle_starttag(self, tag, attrs):
            data = dict(attrs)
            if tag == 'a' and data.get('href'):
                self.hrefs.append(data['href'])
                self.links.append((data['href'], 'download' in data))
    checked = 0
    for row in manifest['rows']:
        source = inside(project, row['source'])
        target = inside(project, row['target'], allow_directory=True)
        if digest(source) != row['source_current_sha256'] or digest(target) != row['target_sha256']:
            raise ValueError('Migration views need refresh: ' + row['source'])
        view = inside(project, row['view']); parser=Links();parser.feed(view.read_text(encoding='utf-8'))
        if row['resolved_href'] not in parser.hrefs:
            raise ValueError('Migration reading anchor missing: ' + row['id'])
        destination = (view.parent / unquote(urlsplit(row['resolved_href']).path)).resolve()
        if not destination.is_relative_to(project) or not destination.exists():
            raise ValueError('Migration reading anchor unavailable: ' + row['id'])
        checked += 1
    # Both columns and cross-document links must honor the same reading adapter.
    # Only explicit downloads may expose protected originals with legacy links.
    preserved = {r['source'] for r in rows if r['mode'] == 'preserved'}
    index = inside(project, (RECORDS.parent / 'index.html').as_posix())
    index_links = Links(); index_links.feed(index.read_text(encoding='utf-8'))
    for row in rows:
        target = project / view_path(row['target']) if row['target'] in preserved else inside(project, row['target'], allow_directory=True)
        if relative_href(target, index) not in index_links.hrefs:
            raise ValueError('Migration target bypasses reading view: ' + row['id'])
    reading_links = 0
    for name in [*manifest['views'], index.relative_to(project).as_posix()]:
        view = inside(project, name); parser = Links(); parser.feed(view.read_text(encoding='utf-8'))
        for href, download in parser.links:
            url = urlsplit(href)
            if url.scheme or url.netloc or not url.path:
                continue
            target = (view.parent / unquote(url.path)).resolve()
            if not target.is_relative_to(project) or not target.exists():
                raise ValueError('Migration reading link unavailable: ' + name + ' ' + href)
            if not download and target.relative_to(project).as_posix() in preserved:
                raise ValueError('Protected original exposed as reading link: ' + name + ' ' + href)
            reading_links += 1
    return {'status':'verified', 'registered_occurrences':checked, 'active':sum(r['mode']=='active' for r in rows), 'preserved_and_located':sum(r['mode']=='preserved' for r in rows), 'source_documents':len({r['source'] for r in rows}), 'reading_links':reading_links}


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['refresh','verify'])
    parser.add_argument('project_root')
    args=parser.parse_args()
    print(json.dumps(generate_views(args.project_root) if args.command=='refresh' else verify(args.project_root), ensure_ascii=False, indent=2))
