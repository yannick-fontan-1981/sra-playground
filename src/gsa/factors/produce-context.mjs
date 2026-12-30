// The condition on A is itself a goal. To try to realize it, check
// the conditions of B from prior examples and independent simulation.
import {opKey} from './effects.mjs';
import {sameCommand,move} from './scene.mjs';
import {recentlyMoved} from './credited-relations.mjs';
import {translatedScene} from './opportunity-memory.mjs';
import {facets} from './mask-inquiry.mjs';

const joint=(q,state)=>state.has(q.x)===q.u&&state.has(q.g)===q.mask;
export const achieves=(q,state)=>state.has(q.x)===q.u&&state.has(q.g)!==q.mask;
function resemblance(current,record,q){
  let together=0,total=0;
  for(const k of current)if(k!==q.x&&k!==q.g){total++;if(record.has(k))together++}
  for(const k of record)if(k!==q.x&&k!==q.g)total++;
  return total?2*together/total:1;
}
// Rank examples using every matching earlier observation, including a
// failure at a closer precedent than the successful one.
export function precedents(history,current,q,menu){
  const groups=new Map();
  for(const [i,t]of history.entries()){
    if(!menu.includes(t.c.d)||sameCommand(q.a,t.c)||!joint(q,t.before))continue;
    const key=opKey(t.c),similarity=resemblance(current,t.before,q);
    if(!groups.has(key))groups.set(key,{c:t.c,votes:[]});
    const success=achieves(q,t.after);
    groups.get(key).votes.push({i,similarity,success});
  }
  const offers=[];
  for(const t of groups.values()){
    if(!t.votes.some(v=>v.success))continue;
    const top=Math.max(...t.votes.map(v=>v.similarity));
    const closest=t.votes.filter(v=>v.similarity===top);
    const average=a=>a.filter(v=>v.success).length/a.length;
    const support=average(closest),rate=average(t.votes);
    offers.push({c:t.c,top,examples:t.votes.length,support,rate,score:top*support+(1-top)*rate});
  }
  return offers.sort((a,b)=>b.score-a.score||b.top-a.top||b.examples-a.examples||
    Number(sameCommand(b.c,q.b))-Number(sameCommand(a.c,q.b)));
}
export function simulateSetup(s,prior,q,menu,known=[],distance=2){
  if(!prior||!move(prior.command.d)||!joint(q,facets(s)))return [];
  const first=recentlyMoved(prior.s,prior.command,s);
  if(!first)return [];
  const options=menu.filter(d=>move(d)&&!sameCommand(q.a,{d})).map(d=>({d}));
  const code=t=>t.rows.map(r=>r.join(',')).join('/');
  const seen=new Set([code(s)]);
  const queue=[{s,prior,motion:first,path:[]}],possible=[];
  for(const t of queue){
    for(const c of options){
      const after=translatedScene(t,t.s,c);
      if(!after)continue;
      const values=facets(after),path=t.path.concat(c);
      if(achieves(q,values)){
        const precedent=known.find(v=>sameCommand(c,v.c));
        const acts=move(q.a.d)?recentlyMoved(t.s,c,after):undefined;
        const consumer=acts&&translatedScene({prior:{s:t.s,command:c},motion:acts},after,q.a);
        possible.push({path,precedent:!!precedent,score:precedent?.score??0,
          consumer:consumer?facets(consumer).has(q.x)===q.u:undefined});
        continue;
      }
      if(path.length>=distance||!joint(q,values))continue;
      const id=code(after);
      if(seen.has(id))continue;
      seen.add(id);
      const motion=recentlyMoved(t.s,c,after);
      if(motion)queue.push({s:after,prior:{s:t.s,command:c},motion,path});
    }
  }
  return possible.sort((a,b)=>a.path.length-b.path.length||Number(b.precedent)-Number(a.precedent)||
    Number(b.consumer!=null)-Number(a.consumer!=null)||b.score-a.score);
}
export function produce(s,prior,history,q,menu,distance){
  const facts=facets(s);
  if(!joint(q,facts))return;
  const choices=precedents(history,facts,q,menu);
  const projected=simulateSetup(s,prior,q,menu,choices,distance);
  const original=choices.find(t=>sameCommand(t.c,q.b));
  return {original,nearest:choices[0],choices:choices.length,
    projected:projected[0],routes:projected.length};
}
