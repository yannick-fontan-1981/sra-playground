// Independent C examiner. No imports from the controller, its geometry,
// mobility simulator, ranker, agenda or test fixtures. A solution test
// and any reachability bounds are withheld from the proposing process.
import assert from 'node:assert/strict';
export const horizon=48;
export function arena(world){
  const {w,h,wall,water,plate,gates,dirs,target}=world;
  const n=w*h,solid=new Set(wall),holes=new Set(water),paths=new Set(gates);
  const initial=[world.actor,world.mirror,world.crate??-1,-1];
  const occupied=(s,i)=>i>=0&&(s[0]===i||s[1]===i||s[2]===i);
  const linked=s=>plate!==null&&occupied(s,plate);
  const wet=(s,i)=>s[3]!==i&&(holes.has(i)||paths.has(i)&&!linked(s));
  const advance=Array.from({length:5},(_,d)=>Int16Array.from({length:n},(_,i)=>{
    const q=i+[0,-w,w,-1,1][d];
    return q<0||q>=n||solid.has(q)||d>=3&&Math.floor(q/w)!==Math.floor(i/w)?-1:q;
  }));
  function settle(s,t){
    if(linked(s)&&!linked(t)){
      if(wet(t,t[0])||wet(t,t[1]))return;
      if(t[2]>=0&&wet(t,t[2])){t[3]=t[2];t[2]=-1}
    }
    if(t[0]===s[0]&&t[1]===s[1]&&t[2]===s[2]&&t[3]===s[3])return;
    return t;
  }
  function move(s,d){
    if(d===5){
      const t=s.slice();
      // Reflect the first occupied square on each ray. Both rays must
      // be clear of a solid wall up to the corresponding radius.
      const [a,b]=dirs;
      let left=s[1],right=left,first=true,second=true;
      const reflect=(i,j)=>{
        const k=s[0]===i?0:s[2]===i?2:-1;
        if(k<0)return false;
        if(wet(s,j)){
          if(k===2){t[k]=-1;t[3]=j}
        }else t[k]=j;
        return true;
      };
      while(first||second){
        left=advance[a][left];right=advance[b][right];
        if(left<0||right<0)break;
        if(first&&reflect(left,right))first=false;
        if(second&&reflect(right,left))second=false;
      }
      return settle(s,t);
    }
    const p=advance[d][s[0]];
    if(p<0||wet(s,p))return;
    const t=s.slice();t[0]=p;
    let next=p;
    // A contiguous line translates one square. Only a payload can
    // permanently replace missing floor.
    while(s[1]===next||s[2]===next){
      const k=s[1]===next?1:2;
      next=advance[d][next];
      if(next<0||wet(s,next)&&k===1)return;
      if(k===2&&wet(s,next)){t[k]=-1;t[3]=next}
      else t[k]=next;
    }
    return settle(s,t);
  }
  const solved=s=>s[0]===target;
  const code=s=>((s[0]*n+s[1])*(n+1)+s[2]+1)*(n+1)+s[3]+1;
  return {initial,move,solved,code,linked};
}

export function review(world,commands){
  const {initial,move,solved,linked}=arena(world);
  let s=initial;
  const trace=[],contacts=[],crossings=[];
  const active=new Set(world.gates);
  assert(commands.length<=horizon);
  for(const d of commands){
    assert(Number.isSafeInteger(d)&&d>0&&d<6);
    const t=move(s,d);
    if(!t)return {valid:false,solved:false,trace,contacts,crossings};
    if(linked(s)!==linked(t))contacts.push({at:trace.length+1,held:linked(t)});
    if(active.has(t[0]))crossings.push({at:trace.length+1,support:linked(t),floor:t[0]===t[3]});
    s=t;trace.push(t);
    if(solved(t))break;
  }
  return {valid:trace.length===commands.length,solved:solved(s),trace,contacts,crossings};
}
// A ceiling is diagnostic. Reaching the cap leaves a case undecided.
export function breadth(world,{cap=110000,lock=false}={}){
  const {initial,move,solved,code}=arena(world);
  let frontier=[initial],expanded=0;
  const seen=new Set([code(initial)]);
  for(let depth=1;depth<=horizon;depth++){
    const more=[];
    for(const s of frontier){
      if(expanded>=cap)return {status:'unknown',expanded};
      expanded++;
      for(let d=1;d<=5;d++){
        const t=move(s,d);
        if(!t||lock&&t[1]!==initial[1])continue;
        const key=code(t);
        if(seen.has(key))continue;
        if(solved(t))return {status:'reachable',length:depth,expanded};
        seen.add(key);more.push(t);
      }
    }
    if(!more.length)break;
    frontier=more;
  }
  return {status:'unreachable-within-budget',expanded};
}
