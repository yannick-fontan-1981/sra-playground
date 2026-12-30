// Leave out an entire explanatory table before generating the need.
// The real answer can defeat the strongest agreement of a small model.
import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {alternatives,imagine,permissions,inquiries,allowed} from '../../src/gsa/factors/imagined-permissions.mjs';
import {partitions,assess,firstBit,popular} from '../../src/gsa/factors/continuation-conflicts.mjs';
const names=['ordinary','information','pair','core','decision'];
function question(t,anchor,known,p){
  const tests=partitions(known),{votes}=inquiries(t.method,known);
  const intentions=imagine(known.map(y=>permissions(t.formula,anchor.initial,y)),p.arity);
  function select({intent,masks}){
    const q=assess(masks,tests,votes,p);
    const fallback=popular(masks);
    if(q.immediate)return {intent,fallback,immediate:firstBit(q.immediate)};
    if(q.cert.incomplete)return {intent,fallback,incomplete:true};
    const plans={};
    for(const name of names){
      const {j,decisions,coverage}=q.selected[name];
      const cells=[...tests[j].cells.keys()];
      assert.equal(cells.length,decisions.length);
      plans[name]={j,full:coverage===known.length,commit:new Map(cells.map((k,i)=>[k,firstBit(decisions[i])]))};
    }
    return {intent,fallback,plans};
  }
  return intentions.map(select);
}
export function withhold(t,anchor,rows,held,p){
  const known=rows.filter((_,i)=>i!==held);
  const frozen=question(t,anchor,known,p);
  const heldout=rows[held],actual=permissions(t.formula,anchor.initial,heldout);
  return frozen.map(({intent,plans,immediate,fallback,incomplete})=>{
    const truth=allowed(actual,intent);
    const record={intent,truth,immediate,fallback,incomplete};
    if(!plans)return record;
    record.probes={};
    for(const [k,{j,full,commit}]of Object.entries(plans)){
      const measurement=JSON.stringify(heldout[j]);
      const action=commit.get(measurement);
      record.probes[k]={j,full,action:action??0,unknown:action===undefined};
    }
    return record;
  });
}
export function measure(tasks,name){
  const table={correct:0,wrong:0,positive:0,falsePositive:0,negative:0,falseNegative:0,
    open:0,unknown:0,backed:0,backedPositive:0,changed:0,assured:0,assuredCorrect:0};
  for(const t of tasks){
    const {truth,fallback}=t;
    const decision=name==='prior'?null:t.probes[name];
    const pick=decision?decision.action:fallback;
    const right=!!(pick&truth);
    const backed=!!((pick||fallback)&truth);
    if(decision?.unknown)table.unknown++;
    if(!pick)table.open++;
    else if(right){
      table.correct++;
      if(pick===1)table.negative++;else table.positive++;
    }else{
      table.wrong++;
      if(pick===1)table.falseNegative++;else table.falsePositive++;
    }
    if(backed)table.backed++;
    if(backed&&truth!==1)table.backedPositive++;
    if((pick||fallback)!==fallback)table.changed++;
    if(decision?.full){
      table.assured++;
      if(right)table.assuredCorrect++;
    }
  }
  assert.equal(table.correct+table.wrong+table.open,tasks.length);
  assert(table.unknown<=table.open);
  return table;
}
const choose=(t,name)=>name==='prior'?t.fallback:t.probes[name].action;
export function table(tasks){
  const out={n:tasks.length,positive:tasks.filter(t=>t.truth!==1).length,scores:{}};
  const baseline=t=>choose(t,'ordinary');
  for(const name of ['prior',...names]){
    const m=measure(tasks,name),changes=new Map(),paid=new Map();
    let added=0,lost=0,addedNet=0,lostNet=0;
    for(const t of tasks){
      const value=choose(t,name),initial=baseline(t);
      const gain=+(!!(t.truth&value))-(+(!!(t.truth&initial)));
      const net=+(!!(t.truth&(value||t.fallback)))-(+(!!(t.truth&(initial||t.fallback))));
      if(gain>0)added++;else if(gain<0)lost++;
      if(net>0)addedNet++;else if(net<0)lostNet++;
      changes.set(t.id,(changes.get(t.id)??0)+gain);
      paid.set(t.id,(paid.get(t.id)??0)+net);
    }
    const count=map=>{
      const a=[...map.values()];
      return {n:a.length,up:a.filter(x=>x>0).length,down:a.filter(x=>x<0).length,
        net:sum(a),withoutBest:sum(a)-Math.max(0,...a)};
    };
    out.scores[name]={...m,added,lost,addedNet,lostNet,strict:count(changes),withFallback:count(paid)};
  }
  return out;
}
function group(records){
  const a=records.flatMap(r=>r.cases.flatMap(z=>z.items.map(t=>({...t,id:r.id}))));
  const decisions=a.filter(t=>t.probes),immediate=a.filter(t=>t.immediate);
  return {n:a.length,removed:sum(records,r=>r.cases.length),cards:records.filter(t=>t.cases.length).length,
    incomplete:a.filter(t=>t.incomplete).length,immediate:immediate.length,
    immediateCorrect:immediate.filter(t=>t.immediate&t.truth).length,
    all:table(decisions),single:table(decisions.filter(t=>t.intent.mode==='single')),
    joint:table(decisions.filter(t=>t.intent.mode!=='single')),possible:table(decisions.filter(t=>t.truth!==1))};
}
export function main(){
  const p=read(evidence+'U521a-protocol.json'),q=read(evidence+'U522a-protocol.json'),d=read(evidence+'U456b-interactions.json.gz');
  assert.equal(digest(d.records),d.summary.proof);
  const records=d.records.map(t=>{
    const cases=[];
    for(const [index,a]of t.anchors.entries()){
      const {rows}=alternatives(t.formula,a,{complete:true});
      if(rows.length<3)continue;
      for(let i=0;i<rows.length;i++)cases.push({index,held:i,items:withhold(t,a,rows,i,p)});
    }
    return {id:t.id,cases};
  });
  const summary={protocol:[digest(p),digest(q)],parent:d.summary.proof,proof:digest(records),
    initial:group(records.slice(0,207)),added:group(records.slice(207)),all:group(records)};
  if(process.argv.includes('--save')){
    save(evidence+'U522b-holdout.json.gz',{records,summary});save(evidence+'U522b-holdout.json',summary);
  }
  const {all,single,joint,possible,...brief}=summary.all;
  console.log(JSON.stringify(brief),all.n,all.positive);
  for(const [k,t]of Object.entries(all.scores))
    console.log(k,t.correct,t.wrong,t.positive,t.negative,t.open,t.unknown,t.backed,t.backedPositive,t.added,t.lost,t.addedNet,t.lostNet);
}
if(import.meta.main)main();
