// Different approaches may reach exactly the same evidence. Avoid
// interpreting them as independent answers about a latent condition.
import assert from 'node:assert/strict';
import {digest,evidence,read,save} from './harness.mjs';
import {predicts} from '../../src/gsa/factors/contrast-catalogue.mjs';

export function evaluate(result,catalogue,mode){
  const {selected,records}=catalogue;
  const kept=[],rejected=[],alternative=[],controls=[];
  const states=new Map(),cases=[];
  const {probes}=result.plan;
  for(const [i,trial]of result.records.entries()){
    const path=probes[i][mode];if(!path)continue;
    assert.equal(trial.restored,result.restored);
    const asked=path.at(-1),actual=trial.trace.at(-1);
    if(!trial.known)continue;
    assert(actual.ok&&!actual.still&&!actual.copy);
    assert.deepEqual(asked.position,actual.position);
    assert.deepEqual(asked.votes,selected.map(c=>predicts(c,asked.features)));
    assert.equal(actual.response!==undefined,true);
    cases.push({unseen:trial.unseen,split:trial.split,answer:actual.response,features:asked.features});
    if(trial.split){
      if(!states.has(actual.hash))states.set(actual.hash,{position:actual.position,
        answer:actual.response,visible:actual.visible,portion:actual.portion,directions:[]});
      const s=states.get(actual.hash);
      assert.deepEqual(s.position,actual.position);assert.equal(s.answer,actual.response);
      s.directions.push(trial.trace.map(t=>t.action));
    }else controls.push(i);
  }
  for(const [i,c]of selected.entries()){
    const fits=(row,mode)=>mode!==undefined&&row.unseen?mode===row.answer:predicts(c,row.features)===row.answer;
    if(cases.every(t=>fits(t)))kept.push(i);
    else rejected.push(i);
    // New background may itself set the order. Keep both hypothetical
    // values before comparing with the answers actually supplied.
    for(const effect of [false,true])if(cases.every(t=>fits(t,effect)))alternative.push({i,effect});
  }
  const different=(indices,key)=>new Set(indices.map(i=>{
    const c=selected[i];
    return records[key].classes.findIndex(t=>t.forms.some(u=>digest(c)===digest(u)));
  })).size;
  const fields=Object.fromEntries([...new Set(kept.map(i=>selected[i].field))].map(k=>[
    k,kept.filter(i=>selected[i].field===k).length]));
  return {cases,controls,states:[...states.values()],kept,rejected,alternative,
    restored:rejected.filter(i=>alternative.some(t=>t.i===i)),fields,
    classes:Object.fromEntries(['fixedPair','fixed','all','wider'].map(key=>[key,
      {before:records[key].classes.length,after:different(kept,key)}]))};
}
export function main(){
  const v=read(evidence+'U549b-other.json'),c=read(evidence+'U547b-contrasts.json'),o=read(evidence+'U548b-origin.json');
  assert.equal(v.proof,digest(v.records));assert.equal(v.origin,digest(o.facts));
  assert.equal(v.locked,digest({facts:o.facts,plan:v.plan}));
  assert.equal(c.proof,digest({staticCuts:c.staticCuts,selected:c.selected,records:c.records}));
  const records=Object.fromEntries(['component','material'].map(k=>[k,evaluate(v,c,k)]));
  const report={source:v.proof,plan:v.locked,catalogue:c.proof,proof:digest(records),records};
  if(process.argv.includes('--save'))save(evidence+'U549c-identification.json',report);
  for(const [k,t]of Object.entries(records))console.log(k,t.states,t.fields,t.classes,t.rejected,t.restored);
}
if(import.meta.main)main();
