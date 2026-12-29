import {move} from './scene.mjs';
import {identify} from './processes.mjs';
import {anticipate} from './contact-evidence.mjs';
import {separation} from './opportunity.mjs';
import {conversionDelta,newUse,following,turnAway,firstReceiver,jointLanding,varyRecipients,
  affected,jointOrder,deposits,takeover,permutation,capability} from './contact-trials.mjs';
import {cascade,varyMediator,delaySupply,replacement,substitutions,supports,departure,
  passengers,finalExit} from './relay-trials.mjs';

// Only when there is no usable transferred operation. A known public
// command must discriminate two surviving predictions at the current pose.
export function contactQuestion(g,s,menu,seen,live){
  if(s.crates.length+s.agents.length+s.mirrors.length+s.threats.length<2)return;
  let best;
  for(const d of menu.filter(move)){
    if(seen.has(d))continue;
    const forecasts=anticipate(g,s,d);
    const values=live.map(k=>forecasts[k]).filter(v=>v!=null);
    const weight=separation(values);
    if(!weight||best&&best.weight>=weight)continue;
    best={d,weight};
  }
  return best;
}
export function testMotion(g,s,d,rules,z){
  if(!move(d))return;
  const op=rules[s.turn],receiver=op.permute&&firstReceiver(g,s,d,op.range);
  const pre={...receiver&&{receiver,landing:jointLanding(g,s,receiver)},
    ...op.area&&{field:varyRecipients(g,s,d,rules,op)}};
  if(!z)return pre;
  const count=conversionDelta(s,z),link=following(g,s,z,d);
  const event=cascade(g,s,z);
  const causes=event.closed.filter(i=>s.crates.includes(i)||s.threats.includes(i))
    .slice(0,4).map(i=>varyMediator(g,s,d,rules,i));
  const support=supports(g,s,z);
  const loads=deposits(s,z).slice(0,4);
  const changes=permutation(s,z);
  const moved=affected(s,z);
  const next=count.surfaces.flatMap(i=>newUse(g,z,i,rules).map(t=>({i,...t})));
  const need=next.filter(t=>t.available&&!t.without).map(t=>({support:[t.i],free:[t.i]}));
  const result=[{provided:count.surfaces,occupied:[...z.agents,...z.crates,...z.threats,...z.mirrors],at:1}];
  return {...pre,projected:identify(z),count,next,...link&&{link,turn:turnAway(g,z,d,rules,link)},
    ordering:moved.length>1?jointOrder(g,s,d,rules):[],
    deliveries:loads.map(item=>({item,...takeover(g,z,item,rules)})),
    changes:changes.map(t=>({...t,tests:capability(g,z,rules,t)})),
    event,causes,timing:delaySupply(result,need,1),
    conditions:g.conditions.slice(0,8).map(c=>({continuity:replacement(c,s,z),
      ...c.plates.length<=6&&{candidates:substitutions(c,z,undefined,32)}})),
    support,...support.additions.length&&{leaving:departure(g,z,rules,support)},
    passengers:passengers(s,z).slice(0,4).map(t=>({...t,exits:finalExit(g,z,rules,t)}))};
}
