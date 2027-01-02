// Link a demand for occupancy to the means that can change occupancy.
// The surface supplies the roles and evidence. A proposed law can fail
// in planning before we spend an actual command testing it.
import {move,sameCommand} from '../../factors/scene.mjs';
import {readSurface} from './receiving-sites.mjs';
import {id,transport,satisfied,search} from './transport-clocks.mjs';
import {appearance,observe,same,contrasts,revise} from './transport-evidence.mjs';
import {forecastServices} from './obligation-profiles.mjs';
import {generation} from './generation.mjs';

export function perceive(s,menu,g,memory){
  const directions=menu.filter(move);
  if(!directions.length)return;
  const surface=readSurface(s,g);
  if(!surface)return;
  const inherited=memory?.load()??{};
  const {seats,start,scale,x,y,w}=surface;
  const witnesses=[...seats.keys()].map(p=>[x+(p%w)*scale+(scale>>1),y+Math.floor(p/w)*scale+(scale>>1)]);
  return {...surface,state:start,directions,mode:'transport',inherited,remembered:{...inherited},
    features:['vacant-receiver','unassigned-mobile','directional-control'],
    report:{relation:'registration',readings:[0],requirements:[1],witnesses,maintain:false}};
}
export function reanchor(x,s,menu,cost){
  const g=generation(cost,'check-field');
  if(!x.directions.every(d=>menu.includes(d))||!g.spend('formed',x.inks.length)||
    !same(observe(s,x,g),appearance(x,x.state)))x.failed='inconsistent-arrangement';
  return {continuing:!x.failed,work:g.stats,...x.failed&&{stop:x.failed}};
}

function contextualize(x,allows,options,g,ctx,why){
  const {roles,obstructions}=x.state;
  const {seats,change}=x;
  if(!g.spend('links',seats.size+change.size+roles.length+obstructions.length+16))return;
  const granted={
    rest:allows('continuation','free-space'),
    cyclic:allows('recurrence','reenter')&&!options.solidBoundary,
    group:roles.length>1&&allows('synchrony','common'),
    transmit:change.size>0&&allows('impression','receive'),
    drift:obstructions.some(q=>q.dx||q.dy)&&allows('cadence','nested')&&allows('encounter','project')
  };
  granted.reflect=granted.drift;
  granted.lock=granted.group;
  x.granted=granted;
  const preferred={...granted,cyclic:false,lock:false};
  if(!options.fixedProfiles){
    const link=forecastServices(x,granted,ctx,g,options);
    why.link=link;
    if(!link?.supported&&!options.fallbackProjection){why.stop='missing-condition';return}
    preferred.drift=!!link?.selected.includes('evolving');
    preferred.transmit=!!link?.selected.includes('replace');
    if(link&&!link.supported)link.fallback='unmodified-role-and-space';
  }
  for(const [k,v]of Object.entries(x.remembered))if(granted[k])preferred[k]=v;
  x.law={...preferred,any:!!options.indifferentSeat};
  if(options.keepArrivals)x.law.lock=true;
  if(options.oneImpulse)x.law.rest=false;
  if(options.noReflection)x.law.reflect=false;
  return true;
}
function route(x,ctx,g,options,why){
  const tried=[];
  why.program={sites:x.seats.size,roles:x.state.roles.length,
    independent:x.state.obstructions.filter(q=>q.dx||q.dy).length,
    transfer:x.change.size,carried:x.inherited,granted:x.granted,tried};
  // A missing continuation is a reason to reconsider the boundary.
  // It is not evidence that a crossing is possible.
  for(let i=0;i<2;i++){
    const q=search(x,x.state,x.law,ctx,g);
    if(!q)return;
    tried.push({law:x.law,stats:q.stats,steps:q.path?.map(v=>v.step),stop:q.stop});
    if(q.path?.length){
      x.chain=q.path;
      return;
    }
    why.stop=q.stop??'no-remaining-goal';
    if(i||q.stop!=='no-connected-future'||!x.granted.cyclic||options.noOtherBoundary)break;
    x.law={...x.law,cyclic:!x.law.cyclic};
    delete why.stop;
  }
}
export function construct(x,r,ctx,allows,g,options,why){
  const {cost,remaining}=ctx;
  if(x.failed||cost.available<3){why.stop=x.failed??'insufficient-forecast';return}
  if(!allows('reception','enclose')||!x.law&&!contextualize(x,allows,options,g,ctx,why))return;
  if(!x.chain?.length)route(x,ctx,g,options,why);
  if(!x.chain?.length||x.chain.length>remaining||!g.spend('links',x.chain.length+1,1))return;
  const step=x.chain[0],d=step.step,command={d};
  const path=[];
  const repeat=transport(x,x.state,d,x.law,path);
  if(!repeat||id(repeat)!==id(step.after))return;
  const forecast=contrasts(x,step.after,d,g,options);
  if(!forecast)return;
  const finish=satisfied(x,step.after,x.law);
  const visible={law:x.law,positions:step.after.roles,
    crossings:path.filter(v=>v.wrapped).length,changes:path.filter(v=>v.before!==v.type),
    distance:path.length,remaining:x.chain.length,completion:finish,
    contrasts:forecast.alternatives.map(t=>({term:t.key,...t.evidence}))};
  why.realized=visible;
  x.projection={...forecast,command,visible,finish,step};
  return {ref:r.ref,scope:[r.id],steps:x.chain.map(v=>({d:v.step})),earliest:x.chain.length,effect:r.law.effect,
    ...options.privateScope&&{shared:1},
    basis:[{id:r.id,operation:'reach-compatible-places',remaining:r.law.missing,expected:visible}],
    done:[r.law.missing],info:[{in:1,test:r.law.test}],exposure:0,
    sideEffects:['lost-contact','incompatible-type','unforeseen-motion'],
    terminal:finish,revalidated:!why.program};
}
export function anticipate(x,s,command,cost){
  const p=x.projection;
  if(!p||!sameCommand(p.command,command)||!cost.assess(0,2+p.visible.contrasts.length))return;
  return {owned:true,command,test:false,inquiry:false,view:{change:p.finish?'credit':'displacement',
    expected:p.visible,rival:p.visible.contrasts}};
}
export function reflect(x,before,after,t,cost,options){
  const g=generation(cost,'verify-transport');
  const marks=[];
  const seen=!x.projection.finish&&observe(after,x,g,marks);
  const result=(!options.pureReading||!marks.length)&&revise(x,seen,g,options);
  if(!result){
    x.failed='unexplained-outcome';
    return {status:'contradicted',stop:x.failed,work:g.stats};
  }
  return {...result,marks,work:g.stats};
}
