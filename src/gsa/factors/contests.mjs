// Play out contests for learned arrangements. Shapes, simultaneous
// responses and the number of roles come from the examples. Empty
// sites may become accessible only after another site is occupied.
import {orbit} from './constellations.mjs';

function extend(form){
  const [p,q]=form,dx=q[0]-p[0],dy=q[1]-p[1];
  if(form.some(([x,y],i)=>x!==p[0]+dx*i||y!==p[1]+dy*i))return;
  return form.concat([[p[0]+dx*form.length,p[1]+dy*form.length]]);
}
export function ground(grid,forms,stretch=0){
  let paths=[];
  for(let q of forms){
    for(let i=0;i<stretch&&q;i++)q=extend(q);
    if(!q)continue;
    for(const profile of orbit(q)){
      for(let y=0;y<grid.m;y++)for(let x=0;x<grid.n;x++){
        const path=profile.map(([u,v])=>grid.index([x+u,y+v]));
        if(path.every(j=>j!=null))paths.push(path);
      }
    }
  }
  return paths;
}
export function opportunities(grid,gravity){
  // A bit can support another bit only on one of the nominated axes.
  if(!gravity)return grid.items.map(t=>[t.i]);
  const start=grid.items.filter(t=>{
    const [x,y]=grid.p(t.i);
    return grid.index([x+gravity[0],y+gravity[1]])==null;
  });
  return start.map(({i})=>{
    const path=[];
    while(i!=null){
      path.push(i);
      const [x,y]=grid.p(i);
      i=grid.index([x-gravity[0],y-gravity[1]]);
    }
    return path;
  });
}
export function contest(board,paths,stacks,reply=1,{depth=7,budget=125000}={}){
  const at=board.map(()=>[]),us=new Int16Array(paths.length),them=us.slice();
  const rank=paths.map(t=>t.length);
  const powers=Array.from({length:Math.max(...rank)+1},(_,i)=>i?5**i:0);
  let value=0,expanded=0,cutoff=false;
  const result=(a,b)=>b?0:powers[a];
  for(let j=0;j<paths.length;j++){
    for(let i of paths[j]){
      at[i].push(j);
      if(board[i]===1)us[j]++;
      if(board[i]===-1)them[j]++;
    }
    value+=result(us[j],them[j])-result(them[j],us[j]);
  }
  const leads=stacks.map(stack=>stack.findIndex(i=>!board[i]));
  const reach=i=>at[i].length;
  const options=stacks.map((stack,j)=>({stack,j,order:stack.reduce((s,i)=>s+reach(i),0)}));
  options.sort((a,b)=>b.order-a.order);
  const end=1e8;
  function search(d,player,alpha,beta){
    expanded++;
    const mine=player===1?us:them,rival=player===1?them:us;
    let best=-Infinity,chosen,block,risks=0;
    for(const {stack,j} of options){
      const i=stack[leads[j]];
      if(i==null)continue;
      let bad=false;
      for(const v of at[i]){
        if(mine[v]===rank[v]-1)return {j,score:end+d};
        if(reply&&rival[v]===rank[v]-1)bad=true;
      }
      if(bad){block=j;risks++}
    }
    if(risks>=2)return {j:block,score:-end-d+1};
    if(d<=0)return {score:player*value};
    for(const {stack,j} of options){
      if(block!=null&&block!==j)continue;
      const i=stack[leads[j]];
      if(i==null)continue;
      leads[j]++;
      const original=value;
      for(const v of at[i]){
        value-=result(us[v],them[v])-result(them[v],us[v]);
        mine[v]++;
        value+=result(us[v],them[v])-result(them[v],us[v]);
      }
      const q=reply?-search(d-1,-player,-beta,-alpha).score:search(d-1,player,alpha,beta).score;
      for(const v of at[i])mine[v]--;
      value=original;
      leads[j]--;
      if(q>best){best=q;chosen=j}
      if(q>=beta)break;
      alpha=Math.max(alpha,q);
      if(expanded>=budget){cutoff=true;break}
    }
    return {score:chosen==null?0:best,j:chosen};
  }
  let final;
  for(let d=1;d<=depth;d++){
    const q=search(d,1,-Infinity,Infinity);
    if(!final||!cutoff)final={...q,depth:d};
    if(Math.abs(q.score)>=end||cutoff||q.j==null)break;
  }
  if(final?.j==null)return;
  const site=stacks[final.j][leads[final.j]];
  return {site,score:final.score,depth:final.depth,expanded,
    ready:at[site].some(v=>us[v]===rank[v]-1),prevents:at[site].some(v=>them[v]===rank[v]-1)};
}
