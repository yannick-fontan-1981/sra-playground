// Learn when the same control starts or ceases to react. A game
// has unit mass regardless of how many trials it contributed.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,digest,matchSet,sum} from './harness.mjs';
import {cohort} from './test-natural-actions.mjs';
import {rows} from './test-conditions.mjs';
import {reference} from './teaching-sources.mjs';
import {decode} from './distill-records.mjs';
import {orderScores} from './teach-relations.mjs';
import {overview} from './teach-action-evidence.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {continuation,links,linkMask} from '../../src/gsa/factors/action-chains.mjs';
import {predict,induce,checkTree} from '../../src/gsa/factors/induction.mjs';

const path=evidence+'U218c-conditions.json.gz';
export function examples(item,article){
  const trace=article.trace.events;
  const frames=new Map();
  const scene=i=>{
    if(!frames.has(i))frames.set(i,scan(decode(trace[i].frame,trace[i].w)));
    return frames.get(i);
  };
  const responses=rows(item,article).map(({i,entries})=>{
    const state=continuation(scene(i-1),trace[i-1].xy,scene(i));
    return entries.map(t=>{
      const mask=linkMask(state,t.p);
      assert(Number.isSafeInteger(mask));
      return {mask,old:t.old,changed:t.changed,match:t.match};
    });
  });
  return {code:item.code,responses};
}
const groups={unseen:()=>true,inactive:t=>!t.old,active:t=>t.old};
const category=t=>t.old?'active':'inactive';
export function learn(sources){
  return Object.fromEntries(Object.entries(groups).map(([name,include])=>{
    const sample=sources.map(({responses})=>{
      const all=responses.flat().filter(include),stats=new Map();
      for(const {mask,changed}of all){
        const t=stats.get(mask)??{mask,pos:0,neg:0};
        t[changed?'pos':'neg']+=1/all.length;stats.set(mask,t);
      }
      return [...stats.values()].sort((a,b)=>a.mask-b.mask);
    }).filter(t=>t.length).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b),'en'));
    const tree=induce(sample,{depth:5,sources:3,vocabulary:links});
    return [name,checkTree(tree,links)];
  }));
}
export function judge(test,model){
  const a=test.responses.map(items=>items.map(t=>{
    const tree=model[category(t)];
    return {...t,conditional:predict(tree,t.mask,undefined,links),
      static:predict(model.unseen,t.mask,undefined,links),persistence:+t.old,constant:tree.belief};
  }));
  const scores={};
  const record=(name,items,label,k)=>{
    const q=items.filter(t=>t[label]),r=items.filter(t=>!t[label]);
    const out=scores[name+'.'+k]??=[];
    if(q.length&&r.length)out.push(orderScores(q.map(t=>t[k]),r.map(t=>t[k])));
  };
  const labels=['conditional','static','persistence','constant'];
  for(const items of a)for(const method of labels){
    for(const [group,include]of Object.entries(groups))record(group,items.filter(include),'changed',method);
    record('match',items,'match',method);
  }
  const errors={};
  for(const [k,include]of Object.entries(groups)){
    const flat=a.flat().filter(include);
    if(!flat.length)continue;
    errors[k]={count:flat.length,positive:flat.filter(t=>t.changed).length,...Object.fromEntries(labels.map(name=>
      [name,sum(flat,t=>(+t.changed-t[name])**2)/flat.length]))};
  }
  return {scores,errors};
}
export function fit(material){
  matchSet(material,cohort);
  const bank=read(evidence+'U28-bank.json.gz'),tests=[];
  const folds=bank.cohorts.map(({train,test})=>{
    const outside=material.filter(t=>train.includes(t.code));
    const model=learn(outside),donors=outside.map(t=>t.code);
    assert(donors.every(c=>!test.includes(c)));
    for(const t of material.filter(t=>test.includes(t.code)))tests.push({code:t.code,...judge(t,model)});
    return {test,donors,model,hash:digest(model)};
  });
  matchSet(tests,cohort);
  const values=tests.map(t=>t.scores);
  const metrics=overview(values,Object.keys(values[0]));
  const errors={};
  for(const k of Object.keys(groups)){
    const rows=tests.flatMap(t=>t.errors[k]??[]);
    errors[k]={games:rows.length,...Object.fromEntries(Object.keys(rows[0]).map(name=>{
      const total=sum(rows,t=>t[name]);
      return [name,['count','positive'].includes(name)?total:total/rows.length];
    }))};
  }
  return {source:digest(material),boundary:digest(bank.identities),folds,metrics,errors};
}
if(import.meta.main){
  const [mode,cache,dir]=process.argv.slice(2);
  const get=(folder,c)=>read(join(folder,c+'.json.gz'));
  const dataset=dir?cohort.map(c=>get(dir,c)):read(evidence+'U218b-conditions.json.gz');
  const result=fit(dataset.map(t=>examples(t,cache?get(cache,t.code):reference(t.code))));
  if(mode==='--write')save(path,result);
  else if(mode!=='--preview')assert.deepEqual(result,read(path));
  console.log(result.errors,result.metrics);
}
