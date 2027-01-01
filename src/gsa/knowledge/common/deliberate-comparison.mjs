// One need is an unresolved transfer of a previous conclusion to an
// alternative observation. The learner works on its own competing
// calculations. It never asks the environment for a rule or a label.
import {prepareContrast} from './prepared-contrast.mjs';
import {represent,compare,record,discover} from './comparison-methods.mjs';
import {account} from './bounded-enquiry.mjs';

const common=xs=>xs.length&&xs.every(v=>v===xs[0])?xs[0]:null;
const liveAnswers=(rows,subset)=>rows.map(r=>common(subset.map(i=>r[i])));
function split(rows,signs,indices,bill){
  const groups=Map.groupBy(indices,i=>signs[i]);
  bill.debit({edges:indices.length*(3+2*rows.length)});
  return [...groups.values()].reduce((s,group)=>{
    const established=liveAnswers(rows,group).filter(t=>t!=null).length;
    return s+group.length*established;
  },0);
}
function seek({past,available,rows,methods,options,bill,stock}){
  const indices=Array.from(methods.rules.keys()),n=indices.length;
  const pairs=new Map(),r=rows.length;
  const readings=(p,q)=>methods.compare(compare(p,q,bill));
  const grant=Math.min(stock,options.immediate?1:2);
  const prior=split(rows,indices.map(()=>''),indices,bill);
  const rivals=n*r-prior;
  if(!rivals||!grant||!available.length)return;
  bill.debit({investigations:1,walks:1,edges:n*3+available.length});
  // Mark each prospective response by its relations to previous ones.
  // This representation has no dependence on the actual, unseen symbol.
  const pre=new Map();
  for(const item of available){
    const signature=indices.map(()=>'');
    for(const {rep}of past){
      const column=readings(item.rep,rep);
      if(column.some(x=>x==null))return;
      for(const i of indices)signature[i]+=column[i];
    }
    bill.debit({tests:n,edges:n*past.length});
    pre.set(item,signature);
  }
  const frontier=[];
  const starts=grant>=2?[null,...available]:[null];
  const query={
    starts,
    project(a){
      bill.debit({search:1,edges:available.length});
      return {a,continuations:available};
    },
    forecast({a},b){
      if(a&&a.index>=b.index)return null;
      bill.debit({branches:1,search:1,edges:n*(a?5:2)});
      let possibility=pre.get(b);
      if(a){
        const links=readings(a.rep,b.rep);
        if(links.some(x=>x==null))return null;
        bill.debit({tests:n});
        possibility=indices.map(i=>pre.get(a)[i]+pre.get(b)[i]+links[i]);
      }
      const distinct=new Set(possibility).size;
      const potential=split(rows,possibility,indices,bill)-prior;
      const plan=[...a?[a.index]:[],b.index];
      const part={first:a?.index??null,second:b.index,possibility,
        common:-plan.length,risk:0,switches:plan.length,plan,
        ...!options.information&&{advantage:potential}};
      frontier.push({plan,distinct,potential});
      pairs.set(plan.join(),part);
      return part;
    }
  };
  const search=prepareContrast(query);
  const candidates=frontier.filter(t=>t.distinct>1);
  if(!search)return {rivals,frontier,reason:'no-current-decision-contrast'};
  const proposed=search.best;
  const low=candidates.toSorted((a,b)=>a.potential-b.potential||a.distinct-b.distinct)[0];
  let plan=proposed.plan;
  if(options.withheld)plan=available.slice(0,plan.length).map(t=>t.index);
  if(options.inverted)plan=low.plan;
  const applied=pairs.get(plan.join());
  const chosen=frontier.find(t=>t.plan.join()===plan.join());
  return {rivals,frontier,proposed,applied,anticipated:chosen.potential,
    admitted:!options.withheld&&!options.inverted};
}

export function studying(input,options={}){
  const {history,readable,requests}=input;
  if(!history||history.length!==3||readable.length>5||requests.length>8||requests.length<1)
    throw Error('Outside declared study');
  const bill=account();
  bill.start();
  const past=history.map(t=>record(t,bill));
  let pool=readable.map((row,index)=>({index,row,rep:represent(row,bill)}));
  const conditions=requests.map(([a,b])=>compare(represent(a,bill),represent(b,bill),bill));
  const studied=[];
  let due=[],prior,read=0,calculator,closed=false;
  function take(receipt){
    if(!due.length||receipt.length!==1||closed||
       studied.at(-1)?.read!==read)throw Error('Out of order');
    const i=due.shift(),item=pool.find(t=>t.index===i);
    if(!item||!Number.isSafeInteger(receipt[0]))throw Error('Unpaid or missing reading');
    bill.debit({probes:1,edges:pool.length+3});
    const visible=receipt[0];
    pool=pool.filter(t=>t.index!==i);
    if(!options.noRevision)past.push({rep:item.rep,visible});
    read++;
  }
  function consider(){
    if(studied.length>=5||closed||studied.at(-1)?.read===read)
      throw Error('Repeated comparison without a new reading');
    bill.start();
    const methods=discover(past,bill,options);
    if(!methods)throw Error('No consistent projection');
    calculator=methods;
    const rows=conditions.map(t=>methods.compare(t));
    const claims=rows.map(common);
    const pending=claims.filter(t=>t==null).length;
    const charges=bill.report();
    // One epistemic step. Do not recursively question this same need.
    let enquiry;
    if(!due.length&&read<4&&pending&&pool.length&&!options.frozen){
      if(options.ordinary){
        bill.debit({edges:1});
        due=[pool[0].index];
      }else{
        enquiry=seek({past,available:pool,rows,methods,options,bill,stock:4-read});
        if(enquiry?.applied)due=enquiry.applied.plan.slice();
      }
    }
    const receipt={read,rules:methods.rules,claims,rows,pending,charges,
      chosen:due[0]??null,before:bill.report(),...enquiry&&{enquiry}};
    if(prior&&prior.length!==methods.rules.length)receipt.eliminated=prior.filter(k=>!methods.rules.includes(k));
    prior=methods.rules;
    studied.push(receipt);
    return receipt;
  }
  function apply(pairs){
    if(!studied.length||due.length||closed||studied.at(-1).read!==read||pairs.length!==16)
      throw Error('Evaluation before the last commitment');
    closed=true;bill.start();
    const c=calculator,rules=c.rules;
    const checks=pairs.map(([a,b])=>{
      const f=compare(represent(a,bill),represent(b,bill),bill);
      const predictions=c.compare(f);
      bill.debit({tests:rules.length,edges:2*rules.length});
      return common(predictions);
    });
    return {rules,checks,charge:bill.report()};
  }
  return {consider,take,apply};
}
