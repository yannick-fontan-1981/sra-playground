// Aggregate verdicts only. Never read any hidden outcome or failed run.
import {readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {read,digest,save,evidence} from './harness.mjs';

// A lower-numbered run can finish after the last requested receipt.
export function series(reference,first,last,asOf=read(evidence+last+'-verdict.json').recordedAt){
  assert(Number.isFinite(Date.parse(asOf)));
  const base=read(evidence+reference+'-verdict.json');
  const rows=[];
  for(const name of readdirSync(evidence).sort()){
    const key=name.match(/^(U\d{3}[a-z])-verdict\.json$/)?.[1];
    if(!key||key<first||key>last)continue;
    const verdict=read(evidence+name);
    const state=verdict.baseline?.incumbent;
    if(state?.key!==reference)continue;
    assert(Number.isFinite(Date.parse(verdict.recordedAt)));
    if(Date.parse(verdict.recordedAt)>Date.parse(asOf))continue;
    assert.equal(state.base,base.footprint);
    assert.equal(state.baseSteps,base.trajectory);
    assert.equal(verdict.examined,base.examined);
    assert.equal(verdict.totals.levels,base.totals.levels);
    assert.equal(verdict.totals.won-base.totals.won,state.gains-state.losses);
    assert.equal(verdict.totals.finished-base.totals.finished,state.additions.length-state.lost);
    rows.push({key,policy:verdict.policy,verdict:digest(verdict),trajectory:verdict.trajectory,
      finished:verdict.totals.finished,won:verdict.totals.won,gestures:verdict.totals.gestures,
      cpuUs:verdict.cost?.cpuUs,undo:verdict.cost?.undo,reset:verdict.cost?.reset,
      gains:state.gains,losses:state.losses,lost:state.lost,additions:state.additions.length});
  }
  const count=f=>rows.filter(f).length;
  return {scope:'Paired, masked panel comparisons with one fixed incumbent. Counts refer to variants. Some interventions have identical trajectories. No independence assumption, no counts of unique games affected across variants.',reference,first,last,source:digest(base),
    totals:{arms:rows.length,trajectories:new Set(rows.map(t=>t.trajectory)).size,
      changed:count(t=>t.trajectory!==base.trajectory),unaffected:count(t=>!t.losses&&!t.gains),
      costly:count(t=>t.losses),failedCompletions:count(t=>t.lost),improvedSome:count(t=>t.gains),
      gainsWithoutLoss:count(t=>t.gains&&!t.losses),newCompletions:count(t=>t.additions)},rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [reference,first,last,out,asOf]=process.argv.slice(2);
  const result=series(reference,first,last,asOf);
  console.log(result.totals);save(out,result);
}
