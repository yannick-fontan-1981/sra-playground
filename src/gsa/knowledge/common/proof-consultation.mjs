// The service contract is public. The contrasting predictions are not
// available until the selected origins have actually been consulted.
import {proposeServices} from './warrant-allocation.mjs';
import {generation} from './generation.mjs';

export function commission(frame,cost,options={}){
  const plan=proposeServices(frame,cost,options);
  const priced=cost.report();
  const g=generation(cost,'verify-commitment'),sent=[],blocked=[];
  for(const order of plan.orders){
    const d=frame.duties[order.duty],o=frame.offers[order.offer];
    if(!g.spend('constraints',5*o.links.length+o.causes.length*frame.duties.length+sent.length*3+3))break;
    let reason;
    if(o.causes.some(x=>frame.duties.some(c=>c.id===x)))reason='unproved-parent';
    else if(!o.links.some(x=>x.scope===d.scope&&x.to===d.to&&x.effect===d.effect&&
      x.before<=d.at&&x.until>=d.at&&x.observed===true))reason='missing-service';
    else if(frame.rights!=='shared'&&sent.some(s=>
      frame.offers[s.offer].origin===o.origin&&
      (frame.rights==='single'||frame.duties[s.duty].at===d.at)))reason='already-committed';
    if(reason){blocked.push({...order,reason});continue}
    if(cost.budget.probes<=0||!g.spend('formed',1,1))break;
    cost.budget.probes--;sent.push(order);
  }
  return {plan,priced,validation:g.stats,sent,blocked};
}

function comparison(receipt,g){
  const {left,right}=receipt;
  if(!Array.isArray(left)||!Array.isArray(right)||!left.length||
    left.length!==right.length||!g.spend('inspected',2*left.length+1))return;
  const separates=[];
  for(let j=0;j<left.length;j++){
    const a=left[j],b=right[j];
    if(!Array.isArray(a)||!Array.isArray(b)||!a.length||!b.length||
      !g.spend('comparisons',a.length*b.length+1))return;
    if(!a.some(x=>b.includes(x)))separates.push(j);
  }
  return separates;
}

// Derive the tests guaranteed to separate EVERY required contrast, or
// abstain. A missing answer is never treated as an empty prediction.
export function synthesize(frame,commissioned,receipts,cost){
  const g=generation(cost,'after-consultation');
  const proofs=[],failures=[];
  for(const {duty,offer}of commissioned.sent){
    if(!g.spend('inspected',1+receipts.length*2))break;
    const row=receipts.filter(t=>t.duty===duty&&t.offer===offer);
    if(row.length!==1||row[0].received!==true){failures.push(duty);continue}
    const {origin}=frame.offers[offer];
    if(frame.queries){
      const tests=comparison(row[0],g);
      if(!tests||row[0].left.length!==frame.queries){failures.push(duty);continue}
      proofs.push({duty,origin,tests});
    }else proofs.push({duty,origin});
  }
  const result={proofs,failures,reception:g.stats};
  if(proofs.length!==frame.duties.length)return {...result,state:'open'};
  if(!frame.queries)return {...result,state:'completed'};
  if(!g.spend('comparisons',1+frame.queries*frame.queries*proofs.length,1))
    return {...result,state:'open'};
  const possible=proofs[0].tests.filter(j=>proofs.every(p=>p.tests.includes(j)));
  return {...result,possible,state:possible.length?'investigate':'no-single-test'};
}
