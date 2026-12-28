// Lift ordinary reachability to conditions. All pairs are produced,
// with no distinguished end, action, actor, cost or utility. A term
// lists jointly required permissions. Terms in a cell are alternatives.
// [] is no witness, [[]] an unconditional witness. Permissions are
// monotone within one relation; after a move all changed gates matter.
const subset=(a,b)=>a.every(x=>b.includes(x));
const order=(a,b)=>a-b;
function compare(a,b){
  if(a.length!==b.length)return a.length-b.length;
  const i=a.findIndex((x,k)=>x!==b[k]);
  return i<0?0:a[i]-b[i];
}
function normalize(term){
  if(!Array.isArray(term)||!term.every(Number.isSafeInteger))throw Error('Expected a finite set of permissions');
  return [...new Set(term)].sort(order);
}
function insert(terms,add){
  if(terms.some(term=>subset(term,add)))return false;
  for(let k=terms.length-1;k>=0;k--)if(subset(add,terms[k]))terms.splice(k,1);
  terms.push(add);
  return true;
}
export function alternatives(rows){
  const output=[];
  for(const row of rows)insert(output,normalize(row));
  return output.sort(compare);
}
export function together(first,second){
  const out=[];
  for(const a of first)for(const b of second)insert(out,normalize([...a,...b]));
  return out.sort(compare);
}
export function conditionalRelation(vertices,edges,gates=new Map(),{limit=250000}={}){
  const ids=new Set(vertices),next=new Map(vertices.map(x=>[x,[]]));
  if(ids.size!==vertices.length||!Number.isSafeInteger(limit)||limit<1)throw Error('Invalid relation');
  if(![...gates.keys()].every(v=>ids.has(v)))throw Error('Gate outside relation');
  const gate=k=>gates.get(k)??[];
  for(const [u,v,needs=[]] of edges){
    if(!ids.has(u)||!ids.has(v))throw Error('Unknown node');
    next.get(u).push({v,needs:normalize([...needs,...gate(v)])});
  }
  const rows=new Map();
  let work=0;
  for(const start of vertices){
    const row=new Map(vertices.map(v=>[v,[]])),agenda=[];
    const push=(v,needs)=>{
      if(insert(row.get(v),needs))agenda.push({v,needs});
    };
    push(start,normalize(gate(start)));
    for(const {v,needs} of agenda){
      if(!row.get(v).includes(needs))continue;
      for(const edge of next.get(v)){
        if(++work>limit)return {complete:false,work};
        push(edge.v,edge.needs.length?normalize([...needs,...edge.needs]):needs);
      }
    }
    for(const terms of row.values())terms.sort(compare);
    rows.set(start,row);
  }
  return {complete:true,rows,work};
}
// Natural join over the output, then existentially quantify it. This
// can relate two producers of a fact, two users of a resource, or
// several actors to a possible location. It assumes no temporal law.
export function commonOutputs(rows){
  if(!rows.length)throw Error('Expected at least one relation');
  const ways=new Map();
  for(const [value,terms] of rows[0]){
    let q=terms;
    for(const row of rows.slice(1))q=together(q,row.get(value)??[]);
    if(q.length)ways.set(value,q);
  }
  const needs=alternatives([...ways.values()].flat());
  return {ways,needs,minimum:needs[0]?.length??null};
}
export function holds(terms,permitted=[]){
  return terms.some(t=>subset(t,permitted));
}
export function changes(first,next,domain){
  if(!first.complete||!next.complete)return;
  const opened=[],lost=[];
  for(const x of domain)for(const y of domain){
    if(x===y)continue;
    const a=holds(first.rows.get(x).get(y)),b=holds(next.rows.get(x).get(y));
    if(a!==b)(a?lost:opened).push([x,y]);
  }
  return {opened,lost};
}
