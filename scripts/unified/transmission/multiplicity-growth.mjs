import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {visits} from './multiplicity-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U917b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U917b',lesson:'multiplicity',release:'U917a',before:'U914b',affected:['SKBN']});
  const paired=read('docs/unified/evidence/U917b-general.json.gz');
  const addressed=paired.items.filter(q=>q.arm==='active').map(({result:r})=>{
    const calls=visits(r);
    const first=k=>r.events.findIndex(e=>e.proof.acquisition?.recognition?.[k])+1||null;
    return {code:r.code,invited:first('registered'),confirmed:first('candidate'),introduced:calls[0]?.at??null,
      decisions:calls.filter(x=>x.issued).length,replies:calls.filter(x=>x.equal).length,
      tried:calls.length,proposed:calls.filter(q=>q.created).length,
      capacities:calls.filter(q=>q.status).length,attested:calls.filter(q=>q.hall).length,
      revisited:calls.filter(q=>q.restored).length};
  });
  assert.equal(addressed.find(t=>t.code==='SKBN').replies,84);
  assert.equal(output.comparison.added.length,1);
  const {adverse,interaction,effects,evidence,opportunity}=control.report.combined;
  const token='multiplicity/rebind';
  for(const target of Object.keys(effects)){
    const r=effects[target];
    for(const [arm,claim]of [
      ['previous','retain a function without carrying over its old multiplicity'],
      ['withheld','enable the shared proposal after deriving the need'],
      ['unpaid','allow a within-game relation to survive one credit'],
      ['single','allow a different number of carriers'],
      ['rigid','distinguish contact from motion of the entire group'],
      ['fixed','recover a new spatial pitch'],['separate','reconcile partial matches jointly'],
      ['visibility','consider an ink that can disappear into its background'],
      ['parent','use relational availability instead of counting'],
      ['local','compare recipients for competing resources'],['nocapacity','check supply before search'],
      ['shortage','query a form for the capacity bound'],['direct','use records instead of direct evaluation'],
      ['free','require access to the side needed to transmit'],
      ['cheap','price a joint assignment in route generation'],
      ['unit','weight the remaining effort more heavily'],['inverted','vary ordering of directions'],
      ['frozen','remove laws contradicted by the next observation'],
      ['fresh','retain a continuation after checking each remaining transition']
    ]){
      assert.deepEqual(visits(get(arm,target)),r[arm].calls);
      const diff=r.combined.won-r[arm].won;
      const assessment=diff>0?'more credits in development':diff<0?'fewer credits in development':
        !r[arm].calls.length&&!r.combined.calls.length?'no distribution offered, inspect registration separately':
        r[arm].first?'different commands at equal credit':'same commands, inspect cost and evidence separately';
      record('SKBN',token,target,'combined',arm,claim,diff,assessment);
      const link=output.links.at(-1);
      link.circumstance={request:'re-identify function after local movement at contact',
        witness:r.combined.jobs.candidate,meeting:r.combined.calls[0]?.at??null,
        offers:r.combined.forecasts,firstCommandDifference:r[arm].first,
        firstDebitDifference:r[arm].firstBill,firstModelDifference:r[arm].firstDistribution,
        observations:r.combined.verified,credits:diff};
      link.reverse='N3 keep a reusable function if representation changes, no proof of autonomous retention';
    }
  }
  Object.assign(output.comparison,{addressed,interaction,adverse,evidence,opportunity});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.interaction.SKBN.levels,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
