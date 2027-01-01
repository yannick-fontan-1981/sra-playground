// Local affordances in one public geometry. All communicate changes of
// occupancy. None knows another operator, looks up a plan or calls a
// route producer. Bind the *same* site on the two sides of a request.
import {wet,advance} from './surface-facts.mjs';
import {range} from './material-roles.mjs';

export const at=(role,sites,id)=>({type:'occupancy',role,sites,...id!=null&&{id}});
export function supports(f,s){
  const points=f.role==='participant'?s.agents:f.role==='carrier'?[s.mirrors[f.id]]:s.bridges;
  return f.sites.every(i=>points.includes(i));
}

function regions(g,s,m){
  if(!m.spend('inspected',g.count*6))return;
  const groups=new Int32Array(g.count).fill(-1),queue=new Int32Array(g.count);
  let n=0;
  for(let i=0;i<g.count;i++){
    if(groups[i]>=0||g.wall[i]||wet(g,s,i))continue;
    let count=1;
    queue[0]=i;groups[i]=n;
    for(let j=0;j<count;j++)for(let d=1;d<=4;d++){
      const p=g.step[d][queue[j]];
      if(p<0||groups[p]>=0||g.wall[p]||wet(g,s,p))continue;
      groups[p]=n;
      queue[count++]=p;
    }
    n++;
  }
  m.held(g.count*2);
  return groups;
}

export function affordances(g,x,need,menu,settings){
  const s=x.state;
  const haveSteps=menu.some(t=>t>=1&&t<=4);
  let groups;
  const components=m=>{
    if(groups){m.stats.hits++;return groups}
    return groups=regions(g,s,m);
  };
  const output='occupancy';
  const walk={output,roles:['participant'],*offer(f,m,reject){
    if(f.role!=='participant'||!haveSteps)return;
    // The relaxed path returns raw unsupported positions. Which
    // operation (if any) can supply these remains an open question.
    const missing=new Set();
    let steps=0;
    for(const end of f.sites){
      if(!m.spend('inspected',g.count))return;
      const path=need.walk.to(end);
      if(!path){reject('no-relaxed-walk');return}
      if(path.count>32){m.cut('long-support-chain');return}
      steps=Math.max(steps,path.steps);
      for(const i of path.charges)missing.add(i);
      m.held(path.walk.length+path.count+missing.size);
    }
    yield {requires:missing.size?[at('surface',[...missing])]:[],estimate:steps};
  }};
  const deposit={output,roles:['surface'],*offer(f,m,reject){
    if(f.role!=='surface'||!haveSteps)return;
    if(!m.spend('inspected',s.crates.length+f.sites.length))return;
    if(!s.crates.length||!f.sites.every(i=>wet(g,s,i))){reject('no-material');return}
    yield {resources:f.sites,estimate:f.sites.length};
  }};
  const hold={output,roles:['surface'],*offer(f,m,reject){
    if(f.role!=='surface')return;
    for(const condition of g.conditions){
      const {linked,plates}=condition;
      if(!m.spend('comparisons',f.sites.length*linked.length+plates.length))return;
      if(!plates.length||!f.sites.every(i=>linked.some(t=>t.i===i&&t.submerged&&!t.reversed)))continue;
      if(condition.op==='all'){
        if(plates.length>s.agents.length){reject('not-enough-holders');continue}
        yield {requires:[at('participant',plates)],estimate:plates.length,
          observation:{maintain:true}};
      }else if(condition.op==='any')for(const p of plates)
        yield {requires:[at('participant',[p])],observation:{maintain:true}};
    }
  }};
  const displacement={output,roles:['carrier'],*offer(f,m,reject){
    if(f.role!=='carrier'||!haveSteps)return;
    const a=s.mirrors[f.id],b=f.sites[0],zone=components(m);
    if(!zone||!m.spend('inspected',1))return;
    if(zone[a]<0||zone[a]!==zone[b]){reject('disconnected-object');return}
    if(!m.spend('inspected',x.laws.reduce((n,t)=>n+t.length,0)))return;
    if(!x.laws.some(l=>l.some(v=>v.translation))){reject('unknown-control');return}
    if(settings.fixedOptics&&a!==b){reject('fixed-object-control');return}
    yield {estimate:range(g,a,b)};
  }};
  const incidence={output,roles:['participant'],*offer(f,m,reject){
    if(f.role!=='participant'||!menu.includes(5)||settings.noExchange||!s.mirrors.length)return;
    const zone=components(m);
    if(!zone||!m.spend('links',s.agents.length+f.sites.length))return;
    const interest=new Set(f.sites.map(i=>zone[i]).filter(i=>i>=0));
    if(!interest.size){reject('no-landing-surface');return}
    const reach=new Set(s.agents.map(i=>zone[i]));
    for(const [id,start]of s.mirrors.entries()){
      const dirs=g.reflectors[id]?.directions;
      if(!dirs||dirs.length!==2||zone[start]<0||!reach.has(zone[start]))continue;
      if(!m.spend('inspected',g.count))return;
      for(let p=0;p<g.count;p++){
        if(zone[p]!==zone[start])continue;
        if(settings.fixedOptics&&p!==start)continue;
        let a=p,b=p;
        for(let n=1;n<=g.count;n++){
          if(!m.spend('comparisons',2))return;
          a=g.step[dirs[0]][a];b=g.step[dirs[1]][b];
          if(a<0||b<0||g.wall[a]||g.wall[b])break;
          if(zone[a]<0||zone[b]<0||interest.has(zone[a])===interest.has(zone[b]))continue;
          const [from,to]=interest.has(zone[a])?[b,a]:[a,b];
          if(reach.has(zone[to]))continue;
          // Physical interaction: simultaneous positions, arrival
          // component and prospective departures. No feasibility test
          // of the requested positions is made by this primitive.
          const subject=at('participant',[from]),object=at('carrier',[p],id);
          yield {requires:[subject,object],loss:[subject],estimate:1,
            observation:{from,to,via:p,index:id}};
        }
      }
    }
  }};
  return [walk,deposit,displacement,incidence,hold];
}

// Probe the physical effect of an operation with all of its local
// prerequisites established. Never a proof of global reachability.
export function checkEffect(g,s,observation,ledger){
  if(!observation||observation.maintain)return true;
  const {from,to,via,index}=observation;
  if(!ledger.pay(s.mirrors.length+s.bridges.length+1))return false;
  const mirrors=s.mirrors.slice();
  mirrors[index]=via;
  ledger.stats.transitions++;
  const subject={turn:0,agents:[from],mirrors,bridges:s.bridges.slice(),crates:[],threats:[]};
  const next=advance(g,subject,5,[{}]);
  return next?.agents.includes(to)&&!next.agents.includes(from)&&next.mirrors[index]===via;
}
