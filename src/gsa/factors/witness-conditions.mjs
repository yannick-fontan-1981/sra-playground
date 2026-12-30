// A prediction can change the conditions of its own verification.
// Compile writes to the same observable into competing explanations.
// The logic has no notion of colour, coordinates, character or game.
const atom=x=>typeof x==='string'||Number.isFinite(x);
const token=(role,part)=>JSON.stringify([role,part]);
const failure=(status,reason)=>({status,reason});
function graph(edges){
  const children=new Map(),cache=new Map(),pending=new Set();
  for(const [a,b]of edges){
    if(!children.has(a))children.set(a,new Set());
    children.get(a).add(b);
  }
  function all(x){
    if(cache.has(x))return cache.get(x);
    if(pending.has(x))return;
    const reach=new Set();pending.add(x);
    for(const y of children.get(x)??[]){
      const more=all(y);
      if(!more)return;
      reach.add(y);
      for(const z of more)reach.add(z);
    }
    pending.delete(x);cache.set(x,reach);return reach;
  }
  for(const x of children.keys())if(!all(x))return;
  return (a,b)=>!!cache.get(a)?.has(b);
}
export function requirements(writers,{edges=[],debts=[]}={},mode='infer'){
  if(!['infer','strict','keep','reverse','fixed'].includes(mode))throw Error('Unknown reader');
  const roles=new Set(),tokens=new Set(),all=[];
  for(const {role,claims}of writers){
    if(!atom(role)||roles.has(role)||!claims.length)throw Error('Distinct participants required');
    roles.add(role);
    const locations=new Set();
    for(const {id,value,part}of claims){
      const uid=token(role,part);
      if(!atom(id)||!atom(value)||!atom(part)||tokens.has(uid)||locations.has(id))throw Error('Duplicate or missing claim');
      locations.add(id);tokens.add(uid);
      all.push({role,id,value,uid});
    }
  }
  if(!all.length)throw Error('No observations requested');
  const retained=mode==='keep'||mode==='reverse'?edges.filter(([a,b])=>roles.has(a)&&roles.has(b)):[];
  const precedes=graph(retained);
  if(!precedes)throw Error('Contradictory prior');
  const groups=Map.groupBy(all,x=>x.id),queries=[];
  let overlaps=0,predicted=0;
  for(const [id,claims]of groups){
    if(claims.length===1){queries.push({id,claims});continue}
    overlaps++;
    const expected=mode==='fixed'?claims[0]:
      claims.find(x=>claims.every(y=>x===y||precedes(x.role,y.role)));
    if(expected)predicted++;
    queries.push({id,claims,expect:expected?.role,reverse:mode==='reverse'});
  }
  return {mode,roles:[...roles],queries,retained,debts,
    summary:{writers:roles.size,claims:all.length,exclusive:groups.size-overlaps,overlaps,predicted}};
}
export function verifyRequirements(plan,observe){
  const {queries,roles,mode,retained,debts}=plan;
  const visible=new Map(roles.map(k=>[k,0])),skipped=new Map(visible);
  const checked=new Set(),pending=new Set(),links=new Map();
  let confirmed=0;
  if(mode!=='reverse')for(const [a,b]of retained)links.set(token(a,b),[a,b]);
  for(const {id,claims,expect,reverse}of queries){
    const value=observe(id);
    if(value===undefined)return failure('unresolved','unreadable');
    const eligible=claims.filter(t=>t.value===value);
    if(!eligible.length)return failure('contradicted','unexpected value');
    if(mode==='strict'&&eligible.length!==claims.length)return failure('contradicted','incomplete');
    if(eligible.length!==1)return failure('unresolved','ambiguous');
    const writer=eligible[0];
    if(expect!==undefined){
      if((writer.role===expect)===reverse)return failure('contradicted','precedence');
      confirmed++;
    }
    visible.set(writer.role,visible.get(writer.role)+1);
    checked.add(writer.uid);
    for(const t of claims)if(t!==writer){
      pending.add(t.uid);skipped.set(t.role,skipped.get(t.role)+1);
      links.set(token(writer.role,t.role),[writer.role,t.role]);
    }
  }
  const edges=[...links.values()];
  if(!graph(edges))return failure('contradicted','cycle');
  if([...visible.values()].some(n=>n===0))return failure('unresolved','unwitnessed');
  let revealed=0,continued=0;
  for(const uid of debts){
    if(checked.has(uid))revealed++;
    else if(pending.has(uid))continued++;
    else return failure('unresolved','missing witness');
  }
  return {status:'compatible',visible,skipped,confirmed,revealed,continued,
    covered:pending.size,created:pending.size-continued,next:{edges,debts:[...pending]}};
}
