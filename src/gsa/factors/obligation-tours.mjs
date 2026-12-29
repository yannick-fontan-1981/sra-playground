// A destination, a class of prerequisites and the order of acquisition
// are independent hypotheses. The search below never needs a goal label
// from the environment. Each edge is a public candidate intervention.
const point=p=>p.join(',');
export function distances(graph,start,limit=Infinity,avoid){
  const q=[start],paths=new Map([[start,[]]]);
  for(const x of q){
    const path=paths.get(x);
    if(path.length>=limit)continue;
    for(const {to,action} of graph.get(x)??[]){
      if(paths.has(to)||!path.length&&avoid?.has(action))continue;
      q.push(to);paths.set(to,[...path,{action,to}]);
    }
  }
  return paths;
}

// Exact shortest walk over a modest set of obligations. Intermediate
// contacts count even if they were not the point originally sought.
// Two identical locations with different obligations are distinct nodes.
export function itinerary(graph,start,required,end,remaining,limit=10000,avoid,guard=false){
  const list=[...new Set(required)].filter(t=>t!==start&&t!==end);
  if(list.length>14)return;
  const bits=new Map(list.map((v,i)=>[v,1<<i])),all=(1<<list.length)-1;
  const queue=[{at:start,done:0,length:0}];
  const visited=new Map([[start,new Set([0])]]);
  let expanded=0;
  for(const q of queue){
    if(q.done===all&&(end==null||q.at===end)){
      const path=[];
      for(let p=q;p.parent;p=p.parent)path.push({action:p.action,to:p.at});
      return {path:path.reverse(),expanded};
    }
    if(q.length>=remaining)continue;
    if(++expanded>limit)return {cut:true,expanded:expanded-1};
    for(const {action,to}of graph.get(q.at)??[]){
      if(!q.parent&&avoid?.has(action))continue;
      if(guard&&to===end&&q.done!==all)continue;
      const done=q.done|(bits.get(to)??0);
      if(!visited.has(to))visited.set(to,new Set());
      if(visited.get(to).has(done))continue;
      visited.get(to).add(done);
      queue.push({at:to,done,length:q.length+1,parent:q,action});
    }
  }
  return {expanded};
}

// Plan in the actor's metric. Only observed refusals and the edge of
// the image are unconditional exclusions. Other stops depend on a
// proposed reading of matter and are tested by the next public step.
export function movementChart(s,body,actions,material,refused,allow,cap=1100){
  const origin=point(body.p),graph=new Map(),coords=new Map([[origin,body.p]]);
  const {x,y,r,s:b,p}=body;
  let attempted=0;
  for(const [at,[u,v]] of coords){
    if(graph.size>=cap)break;
    const edges=[];
    for(const [action,[dx,dy]]of actions){
      const target=[u+dx,v+dy],k=point(target);
      if(x+target[0]-p[0]<0||y+target[1]-p[1]<0||
        r+target[0]-p[0]>=s.w||b+target[1]-p[1]>=s.h||
        refused.has(at+'>'+action))continue;
      attempted++;
      if(!coords.has(k)){
        if(!allow(target,k,material))continue;
        coords.set(k,target);
      }
      edges.push({action,to:k});
    }
    graph.set(at,edges);
  }
  return {origin,graph,coords,attempted,truncated:graph.size!==coords.size};
}
export function goalsForVisits(groups,ends,score){
  const set=new Map();
  function retain(required,exit,kind,evidence,role){
    if(required.length>14||!required.length&&!exit)return;
    const key=[...required].sort().join(';')+'>'+exit;
    const prev=set.get(key);
    if(!prev||prev.evidence<evidence)set.set(key,{required,exit,kind,evidence,role});
  }
  for(const {sites,role}of groups){
    const required=sites.map(t=>t.at);
    if(!required.length)continue;
    const affinity=score(role);
    retain(required,undefined,'cover',affinity,role);
    for(const u of ends){
      if(required.includes(u.at))continue;
      const shared=sites.some(t=>t.color===u.color||t.shape===u.shape);
      retain(required,u.at,'prerequisite',affinity+.2+(shared ? .3 : 0),role);
    }
  }
  return [...set.values()].sort((a,b)=>b.evidence-a.evidence||a.required.length-b.required.length);
}
