// Acquisition in an isolated curriculum. Keep the evidence of the
// current acquisition private and short lived. A second, untrained
// program will have only the proposed statement and confirmation counts.
import {account} from './bounded-enquiry.mjs';
import {fitRelation,predict,validateMemory} from './readable-effect.mjs';

const relation=v=>v.terms.map(t=>t.join('/')).sort().join(' ')+'/'+v.expected;
const paid=rows=>rows.filter(r=>r.paid);
const distinct=v=>new Set(v).size;
const key=m=>m.map(String).join('/');

export function apprentice(memory,control={}){
  const old=validateMemory(structuredClone(memory));
  let scheme,pending,candidate,last,fitted=false;
  const tally=new Map(),seen=[],checks=[];
  function marks(row){
    const d=[];
    for(let i=1;i<row.length;i++)for(let j=0;j<i;j++)
      d.push(key([i,j,Math.sign(row[i]-row[j])]));
    return d;
  }
  function propose({offers,mode}){
    if(pending||!offers.length||offers.length>5)throw Error('Repeated opportunity');
    if(scheme&&mode!==scheme)throw Error('Changed scope');
    scheme=mode;
    const bill=account();
    bill.start();
    const menu=offers.map((row,index)=>{
      if(!Array.isArray(row)||row.length!==4||!row.every(Number.isSafeInteger))
        throw Error('Unbound roles');
      bill.debit({branches:1,edges:32,search:1});
      const novelty=marks(row).reduce((s,k)=>s+1/(1+(tally.get(k)??0)),0);
      return {index,novelty};
    });
    const proposed=menu.toSorted((a,b)=>b.novelty-a.novelty)[0].index;
    const choice=control.ordinary||fitted?0:proposed;
    const attributes=offers[choice];
    const prediction=predict(fitted?candidate:old.principle,attributes,bill);
    bill.debit({probes:1,investigations:1,walks:1,edges:5});
    pending={attributes,choice,prediction,bill};
    return {choice,proposed,prediction,cost:bill.report()};
  }
  function receive(payload){
    if(!pending)throw Error('No preceding forecast');
    const {attributes,prediction,bill}=pending;
    pending=null;
    bill.debit({tests:1,edges:15});
    // The signal was read, or the experiment yielded silence. Neither
    // outcome identifies the law that caused the underlying event.
    if(payload!==null&&!Number.isSafeInteger(payload))throw Error('No public reading');
    const visible=payload!==null;
    if(fitted){
      checks.push({prediction,visible});
    }else{
      seen.push({attributes,visible,paid:true});
      for(const k of marks(attributes))tally.set(k,(tally.get(k)??0)+1);
    }
    last=bill;
    return {visible,matched:prediction==null?null:prediction===visible,cost:bill.report()};
  }
  function hypothesize(){
    if(pending||fitted||!last)throw Error('Bad induction gate');
    last.start();fitted=true;
    candidate=fitRelation(seen,last)??null;
    return {candidate,paid:paid(seen).length,charge:last.report()};
  }
  function save(){
    if(pending||!last||!fitted||!checks.length)throw Error('Missing fresh validation');
    last.start();
    last.debit({tests:checks.length,edges:40+checks.length*3+old.scopes.length*4});
    const good=checks.filter(c=>c.prediction===c.visible).length;
    const verified=!!candidate&&checks.length>=8&&good===checks.length&&
      distinct(checks.map(t=>t.visible))===2;
    const memory=structuredClone(old);
    if(verified){
      const next={...candidate,checks:checks.length,correct:good};
      const other=memory.scopes.filter(s=>s.scheme!==scheme);
      memory.scopes=[...other,{scheme,law:structuredClone(next)}]
        .sort((a,b)=>a.scheme<b.scheme?-1:1);
      const common=memory.scopes.every(t=>relation(t.law)===relation(next));
      if(common){
        memory.principle={...next,checks:0,correct:0};
        for(const t of memory.scopes){
          memory.principle.checks+=t.law.checks;
          memory.principle.correct+=t.law.correct;
        }
      }else memory.principle=null;
      memory.epochs++;
    }
    return {memory:validateMemory(memory),checks:checks.length,good,verified,
      charge:last.report()};
  }
  return {propose,receive,hypothesize,save};
}
