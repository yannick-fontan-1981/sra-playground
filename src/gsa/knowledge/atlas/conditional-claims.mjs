// A proposal can take a different route from the one that suggested
// a need. Re-bind dependencies on the physically checked program.
// A load has no permanent index in an unordered group. Only one
// unambiguous displacement can be attributed to an observed object.
export function displacement(before,after,i){
  const prior=before?.boxes[i],next=after?.boxes[i];
  if(!prior||!next||prior.length!==next.length)return;
  const removed=prior.filter(x=>!next.includes(x)),added=next.filter(x=>!prior.includes(x));
  if(removed.length===1&&added.length===1)return {from:removed[0],to:added[0]};
}

function service(m,s,i,x,mode){
  const supports=m.rules.supports?.[i];
  const accepts=(k,kind)=>mode==='occupant'||(supports?
    supports.some(t=>t.layer===k&&t.role===kind):k!==i&&kind==='agent');
  const options=[];
  for(const k of s.agents.keys()){
    if(s.agents[k]===x&&accepts(k,'agent'))options.push({from:k,holder:'agent'});
    if(s.boxes[k].includes(x)&&accepts(k,'cargo'))options.push({from:k,holder:'cargo'});
  }
  return options;
}

export function actualClaims(m,program,budget){
  const claims=[],allocations=[],ambiguous=[];
  let s=m.state;
  for(const [at,{state:next}]of program.entries()){
    if(budget.tests<1)return;
    budget.tests--;
    const to=s.turn;
    if(next.turn!==to){s=next;continue}
    const cargo=displacement(s,next,to);
    const moves=[{via:next.agents[to],load:false}];
    if(cargo)moves.push({via:cargo.to,load:true});
    for(const {via,load}of moves){
      if(via==null)continue;
      const ask=(mode,site)=>{
        const options=service(m,s,to,site,mode);
        const use={to,via:[via],mode,site,load,at};
        // Multiple sufficient supports at the same place give no
        // evidence that one particular supporter was necessary.
        if(options.length!==1){ambiguous.push({...use,options});return}
        const {from,holder}=options[0],claim=claims.length;
        claims.push({...use,from,claim});
        allocations.push({i:from,for:to,requirements:[{from,to,site,mode,holder,provides:[claim]}]});
      };
      if(m.g.owners[via]!==to)ask('agent',via);
      for(const tie of m.g.ties)if(tie.receivers.includes(via))ask('occupant',tie.site);
    }
    s=next;
  }
  return {claims,allocations,ambiguous};
}
