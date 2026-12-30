import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {library,sources} from './assumption-comparison.mjs';
import {effectsOf,changedTerms} from '../../src/gsa/factors/argument-invention.mjs';
import {generate} from './hidden-consequences.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';

const unique=a=>[...new Set(a)];
function strict(t,k){
  const x=t.outcomes[k];
  return !t.altered&&!t.clue&&t.read&&x.chosen&&!x.changes&&!x.showing&&!x.missing;
}
function describe(cases){
  const total=set=>({trials:set.length,models:unique(set.map(t=>t.id)).length});
  const selected=cases.filter(t=>strict(t,'information')&&t.outcomes.information.hit&&!t.outcomes.unassisted.hit);
  const common=cases.filter(t=>strict(t,'first')&&strict(t,'information'));
  return {gains:total(selected),withExplanation:total(selected.filter(t=>t.outcomes.information.exact)),
    bothIndirect:{...total(common),...Object.fromEntries(['first','information','unassisted'].map(k=>
      [k,common.filter(t=>t.outcomes[k].hit).length])),
      onlyInformation:common.filter(t=>t.outcomes.information.hit&&!t.outcomes.first.hit).length,
      onlyFirst:common.filter(t=>!t.outcomes.information.hit&&t.outcomes.first.hit).length}};
}
export function audit(){
  const data=read(evidence+'U430b-experiments.json.gz'),protocol=read(evidence+'U430a-protocol.json');
  assert.equal(data.protocol,digest(protocol));
  const {details,grouped,actual,concealed,control,summary}=data;
  const all=details.flatMap(t=>t.cases.filter(c=>!c.control));
  const rows=library(),witnesses=[];
  for(const q of rows){
    const d=details.find(v=>v.id===q.id);
    const t=d.cases.find(t=>!t.control&&t.hidden&&strict(t,'information')&&t.outcomes.information.exact);
    if(!t)continue;
    const f=q.c.formula;
    const m=generate(f,q.first,sources(rows,q).flatMap(s=>effectsOf(s.c.formula,s.first,s.second)),protocol);
    assert.equal(d.mask,digest([m.raw,m.worlds]));
    const target=q.second;
    const indices=[t.input,t.outcomes.information.index];
    const observations=indices.map((i,step)=>{
      const {term,model}=m.raw[i];
      assert(!changedTerms(q.first,target).includes(term));
      const assign=term==='values'?model.values:model.law[term];
      const project=v=>derive(f,term==='values'?assign:v.values,term==='values'?v.law:{...v.law,[term]:assign});
      const unchanged=project(q.first),observed=project(target);
      assert.notDeepEqual(observed,q.contrast);
      assert.equal(digest(unchanged)===digest(observed),step===0);
      return {term,assign,unchanged,observed};
    });
    witnesses.push({id:q.id,operator:f,start:q.first,variation:q.second,observations,expected:q.expected,
      inferred:q.contrast,left:[t.compatible,t.outcomes.information.left]});
  }
  const masked=all.filter(t=>t.hidden);
  assert.equal(witnesses.length,describe(masked).withExplanation.models);
  return {protocol:data.protocol,source:digest(data),scope:'Post-hoc paired audit. Conditions including the answer displayed by a test are selected after generation and do not form an independent benchmark.',
    summary,actual,concealed,control,indirect:describe(all),masked:describe(masked),witnesses};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const result=audit();
  if(process.argv.includes('--save'))save(evidence+'U430c-audit.json',result);
  console.log(result.indirect,result.masked);
}
