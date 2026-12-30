// Compare forecasts made before seeing the alternate outcomes. The only
// data carried to the next decision are the effects actually obtained on
// the approved trajectory. Alternative readings are isolated diagnostics.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,matchSet,evidence} from './harness.mjs';
import {successes} from './admitted-games.mjs';
import {readEffect,validate} from '../../src/gsa/factors/encounter-effects.mjs';
import {EffectMemory} from '../../src/gsa/factors/effect-memory.mjs';
import {interpretEffects,estimates} from '../../src/gsa/factors/scope-fields.mjs';
const objectives=['remote','novel','inside','credit'];
const methods=['prior','legacy','local','guarded'];
const sum=()=>({cases:0,units:0,better:0,worse:0});
const tally=()=>({menus:0,observable:0,unknown:0,cold:0,equivalent:0,conflict:0,settled:0,
  crossed:0,truncated:0,probes:0,doubles:0,checked:0,same:0,readings:0,ambiguous:0,
  twins:0,ambiguousPairs:0,pairs:0,aggregate:Object.fromEntries(methods.map(t=>[t,sum()])),
  tests:{held:0,paid:0,before:0,after:0,improved:0,damaged:0,unread:0,conflict:0}});
const rank=(method,labels)=>{
  const indices=labels.map((_,i)=>i).filter(i=>labels[i]!=null);
  const top=Math.max(...indices.map(i=>method[i]));
  const selected=indices.filter(i=>Math.abs(top-method[i])<1e-9);
  return 12*selected.filter(i=>labels[i]).length/selected.length;
};
export function signature(t){return JSON.stringify([t.site,t.local,t.context])}
export function indistinguishable(offers,labels){
  const id=offers.map(signature);
  let twins=0,pairs=0,ambiguousPairs=0;
  for(let i=0;i<offers.length;i++)for(let j=0;j<i;j++){
    if(labels[i]==null||labels[j]==null)continue;
    if(labels[i]!==labels[j])pairs++;
    if(id[i]!==id[j])continue;
    twins++;
    if(labels[i]!==labels[j])ambiguousPairs++;
  }
  return {twins,pairs,ambiguousPairs};
}
function compare(t,methods,labels,offers){
  if(!labels.includes(true)||!labels.includes(false))return;
  t.observable++;
  const clashes=indistinguishable(offers,labels);
  if(clashes.ambiguousPairs)t.ambiguous++;
  for(const k of Object.keys(clashes))t[k]+=clashes[k];
  const prior=rank(methods.prior,labels);
  for(const [k,r]of Object.entries(methods)){
    const n=rank(r,labels),a=t.aggregate[k];
    a.cases++;a.units+=n;a.better+=+(n>prior);a.worse+=+(n<prior);
  }
}
function diagnose(t,model,labels){
  const {candidates:options,study}=model;
  // A hidden pair is chosen before labels. Only different alternatives
  // from the same opportunity may be used as probes. A reset to this
  // opportunity is hypothetical here, charged at one gesture (lower bound).
  const menu=options.slice(-2);
  const ids=menu.map((_,i)=>options.length-2+i);
  const withheld=ids.map(i=>labels[i]);
  const probes=options.slice(0,-2).map((t,i)=>({...t,i,cost:1,restore:1}));
  if(!probes.length)return;
  const advice=study.advise({menus:[menu],probes,remaining:5,reserve:1,joint:{follow:()=>true}});
  if(!advice.best)return;
  t.probes++;t.doubles+=+!!advice.best.next;
  const initial=estimates(model).slice(-2),p=advice.best.probe;
  if(labels[p.i]==null){t.tests.unread++;return}
  study.witness(p.facts,labels[p.i],p.i);
  let paid=2;
  if(advice.best.next){
    const rest=probes.filter(x=>x!==p);
    const next=study.advise({menus:[menu],probes:rest,remaining:3,reserve:1}).best?.probe;
    if(next){study.witness(next.facts,labels[next.i],next.i);paid+=2}
  }
  if(!study.possible.length){t.tests.conflict++;return}
  const after=estimates(model).slice(-2);
  t.checked++;t.readings+=paid/2;
  if(initial.every((x,i)=>x===after[i]))t.same++;
  if(!withheld.includes(true)||!withheld.includes(false))return;
  const a=rank(initial,withheld),b=rank(after,withheld);
  const g=t.tests;g.held++;g.paid+=paid;g.before+=a;g.after+=b;
  g.improved+=+(b>a);g.damaged+=+(b<a);
}
export function assay(data,bank){
  assert.equal(digest(data.rows),data.proof);assert.equal(data.proof,bank.inputs);
  matchSet(data.rows,successes);
  const by=Object.fromEntries(objectives.map(k=>[k,tally()]));
  const games=[];
  for(const {code,episodes}of data.rows){
    const sets=bank.folds.filter(f=>f.test.includes(code));
    assert.equal(sets.length,1);const [fold]=sets;
    assert(!fold.test.some(c=>fold.donors.includes(c)));assert.equal(fold.hash,digest(fold.models));
    const memory=new EffectMemory(validate(fold.models));
    const totals=()=>Object.fromEntries(objectives.map(k=>[k,methods.map(m=>by[k].aggregate[m].units)]));
    const before=totals();
    for(const episode of episodes)for(const group of episode){
      if(group.length>1)for(const k of objectives){
        const t=by[k];t.menus++;
        const proposals=group.map(({site,local,context})=>({site,local,context}));
        const result=interpretEffects(memory,proposals,k);
        const prior=result.raw;
        const legacy=memory.study(proposals,k,true).forecast.map(q=>q.revised);
        const local=estimates(result),guarded=estimates(result,{caution:true});
        const labels=group.map(q=>readEffect(q,k));
        compare(t,{prior,legacy,local,guarded},labels,proposals);
        if(!result.study){t[result.reason]++;continue}
        t.unknown+=+result.answers.every(x=>x.value==null);
        t.settled+=+result.answers.every(x=>x.value!=null);
        t.crossed+=+(result.changes.rivals.length>1);t.truncated+=+result.changes.truncated;
        diagnose(t,result,labels);
      }
      const actual=group.filter(x=>x.real);assert(actual.length<=1);
      if(actual[0])memory.observe(actual[0]);
    }
    const deltas=totals();
    for(const k of objectives)deltas[k]=deltas[k].map((v,i)=>v-before[k][i]);
    games.push({code,deltas});
  }
  return {scope:'Approved observations only. Predict using the held-out U28 bank and earlier actual readings from this universe. Scores in twelfths of a point. The last two options are excluded from active tests before opening the answer key. Intervention costs are optimistic single-step return assumptions and never used as physical replay counts.',
    source:data.proof,methods,by,games};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=assay(read(evidence+'U400a-encounters.json.gz'),read(evidence+'U400b-rules.json.gz'));
  save(process.argv[2],r);
  for(const [k,t]of Object.entries(r.by))console.log(k,t.observable,t.ambiguous,t.probes,t.doubles,
    Object.values(t.aggregate).map(a=>a.units),JSON.stringify(t.tests));
}
