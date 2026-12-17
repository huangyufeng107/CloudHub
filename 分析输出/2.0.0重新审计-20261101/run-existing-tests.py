"""Read-only re-audit runner: runs inspected VM regressions without --output flags.
Only this evidence directory is written. No rebuild, server or browser is started.
"""
from pathlib import Path
import concurrent.futures, datetime, hashlib, json, subprocess, sys
ROOT = Path(__file__).resolve().parents[2]
P = ROOT / '2.0.0/prototype'
OUT = Path(__file__).resolve().parent
NAMES = '''check-list-order.cjs
check-four-node-audit-workspace.cjs
check-direct-category.cjs
check-template-lifecycle.cjs
check-four-node-execution.cjs
check-product-chain-audit.cjs
check-reference-category.cjs
check-current-planning-data.cjs
check-template-roundtrip.cjs
check-business-rules-editor.cjs
check-branch-editor-ux.cjs
check-followup-chain-audit.cjs
check-rule-change-cycle-ux.cjs
check-flow-condition-sources.cjs
check-conditional-paths.cjs
check-import-routing-guidance.cjs
check-multiple-values.cjs
check-cloud-sip-status.cjs
check-business-rules-integration.cjs
check-ai-only-coordination.cjs
check-inheritance.cjs
check-field-configuration.cjs
check-simulation-selection.cjs
check-workflow-task-directory.cjs
check-four-node-ui.cjs
check-import-chain-audit.cjs
check-business-rules-post-audit-model.cjs
check-reference-audit.cjs
check-direct-followup-workspace.cjs
check-business-rules-workspace.cjs
check-direct-followup-model.cjs
check-four-node-workspace.cjs
check-local-tenant-flow.cjs
check-execution-arrangement-workspace.cjs
check-four-node-model.cjs
check-four-node-audit-model.cjs
check-business-rules-model.cjs
check-end-action.cjs
check-execution-arrangement.cjs
check-assignment-simplification.cjs'''.splitlines()
KEYS = ['index.html','js/modules/cloud.bundle.js','js/modules/ai.bundle.js','scripts/four-node-model.js','scripts/four_node_model_build.py','scripts/flow-node-config.js','js/adapters/four-node-workspace.js','js/adapters/four-node-execution.js','js/components/flow-routing.js','js/components/role-permissions.js','js/components/session-store.js','js/components/contact-policy.js','js/components/module-host.js','docs/四节点与客户跟进闭环需求记录.md','docs/rules-appendix.json','config/workflow.json','memory/loop-status.md'] + ['scripts/'+name for name in NAMES]
def hashes(): return {k:hashlib.sha256((P/k).read_bytes()).hexdigest() for k in KEYS}
start = hashes()
(OUT/'baseline-hashes.json').write_text(json.dumps({'at':datetime.datetime.now().astimezone().isoformat(),'files':start},ensure_ascii=False,indent=2)+'\n')
LOG = OUT/'existing-regressions'
LOG.mkdir(exist_ok=True)
def run(name):
    c = subprocess.run(['node',str(P/'scripts'/name)],cwd=P,capture_output=True,text=True,timeout=90)
    (LOG/(name+'.stdout.txt')).write_text(c.stdout)
    (LOG/(name+'.stderr.txt')).write_text(c.stderr)
    try: result = json.loads(c.stdout)
    except json.JSONDecodeError: result = None
    r = {'script':name,'exitCode':c.returncode,'passed':result.get('passed') if result else None,'failed':result.get('failed') if result else None,'schema':result.get('schema') if result else None,'scope':result.get('scope') if result else None,'failures':[x for x in (result.get('tests',result.get('results',[])) if result else []) if x.get('status')=='fail']}
    print(json.dumps({k:v for k,v in r.items() if k not in ['scope','failures']},ensure_ascii=False),flush=True)
    return r
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool: rows = list(pool.map(run,NAMES))
end = hashes()
changed = [k for k in start if start[k]!=end[k]]
summary = {'at':datetime.datetime.now().astimezone().isoformat(),'mode':'default current-built tests; source-only suites retain their explicit scope','suiteCount':len(rows),'suitePass':sum(r['exitCode']==0 for r in rows),'suiteFail':sum(r['exitCode']!=0 for r in rows),'assertionPass':sum(r['passed'] or 0 for r in rows),'assertionFail':sum(r['failed'] or 0 for r in rows),'checkedFiles':len(start),'changedFiles':changed,'results':rows}
(OUT/'existing-regression-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in summary.items() if k!='results'},ensure_ascii=False,indent=2))
# A failing regression is audit evidence, not a runner infrastructure failure.
if changed: raise RuntimeError('Audited files changed during this run: '+str(changed))
