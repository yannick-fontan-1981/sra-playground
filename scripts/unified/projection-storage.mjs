// Factor the information stored by training apart from the sensor
// available to the new situation. Both diagonal controls are frozen.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {admitted} from './observed-repertoire.mjs';
import {validate,results} from './attempt-analogy.mjs';
import {additional,trials} from './directional-analogy.mjs';
import {evidence,read,digest,save,sum} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ArgumentMemory} from '../../src/gsa/factors/argument-memory.mjs';
import {PairedPurpose} from '../../src/gsa/factors/paired-purpose.mjs';
import {binding} from '../../src/gsa/factors/operation-binding.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const cmd=t=>({d:t.action,...t.point&&{p:[t.point.x,t.point.y]}});
const word=ops=>ops?.map(opKey).join(' ');
const basic=['contact','now','past','simulation'];
export function propose(learners,scope,s,menu){
  const proposed={};
  let projected=0;
  for(const [i,m]of learners.entries())for(const [j,read]of scope.entries()){
    // The scope used for this reading is local to prepare. The earlier
    // state attached to each past interaction remains unchanged.
    const prior=m.binding;
    let table;
    try{m.binding=read;table=m.prepare(s,menu)}
    finally{m.binding=prior}
    if(j)projected=table.proposals.filter(t=>t.options.some(v=>v.relation.translated)).length;
    const key=basic[i*2+j];
    for(const purpose of [false,true]){
      const r=m.rank(table,{following:true,purpose});
      const first=r.choices[r.best],next=first?.predicted[0];
      if(next)proposed[key+(purpose?'Goal':'')]=[first.c,next];
    }
  }
  if(!projected)for(const tail of ['','Goal']){
    assert.deepEqual(proposed['now'+tail],proposed['contact'+tail]);
    assert.deepEqual(proposed['past'+tail],proposed['simulation'+tail]);
  }
  return {projected,proposed};
}
export function forecast(events,parent,limits){
  const scope=[false,true].map(project=>binding({contact:true,project}));
  const learners=scope.map(binding=>new PairedPurpose({...limits,binding}));
  const memory=new ArgumentMemory(limits.recent);
  const tasks=new Map(parent.requests.map(t=>[t.i,t])),records=[];
  for(const [i,t]of events.entries()){
    const s=scan(t.view);
    if(tasks.has(i)){
      const earlier=tasks.get(i),menu=memory.offer(s,t.menu,[],{limit:limits.menu});
      const {projected,proposed}=propose(learners,scope,s,menu);
      assert.equal(projected,earlier.coverage.simulation.translated);
      for(const key of ['contact','simulation'])for(const tail of ['','Goal'])
        assert.deepEqual(proposed[key+tail],earlier.proposed[key+tail]);
      records.push({i,projected,proposed});
    }
    if(records.length===tasks.size)break;
    for(const m of learners)m.observe(s,cmd(t),t.changed,t.credit);
    memory.observe(s,cmd(t),t.changed,t.credit);
  }
  return records;
}
export function comparisons(list,tail,arms=basic){
  const [base,x,y,both]=arms;
  const win=(t,k)=>!!t.chosen[k+tail]?.win;
  const count=f=>list.filter(f).length;
  const cost=t=>+win(t,both)-Number(win(t,y))-Number(win(t,x))+Number(win(t,base));
  const methods={};
  for(const k of arms){
    const ref=t=>t.chosen[k+tail];
    const differs=t=>word(t.proposed[k+tail])!==word(t.proposed[base+tail]);
    methods[k]={offered:count(ref),changed:count(differs),wins:count(t=>win(t,k)),
      second:count(t=>ref(t)?.second),necessary:count(t=>ref(t)?.required),
      distinct:count(t=>ref(t)?.distinct),gains:count(t=>win(t,k)&&!win(t,base)),
      losses:count(t=>!win(t,k)&&win(t,base))};
  }
  return {cases:list.length,methods,interaction:sum(list,cost),positive:count(t=>cost(t)>0),
    negative:count(t=>cost(t)<0),both:count(t=>win(t,both)&&!win(t,y)&&!win(t,x)&&!win(t,base))};
}
export function summarize(rows,list,arms=basic){
  const f=t=>({past:comparisons(t,'',arms),goal:comparisons(t,'Goal',arms)});
  const costs=Object.fromEntries(Object.keys(list[0].costs).map(k=>[k,sum(list,t=>t.costs[k])]));
  const paid=sum(list,t=>sum(t.cases,q=>sum(q.trials,h=>h.history.length)));
  const reference=sum(rows,t=>list.find(q=>q.code===t.code).cases.length?t.steps.length:0);
  assert.equal(costs.paid,costs.attempted+costs.repeated+paid+reference);
  const a=list.flatMap(g=>g.results);
  return {costs,paid,reference,all:f(a),visible:f(a.filter(t=>t.projected)),
    absent:f(a.filter(t=>!t.projected)),later:f(a.filter(t=>t.level>1))};
}
export async function main(input,events,out,part,count,options={}){
  const arms=options.arms??basic,tag=options.tag??'U471';
  const {rows}=admitted(input);
  const protocol=digest(read(evidence+tag+'a-protocol.json'));
  const a=read(evidence+'U462b-pairs.json.gz'),b=read(evidence+'U469b-directions.json.gz');
  assert.equal(digest(a.list),a.summary.proof);assert.equal(digest(b.list),b.summary.proof);
  const previous=options.previous&&read(evidence+options.previous+'.json.gz');
  if(previous)assert.equal(digest(previous.list),previous.summary.proof);
  const config=read(evidence+'U469a-protocol.json'),list=[];
  for(const [j,row]of rows.entries()){
    if(part>=0&&j%count!==part)continue;
    const {code}=row,path=join(out,code+'.json.gz');
    const first=a.list.find(t=>t.code===code),parent=b.list.find(t=>t.code===code);
    assert.equal(parent.hash,row.hash);assert.equal(first.hash,row.hash);
    if(!existsSync(path)){
      assert(part>=0);
      const data=read(join(events,code+'.json.gz'));
      assert.equal(row.hash,data.hash);assert.equal(digest(data.examples),data.digest);
      const earlier=previous?.list.find(t=>t.code===code);
      if(previous)assert.equal(earlier.hash,row.hash);
      const requests=(options.request??forecast)(data.examples,earlier??parent,config.limits);
      const stock={cases:requests.map(t=>trials(row,t.i,[first,parent,earlier].filter(Boolean)))};
      const extra=additional(row,stock,requests);
      const proof=digest(requests);
      const paid=await validate(row,extra);
      const all=requests.map(t=>trials(row,t.i,[stock,paid]));
      const records=results(row,{code,requests,cases:all});
      for(const [i,t]of records.entries())Object.assign(t,requests[i]);
      save(path,{protocol,code,hash:row.hash,proof,requests,results:records,...paid});
    }
    const r=read(path);
    assert.equal(r.protocol,protocol);assert.equal(r.code,code);assert.equal(r.hash,row.hash);
    assert.equal(digest(r.requests),r.proof);
    list.push(r);console.log(j,r.cases.length,r.costs.paid);
  }
  if(part<0){
    const summary={protocol,source:(previous??b).summary.proof,proof:digest(list),...summarize(rows,list,arms)};
    if(previous)options.check(summary,previous.summary);
    else for(const k of ['contact','simulation']){
      assert.equal(summary.all.past.methods[k].wins,b.summary.all.methods[k].win);
      assert.equal(summary.all.goal.methods[k].wins,b.summary.all.methods[k+'Goal'].win);
    }
    save(evidence+tag+'b-factorial.json.gz',{summary,list});
    save(evidence+tag+'b-factorial.json',summary);
    console.log(JSON.stringify(summary.costs));
    for(const [k,t]of Object.entries(summary))if(t.past)
      for(const [m,v]of Object.entries(t))console.log(k,m,v.cases,...arms.map(r=>v.methods[r].wins),v.interaction,v.both);
  }
}
if(import.meta.main){
  const [input,events,out,i,n]=process.argv.slice(2);
  await main(input,events,out,Number(i),Number(n));
}
