import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors,decode} from './distill-records.mjs';
import {readProbes,candidate} from './precedence-probes.mjs';
import {digest,read,save,sum,evidence} from './harness.mjs';
import {command} from './restoration-probes.mjs';
import {evaluate} from './teach-analogy.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {episode,assimilate,opKey} from '../../src/gsa/factors/effects.mjs';
import {ground} from '../../src/gsa/factors/relations.mjs';
import {carriers} from '../../src/gsa/factors/carrier.mjs';
import {readings,balanced,induce,checkTree} from '../../src/gsa/factors/induction.mjs';
import {candidates,places,predicates,cues,inspect} from '../../src/gsa/factors/instruments.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';

export function extract(dir,m){
  const forward=readProbes(dir,m),repeat=readProbes(dir,m,'repeat');
  const {events}=forward.source;
  const other=[forward,repeat].map(t=>new Map(t.rows.map(r=>[r.index,r])));
  let world=episode(),shapes=new Map(),s;
  const rows=[];
  for(const [i,x] of events.entries()){
    if(x.credit||!Number.isInteger(x.d)){s=undefined;world=episode();shapes=new Map();continue}
    s??=readings(scan(decode(x.frame,x.w)),{});
    const items=candidates(s),n=readings(scan(decode(events[i+1].frame,x.w)),{});
    const c=command(x);
    if(items.length){
      const groups=carriers(ground(world,s).bodies,shapes);
      const ids=new Set(),actions=[];
      const test=(index,next)=>{
        const k=command(events[index]),id=opKey(k);
        if(ids.has(id))return;
        ids.add(id);
        const contact=places(s,k,groups);
        const values=items.map(t=>cues(s,t,k,contact));
        const response=inspect(next());
        const labels=items.map(t=>{
          const v=response(t);
          return v?1+2*Number(v.ops.length>0)+4*Number(v.acquired):0;
        });
        actions.push({index,values,labels});
      };
      test(i,()=>n);
      for(let a=0;a<other.length;a++){
        const r=other[a].get(i);
        if(r&&!r.credit)test(candidate(events,i,a?'repeat':'precedence'),()=>scan(decode(r.frame,x.w)));
      }
      rows.push({i,actions});
    }
    assimilate(world,s,c,n,i,transition(s,c,n,i));
    s=n;
  }
  return {hash:m.hash,controls:[forward.proof,repeat.proof],proof:digest(rows),rows};
}


const studies={edit:1,operation:2,match:4};
const simple=k=>({test:k,then:{belief:1},else:{belief:0}});
export function contrasts(record){
  const out={};
  for(const [name,bit] of Object.entries(studies)){
    const within=[],different=[],commands=[];
    const cases=items=>{
      const data={yes:[],no:[]};
      for(const [v,label] of items)data[label&bit?'yes':'no'].push(v);
      return data.yes.length&&data.no.length?data:undefined;
    };
    for(const {actions}of record.rows){
      const original=actions[0];
      for(const [j,a] of actions.entries()){
        const values=a.values.map((v,k)=>[v,a.labels[k]]);
        const x=cases(values);
        if(x)(j?different:within).push(x);
      }
      if(actions.length<2)continue;
      for(let k=0;k<original.values.length;k++){
        const other=cases(actions.map(a=>[a.values[k],a.labels[k]]));
        if(other)commands.push(other);
      }
    }
    out[name]={within,different,commands};
  }
  return out;
}
export function fit(records,cohorts){
  const pool={},support={};
  for(const [c,r] of Object.entries(records)){
    const studies=pool[c]=contrasts(r);
    support[c]=Object.fromEntries(Object.entries(studies).map(([name,v])=>
      [name,balanced(v.within.concat(v.different,v.commands))]));
  }
  return cohorts.map(({test,donors})=>{
    assert(!donors.some(c=>test.includes(c)));
    const scores={},models={};
    for(const k of Object.keys(studies)){
      const given=donors.map(c=>support[c][k]).filter(t=>t.length);
      models[k]=checkTree(induce(given,{vocabulary:predicates}),predicates);
    }
    for(const code of test.filter(c=>pool[c])){
      const byMeasure=scores[code]={};
      for(const [name,measures] of Object.entries(pool[code])){
        for(const [key,values] of Object.entries(measures)){
          if(!values.length)continue;
          const learn={...models,touch:simple('touch'),landmark:simple('otherTouch'),size:simple('scaled'),
            position:simple('further'),hue:simple('sameHue')};
          byMeasure[name+'/'+key]=Object.fromEntries(Object.entries(learn).map(([k,t])=>[k,evaluate([values],t,predicates)]));
        }
      }
    }
    return {test,donors,models,hash:digest(models),scores};
  });
}
export function summarize(folds){
  const scores=folds.flatMap(f=>Object.values(f.scores));
  const keys=[...new Set(scores.flatMap(t=>Object.keys(t)))];
  const report={};
  for(const k of keys){
    const rows=scores.map(t=>t[k]).filter(Boolean);
    const name=k.split('/')[0];
    const info=report[k]={worlds:rows.length,cases:sum(rows,t=>t[name].tests)};
    const mean=(key,metric)=>+(sum(rows,r=>r[key][metric])/rows.length).toFixed(5);
    for(const key of Object.keys(rows[0]))info[key]=mean(key,'auc');
    info.top=mean(name,'top');info.chance=mean(name,'chance');
    info.gain=rows.filter(r=>r[name].auc>r.touch.auc).length;
    info.loss=rows.filter(r=>r[name].auc<r.touch.auc).length;
  }
  return report;
}

const path=evidence+'U91-relations.json.gz';
const parent=()=>read(evidence+'U83-analogy.json.gz');
export function compile(records){
  const source=parent();
  const folds=fit(records,source.folds);
  const rows=Object.values(records).flatMap(t=>t.rows);
  const commands=rows.flatMap(r=>r.actions);
  const totals={games:Object.values(records).filter(r=>r.rows.length).length,frames:rows.length,
    commands:commands.length,pairs:sum(commands,a=>a.values.length)};
  return {records,parent:digest(source),folds,totals,summary:summarize(folds)};
}
export function verify(result){
  const {records,...saved}=result;
  const data=read(evidence+'U89-passages.json.gz').images[0];
  assert.equal(Object.keys(records).length,mentors.length);
  for(const m of mentors){
    const item=records[m.code];
    assert.equal(m.hash,item.hash);
    assert.deepEqual(item.controls,data[m.code].controls);
    assert.equal(item.proof,digest(item.rows));
    let k=-1;
    for(const row of item.rows){
      const {i,actions}=row;
      assert(i>k&&actions.length>=1&&actions.length<=3);
      k=i;
      assert.equal(actions[0].index,i);
      assert.equal(actions.length,new Set(actions.map(x=>x.index)).size);
      const seen=new Set();
      for(const {index,values,labels} of actions){
        const choice=m.steps[index];
        assert(Math.abs(index-i)<=1&&m.steps[i].level===choice.level);
        assert(Number.isInteger(choice.action));
        const id=JSON.stringify([choice.action,choice.point]);
        assert(!seen.has(id));seen.add(id);
        assert(values.length>0&&values.length%2===0);
        assert.equal(actions[0].values.length,values.length);
        assert.equal(values.length,labels.length);
        assert(values.every(v=>Number.isInteger(v)&&v>=0&&v<2**predicates.length));
        assert(labels.every(v=>[0,1,3,5,7].includes(v)));
      }
    }
  }
  const {records:_,...computed}=compile(records);
  assert.deepEqual(computed,saved);
}
let bank;
export function relationshipFor(code,measure='match'){
  bank??=read(path).folds;
  const eligible=bank.filter(t=>t.test.includes(code));
  assert.equal(eligible.length,1);
  const [f]=eligible;
  assert(!f.donors.includes(code));
  assert.equal(f.hash,digest(f.models));
  return checkTree(f.models[measure],predicates);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,name]=process.argv.slice(2);
  let result;
  if(dir==='--show')result=read(name??path);
  else result=compile(dir==='--assemble'?read(name):Object.fromEntries(mentors.map(m=>[m.code,extract(dir,m)])));
  verify(result);
  if(dir!=='--show')save(path,result);
  console.log(result.totals);
  console.table(result.summary);
}
