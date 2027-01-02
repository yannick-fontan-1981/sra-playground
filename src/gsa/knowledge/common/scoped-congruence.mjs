// Scope is learned after a change in evidence. A conflict can involve
// more than two contexts: pairwise compatibility is insufficient.
import {freeRelation,validMask,wellFormed,combineComparisons,learnComparison,
  classifyEffect,definitive} from './discernment.mjs';

const validContext=n=>Number.isSafeInteger(n)&&n>=0&&n<=3;
export function blankScope(bits,clues){
  freeRelation(bits);
  if(!validContext(clues))throw Error('Too many context variables');
  return {v:1,bits,clues,rows:[]};
}
export function checkScope(snapshot,book){
  if(!snapshot||Object.getPrototypeOf(snapshot)!==Object.prototype||
    Object.keys(snapshot).sort().join()!=='bits,clues,rows,v'||
    snapshot.v!==1||!Array.isArray(snapshot.rows)||!validContext(snapshot.clues)||
    snapshot.rows.length>2**snapshot.clues)throw Error('Invalid scope');
  const {bits,clues,rows}=snapshot;
  blankScope(bits,clues);book?.debit({edges:4+3*rows.length});
  for(const [i,row]of rows.entries()){
    if(!row||Object.getPrototypeOf(row)!==Object.prototype||
      Object.keys(row).sort().join()!=='at,base'||
      !validMask(clues,row.at)||(i&&rows[i-1].at>=row.at)||
      (row.base!==null&&(!wellFormed(row.base,book)||row.base.bits!==bits)))
      throw Error('Invalid contextual statement');
  }
  return snapshot;
}
const facts=rows=>rows.reduce((n,r)=>n+1+(r.base?.necessary.length??0),0);
// A new observation certifies a change to one local statement only.
// A proven contradiction suspends it. No silently truncated proof.
export function recordContrast(snapshot,at,delta,same,book){
  const {clues,bits,rows}=snapshot;
  if(!validMask(clues,at))throw Error('Unobserved setting');
  book.debit({edges:rows.length*4+4});
  const local=rows.find(t=>t.at===at);
  if(local?.base===null)return {snapshot,status:'suspended'};
  const {base,reason}=learnComparison(local?.base??freeRelation(bits),delta,same,book);
  const merged=rows.filter(r=>r.at!==at);
  merged.push({at,base:base??null});
  merged.sort((a,b)=>a.at-b.at);
  return {snapshot:{...snapshot,rows:merged},status:reason??'accepted'};
}
function conflict(rows,guard,book){
  const groups=new Map();
  book.debit({edges:6*rows.length+facts(rows)*2,tests:1,search:1});
  for(const t of rows){
    const id=t.at&guard;
    let r=groups.get(id);
    if(!r){
      r={available:t.base.available,first:t.at,vary:0,clauses:[]};
      groups.set(id,r);
    }
    r.available&=t.base.available;
    r.clauses.push(...t.base.necessary);
    r.vary|=r.first^t.at;
  }
  for(const {clauses,available,vary}of groups.values()){
    if(clauses.some(row=>!(row&available)))return vary;
  }
  return null;
}
export function constructGuards(snapshot,book){
  const {clues,rows}=snapshot;
  const usable=rows.filter(t=>t.base);
  const queue=[0],seen=new Set(queue),guards=[],rejections=[];
  for(let i=0;i<queue.length;i++){
    const guard=queue[i];
    if(guards.some(q=>(q&guard)===q))continue;
    book.debit({branches:1,edges:guards.length+clues+2});
    const vary=conflict(usable,guard,book);
    if(vary===null){guards.push(guard);continue}
    if(!vary)throw Error('Unmarked inconsistency');
    rejections.push({guard,vary});
    for(let j=0;j<clues;j++){
      const bit=1<<j,trial=bit|guard;
      if(!(vary&bit)||seen.has(trial))continue;
      queue.push(trial);seen.add(trial);
    }
  }
  return {guards,rejections};
}

export function readings(snapshot,at,book,control={}){
  if(!validMask(snapshot.clues,at))throw Error('Unobserved setting');
  const {bits,clues,rows}=snapshot;
  const fresh=freeRelation(bits);
  book.debit({edges:5+rows.length});
  if(rows.some(t=>t.at===at&&!t.base))return {
    guards:[],views:[fresh],status:'suspended',rejections:[]};
  const result=control.fixed!==undefined?{guards:[control.fixed],rejections:[]}:
    control.local?{guards:[2**clues-1],rejections:[]}:
    control.pooled?{guards:[0],rejections:[]}:constructGuards(snapshot,book);
  const views=[];
  for(const guard of result.guards){
    let view=fresh;
    book.debit({edges:rows.length*3+1});
    for(const row of rows){
      if(!row.base||((row.at^at)&guard))continue;
      const {base,reason}=combineComparisons(view,row.base,book);
      if(reason)return {...result,views:[fresh],status:reason};
      view=base;
    }
    views.push(view);
  }
  return {...result,views,status:rows.length?'linked':'new'};
}
export function prediction(views,delta,book){
  const first=classifyEffect(views[0],delta,book);
  if(first===null)return null;
  for(let i=1;i<views.length;i++)if(classifyEffect(views[i],delta,book)!==first)return null;
  return first;
}
export function compact(views,book){
  const frozen=views.map(v=>definitive(v,book));
  return frozen.every(v=>v===frozen[0])?frozen[0]:null;
}
