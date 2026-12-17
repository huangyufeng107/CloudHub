'use strict';
const assert=require('node:assert/strict');
const {harness,makeField,linked}=require('./check-business-generic-dependency.cjs');
let assertions=0;const check=(v,m)=>{assert.ok(v,m);assertions++;},equal=(v,e,m)=>{assert.deepEqual(JSON.parse(JSON.stringify(v)),e,m);assertions++;};
function setup(){
 const h=harness([makeField('A'),linked('B','A','regionKey','regionId')]),source=h.caps.A;
 const declared=(key,valueType,valueDomain)=>({key,label:key,valueType,valueDomain,valueDomainLabel:valueDomain});
 source.returnFields.push(declared('brandCode','string','qa.brand-code'),declared('numberId','number','qa.number-id'),declared('active','boolean','qa.active'));
 Object.assign(h.rows.A[0],{brandCode:'BR1',numberId:0,active:false});Object.assign(h.rows.A[1],{brandCode:'BR2',numberId:42,active:true});
 const bindings=[{parameterName:'regionKey',sourceValueKey:'regionId',required:false},{parameterName:'brandKey',sourceValueKey:'brandCode',required:true},{parameterName:'numberKey',sourceValueKey:'numberId',required:false},{parameterName:'activeKey',sourceValueKey:'active',required:false}];
 h.caps.B.queryConditions=bindings.map(row=>({...declared(row.parameterName,source.returnFields.find(x=>x.key===row.sourceValueKey).valueType,source.returnFields.find(x=>x.key===row.sourceValueKey).valueDomain),required:false,sourceKind:'*',sourceCardinality:'single',valueKey:row.sourceValueKey}));
 delete h.field('B').parameterBinding;h.revise('B',{parameterBindings:bindings});return h;
}
(async()=>{
 let h=setup();check(!h.condition('B').ready,'a required second mapping waits for the common upstream record');check(!(await h.query('B')).ok&&h.queries.length===0,'no request is made before the required source');
 await h.pick('A','A1');equal(h.condition('B').params,{regionKey:'R1',brandKey:'BR1',numberKey:0,activeKey:false},'all fields are extracted from the same selected record, retaining 0/false');
 const selected=JSON.stringify(h.values.A);check((await h.query('B')).ok,'full list dispatches through actual shared runtime');equal(h.queries.at(-1).params,{regionKey:'R1',brandKey:'BR1',numberKey:0,activeKey:false},'adapter receives a single complete parameter object');check(JSON.stringify(h.values.A)===selected,'query does not rewrite the upstream selected record');
 check(h.choose('B','B1')&&h.valid('B').ok,'the complete current result can be selected');
 const old=h.condition('B').stamp,pending=h.delay('B'),query=h.query('B');await Promise.resolve();h.set('A',{...h.values.A,sourceValues:{...h.values.A.sourceValues,brandCode:'BR9'}});
 check(h.condition('B').stamp!==old&&!h.valid('B').ok,'changing only second mapped property invalidates scope and prior selection');pending.resolve(h.rows.B);check(!(await query).ok,'old response cannot authorize selection after second property changes');
 check((await h.query('B')).ok&&h.queries.at(-1).params.brandKey==='BR9','next request uses updated second parameter');
 const third=h.condition('B').stamp;h.set('A',{...h.values.A,sourceValues:{...h.values.A.sourceValues,numberId:7}});check(third!==h.condition('B').stamp,'third mapped property also participates in request version');
 await h.query('B');check(h.queries.at(-1).params.numberKey===7,'updated third value is dispatched');
 h.set('A',{...h.values.A,sourceValues:{...h.values.A.sourceValues,regionId:'',numberId:null,active:undefined}});equal(h.condition('B').params,{brandKey:'BR9'},'empty/null/undefined optional properties omit only their own keys');
 check((await h.query('B')).ok,'remaining valid parameters still query');equal(h.queries.at(-1).params,{brandKey:'BR9'},'other parameters survive optional omissions');
 h.set('A',{...h.values.A,sourceValues:{...h.values.A.sourceValues,brandCode:''}});const before=h.queries.length;check(!h.condition('B').ready&&h.condition('B').missingParameters.includes('brandKey'),'missing second required value blocks the complete object');const missing=await h.query('B');check(!missing.ok&&missing.message.includes('brandKey')&&h.queries.length===before,'missing-value feedback names the actual parameter and sends no partial query');
 h=setup();await h.pick('A','A1');
 for(const invalid of ['0',{},[],NaN,Infinity]){h.set('A',{...h.values.A,sourceValues:{...h.values.A.sourceValues,numberId:invalid}});const requests=h.queries.length,result=await h.query('B');check(!result.ok&&result.code==='value_type_mismatch'&&h.queries.length===requests,'present invalid optional numeric values are blocked, never omitted');}
 h=setup();h.field('B').parameterBindings.forEach(row=>row.required=false);h.render();check(h.condition('B').ready,'all optional mappings can query with no selection');await h.query('B');equal(h.queries.at(-1).params,{},'no selected upstream means all optional parameters omitted');
 await h.pick('A','A1');h.set('A',{...h.values.A,state:'pending'});const invalidSource=h.queries.length;check(!(await h.query('B')).ok&&h.queries.length===invalidSource,'an invalid populated upstream cannot be treated as absent even when all rows optional');
 h=setup();await h.pick('A','A1');const rows=structuredClone(h.field('B').parameterBindings);rows[1].parameterName=rows[0].parameterName;h.revise('B',{parameterBindings:rows});check(!(await h.query('B')).ok&&h.queries.filter(q=>q.id==='B').length===0,'duplicate parameter names never overwrite one another at dispatch');
 h=setup();await h.pick('A','A1');h.caps.B.queryConditions[2].required=true;h.set('A',{...h.values.A,sourceValues:{...h.values.A.sourceValues,numberId:null}});const declaration=h.queries.length;check((await h.query('B')).ok&&h.queries.length===declaration+1&&!Object.hasOwn(h.queries.at(-1).params,'numberKey'),'row-level optional setting controls omission even when an adapter hint marks that parameter required');
 h=setup();await h.pick('A','A1');const delayed=h.delay('B'),revoked=h.query('B');await Promise.resolve();h.source('A',false);delayed.resolve(h.rows.B);check(!(await revoked).ok,'source revocation still invalidates the full multi-parameter request');
 console.log(JSON.stringify({ok:true,assertions,scope:'full same-record parameters, 0/false, optional omission, typed errors, second/third-property races and live permission'}));
})().catch(error=>{console.error(error);process.exitCode=1;});
