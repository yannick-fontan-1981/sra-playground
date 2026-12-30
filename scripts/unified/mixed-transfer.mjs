// Evaluation only. Learn the sign of a possible order constraint from
// earlier credited paths. Alternative outcomes stay with the examiner
// except in the explicit, more expensive, after-level comparison.
import assert from 'node:assert/strict';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {descriptions,train,forecast} from '../../src/gsa/factors/mixed-reader.mjs';

export function merge(prefix,control){
  assert.equal(prefix.summary.protocol,control.summary.protocol);
  for(const a of [prefix,control])assert.equal(a.summary.proof,digest(a.records));
  const records=prefix.records.map(w=>{
    const source=control.records.find(t=>t.code===w.code);
    assert.equal(source.reference,w.hash);
    assert.deepEqual(source.items.map(t=>t.at),w.items.map(t=>t.i));
    const items=w.items.map(({i,episode,facts},j)=>{
      const {level,both,moveFirst,reason,premature}=source.items[j];
      assert.equal(episode+1,level);
      return {i,episode,...facts,both,moveFirst,reason,premature};
    });
    return {code:w.code,items};
  });
  assert.equal(records.length,control.records.length);
  return records;
}
const comparable=t=>t.reason!=='recovery';
const crop=t=>({current:t.current,experience:t.experience,moveFirst:t.moveFirst});
function basket(items,paid){
  return items.flatMap(t=>!paid?[crop(t)]:comparable(t)?[{...crop(t),both:t.both}]:[]);
}
export function testPath(items,trees){
  const result=[],history=[],controls=[];
  let last=-1;
  for(const [episode,group]of Map.groupBy(items,t=>t.episode)){
    assert(episode>last);last=episode;
    const learned=Object.fromEntries(descriptions.map(k=>[k,train(history,k,{minimum:1})]));
    const more=train(controls,'full',{paid:true,minimum:1});
    for(const t of group){
      const predictions={};
      for(const k of descriptions)predictions[k]=forecast(t,k,trees[k],learned[k]);
      predictions.interventions=forecast(t,'full',trees.interventions,more);
      const key=t.experience;
      const earlier=key.includes('history/step/channel')?1:key.includes('history/change/channel')?0:.5;
      const projected=key.some(x=>x.startsWith('effect/'));
      result.push({i:t.i,episode,earlier,seen:history.length,projected,predictions});
    }
    history.push(basket(group,false));controls.push(basket(group,true));
  }
  return result;
}
export function cross(records,identities){
  const {sets}=exclusions(identities),groups=[],scored=[];
  for(const set of new Set(sets.values())){
    const training=records.filter(w=>!set.has(w.code)),targets=records.filter(w=>set.has(w.code));
    if(!targets.length)continue;
    assert(targets.every(w=>training.every(t=>!sets.get(w.code).has(t.code))));
    const prior=training.map(w=>basket(w.items,false));
    const trees=Object.fromEntries(descriptions.map(k=>[k,train(prior,k)]));
    trees.interventions=train(training.map(w=>basket(w.items,true)),'full',{paid:true});
    groups.push({train:training.map(w=>w.code),test:targets.map(w=>w.code),trees});
    for(const w of targets){
      const outputs=testPath(w.items,trees);
      const items=outputs.map((t,j)=>{
        const {i,both,moveFirst,premature,reason}=w.items[j];
        assert.equal(t.i,i);
        return {...t,both,moveFirst,premature,reason};
      });
      scored.push({code:w.code,items});
    }
  }
  assert.equal(scored.length,records.length);
  return {groups,scored};
}
const score=(t,p)=>t.both?1:Math.abs(p-.5)<=1e-10?.5:Number((p>.5)===t.moveFirst);
const get=(t,name,arm='joint')=>t.predictions[name][arm];
const hit=(t,k)=>score(t,get(t,k));
export function assess(a,f){
  let correct=0,undecided=0,lost=0,imitated=0,pos=0,neg=0,positive=0,negative=0,error=0;
  for(const t of a){
    const p=f(t);assert(p>=0&&p<=1);
    const credit=score(t,p);
    imitated+=score({...t,both:false},p);
    if(t.both)continue;
    if(t.moveFirst){pos+=credit;positive++}else{neg+=credit;negative++}
    error+=(Number(t.moveFirst)-p)**2;
    if(credit===1)correct++;
    else if(credit===.5)undecided++;
    else lost++;
  }
  return {credit:correct+.5*undecided+a.length-positive-negative,correct,lost,undecided,imitated,
    pos,neg,balanced:positive&&negative?.5*(pos/positive+neg/negative):null,
    brier:positive+negative?error/(positive+negative):null};
}
export function contrast(a,x,y){
  const worlds=new Map();let better=0,worse=0,delta=0;
  for(const t of a){
    const d=x(t)-y(t);
    if(d>0)better++;else if(d<0)worse++;
    delta+=d;worlds.set(t.code,(worlds.get(t.code)??0)+d);
  }
  const amounts=[...worlds.values()];
  return {better,worse,delta,gains:amounts.filter(t=>t>0).length,losses:amounts.filter(t=>t<0).length,
    withoutBest:delta-Math.max(0,...amounts)};
}
export function analyze(a){
  const methods={};
  for(const k of [...descriptions,'interventions']){
    const by=arm=>t=>get(t,k,arm);
    const votes=arm=>t=>score(t,by(arm)(t));
    const arms=Object.fromEntries(['neutral','frozen','acquired','joint'].map(arm=>[arm,assess(a,by(arm))]));
    methods[k]={...arms,
      interaction:contrast(a,t=>votes('joint')(t)-votes('frozen')(t),t=>votes('acquired')(t)-votes('neutral')(t)),
      learning:contrast(a,votes('joint'),votes('frozen')),
      transfer:contrast(a,votes('joint'),votes('acquired'))};
  }
  const n=f=>a.filter(f).length;
  return {n:a.length,worlds:new Set(a.map(t=>t.code)).size,ties:n(t=>t.both),
    step:n(t=>!t.both&&t.moveFirst),other:n(t=>!t.both&&!t.moveFirst),
    stepFirst:assess(a,()=>1),changeFirst:assess(a,()=>0),
    repeat:assess(a,t=>t.earlier),alternate:assess(a,t=>1-t.earlier),
    adaptation:contrast(a,t=>hit(t,'full'),t=>hit(t,'appearance')),
    value:contrast(a,t=>hit(t,'full'),t=>hit(t,'projection')),
    projection:contrast(a,t=>hit(t,'projection'),t=>hit(t,'context')),
    beyondHistory:contrast(a,t=>hit(t,'full'),t=>hit(t,'recent')),
    paid:contrast(a,t=>hit(t,'interventions'),t=>hit(t,'full')),methods};
}
export function main(){
  const prefix=read(evidence+'U565c-circumstances.json.gz'),control=read(evidence+'U565b-swaps.json.gz');
  const {identities}=read(evidence+'U28-bank.json.gz');
  const data=cross(merge(prefix,control),identities);
  const cases=data.scored.flatMap(w=>w.items.filter(comparable).map(t=>({...t,code:w.code})));
  const summary={protocol:prefix.summary.protocol,prefix:prefix.summary.proof,parent:control.summary.proof,
    proof:digest(data),exclusions:digest(identities),all:analyze(cases),new:analyze(cases.filter(t=>!t.seen)),
    acquired:analyze(cases.filter(t=>t.seen)),projected:analyze(cases.filter(t=>t.projected)),
    complete:analyze(cases.filter(t=>!t.premature&&t.reason!=='terminal'))};
  for(const k of ['all','new','acquired']){
    const t=summary[k];
    console.log(k,t.n,t.ties,t.step,t.other,t.repeat.credit,t.alternate.credit);
    for(const [name,r]of Object.entries(t.methods))console.log(name,r.neutral.credit,r.frozen.credit,r.acquired.credit,
      r.joint.credit,r.interaction.delta,r.joint.balanced?.toFixed(4),r.transfer.delta);
  }
  if(process.argv.includes('--save')){
    save(evidence+'U565d-order.json',summary);save(evidence+'U565d-order.json.gz',{summary,...data});
  }
}
if(import.meta.main)main();
