'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname,'../js/skynet-config-pages.js'),'utf8');
const method = name => {
  const i = src.indexOf('  function '+name+'(');
  const j = src.indexOf('\n  }',i);
  assert(i>=0 && j>i,name);
  return src.slice(i,j+4);
};
const catalog = {
  deliveryTypes:[{label:'意向下发',value:'intent'},{label:'低质线索下发',value:'lowQuality'}],
  current:(book,kind,id)=>book[kind].find(x=>x.id===id && !x.deletedAt),
  isDeliveryTemplateConfigured:row=>row.valid
};
const ctx = {catalog,configurationState:x=>x.status,versionLabel:x=>'v'+x,e:String};
const code = ['storedConfiguration','deliveryReferenceStatus','deliveryStatusMarkup','deliveryReference'].map(method).join('\n');
const {status,render} = vm.runInNewContext(code+'\n({status:deliveryReferenceStatus,render:deliveryReference});',ctx);
const row = {id:'D',name:'已配模板',version:'1.0',categoryId:'C',status:'enabled',valid:true,
  criteria:{intent:[{conditions:[]}],lowQuality:[]}};
const view = (template=row, draftId='D') => ({
  book:{deliveryTemplates:template?[template]:[]},draft:{categoryId:'C',deliveryTemplateId:draftId}
});
assert.equal(status(view(row,'')).label,'未引用下发模板');
assert.equal(status(view(null)).label,'引用不可用');
assert.equal(status(view({...row,categoryId:'OTHER'})).label,'引用不可用');
assert.equal(status(view({...row,deletedAt:'2026-11-26'})).label,'引用不可用');
assert.equal(status(view({...row,status:'draft'})).label,'模板为草稿');
assert.equal(status(view({...row,status:'disabled'})).label,'模板已停用');
assert.equal(status(view({...row,criteria:undefined})).label,'已引用旧版模板');
assert.equal(status(view({...row,criteria:{intent:[],lowQuality:[]}})).label,'已引用 · 未配置判定规则');
assert.equal(status(view({...row,valid:false})).label,'下发配置不完整');
assert.equal(status({...view(),deliveryDraft:{...row}}).label,'模板改动待保存');
assert.equal(status({...view(),savedData:'{"deliveryTemplateId":"OLD"}'}).label,'已配置 · 引用待保存');
assert.equal(status(view()).label,'已配置判定规则');
assert.match(render(view()),/意向下发 1 条 \/ 低质线索下发 0 条/);
assert.match(render(view()),/btn-primary[^>]+data-config-edit-delivery/);
assert.doesNotMatch(render({...view(),readOnly:true}),/data-config-edit-delivery/);
console.log('PASS delivery template reference states, rule counts, main entry and read-only');
