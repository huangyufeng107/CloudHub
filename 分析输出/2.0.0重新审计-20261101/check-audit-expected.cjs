'use strict';
// Correct-behavior regression expectations. Current defects must FAIL these checks.
// Current actual bundle, isolated Map storage; no output files, browser, or network.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../2.0.0/prototype'),{setup,success}=require(path.join(root,'scripts/check-four-node-model.cjs'));
function plan(f,endAction='DIRECT_FOLLOWUP'){
 return f.bindCustom([{nodeId:'CALL',name:'当前人工',type:'PROCESS',recipient:{kind:'TENANT',scope:'CURRENT'},methods:['MANUAL'],next:['END']},{nodeId:'END',name:'结束',type:'END',endAction,next:[]}],[{edgeId:'DONE',fromNodeId:'CALL',toNodeId:'END',branch:{kind:'ELSE',priority:1},conditions:{enabled:false,mode:'ALL',rules:[]}}]);
}
function finish(f,id,value='本次正式内容'){f.arrange(id);const seg=success(f.s.start(id,{}));f.finish(id,seg);success(f.s.saveResult(id,{segmentId:seg.segmentId,values:{'FOLLOW-NOTE':value},providedFieldIds:['FOLLOW-NOTE']}));return seg;}
function end(f,id){const e=success(f.s.evaluatePaths(id));success(f.s.advance(id,{edgeId:'DONE',nextNodeId:'END'},{expectedEvaluationToken:e.evaluationToken}));}
function authorizer(f){const c={account:{id:f.state.accountId},scope:{kind:'tenant',id:f.state.tenantId,tenant:{modules:{ai:true,cloud:true}},grant:{role:'admin',modules:['ai','cloud'],moduleRoles:{ai:'admin',cloud:'admin'}}}};const b={DSession:{context:()=>c,allowed:()=>true,canWrite:()=>true}};b.window=b;vm.createContext(b);vm.runInContext(fs.readFileSync(path.join(root,'js/components/business-link.js'),'utf8'),b);f.b.parent.DBusinessLink=b.DBusinessLink;}
const tests=[];
function check(id,name,run){const observation={};try{run(observation);tests.push({id,name,status:'pass',observation});}catch(error){tests.push({id,name,status:'fail',failureType:error.code==='ERR_ASSERTION'?'correct-behavior-expectation':'test-infrastructure',message:error.message,observation});}}
const selected=process.argv.includes('--case')?process.argv[process.argv.indexOf('--case')+1]:null;
if(!selected||selected==='AUD-01')check('AUD-01','当前允许的废弃重开链不能在必要本人后来补齐后仍永久无法完成DIRECT',o=>{
 const f=setup();plan(f);const id=f.imported('AUDIT-OLD-ABANDONED');f.arrange(id);const old=success(f.s.start(id,{}));f.finish(id,old);success(f.s.abandon(id,{reason:'停止旧办理并保留事实'}));success(f.s.reopen(id,{}));finish(f,id);end(f,id);finish(f,id);success(f.s.saveResult(id,{segmentId:old.segmentId,values:{'FOLLOW-NOTE':'原办理人后来补齐'},providedFieldIds:['FOLLOW-NOTE']}));
 const r=success(f.s.detail(id)),ret=f.s.completeDirect(id,{outcomeCode:'SUCCESS'}),flow=f.s.enableFlowContext(id);const prior=r.rounds[0].segments[0];Object.assign(o,{old:{abandoned:prior.abandoned,contentSaved:prior.contentSaved,archived:prior.archived,archiveState:prior.archiveState},currentMode:r.handlingMode,completion:{status:ret.status,code:ret.error?.code},enableFlowAfterOriginalContentSaved:{status:flow.status,code:flow.error?.code}});assert.equal(ret.status,'success','old controlled terminal state plus original-person content must not leave the current completed DIRECT cycle irrecoverable');
});
if(!selected||selected==='AUD-02')check('AUD-02','分类未允许DIRECT时，历史END人工来源不应授权新的AI或预外呼周期',o=>{
 o.methods=[];
 for(const method of ['AI','PREDICTIVE']){const f=setup();plan(f);const id=f.imported('AUDIT-END-'+method);finish(f,id);end(f,id);authorizer(f);success(f.s.completeDirect(id,{outcomeCode:'NO_CALL',reason:'本次无需联系'}));const ret=f.s.resumeDirect(id,{directMethod:method,...(method==='AI'?{aiSceneId:'SCENE-'+f.hq}:{})});o.methods.push({method,categoryAllows:f.b.CustomerBusiness.get('lead',f.scope).allowDirectFollowup===true,status:ret.status,code:ret.error?.code,originCycle:ret.data?.endFollowupOrigin?.directCycleId,currentCycle:ret.data?.directCycleId});}
 assert(o.methods.every(x=>x.status==='failed'&&x.code==='DIRECT_NOT_ALLOWED'),'new cycles must recheck the current category allowDirectFollowup; both methods were accepted instead');
});
if(!selected||selected==='AUD-03')check('AUD-03','ABANDONING仍应准确记录原已受理排队attempt的真实拨打回执',o=>{
 const f=setup();f.bindPlan('lead','AI');const id=f.imported('AUDIT-DIAL-IN-STOP',undefined,{aiSceneId:'SCENE-'+f.hq});f.arrange(id,undefined,'SCENE-'+f.hq);const seg=success(f.s.start(id,{}));f.event(id,seg,'attempt-start',{attemptId:'QUEUED',actualDialed:false});const run=success(f.s.abandon(id,{reason:'停止请求未确认'}));const received=f.event(id,seg,'attempt-dialed',{attemptId:'QUEUED'}),row=success(f.s.detail(id));Object.assign(o,{runStatus:run.status,call:received.calls[0],dials:row.statistics.dials,factConflict:received.factConflict});assert.equal(received.calls[0].dialed,true,'a stopping request is not proof that this already accepted attempt never dialed');assert.equal(row.statistics.dials,1);
});
const report={schema:'reaudit-correct-behavior@1',at:new Date().toISOString(),scope:'actual current cloud bundle with synthetic VM storage; correct behavior expectations, not production integration',passed:tests.filter(t=>t.status==='pass').length,failed:tests.filter(t=>t.status==='fail').length,infrastructureErrors:tests.filter(t=>t.failureType==='test-infrastructure').length,tests};
console.log(JSON.stringify(report,null,2));process.exitCode=report.failed?1:0;
