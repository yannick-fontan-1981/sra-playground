// A motion can change what *another* operation would encounter.
// Verify arrival of every proposed participant before pricing a test.
import {unit,at,key,move,sameCommand} from './scene.mjs';
import {recentlyMoved,projectedContacts} from './credited-relations.mjs';
import {translatedScene} from './opportunity-memory.mjs';
import {contrastsFromEffects} from './expose-effects.mjs';

export function projection(t,c){
  const s=translatedScene(t,t.s,c);
  if(!s)return;
  const motion=recentlyMoved(t.s,c,s);
  if(!motion||motion.step!==t.motion.step||motion.members.length!==t.motion.members.length)return;
  return {s,prior:{s:t.s,command:c},motion};
}
export function preparable(prior,s,menu,learned=new Set()){
  if(!move(prior?.command?.d)||menu.filter(move).length<3)return;
  const motion=recentlyMoved(prior.s,prior.command,s);
  if(!motion)return;
  const current={s,prior,motion};
  const actions=menu.filter(move).map(d=>({d}));
  const items=contrastsFromEffects({current,actions,predict:projection,
    same:sameCommand,known:c=>learned.has(c.d)||prior.command.d===c.d,
    read:(t,a)=>projectedContacts(t.s,t.motion,a)});
  if(!items.length)return;
  return {...items[0],step:motion.step,actors:motion.members.map(t=>({p:t.p,kind:t.kind})),
    alternatives:items.length};
}
export function arrival(s,plan,actions){
  const members=[];
  for(const t of plan.actors){
    const expected=actions.reduce((p,c)=>at(p,unit[c.d],plan.step),t.p);
    const actor=s.kinds.get(t.kind)?.find(u=>key(u.p)===key(expected));
    if(actor)members.push(actor);
  }
  const matched=members.length===plan.actors.length;
  return {matched,found:members.length,
    ...matched&&{role:projectedContacts(s,{members,step:plan.step},plan.a)}};
}
