// Condition judgement on one demonstrated continuation. Current and
// observed answers are deliberately kept separate. Never run on blind
// trajectories. The parent joins traces after selecting study subjects.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {admitted} from './observed-repertoire.mjs';
import {requirements} from '../../src/gsa/factors/future-conditions.mjs';
import {learnOrder,orderBy,preferred,portable} from '../../src/gsa/factors/conditional-order.mjs';
import {scan,sameCommand} from '../../src/gsa/factors/scene.mjs';
import {CreditedRelations} from '../../src/gsa/factors/credited-relations.mjs';

const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const fields=['first','chain','sweep'];
const fixed=x=>Math.round(x*1e6)/1e6;
export function describe(record,events){
  const tasks=new Map(record.cases.map(t=>[t.i,t]));
  const history=new CreditedRelations(),cases=[];
  let s=scan(events[0].view);
  for(const [i,t]of events.entries()){
    const q=tasks.get(i);
    if(q){
      const obtain=requirements(s,history.motion,q.continuation);
      // Prospective properties are sealed before revealing any response.
      const predictions=q.items.map(({c})=>obtain(c));
      const rows=q.items.map(({c,history:h,teacher,offered,win,early},j)=>{
        const a=h[0],eligible=!a.credited&&a.effect.state==='NOT_FINISHED';
        const response=eligible?obtain(c,scan(a.effect.frame)):undefined;
        const prior=predictions[j];
        for(const features of [prior,response])if(features)
          for(const k of fields)assert(features[k].every(portable));
        const repeat=sameCommand(c,q.continuation[0]);
        return {prior,response,repeat,teacher,offered,win,early};
      });
      cases.push({i,level:q.level,depth:q.plan.length,rows});
    }
    if(cases.length===record.cases.length)break;
    const c=cmd(t),n=events[i+1]&&scan(events[i+1].view);
    if(!Number.isInteger(c.d)||c.d<=0||c.d>6)history.restart();
    else history.advance(s,c,n,t.credit);
    s=n;
  }
  assert.equal(cases.length,tasks.size);
  return cases;
}
export function training(cases,stage,field){
  return cases.map(q=>q.rows.filter(r=>r[stage]).map(r=>({conditions:r[stage][field],win:r.win})));
}
const fitter=(sources,stage,minimum=2)=>Object.fromEntries(fields.map(k=>
  [k,learnOrder(sources.map(t=>training(t,stage,k)),minimum)]));
const reader=m=>Object.fromEntries(fields.map(k=>[k,orderBy(m[k])]));
export function result(values,rows){
  assert.equal(values.length,rows.length);
  const best=preferred(values);
  const p=f=>best.filter(i=>f(rows[i])).length/Math.max(1,best.length);
  return {best,credit:p(t=>t.win),demonstration:p(t=>t.teacher),other:p(t=>t.win&&!t.teacher),
    distinct:Number(best.length===1),earned:Number(best.length===1&&rows[best[0]].win)};
}
export function testMenu(task,stage,model,local){
  const rows=task.rows.filter(t=>t.offered&&t[stage]);
  const all=rows.map(()=>0),repeat=rows.map(t=>+t.repeat);
  const predictions={uniform:result(all,rows),repeat:result(repeat,rows)};
  for(const k of fields){
    const scores=rows.map(t=>model[k](t[stage][k]));
    predictions[k]=result(scores,rows);
    if(local)predictions['local'+k]=result(rows.map(t=>local[k](t[stage][k])),rows);
  }
  return {i:task.i,depth:task.depth,n:rows.length,possible:rows.some(r=>r.win),
    contrast:rows.some(r=>r.win)&&rows.some(r=>!r.win),included:rows.some(r=>r.teacher),
    alternatives:rows.some(r=>r.win&&!r.teacher),predictions};
}
export function statistics(records){
  const report=rows=>{
    const names=Object.keys(rows[0]?.predictions??{});
    const by=Object.fromEntries(names.map(k=>{
      const n=f=>fixed(sum(rows,t=>f(t.predictions[k],t.predictions)));
      return [k,{hits:n(t=>t.credit),other:n(t=>t.other),agreed:n(t=>t.demonstration),
        unique:n(t=>t.distinct),earned:n(t=>t.earned),
        gain:n((t,p)=>Math.max(0,t.credit-p.first.credit)),
        loss:n((t,p)=>Math.max(0,p.first.credit-t.credit))}];
    }));
    return {games:new Set(rows.map(t=>t.code)).size,tasks:rows.length,
      attainable:rows.filter(t=>t.possible).length,offered:rows.filter(t=>t.included).length,
      alternate:rows.filter(t=>t.alternatives).length,by};
  };
  const groups={all:()=>true,contrast:t=>t.contrast,multiple:t=>t.depth>1,
    missing:t=>!t.included,alternate:t=>t.alternatives,later:t=>t.previous>0};
  return Object.fromEntries(Object.entries(groups).map(([k,f])=>[k,report(records.filter(f))]));
}

export function compare(list,cohorts,identities){
  const {sets}=exclusions(identities);
  const models=[],records={prior:[],response:[]};
  for(const [i,{test,train}]of cohorts.entries()){
    const targets=list.filter(t=>test.includes(t.code)),donors=list.filter(t=>train.includes(t.code));
    assert.equal(targets.length+donors.length,list.length);
    for(const e of targets)assert(donors.every(t=>!sets.get(e.code).has(t.code)));
    const sources=donors.map(t=>t.cases);
    for(const stage of ['prior','response']){
      const model=fitter(sources,stage),lookup=reader(model);
      models.push({stage,fold:i,donors:donors.map(t=>t.code),model});
      for(const {code,cases}of targets){
        const previous=[];
        for(const q of cases){
          assert(previous.every(t=>t.level<q.level));
          const local=reader(fitter([previous],stage,1));
          const r=testMenu(q,stage,lookup,local);
          records[stage].push({code,fold:i,previous:previous.length,...r});
          previous.push(q);
        }
      }
    }
  }
  return {models,records};
}
export function experiment(input,events,trials,out,part,count){
  const protocol=digest(read(evidence+'U453a-protocol.json')),list=[];
  const parent=part<0?read(evidence+'U452b-substitutions.json.gz'):undefined;
  if(parent)assert.equal(digest(parent.list),parent.summary.proof);
  const {rows}=admitted(input);
  for(const [j,row]of rows.entries()){
    if(part>=0&&j%count!==part)continue;
    const {code}=row,path=join(out,code+'.json.gz'),file=join(trials,code+'.json.gz');
    if(part>=0&&!existsSync(file))continue;
    const record=parent?parent.list.find(t=>t.code===code):read(file);
    const root=digest(record);
    if(!existsSync(path)){
      assert(part>=0);
      const data=read(join(events,code+'.json.gz'));
      assert.equal(data.hash,row.hash);assert.equal(data.digest,digest(data.examples));
      save(path,{code,root,protocol,cases:describe(record,data.examples)});
    }
    const data=read(path);
    assert.equal(data.root,root);assert.equal(data.protocol,protocol);assert.equal(data.code,code);
    list.push(data);console.log(j,data.cases.length);
  }
  if(part<0){
    const bank=read(evidence+'U28-bank.json.gz');
    const {models,records}=compare(list,bank.cohorts,bank.identities);
    const summary={protocol,proof:digest(list),source:parent.summary.proof,modelProof:digest(models),results:digest(records),
      prior:statistics(records.prior),response:statistics(records.response)};
    const total=parent.summary.all.tasks;
    for(const stage of ['prior','response'])assert.equal(summary[stage].all.tasks,total);
    save(evidence+'U453b-conditions.json.gz',{list,models,records,summary});
    save(evidence+'U453b-conditions.json',summary);
    for(const stage of ['prior','response'])for(const [k,t]of Object.entries(summary[stage]))
      console.log(stage,k,t.tasks,t.attainable,...Object.values(t.by).map(v=>v.hits.toFixed(2)));
  }
}
if(import.meta.main){
  const [input,events,trials,out,i,n]=process.argv.slice(2);
  experiment(input,events,trials,out,Number(i),Number(n));
}
