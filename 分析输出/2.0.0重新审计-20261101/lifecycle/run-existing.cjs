'use strict';
// Read-only existing suites; every fixture uses Map-only localStorage, no browser/provider.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.resolve(__dirname,'../../../2.0.0/prototype');
const suites=['check-four-node-model.cjs','check-four-node-audit-model.cjs','check-end-action.cjs','check-local-tenant-flow.cjs','check-direct-followup-model.cjs','check-four-node-execution.cjs','check-four-node-workspace.cjs'];
const results=[];
for(const name of suites){const file=path.join(root,'scripts',name),out=path.join(__dirname,name+'.json');const ret=cp.spawnSync(process.execPath,[file,'--output',out],{cwd:root,encoding:'utf8'});let report;try{report=JSON.parse(fs.readFileSync(out,'utf8'));}catch(e){report={failed:1,error:e.message,stdout:ret.stdout,stderr:ret.stderr};}results.push({suite:name,exitCode:ret.status,passed:report.passed,failed:report.failed,stderr:ret.stderr});}
const bundle=fs.readFileSync(path.join(root,'js/modules/cloud.bundle.js'),'utf8'),box={window:{}};vm.createContext(box);vm.runInContext(bundle,box);const scripts=[...box.window.DNativeModules.cloud.html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const built=scripts.find(s=>s.startsWith('/** 品牌共用业务流转'));fs.writeFileSync(path.join(__dirname,'built-business-flow-store.js'),built);
// build-modules applies current_planning_build.py:114-115 after injection;
// template_lifecycle_build.py appends a distinct block after this model.
const source=fs.readFileSync(path.join(root,'scripts/four-node-model.js'),'utf8').replaceAll('legacyEntries','professionalEntries').replaceAll("r.categoryId==='LEGACY-CUSTOMER'||",'');const start=built.indexOf('  // Four-node planning model,'),catalogStart=built.indexOf('  function catalogs(brandId){',start),end=built.indexOf('\n',catalogStart)+1,embedded=built.slice(start,end);
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const consistency={cloudSha256:sha(bundle),modelSourceSha256:sha(source),modelEmbeddedSha256:sha(embedded),modelExact:source===embedded,modelTrimExact:source.trim()===embedded.trim(),workspaceExact:scripts.includes(fs.readFileSync(path.join(root,'js/adapters/four-node-workspace.js'),'utf8')),executionExact:scripts.includes(fs.readFileSync(path.join(root,'js/adapters/four-node-execution.js'),'utf8')),builtStoreLines:built.split('\n').length};
const output={at:new Date().toISOString(),suites:results,passed:results.reduce((n,x)=>n+(x.passed||0),0),failed:results.reduce((n,x)=>n+(x.failed||0),0),consistency};fs.writeFileSync(path.join(__dirname,'existing-summary.json'),JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify(output,null,2));process.exitCode=output.failed?1:0;
