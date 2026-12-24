// A cyclic observable can denote a bearing. Infer its zero and sense from
// outcomes. The geometry below knows no palette, glyphs or action numbers.
const turn=2*Math.PI;
export const wrap=(n,d)=>((n%d)+d)%d;
export const bearing=(u,v)=>wrap(Math.atan2(v.x-u.x,u.y-v.y)/turn,1);
export function steps(from,to,size){
  const d=wrap(to-from,size);
  return d*2>size?d-size:d;
}

// A nearer object intercepts a ray even if the intended target is better
// aligned. The half-cell allowance represents raster quantisation.
export function firstHit(sites,k,origin,dx,dy){
  let best;
  const scale=Math.hypot(dx,dy);
  if(!scale)return;
  for(const [i,p]of sites.entries()){
    if(i===k)continue;
    const x=p.x-origin.x,y=p.y-origin.y;
    const projection=(dx*x+dy*y)/scale;
    const gap=Math.abs(dx*y-dy*x)/scale;
    const radius=p.r+.5;
    if(projection<=0||gap>radius)continue;
    const distance=projection-Math.sqrt(Math.max(0,radius*radius-gap*gap));
    if(!best||distance<best.distance)
      best={i,distance,gap,error:gap/radius};
  }
  return best;
}

const byLoss=(a,b)=>a.loss-b.loss||b.path.length-a.path.length||a.cost-b.cost;
function transport(field,cycle,offset,sense) {
  const sites=field.nodes.concat(field.target);
  return field.nodes.map((p,k)=>cycle.flatMap((_,phase)=>{
    const angle=turn*(offset+sense*phase/cycle.length);
    const hit=firstHit(sites,k,p,Math.sin(angle),-Math.cos(angle));
    if(!hit)return [];
    const {i,error}=hit;
    return [{from:k,to:i,phase,error:Math.round(error*1e5)/1e5}];
  }));
}

const signature=p=>p.path.map(e=>[e.from,e.phase].join('/')).join(',');
export function orientedRoutes(field,cycle,current,active,models,limit=5000) {
  const {source,nodes,target}=field;
  const index=current.map(token=>cycle.indexOf(token));
  if(index.length!==nodes.length||index.includes(-1))return;
  const start=firstHit(nodes.concat(target),-1,source,source.dx,source.dy);
  if(!start||start.i===nodes.length)return;
  const routes=[];
  let examined=0;
  const hypotheses=[];
  for(const model of models){
    if(examined>=limit)break;
    const links=transport(field,cycle,model.offset,model.sense);
    hypotheses.push({sense:model.sense,offset:model.offset,arcs:links.reduce((n,b)=>n+b.length,0)});
    function expand(at,path,loss,cost){
      if(++examined>limit)return;
      if(at===nodes.length){
        // Full coverage is a defeasible preference. Penalise a partial
        // description but retain shortcuts as rival predictions.
        const uncovered=nodes.length-path.length;
        routes.push({model,path,cost:cost+1,loss:loss+uncovered});
        return;
      }
      if(path.some(e=>e.from===at))return;
      for(const edge of links[at]){
        const shifts=steps(index[at],edge.phase,cycle.length);
        const extra=Math.abs(shifts)+Number(!!shifts&&edge.from!==active);
        expand(edge.to,path.concat({...edge,shifts}),loss+edge.error**2,cost+extra);
        if(examined>=limit)return;
      }
    }
    expand(start.i,[],0,0);
  }
  const byCommands=new Map();
  for(const choice of routes.sort(byLoss)){
    const key=signature(choice);
    if(!byCommands.has(key))byCommands.set(key,choice);
  }
  return {routes:[...byCommands.values()],hypotheses,examined,exhausted:examined>=limit};
}

// Lowest description length first, including the expense of setting it.
// A visual extremum proposes a test. It has no directional meaning yet.
export function anchors(cycle,current){
  return cycle.map((token,phase)=>{
    const pixels=token.split(',');
    const colors=new Map();
    for(const c of pixels)colors.set(c,(colors.get(c)??0)+1);
    const loss=[...colors.values()].reduce((s,n)=>s-n/pixels.length*Math.log2(n/pixels.length),0);
    const shifts=steps(cycle.indexOf(current),phase,cycle.length);
    return {token,phase,loss,shifts,cost:Math.abs(shifts)+1};
  }).sort((a,b)=>a.loss-b.loss||a.cost-b.cost);
}
