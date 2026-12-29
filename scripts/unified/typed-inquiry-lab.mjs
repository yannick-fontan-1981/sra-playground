// Bind the same contingent control problem to each typed contrast.
// Two previously observed outcomes are the vocabulary of a sensor.
// One was associated with success. The useful address is unknown.
// The controls, restoration cost and question budget are explicit.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {exercises} from './widening-examples.mjs';
import {investigate} from './widening-inquiry.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {indices,sameEncoding} from '../../src/gsa/factors/collections.mjs';
import {inquiryTree,nextExperiment} from '../../src/gsa/factors/contingent-inquiry.mjs';
const worlds=indices(8);
const settings=[
  {budget:4,price:1,undo:1,mark:1},
  {budget:3,price:1,undo:1,mark:1},
  {budget:5,price:2,undo:1,mark:2},
  {budget:4,price:1,undo:0,mark:2}
];

function address(order,seed){
  return worlds.map(i=>((i*(2*order+1)+seed)%8));
}
// The simulator uses only the actual selection and its own answer
// table. The three binary digits are properties of the hidden binding,
// not pixels in a native game. Index order changes independently.
function play(lesson,q,arrangement,desired,w){
  if(q.inspect!=null){
    const set=Math.floor(arrangement[w]/2**q.inspect)%2;
    return {goal:false,signal:lesson.expected[set?desired:1-desired]};
  }
  return {goal:q.id===w,signal:lesson.expected[1-desired]};
}
function review(lesson,tree,arrangement,wanted,price){
  const achieved=[],paths=[];
  let cost=0,restarts=0;
  for(const w of worlds){
    const calls=[];
    let p=tree,paid=0;
    while(p?.choice){
      const c=p.choice;paid+=c.cost;
      const e=play(lesson,c,arrangement,wanted,w);
      calls.push(p.index);
      if(e.goal){achieved.push(w);break}
      const n=nextExperiment(p,e.signal);
      if(n&&c.restore){paid+=c.restore;restarts++}
      p=n;
    }
    paths.push(calls);
    assert.ok(paid<=price.budget);cost+=paid;
  }
  assert.deepEqual(achieved,tree.cases.slice().sort((a,b)=>a-b));
  assert.equal(cost,tree.cost);assert.equal(achieved.length,tree.hits);
  return {achieved,cost,restarts,first:tree.index,paths};
}
function run(lesson,seed,wanted,mode){
  const {contract,samples,expected}=lesson;
  const outputs=samples.map(t=>derive(contract.formula,t.values,t.law));
  const select=investigate(contract.method,outputs,expected[1-wanted],expected[wanted],seed);
  assert.ok(select===0||select===1);
  assert.ok(sameEncoding(outputs[select],expected[wanted]));
  const price=settings[mode],layout=address(seed%4,(seed+mode)%8);
  // The association was credited in an earlier example. The method
  // rebinds it to the candidate outputs. There is no target address
  // or command from a prior exercise in the actual decision.
  const forecast=(w,c)=>c.inspect!=null?
    {goal:false,signal:outputs[layout[w]>>c.inspect&1?select:1-select]}:
    {goal:c.id===w,signal:outputs[1-select]};
  const choices=worlds.map(i=>({id:(i+seed)%8,cost:price.price,restore:price.undo}));
  for(let i=0;i<3;i++)choices.push({inspect:(i+seed)%3,cost:i===2?price.mark:1});
  const problem={worlds,choices,predict:forecast,budget:price.budget,depth:4,limit:120000};
  let work=0;
  function examine(extra){
    const r=inquiryTree({...problem,...extra});
    assert.ok(!r.cut&&r.feasible);work+=r.work;
    return review(lesson,r.tree,layout,wanted,price);
  }
  const blind=examine({read:false}),full=examine({});
  const kept=new Set(full.achieved);
  const protectedRun=blind.achieved.every(i=>kept.has(i))?full:examine({protect:blind.achieved});
  assert.ok(blind.achieved.every(i=>protectedRun.achieved.includes(i)));
  return {mode,wanted,blind,full,protectedRun,work};
}
function summarize(rows){
  const sum=f=>rows.reduce((n,t)=>n+Number(f(t)),0);
  const a={experiments:rows.length,worlds:rows.length*worlds.length,calls:sum(t=>t.work)};
  for(const k of ['blind','full','protectedRun']){
    a[k]={won:sum(t=>t[k].achieved.length),cost:sum(t=>t[k].cost),restores:sum(t=>t[k].restarts),
      gained:sum(t=>t[k].achieved.filter(i=>!t.blind.achieved.includes(i)).length),
      lost:sum(t=>t.blind.achieved.filter(i=>!t[k].achieved.includes(i)).length),
      sensor:sum(t=>t[k].first>=8)};
  }
  return a;
}
export function measured(lessons){
  const aggregate=[],records=[];
  for(const [i,t]of lessons.entries()){
    const rows=[];
    for(let j=0;j<settings.length;j++)for(const bit of [0,1])rows.push(run(t,i,bit,j));
    const summary=summarize(rows);
    records.push({origin:t.origin,contract:t.contract,digest:digest(rows),won:summary.protectedRun.won,
      prior:summary.blind.won,kept:summary.protectedRun.lost===0});
    aggregate.push(...rows);
  }
  return {scope:'One shared eight-address problem bound to each typed model and principle. A prior successful outcome is supplied. No independent native successes.',
    input:digest(lessons),output:digest(aggregate),models:lessons.length,
    formulas:new Set(lessons.map(t=>t.contract.formula)).size,methods:new Set(lessons.map(t=>t.contract.method)).size,
    total:summarize(aggregate),byBudget:settings.map((a,i)=>({...a,...summarize(aggregate.filter(t=>t.mode===i))})),records};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=measured(exercises()),file=evidence+'U375b-contingent.json';
  console.log(r.total);
  if(process.argv.includes('--save'))save(file,r);else assert.deepEqual(read(file),r);
}
