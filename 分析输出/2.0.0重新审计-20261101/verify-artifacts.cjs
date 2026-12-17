'use strict';
// Parse runtime scripts only; no prototype execution, rebuild or writes.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../2.0.0/prototype'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const entry=require(path.join(root,'scripts/entry-asset-contracts.cjs'))(root),modules=[];
let cloudScripts;
for(const name of ['ai','cloud']){
 const source=read('js/modules/'+name+'.bundle.js'),box={window:{}};vm.createContext(box);vm.runInContext(source,box);
 const html=box.window.DNativeModules[name].html,scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 scripts.forEach((code,i)=>new vm.Script(code,{filename:name+'-inline-'+i+'.js'}));
 assert(html.includes("connect-src 'none'"));
 modules.push({name,inlineScriptCount:scripts.length,allParsed:true,connectNone:true,sha256:sha(source)});
 if(name==='cloud')cloudScripts=scripts;
}
const ledger=cloudScripts.find(s=>s.startsWith('/** 品牌共用业务流转'));
const source=read('scripts/four-node-model.js').replaceAll('legacyEntries','professionalEntries').replaceAll("r.categoryId==='LEGACY-CUSTOMER'||",'');
const start=ledger.indexOf('  // Four-node planning model,'),catalog=ledger.indexOf('  function catalogs(brandId){',start),end=ledger.indexOf('\n',catalog)+1,embedded=ledger.slice(start,end);
const consistency={modelExactAfterDocumentedBuildTransforms:source===embedded,modelSha256:sha(source),embeddedSha256:sha(embedded),workspaceExact:cloudScripts.includes(read('js/adapters/four-node-workspace.js')),executionExact:cloudScripts.includes(read('js/adapters/four-node-execution.js'))};
assert(consistency.modelExactAfterDocumentedBuildTransforms&&consistency.workspaceExact&&consistency.executionExact);
console.log(JSON.stringify({at:new Date().toISOString(),scope:'current entry assets and all inline scripts in both runtime bundles; selected model/adapter consistency only',entry,modules,consistency},null,2));
