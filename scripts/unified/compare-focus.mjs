import assert from 'node:assert/strict';
import {read,digest,evidence,save,sum} from './harness.mjs';
import {subjects} from './variation-book.mjs';
import {indices,sameEncoding as same} from '../../src/gsa/factors/collections.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {orbit} from '../../src/gsa/factors/input-orbit.mjs';
import {interventions,sharedContexts} from '../../src/gsa/factors/shared-conditions.mjs';
import {squares} from '../../src/gsa/factors/joint-conditions.mjs';
import {concentrate,schedule} from '../../src/gsa/factors/contrast-focus.mjs';

export function uniform(n,k,budget){
  if(![n,k,budget].every(t=>Number.isSafeInteger(t)&&t>=0)||n<k)throw Error('Invalid counts');
  let p=1;
  for(let i=0;i<Math.min(budget,n)&&p>0;i++)p*=Math.max(0,n-k-i)/(n-i);
  return 1-p;
}
const names=['pairs','inputs','terms','guided','wrong','guidedInput'];
export function measure(order,size,hits,ids,budgets){
  // ids maps each square to the two single intervention indices.
  let trials=0,first,charged=0;
  const bills=new Map();
  const answers={};
  const bill=i=>{
    if(!bills.has(i))bills.set(i,new Set());
    return bills.get(i);
  };
  for(const [i,j]of order){
    const used=bill(i);
    // At one input, memoize the two initial and the two single-change
    // predictions. Charge the double change for each distinct square.
    used.add(-1);used.add(ids[j][0]);used.add(ids[j][1]);
    charged+=2;
    trials++;
    if(hits[j*size+i])first={i,j,rank:trials};
    if(budgets.includes(trials)||first)answers[trials]=charged+2*sum([...bills.values()],t=>t.size);
    if(first||trials===budgets.at(-1))break;
  }
  answers[trials]=charged+2*sum([...bills.values()],t=>t.size);
  return {first,costs:budgets.map(k=>answers[Math.min(trials,k)])};
}
export function plan(a,b,nodes,pairs,choices){
  const changes=pairs.map(t=>[t.u.delta,t.v.delta]);
  const ids=[],points=indices(nodes.length),ordinary=indices(pairs.length);
  const labels=new Map(choices.map((c,i)=>[c,i])),label=t=>labels.get(t);
  for(const {u,v}of pairs)ids.push([label(u),label(v)]);
  const priority=concentrate([a,b],nodes,changes);
  const other=concentrate([a,b],nodes,changes,{displace:true});
  return {ids,known:priority.focus.length,priority,other,orders:{
    pairs:schedule(points,ordinary),inputs:schedule(points,ordinary,'inputs'),
    terms:schedule(points,priority.pairs),guided:schedule(priority.inputs,priority.pairs),
    wrong:schedule(other.inputs,other.pairs),guidedInput:schedule(priority.inputs,priority.pairs,'inputs')}};
}
export function audit(formula,a,b,nodes,generator,budgets){
  const choices=sharedContexts(a,b,generator);
  const pairs=[...squares(choices,generator)];
  const {ids,known,orders}=plan(a,b,nodes,pairs,choices);
  const width=nodes.length,capacity=pairs.length*width;
  const hits=new Uint8Array(capacity);
  let count=0,alternatives=0;
  for(const [i,t]of nodes.entries()){
    const x=t.values;
    const left=derive(formula,x,a),right=derive(formula,x,b);
    assert(left&&right&&same(left,right));
    const readable=choices.map(c=>{
      const u=derive(formula,x,c.left),v=derive(formula,x,c.right);
      if(!u||!v)return false;
      assert(same(u,v));return true;
    });
    for(const [j,q]of pairs.entries()){
      if(!readable[ids[j][0]]||!readable[ids[j][1]])continue;
      const y=derive(formula,x,q.both.left),z=derive(formula,x,q.both.right);
      if(!y||!z||same(y,z))continue;
      hits[j*width+i]=1;count++;
    }
  }
  for(const j of indices(pairs.length))alternatives+=Number(hits.subarray(j*width,(j+1)*width).includes(1));
  const tested=Object.fromEntries(names.map(k=>[k,measure(orders[k],width,hits,ids,budgets)]));
  return {known,count,capacity,pairs:pairs.length,alternatives,tested,
    uniform:budgets.map(k=>uniform(capacity,count,k))};
}
function report(rows,budgets){
  return {cases:rows.length,solvable:rows.filter(t=>t.count).length,
    pairs:sum(rows,t=>t.pairs),combinations:sum(rows,t=>t.capacity),contrasts:sum(rows,t=>t.count),
    focus:rows.filter(t=>t.known).length,
    trials:budgets.map((budget,j)=>{
      const hit=(t,k)=>(t.tested[k].first?.rank??Infinity)<=budget;
      return {budget,uniform:sum(rows,t=>t.uniform[j]),...Object.fromEntries(names.map(k=>{
        const chosen=rows.filter(t=>hit(t,k));
        return [k,{hits:chosen.length,neededInput:chosen.filter(t=>t.neededInput).length,
          calls:sum(rows,t=>t.tested[k].costs[j]),gain:chosen.filter(t=>!hit(t,'pairs')).length,
          loss:rows.filter(t=>!hit(t,k)&&hit(t,'pairs')).length}];
      }))};
    })};
}
function stats(records,budgets){
  const rows=records.flatMap(t=>t.queries);
  return {...report(rows,budgets),byFormula:Object.fromEntries(
    [...new Set(records.map(r=>r.formula))].map(f=>[f,report(records.filter(t=>t.formula===f).flatMap(t=>t.queries),budgets)]))};
}
export function main(){
  const config=read(evidence+'U488a-protocol.json'),book=subjects();
  const old=read(evidence+'U487b-joint.json.gz'),data=read(evidence+'U456b-interactions.json.gz');
  assert.equal(data.summary.source,digest(book.map(s=>[s.id,s.contract,s.samples])));
  assert.equal(digest(data.records),data.summary.proof);
  assert.equal(digest(old.records),old.summary.proof);
  const records=old.records.map(({id,formula,questions},i)=>{
    assert.equal(book[i].id,id);
    const queries=[];
    for(const [j,q]of data.records[i].anchors.entries()){
      const selected=questions.filter(t=>t.j===j);
      if(!selected.length)continue;
      const {nodes,stop}=orbit(formula,book[i].samples,j,q.values,config.limits);
      assert.equal(stop,'closed');
      for(const t of selected){
        const result=audit(formula,q.rules[0],q.rules[t.rule],nodes,
          interventions(formula,book[i].samples,j),config.budgets);
        assert.equal(t.pairs,result.pairs);
        assert.equal(t.contrasts,result.alternatives);
        queries.push({j,rule:t.rule,neededInput:!!t.best?.index,...result});
      }
    }
    return {id,formula,queries};
  });
  const summary={protocol:digest(config),parent:old.summary.proof,proof:digest(records),
    all:stats(records,config.budgets),initial:stats(records.filter(t=>Number(t.id.slice(1))<=207),config.budgets)};
  for(const k of ['all','initial']){
    assert.equal(summary[k].solvable,old.summary[k].proven.cases);
    assert.equal(summary[k].pairs,old.summary[k].pairs);
    assert.equal(summary[k].cases,old.summary[k].all.cases);
  }
  if(process.argv.includes('--save')){
    save(evidence+'U488b-focus.json',summary);
    save(evidence+'U488b-focus.json.gz',{summary,records});
  }
  console.log(JSON.stringify(summary.all.trials));
}
if(import.meta.main)main();
