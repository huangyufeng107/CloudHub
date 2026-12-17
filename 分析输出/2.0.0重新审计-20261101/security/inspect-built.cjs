'use strict';
// Read only current 2.0.0 artifact. Stdout only, no subprocess, browser, server or network.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../../../2.0.0/prototype');
const box={window:{}};vm.createContext(box);vm.runInContext(fs.readFileSync(path.join(root,'js/modules/cloud.bundle.js'),'utf8'),box);
const scripts=[...box.window.DNativeModules.cloud.html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const ledger=scripts.find(s=>s.startsWith('/** 品牌共用业务流转'));
const lines=ledger.split('\n');
const tokens=['function access(', 'function requestAllowed(', 'function requestStatus(', 'function reconcile(', 'function commit(', 'function project(', 'function fourBaseRequestAllowed(', 'function fourReviewAuthorized('];
for(const token of tokens){for(let i=0;i<lines.length;i++)if(lines[i].includes(token)){console.log('\n### built-ledger '+token+' @ '+(i+1));for(let j=Math.max(0,i-2);j<Math.min(lines.length,i+23);j++)console.log((j+1)+': '+lines[j]);}}
console.log('\n### identity scripts');scripts.forEach((s,i)=>{if(/DProductionAccess|DResourceAccess/.test(s))console.log(i+' '+s.slice(0,160));});
console.log('\n### source identity');console.log('modelEmbeddedExactly='+ledger.includes(fs.readFileSync(path.join(root,'scripts/four-node-model.js'),'utf8')));console.log('executionEmbeddedExactly='+scripts.some(s=>s.includes(fs.readFileSync(path.join(root,'js/adapters/four-node-execution.js'),'utf8'))));
