// Paired comparison. Every arm starts again with the very same public
// offer. A fixed dry-run schema, no adaptive draw and no external trace.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {schedules,reserveWorld,minimum,distinguishable} from './reserve-world.mjs';
import {createInventoryReader} from '../../src/gsa/knowledge/atlas/inventory-reader.mjs';

const signature='df1638764ff87f9ee1cee02003f0285111f334d7acca57717da592854070014b';
const source=read(evidence+'U690a-induction.json.gz').learned.memory;
assert.equal(digest(source),signature);

export const arms={
  learned:{},cold:{cold:true},permuted:{permute:true},direct:{direct:true},
  fixed:{frozen:true},simple:{cold:true,similar:true},information:{cold:true,split:true},
  without:{withdraw:['world.stock.consume']},passive:{passive:true},random:{random:true}
};
function startCounters(){
  return {reading:0,projection:0,selection:0,revision:0,total:0};
}
const copy=x=>JSON.parse(JSON.stringify(x));
const key=x=>JSON.stringify(x);
const isEqual=(a,b)=>key(a)===key(b);

export function trial(spec,view,arm,track=true){
  const options=typeof arm==='string'?arms[arm]:arm;
  const world=reserveWorld(spec,view);
  const journal=[],bills=[];
  let counter,question;
  const learner=options.random?undefined:createInventoryReader(options.cold?undefined:structuredClone(source),
    {...options,charge(k,v){counter[k]+=v},record(v){question=v}});
  const delegate=options.passive?createInventoryReader():undefined;
  let won=false,stopped;
  let state=28731;
  const random=limit=>{state=state*16807%2147483647;return Math.floor(limit*state/2147483647)};
  while(!won){
    const input=world.draw();
    if(input.remaining<=0){stopped='horizon';break}
    const start=digest(input);
    counter=startCounters();
    question=undefined;
    const clock=performance.now();
    const candidate=learner?.consider(structuredClone(input));
    let command;
    if(options.random)command=random(2)?{d:5}:{d:6,p:[random(64),random(64)]};
    else if(delegate)command=delegate.consider(structuredClone(input))?.command;
    else command=candidate?.command;
    if(command)for(const r of [learner,delegate])r?.commit({command:structuredClone(command)});
    counter.total=performance.now()-clock;
    const prior=copy({at:journal.length+1,start,menu:input.menu,left:input.remaining,
      question,command});
    const seal=digest(prior);
    if(!command){
      stopped=question?.reason??'no-offer';
      journal.push({prior,seal,stop:stopped});
      bills.push(counter);
      break;
    }
    const answer=world.send(command);
    won=answer.credit;
    const receiptStart=performance.now();
    const review=learner?.receive(structuredClone(answer));
    delegate?.receive(structuredClone(answer));
    counter.total+=performance.now()-receiptStart;
    assert.equal(seal,digest(prior));
    const item={prior,seal,after:digest(answer),credit:won,review};
    journal.push(item);
    bills.push(counter);
  }
  const commands=journal.map(r=>r.prior.command).filter(Boolean);
  const changes=journal.filter(t=>t.review?.abandoned);
  const metrics={won,stopped,commands:commands.length,meters:commands.filter(c=>c.d===6).length,
    idle:commands.filter(c=>c.d===5).length,
    contradictions:changes.map(t=>t.prior.at),
    blocked:journal.filter(t=>t.review?.status==='refused').length,
    hits:journal.filter(t=>t.review?.forecastHit).length,
    measurable:journal.filter(t=>t.review?.forecastHit!==undefined).length,
    branches:Math.max(0,...journal.map(t=>t.prior.question?.branches??0)),
    cost:journal.at(-1).prior.question?.totalQuestions??0};
  return {opening:world.opening,metrics,commands,journal:track?journal:undefined,bills};
}

const quantiles=list=>{
  const ordered=list.toSorted((a,b)=>a-b);
  const q=f=>ordered[Math.ceil(f*ordered.length)-1];
  return {n:list.length,median:q(.5),p95:q(.95),max:q(1)};
};
function cost(bills){
  const out=Object.fromEntries(Object.keys(startCounters()).map(k=>[k,quantiles(bills.map(t=>t[k]))]));
  out.other=quantiles(bills.map(t=>Math.max(0,t.total-t.reading-t.projection)));
  return out;
}
function aggregate(rows,k){
  const sum=f=>rows.reduce((n,r)=>n+Number(f(r[k].metrics)),0);
  return {cleared:sum(m=>m.won),actions:sum(m=>m.commands),meters:sum(m=>m.meters),idle:sum(m=>m.idle),
    withdrawn:sum(m=>m.contradictions.length),blocked:sum(m=>m.blocked),
    hits:sum(m=>m.hits),forecasts:sum(m=>m.measurable),cost:sum(m=>m.cost),
    branches:Math.max(...rows.map(r=>r[k].metrics.branches))};
}

export function compareReserve(){
  const cpu=process.cpuUsage();
  const names=Object.keys(arms);
  const rows=[],quality=[],samples=Object.fromEntries(names.map(t=>[t,[]]));
  const openings=new Map(),instances=schedules();
  const feasibility=new Map();
  for(const [base,spec]of instances.entries()){
    const shortest=minimum(spec);
    const fixed={...spec,law:undefined};
    const pair=digest(fixed);
    if(!feasibility.has(pair))feasibility.set(pair,distinguishable(spec));
    quality.push({base,spec,pair,shortest,observable:feasibility.get(pair)});
    for(let v=0;v<4;v++){
      const row={base,v},offset=rows.length%names.length;
      for(const k of names.slice(offset).concat(names.slice(0,offset))){
        const {bills,...record}=trial(spec,v,k);
        samples[k].push(...bills);
        const id=pair+'-'+v;
        if(!openings.has(id))openings.set(id,record.opening);
        assert.equal(openings.get(id),record.opening);
        assert(record.metrics.commands<=spec.remaining&&record.metrics.branches<=32);
        if(record.metrics.won)assert(record.metrics.commands>=shortest);
        row[k]=record;
      }
      assert(isEqual(row.learned.commands,row.direct.commands));
      assert(isEqual(row.cold.commands,row.passive.commands));
      rows.push(row);
    }
  }
  const totals=Object.fromEntries(names.map(k=>[k,aggregate(rows,k)]));
  const clock=Object.fromEntries(names.map(k=>[k,cost(samples[k])]));
  return {signature,quality,rows,totals,clock,cpu:process.cpuUsage(cpu)};
}

export function verifyReserve(report){
  assert.equal(report.signature,signature);
  assert.deepEqual(report.quality.map(r=>r.spec),schedules());
  assert.equal(report.rows.length,report.quality.length*4);
  const indexed=new Set();
  for(const row of report.rows){
    const {spec,shortest}=report.quality[row.base];
    assert(row.v>=0&&row.v<4);
    indexed.add(row.base+'-'+row.v);
    for(const k of Object.keys(arms)){
      const r=row[k],w=reserveWorld(spec,row.v);
      assert.equal(w.opening,r.opening);
      assert.equal(r.opening,row.learned.opening);
      let credit=false;
      for(const [i,item]of r.journal.entries()){
        assert(!credit);
        assert.equal(item.prior.at,i+1);
        assert.equal(digest(item.prior),item.seal);
        assert.equal(item.prior.start,digest(w.draw()));
        const {command}=item.prior;
        if(!command){assert(item.stop&&i===r.journal.length-1);break}
        const after=w.send(command);
        assert.equal(item.after,digest(after));
        assert.equal(item.credit,after.credit);
        credit=after.credit;
      }
      assert.deepEqual(r.commands,r.journal.flatMap(t=>t.prior.command?[t.prior.command]:[]));
      assert.equal(credit,r.metrics.won);
      assert.equal(r.commands.length,r.metrics.commands);
      if(credit)assert(r.commands.length>=shortest);
    }
    assert.deepEqual(row.learned.commands,row.direct.commands);
    assert.deepEqual(row.cold.commands,row.passive.commands);
    assert.deepEqual(row.learned.journal.map(x=>x.review),row.direct.journal.map(x=>x.review));
  }
  assert.equal(indexed.size,report.rows.length);
  for(const k of Object.keys(arms))assert.deepEqual(report.totals[k],aggregate(report.rows,k));
  return report.rows.length;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const path=evidence+'U690c-reserve.json.gz';
  const r=copy(compareReserve());
  verifyReserve(r);
  if(process.argv.includes('--write'))save(path,r);
  const reference=read(path);
  assert.equal(digest(reference.rows),digest(r.rows));
  console.log('Compared',r.rows.length,r.rows.reduce((n,t)=>n+
    Object.keys(arms).reduce((s,k)=>s+t[k].metrics.commands,0),0));
  for(const [k,t]of Object.entries(r.totals))console.log(k,Object.values(t).join(' '));
}
