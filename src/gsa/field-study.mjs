import { mechanics, fieldKey, filled } from './coupling.mjs';

// Hypothesis construction is separate from mechanics. The only persistent
// source is the scoped proof graph. A vote from one trajectory can be
// contested, suspended and restored without editing a material catalogue.
const relation='conditional-motion';
const names=['anchor','sync','effect','dark','repel','pair'];
const count=(a,v)=>a.reduce((n,t)=>n+(t===v),0);
const invert=(r,key)=>Object.fromEntries(Object.entries(r).filter(([k])=>k!==key));

function recall(k,scope) {
  const items=[];
  for(const id of k.find(relation,scope)){
    const {subject,object}=k.meaning(id);
    const {yes,no}=k.status(id);
    if(yes!==no)items.push({c:subject.ink,...object,id,margin:yes-no});
  }
  return items.sort((a,b)=>Math.abs(b.margin)-Math.abs(a.margin));
}

export function explainField(view,k,scope,omit=[]) {
  const {g,s}=view;
  const targets=g.goals.map(v=>v.c);
  const colors=new Set([...s.c,...targets]);
  const diff=c=>count(s.c,c)-count(targets,c);
  const law={},prior=recall(k,scope),memory=[];
  for(const c of colors)law[c]={push:true};

  // Set up both ends of an observed relation even if a state happens to
  // be absent right now. Do not silently promote an untested association.
  const reachable=new Set(colors);
  for(const pigment of reachable)for(const {c,key,value,margin,id}of prior){
    if(c!==pigment||margin<0||law[c][key]!=null)continue;
    law[c][key]=value;
    if(value!==true){
      law[value]??={push:true};
      reachable.add(value);
    }
    memory.push(id);
  }
  const proposed=[];
  const propose=(c,key,value=true)=>{
    if(law[c][key]!=null)return;
    const denied=prior.find(x=>x.c===c&&x.key===key&&x.value===value&&x.margin<0);
    if(denied){memory.push(denied.id);return}
    law[c][key]=value;
    proposed.push({c,key,value});
  };
  for(const {peer,c} of s.links)if(peer===s.a)propose(c,'anchor');
  // An excess state and a missing one suggest a directed transformation.
  // A known exposure in the opposite direction suggests reconnecting peers.
  const needs=[...colors].filter(t=>diff(t)<0);
  for(const c of colors){
    const r=law[c];
    if(diff(c)<=0||r.effect!=null||r.dark!=null||r.pair!=null)continue;
    const reverse=needs.filter(t=>law[t].effect===c);
    if(reverse.length===1&&count(s.c,c)>1){
      propose(c,'pair',reverse[0]);
      continue;
    }
    const free=needs.filter(t=>!Object.values(law).some(x=>x.effect===t||x.pair===t||x.dark===t));
    if(free.length===1)propose(c,'effect',free[0]);
  }
  for(const [id,r]of Object.entries(law)){
    const c=Number(id);
    if(r.anchor&&r.effect!=null){
      propose(r.effect,'dark',c);
      propose(r.effect,'repel');
    }
  }
  for(const [id,r]of Object.entries(law)){
    const c=Number(id);
    if(!r.anchor&&!r.repel&&r.pair==null&&count(s.c,c)>1)propose(c,'sync');
    if(r.anchor||r.repel)delete r.push;
    for(const key of omit)delete r[key];
  }
  return {law,prior:memory,proposed};
}

// Each contrast intervenes on one assumption. Equal consequences provide
// no evidence. A final signal censors every property that cannot be
// distinguished from goal satisfaction alone.
export function forecastField(g,s,law,t) {
  const predict=r=>mechanics(g,r).step(s,t)??s;
  const expected=predict(law);
  const contrasts=[];
  for(const [id,r]of Object.entries(law)){
    const c=Number(id);
    for(const key of names){
      if(r[key]==null)continue;
      const alt=predict({...law,[id]:invert(r,key)});
      if(fieldKey(expected)===fieldKey(alt))continue;
      contrasts.push({c,key,value:r[key],other:alt,filled:filled(g,alt)});
    }
  }
  return {expected,filled:filled(g,expected),contrasts};
}

export function evaluateField(actual,end) {
  if(end)return q=>q.filled;
  if(!actual)return;
  const result=fieldKey(actual);
  return q=>!q.filled&&fieldKey(q.expected??q.other)===result;
}
export function updateField(k,scope,f,actual,end,source,ref) {
  const test=evaluateField(actual,end);
  if(!test)return;
  const matched=test(f),changes=[];
  for(const q of f.contrasts){
    if(test(q)===matched)continue;
    const {key,value,c}=q;
    const id=k.expect({subject:{ink:c},relation,object:{key,value},scope,
      when:{basis:'measured lattice',control:'relative'},alternative:'without this term'});
    const proof=k.justify(id,matched,{kind:'field-contrast',source,ref,end});
    const {yes,no}=k.status(id);
    changes.push({id,proof,yes,no,key,c,value});
  }
  return {matched,changes};
}
