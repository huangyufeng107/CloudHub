'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {randomUUID} = require('node:crypto');
const entries = new Map();
const makeContext = (id='T',role='hq_admin') => ({
  account:{id:role}, role, scope:{id,kind:'tenant',tenant:{brandId:'B'}}
});
const admin = makeContext(), foreign = makeContext('FOREIGN'), operator = makeContext('T','hq_ops');
let current = admin, write = true, storageAvailable = true;
const window = {
  DSession:{prefix:'qa:',context:()=>current,roleKey:c=>c.role,allowed:()=>true,canWrite:()=>write,can:id=>id==='F24'},
  DRolePermissions:{moduleEnabled:()=>true}
};
const localStorage = {
  get length(){return entries.size;},
  key:index=>[...entries.keys()][index] ?? null,
  getItem:key=>entries.get(key) ?? null,
  setItem:(key,value)=>{if(!storageAvailable)throw Error('quota');entries.set(key,value);}
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/batch-failure-log.js'),'utf8'),
  {window,localStorage,crypto:{randomUUID}});
const log = window.DBatchFailureLog;
const source = {key:'manual-import/BATCH/row/2',reason:'测试导入失败',phone:'13800000001',leadCode:'EX-1',rowNumber:2};
const row = log.record(admin,'import',source).row;
const unrelated = log.record(admin,'assignment',{key:'assignment-example',reason:'保留分配失败'}).row;
assert.equal(log.prepareImportExport(admin,unrelated.serial).ok,false);
assert.equal(log.deleteExportedImport(admin,{}).ok,false);
const preview = log.prepareImportExport(admin,row.serial);
assert(preview.ok);assert.equal(preview.row.phone,source.phone);
write=false;assert.equal(log.deleteExportedImport(admin,preview.token).ok,false);write=true;
current=foreign;assert.equal(log.deleteExportedImport(foreign,preview.token).ok,false);
current=operator;assert.equal(log.prepareImportExport(operator,row.serial).ok,false);
current=admin;
log.record(admin,'import',{...source,batchId:'BATCH'});
assert.equal(log.deleteExportedImport(admin,preview.token).ok,false,'requires the exported value to still match');
const latest = log.prepareImportExport(admin,row.serial);
storageAvailable=false; assert.equal(log.deleteExportedImport(admin,latest.token).ok,false);
assert(log.list(admin).rows.some(item=>item.serial===row.serial));storageAvailable=true;
assert(log.deleteExportedImport(admin,latest.token).ok);
assert(log.isImportRowDeleted(admin,'BATCH',2));
assert.equal(log.isImportRowDeleted(admin,'BATCH',3),false);
assert(log.record(admin,'import',source).deleted);
assert.equal(log.list(admin).rows.some(item=>item.serial===row.serial),false);
assert(log.list(admin).rows.some(item=>item.serial===unrelated.serial));
assert.equal(JSON.stringify([...entries.values()]).includes(source.phone),false,'deleted payload no longer in failure log');
const captured = {id:'receipt',tenant:'T',brandId:'B',completedAt:'2026-11-26T00:00:00Z',
  trace:[{nodeId:'fields',branch:'invalid',reason:'缺少字段'}]};
log.capture(admin,{tenant:'T',skynetReceipts:[captured]});
const extra = log.list(admin).rows.find(item=>item.batchId==='receipt');
assert(log.deleteExportedImport(admin,log.prepareImportExport(admin,extra.serial).token).ok);
log.capture(admin,{tenant:'T',skynetReceipts:[captured]});
assert.equal(log.list(admin).rows.length,1,'capture cannot recreate a removed failure record');
console.log('PASS import failure download gate, actor and tenant scope, storage failure, delete and no recapture');

// Exercise the actual preview gating and confirm entry, not just the disabled button.
(async () => {
  const src=fs.readFileSync(path.join(__dirname,'../js/import-batches.js'),'utf8');
  const block=(from,to)=>src.slice(src.indexOf(from),src.indexOf(to,src.indexOf(from)));
  const input={value:''}, status={}, button={}, warnings=[];
  let rechecks=0, writes=0, resets=0;
  const scope={account:{id:'ADMIN'},scope:{id:'T',kind:'tenant'}};
  const ctx={
    templateImportBusy:false, templateImportMeta:{requestId:'REQ'},
    document:{querySelector:()=>input,getElementById:id=>id.endsWith('confirm')?button:status},
    parent:{DReview21:{ensureState:async()=>{rechecks++;return {};},isLatest:()=>true},
      DReview21InlineIntake:{manualAllocationRules:()=>[{id:'RULE',version:'2.0'}]}},
    batchPageScope:()=>scope,manualBatchInput:()=>{writes++;throw Error('Unexpected write path');},
    invalidateTemplatePreview:()=>{assert.equal(ctx.templateImportBusy,false);resets++;},
    showToast:msg=>warnings.push(msg)
  };
  vm.createContext(ctx);
  vm.runInContext(block('  function updateManualBatchConfirm()','  function previewManualBatch()')+
    block('  async function confirmManualBatch()','  function visibleBatchImportErrors('),ctx);
  ctx.templatePreview={categoryId:'CAT',good:[{}],errors:[],rules:[]};
  ctx.updateManualBatchConfirm(); assert.equal(button.disabled,true);assert.match(status.textContent,/暂无可用分配规则/);
  await ctx.confirmManualBatch();assert.match(warnings.at(-1),/暂无可用分配规则/); assert.equal(rechecks,0);
  ctx.templatePreview.rules=[{id:'RULE',version:'1.0'}];
  ctx.updateManualBatchConfirm(); assert.equal(button.disabled,true);
  await ctx.confirmManualBatch();assert.match(warnings.at(-1),/请先选择/);assert.equal(rechecks,0);
  input.value='RULE';ctx.updateManualBatchConfirm();assert.equal(button.disabled,false);
  await ctx.confirmManualBatch();assert.match(warnings.at(-1),/版本已变化/);
  assert.equal(resets,1);assert.equal(writes,0);assert.equal(ctx.templateImportBusy,false);
  console.log('PASS manual import requires an explicitly selected current allocation rule before writing');
})().catch(error=>{console.error(error);process.exitCode=1;});
