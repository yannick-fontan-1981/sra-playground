// Laboratory C only. What can be safely left undecided in a completed
// investigation? Past changes of a question's answer across two live
// hypotheses indicate demand for their distinction. There is no truth
// label, instrument, action, or future request in the learned relation.
import {domains,coherent} from './service-domains.mjs';
import {account} from './bounded-enquiry.mjs';
import {reuse} from './evidence-preservation.mjs';

const axes=Object.keys(domains.maintain.axes).sort();
const compare=(a,b)=>a<b?-1:a>b?1:0;
const exact=(x,names)=>{
  if(!x||Object.getPrototypeOf(x)!==Object.prototype||
    Object.keys(x).sort().join('|')!==names.slice().sort().join('|'))throw Error('Unexpected field');
};
function sorted(a,b){
  return JSON.stringify(a)<JSON.stringify(b)?[a,b]:[b,a];
}
function descriptor(a,b,full){
  const names=axes.filter(k=>full||a[k]!==b[k]);
  const [left,right]=sorted(...[a,b].map(t=>names.map(k=>t[k])));
  return {names,left,right};
}
const signature=({names,left,right})=>JSON.stringify([names,left,right]);
const count=x=>Number.isSafeInteger(x)&&x>=0;

export function restore(memory){
  if(!Array.isArray(memory)||memory.length>32)throw Error('Out of range');
  const unique=new Set();
  const result=memory.map(item=>{
    exact(item,['names','left','right','seen','needed','quiet']);
    const {names,left,right,seen,needed,quiet}=item;
    if(![names,left,right].every(Array.isArray)||!names.length||names.length>axes.length||
      names.length!==left.length||names.length!==right.length||
      !names.every((k,i)=>(!i||k>names[i-1])&&axes.includes(k)&&
        [left[i],right[i]].every(v=>domains.maintain.axes[k].includes(v)))||
      JSON.stringify(left)>=JSON.stringify(right)||!seen||![seen,needed,quiet].every(count)||
      needed+quiet>seen||(!needed&&seen!==quiet))throw Error('Invalid comparison');
    const k=signature(item);
    if(unique.has(k))throw Error('Duplicate comparison');
    unique.add(k);
    return {names:[...names],left:[...left],right:[...right],seen,needed,quiet};
  });
  return result.sort((a,b)=>compare(signature(a),signature(b)));
}

function pairs(laws,answers,full,ledger){
  if(!Array.isArray(laws)||laws.length>32||laws.some(t=>!coherent('maintain',t))||
     answers&&(answers.length!==laws.length||!answers.every(v=>typeof v==='boolean')))
    throw Error('Uncomparable questions');
  const found=new Map();
  for(let i=0;i<laws.length;i++)for(let j=0;j<i;j++){
    ledger.debit({edges:1+axes.length*3,branches:1,tests:1});
    const item=descriptor(laws[i],laws[j],full);
    const key=signature(item);
    const split=answers?answers[i]!==answers[j]:null;
    if(!item.names.length||JSON.stringify(item.left)===JSON.stringify(item.right))
      throw Error('Repeated alternative');
    const old=found.get(key);
    // A changed context can invalidate the comparison inside a single
    // question. Mark the conflict instead of counting either direction.
    if(!old)found.set(key,{item,split});
    else if(old.split!==split)old.conflict=true;
  }
  return found;
}

export function monitor(prior=[],settings={}){
  const rows=new Map(restore(prior).map(q=>[signature(q),q]));
  let before;
  const save=()=>restore([...rows.values()]);
  function consider(request){
    exact(request,['memory','sample','limits']);
    const answer=reuse(request);
    if(answer.cost.cuts||answer.cost.calls!==1)throw Error('Invalid appraisal');
    const ledger=account();
    ledger.start();
    ledger.debit({...answer.cost.spent,branches:answer.cost.branches});
    let learned=0,abstained=0;
    if(!answer.permission){
      before=undefined;
      return {learned,unread:true,cost:ledger.report()};
    }
    const current=pairs(request.memory.maintain,answer.permission,settings.full,ledger);
    if(before)for(const [id,b]of before){
      ledger.debit({edges:4});
      const now=current.get(id);
      if(!now||b.conflict||now.conflict||!settings.marginal&&b.split){abstained++;continue}
      if(!rows.has(id)){
        if(rows.size===32){abstained++;continue}
        rows.set(id,{...b.item,seen:0,needed:0,quiet:0});
      }
      const row=rows.get(id);
      row.seen++;
      row.needed+=Number(now.split);
      row.quiet=now.split?0:row.quiet+1;
      learned++;
    }
    before=current;
    return {learned,abstained,cost:ledger.report()};
  }
  return {consider,save,boundary(){before=undefined}};
}

// Only a proposed continuation after an answer is eligible. Applications
// receive a frozen comparison table, never the questions used to learn it.
export function relevance(memory,settings={}){
  const stored=restore(memory);
  const table=new Map(stored.map(q=>[signature(q),q]));
  return (terms,ledger)=>{
    const remaining=pairs(terms.maintain,null,settings.full,ledger);
    const evidence=[];
    let release=remaining.size>0;
    for(const [id,{item}]of remaining){
      ledger.debit({edges:settings.scan?stored.length+1:2});
      const q=settings.scan?stored.find(t=>signature(t)===id):table.get(id);
      const compatible=q&&q.seen>=2;
      // Two observations are the minimum for suspension. A witnessed
      // need reopens it. In the cumulative control a single earlier need
      // prevents all later suspensions for that pair.
      const quiet=!!compatible&&(settings.cumulative?!q.needed:q.quiet>=2);
      if(!quiet)release=false;
      evidence.push({...item,known:!!q,quiet});
    }
    return {evidence,release};
  };
}

export function review(solver,decide,settings={}){
  let extra=0,tests=0,peak=0,closed=false;
  return {step(message){
    if(closed)throw Error('Closed inquiry');
    const answer=solver.step(message);
    const {cost,state,terms}=answer;
    const ledger=account();
    ledger.start();
    ledger.debit({...cost.spent,branches:cost.branches});
    ledger.debit({edges:extra,tests});
    let reason;
    if(answer.proposal&&(state==='yes'||state==='no')){
      reason=decide(terms,ledger);
      if(!settings.passive&&(reason.release||settings.immediate)){
        reason.suppressed=true;
        // The calculation and the reservation stay charged, including
        // the absent observation. Report the actual measurements apart.
        delete answer.proposal;
      }
    }
    const measured=ledger.report();
    extra=measured.spent.edges-cost.spent.edges;
    tests=measured.spent.tests-cost.spent.tests;
    peak=Math.max(peak,cost.peak,measured.peak);
    closed=!answer.proposal;
    return {...answer,...reason&&{reflection:reason},
      cost:{...measured,peak,cuts:cost.cuts,calls:cost.calls}};
  }};
}
