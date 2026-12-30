import assert from 'node:assert/strict';
import {read,save,evidence,digest} from './harness.mjs';
import {subjects} from './variation-book.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {materialize,join} from '../../src/gsa/factors/relational-staging.mjs';
import {indices,encoded,total} from '../../src/gsa/factors/collections.mjs';
import {verify} from '../../src/gsa/factors/inquiry-methods.mjs';
import {branch,investigation} from '../../src/gsa/factors/joint-experiments.mjs';
import {orbit} from '../../src/gsa/factors/input-orbit.mjs';

const isNew=q=>['local','second','loose','anchored'].every(k=>!q[k].receipt);
const arms=['local','second','anchored','prepared','extended'];
const sum=(a,f)=>total(a.map(f));
const tally=(a,f)=>a.filter(f).length;
function witness(t,queries,budget){
  if(t.first==null)return;
  const q=queries[t.first],all=indices(t.size);
  const missing=branch(q,undefined,all);
  assert.deepEqual(missing.unresolved,all);
  const verified=[];
  for(const {group,second}of t.paths){
    const observed=q.results[group[0]];
    assert.deepEqual(branch(q,observed,all).retained,group);
    if(second!=null)assert(q.cost+queries[second].cost<=budget);
    for(const h of group){
      assert(verify({predicted:q.results[h],observed}));
      const path=k=>k==null?group:branch(queries[k],queries[k].results[h],group).retained;
      const fixed=path(group.length>1?t.shared:undefined),adaptive=path(second);
      assert(fixed.includes(h)&&adaptive.includes(h));
      verified.push({initial:group,fixed,adaptive});
    }
  }
  for(const key of ['initial','fixed','adaptive']){
    assert.equal(t[key].separated,sum(verified,r=>t.size-r[key].length)/2);
    assert.equal(t[key].identified,tally(verified,r=>r[key].length===1));
  }
  assert.equal(verified.length,t.size);
  assert(t.fixed.separated>=t.initial.separated&&t.adaptive.separated>=t.fixed.separated);
}
// Compare all possible worlds, not only the original law to its siblings.
function test(rules,candidates,budget){
  const t=investigation(rules.length,candidates,budget);
  witness(t,candidates,budget);
  const split=new Set();
  for(const q of candidates)for(let i=0;i<q.results.length;i++)for(let j=0;j<i;j++){
    const id=i*rules.length+j;
    if(!split.has(id)&&verify({predicted:q.results[i],observed:q.results[j]})===false)split.add(id);
  }
  const selected=new Set([t.first,t.shared,...(t.paths??[]).map(p=>p.second)]);
  selected.delete(undefined);
  const choices=[...selected].map(i=>({i,...candidates[i]}));
  return {result:{...t,options:candidates.length,possible:split.size,choices},split};
}
export function locate(queries,original,worlds,stop){
  const pairs=[];
  for(const [j,q]of original.entries()){
    if(!isNew(q))continue;
    const next=worlds.indexOf(q.rule);assert(next>0);
    let defined=0,missing=0,found;
    for(const [i,t]of queries.entries()){
      if(!i)continue;
      const a=t.results[0],b=t.results[next];
      const cmp=verify({predicted:a,observed:b});
      if(cmp===null){missing++;continue}
      defined++;
      if(cmp===false){
        const path=[];
        let step=i;
        while(step!=null){
          const {via,values}=queries[step];
          path.unshift(values);
          step=via;
        }
        found={depth:t.depth,path,a,b};
        assert(t.depth>2);break;
      }
    }
    const reason=found?'recovered':!defined?'unreadable':stop!=='closed'?'incomplete':
      missing?'partial':'same';
    pairs.push({j,rule:q.rule,reason,defined,missing,found});
  }
  return pairs;
}
function one(book,nodes,row,index,j,history,config){
  const current=book[index];
  const {values,rules}=row.anchors[j];
  const {queries}=history.anchors[j];
  if(!queries.length)return {j,empty:true};
  const keys=[0,...queries.map(t=>t.rule)];
  const laws=keys.map(k=>rules[k]);
  assert.equal(new Set(laws.map(encoded)).size,laws.length);
  const cached=new Map();
  const evaluate=v=>{
    const id=encoded(v);
    if(!cached.has(id))cached.set(id,laws.map(h=>derive(row.formula,v,h)));
    return cached.get(id);
  };
  const {nodes:inputs,stop}=orbit(row.formula,current.samples,j,values,config);
  const sphere=inputs.map(v=>({...v,cost:Math.max(v.depth,1),results:evaluate(v.values)}));
  assert(sphere[0].results.every(q=>verify({predicted:q,observed:sphere[0].results[0]})));
  const {anchored:from}=join(nodes,nodes[index],values);
  const anchored=from.map(t=>({...t,cost:2,results:evaluate(t.values)}));
  const local=sphere.filter(t=>t.depth===1),second=sphere.filter(t=>t.depth&&t.depth<=2);
  const merge=list=>[...new Map(list.map(t=>[encoded(t.values),t])).values()];
  const prepared=merge(anchored.concat(second));
  const extended=merge(sphere.filter(t=>t.depth>=3&&t.depth<=config.budget).concat(prepared));
  const options={local,second,anchored,prepared,extended};
  const summary={},sets={};
  for(const k of arms){
    const {result,split}=test(laws,options[k],config.budget);
    summary[k]=result;sets[k]=split;
  }
  const extra=[...sets.anchored].filter(k=>!sets.second.has(k));
  const base=extra.filter(i=>i%laws.length===0);
  const more=[...sets.extended].filter(k=>!sets.prepared.has(k));
  const missing=locate(sphere,queries,keys,stop);
  return {j,keys,inputs:inputs.length,stop,missing,summary,extra,base,more};
}
export function summarize(records){
  const trials=records.flatMap(r=>r.anchors.filter(t=>!t.empty));
  const unresolved=trials.flatMap(t=>t.missing);
  const pending=records.filter(r=>r.anchors.some(a=>!a.empty)&&
    r.anchors.every(a=>a.empty||a.keys.length-1===a.missing.length));
  const unlocked=pending.filter(r=>r.anchors.some(a=>a.missing?.some(t=>t.found)));
  const extra=trials.filter(t=>t.extra.length);
  const report={};
  for(const k of arms){
    const a=trials.map(t=>t.summary[k]);
    const performance=step=>({pairs:sum(a,t=>t[step].separated),
      identified:sum(a,t=>t[step].identified),all:tally(a,t=>t[step].left===1),
      some:tally(a,t=>t[step].identified>0),any:tally(a,t=>t[step].separated>0)});
    report[k]={possible:sum(a,t=>t.possible),offered:sum(a,t=>t.options),
      initial:performance('initial'),fixed:performance('fixed'),adaptive:performance('adaptive'),
      advantage:tally(a,t=>t.adaptive.separated>t.fixed.separated)};
  }
  const by=f=>Object.fromEntries(Object.entries(Object.groupBy(unresolved,f)).map(([k,v])=>[k,v.length]));
  return {subjects:records.length,tasks:trials.length,worlds:sum(trials,t=>t.keys.length),
    pairs:sum(trials,t=>t.summary.local.available),extra:extra.length,otherPairs:sum(extra,t=>t.extra.length),
    original:sum(extra,t=>t.base.length),further:sum(trials,t=>t.more.length),
    overflow:by(t=>t.reason),depth:by(t=>t.found?.depth??'unresolved'),
    pending:pending.length,unlocked:unlocked.length,report};
}
export function main(){
  const config=read(evidence+'U472a-protocol.json');
  const book=subjects(),data=read(evidence+'U456b-interactions.json.gz'),old=read(evidence+'U470b-staging.json.gz');
  assert.equal(data.summary.source,digest(book.map(s=>[s.id,s.contract,s.samples])));
  assert.equal(digest(data.records),old.summary.source);
  assert.equal(digest(old.records),old.summary.proof);
  const nodes=book.map(({contract},i)=>materialize(contract,data.records[i].anchors));
  const records=data.records.map((t,i)=>{
    const {id,formula}=t;
    const parent=old.records[i];assert.equal(parent.id,id);
    const anchors=t.anchors.map((_,j)=>one(book,nodes,t,i,j,parent,config.limits));
    return {id,formula,anchors};
  });
  const summary={protocol:digest(config),source:old.summary.proof,proof:digest(records),
    all:summarize(records),initial:summarize(records.filter(t=>Number(t.id.slice(1))<=207))};
  for(const k of ['all','initial']){
    assert.equal(total(Object.values(summary[k].overflow)),old.summary[k].missing.tasks);
    assert.equal(summary[k].pending,old.summary[k].pending);
  }
  save(evidence+'U472b-probes.json.gz',{records,summary});
  save(evidence+'U472b-probes.json',summary);
  console.log(JSON.stringify(summary.all));
}
if(import.meta.main)main();
