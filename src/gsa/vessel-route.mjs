// Flows and passages have different invariants. A vertex may be a
// supplier without ever being reachable by the traveller. The visual
// target on a partition initially admits either bank.
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
export function components(m){
  const sets=m.tanks.map(t=>t.id);
  for(const {a,b} of m.valves){
    const old=sets[b];
    for(let i=0;i<sets.length;i++)if(sets[i]===old)sets[i]=sets[a];
  }
  return [...new Set(sets)].map(x=>m.tanks.filter(t=>sets[t.id]===x).map(t=>t.id));
}
export const stock=(parts,h)=>parts.map(group=>sum(group,i=>h[i]));
export const ready=(g,h)=>h[g.a]===g.required[0]&&h[g.b]===g.required[1];
export const lights=(m,h)=>m.gates.map(g=>ready(g,h));
const exchange=(g,v)=>v.map(i=>i===g.a?g.b:i===g.b?g.a:i);
export const meets=(s,goal)=>goal.every(({id,height},i)=>s.owners[i]===id&&s.h[id]===height);
const capacity=(m,s,i)=>s.owners.includes(i)?m.tanks[i].loadedCap:m.tanks[i].cap;
export function advance(m,s,t){
  if(t.gate){
    if(!ready(t.gate,s.h))return;
    const next={h:s.h,owners:exchange(t.gate,s.owners)};
    if(next.owners.some(i=>s.h[i]>capacity(m,next,i)))return;
    return next;
  }
  if(!s.h[t.from]||s.h[t.to]>=capacity(m,s,t.to))return;
  const h=s.h.slice();
  h[t.to]++;h[t.from]--;
  return {h,owners:s.owners};
}

export function operators(m,invert=false){
  const controls=[];
  for(const {a,b,left,right} of m.valves){
    controls.push({from:a,to:b,point:invert?left:right},{from:b,to:a,point:invert?right:left});
  }
  for(const gate of m.gates)controls.push({gate,point:gate.point});
  return controls;
}
export const poseKey=s=>s.h.join()+'/'+s.owners.join();
export const forbid=(s,t)=>poseKey(s)+'/'+t.point.join();
export function* assignments(m){
  const totals=stock(m.parts,m.state.h),fixed=[];
  function* extend(i){
    if(i===m.labels.length){
      if(m.refused.has(fixed.map(t=>t.id).join()))return;
      for(const [k,group] of m.parts.entries()){
        const subset=fixed.filter(t=>group.includes(t.id));
        const used=sum(subset,t=>t.height);
        const spare=sum(group,j=>fixed.some(t=>t.id===j)?0:m.tanks[j].cap);
        if(used>totals[k]||used+spare<totals[k])return;
      }
      yield fixed.slice();return;
    }
    for(const side of m.labels[i].sides){
      if(fixed.some(t=>t.id===side.id))continue;
      fixed.push(side);yield* extend(i+1);fixed.pop();
    }
  }
  yield* extend(0);
}
// Exact shortest passage distances in assignment space. These permit
// reciprocal exchange. A meeting of two banks need not be a crossing.
function backward(m,goal){
  const target=goal.map(t=>t.id);
  const distances=new Map([[target.join(),0]]);
  const order=[target];
  for(const v of order){
    const d=distances.get(v.join());
    for(const g of m.gates){
      const q=exchange(g,v),key=q.join();
      if(!distances.has(key)){
        distances.set(key,d+1);
        order.push(q);
        if(order.length>10000)return;
      }
    }
  }
  return distances;
}

function search(m,goal,distances,budget,slack){
  const start=m.state,required=distances.get(start.owners.join());
  const open=[{s:start,cost:0,passages:0}],seen=new Set([poseKey(start)]);
  const moves=m.controls.filter(t=>!t.gate),doors=m.controls.filter(t=>t.gate);
  let expanded=0;
  const transitions=new Map();
  for(const node of open){
    const {s,cost,passages}=node;
    if(meets(s,goal)){
      const actions=[];
      for(let p=node;p.prev;p=p.prev)actions.push(p.op);
      return {actions:actions.reverse(),goal,expanded,required};
    }
    if(++expanded>260000||cost===budget)continue;
    const key=s.owners.join();
    let accessible=transitions.get(key);
    if(!accessible){
      accessible=doors.map(t=>({t,d:distances.get(exchange(t.gate,s.owners).join())}))
        .filter(({d})=>d!=null);
      transitions.set(key,accessible);
    }
    const push=t=>{
      const next=advance(m,s,t);
      if(!next||m.blocked.size&&m.blocked.has(forbid(s,t)))return;
      const k=poseKey(next);
      if(seen.has(k))return;
      seen.add(k);open.push({s:next,prev:node,op:t,cost:cost+1,passages:passages+Number(!!t.gate)});
    };
    for(const {t,d} of accessible)if(d+passages+1<=required+slack)push(t);
    for(const t of moves)push(t);
  }
}

export function itinerary(m,budget){
  let best;
  const goals=[];
  for(const goal of assignments(m)){
    const distances=backward(m,goal);
    if(!distances?.has(m.state.owners.join()))continue;
    goals.push({goal,distances});
  }
  // First look for a schedule without detours in identity space. A
  // second search allows a temporary exchange and restoration.
  for(const slack of [0,2]){
    for(const {goal,distances} of goals){
      const plan=search(m,goal,distances,best?best.actions.length-1:budget,slack);
      if(plan?.actions.length)best=plan;
    }
    if(best||!m.gates.length)break;
  }
  if(best)best.assignments=goals.length;
  return best;
}
