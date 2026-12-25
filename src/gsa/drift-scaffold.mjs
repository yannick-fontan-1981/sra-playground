import {row,column} from './drift-panel.mjs';
import {drift,neighbors,tile,visible,key} from './drift-mechanics.mjs';
import {ordinary,exposure,envelope,landmarks} from './drift-search.mjs';

const distance=(m,p,q)=>Math.abs(column(m,p)-column(m,q))+Math.abs(row(m,p)-row(m,q));
const passable=c=>c!=null&&c!=='#'&&c!=='!';
function flood(m,s,sources,direction){
  const map=new Map(sources.map(p=>[p,0])),queue=sources.slice();
  for(const p of queue){
    for(const q of neighbors(m,p)){
      if(direction&&(q-p)*direction===-m.w||map.has(q)||!passable(tile(m,s,q)))continue;
      map.set(q,map.get(p)+1);queue.push(q);
    }
  }
  return map;
}
// A relaxed path gives a direction only. In particular a goal behind a
// one-way approach creates an obligation to find a reversal, even if it
// is already in the window. Beyond mapped space prefer a controlled stop.
export function waypoint(m,s,reds,targets){
  const reversible=reds.some(p=>tile(m,s,p)==='R');
  const dir=reversible?0:s.g;
  const reachable=flood(m,s,[s.p],dir);
  let ends=targets.filter(p=>reachable.has(p)),kind='contact';
  if(!ends.length){
    kind='exit';
    ends=[...reachable.keys()].filter(p=>row(m,p)===m.top||row(m,p)===m.bottom);
    if(!ends.length){
      kind='reveal';
      const edge=Math.max(...reachable.keys().map(p=>row(m,p)*s.g));
      ends=[...reachable.keys()].filter(p=>row(m,p)*s.g===edge);
    }
  }
  return {kind,ends,cost:flood(m,s,ends,-dir)};
}
function* useful(m,s,route,reds){
  yield* ordinary(m,s,reds);
  // A step may consume the very brake that protects it. A remote
  // activation can produce a replacement before the launch.
  const y=row(m,s.p),edge=s.p+s.g*m.w;
  for(let r=y-6;r<=y+5;r++){
    for(let p=r*m.w;p<(r+1)*m.w;p++){
      if(!visible(m,s,p)||p===s.p||p===edge||distance(m,p,s.p)===1)continue;
      const ink=tile(m,s,p);
      if(ink==='P'){
        if(!neighbors(m,p).some(q=>tile(m,s,q)==='.'&&q!==s.p))continue;
      }else if(ink==='O'||ink==='G'){
        if(!route.cost.has(p)||!neighbors(m,p).some(q=>tile(m,s,q)==='P'))continue;
      }else continue;
      const op={q:p},z=drift(m,s,op);
      if(z&&!z.lost)yield {z,ops:[op]};
    }
  }
}
export function scaffold(m,limit,width=64){
  envelope(m);
  const {reds,targets}=landmarks(m);
  const route=waypoint(m,m.s,reds,targets),start=route.cost.get(m.s.p);
  const prior=key(m.s),seen=new Set([prior]);
  let wave=[{s:m.s,ops:[],score:start}],best,work=0;
  for(let i=0;i<Math.min(limit,35)&&wave.length;i++){
    const next=[],poses=new Map();
    for(const a of wave){
      work++;
      for(const {z,ops} of useful(m,a.s,route,reds)){
        const plan=a.ops.concat(ops),price=plan.length;
        if(price>limit||m.rejected.size&&m.rejected.has(prior+'/'+JSON.stringify(plan[0])))continue;
        const s=z.s;
        if(z.credit)return {ops:plan,target:s.p,why:'contact',work};
        const id=key(s);
        if(seen.has(id))continue;
        seen.add(id);
        const gap=z.frontier?route.cost.get(z.path.at(-2)??a.s.p)??start:route.cost.get(s.p);
        if(gap==null)continue;
        const gain=exposure(m,s);
        const release=tile(m,s,z.support)==='G'?drift(m,s,{q:z.support}):undefined;
        const unstable=release&&(release.frontier||release.lost);
        const weight=gap+.24*price+(z.frontier?14:unstable?4:0);
        if(gain||z.frontier){
          const score=weight-Math.min(2,gain)*.45;
          if(!best||score<best.score)best={ops:plan,score,why:'survey',gain,work,frontier:z.frontier};
        }
        if(z.frontier)continue;
        next.push({s,ops:plan,score:weight});
      }
    }
    if(best&&(route.kind!=='contact'||start>15)&&i>=best.ops.length+(best.frontier?9:3))break;
    next.sort((a,b)=>a.score-b.score);
    wave=[];
    for(const a of next){
      const id=a.s.p+'|'+a.s.g;
      const count=poses.get(id)??0;
      if(count>=9)continue;
      poses.set(id,count+1);
      wave.push(a);
      if(wave.length>=width)break;
    }
  }
  return best;
}
