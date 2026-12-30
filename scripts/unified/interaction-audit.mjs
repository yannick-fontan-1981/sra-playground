// Post-hoc check. Keep the selected argument, then its initial decision
// and silence as well. Average over every possible remaining choice.
import {read,digest,save,evidence} from './harness.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {library,sources} from './assumption-comparison.mjs';
import {imagine,examine} from './conditional-decisions.mjs';
import {effectsOf} from '../../src/gsa/factors/argument-invention.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {sameEncoding as same} from '../../src/gsa/factors/collections.mjs';
export function audit(){
  const protocol=read(evidence+'U432a-protocol.json');
  const data=read(evidence+'U432b-changes.json.gz'),rows=library();
  assert.equal(digest(protocol),data.protocol);
  const cases=rows.map((q,i)=>{
    const memo=sources(rows,q).flatMap(t=>effectsOf(t.c.formula,t.first,t.second));
    const model=imagine(q.c,q.first,memo,protocol);
    assert.equal(digest(model),data.details[i].seal);
    const scored=model.choices.map(t=>{
      const {model:v,term}=model.edits[t.i];
      const silent=same(model.initial,derive(q.c.formula,v.values,v.law));
      return {term,use:t.use,silent,scores:examine(q,t,model,q.second)};
    });
    function condition(policy,metric){
      const selected=scored[model.selected[policy]];
      const neighbours=scored.filter(t=>t.term===selected.term);
      const matches=neighbours.filter(t=>t.silent===selected.silent&&t.use===selected.use);
      const mean=pool=>pool.filter(t=>t.scores[metric]).length/pool.length;
      return {hit:+!!selected.scores[metric],first:+!!neighbours[0].scores[metric],
        term:mean(neighbours),matched:mean(matches),strictFirst:+!!matches[0].scores[metric],
        ceiling:+matches.some(t=>t.scores[metric]),n:matches.length,usable:+!selected.scores.overwritten};
    }
    return {id:q.id,strict:condition('strict','hit'),newUse:condition('enabled','newUse'),
      dormant:condition('enabled','dormant')};
  });
  function stats(set){
    return Object.fromEntries(Object.keys(set[0]).filter(k=>k!=='n')
      .map(k=>[k,Math.round(set.reduce((n,t)=>n+t[k],0)*1000)/1000]));
  }
  const results={};
  for(const k of ['strict','newUse','dormant']){
    const s=cases.map(t=>t[k]);
    results[k]={...stats(s),multiple:s.filter(t=>t.n>1).length};
  }
  const methods=Object.fromEntries(Object.entries(data.methods).map(([k,t])=>[k,
    {units:t.pairs,joint:t.results.strict.hit,newUse:t.results.enabled.newUse,latent:t.results.enabled.dormant}]));
  return {scope:'Secondary descriptive control. Keeps selected argument or additionally fixes initial decision and effect. Expected counts under uniform draws over surviving questions. No test of native transfer.',
    digest:digest(data),summary:data.summary,methods,results,cases};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=audit();if(process.argv.includes('--save'))save(evidence+'U432c-selection.json',result);
  console.log(result.results);
}
