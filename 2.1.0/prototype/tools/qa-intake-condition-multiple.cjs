'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'../js/skynet-config.js'),'utf8');
const fn = name => {
  const i=source.indexOf('  function '+name+'(');
  assert(i>=0,name);
  return source.slice(i,source.indexOf('\n  }',i)+4);
};
const fields=[{key:'smartCode',type:'text'},{key:'leadAt',type:'datetime-local'},{key:'rChannel',options:[{value:'r1'},{value:'r2'}]}];
const model=vm.runInNewContext(['resolveFact','matches','requireValue','dictionaryValue','normalizeConditionValue',
  'conditionsFor','conditionWithTaskAliases','matchRule'].map(fn).join('\n')+'\n({matches,conditionsFor,matchRule})',
  {text:s=>typeof s==='string'?s.trim():'',preRatingField:{key:'preRating'},
    operators:['equal','notEqual','contains','before','after'].map(value=>({value})),unlimitedStrategyField:{}});
const normalize=(field,operator,value,options={intake:true})=>model.conditionsFor([{field,operator,value}],fields,options)[0];
const condition=normalize('smartCode','equal',['000000','000123','000123']);
assert.deepEqual(Array.from(condition.value),['000000','000123']);
assert.equal(model.matchRule('and',[condition],{smartCode:'000123'}),true);
assert.equal(model.matches(condition,{smartCode:'123'}),false);
assert.equal(model.matches(condition,{}),null);
assert.equal(model.matches({...condition,operator:'notEqual'},{smartCode:'000123'}),false);
assert.equal(model.matches({...condition,operator:'notEqual'},{smartCode:'OTHER'}),true);
assert.equal(normalize('smartCode','equal','000123').value,'000123');
assert.throws(()=>normalize('smartCode','equal',['000123','']),/每个比较值/);
assert.throws(()=>normalize('smartCode','equal',['000123','X'],{}),/不支持多个/);
assert.throws(()=>normalize('rChannel','contains',['r1','r2']),/不支持多个/);
assert.equal(model.matches(normalize('leadAt','before',['2026-11-26T13:00','2026-11-26T16:00']),{leadAt:'2026-11-26T15:00'}),true);
console.log('PASS intake multi-value normalization, leading zeros, any/none and unknown matching');
