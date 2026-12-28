// Estimate shared availability and novel consequences separately. A
// whole game has unit weight in each contrast. Neither positions nor
// commands nor game identifiers may enter the pilot's lesson.
import assert from 'node:assert/strict';
import {read,save,evidence,digest,sum,matchSet} from './harness.mjs';
import {archive} from './test-neighbors.mjs';
import {relations,responseClass,validatePeers} from '../../src/gsa/factors/peer-effects.mjs';
const path=evidence+'U220c-peers.json.gz';
const round=x=>Math.round(x*1000)/1000;
const mean=(rows,fn)=>rows.length?sum(rows,fn)/rows.length:null;
const grouped=(rows,f)=>Object.values(Object.groupBy(rows,f));
const worldAverage=(rows,f)=>mean(grouped(rows,t=>t.code),g=>mean(g,f));

export function examples(data){
  return data.flatMap(({code,cases,proof})=>{
    assert.equal(proof,digest(cases));
    return cases.flatMap(({base,i,trials,controls})=>{
      assert.equal(trials.length,controls.length);
      const [a,...more]=trials.map(t=>{
        assert.equal(t.restored,base);assert.equal(t.history.length,1);
        const [s]=t.history;
        assert.equal(s.before,base);
        return s;
      });
      const initial=a.after!==base;
      assert.equal(controls[0].relation,'anchor');
      const names=controls.slice(1).map(t=>t.relation);
      assert.deepEqual(names,relations.filter(k=>names.includes(k)));
      return more.map((b,j)=>{
        const respond=b.after!==base;
        return {code,i,name:names[j],complete:more.length===4,initial,respond,
          distinct:respond&&b.after!==a.after,credit:b.credited,
          agreement:initial===respond,sameChange:respond&&a.after===b.after};
      });
    });
  });
}

const metrics=['respond','distinct'];
function rates(sample){
  const sources=new Set(sample.map(t=>t.code)).size;
  const result={sources};
  for(const m of metrics){
    const probability=worldAverage(sample,t=>Number(t[m]))??.5;
    result[m]=round((probability*sources+.5)/(sources+1));
  }
  return result;
}
export function learn(rows){
  const prior=rates(rows),models={},base={};
  for(const initial of [false,true]){
    const k=responseClass(initial);
    const group=rows.filter(t=>t.initial===initial);
    base[k]=rates(group);
    models[k]=Object.fromEntries(relations.map(name=>[name,rates(group.filter(t=>t.name===name))]));
  }
  return {prior,base,models:validatePeers(models)};
}
function interaction(block,m){
  const v=name=>Number(block.find(t=>t.name===name)[m]);
  return v('both')-v('material')-v('form')+v('neither');
}
export function stateTable(rows){
  const full=rows.filter(t=>t.complete);
  const scenes=grouped(full,t=>t.code+'/'+t.i);
  const terms=scenes.map(block=>({code:block[0].code,
    agreement:interaction(block,'agreement'),response:interaction(block,'respond')}));
  const table=relations.map(name=>{
    const cases=full.filter(t=>t.name===name);
    return {name,n:cases.length,active:cases.filter(t=>t.initial).length,
      on:cases.filter(t=>t.initial&&t.respond).length,off:cases.filter(t=>!t.initial&&t.respond).length,
      same:cases.filter(t=>t.sameChange).length,wins:cases.filter(t=>t.credit).length};
  });
  const byWorld=grouped(terms,t=>t.code).map(list=>mean(list,t=>t.agreement));
  return {full:scenes.length,games:byWorld.length,table,agreement:mean(terms,t=>t.agreement),
    byWorld:mean(byWorld,t=>t),positive:byWorld.filter(t=>t>0).length,negative:byWorld.filter(t=>t<0).length,
    response:mean(terms,t=>t.response)};
}
export function fit(data){
  const rows=examples(data),bank=read(evidence+'U28-bank.json.gz'),trials=[];
  const folds=bank.cohorts.map(({train,test})=>{
    const donors=data.map(t=>t.code).filter(c=>train.includes(c));
    assert(donors.every(c=>!test.includes(c)));
    const {prior,base,models}=learn(rows.filter(r=>donors.includes(r.code)));
    for(const t of rows.filter(t=>test.includes(t.code))){
      const k=responseClass(t.initial),peer=models[k][t.name];
      trials.push({...t,predictions:{uniform:prior,anchored:base[k],paired:peer.sources>=3?peer:base[k]}});
    }
    return {test,donors,models,hash:digest(models)};
  });
  matchSet(grouped(trials,t=>t.code).map(t=>t[0]),data.map(t=>t.code));
  assert.equal(rows.length,trials.length);
  const scores={};
  for(const m of metrics){
    const report=scores[m]={};
    for(const method of ['uniform','anchored','paired']){
      const err=t=>(t.predictions[method][m]-Number(t[m]))**2;
      report[method]=worldAverage(trials,err);
    }
  }
  const groups=grouped(trials.filter(t=>t.complete),t=>t.code+'/'+t.i);
  const selection=groups.map(list=>{
    const chosen=m=>{
      const high=Math.max(...list.map(t=>t.predictions.paired[m]));
      return list.filter(t=>t.predictions.paired[m]===high);
    };
    const grade=xs=>Object.fromEntries([...metrics,'credit'].map(m=>[m,mean(xs,t=>Number(t[m]))]));
    return {code:list[0].code,uniform:grade(list),respond:grade(chosen('respond')),distinct:grade(chosen('distinct'))};
  });
  const ranking=Object.fromEntries(['uniform',...metrics].map(k=>[k,
    Object.fromEntries([...metrics,'credit'].map(m=>[m,worldAverage(selection,t=>t[k][m])]))]));
  return {source:digest(rows),boundary:digest(bank.identities),folds,scores,ranking,table:stateTable(rows)};
}
if(import.meta.main){
  const raw=read(archive),result=fit(raw);
  if(process.argv[2]==='--write')save(path,result);
  else assert.deepEqual(result,read(path));
  console.log(result.table,result.scores,result.ranking);
}
