// Roles on a surface and roles temporarily on top of it have different
// lifetimes. Preserve a previously visible polarity as a *hypothesis*
// while hidden. Give priority to the next unobstructed receipt.
export function retention(options={}){
  let prior=new Map(),stamp;
  function reset(){prior.clear();stamp=undefined}
  function receive(x,cost){
    if(!x?.report?.pool?.gates.length){reset();return}
    const {pool,state:s,places}=x.report;
    if(!cost.assess(0,2+4*pool.gates.length+s.agents.length+s.crates.length+
      s.mirrors.length+s.threats.length+s.bridges.length+2*pool.conditions.length)){
      reset();return;
    }
    const scope=[places.length,pool.w,places[0],places.at(-1)].join('/');
    if(stamp!==scope)reset();
    stamp=scope;
    const occupied=new Set([...s.agents,...s.crates,...s.bridges,...s.mirrors,...s.threats]);
    const terms=new Map();
    for(const c of pool.conditions){
      if(!cost.assess(0,c.gates.length+c.plates.length)){reset();return}
      for(const i of c.gates)terms.set(i,c.op+'/'+c.plates.join(','));
    }
    const note=[],next=new Map();
    const gates=pool.gates.map(gate=>{
      const {i}=gate,term=terms.get(i);
      if(term==null)return gate;
      const context=[term,places[i],gate.dir,gate.submerged,gate.layered].join('/');
      const former=prior.get(i);
      const inherited=former?.context===context;
      const hidden=occupied.has(i);
      if(!hidden){
        next.set(i,{context,reversed:gate.reversed});
        if(inherited&&former.pending)
          note.push({i,reason:'reappearance',agrees:former.reversed===gate.reversed});
      }else if(inherited){
        next.set(i,{...former,pending:true});
        if(gate.reversed!==former.reversed){
          const use=!options.passive&&!options.unlinked&&!options.noMemoryOfRoles;
          note.push({i,reason:'occlusion',inferred:gate.reversed,former:former.reversed,use});
          if(use)return {...gate,reversed:former.reversed};
        }
      }
      return gate;
    });
    prior=next;
    if(note.length){
      x.report={...x.report,pool:{...pool,gates}};
      return note;
    }
  }
  return {reset,receive};
}
