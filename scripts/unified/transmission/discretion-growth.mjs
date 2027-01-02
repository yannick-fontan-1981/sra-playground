import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {mark} from './discretion-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U924b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U924b',lesson:'discretion',release:'U924a',before:'U922b',affected:['SS05','SS18']});
  const paired=read('docs/unified/evidence/U924b-general.json.gz');
  const addressed=paired.items.filter(t=>t.arm==='active').map(t=>mark(t.result));
  assert.equal(output.comparison.added.length,2);
  const {interaction,links,diagnostic}=control.report.combined;
  const role='margin/defer',safety='concurrence/retain';
  // Holding the other mechanism fixed is essential. Also report the
  // effects when it is absent and the change after removing authority.
  for(const [target,rows] of Object.entries(links)){
    for(const [key,base,arm,claim] of [
      [role,'defer','previous','defer work if no single debit threatens the last unit'],
      [role,'combined','retain','defer work while keeping both valuations available'],
      [role,'combined','inspect','charge the unnecessary inspection despite the margin'],
      [role,'combined','observe','compute but ignore relief despite tight supply'],
      [role,'combined','absolute','price only loss of an essential resource'],
      [role,'combined','wide','include deposits outside the initial requirement'],
      [safety,'retain','previous','retain the earlier valuation despite the possible new valuation'],
      [safety,'combined','defer','retain the earlier valuation after deferral'],
      [safety,'retain','muted','remove the influence of the earlier valuation after computing it'],
      [safety,'retain','reverse','reverse the enumeration of available valuations'],
      [safety,'combined','inspect','accept the fee of concurrent examination even when unnecessary']
    ]){
      const r=rows[base],q=rows[arm],diff=r.won-q.won;
      const episode=get(base,target);
      const shown=key===role?r.margins:r.coexistence;
      const assessment=diff>0?'more development credits':diff<0?'fewer development credits':
        r.state!==q.state?'same score but different end':!shown.length?'no matching contrast observed':
        get(arm,target).hash!==episode.hash?'changed commands, same credit':'observed with no trajectory change';
      record(key===role?'SS05':'SS18',key,target,base,arm,claim,diff,assessment);
      const edge=output.links.at(-1);
      const t=get(arm,target);
      const change=episode.events.findIndex((e,i)=>
        digest(e.proof.cost.spent)!==digest(t.events[i]?.proof.cost.spent??null));
      edge.circumstance={observed:shown,revised:r.revised,earliestDebit:change<0?null:change+1,
        states:[r.state,q.state],credits:[r.credits,q.credits],causalUnit:diff>0?
          'first crossed boundary, later credits downstream':'no positive attribution'};
      edge.reverse=key===role?'N3 separate the price of inquiry from the authority to use its result':
        'N3 preserve an earlier preference when the competing calculation has nothing to contribute';
    }
  }
  Object.assign(output.comparison,{addressed,interaction,diagnostic});
  return output;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=growth();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(read(asset)),digest(x));
  console.log(x.comparison.totals,x.comparison.interaction.SS10.levels,x.extra.proofs.length,x.extra.cohort.count,digest(x));
}
