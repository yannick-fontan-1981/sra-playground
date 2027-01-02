// Local identity across two presentations. A witness has a protected
// invariant, a scope, and explicitly defeasible attributes. Missing
// evidence is never equivalent to an observed replacement. No ranking
// among incomparable changes is assumed.
const subset=(a,b)=>a.every(k=>b.includes(k));
const equal=(a,b)=>a.length===b.length&&subset(a,b);
const valid=x=>typeof x==='string'||Number.isSafeInteger(x)||typeof x==='boolean';
const schema=t=>Object.keys(t.traits).sort();
function inspect(t,keys){
  return t!=null&&valid(t.core)&&valid(t.scope)&&!!t.traits&&
    equal(schema(t),keys)&&keys.every(k=>valid(t.traits[k]));
}

export function align(previous,present,mutable,g,{full=false,ignoreScope=false,permitTie=false}={}){
  const stop=lack=>({lack,compatible:[],retained:[]});
  if(!previous.length||!present.length)return stop('missing-collection');
  if(!previous[0]?.traits)return stop('unknown-attribute');
  const keys=schema(previous[0]),n=previous.length+present.length;
  if(!g.spend('inspected',n*(keys.length+2)+mutable.length))return stop('capacity');
  if(!subset(mutable,keys)||![...previous,...present].every(t=>inspect(t,keys)))return stop('unknown-attribute');
  // Bucket by the indispensable relation, not by the mutable traits.
  const available=new Map();
  for(const [i,o]of previous.entries()){
    if(!available.has(o.core))available.set(o.core,[]);
    available.get(o.core).push(i);
  }
  const compatible=[],required=[],live=[];
  let omitted=0;
  for(const [to,t]of present.entries()){
    const possible=available.get(t.core)??[];
    if(!g.spend('comparisons',1+possible.length*(1+keys.length)))return stop('capacity');
    for(const from of possible){
      const q=previous[from];
      if(!ignoreScope&&q.scope!==t.scope){omitted++;continue}
      const changed=keys.filter(k=>q.traits[k]!==t.traits[k]);
      if(!subset(changed,mutable)){omitted++;continue}
      if(!g.spend('links',1+changed.length))return stop('capacity');
      compatible.push({from,to,changed});
      if(!g.spend('constraints',1+required.length*(keys.length+1)))return stop('capacity');
      if(!required.some(t=>equal(t,changed)))required.push(changed);
    }
  }
  g.held(available.size+compatible.length+required.length);
  // An unlicensed change cannot be paid for by another favorable
  // property. With full=true every compatible alternative must agree.
  for(const changes of required){
    if(!g.spend('comparisons',required.length*(keys.length+1)))return stop('capacity');
    if(full||!required.some(q=>q.length<changes.length&&subset(q,changes)))live.push(changes);
  }
  if(!g.spend('formed',compatible.length*(1+keys.length*live.length),live.length))return stop('capacity');
  const retained=compatible.filter(t=>live.some(q=>equal(q,t.changed)));
  const targets=[...new Set(retained.map(t=>t.to))];
  const resolved=targets.length===1||permitTie&&targets.length>0;
  return {omitted,compatible,retained,live,targets,
    ...resolved?{index:targets[0]}:{lack:targets.length?'competing-witnesses':'no-shared-witness'}};
}
