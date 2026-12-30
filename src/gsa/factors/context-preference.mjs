// Learn exceptions to a preference using circumstances that cannot
// themselves rank the options: they hold for the entire offered menu.
// Training examples that share a source are always left out together.
import {learnOrder,portable} from './conditional-order.mjs';

const eps=1e-8;
export function shared(options){
  if(options.length===0)return new Set();
  const [head,...rest]=options.map(items=>new Set(items));
  for(const k of head)if(rest.some(r=>!r.has(k)))head.delete(k);
  for(const k of head)if(!portable(k))throw Error('Nonportable context');
  return head;
}
function witness(source,rows){
  const equal=shared(rows.filter(t=>t.offered).map(t=>t.conditions));
  const yes=rows.filter(t=>t.win).length,no=rows.length-yes;
  if(!yes||!no)return;
  const delta=new Map();
  for(const t of rows){
    const amount=t.win?1/yes:-1/no;
    for(const k of new Set(t.conditions))delta.set(k,(delta.get(k)??0)+amount);
  }
  return {source,equal,delta};
}
function credit(rows){
  const by=new Map();
  for(const {source,weight}of rows)by.set(source,(by.get(source)??0)+Math.abs(weight));
  return rows.map(({source,weight,equal})=>({source,equal,
    yes:Math.max(0,weight)/by.get(source),no:Math.max(0,-weight)/by.get(source)}));
}
const zero=()=>({yes:0,no:0});
function score(rows){
  const book=new Map();
  let yes=0,no=0;
  for(const r of rows){
    let t=book.get(r.source);
    if(!t){t=zero();book.set(r.source,t)}
    t.yes+=r.yes;t.no+=r.no;
    yes+=r.yes;no+=r.no;
  }
  let log=0;
  for(const t of book.values()){
    const p=(1+yes-t.yes)/(2+yes+no-t.yes-t.no);
    log+=t.yes*Math.log(p)+t.no*Math.log1p(-p);
  }
  const weight=(yes-no)/(2+yes+no);
  return {n:book.size,log,weight:Math.abs(weight)>eps?weight:0};
}
const simpler=(a,b)=>a.split('/').length-b.split('/').length||a.localeCompare(b,'en');
function contexts(data,minimum){
  const patterns=new Set(),terms=new Set();
  for(const r of data)for(const f of r.equal)terms.add(f);
  const choices=[],base=score(data);
  if(base.n>=minimum)for(const f of [...terms].sort(simpler)){
    const lo=[],hi=[];
    let key='';
    const start=data[0].equal.has(f);
    for(const t of data){
      const present=t.equal.has(f);
      key+=start===present?'0':'1';
      (present?hi:lo).push(t);
    }
    if(hi.length<minimum||lo.length<minimum||patterns.has(key))continue;
    patterns.add(key);
    const left=score(lo),right=score(hi);
    if(Math.min(left.n,right.n)<minimum)continue;
    choices.push({f,left,right,gain:left.log+right.log-base.log});
  }
  const selected=choices.sort((a,b)=>Math.abs(b.gain-a.gain)<eps?simpler(a.f,b.f):b.gain-a.gain)[0];
  return {partitions:choices.length,...selected&&selected.gain>eps&&{selected}};
}
export function learnContexts(sources,{minimum=3}={}){
  if(!Number.isSafeInteger(minimum)||minimum<2)throw Error('Independent sources required');
  const parent=learnOrder(sources);
  const observations=sources.flatMap((tasks,i)=>tasks.map(t=>witness(i,t))).filter(Boolean);
  const rules=parent.rules.map(rule=>{
    // Orient equal or opposite descriptions the same way as their parent.
    const {feature,sign}=rule.terms[0];
    const rows=observations.map(({source,equal,delta})=>
      ({source,equal,weight:(delta.get(feature)??0)*sign})).filter(t=>Math.abs(t.weight)>eps);
    const tally=new Map();
    for(const r of rows)tally.set(r.source,(tally.get(r.source)??0)+r.weight);
    const votes=[...tally.values()].filter(t=>Math.abs(t)>eps).map(Math.sign);
    if(votes.length!==rule.support||votes.reduce((a,b)=>a+b,0)!==rule.net)
      throw Error('Contrasts disagree with parent');
    return {...rule,...contexts(credit(rows),minimum)};
  });
  return {...parent,rules};
}
export function supported(r,charged){
  return !!r.selected&&r.selected.gain>(charged?Math.log(r.partitions):0)+eps;
}
export function rankContexts(model,options,{mode='parent',charged=true}={}){
  if(!['parent','veto','invert','weight'].includes(mode))throw Error('Unknown use of context');
  const equal=shared(options),weights=new Map();
  let changed=0,reversed=0,suspended=0;
  for(const r of model.rules){
    const root=r.net/(r.support+2);
    let weight=root;
    if(mode!=='parent'&&supported(r,charged)){
      const {left,right,f}=r.selected;
      const child=(equal.has(f)?right:left).weight;
      if(Math.sign(child)!==Math.sign(root)){
        if(child)reversed++;
        else suspended++;
        weight=mode==='veto'?0:Math.abs(root)*Math.sign(child);
      }
      if(mode==='weight')weight=child;
    }
    if(Math.abs(weight-root)>eps)changed++;
    for(const {sign,feature}of r.terms)weights.set(feature,weight*sign/r.terms.length);
  }
  const scores=options.map(row=>{
    let value=0;
    for(const f of new Set(row))value+=weights.get(f)??0;
    return value;
  });
  return {scores,changed,reversed,suspended};
}
