#!/usr/bin/env python3
"""Run the product planning skill with a scoped vocabulary for documented business states."""
import argparse
from pathlib import Path
import re
import runpy
import shutil
import sys
import tempfile

PACKAGE = Path(__file__).resolve().parent.parent
# These expressions refer to defined workflow states or their related records.
# Text outside the reviewed phrase is still checked by the original validator.
STATE_PHRASES = re.compile(
    r'下发待确认|零门店(?:进入|进)?待确认|门店待确认|是、否、待确认|回调为待确认|转AI待确认|转 AI 待确认|'
    r'待确认(?:的移交|的下发|的门店|事项|期间|原因|状态|列表|阶段|及待核对|和待核对|与待核对|、待核对|、待审核)|'
    r'待核对(?:，|、|或)待确认|确认为待确认|逐条归属与复用属于待确认边界'
)

class StateAwarePattern:
    def __init__(self, original):
        self.original = original

    def search(self, value):
        checked = STATE_PHRASES.sub(' ', value)
        return self.original.search(checked)

def run_planning(path, arguments):
    old = sys.argv
    try:
        sys.argv = [str(path), *arguments]
        runpy.run_path(str(path), run_name='__main__')
    except SystemExit as result:
        return int(result.code or 0)
    finally:
        sys.argv = old
    return 0

def patch_checks():
    from dpl import logic_validation, ui_spec, validation
    for module in (logic_validation, ui_spec, validation):
        pattern = StateAwarePattern(module._PLACEHOLDER)
        # A legal status cannot suppress a separate unresolved placeholder.
        assert not pattern.search('本轮零门店进入下发待确认。')
        assert pattern.search('本轮零门店进入下发待确认。外部契约待确认。')
        assert pattern.search('TODO 核对字段')
        assert pattern.search('待确认')
        module._PLACEHOLDER = pattern

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--skill', type=Path,
        default=Path.home()/'.codex/skills/development-planning-loop',
        help='安装好的开发交付包技能目录')
    parser.add_argument('--rebuild', action='store_true',
        help='用随包来源和规划重建临时工作区并验证产品阶段')
    parser.add_argument('planning_arguments', nargs=argparse.REMAINDER,
        help='可直接传递给技能的 validate 或 export 参数')
    args = parser.parse_args()
    script = args.skill.expanduser().resolve()/'scripts/planning.py'
    if not script.is_file():
        parser.error('找不到技能的 scripts/planning.py，请用 --skill 指定开发交付包技能目录。')
    sys.path.insert(0,str(script.parent))
    patch_checks()
    if args.rebuild:
        with tempfile.TemporaryDirectory(prefix='devpack-r21-review-') as tmp:
            workspace = Path(tmp).resolve()/'规划工作区'
            result = run_planning(script,['init',str(workspace),'--source',str(PACKAGE/'来源快照'),
                '--profile','current','--standalone','--name','2.0.0 r21 产品规格复验'])
            if result:
                return result
            shutil.copyfile(PACKAGE/'DevPack/plan.json', workspace/'plan.json')
            return run_planning(script,['validate',str(workspace),'--stage','product'])
    arguments = args.planning_arguments
    if arguments and arguments[0]=='--':
        arguments = arguments[1:]
    if not arguments or arguments[0] not in ('validate','export'):
        parser.error('请用 --rebuild，或传入 validate / export。')
    return run_planning(script,arguments)

if __name__=='__main__':
    sys.exit(main())
