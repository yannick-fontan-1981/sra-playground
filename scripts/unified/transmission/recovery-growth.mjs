import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {mark} from './recovery-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U920b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U920b',lesson:'recovery',release:'U920a',before:'U917b',affected:['SS10']});
  const paired=read('docs/unified/evidence/U920b-general.json.gz');
  const addressed=paired.items.filter(t=>t.arm==='active').map(t=>mark(t.result));
  assert.equal(output.comparison.added.length,2);
  const {interaction,links,diagnostic}=control.report.combined;
  const role='explanation/distinguish',safety='recoverability/guard';
  // Holding the other mechanism fixed is essential. Also report the
  // effects when it is absent and the change after removing authority.
  for(const [target,rows] of Object.entries(links)){
    for(const [key,base,arm,claim] of [
      [role,'roles','previous','assign the rival functions without a means of avoiding risk'],
      [role,'combined','guard','assign rival functions while preserving a continuation'],
      [role,'combined','withheld','apply the revised account after the reply'],
      [role,'combined','noconfirmation','request a physical check of the surviving agent'],
      [role,'roles','immediate','request the same check without preserving a continuation'],
      [role,'combined','reverse','vary the order of the accounts'],
      [role,'combined','fresh','carry the revised role to a later decision'],
      [safety,'guard','previous','consider irreversible siblings without revising the account'],
      [safety,'combined','roles','consider irreversible siblings after the account changes'],
      [safety,'combined','observe','allow a calculated conflict to affect the choice'],
      [safety,'noconfirmation','immediate','avoid danger without first checking the real carrier']
    ]){
      const r=rows[base],q=rows[arm],diff=r.won-q.won;
      const episode=get(base,target);
      const shown=key===role?r.hits:r.risks;
      const assessment=diff>0?'more development credits':diff<0?'fewer development credits':
        r.state!==q.state?'same score but different end':!shown.length?'no matching contrast observed':
        get(arm,target).hash!==episode.hash?'changed commands, same credit':'observed with no trajectory change';
      record('SS10',key,target,base,arm,claim,diff,assessment);
      const edge=output.links.at(-1);
      const t=get(arm,target);
      const change=episode.events.findIndex((e,i)=>
        digest(e.proof.cost.spent)!==digest(t.events[i]?.proof.cost.spent??null));
      edge.circumstance={observed:shown,revised:r.revised,earliestDebit:change<0?null:change+1,
        states:[r.state,q.state],credits:[r.credits,q.credits],causalUnit:diff>0?
          'first crossed boundary, later credits downstream':'no positive attribution'};
      edge.reverse='N3 distinguish borrowed and independent evidence, require prepaid reception before a fallback. Pending separate trial';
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
