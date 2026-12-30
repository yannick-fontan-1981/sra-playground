// Once a competing interpretation has survived a public intervention,
// retain its conditional prediction only for the same observed relation.
// A forecast is consumed at the first known measurement of that relation.
export class ConditionedForecasts{
  constructor(scopes){
    this.scopes=scopes;
    this.rules=Object.entries(scopes);
    this.waiting=new Map();
  }
  keys(values){
    return this.rules.map(([name,keys])=>{
      const parts=keys.map(k=>values[k]);
      if(parts.some(k=>k==null))throw Error('Missing circumstance');
      return [name,JSON.stringify([name,...parts])];
    });
  }
  remember(path,channel,values,record){
    const id=path.join('/')+'|'+channel;
    const keys=this.keys(values);
    if(!this.waiting.has(id))this.waiting.set(id,new Map());
    const pending=this.waiting.get(id);
    for(const [,k]of keys)pending.set(k,record);
  }
  matches(path,channel,values,consume=false){
    const id=path.join('/')+'|'+channel;
    const pending=this.waiting.get(id),matching=new Map();
    if(!pending)return matching;
    for(const [name,k]of this.keys(values)){
      if(!pending.has(k))continue;
      matching.set(name,pending.get(k));
      if(consume)pending.delete(k);
    }
    if(!pending.size)this.waiting.delete(id);
    return matching;
  }
}
export const supportKinds=['effectors','texture','object','relation'];
export function conditioned(live,notes,connected){
  const criteria=supportKinds.filter(k=>notes.has(k)&&
    (connected||k!=='effectors'&&k!=='relation'));
  // Preserve equally applicable explanations. Agreement between
  // several signatures of the same experiment is not replication.
  const votes=[...new Set(criteria.map(k=>notes.get(k)).filter(t=>t.absent===0))];
  if(!votes.length)return;
  const values=votes.map(t=>t.after);
  const minimum=Math.min(...values),maximum=Math.max(...values);
  if(minimum<=.5&&maximum>=.5)return;
  const expected=minimum>.5?minimum:maximum;
  return {expected,combined:(live+expected)/2,distinct:votes.length,at:Math.max(...votes.map(t=>t.at))};
}
