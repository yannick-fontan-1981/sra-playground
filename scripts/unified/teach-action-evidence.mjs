// Learn from actual public trials. A different return is not a
// failed action. Access is trained only on tested interventions,
// and demonstrated choice is learned under a different objective.
import assert from 'node:assert/strict';
import {evidence,digest,read,save,sum} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {reference} from './teaching-sources.mjs';
import {decode} from './distill-records.mjs';
import {ranking,orderScores,priorFor} from './teach-relations.mjs';
import {address,perspective,predicates,validateEvidence} from '../../src/gsa/factors/action-evidence.mjs';
import {balanced,induce,predict,describe} from '../../src/gsa/factors/induction.mjs';
import {scan,key,locus} from '../../src/gsa/factors/scene.mjs';

const tasks=['access','choice'];
const path=evidence+'U216a-affordances.json.gz';
const cache=dir=>dir+'/responses.json.gz';
const distinct=a=>[...new Set(a)];
export function examples({trace,source,audit}){
  const access=[],choice=[],compared=[];
  const original=priorFor(source.code);
  let visits=0,controls=0,aliases=0,positive=0,inert=0,prior;
  for(const [j,t]of trace.events.entries()){
    const before=source.steps[j-1];
    if(!before||source.steps[j].level!==before.level||typeof before.action==='string')prior=undefined;
    if(t.d!==6||!t.xy){prior=undefined;continue}
    const frame=decode(t.frame,t.w);
    const scene=scan(frame),view=perspective(scene,prior);
    const a=audit.rows[j];
    assert.equal(a.index,j);
    assert.equal(a.after.hash,source.steps[j].after);
    const hit=new Map(),miss=new Map(),picked=new Set(),other=new Map(),priorScores=new Map();
    function include(p,report){
      const mask=address(view,p);
      assert(Number.isSafeInteger(mask));
      const equals=report.hash===a.after.hash;
      const entry=key(p);
      const site=locus(scene,p);
      const readRole=k=>site?predict(original[k],describe(site)):.5;
      priorScores.set(entry,.64*readRole('addressed')+.14*readRole('responded')+.08*readRole('reached'));
      if(report.hash===a.before.hash)miss.set(entry,mask);
      else hit.set(entry,mask);
      if(equals||report.won>a.before.won)picked.add(entry);
      return equals;
    }
    visits++;
    include(t.xy,a.after);
    for(const {result,command,restored}of a.forks){
      if(command.action!==6||!command.point)continue;
      assert(restored);
      controls++;const {x,y}=command.point;
      aliases+=+include([x,y],result);
    }
    positive+=hit.size;inert+=miss.size;
    if(hit.size&&miss.size){
      access.push({yes:distinct([...hit.values()]),no:distinct([...miss.values()])});
      const entries=list=>[...list].map(([k,mask])=>[mask,priorScores.get(k)]);
      compared.push({yes:entries(hit),no:entries(miss)});
    }
    if(a.after.hash!==a.before.hash){
      const yes=distinct([...picked].map(k=>hit.get(k)).filter(x=>x!=null));
      for(const t of scene.objects){
        if(!picked.has(key(t.point)))other.set(key(t.point),address(view,t.point));
      }
      const no=distinct([...other.values()]);
      if(yes.length&&no.length)choice.push({yes,no});
    }
    prior={scene,p:t.xy};
  }
  return {visits,controls,aliases,positive,inert,access,choice,compared};
}
export function collect(fn=reference,extract=examples){
  const samples=[];
  for(const code of successes){
    const q=fn(code);
    assert.equal(q.source.code,code);
    samples.push({code,proof:q.trace.proof,source:q.source.hash,...extract(q)});
  }
  return samples;
}
export function overview(scores,labels=tasks){
  const out={};
  for(const task of labels){
    const rows=scores.filter(t=>t[task].length);
    const n=rows.length;
    const [top,chance,pair]=[0,1,2].map(i=>sum(rows,t=>sum(t[task],r=>r[i])/t[task].length)/n);
    out[task]={games:n,trials:sum(rows,r=>r[task].length),top,chance,pair};
  }
  return out;
}
const order=(a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b),'en');
export function learnComparisons(samples,task,vocabulary,settings={}){
  const baskets=samples.filter(t=>t[task].length).map(t=>balanced(t[task])).sort(order);
  return induce(baskets,{depth:5,sources:3,vocabulary,...settings});
}
export function fit(samples){
  assert.deepEqual(samples.map(r=>r.code).sort(),successes);
  const bank=read(evidence+'U28-bank.json.gz'),scores=[];
  const folds=bank.cohorts.map(({test,train})=>{
    const outside=samples.filter(t=>train.includes(t.code)&&t.visits);
    const donors=outside.map(t=>t.code);
    assert(donors.every(c=>!test.includes(c)));
    const model=validateEvidence(Object.fromEntries(tasks.map(task=>{
      return [task,learnComparisons(outside,task,predicates)];
    })));
    for(const t of samples.filter(t=>test.includes(t.code)&&t.visits)){
      const exact=(score,select)=>t.compared.flatMap(({yes,no})=>{
        if(select){yes=yes.filter(select);no=no.filter(select)}
        return yes.length&&no.length?[orderScores(yes.map(score),no.map(score))]:[];
      });
      const has=(mask,f)=>!!(mask&1<<predicates.indexOf(f));
      const middle=([m])=>has(m,'central')&&has(m,'bounded');
      const fresh=([m])=>!has(m,'touched');
      const original=([,value])=>value;
      const effect=([mask])=>predict(model.access,mask,undefined,predicates);
      const preferred=([mask])=>predict(model.choice,mask,undefined,predicates);
      scores.push({code:t.code,...Object.fromEntries(tasks.map(k=>[k,t[k].map(a=>ranking(model[k],a,predicates))])),
        original:exact(original),change:exact(effect),demonstration:exact(preferred),
        originalCenter:exact(original,middle),changeCenter:exact(effect,middle),
        originalFresh:exact(original,fresh),changeFresh:exact(effect,fresh),
        mix:exact(r=>(r[1]+effect(r)+preferred(r))/3)});
    }
    return {test,donors,hash:digest(model),model};
  });
  assert.deepEqual(scores.map(t=>t.code).sort(),samples.filter(t=>t.visits).map(t=>t.code).sort());
  const stats=Object.fromEntries(['visits','controls','aliases','positive','inert'].map(k=>[k,sum(samples,r=>r[k])]));
  return {basis:digest(samples),boundary:digest(bank.identities),stats,folds,evaluation:overview(scores),
    exact:overview(scores,['original','change','demonstration','mix','originalCenter','changeCenter','originalFresh','changeFresh'])};
}
let learned;
export function supportFor(code){
  learned??=read(path);
  const [q,...extra]=learned.folds.filter(f=>f.test.includes(code));
  assert(q&&!extra.length&&!q.donors.includes(code)&&digest(q.model)===q.hash);
  return validateEvidence(q.model);
}
if(import.meta.main){
  const [mode,dir]=process.argv.slice(2);
  if(mode==='--collect'){const raw=collect();save(cache(dir),raw);console.log(digest(raw))}
  else{
    const samples=mode==='--verify'?collect():read(cache(dir)),r=fit(samples);
    if(mode==='--write')save(path,r);
    else assert.deepEqual(read(path),r);
    console.log(r.stats,r.evaluation,r.exact);
  }
}
