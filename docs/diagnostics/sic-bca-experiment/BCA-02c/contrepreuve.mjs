// A conditional diagnostic for TWO specified rival predictions. No claim
// that a progress indicator must change on every visit in other models.
import {analyse,bindings} from '../BCA-02b/indices.mjs';

export function probe(rows,plan,trace) {
  const view=analyse(rows);
  if(view.hash!==plan.frame) throw Error('Different prefix');
  const board=bindings(view);
  if(!board || plan.cues.length!==1) return null;
  const [target]=plan.cues;
  const index=plan.facts.findIndex(f=>f.source===target);
  if(index<0) return null;
  const fact=plan.facts[index], port=fact.control;
  const links=board.links.filter(e=>e.control===port);
  if(links.length!==1 || links[0].source!==target) return null;
  const intervening=plan.facts.slice(index+1).filter(f=>f.source!==target);
  // A prior denial or a probe already made after the last new subject
  // blocks a repeated experiment. Facts preserve first acquisition order.
  const last=plan.facts.at(-1);
  const when=trace.findIndex(t=>t.outcome.after===last.returned &&
    t.outcome.before===last.prior && String(t.xy)===String(last.command));
  if(when<0 || trace.some(t=>t.outcome.rejected.includes(target+'@'+port))) return null;
  if(trace.slice(when+1).some(t=>t.forecast.prediction.link?.source===target ||
     (t.pre.frame===plan.frame && String(t.xy)===port && !t.outcome.changed))) return null;
  const stable='same', sensitive=intervening.length?'different':'same';
  return {frame:view.hash,target,prior:fact.returned,value:fact.value,
    intervening:intervening.map(f=>f.returned),stable,sensitive,
    proposal:stable!==sensitive?port:null,
    why:stable===sensitive?'Les deux hypothèses prévoient le même motif.':
      'Depuis la première lecture, un autre sujet a livré un motif. Les prévisions divergent.',
    check:stable===sensitive?'Aucune répétition discriminante à cette étape.':
      'Vérifier le sujet avant le motif. Un changement dément la valeur fixe. Une répétition dément le changement systématique.'};
}

export function judge(test,forecast,result) {
  if(!test?.proposal || forecast.prior!==test.frame || forecast.link?.source!==test.target ||
      forecast.link?.control!==test.proposal || String(forecast.xy)!==test.proposal ||
      result.before!==test.frame || result.link!=='supported' || !result.patch)
    return {stable:'unknown',sensitive:'unknown'};
  const observed=result.patch===test.value?'same':'different';
  return {observed,stable:observed===test.stable?'compatible':'refuted',
    sensitive:observed===test.sensitive?'compatible':'refuted'};
}
