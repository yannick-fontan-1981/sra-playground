import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {mark} from './contingency-results.mjs';
import {cohort} from './teaching-series.mjs';

export const asset='docs/unified/evidence/U922b-growth.json.gz';
export function growth(){
  const {get,record,now,control,output}=cohort({
    tag:'U922b',lesson:'contingency',release:'U922a',before:'U920b',affected:['SS05','SS10','SS18']});
  const paired=read('docs/unified/evidence/U922b-general.json.gz');
  const addressed=paired.items.filter(t=>t.arm==='active').map(t=>mark(t.result));
  assert.equal(output.comparison.added.length,2);
  const {interaction,links,diagnostic}=control.report.combined;
  const role='contingency/reclassify',safety='coverage/relieve';
  // Holding the other mechanism fixed is essential. Also report the
  // effects when it is absent and the change after removing authority.
  for(const [target,rows] of Object.entries(links)){
    for(const [key,base,arm,claim] of [
      [role,'recognition','previous','revisit a correlated appearance after an observed refusal'],
      [role,'combined','reserve','revisit the role with limited supply'],
      [role,'combined','withheld','use the revised reading for search'],
      [role,'combined','hue','demand a structural relation beyond hue'],
      [safety,'reserve','previous','prioritize the availability of the final support'],
      [safety,'combined','recognition','reserve after the role changes'],
      [safety,'combined','observe','remove the ranking right after computing the price'],
      [safety,'combined','distance','prioritize a shortage over nearness alone'],
      [safety,'combined','material','price the relief after the shared segment'],
      [safety,'combined','early','postpone the price until the activation area becomes accessible'],
      [safety,'combined','wide','limit the claim to an access depending on maintenance']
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
      edge.reverse='N3 retain a witness for the next revision without excluding other useful calculations. Pending separate trial';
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
