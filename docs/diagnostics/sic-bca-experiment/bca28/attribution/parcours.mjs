// Run with Node 24 from the repository root at the tested source. No files in src are modified.
import { registerHooks } from 'node:module';
import { existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const [mode,game,output]=process.argv.slice(2);
assert.ok(['off','no-checks','no-memory','model-only','reference'].includes(mode));
assert.ok(['SS10','SS11'].includes(game));
assert.ok(output&&!existsSync(output));
const {depth,cap}=game==='SS10'?{depth:7,cap:150}:{depth:5,cap:240};
const stats=globalThis.instruments={entered:0,interpreted:0,lines:0,disputed:0,priorExplanations:0,proofs:0,checked:0};
const changed=[];
const hook=registerHooks({load(url,ctx,next){
 const result=next(url,ctx);
 function edit(before,after){
  const src=String(result.source);
  assert.equal(src.split(before).length,2,before);
  result.source=src.replace(before,after);changed.push(before);
 }
 if(url.endsWith('/observed-actor-composition.ts')){
  edit('  const result=await composeAccess({tiles:scene.tiles,',`  globalThis.instruments.entered++;globalThis.instruments.priorExplanations+=memory.explanations?.length??0;
  ${mode==='off'?'return;':''}
  const result=await composeAccess({tiles:scene.tiles,`);
  edit('const item=disputeFor(h.relayField.access.scope,','globalThis.instruments.disputed++;const item=disputeFor(h.relayField.access.scope,');
  edit('if(proofs.length)h.transfer.explanations=', 'globalThis.instruments.proofs+=proofs.length;if(proofs.length)h.transfer.explanations=');
  if(mode==='no-memory'||mode==='model-only'){
   edit('otherSituations(memory.explanations??[],o.observation_ref,access.claims)','[]');
   edit('explainSuccess(access.source,access.observations,a.observation_ref)','[]');
   edit('h.disputes=[...(h.disputes??[]),item].slice(-64);','delete h.disputes;');
  }
 }
 if(url.endsWith('/coherence-access.ts')){
  edit('  const {model:m,access,start}=scene;', '  globalThis.instruments.interpreted++;const {model:m,access,start}=scene;');
  edit('  if(!line?.length)return;', '  if(!line?.length)return;globalThis.instruments.lines++;');
  if(mode==='no-checks'||mode==='model-only')edit('const claims=explainRoute(m,access,line);','const claims=line.map(()=>[]);');
  else edit('const claims=explainRoute(m,access,line);','globalThis.instruments.checked++;const claims=explainRoute(m,access,line);');
  if(mode==='no-memory'||mode==='model-only')edit('m.refutedTransitions=rejectedForecasts(access.scope,disputes);','m.refutedTransitions=new Set();');
 }
 return result;
}});
Object.assign(process.env,{SIC_STUDY_CONTINUITY:'1',SIC_STUDY_WORKERS:'1',SIC_STUDY_SOLVER:'sic'});
process.argv=[process.argv[0],'scripts/compare-source100.mjs','.','.',output,game,'1',String(depth),String(cap)];
try{await import(pathToFileURL(resolve('scripts/compare-source100.mjs')).href)}finally{hook.deregister()}
assert.ok(changed.length>=6&&stats.entered);
console.log(mode,game,stats);
writeFileSync(output+'.audit.json',JSON.stringify({mode,game,stats,changed},null,2)+'\n');
