// The movement graph, the matching and the acquisition state are three
// different relations. In particular the reverse of a link may be impassable.
import {neighbor} from './inscribed-network.mjs';
export const compass=[1,2,3,4];
export const population=x=>x.toString(2).split('1').length-1;
export const open=(g,s)=>s.seen===(1<<g.ends.length)-1&&s.net.active;
export const signature=s=>[s.at,s.seen,s.net.name].join('/');
export const start=g=>({at:g.start,facing:g.facing,seen:0,net:g.initial});
export function cross(m,s,d){
  const {g,options={}}=m;
  const refuse=why=>({s,d,won:false,why,links:[],change:false,earned:0});
  const entry=neighbor(g,s.at,d);
  let facing=d,at=entry,seen=s.seen;
  const i=g.ends.indexOf(entry),links=[];
  if(i>=0){
    const j=s.net.peer[i];
    if(j<0)return refuse('unpaired');
    facing=options.side===false?d:s.net.sides[j];
    at=neighbor(g,g.ends[j],facing);
    if(!g.walk.has(at))return refuse('obstructed outlet');
    links.push(entry,g.ends[j]);
    seen|=(1<<i)|(1<<j);
    if(options.revisit===false&&seen===s.seen)return refuse('reuse excluded');
  }else if(!g.walk.has(at))return refuse('wall');
  if(at===g.goal&&!open(g,s))return refuse('closed receiver');
  const change=g.switches.includes(at)&&options.rewrite!==false;
  const net=change?m.rewrites.get(s.net.name):s.net;
  const next={at,facing,seen,net};
  return {s:next,entry,d,links,change,earned:population(seen)-population(s.seen),
    won:!!net&&at===g.goal&&open(g,next)};
}
export function pathToAccess(m,left){
  const {g,state:s}=m;
  const start={s,parent:null,length:0},queue=[start],seen=new Set([signature(s)]);
  // Resolve a tie on the first experiment in favour of a direction
  // simultaneously clear for the two initial controller hypotheses.
  const probes=compass.filter(d=>[g.start,g.goal].every(i=>g.walk.has(neighbor(g,i,d))));
  const order=m.confirmed?compass:[...probes,...compass.filter(d=>!probes.includes(d))];
  const certificate=(end,experiment)=>{const chain=[];
    for(let t=end;t.parent;t=t.parent)chain.push(t.edge);
    return {chain:chain.reverse(),experiment,explored:seen.size,probes}};
  let probe;
  for(let k=0;k<queue.length&&seen.size<=100000;k++){
    const v=queue[k],length=v.length+1;
    if(length>left)continue;
    for(const d of order){
      if(m.denied.has(signature(v.s)+'/'+d))continue;
      const edge=cross(m,v.s,d),u={parent:v,edge,s:edge.s,length};
      if(edge.why)continue;
      if(!u.s.net){
        // Never splice a speculative exit into the old topology.
        probe??=u;continue;
      }
      if(edge.won)return certificate(u,false);
      const id=signature(u.s);
      if(seen.has(id))continue;
      seen.add(id);queue.push(u);
    }
  }
  if(probe)return certificate(probe,true);
}
