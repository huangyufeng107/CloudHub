'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = name => fs.readFileSync(path.join(__dirname, '../js', name+'.js'), 'utf8');
const fixture = {rows:{TEN:{ACC:{e3s:'old-mapping',workWeChat:'wx-member',updatedAt:'2026-11-19'}}},audit:[
  {tenantId:'TEN',accountId:'ACC',field:'workWeChat',at:'2026-11-18'},
  {tenantId:'TEN',accountId:'ACC',field:'e3s',at:'2026-11-19'},
  {tenantId:'OTHER',accountId:'ACC',field:'workWeChat',at:'2026-11-20'}
]};
let bytes = JSON.stringify(fixture);
const ctx = vm.createContext({window:{},localStorage:{getItem:()=>bytes,setItem:()=>assert.fail('Read must not migrate old data')}});
vm.runInContext(source('integrated-accounts'),ctx);
const read = ()=>JSON.parse(JSON.stringify(ctx.window.DReview21Accounts.read('TEN','ACC')));
assert.deepEqual(read(),{workWeChat:'wx-member',updatedAt:'2026-11-18'});
assert.equal(bytes,JSON.stringify(fixture));
bytes = '{';
assert.deepEqual(read(),{workWeChat:'',updatedAt:'',unavailable:true});
vm.runInContext(source('foundation'),ctx);
const view = ctx.window.reviewSections.accounts.render({role:'admin',tenant:'TEN',
  seats:[{id:'S',tenant:'TEN',name:'演示成员',e3s:'old-mapping',workWeChat:'wx-member'}],changes:[
    {area:'外部账号',detail:'e3sPlus 账号：old-mapping',tenant:'TEN',seatId:'S',date:'2026-11-19'},
    {area:'外部账号',detail:'企微员工号：wx-member',tenant:'TEN',seatId:'S',date:'2026-11-18'}
  ]},{esc:String});
assert.doesNotMatch(view,/e3s|old-mapping/i);
assert.match(view,/name="value" value="wx-member"/);
assert.match(view,/企微员工号：wx-member/);
assert.doesNotMatch(source('integrate'),/e3s/i);
assert.doesNotMatch(source('release-changes-data'),/e3s/i);
console.log('PASS legacy association hidden, storage unchanged and WeCom state preserved');
