// The agent receives the specification, every public return and (in
// some arms) a relation proved on a disjoint example. Only the executor
// gets a mechanism. No branch can read the outcome of a different arm.
import assert from 'node:assert/strict';
import {example,transition,demonstrate,laws,runNetwork} from './transfer-conduits.mjs';
import {evidence,learnScope,success} from '../../src/gsa/factors/interventions.mjs';
import {contingent} from '../../src/gsa/factors/transfer-scope.mjs';
import {recover} from '../../src/gsa/factors/inquiry.mjs';
import {encoded,sameSequence} from '../../src/gsa/factors/collections.mjs';
import {read,save,evidence as archive,digest} from './harness.mjs';

export function solve(task,execute,rule,{guard=true,restore=false,deadlines=false,trace,warrantTests=false,directedEvidence=false}={}){
  const {spec,state,budget}=task;
  const book=evidence(),log=[],memory=new Map();
  const prior=Array.isArray(rule)?rule:rule?[rule]:undefined;
  const result={served:false,cost:0,revisions:0,suspicions:0,blocked:0,undo:0,reset:0,unknown:false};
  const propose=(q,remaining=budget-result.cost)=>{
    const horizon=deadlines?remaining:undefined;
    const key=encoded([q,book.forms.get('assignment'),horizon]);
    if(!memory.has(key))memory.set(key,contingent(spec,q,book,{relayTrials:true,noGuard:!guard,horizon,warrantTests,directedEvidence},prior));
    return memory.get(key);
  };
  let current=state;
  while(result.cost<budget){
    if(success(spec.needs,current.values))break;
    const plan=propose(current);
    if(!plan)break;
    const {op,transfer,next}=plan;
    const head=plan.path[0];
    const command=op?{variable:head.variable}:{select:head.select};
    if(transfer.urgent)result.urgent=(result.urgent??0)+1;
    result.blocked+=Number(transfer.tried.some(t=>t.risk));
    result.suspicions+=Number(!!transfer.suggested);
    const before=current;
    log.push(before);
    current=execute(command);
    result.cost++;
    const observation=op&&learnScope(book,op,head.variable,before.values,current.values,result.cost);
    const counter=!sameSequence(current.values,next.values)||current.active!==next.active;
    if(counter)result.revisions++;
    trace?.push({command,transfer,observation,counter});
    if(observation&&!observation.kept.length){result.unknown=true;break}
    if(success(spec.needs,current.values)||!restore||!counter)continue;
    const left=budget-result.cost;
    const planNow=propose(current);
    const rewind=recover(log,{undo:true,reset:true,left,informative:true,
      viable:(q,remaining)=>{
        const p=propose(q,remaining);
        if(p&&p.path.length<=remaining)return {path:p.path,score:0};
      }});
    if(!rewind||planNow&&planNow.path.length<=rewind.cost+rewind.plan.path.length)continue;
    for(let i=0;i<rewind.cost;i++){
      const host=rewind.action;
      const previous=host==='undo'?log.pop():state;
      if(host==='reset')log.length=0;
      current=execute({host});
      result.cost++;result[host]++;
      assert.deepEqual(current,previous);
      trace?.push({host,matched:true});
    }
  }
  result.served=success(spec.needs,current.values);
  result.refuted=!!prior&&!!book.forms.has('assignment')&&!prior.some(t=>book.forms.get('assignment').includes(t));
  result.isolated=book.forms.get('assignment')?.length===1;
  return result;
}
export function experiment(task,law,rule,options={}){
  const stack=[];
  let current=task.state;
  const execute=command=>{
    if(command.host==='undo'){
      assert(stack.length);current=stack.pop();
    }else if(command.host==='reset'){
      stack.length=0;current=task.state;
    }else{
      stack.push(current);
      current=transition(task,current,command,law);
    }
    return current;
  };
  return solve(task,execute,rule,options);
}
export function compare(n=10,base=6793){
  const rows=[];
  for(const shape of ['mesh','serial','fan'])for(let i=0;i<n;i++){
    const task=example(i+base,shape);
    for(const [k,law]of laws.entries()){
      const right=demonstrate(law),wrong=demonstrate(laws[(k+1)%laws.length]);
      const fixed=rule=>{
        const t=runNetwork(task,law,rule,true);
        return {served:t.served,cost:Math.min(t.cost??0,task.budget)};
      };
      const arms={free:fixed(null),matched:fixed(right),misled:fixed(wrong),
        local:experiment(task,law,null,{guard:false}),guarded:experiment(task,law,null),
        proposed:experiment(task,law,right),fallible:experiment(task,law,wrong,{guard:false}),
        revised:experiment(task,law,wrong),restored:experiment(task,law,wrong,{restore:true}),
        corrected:experiment(task,law,wrong,{guard:false,restore:true}),
        reliable:experiment(task,law,right,{guard:false,restore:true}),
        explored:experiment(task,law,null,{guard:false,restore:true}),
        flexible:experiment(task,law,null,{deadlines:true}),
        supporting:experiment(task,law,right,{deadlines:true}),
        resisting:experiment(task,law,wrong,{deadlines:true})};
      for(const arm of Object.values(arms))assert(!arm.unknown&&arm.cost<=task.budget);
      rows.push({shape,i,law,arms,budget:task.budget,n:task.spec.needs.length});
    }
  }
  const reduce=a=>{
    const totals=Object.fromEntries(Object.keys(a[0].arms).map(key=>{
      const cells=a.map(t=>t.arms[key]);
      const sum=k=>cells.reduce((n,t)=>n+Number(t[k]??0),0);
      return [key,Object.fromEntries(['served','cost','revisions','blocked','urgent','undo','reset','isolated','refuted'].map(k=>[k,sum(k)]))];
    }));
    const changes=(s,t)=>[a.filter(q=>q.arms[t].served&&!q.arms[s].served).length,
      a.filter(q=>!q.arms[t].served&&q.arms[s].served).length];
    const impact=Object.fromEntries([['free','guarded'],['matched','proposed'],['misled','revised'],
      ['fallible','revised'],['local','guarded'],['guarded','proposed'],['guarded','revised'],
      ['revised','restored'],['fallible','corrected'],['local','explored'],['matched','reliable'],
      ['guarded','flexible'],['proposed','supporting'],['revised','resisting'],
      ['matched','supporting'],['misled','resisting'],['flexible','supporting'],['flexible','resisting']].map(([s,t])=>[s+'-'+t,changes(s,t)]));
    return {n:a.length,totals,impact};
  };
  const result=reduce(rows);
  const strata=Object.fromEntries(Object.entries(Object.groupBy(rows,t=>t.shape+'/'+t.law)).map(([k,a])=>[k,reduce(a)]));
  return {summary:{base,n,result,strata,proof:digest(rows)},rows};
}
if(import.meta.main){
  const validation=process.argv[3]==='--validate';
  const mode=process.argv[2]??'--check',file=archive+'U211y-contradictions'+(validation?'-validation':'')+'.json';
  const result=validation?compare(160,8282374):compare(60,6793);
  if(mode==='--write'){save(file,result.summary);save(file+'.gz',result.rows)}
  else{assert.equal(mode,'--check');assert.deepEqual(read(file),result.summary);
    assert.equal(digest(read(file+'.gz')),result.summary.proof)}
  console.log(JSON.stringify(result.summary.result));
}
