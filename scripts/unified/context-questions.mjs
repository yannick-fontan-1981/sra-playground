// Replay public decisions chronologically. Alternative measurements are
// available only to the assessor, never to the local ledger. A proposal
// made at another player's recorded decision is not an autonomous move.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,matchSet,read,save} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {ContextLenses,lensPrior} from '../../src/gsa/factors/context-lenses.mjs';
import {askContext,checkQuestion,questionCounts} from '../../src/gsa/factors/context-question.mjs';
const breakdown=()=>({trials:0,first:0,alternatives:0,better:0,worse:0,identical:0,earned:0,discarded:0});
export function study(events,monitor,bank,ask=askContext){
  for(const input of [events,monitor]){
    assert.equal(input.proof,digest(input.data));
    matchSet(input.data,successes);
  }
  assert.equal(bank.exposures,monitor.proof);
  const models=bank.folds.map(f=>{
    assert.equal(f.hash,digest(f.models));assert(!f.donors.some(k=>f.test.includes(k)));
    return lensPrior(f.models);
  });
  const counts=questionCounts(),channels={},perGame=[],quality=breakdown();
  for(const record of events.data){
    const {code}=record;
    const keys=bank.folds.flatMap((t,i)=>t.test.includes(code)?[i]:[]);
    assert.equal(keys.length,1);
    const ledger=new ContextLenses(models[keys[0]]),scores=breakdown();
    const measured=monitor.data.find(t=>t.code===code);
    assert.equal(measured.source,record.source);
    let cursor=0;
    for(const row of record.rows){
      const menu=row.menu.map(t=>({claims:t.map(([path,linked])=>({path,other:linked?[true]:[]}))}));
      const test=ask(ledger,menu,counts);
      // Read assessor data only after committing the question.
      const actual=measured.rows[cursor];
      assert.deepEqual(actual.after,row.after);
      if(test){
        const a=test.at,slot=measured.rows[cursor+a];
        assert.deepEqual(slot.menu[0][test.index][0],test.branch);
        checkQuestion(test,a,slot.after,counts);
        const channel=channels[test.channel]??=breakdown();
        for(const t of [quality,channel,scores]){
          t.trials++;
          if(!a){t.first++;continue}
          t.alternatives++;
          t[row.values[0]<row.values[a]?'better':row.values[0]>row.values[a]?'worse':'identical']++;
          t.earned+=+(row.values[a]===2&&row.values[0]!==2);
          t.discarded+=+(row.values[a]!==2&&row.values[0]===2);
        }
      }
      ledger.observe(menu[0].claims.map(({path},i)=>({path,values:row.after[i]})));
      cursor+=menu.length;
    }
    assert.equal(cursor,measured.rows.length);
    perGame.push({code,...scores});
  }
  return {scope:'Admitted development only. Chronological local updates use the recorded intervention only. Results of alternatives are read independently after the question. A tie may favour the recorded decision. Real intervention and restoration costs are not measured.',
    data:events.proof,interventions:monitor.proof,counts,quality,channels,perGame};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const report=study(read(process.argv[2]),read(process.argv[3]),read(process.argv[4]));
  save(process.argv[5],report);
  console.log(JSON.stringify(report.counts));console.log(JSON.stringify(report.quality));console.log(JSON.stringify(report.channels));
}
