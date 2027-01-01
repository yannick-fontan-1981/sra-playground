// Direct temporal comparator. Work back from use or loss, with the same
// visual codes, candidate sets, credit boundary and observation rights.
import {extract} from '../../factors/tiling.mjs';

const sight=(g,scene,i)=>extract(scene,g.m.cells[i].x,g.m.cells[i].y,g.m.stride).code;
const at=(p,state)=>state.agents.includes(p)||state.crates.includes(p);

export function materialUse(g,rows){
  const candidates=[];
  for(const [j,t]of rows.entries()){
    const {a,b}=t;
    if(a.crates.length!==b.crates.length+1)continue;
    const appeared=b.bridges.filter(i=>!a.bridges.includes(i));
    if(appeared.length!==1)continue;
    const [i]=appeared;
    if(!t.supports.includes(i)||at(i,a)||at(i,b)||!g.water[i])continue;
    const before=sight(g,t.before,i),after=sight(g,t.after,i);
    if(after===before||before!==g.m.cells[i].code)continue;
    const c={site:i,before,after,changed:j+1};
    candidates.push(c);
    const rest=rows.slice(j+1);
    const enter=rest.findIndex(q=>q.b.agents[0]===i&&q.a.agents[0]!==i);
    const leave=rest.findIndex((q,k)=>k>enter&&q.a.agents[0]===i&&!at(i,q.b));
    if(enter>=0)c.enter=j+2+enter;
    if(enter>=0&&leave>=0)c.leave=j+2+leave;
    if(rest.some(q=>!at(i,q.b)&&(!q.b.bridges.includes(i)||sight(g,q.after,i)!==after)))c.rejected=true;
  }
  const valid=candidates.filter(t=>!t.rejected&&t.leave!=null);
  const first=valid[0];
  return {candidates,live:first&&!valid.some(t=>t.before!==first.before||t.after!==first.after)?first:null};
}

export function passageUse(g,rows,sites,i,actor=false){
  const meets=s=>sites.every(x=>s.crates.includes(x)||actor&&s.agents.includes(x));
  const filled=rows.map(t=>meets(t.b));
  const changes=[];
  const before=g.m.cells[i].code;
  for(const [k,t]of rows.entries()){
    if(!filled[k]||meets(t.a)||at(i,t.a)||at(i,t.b))continue;
    if(sight(g,t.before,i)!==before)return;
    changes.push({k,after:sight(g,t.after,i)});
  }
  const last=changes.at(-1);
  if(!last||changes.some(q=>q.after!==last.after)||last.after===before)return;
  if(rows.some((t,j)=>!at(i,t.b)&&sight(g,t.after,i)!==
    (j>=changes[0].k&&filled[j]?last.after:before)))return;
  const used=rows.findIndex(({a,b,before:frame},j)=>{
    if(j<=last.k||!meets(a)||!filled[j]||at(i,a)||b.agents[0]!==i)return false;
    const [x,y]=g.m.cells[a.agents[0]].p,[u,v]=g.m.cells[i].p;
    return Math.abs(x-u)+Math.abs(y-v)===1&&sight(g,frame,i)===last.after;
  });
  if(used>=0)return {before,after:last.after,changed:last.k+1,entered:used+1};
}