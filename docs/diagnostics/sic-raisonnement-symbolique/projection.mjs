// Experimental symbolic projection. Inputs are observed cells, learned directions
// and the witnessed exchange role. No backend or game-specific map is consulted.
export function explore(scene,h,role,axes,width=360,depth=100) {
  const cells=[...scene.tiles.keys()], ix=new Map(cells.map((c,i)=>[c,i]));
  const n=cells.length, idx=c=>ix.get(c), tiles=cells.map(c=>scene.tiles.get(c));
  const actors=[scene.actors.find(a=>a.ink===role.agent),scene.actors.find(a=>a.ink!==role.agent)];
  if(!actors.every(Boolean)||scene.goals.length!==2||axes.length!==4)return;
  const near=cells.map(c=>axes.map(([dx,dy])=>{const [x,y]=c.split(',').map(Number);return idx([x+dx,y+dy].join(','))??-1}));
  const goals=scene.goals.map(idx), plates=scene.plates.map(idx);
  const gates=tiles.map((t,i)=>t.gate?i:-1).filter(i=>i>=0);
  const walls=tiles.map(t=>t.uniform&&t.pixels[0]===h.shape.backing);
  const medium=tiles.map((t,i)=>!walls[i]&&t.uniform&&!t.passable);
  const loads=tiles.flatMap((t,i)=>t.object&&role.mask.every(k=>t.pixels[k]===role.pattern[k])?[i]:[]);
  if(!loads.length||!gates.length||gates.length!==plates.length||!medium.some(Boolean))return;
  const links=gates.map(i=>plates.filter(p=>tiles[p].plateAccent===tiles[i].gate.accent));
  if(links.some(l=>l.length!==1))return;
  const extras=tiles.flatMap((t,i)=>!t.uniform&&!t.passable&&!t.gate&&!t.plate&&!t.mirror&&!goals.includes(i)&&
    !loads.includes(i)&&!actors.some(a=>a.cell===cells[i])?[i]:[]);
  if(extras.length>1||tiles.some(t=>t.mirror))return;
  const start={a:idx(actors[0].cell),b:idx(actors[1].cell),s:actors[0].ink===scene.active.ink?0:1,l:loads,u:[],v:extras[0]??-1};
  const open=x=>links.reduce((m,[p],i)=>m|((x.a===p||x.b===p||x.v===p||x.l.includes(p))?1<<i:0),0);
  const pass=(i,x)=>i>=0&&!walls[i]&&(!gates.includes(i)||(open(x)&(1<<gates.indexOf(i))));
  const water=(i,x)=>medium[i]&&!x.u.includes(i);
  const order=(a,b)=>a-b;
  function move(x,j){
    if(j===4)return {...x,s:1-x.s};
    const {a,b,s,l,u}=x;
    const t=near[s?b:a][j];
    if(!pass(t,x))return;
    if(!s){
      for(let i=t;pass(i,x);i=near[i][j]){
        if(i===x.v)return {...x,a:i,v:a};
        if(i===b)return {...x,a:b,b:a};
        if(l.includes(i))return {...x,a:i,l:l.map(q=>q===i?a:q).sort(order)};
      }
      if(!water(t,x))return {...x,a:t};
    } else {
      if(water(t,x)||t===a||t===x.v)return;
      if(!l.includes(t))return {...x,b:t};
      let i=t;
      while(l.includes(i))i=near[i][j];
      if(!pass(i,x)||i===a||i===x.v)return;
      if(water(i,x))return {...x,b:t,l:l.filter(q=>q!==t),u:[...u,i].sort(order)};
      return {...x,b:t,l:l.map(q=>q===t?i:q).sort(order)};
    }
  }
  const distanceCache=new Map();
  // Estimate remaining access cost independently of movable occupants.
  function distances(x) {
    const id=x.u.join(',')+'/'+open(x);
    if(distanceCache.has(id))return distanceCache.get(id);
    const d=new Int32Array(n).fill(1e5), queue=goals.slice();
    for(const g of goals)d[g]=0;
    for(let k=0;k<queue.length;k++){
      const i=queue[k], cost=d[i]+(water(i,x)?22:1)+(gates.includes(i)&&!pass(i,x)?12:0);
      for(const j of near[i])if(j>=0&&!walls[j]&&cost<d[j]){d[j]=cost;queue.push(j)}
    }
    if(distanceCache.size>1500)distanceCache.clear();
    distanceCache.set(id,d);
    return d;
  }
  const pos=cells.map(c=>c.split(',').map(Number));
  const delta=(a,b)=>Math.abs(pos[a][0]-pos[b][0])+Math.abs(pos[a][1]-pos[b][1]);
  const score=x=>{
    const d=distances(x);
    const [g,k]=goals;
    const end=Math.min(delta(x.a,g)+delta(x.b,k),delta(x.a,k)+delta(x.b,g));
    return d[x.b]+end*0.55+d[x.a]*.85+links.reduce((cost,[p])=>cost+(x.l.includes(p)||x.v===p?0:x.a===p||x.b===p?2:4),0)+(loads.length-x.l.length)*1.6;
  };
  const code=x=>[x.s,x.a,x.b,x.v,...x.l,-1,...x.u].join(',');
  const visited=new Set([code(start)]);
  let beam=[{x:start}],count=0;
  const display=x=>({actors:[cells[x.a],cells[x.b]],selected:actors[x.s].ink,loads:x.l.map(i=>cells[i]),supports:x.u.map(i=>cells[i]),extra:cells[x.v]??null,open:open(x)});
  for(let r=0;r<depth;r++){
    const next=[];
    for(const b of beam)for(let j=0;j<=4;j++){
      const x=move(b.x,j);
      if(!x||x.v>=0&&(delta(x.v,x.a)<=1||delta(x.v,x.b)<=1))continue;
      const key=code(x);
      if(visited.has(key))continue;
      visited.add(key);
      count++;
      const entry={x,j,prev:b,score:score(x)};
      if(goals.includes(x.a)&&goals.includes(x.b)){
        const path=[];
        for(let e=entry;e.prev;e=e.prev)path.push({axis:axes[e.j],before:display(e.prev.x),after:display(e.x)});
        return {path:path.reverse(),count};
      }
      next.push(entry);
    }
    next.sort((a,b)=>a.score-b.score);
    beam=next.slice(0,width);
    if(!beam.length)break;
  }
  return {count,last:beam.length?display(beam[0].x):null};
}
