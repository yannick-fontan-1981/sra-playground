// Experimental, one-step replanning. Only real returns enter the laboratory.
import { infer, investigate } from '../../../../src/sic/algebra/discovery.ts';
import { predict } from '../../../../src/sic/algebra/conditions.ts';
import { shortestContinuation } from '../../../../src/sic/shortest-continuation.ts';

const xy=c=>c.split(',').map(Number);
const shift=(c,[dx,dy])=>{const [x,y]=xy(c);return [x+dx,y+dy].join()};
export function laboratory(){
  return {samples:new Map(),trials:new Set(),rejected:new Set(),visits:new Map(),count:0};
}
function path(board,actor,moves,lab){
  const {goals,actors,boxes,walk,cargo}=board;
  const others=new Set(actors.filter(a=>a!==actor).map(a=>a.cell));
  const occupied=c=>!walk.has(c)||others.has(c);
  const key=s=>s.at+'|'+s.blocks.join('/');
  const start={at:actor.cell,blocks:boxes};
  return shortestContinuation(start,{
    key,choices:()=>moves,
    project:(s,m)=>{
      const at=shift(s.at,m.delta),i=s.blocks.indexOf(at);
      if(occupied(at)||lab.rejected.has([actor.ink,s.at,m.id].join('/')))return s;
      if(i<0)return {at,blocks:s.blocks};
      // A push is a hypothesis. Re-read the object before continuing.
      const next=shift(at,m.delta);
      if(occupied(next)||s.blocks.includes(next))return s;
      return {at,blocks:s.blocks.with(i,next)};
    },
    assess:(s,_,prior)=>{
      if(s===prior)return 'reject';
      if(!cargo)return goals.includes(s.at)?'goal':'continue';
      const gain=s.blocks.some((c,i)=>c!==boxes[i]&&goals.includes(c)&&!goals.includes(boxes[i]));
      return gain?'goal':'continue';
    },
  },{states:2500,depth:36}).path;
}
export function decide(board,ids,lab){
  const {active,actors,goals,cargo}=board;
  const controls=ids.map(id=>({id,features:{command:id}}));
  const observations=ids.flatMap(id=>lab.samples.get(id)??[]);
  const from=active.cell;
  const key=[active.ink,from,board.boxes.join('|'),...actors.map(a=>a.cell)].join('/');
  const missing=controls.filter(c=>!lab.samples.has(c.id)&&!lab.trials.has(key+'/'+c.id));
  const experiment=missing.length&&investigate({controls:[...missing,...controls.filter(c=>lab.samples.has(c.id))],observations});
  if(experiment?.id)return {key,id:experiment.id,kind:'test_gsa_displacement',evidence:[]};
  const models=infer({controls,observations});
  const moves=controls.flatMap(c=>{
    if(!lab.samples.has(c.id))return [];
    const vote=predict(models,c.features);
    if(vote.status!=='common')return [];
    return [{id:c.id,delta:JSON.parse(vote.outcome),sources:vote.answers.flatMap(a=>a.sources)}];
  });
  if(!moves.length)return;
  const candidates=actors.filter(a=>cargo||!goals.includes(a.cell));
  candidates.sort((a,b)=>Number(b===active)-Number(a===active));
  for(const actor of candidates){
    const plan=path(board,actor,moves,lab);
    if(!plan)continue;
    const evidence=[...new Set(plan.flatMap(m=>m.sources))];
    if(actor!==active){
      if(lab.trials.has(key+'/'+actor.cell))continue;
      return {key,id:'ACTION6',select:actor,kind:'test_gsa_selection',evidence};
    }
    const m=plan[0],to=shift(from,m.delta);
    const push=board.boxes.includes(to)?shift(to,m.delta):undefined;
    return {key,id:m.id,to,...(push?{push}:{}),kind:push?'test_gsa_contact':'bring_gsa_toward_mark',evidence};
  }
}
export function observe(lab,d,prior,after,source){
  lab.count++;
  lab.trials.add(d.key+'/'+(d.select?.cell??d.id));
  lab.visits.set(d.key,(lab.visits.get(d.key)??0)+1);
  if(!after)return null;
  if(d.select)return after.active.cell===d.select.cell&&after.active.ink===d.select.ink;
  if(prior.active.ink!==after.active.ink)return null;
  const from=xy(prior.active.cell),to=xy(after.active.cell);
  const distance=Math.abs(from[0]-to[0])+Math.abs(from[1]-to[1]);
  if(distance===1&&!prior.boxes.includes(after.active.cell)){
    lab.samples.set(d.id,{id:d.id,source,from,to});
  }
  if(!d.to)return null;
  const ok=d.to===after.active.cell&&(!d.push||after.boxes.includes(d.push)&&!after.boxes.includes(d.to));
  if(!ok)lab.rejected.add([prior.active.ink,prior.active.cell,d.id].join('/'));
  return ok;
}
