// Search for a change in a relation rather than a presumed winning move.
// The same search works for any finite state space with a command model.
export function firstContrast({start,next,signature,actions,experiment,estimate,budget,limit=24000}) {
  const reached=new Set([signature(start)]);
  const frontier=[{state:start,path:[]}];
  let best;
  for(let i=0;i<frontier.length && reached.size<=limit;i++){
    const {state,path}=frontier[i];
    if(path.length>=budget || (best && path.length>=best.route.length+2))continue;
    for(const action of actions){
      const to=next(state,action);
      if(to===state)continue;
      const id=signature(to);
      if(reached.has(id))continue;
      reached.add(id);
      const route=[...path,action];
      const test=experiment(state,to);
      if(test){
        const remaining=estimate(to,test);
        if(!Number.isFinite(remaining)||remaining+route.length>budget)continue;
        const value=(test.relevance??1)/(route.length+remaining);
        if(!best || value>best.value)best={route,test,value,remaining};
      }else frontier.push({state:to,path:route});
    }
  }
  return best && {...best,expanded:reached.size};
}

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const bySize=(a,b)=>a-b;
const manhattan=(m,u,v)=>{
  const [x,y]=m.xy(u),[a,b]=m.xy(v);
  return (Math.abs(x-a)+Math.abs(y-b))/Math.abs(m.delta[3]);
};
export const adjacentPairs=(m,positions)=>{
  const pairs=[];
  for(let i=0;i<positions.length;i++)for(let j=0;j<i;j++){
    const a=positions[j], b=positions[i];
    if(manhattan(m,a,b)===1)pairs.push([a,b]);
  }
  return pairs;
};

// A pair tightly coupled to the same control may itself have an interaction.
// Retain both the simple displacement and a possible change in cardinality.
// Prefer an experiment that could actually release a route to the objective.
export function jointTrial(m,s,law,budget,{step,signature,plan}) {
  if(law!=='field'||s.bad.length<2||adjacentPairs(m,s.bad).length)return;
  const results=new Map();
  return firstContrast({
    start:s,actions:m.mirrors.size?[1,2,3,4,5]:[1,2,3,4],budget,signature,
    next:(state,d)=>step(m,state,law,d),
    experiment:(_,to)=>{
      const pairs=adjacentPairs(m,to.bad);
      if(pairs.length!==1)return;
      const pair=pairs[0];
      const alt={...to,bad:to.bad.filter(p=>!pair.includes(p))};
      return {pair,alt,expected:to,relevance:2};
    },
    estimate:(state,test)=>{
      const id=signature(test.alt);
      if(!results.has(id))results.set(id,plan(m,test.alt,law,budget,10000)?.length??Infinity);
      return results.get(id);
    },
  });
}

// Lift a witnessed geometric transformation from its current bearer to a
// movable occupant. A closed passage on either leg is a blocking hypothesis.
export function projectOccupants(m,s,legal,open,trigger) {
  const occupants=[s.p,...s.b,...s.bad], links=[];
  const span=Math.abs(m.delta[3]);
  for(const [mirror,kind] of m.mirrors) {
    const [x,y]=m.xy(mirror);
    for(const [index,from] of occupants.entries()){
      const [u,v]=m.xy(from), a=u-x, b=v-y;
      if((a&&b)||(!a&&!b))continue;
      const arm=a?Math.sign(a)*span:Math.sign(b)*span*m.w;
      if(m.faces?.has(mirror)&&!m.faces.get(mirror).includes(arm))continue;
      const to=mirror-kind*(m.w*a+b);
      const [vx,vy]=m.xy(to);
      if(vx!==x-kind*b || vy!==y-kind*a)continue;
      if(!legal(m,to,s)||occupants.includes(to))continue;
      const clear=target=>{
        const d=Math.sign(target-mirror)*span*(m.xy(target)[1]===y?1:m.w);
        const n=manhattan(m,mirror,target);
        if(!Number.isInteger(n) || n>Math.max(m.w,m.h??m.w))return false;
        for(let t=mirror+d,i=1;i<n;t+=d,i++)
          if(!open(m,t,s))return false;
        return true;
      };
      if(clear(from)&&clear(to))links.push({index,to,mirror,distance:Math.abs(a+b)});
    }
  }
  if(!links.length)return s;
  // A visible site has unit capacity. Use the closest possible reflection
  // first and abstain when different bearers compete for the same image.
  const seen=new Set(), destinations=new Set();
  const final=occupants.slice();
  for(const {index,to} of links.sort((x,y)=>x.distance-y.distance)){
    if(seen.has(index)||destinations.has(to)||links.some(z=>z.to===to&&z.index!==index))continue;
    seen.add(index);
    destinations.add(to);
    final[index]=to;
  }
  const p=final[0],b=final.slice(1,s.b.length+1).sort(bySize),bad=final.slice(1+s.b.length).sort(bySize);
  if(bad.some(t=>manhattan(m,t,p)<=1))return s;
  return trigger(m,s,{p,b,bad,bridges:s.bridges});
}


// A support can be a precondition if even removing every shutter would
// leave the destination unreachable. Use an over-approximation which also
// includes potential reflected landings in both directions.
export function needsCrossing(m,s) {
  if(!m.fluid.size)return false;
  const territory=new Set([s.p]);
  for(const pos of territory) {
    if(pos===m.goal)return false;
    for(const d of m.delta)if(manhattan(m,pos,pos+d)===1 &&
      (m.walk.has(pos+d)||s.bridges.includes(pos+d)))territory.add(pos+d);
    const [u,v]=m.xy(pos);
    for(const [q,k] of m.mirrors){
      const [x,y]=m.xy(q);
      if(x!==u&&y!==v)continue;
      const landing=q-k*(m.w*(u-x)+v-y);
      const [i,j]=m.xy(landing);
      if(i===x-k*(v-y) && j===y-k*(u-x) &&
        (m.walk.has(landing)||s.bridges.includes(landing)))territory.add(landing);
    }
  }
  return true;
}

// Some marks display the same accent as a channel whose own state is
// affected. Keep the passive and the dual-role interpretations separate.
// Seek a real joint placement with that channel still traversable.
export function coincidence(m,s,law,budget,step,signature) {
  const seals=m.circuits.filter(c=>c.seal && !c.checked);
  if(!seals.length)return;
  const relaxed={...m,circuits:m.circuits.filter(c=>!seals.includes(c))};
  return firstContrast({
    start:s,actions:m.mirrors.size?[1,2,3,4,5]:[1,2,3,4],budget,signature,
    next:(state,d)=>step(relaxed,state,law,d),
    experiment:(_,to)=>{
      const seal=seals.find(c=>c.marks.every(t=>[to.p,...to.b,...to.bad].includes(t)));
      return seal && {seal,expected:to};
    },
    estimate:()=>0,
  });
}

export function consistentLoss(predicted,observed,pair){
  return observed && observed.p===predicted.p && same(observed.b,predicted.b) &&
    same(observed.bridges,predicted.bridges) && same(observed.bad,predicted.bad.filter(t=>!pair.includes(t)));
}
