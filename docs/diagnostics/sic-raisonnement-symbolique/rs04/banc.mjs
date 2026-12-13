// Node 24. Le hook s'applique uniquement à ce processus de mesure.
import {registerHooks} from 'node:module';
import {existsSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const [mode,game,output]=process.argv.slice(2);
assert.ok(['A','B','C','D','E'].includes(mode));
assert.ok(['SS10','SS11','transfert'].includes(game));
assert.ok(output&&!existsSync(output)&&!existsSync(output+'.audit.json'));
const traces=[];
const hook=registerHooks({load(url,ctx,next){
  const result=next(url,ctx);
  function edit(before,after){
    const src=String(result.source);
    assert.equal(src.split(before).length,2,before);
    result.source=src.replace(before,after);
  }
  if(url.endsWith('/sic/observed-relay-plan.ts')){
    edit('function ordering(model:', 'export function ordering(model:');
    edit('    const node=dequeue(queue);','    rank.inspect?.(read,queue);const node=dequeue(queue);');
  }
  if(url.endsWith('/sic/coherence-access.ts')){
    const src=String(result.source);
    const i=src.indexOf('  const axis=access.pistons[access.covered]!;');
    const j=src.indexOf('  const line=await findRelayPlan(m,start,',i);
    assert.ok(i>0&&j>i);
    edit(src.slice(i,j),(mode==='A'?src.slice(i,j).replace('const rank=','const origin='):'')+
      '  const rank=globalThis.rs04(scene,input,'+(mode==='A'?'origin':'undefined')+');\n');
    edit('  if(!line?.length)return;', '  rank.finish(line);if(!line?.length)return;');
  }
  return result;
}});
const {ordering}=await import('../../../../src/sic/observed-relay-plan.ts');
const preparer=['A','B'].includes(mode)?null:(await import('./priorite.mjs')).preparer;
globalThis.rs04=(scene,input,origin)=>{
  const base=ordering(scene.model,19);
  const essai=preparer?.(scene,input,base,mode);
  const trace=Object.assign(essai?.trace??{},{source:input.evidence,examines:0});
  traces.push(trace);
  const rank=origin??essai?.rank??base;
  rank.inspect=(n,q)=>{trace.examines=n+1;essai?.inspect(n,q)};
  rank.finish=line=>{trace.physiques=line?.length??0};
  return rank;
};
try{
  if(game==='transfert')await import('../../sic-bca-experiment/bca28/transfert.mjs');
  else{
    Object.assign(process.env,{SIC_STUDY_CONTINUITY:'1',SIC_STUDY_WORKERS:'1',SIC_STUDY_SOLVER:'sic'});
    const [depth,cap]=game==='SS10'?['7','150']:['5','240'];
    process.argv=[process.argv[0],'scripts/compare-source100.mjs','.','.',output,game,'1',depth,cap];
    await import('../../../../scripts/compare-source100.mjs');
  }
  assert.ok(traces.length);
}finally{
  hook.deregister();
  delete globalThis.rs04;
  writeFileSync(output+'.audit.json',JSON.stringify({mode,game,traces},null,2)+'\n');
  console.log(mode,game,traces.map(t=>[t.examines,t.physiques]));
}
