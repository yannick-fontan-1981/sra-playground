// Compare the passive forecast to the intervention on the previously
// admitted development worlds, independent of the protected assessment.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,evidence,digest,sum,save} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {participantCounts} from '../../src/gsa/factors/participant-study.mjs';

function readArm(path,mode){
  const policy='counted-factored'+(mode==='passive'?'silentparticipants':'sharedparticipants');
  const root=join(path,(mode==='passive'?'U559d':'U559c')+'-development','native',policy);
  const {manifest,rows,summary}=read(join(root,'panel.json.gz'));
  assert.equal(manifest.policy,policy);
  const checked=read(join(root,'checked.json.gz'));
  assert.deepEqual(rows.map(t=>t.code).sort(),successes);
  assert.equal(checked.executed,summary.gestures);
  const stats=participantCounts();
  const records=rows.map(row=>{
    const code=row.code,raw=read(join(root,code+'.json.gz'));
    const check=checked.runs.find(t=>t.code===code);
    assert.equal(digest(row.steps),check.hash);assert.equal(row.hash,check.hash);
    assert.equal(row.won,check.won);assert.equal(row.steps.length,check.count);
    assert.equal(raw.sha256,digest(raw.receipt));
    const r=raw.receipt.unified,observation=r.knowledge.factored.participantStudy;
    assert.deepEqual(Object.keys(observation).sort(),Object.keys(stats).sort());
    for(const k in stats){
      assert(Number.isSafeInteger(observation[k])&&observation[k]>=0);
      stats[k]+=observation[k];
    }
    assert.equal(observation.executed+observation.interrupted,observation.switched);
    assert.equal(observation.tracked+observation.missing,observation.readings);
    assert.equal(observation.stationary+observation.shifted,observation.tracked);
    const changes=r.decisions.flatMap((t,i)=>{
      const record=t.modeling?.question?.participantStudy;
      if(!record)return [];
      assert.notEqual(record.proposed,record.held);
      assert(record.gain>0);
      return [{i,...record}];
    });
    assert.equal(changes.length,observation.switched);
    if(mode==='passive')assert(!changes.length);
    return {code,hash:row.hash,opening:row.opening,won:row.won,gestures:row.steps.length,
      cpuUs:row.cpuUs,observation,changes};
  });
  const universes=Object.fromEntries(Object.keys(stats).map(k=>[k,sum(records,t=>+(t.observation[k]>0))]));
  return {records,report:{manifest,summary,stats,universes,proof:digest(records),replayed:checked.executed}};
}
export function main(path){
  const passive=readArm(path,'passive'),active=readArm(path,'active');
  for(const field of ['fingerprint','node','source','view'])
    assert.equal(active.report.manifest[field],passive.report.manifest[field]);
  const pairs=passive.records.map(w=>{
    const t=active.records.find(v=>v.code===w.code);
    assert.equal(t.opening,w.opening);
    return {same:t.hash===w.hash,won:t.won-w.won,gestures:t.gestures-w.gestures};
  });
  const records={passive:passive.records,active:active.records};
  const summary={protocol:digest(read(evidence+'U559a-protocol.json')),proof:digest(records),
    active:active.report,passive:passive.report,identical:pairs.filter(t=>t.same).length,delta:sum(pairs,t=>t.gestures),
    gains:sum(pairs,t=>Math.max(0,t.won)),losses:sum(pairs,t=>Math.max(0,-t.won))};
  if(process.argv.includes('--save')){
    save(evidence+'U559e-conditional.json',summary);
    save(evidence+'U559e-conditional.json.gz',{summary,records});
  }
  console.log(summary.identical,summary.delta,summary.gains,summary.losses);
  console.log(JSON.stringify(active.report.stats));
}
if(import.meta.main)main(process.argv[2]);
