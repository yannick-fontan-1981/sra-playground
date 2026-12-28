// Blind structural analogy. Keep role and representation together.
// A method of inquiry need not travel with the relation that first
// suggested it. Generate before any requested pair or use is known.
import {catalogue} from './possible-analogies.mjs';

const name=c=>[c.from,c.to,c.formula,c.method].join('/');
const pair=(a,b)=>a+'>'+b;
const role=v=>v.split('/')[0];
const sort=v=>v.split('/')[1];
const compare=(a,b)=>a<b?-1:a>b?1:0;
function get(map,k,init=()=>new Set()){
  if(!map.has(k))map.set(k,init());
  return map.get(k);
}
function proposal(store,x,y){
  return get(store,pair(x,y),()=>({x,y,forms:new Map(),methods:new Map(),joint:new Map(),paths:new Map()}));
}
function rectangle(store,a,b,c,inverse){
  const x=inverse?c.x:b.x,y=inverse?b.y:c.y;
  const q=proposal(store,x,y);
  const sameForm=a.contract.formula===b.contract.formula;
  const sameMethod=a.contract.method===b.contract.method;
  const {formula,method}=c.contract;
  const proof=[a.law,b.law,c.law].sort().join('|');
  if(sameForm)get(q.forms,formula).add(proof);
  if(sameMethod)get(q.methods,method).add(proof);
  if(sameForm&&sameMethod)get(q.joint,formula+'/'+method).add(proof);
}
function rectangles(known,store,absent,inverse){
  const outside=inverse?'y':'x',shared=inverse?'x':'y';
  const groups=new Map(),applications=new Map();
  for(const t of known){
    get(groups,t[shared]+'@'+sort(t[outside])).add(t);
    get(applications,t[outside]).add(t);
  }
  for(const group of groups.values())for(const a of group)for(const b of group){
    if(a[outside]===b[outside])continue;
    if(a.contract.formula!==b.contract.formula&&a.contract.method!==b.contract.method)continue;
    for(const c of applications.get(a[outside])){
      if(c[shared]===a[shared]||!absent(b[outside],c[shared]))continue;
      rectangle(store,a,b,c,inverse);
    }
  }
}
function chains(known,store,absent){
  const after=new Map();
  for(const b of known)get(after,b.x).add(b);
  for(const a of known)for(const b of after.get(a.y)??[]){
    if(!absent(a.x,b.y))continue;
    const supported=(k,m)=>{
      if(sort(a.x)!==sort(k.x)||sort(b.y)!==sort(k.y))return;
      const q=proposal(store,a.x,b.y);
      const key=k.contract.formula+'/'+m.contract.method;
      get(q.paths,key).add(a.law+'|'+b.law);
    };
    // Retain one operation and the other investigation. It is still
    // unknown whether an intermediate value may really be eliminated.
    supported(a,b);supported(b,a);
  }
}
const list=xs=>[...xs??[]].sort();
export function recombine(contracts){
  const known=catalogue(contracts),store=new Map();
  const named=new Set(known.flatMap(t=>[pair(t.contract.from,t.contract.to),pair(t.contract.to,t.contract.from)]));
  const absent=(x,y)=>!named.has(pair(role(x),role(y)));
  rectangles(known,store,absent,false);
  rectangles(known,store,absent,true);
  chains(known,store,absent);
  const results=[];
  for(const t of store.values()){
    const variants=new Set(t.paths.keys());
    for(const f of t.forms.keys())for(const m of t.methods.keys())variants.add(f+'/'+m);
    for(const k of variants){
      const [formula,method]=k.split('/');
      const contract={from:role(t.x),to:role(t.y),formula,method};
      const joint=list(t.joint.get(k)),operations=list(t.forms.get(formula));
      const inquiries=list(t.methods.get(method)),shortcuts=list(t.paths.get(k));
      const separated=Math.min(operations.length,inquiries.length);
      results.push({law:name(contract),contract,x:t.x,y:t.y,status:'possible',
        proofs:{joint,operations,inquiries,shortcuts},
        support:{joint:joint.length,separated,combined:separated+shortcuts.length}});
    }
  }
  return results.sort((a,b)=>compare(a.law,b.law));
}
// Include a budget for ALL absent role pairs as well as one per pair.
// Never let alphabetical sorting, a title or a hidden query resolve a tie.
export function budget(candidates,target,mode='combined',quota=1,local=false){
  if(!['joint','separated','combined'].includes(mode)||!Number.isSafeInteger(quota)||quota<1)
    throw Error('Unknown ranking experiment');
  const t=candidates.find(v=>v.law===target);
  if(!t?.support[mode])return {available:false,guaranteed:false,share:0};
  let higher=0,equal=0;
  for(const r of candidates){
    if(local&&(r.contract.from!==t.contract.from||r.contract.to!==t.contract.to))continue;
    higher+=Number(r.support[mode]>t.support[mode]);
    equal+=Number(r.support[mode]===t.support[mode]);
  }
  const share=Math.max(0,Math.min(1,(quota-higher)/equal));
  return {available:true,guaranteed:higher+equal<=quota,share};
}
