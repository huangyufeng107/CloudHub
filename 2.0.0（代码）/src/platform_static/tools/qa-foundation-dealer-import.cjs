'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/foundation-dictionary-import.js'),'utf8');
const clone=value=>JSON.parse(JSON.stringify(value));
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const settle=async()=>{for(let i=0;i<8;i++)await Promise.resolve();};
function element() {return {dataset:{},style:{},hidden:false,disabled:false,value:'',textContent:'',innerHTML:'',focus(){},
  classList:{add(){}},click(){return this.disabled?undefined:this.onclick?.();}};}
function deferred(){let resolve;return {promise:new Promise(done=>{resolve=done;}),resolve:value=>resolve(value)};}
const cols=['字典项编码','显示名称','排序','状态','说明','赛马小组','排程分数'];
const old=(extra={})=>({code:'OLD-X',name:'原门店',province:'原省',city:'原市',region:'原区',
  relatedGroup:'原停用组',scheduleScore:'0',order:4,status:'停用',description:'原说明',refs:3,...extra});
function harness({rows=[],type='NEV_TEST_DRIVE_DEALER',listFailure=false,foreignReference=false,realService=false}={}) {
  let current={account:{id:'ADMIN'},scope:{kind:'tenant',id:'TEN',tenant:{enabled:true,brandId:'BRAND-NISSAN',enterpriseId:'ENT'},grant:{role:'admin'}}};
  let revision=1,currentRevision=1,epoch=0,directoryVersion=1,complete=true,delay=null,failSave=false;
  let directory=[{code:'0007',name:'接口门店甲',province:'辽宁',city:'沈阳',region:'浑南区'},
    {code:'门店.008',name:'接口门店乙',province:'',city:'',region:''}];
  const calls={list:0,query:0,resolve:0,cancel:0},writes=[],templates=[],proofs=new WeakSet();
  const initialRows=rows,original=clone(rows),sources=[{id:'source-one',name:'门店接口一',capabilityId:'store'},
    {id:'source-two',name:'门店接口二',capabilityId:'store'}];
  const service={
    async list(){calls.list++;return listFailure?{ok:false,message:'接口目录读取失败'}:{ok:true,sources:clone(sources)};},
    async query(context,sourceId){
      calls.query++;const token={epoch,directoryVersion,sourceId,tenantId:context.scope.id,brandId:context.scope.tenant.brandId};
      proofs.add(token);
      const result={ok:true,complete,items:clone(directory),proof:token,source:{id:sourceId}};
      if(delay){const pending=delay;delay=null;await pending.promise;}
      return result;
    },
    resolve(context,{proof,code}){
      calls.resolve++;
      if(!proof||!proofs.has(proof)||proof.epoch!==epoch||proof.directoryVersion!==directoryVersion||proof.tenantId!==context.scope.id||proof.brandId!==context.scope.tenant.brandId)
        return {ok:false,message:'门店来源版本或使用范围已变化'};
      const item=directory.find(row=>row.code===code);if(!item)return {ok:false,message:'准确门店编码不存在'};
      return {ok:true,item:clone(item),reference:{externalStoreCode:code,
        externalSource:{dictionaryId:proof.sourceId,dictionaryName:proof.sourceId,capabilityId:'store',sourceVersion:'v'+directoryVersion,
          brandId:foreignReference?'OTHER-BRAND':context.scope.tenant.brandId,tenantId:context.scope.id},externalStoreSnapshot:clone(item)}};
    },
    cancel(){calls.cancel++;epoch++;}
  };
  const controls=new Map(),get=selector=>{
    if(!controls.has(selector))controls.set(selector,element());return controls.get(selector);
  };
  const modes=['create','upsert'].map(value=>({...element(),value}));
  const wizard={...element(),querySelector:get,querySelectorAll:selector=>selector==='[data-dictionary-import-mode]'?modes:[]};
  const dialog={...element(),querySelector:selector=>selector==='[data-dictionary-import-wizard]'?wizard:null};
  let modal;
  const nativeModel={entry:id=>{const row=sources.find(item=>item.id===id);return row?{...row,enabled:true,brandId:'BRAND-NISSAN'}:null;},
    capability:()=>({kind:'store',label:'门店查询',queryConditions:[]}),available:()=>true,sourceVersion:()=>'v'+directoryVersion,
    catalogState:()=>({ok:true,entries:sources.map(row=>({...row,brandId:'BRAND-NISSAN',enabled:true}))}),
    async queryOptions(){return {ok:true,complete,items:clone(directory)};}};
  const native={DNativeContext:{context:current},BusinessData:nativeModel};
  const box={console,TextDecoder,DSession:{context:()=>current,allowed:()=>true},
    DModuleHost:{prepareIntegration:async()=>{}},document:{activeElement:{isConnected:true},
      querySelector:selector=>selector==='iframe[data-native-module="cloud"]'?{contentWindow:native}:null},DUI:{esc,
    dialog(title,content,actions){
      const outer={isConnected:true,querySelector:selector=>selector==='.d-dialog'?dialog:null};
      modal={element:outer,buttons:actions.map(action=>{const b=element();b.onclick=()=>action.run(()=>{outer.isConnected=false;});return b;})};
      return modal;
    }}};
  box.window=box;vm.createContext(box);
  let selectedService=service;
  if(realService) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/foundation-dealer-source.js'),'utf8'),box,{filename:'foundation-dealer-source.js'});
    const actual=box.DFoundationDealerSource;
    selectedService={...actual,resolve(...args){calls.resolve++;return actual.resolve(...args);},
      cancel(...args){calls.cancel++;return actual.cancel(...args);}};
  }
  vm.runInContext(source,box,{filename:'foundation-dictionary-import.js'});
  const utility={readFile:async file=>({rows:clone(file.rows),format:'xlsx'}),template:async(schema)=>{templates.push(clone(schema));return {};},save(){}};
  box.DReview21DictionaryImport.open({type:{code:type,name:type==='NEV_TEST_DRIVE_DEALER'?'赛马门店':'其他字典',importable:true},rows,
    files:async()=>utility,valid:()=>currentRevision===revision,persist:async next=>{
      if(failSave)throw Error('保存失败，原数据未改');assert.equal(currentRevision,revision);writes.push(clone(next));
    },dealer:{columns:{province:'关联省份',city:'关联城市',region:'关联区域',relatedGroup:'赛马小组',scheduleScore:'排程分数'},
      groups:new Set(['启用组']),sourceService:selectedService,context:()=>current},validCode:code=>/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(code)});
  return {calls,writes,original,rows,templates,wizard,modal,ready:settle,html:()=>wizard.innerHTML,
    feedback:()=>get('[data-dictionary-import-feedback]').textContent,
    async choose(id='source-one'){await settle();const c=get('[data-dictionary-import-source]');c.value=id;c.onchange?.();},
    async query(){await get('[data-dictionary-import-read-dealers]').click();await settle();},
    async upload(matrix){await get('[data-dictionary-import-file]').onchange({target:{files:matrix?[{name:'input.xlsx',rows:matrix}]:[]}});await settle();},
    mode(value){const m=modes.find(x=>x.value===value);m.onchange();},
    next:()=>modal.buttons[2].click(),back:()=>modal.buttons[1].click(),confirm:()=>modal.buttons[3].click(),cancel:()=>modal.buttons[0].click(),
    download:()=>get('[data-dictionary-import-download]').click(),
    staleSource(){directoryVersion++;},staleDictionary(){currentRevision++;},
    changeTenant(){current={...current,scope:{...current.scope,id:'OTHER'}};},
    partial(){complete=false;},setDirectory(value){directory=clone(value);},failSave(){failSave=true;},
    deferQuery(){delay=deferred();return delay;}};
}
let passed=0;
async function test(name,run){await run();passed++;console.log('PASS '+name);}
(async()=>{
  await test('new dealer requires a complete authoritative source instead of free name/address import',async()=>{
    const h=harness();await h.ready();await h.upload([cols,['0007','自由填写',0,'启用','','启用组',0]]);h.next();
    assert.equal(h.modal.buttons[3].disabled,true);assert.match(h.html(),/先选择门店取数接口/);await h.confirm();assert.equal(h.writes.length,0);
  });
  await test('new rows preserve leading zero and use canonical interface name/address/source metadata',async()=>{
    const h=harness();await h.choose();await h.query();await h.upload([cols,['0007','文件别名','0','启用','','启用组','0']]);h.next();
    assert.equal(h.modal.buttons[3].disabled,false);assert.match(h.html(),/接口门店甲/);await h.confirm();
    const row=h.writes[0][0];assert.equal(row.code,'0007');assert.equal(row.name,'接口门店甲');assert.equal(row.province,'辽宁');
    assert.equal(row.scheduleScore,'0');assert.equal(row.externalSource.dictionaryId,'source-one');assert.equal(row.externalStoreSnapshot.code,'0007');
    assert(h.calls.resolve>=3,'upload, preview and commit must recheck proof');
  });
  await test('dealer source codes may be opaque legal text while other dictionaries keep old code validation',async()=>{
    const h=harness();await h.choose();await h.query();await h.upload([cols,['门店.008','文件名称','','','','启用组','8']]);h.next();await h.confirm();
    assert.equal(h.writes[0][0].code,'门店.008');assert.equal(h.writes[0][0].province,'');assert.equal(h.writes[0][0].region,'');
    const other=harness({type:'NEV_HORSE_RACE_GROUP'});await other.ready();await other.upload([['字典项编码','显示名称'],['门店.008','自由组']]);other.next();
    assert.equal(other.modal.buttons[3].disabled,true);assert.match(other.html(),/字典项编码无效/);assert.equal(other.calls.list,0);
  });
  await test('legacy five-column update works offline and retains identity, source, group, score and references',async()=>{
    const prior=old({externalStoreCode:'0007',externalSource:{dictionaryId:'old-source',sourceVersion:'old'},externalStoreSnapshot:{code:'0007',name:'历史名'}});
    const h=harness({rows:[prior],listFailure:true});await h.ready();h.mode('upsert');
    await h.upload([['字典项编码','显示名称','排序','状态','说明'],['OLD-X','原门店','0','启用','新说明']]);h.next();await h.confirm();
    const row=h.writes[0][0];assert.equal(row.code,'OLD-X');assert.equal(row.name,'原门店');assert.equal(row.relatedGroup,'原停用组');
    assert.equal(row.scheduleScore,'0');assert.equal(row.province,'原省');assert.equal(row.refs,3);assert.equal(row.order,0);
    assert.deepEqual(row.externalSource,prior.externalSource);assert.deepEqual(row.externalStoreSnapshot,prior.externalStoreSnapshot);assert.equal(h.calls.query,0);
  });
  await test('identity changes require current source and cannot retain a disabled historical group',async()=>{
    const h=harness({rows:[old()]});await h.ready();h.mode('upsert');
    await h.upload([cols,['OLD-X','更换名称','','','','','']]);h.next();assert.equal(h.modal.buttons[3].disabled,true);assert.match(h.html(),/先选择门店取数接口/);
    h.back();await h.choose();await h.query();
    const header=[...cols,'门店编码'];await h.upload([header,['OLD-X','原门店','','','','','','0007']]);h.next();
    assert.equal(h.modal.buttons[3].disabled,true);assert.match(h.html(),/已启用的赛马小组/);
  });
  await test('explicit reassociation preserves the old dictionary code and stores accurate external identity',async()=>{
    const h=harness({rows:[old()]});await h.ready();h.mode('upsert');await h.choose();await h.query();
    await h.upload([[...cols,'门店编码'],['OLD-X','原门店','','','','启用组','','0007']]);h.next();await h.confirm();
    const row=h.writes[0][0];assert.equal(row.code,'OLD-X');assert.equal(row.externalStoreCode,'0007');assert.equal(row.name,'接口门店甲');
    assert.equal(row.province,'辽宁');assert.equal(row.scheduleScore,'0');
  });
  await test('file addresses cannot override the authoritative result or fill fields absent from it',async()=>{
    const h=harness();await h.choose();await h.query();
    await h.upload([[...cols,'关联省份'],['0007','名字','','','','启用组','1','假省']]);h.next();
    assert.equal(h.modal.buttons[3].disabled,true);assert.match(h.html(),/关联省份与接口门店资料不一致/);
    h.back();await h.upload([[...cols,'关联区域'],['门店.008','名字','','','','启用组','1','捏造区域']]);h.next();
    assert.equal(h.modal.buttons[3].disabled,true);assert.match(h.html(),/关联区域与接口门店资料不一致/);
  });
  await test('same capability and code across two source entries cannot create a second stable row',async()=>{
    const prior=old({name:'接口门店甲',externalStoreCode:'0007',externalSource:{dictionaryId:'source-one',capabilityId:'store',brandId:'BRAND-NISSAN'}});
    const h=harness({rows:[prior]});await h.choose('source-two');await h.query();await h.upload([cols,['0007','接口门店甲','','','','启用组','1']]);h.next();
    assert.equal(h.modal.buttons[3].disabled,true);assert.match(h.html(),/OLD-X.*请更新原记录/);await h.confirm();assert.equal(h.writes.length,0);
  });
  await test('same-name unlinked legacy row and duplicate file codes require correction, never silent merging',async()=>{
    const h=harness({rows:[old({name:'接口门店甲'})]});await h.choose();await h.query();await h.upload([cols,['0007','门店','','','','启用组','1']]);h.next();
    assert.equal(h.modal.buttons[3].disabled,true);assert.match(h.html(),/同名未关联旧门店/);
    const file=harness();await file.choose();await file.query();await file.upload([cols,
      ['0007','门店','','','','启用组','1'],['0007','门店','','','','启用组','2']]);file.next();assert.match(file.html(),/第 2 行重复/);
    await file.confirm();assert.equal(file.writes[0].length,1);
  });
  await test('partial external metadata still counts as an unlinked legacy identity',async()=>{
    for(const partial of [
      {externalStoreCode:'0007',externalSource:{}},
      {externalStoreCode:'',externalSource:{dictionaryId:'legacy-source'}},
      {externalStoreCode:'  ',externalSource:{dictionaryId:'legacy-source'}}
    ]) {
      const h=harness({rows:[old({name:'接口门店甲',...partial})]});await h.choose();await h.query();
      await h.upload([cols,['0007','接口门店甲','','','','启用组','1']]);h.next();
      assert.equal(h.modal.buttons[3].disabled,true);assert.match(h.html(),/原记录|未关联旧门店/);assert.equal(h.writes.length,0);
    }
  });
  await test('a partial or ambiguous directory never authorizes new imported rows',async()=>{
    const h=harness();h.partial();await h.choose();await h.query();await h.upload([cols,['0007','门店','','','','启用组','1']]);h.next();
    assert.equal(h.modal.buttons[3].disabled,true);assert.equal(h.writes.length,0);
    const dup=harness();dup.setDirectory([{code:'0007',name:'甲'},{code:'0007',name:'乙'}]);await dup.choose();await dup.query();
    assert.match(dup.html(),/编码缺失或重复/);
  });
  await test('even a successful resolver cannot attach a reference belonging to another brand',async()=>{
    const h=harness({foreignReference:true});await h.choose();await h.query();await h.upload([cols,['0007','门店','','','','启用组','1']]);h.next();
    assert.equal(h.modal.buttons[3].disabled,true);assert.match(h.html(),/来源或准确编码无法核对/);assert.equal(h.writes.length,0);
  });
  await test('stale source is rejected at upload, preview and immediately before final persistence',async()=>{
    const h=harness();await h.choose();await h.query();h.staleSource();await h.upload([cols,['0007','门店','','','','启用组','1']]);
    assert.equal(h.modal.buttons[2].disabled,true);assert.match(h.feedback(),/来源版本/);
    await h.query();await h.upload([cols,['0007','门店','','','','启用组','1']]);h.staleSource();h.next();assert.match(h.feedback(),/来源版本/);
    await h.query();await h.upload([cols,['0007','门店','','','','启用组','1']]);h.next();h.staleSource();await h.confirm();
    assert.equal(h.writes.length,0);assert.match(h.feedback(),/来源版本/);
  });
  await test('a different source or cleared file invalidates preview and old in-flight query results',async()=>{
    const h=harness();await h.choose();await h.query();await h.upload([cols,['0007','门店','','','','启用组','1']]);h.next();h.back();
    await h.choose('source-two');h.next();assert.equal(h.modal.buttons[3].disabled,true);
    h.back();const pending=h.deferQuery();const query=h.query();await settle();await h.choose('source-one');pending.resolve();await query;
    await h.upload([cols,['0007','门店','','','','启用组','1']]);h.next();assert.equal(h.modal.buttons[3].disabled,true);
    h.back();await h.query();await h.upload(null);assert.equal(h.modal.buttons[2].disabled,true);assert(h.calls.cancel>=4);
  });
  await test('scope/revision changes, cancel and save failure never persist accepted preview data',async()=>{
    for(const mutation of ['changeTenant','staleDictionary','failSave']) {
      const h=harness();await h.choose();await h.query();await h.upload([cols,['0007','门店','','','','启用组','1']]);h.next();h[mutation]();await h.confirm();
      assert.equal(h.writes.length,0,mutation);assert.deepEqual(h.rows,h.original);
    }
    const h=harness();await h.choose();const pending=h.deferQuery();const request=h.query();await settle();h.cancel();pending.resolve();await request;
    assert.equal(h.modal.element.isConnected,false);assert.equal(h.writes.length,0);assert(h.calls.cancel>=2);
  });
  await test('download adds only the dealer identity column and preserves all template cells as text',async()=>{
    const h=harness();await h.ready();await h.download();
    assert(h.templates[0].some(column=>column.key==='externalStoreCode'&&!column.required));assert(h.templates[0].every(column=>column.type==='text'));
    const other=harness({type:'NEV_HORSE_RACE_GROUP'});await other.ready();await other.download();assert(!other.templates[0].some(column=>column.key==='externalStoreCode'));
  });
  await test('the real dealer-source helper and import wizard share proof, scope and canonical identity contracts',async()=>{
    const h=harness({realService:true});await h.choose();await h.query();await h.upload([cols,['0007','文件别名','','','','启用组','0']]);h.next();
    assert.equal(h.modal.buttons[3].disabled,false);await h.confirm();assert.equal(h.writes[0][0].externalSource.brandId,'BRAND-NISSAN');
    assert.equal(h.writes[0][0].externalSource.tenantId,'TEN');assert.equal(h.writes[0][0].externalStoreSnapshot.name,'接口门店甲');
    assert.equal(h.writes[0][0].code,'0007');assert(h.calls.resolve>=3);
  });
  await test('the real helper rejects a changed source version before import persistence',async()=>{
    const h=harness({realService:true});await h.choose();await h.query();await h.upload([cols,['0007','门店','','','','启用组','1']]);h.next();
    h.staleSource();await h.confirm();assert.equal(h.writes.length,0);assert.match(h.feedback(),/来源版本已变化/);
  });
  await test('a real complete empty directory is shown as empty and cannot authorize invented dealers',async()=>{
    const h=harness({realService:true});h.setDirectory([]);await h.choose();await h.query();assert.match(h.html(),/已完整读取 0 家门店/);
    await h.upload([cols,['0007','虚构门店','','','','启用组','1']]);h.next();assert.equal(h.modal.buttons[3].disabled,true);
    assert.match(h.html(),/完整目录没有门店/);assert.equal(h.writes.length,0);
  });
  console.log('Verified '+passed+' source-backed dealer import regressions.');
})().catch(error=>{console.error(error);process.exitCode=1;});
