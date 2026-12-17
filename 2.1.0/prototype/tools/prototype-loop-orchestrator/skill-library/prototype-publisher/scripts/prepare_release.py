#!/usr/bin/env python3
"""准备预览文件和本地发布策略。所有操作均在本机完成。"""

import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import secrets
import subprocess
from tempfile import TemporaryDirectory


EXTENSIONS = {'.html', '.css', '.js', '.mjs', '.json', '.svg', '.png', '.jpg', '.jpeg',
              '.gif', '.webp', '.ico', '.woff', '.woff2'}
PRIVATE_DIRS = {'memory', 'inputs', 'tools', 'analysis-workspace', 'node_modules'}
PRIVATE_FILES = {'config/workflow.json', 'config/requirement-analysis.json',
                 'docs/prototype-releases.json'}
PUBLIC_VERSION_INDEX = 'memory/public/版本清单.js'
VERSION = re.compile(r'^[a-z0-9][a-z0-9-]{0,79}$')


def git(repository, *args):
    return subprocess.check_output(['git', '-C', str(repository), *args])


def static_paths(file_list):
    names = set(file_list.read_text(encoding='utf-8').splitlines()) - {''}
    for name in names:
        parts = name.split('/')
        path = PurePosixPath(name)
        private_directory = any(part in PRIVATE_DIRS for part in parts) and name != PUBLIC_VERSION_INDEX
        if (any(not part or part.startswith('.') for part in parts) or private_directory
                or any(ord(char) < 32 or char in '\\:' for char in name)
                or path.suffix.lower() not in EXTENSIONS or name in PRIVATE_FILES):
            raise ValueError(f'不允许发布该文件：{name!r}')
    if 'index.html' not in names:
        raise ValueError('文件清单必须包含根目录 index.html')
    return sorted(names)


def stage_release(args):
    names = static_paths(args.files)
    if not re.fullmatch(r'[0-9a-f]{40}|[0-9a-f]{64}', args.commit):
        raise ValueError('请指定完整来源提交 SHA')
    repository = args.repository.resolve()
    if git(repository, 'cat-file', '-t', args.commit).strip() != b'commit':
        raise ValueError('来源 SHA 必须对应 Git 提交')
    objects = {}
    if args.build_dir is None:
        for entry in git(repository, 'ls-tree', '-r', '-z', '--full-tree', args.commit).split(b'\0'):
            if entry:
                metadata, name = entry.split(b'\t', 1)
                mode, _, object_id = metadata.decode().split()
                if mode in {'100644', '100755'}:
                    objects[os.fsdecode(name)] = object_id
        if missing := set(names) - objects.keys():
            raise ValueError('来源提交缺少普通文件：' + ', '.join(sorted(missing)))

    output = args.output.resolve()
    if output.exists():
        raise ValueError('输出目录已存在，请使用新的目录')
    build = args.build_dir.resolve(strict=True) if args.build_dir else None
    with TemporaryDirectory(dir=output.parent) as work:
        stage = Path(work) / 'release'
        manifest = []
        for name in names:
            if build is not None:
                file = build / name
                if file.resolve(strict=True) != file or not file.is_file():
                    raise ValueError(f'构建文件必须为普通文件：{name}')
                data = file.read_bytes()
            else:
                data = git(repository, 'cat-file', 'blob', objects[name])
            dest = stage / 'files' / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
            manifest.append({'path': name, 'size': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
        (stage / 'manifest.json').write_text(
            json.dumps({'source_sha': args.commit, 'files': manifest}, ensure_ascii=False, indent=2) + '\n',
            encoding='utf-8',
        )
        stage.rename(output)
    print(f'准备 {len(names)} 个静态文件，清单位于 {output / "manifest.json"}')


def write_private(path, value):
    with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), 'w', encoding='utf-8') as handle:
        handle.write(value)


def read_policy(path, expected):
    policy = json.loads(path.read_text(encoding='utf-8'))
    if not isinstance(policy, dict) or policy.get('version') != expected:
        raise ValueError('线上版本已变化，请核对后重新准备')
    if not VERSION.fullmatch(expected):
        raise ValueError('现有版本标识不符合试点格式')
    password_hash = policy.get('passwordHash')
    if not isinstance(password_hash, str) or not re.fullmatch(r'[a-f0-9]{64}', password_hash):
        raise ValueError('现有密码校验配置不符合试点格式')
    return policy


def write_new_password(policy, output, password_file):
    if not password_file or output.resolve() == password_file.resolve():
        raise ValueError('请指定独立的新密码文件路径')
    password = secrets.token_urlsafe(24)
    write_private(password_file, password)
    try:
        policy['passwordHash'] = hashlib.sha256(password.encode()).hexdigest()
        write_private(output, json.dumps(policy) + '\n')
    except OSError:
        password_file.unlink()
        raise


def prepare_policy(args):
    if not VERSION.fullmatch(args.version):
        raise ValueError('发布版本标识需使用小写字母、数字和连字符')
    if args.current:
        if not args.expect or args.password_file:
            raise ValueError('更新需要线上基线版本，并沿用现有密码')
        policy = read_policy(args.current, args.expect)
        policy['version'] = args.version
        write_private(args.output, json.dumps(policy) + '\n')
        return

    if args.expect:
        raise ValueError('首次发布无需填写线上版本')
    write_new_password({'version': args.version}, args.output, args.password_file)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_subparsers(dest='mode', required=True)
    stage = modes.add_parser('stage', help='从指定提交或其构建产物打包文件清单')
    stage.add_argument('--repository', type=Path, required=True)
    stage.add_argument('--commit', required=True)
    stage.add_argument('--files', type=Path, required=True, help='UTF-8 文本，每行一个相对文件路径')
    stage.add_argument('--build-dir', type=Path, help='在隔离工作区用指定提交生成的构建目录')
    stage.add_argument('--output', type=Path, required=True, help='尚未存在的输出目录')
    policy = modes.add_parser('policy', help='生成首发或版本切换的本地 KV JSON')
    source = policy.add_mutually_exclusive_group(required=True)
    source.add_argument('--first', action='store_true', help='操作方已确认目标原型尚未配置')
    source.add_argument('--current', type=Path, help='最新线上 KV 策略的受限本地副本')
    policy.add_argument('--expect', help='本次发布开始时的线上版本')
    policy.add_argument('--version', required=True, help='目标 U3 版本目录名')
    policy.add_argument('--password-file', type=Path, help='首发时单独存放随机密码的新文件')
    policy.add_argument('--output', type=Path, required=True, help='尚未存在的本地策略文件')
    reset = modes.add_parser('reset-password', help='生成新密码及本地策略，保持线上版本')
    reset.add_argument('--current', type=Path, required=True, help='最新线上 KV 策略的受限本地副本')
    reset.add_argument('--expect', required=True, help='本次重置开始时的线上版本')
    reset.add_argument('--password-file', type=Path, required=True, help='单独存放随机密码的新文件')
    reset.add_argument('--output', type=Path, required=True, help='尚未存在的本地策略文件')
    args = parser.parse_args()
    try:
        if args.mode == 'stage':
            stage_release(args)
        elif args.mode == 'policy':
            prepare_policy(args)
        else:
            write_new_password(read_policy(args.current, args.expect), args.output, args.password_file)
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        parser.exit(1, f'{error}\n')


if __name__ == '__main__':
    main()
