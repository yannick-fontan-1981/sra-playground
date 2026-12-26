// Pair two releases. The selection can be enlarged, never silently
// narrowed. A previously measured view may now cover the full panel.
// Each independent replay is checked in its original, unfiltered order.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,matchSet,totals,sum} from './harness.mjs';
import {contrast} from './factored-results.mjs';
import {transferScore} from './transfer-score.mjs';
import {validate} from './transfer-views.mjs';

export function paired(before,after){
  const names=new Set(before.rows.map(t=>t.code));
  const index=new Map(after.rows.map(t=>[t.code,t]));
  matchSet(after.rows,[...index.keys()]);
  const subset=after.rows.filter(t=>names.has(t.code));
  matchSet(subset,[...names]);
  const same=before.rows.filter(t=>{
    const next=index.get(t.code);
    assert.equal(t.memoryDigest,next.memoryDigest);
    if(t.hash!==next.hash)return false;
    for(const k of ['won','state','physical'])assert.equal(t[k],next[k]);
    return true;
  });
  const {gained,lost,completed,broken}=contrast(before,{...after,rows:subset});
  const brief=rows=>{
    const {games,finished,won,gestures}=totals(rows);
    return {games,finished,won,gestures};
  };
  return {view:before.manifest.view,before:brief(before.rows),after:brief(subset),
    same:same.length,gained,lost,completed,broken};
}

async function campaign(native,projections){
  const data=read(native);
  await transferScore(data);
  const pilot=data.arms.at(-1);
  const frames=new Map();
  for(const file of projections)for(const {view,result,proof} of read(file)){
    const i=result.arms.findIndex(a=>a.manifest.policy===pilot.manifest.policy);
    assert(i>=0&&!frames.has(view),'Unknown or duplicate projected pilot');
    const arm=result.arms[i];
    await validate(arm,pilot,view,proof[i]);
    frames.set(view,arm);
  }
  return {native:data.arms,frames};
}

export async function qualify(older,newer,first,second){
  const a=await campaign(older,first),b=await campaign(newer,second);
  assert.deepEqual([...a.frames.keys()].sort(),[...b.frames.keys()].sort());
  const native=a.native.map((arm,i)=>paired(arm,b.native[i]));
  const views=[...a.frames].map(([view,arm])=>paired(arm,b.frames.get(view)));
  const trials=[...native,...views];
  const lost=trials.filter(t=>Object.keys(t.lost).length).length;
  return {before:a.native.at(-1).manifest,after:b.native.at(-1).manifest,native,views,
    cases:sum(trials,t=>t.before.games),identical:sum(trials,t=>t.same),conditionsWithLosses:lost};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [before,after,oldViews,newViews,out]=process.argv.slice(2);
  const report=await qualify(before,after,oldViews.split(','),newViews.split(','));
  if(out)save(out,report);
  const {cases,identical,conditionsWithLosses}=report;
  console.log({cases,identical,conditionsWithLosses});
  if(conditionsWithLosses)process.exitCode=1;
}
