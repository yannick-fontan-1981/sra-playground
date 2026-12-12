// Hypothetical states only. No command, trajectory from an archive or backend.
// The output is a sequence of predicted occupancies, never dispatched.
const point=c=>c.split(',').map(Number);
export const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const cell=p=>p?.join(',');
const step=(c,[dx,dy])=>{const [x,y]=point(c);return cell([x+dx,y+dy]);};
export function landscape(scene,link,motif){
  const {control,gate,owner,agent,goals}=link;
  const cells=[...scene.tiles].filter(([c,t])=>t.passable||c===motif||goals.includes(c)||c===gate||
    c===control||scene.actors.some(a=>a.cell===c)).map(([c])=>c);
  const ix=new Map(cells.map((c,i)=>[c,i])), n=cells.length;
  const axes=link.axes, actors=[agent,owner];
  const rays=cells.map(c=>axes.map(axis=>{
    const r=[];
    for(let v=step(c,axis);ix.has(v);v=step(v,axis))r.push(ix.get(v));
    return r;
  }));
  const plate=ix.get(control), door=ix.get(gate), [g,k]=goals.map(c=>ix.get(c));
  const initial=[...actors.map(ink=>scene.actors.find(a=>a.ink===ink)?.cell),motif].map(c=>ix.get(c));
  if(![...initial,plate,door,g,k].every(Number.isInteger)||n>110||n<4||axes.length!==4)return;
  const id=(a,b,m,s)=>((a*n+b)*n+m)*2+s;
  const decode=i=>[Math.floor(i/(2*n*n)),Math.floor(i/(2*n))%n,(i>>1)%n,i%2];
  const display=i=>{const [a,b,m,s]=decode(i);return [cells[a],cells[b],cells[m],actors[s]]};
  const start=id(...initial,actors.indexOf(scene.active.ink));
  const openings=(a,b,m)=>a===plate||b===plate||m===plate;
  const mode=(a,b,m,s,j,hyp)=>{
    const open=openings(a,b,m), ray=rays[s?b:a][j];
    if(!s){
      for(const c of ray){
        if(c===door&&!open&&!hyp.through)break;
        if(c===m)return id(m,b,a,s);
        if(c===b){if(hyp.peer)return id(b,a,m,s);break;}
      }
    }
    const to=ray[0];
    if(to===undefined||to===a||to===b||to===m||to===door&&!open)return -1;
    return s?id(a,to,m,s):id(to,b,m,s);
  };
  function search(hyp,first,protect){
    const size=2*n*n*n;
    const frontier=new Int32Array(size), parent=new Int32Array(size);
    frontier[0]=start;parent[start]=-1;
    let tail=1,head=0;
    while(head<tail){
      const cur=frontier[head++], [a,b,m,s]=decode(cur);
      if(m===plate&&(a===g&&b===k||a===k&&b===g)){
        const path=[];
        for(let t=cur;t!==start;t=parent[t]-1)path.push(display(t));
        return {path:path.reverse(),visited:head};
      }
      for(let j=0;j<=axes.length;j++){
        const dest=j===axes.length?cur^1:mode(a,b,m,s,j,hyp);
        if(dest<0||parent[dest])continue;
        if(cur===start&&first&&!first.has(dest))continue;
        if(protect&&m===plate&&(dest>>1)%n!==m)continue;
        parent[dest]=cur+1;frontier[tail++]=dest;
      }
    }
    return {path:null,visited:head};
  }
  // Score a real native prefix. End the comparison at the first unresolved
  // effect. A selection issues a single ticket and is evaluated on its own.
  function project(offer,hyp,directions){
    let cur=start;
    const path=[];
    for(const s of offer.steps){
      const [a,b,m,t]=decode(cur);
      if(s.actor!==actors[t])break;
      if(s.select!==undefined){
        if(s.select!==actors[1-t])break;
        cur^=1;path.push(cur);break;
      }
      const axis=directions(s.actor).find(d=>d.action===s.action.action_ref)?.axis;
      const j=axes.findIndex(d=>same(d,axis));
      if(j<0)break;
      const to=mode(a,b,m,t,j,hyp);
      if(to<0)break;
      path.push(to);
      const pos=decode(to);
      if(cells[pos[t]]!==s.to||m!==pos[2]||pos[1-t]!==[a,b][1-t])break;
      cur=to;
    }
    return path;
  }
  return {start,display,search,project,cells};
}
