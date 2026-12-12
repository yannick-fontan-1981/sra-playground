import {regulator} from '../iv06/obligations.mjs';
import {collect,induce,obligation,locate} from './effect.mjs';
import {same,landscape,cell} from './model.mjs';
import {createHash} from 'node:crypto';
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
export const stamp=o=>[o.kind,o.ink,o.target??null,o.steps.map(s=>[s.from,s.to??s.contact??null,s.action.action_ref,s.select??null])];
export function setup(mode){
  const obs=collect(),events=[],misses=[],signatures=new Set();
  if(['base','rollback'].includes(mode))return {obs,policy:null,events,misses};
  const policy=regulator({info:true,cost:true,memory:mode!=='IC',write:mode!=='observe'});
  const old=policy.consider;
  const enabled=!['observe','IC','ICM','shadow','prediction','memory'].includes(mode);
  const work=!['ICM','IC','observe'].includes(mode);
  const active=enabled;
  let link,previous,trialCount=0;
  const hypo={peer:mode!=='material',through:mode==='permeable'};
  const changes=[];
  policy.needAlternatives=()=>true;
  policy.consider=function(p,pool,scene,h,o,rows,remaining){
    const orig=old.call(this,p,pool,scene,h,o,rows,remaining);
    const {learned,log}=obs, last=log.at(-1),n=log.length+1;
    if(!work||orig||!learned||!last||last.end!==digest(rows)||o.observation_ref.split(':revision:')[0]!==learned.scope)return orig;
    const api=obs.offerSource();
    const facts=log.filter(r=>!(mode==='parent'&&!r.matched&&same(r.from,r.to))&&
      !(mode==='opening'&&r.remote?.length&&r.actor!==learned.agent&&scene.plates.includes(cell(r.to)))&&
      !(mode==='release'&&r.remote?.length&&r.actor!==learned.agent&&scene.plates.includes(cell(r.from))));
    link??=obligation(facts,scene,learned,api.directions(learned.agent).map(d=>d.axis));
    if(!link||link.goals.length!==2)return;
    const cargo=locate(scene,learned,link);
    if(!cargo){misses.push([n,'identity']);return;}
    const world=landscape(scene,link,cargo);
    if(!world)return;
    const current=world.display(world.start);
    if(previous&&previous.at< n){
      const expect=previous.path[n-previous.at-1];
      previous.returned={through:n-1,current,expect,match:same(expect,current)};
      if(!same(expect,current)){
        const exchanged=previous.path.some((s,i)=>s[1]!== (i?previous.path[i-1]:previous.current)[1]&&
          s[0]===(i?previous.path[i-1]:previous.current)[1]);
        if(exchanged&&hypo.peer){hypo.peer=false;changes.push([n,'peer']);}
        else if(!hypo.through){hypo.through=true;changes.push([n,'through']);}
        else {changes.push([n,'stop']);trialCount=32;}
      }
      previous=null;
    }
    const role=induce(learned.proof,mode);
    if(events.length>=32||trialCount>=32||!role||mode==='memory')return;
    const signature=JSON.stringify([current,hypo]);
    if(signatures.has(signature))return;
    const native=[p,...pool,...api.original];
    const all=mode==='narrow'?native:[...native,...api.paths()];
    const candidates=all.filter(q=>q.steps.length<=remaining).map((q,i)=>({q,i,path:world.project(q,hypo,api.directions)})).filter(x=>x.path.length);
    const first=new Set(candidates.map(c=>c.path[0]));
    const reverse=c=>{const s=world.display(c.path[0]);return s[0]===current[2]&&s[2]===current[0]&&
      same(last.from,s[0].split(',').map(Number))&&same(last.to,s[2].split(',').map(Number));};
    const reverting=candidates.filter(reverse),saving=candidates.filter(c=>world.display(c.path[0])[2]===current[2]);
    const desc=c=>({offer:stamp(c.q),first:world.display(c.path[0]),native:native.includes(c.q)});
    const forecast={at:n,view:last.end,remaining,current,link,model:{...hypo},ordinary:stamp(p),
      count:[native.length,all.length],inverse:reverting.length?desc(reverting[0]):null,
      keep:saving.length?desc(saving[0]):null,suspend:{commands:0,restoration:null}};
    events.push(forecast);
    if(!active&&events.length>1)return;
    const result=world.search(hypo,first,true);
    forecast.visited=result.visited;
    if(events.length===1){
      for(const [key,list] of [['keep',saving],['inverse',reverting]]){
        if(!list.length)continue;
        const a=world.search(hypo,new Set(list.map(c=>c.path[0])),true);
        if(a.path?.length)forecast[key]=desc(list.find(c=>same(world.display(c.path[0]),a.path[0])));
        forecast[key].cost=a.path?.length??null;
        forecast[key].future=a.path;
      }
    }
    if(!result.path?.length||result.path.length>remaining){forecast.stop='no-route';return;}
    const usable=candidates.filter(c=>c.path.every((id,i)=>same(world.display(id),result.path[i])));
    usable.sort((a,b)=>b.path.length-a.path.length||a.q.steps.length-b.q.steps.length||a.i-b.i);
    const best=usable[0];
    if(!best){forecast.stop='no-bound-prefix';return;}
    Object.assign(forecast,{selected:desc(best),path:result.path.slice(0,best.path.length),cost:result.path.length,
      stored:mode!=='shadow'&&mode!=='prediction',authority:enabled});
    if(!active)return;
    // Supplementary controls after the initial run. Never instruct an
    // inversion. Let the ordinary admissible choice through for one turn.
    if(mode==='defer'&&events.length===1){forecast.deferred=true;return;}
    if(mode==='once'&&trialCount>0){forecast.deferred=true;return;}
    if(mode==='handoff'&&log.some(r=>r.n>learned.n&&r.actor===link.agent&&
      cell(r.to)===link.control&&r.dst&&r.left&&learned.mask.every(i=>r.left[i]===link.owner))){
      forecast.deferred=true;return;
    }
    // All guards and arbitration run after this preference. Never edit an
    // existing offer. Only an actual candidate enters the common ranking.
    trialCount++;
    signatures.add(signature);
    previous=forecast;
    if(best.q===p){forecast.already=true;return;}
    const chosen={...best.q,evidence:[...new Set([...(best.q.evidence??[]),learned.reference])]};
    pool.push(chosen);
    forecast.ranked=true;
    return chosen;
  };
  return {obs,policy,events,misses,changes};
}
