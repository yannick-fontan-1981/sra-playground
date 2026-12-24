// The result of the unweighted assignment depends on incidences, including
// all equality constraints. Preserve the order on both sides and in the edge
// list. Bind ranks back to the current identifiers, never to a prior object.
function keyFor(left,right,allowed,mode){
  const ids=[...new Set([...left,...right])];
  if(ids.some(x=>typeof x!=='string'||!x.length)||new Set(left).size!==left.length||
      new Set(right).size!==right.length||allowed.some(([a,b])=>!left.includes(a)||!right.includes(b)))return;
  const index=s=>ids.indexOf(s);
  const incidence=allowed.map(([a,b])=>[index(a),index(b)]);
  if(new Set(incidence.map(t=>t.join())).size!==incidence.length)return;
  return {ids,key:JSON.stringify([left.map(index),right.map(index),incidence,...(mode==='literal'?[ids]:[])])};
}
export class Assignments {
  constructor(mode,capacity=256){
    if(!['literal','relational'].includes(mode)||!Number.isSafeInteger(capacity)||capacity<=0)
      throw Error('Invalid assignment memory');
    this.capacity=capacity;
    this.mode=mode;
    this.records=new Map();
    this.next=1;
  }
  resolve(left,right,allowed,evaluate,log,source){
    const shape=keyFor(left,right,allowed,this.mode);
    if(!shape)return evaluate();
    const {ids,key}=shape;
    let entry=this.records.get(key);
    const computed=!entry;
    if(!entry){
      const {status,pairs}=evaluate();
      entry={id:this.next++,status,from:source,names:ids,
        positions:pairs?.map(pair=>pair.map(x=>ids.indexOf(x)))};
      if(entry.positions?.some(pair=>pair.some(i=>i<0)))throw Error('Unbound assignment');
      if(this.records.size>=this.capacity)this.records.delete(this.records.keys().next().value);
      this.records.set(key,entry);
    }
    const {id,from,status,positions}=entry;
    log.push({id,from,status,computed,renamed:ids.some((v,i)=>v!==entry.names[i]),key,
      ...(positions?{positions:positions.map(pair=>pair.slice())}:{})});
    return positions?{status,pairs:positions.map(pair=>pair.map(i=>ids[i]))}:{status};
  }
}
