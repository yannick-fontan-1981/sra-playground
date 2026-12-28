// Relations have different semantics. Do not identify an ordered sequence
// with a set, a multiset, or an observation in a particular encoding.
// Number distinct observations by first appearance, independently in
// each domain. Keep the caller's choice of identity and reserved labels.
export function intern(table,id,start=0){
  if(!table.has(id))table.set(id,table.size+start);
  return table.get(id);
}
export const indices=n=>Array.from({length:n},(_,i)=>i);
export const ascending=(x,y)=>x-y;
export const sorted=items=>items.slice().sort(ascending);
export const total=values=>values.reduce((sum,value)=>sum+value,0);
export const distinct=items=>[...new Set(items)];
export const only=items=>items.length===1?items[0]:undefined;
export const difference=(a,b)=>a.filter(x=>!b.includes(x));
export const sameSequence=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
// Callers supply collections of distinct labels.
export const sameMembers=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
export const encoded=value=>JSON.stringify(value);
export const sameEncoding=(a,b)=>encoded(a)===encoded(b);
export const bounded=(value,max)=>Number.isSafeInteger(value)&&value>=0&&value<=max;
export const modulo=(k,n)=>(k%n+n)%n;
