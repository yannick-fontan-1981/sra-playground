// Bind a public operation by what it acts on, and by what would be
// encountered in the direction of a proposed motion. The latter is
// defined only relative to a locally observed movement.
import {move,unit,sameCommand} from './scene.mjs';
import {operand,succession} from './argument-memory.mjs';
import {projectedContacts,recentlyMoved} from './credited-relations.mjs';
import {translatedScene} from './opportunity-memory.mjs';
import {opKey} from './effects.mjs';

export function angle(b,a){
  if(!b||!move(b.d)||!move(a.d))return;
  const [x,y]=unit[b.d],[u,v]=unit[a.d];
  return [x*u+y*v,x*v-y*u].join(',');
}
function link(s,b,a,literal){
  const q=succession(s,b,a);
  if(!literal&&q.order){
    delete q.order;
    const turn=angle(b,a);
    if(turn)q.turn=turn;
  }
  return q;
}
function facts(s,motion,c,literal,contact){
  const q=operand(s,c);
  if(!move(c.d))return q;
  if(literal)q.control=c.d;
  if(contact&&motion){
    const effects=projectedContacts(s,motion,c);
    for(const k of effects)q['contact:'+k]=true;
    q.stride=motion.step;
  }
  return q;
}
function bind(s,b,before,priorMotion,parameters){
  const {literal,contact,project,mark,imagine}=parameters;
  const motion=contact?recentlyMoved(before,b,s,priorMotion):undefined;
  const cache=new Map(),states=new Map();
  const channel=a=>a.p?'point':move(a.d)&&!literal?'motion':a.d;
  const read=a=>{
    const tag=opKey(a);
    if(!cache.has(tag))cache.set(tag,facts(s,motion,a,literal,contact));
    return cache.get(tag);
  };
  function view(first){
    if(!project||!move(first.d)||!motion||!before)return;
    if(!states.has(first.d)){
      const next=translatedScene({prior:{command:b,s:before},motion},s,first);
      const local=next&&recentlyMoved(s,first,next,motion);
      states.set(first.d,next&&local?{next,local}:undefined);
    }
    return states.get(first.d);
  }
  return {motion,facts(c){
    const out={...read(c)};
    for(const [k,v]of Object.entries(link(s,b,c,literal)))out['previous/'+k]=v;
    return out;
  },next(first,a){
    const ahead=view(first);
    const role=ahead&&imagine?facts(ahead.next,ahead.local,a,literal,contact):read(a);
    const relation=link(s,first,a,literal);
    if(ahead&&mark)relation.translated=true;
    return {channel:channel(a),same:sameCommand(first,a),role,relation};
  }};
}
export function binding({literal=false,contact=false,project=false,mark=true,imagine=true}={}){
  if(project&&!contact)throw Error('Projection needs grounded contact');
  if(literal&&contact)throw Error('Isolate contact from literal control');
  // The closure keeps at most one prior scene, never an episode chain.
  return (s,previous)=>bind(s,previous?.c,previous?.scene,previous?.binding?.motion,
    {literal,contact,project,mark,imagine});
}
