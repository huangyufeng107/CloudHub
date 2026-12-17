'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname,'../js/skynet-config-pages.js'),'utf8');
const fn = name => {
  const start = source.indexOf('  function ' + name + '(');
  const end = source.indexOf('\n  }',start);
  assert.ok(start >= 0 && end > start,name);
  return source.slice(start,end + 4);
};
const catalog = {deliveryActions:['意向下发']};
const pathValue = (draft,path) => path.reduce((value,key) => value?.[key],draft);
const bind = vm.runInNewContext(
  ['isDeliveryStrategy','strategyPeers','priorityPeers','movePriority','bindPriorityDrag'].map(fn).join('\n') +
    '\nbindPriorityDrag;',
  {catalog,pathValue}
);

const row = (path,index,mode) => {
  const attributes = {};
  const header = {parentElement:null,closest:() => header,getBoundingClientRect:() => ({top:0,height:20}),
    setAttribute:(key,value) => {attributes[key] = value;},removeAttribute:key => {delete attributes[key];}};
  const result = {header,attributes,focused:false,dataset:{
    configPriorityRow:mode,configPriorityPath:JSON.stringify(path),configPriorityIndex:String(index)},
    setAttribute:header.setAttribute,removeAttribute:header.removeAttribute,querySelector:() => ({
      focus:() => {result.focused = true;}})};
  header.parentElement = result;
  result.handle = {closest:selector => selector.includes('handle') ? result.handle : result};
  return result;
};

const setup = draft => {
  const listeners = {};
  let changes = 0;
  let renders = 0;
  let visible = [];
  bind({draft},{addEventListener:(type,action) => {listeners[type] = action;}},
    () => {renders++; return {querySelectorAll:() => visible};},() => {changes++;});
  const dispatch = (type,target,clientY = 15) => {
    const event = {target,clientY,dataTransfer:{setData(){},effectAllowed:'',dropEffect:''},
      prevented:false,preventDefault(){this.prevented = true;}};
    listeners[type](event);
    return event;
  };
  return {
    use(rows) {visible = rows;},
    drag(source,target,after = true) {
      dispatch('dragstart',source.handle);
      const dragover = dispatch('dragover',target.header,after ? 15 : 5);
      if (dragover.prevented) assert.equal(target.attributes['data-config-priority-position'],after ? 'after' : 'before');
      const drop = dispatch('drop',target.header,after ? 15 : 5);
      assert.equal(source.attributes['data-config-priority-dragging'],undefined);
      assert.equal(target.attributes['data-config-priority-position'],undefined);
      return drop.prevented;
    },
    counts:() => [renders,changes]
  };
};
const names = rows => rows.map(rule => rule.id);
{
  const rules = [{id:'A',event:'接入后'},{id:'X',event:'本轮完成后'},{id:'B',event:'接入后'},{id:'C',event:'接入后'}];
  const qa = setup({rules});
  const rows = rules.map((_,index) => row(['rules'],index,'event'));
  qa.use(rows);
  assert.equal(qa.drag(rows[0],rows[1]),false,'不能跨事件');
  assert.equal(qa.drag(rows[0],rows[2],false),true,'落到已经相邻的位置不变化');
  assert.deepEqual(qa.counts(),[0,0]);
  assert.equal(qa.drag(rows[0],rows[3]),true);
  assert.deepEqual(names(rules),['B','X','C','A']);
  assert.deepEqual(qa.counts(),[1,1]);
  assert.equal(rows[3].focused,true,'移动后将焦点留在被移动的规则');
}
{
  const normal = id => ({id,actions:['人工外呼']});
  const rules = [
    {id:'parent-A',actions:['人工外呼'],children:[
      normal('A'),{id:'delivery-X',actions:['意向下发']},normal('B'),
      {id:'fallback',fallback:true,actions:['结束培育']},normal('C')]},
    {id:'parent-B',actions:['人工外呼'],children:[normal('other')]}
  ];
  const qa = setup({rules});
  const rows = rules[0].children.map((_,index) => row(['rules',0,'children'],index,'strategy'));
  qa.use(rows);
  assert.equal(qa.drag(rows[0],row(['rules',1,'children'],0,'strategy')),false,'不能跨父策略');
  assert.equal(qa.drag(rows[0],rows[1]),false,'不能跨后续培育/历史下发分组');
  assert.equal(qa.drag(rows[0],rows[3]),false,'不能拖入兜底规则');
  assert.equal(qa.drag(rows[4],rows[0],false),true);
  assert.deepEqual(names(rules[0].children),['C','delivery-X','A','fallback','B']);
  assert.deepEqual(qa.counts(),[1,1]);
}
console.log('PASS 培育规则拖放排序：同事件、同父同组、兜底不动、无效移动不保存');
