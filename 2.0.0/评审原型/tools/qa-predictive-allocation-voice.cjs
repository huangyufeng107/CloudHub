const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const context = vm.createContext({window:{}});
vm.runInContext(read('base/js/modules/cloud.bundle.js'),context);
vm.runInContext(read('js/predictive-prompt-tone.js'),context);

const {html} = context.window.DNativeModules.cloud;
for(const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(match[1]);
assert.doesNotMatch(html,/wizardDccSourceApi|predictiveImportCustomers|重新读取企业语音/);
assert.match(html,/按分配规则接收线索/);
assert.match(html,/row\.dccImportSource==='rules'\)throw Error\('线索由分配规则分派/);
assert.equal(context.window.DAliCtiVoiceCatalog,undefined);

const helpers = new vm.Script(html.slice(html.indexOf('    const enterpriseVoiceOptions'),html.indexOf('\n  function',html.indexOf('    function customerVoiceIssue'))));
Object.assign(context,{
  esc:value=>String(value).replaceAll('<','&lt;'),
  errorSlot:()=>'',persist(){},AppState:{setDirty(){}},clearFormErrors(){},refreshPreview(){}
});
helpers.runInContext(context);
const draft={type:'预外呼',values:{}};
assert.match(context.customerVoiceControl(draft),/<label id="wizardCustomerVoice" class="field">/);
assert.equal((context.customerVoiceControl(draft).match(/<option\b/g)||[]).length,5);
assert.equal(context.customerVoiceControl({...draft,type:'IVR 外呼'}),'');
assert.equal(context.updateCustomerVoice(draft,'customerVoice','invalid'),false);
assert.equal(context.updateCustomerVoice(draft,'customerVoice','DEMO-ENTERPRISE-VOICE-03'),true);
assert.equal(draft.values.customerVoiceName,'服务回访提示音');
assert.equal(context.customerVoiceIssue(draft),null);
const historical={type:'预外呼',editTaskId:'HIST',editOriginalValues:{customerVoice:'old/file'},
  values:{customerVoice:'old/file',customerVoiceName:'<原语音>'}};
assert.match(context.customerVoiceControl(historical),/原提示音 · &lt;原语音>/);
assert.equal(context.customerVoiceIssue(historical),null);

const part = (start,end) => html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)+start.length));
vm.runInContext(part('  function activeDraft()','  function tenant(id)')+
  part('  function isDccDraft(draft)','\n')+part('  function setDccSource()','  function updateManualSelectionBatch'),context);
const oldDraft={type:'预外呼',draftId:'old',values:{dccImportSource:'manual',customerIds:['old-customer'],name:'旧草稿'}};
Object.assign(context,{drafts:[oldDraft],activeId:()=>oldDraft.draftId,canAccessDraft:()=>true});
assert.equal(context.activeDraft().values.dccImportSource,'rules');
assert.equal(oldDraft.values.customerIds.length,0);
assert.equal(oldDraft.values.name,'旧草稿');
assert.equal(context.setDccSource('api'),false);

console.log('PASS predictive voice fixtures, historical voice and draft, unified allocation path, no direct task-local imports');
