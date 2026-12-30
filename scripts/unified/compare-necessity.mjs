// Conditional necessity of repeating an action, given a fixed suffix.
// Fit one vote per source. Keep both feasible answers on a tie.
// No trace, next operation or credit is an input to the prediction.
import assert from 'node:assert/strict';
import {read,evidence,digest,save,sum} from './harness.mjs';
import {draw} from './sample-repetitions.mjs';
import {exclusions} from './partition.mjs';
import {fitCircumstances,estimate} from '../../src/gsa/factors/learn-circumstances.mjs';

const terms={channel:['channel'],past:['channel','history'],reply:['channel','history','response'],
  repeat:['channel','history','response','continue'],inverse:['channel','history','response','reverse']};
const included=(reason,charged)=>['complete','terminal','credit'].includes(reason)||charged&&reason==='budget';
const positive=p=>p>.5+1e-12;
const flag=x=>x?1:0;
export function prepare(samples,inputs,p,charged=false){
  const groups=new Map(inputs.map(w=>[w.code,w.items]));
  const rows=samples.map(({code,items})=>{
    const earlier=groups.get(code);
    assert.deepEqual(items.map(t=>t.i),draw(earlier,p));
    const index=new Map(earlier.map(t=>[t.i,t]));
    const examples=items.filter(t=>included(t.reason,charged)).map(t=>{
      const s=index.get(t.i);
      assert.equal(s.kind,'move');assert.equal(t.added,!s.correct);
      assert.equal(t.won,t.reason==='credit');
      return {i:t.i,facts:s.facts,demonstrated:s.correct,both:t.won,fresh:!t.reused,
        budget:t.reason==='budget',free:t.added&&t.history[0]?.before===t.history[0]?.after&&t.history.length>0};
    });
    return {code,examples};
  });
  assert.equal(rows.length,new Set(rows.map(t=>t.code)).size);
  return rows.filter(w=>w.examples.length);
}
export function labels(mode,{both,demonstrated}){
  assert.equal(typeof both,'boolean');assert.equal(typeof demonstrated,'boolean');
  switch(mode){
    case 'imitate':return [demonstrated];
    case 'strict':return both?[]:[demonstrated];
    case 'share':return both?[false,true]:[demonstrated];
    case 'repeatable':return [both||demonstrated];
    case 'omissible':return [both||!demonstrated];
    default:throw Error('Unknown supervision');
  }
}
export function fit(worlds,p){
  const trees={};
  for(const [k,fields]of Object.entries(terms)){
    const rows=worlds.map(w=>w.examples.map(t=>({...t,facts:t.facts.filter(f=>fields.includes(f.split('/')[0]))})));
    const compiled={};
    for(const target of ['imitate','strict','share','repeatable','omissible']){
      const source=rows.map(list=>list.map(t=>labels(target,t).map(correct=>({facts:t.facts,correct}))));
      const tree=fitCircumstances(source,{depth:Math.max(...p.depths),minimum:p.minSources});
      if(tree)compiled[target]=tree;
    }
    trees[k]=compiled;
  }
  return trees;
}
export function proposals(trees,facts,depths){
  const choices={never:false,always:true,again:facts.includes('history/continuing')};
  for(const [name,group]of Object.entries(trees))for(const d of depths){
    const scores=Object.fromEntries(Object.entries(group).map(([k,t])=>[k,estimate(t,facts,d)]));
    for(const k of ['imitate','strict','share'])if(k in scores)choices[k+'/'+name+d]=positive(scores[k]);
    choices['feasible/'+name+d]=scores.repeatable-scores.omissible>1e-12;
  }
  return choices;
}
export function compare(worlds,p,identities){
  const {sets}=exclusions(identities),records=[],folds=[];
  for(const withheld of new Set(sets.values())){
    const test=worlds.filter(w=>withheld.has(w.code));
    if(!test.length)continue;
    const train=worlds.filter(w=>!withheld.has(w.code));
    assert(train.length&&test.every(w=>train.every(u=>!sets.get(w.code).has(u.code))));
    const trees=fit(train,p);
    folds.push({sources:train.map(w=>w.code),test:test.map(w=>w.code),trees});
    for(const {code,examples}of test){
      const results=examples.map(({facts,...truth})=>({...truth,choices:proposals(trees,facts,p.depths)}));
      records.push({code,results});
    }
  }
  assert.deepEqual(records.map(t=>t.code).sort(),worlds.map(t=>t.code).sort());
  return {folds,records};
}
const good=(r,k)=>r.both||r.choices[k]===r.demonstrated;
export function contrast(records,k,reference){
  const changes=records.map(w=>sum(w.results,t=>flag(good(t,k))-flag(good(t,reference))));
  const net=sum(changes);
  const all=records.flatMap(w=>w.results);
  const changed=all.filter(r=>r.choices[k]!==r.choices[reference]);
  const gains=sum(changed,r=>flag(!good(r,reference))),losses=sum(changed,r=>flag(!good(r,k)));
  assert.equal(net,gains-losses);
  return {changes:changed.length,gains,losses,neutral:changed.filter(r=>r.both).length,net,
    better:changes.filter(x=>x>0).length,worse:changes.filter(x=>x<0).length,
    withoutBest:net-Math.max(0,...changes)};
}
export function report(records,keep=()=>true){
  const rows=records.map(w=>({...w,results:w.results.filter(keep)})).filter(w=>w.results.length);
  const all=rows.flatMap(w=>w.results),methods={};
  const n=all.length,both=all.filter(r=>r.both).length;
  const unchanged=all.filter(r=>r.free);
  for(const k of Object.keys(all[0]?.choices??{})){
    assert(all.every(r=>Object.hasOwn(r.choices,k)));
    const pass=sum(all,r=>flag(good(r,k)));
    const omit=all.filter(t=>!t.choices[k]&&t.demonstrated&&good(t,k)).length;
    const added=all.filter(t=>t.choices[k]&&!t.demonstrated&&good(t,k)).length;
    methods[k]={predicted:all.filter(t=>t.choices[k]).length,
      pass,required:pass-both,imitated:all.filter(t=>t.choices[k]===t.demonstrated).length,
      omit,added,equal:sum(rows,w=>sum(w.results,r=>flag(good(r,k)))/w.results.length)/rows.length,
      past:contrast(rows,k,'imitate/reply4'),project:contrast(rows,k,'imitate/repeat4'),always:contrast(rows,k,'always')};
  }
  return {worlds:rows.length,n,both,required:n-both,repeat:all.filter(t=>!t.both&&t.demonstrated).length,
    budget:all.filter(t=>t.budget).length,unchanged:unchanged.length,unchangedLost:unchanged.filter(t=>!t.both).length,
    methods};
}
export function main(){
  const p=read(evidence+'U550a-protocol.json');
  const inputs=read(evidence+'U518b-anticipation.json.gz'),sample=read(evidence+'U550b-alternatives.json.gz');
  const {identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(digest(inputs.records),sample.summary.parent);
  assert.equal(digest(sample.records),sample.summary.proof);
  assert.equal(digest(p),sample.summary.protocol);
  const stages={},detail={};
  for(const charged of [false,true]){
    const k=charged?'charge':'strict';
    const groups=prepare(sample.records,inputs.records,p,charged);
    const result=detail[k]=compare(groups,p,identities);
    const all=report(result.records),fresh=report(result.records,t=>t.fresh);
    assert.equal(all.n,sample.summary[k==='charge'?'charged':k].n);
    if(!charged)assert.equal(fresh.n,sample.summary.newStrict.n);
    stages[k]={all,fresh};
    for(const [name,a]of Object.entries({all,fresh})){
      console.log(k,name,a.worlds,a.n,a.both,a.repeat,a.unchanged,a.unchangedLost);
      for(const [key,m]of Object.entries(a.methods)){
        if(key.includes('/')&&!key.endsWith('4'))continue;
        console.log(key,m.pass,m.imitated,m.predicted,m.past.gains,m.past.losses,m.past.withoutBest);
      }
    }
  }
  const summary={parent:sample.summary.proof,exclusions:digest(identities),proof:digest(detail),...stages};
  if(process.argv.includes('--save')){
    save(evidence+'U550c-necessity.json',summary);
    save(evidence+'U550c-necessity.json.gz',{summary,...detail});
  }
}
if(import.meta.main)main();
