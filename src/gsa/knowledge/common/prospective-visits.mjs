// Choose a reachable test or a resource preserving access to it.
// Resources, tests and the eventual destination share the same distances.
import {key} from '../../factors/scene.mjs';
import {distance,passages,route} from './contact-passages.mjs';
import {interested,proposal} from './successive-effects.mjs';
import {explore,closeIn} from './inspect-horizon.mjs';
import {stockLeft} from './conditional-traversal.mjs';

function aim(x,ctx,g,options,why){
  const m=x.interventions,origin=key(x.pose),target=key(x.location);
  const intent=interested(x,g,options);
  if(x.window&&intent?.need?.length&&!intent.candidates.some(t=>t.rank<2)){
    const discovery=explore(x,ctx,g,why,options);
    if(discovery)return discovery;
  }
  if(!intent?.candidates.length){why.stop='no-useful-transition';return}
  const supplies=[...x.possible??[]].filter(t=>!x.spent.has(t)&&!m.refused?.has(t));
  const ends=new Set([target,...x.deferred?.keys()??[],...supplies,...m.stations.keys()]);
  const d=m.paths??=passages(x,ctx.menu,ends,ctx.cost,g);
  if(!d){
    const step=!intent.need.length&&closeIn(x,ctx,g,why,options);
    if(step)return step;
    why.stop='no-access-computation';return;
  }
  const active=stockLeft(x,options),left=active??Infinity;
  const candidates=[];
  for(const q of intent.candidates){
    if(!g.spend('comparisons',6+5*supplies.length))return;
    const steps=distance(d,origin,q.id),exit=q.id===target?0:distance(d,q.id,target);
    const safe=active==null||q.id===target||options.ignoreRenewal||
      steps+Math.min(exit,...supplies.map(s=>distance(d,q.id,s)))<left;
    if(steps<=Math.min(ctx.remaining,left)&&safe)candidates.push({...q,steps,delay:steps});
    else if(!options.ignoreRenewal){
      for(const s of supplies){
        const n=distance(d,origin,s),after=distance(d,s,q.id);
        // An unconfirmed refill cannot justify consuming the last unit
        // before it takes effect. Keep a strict margin on arrival.
        if(n>left||n===left&&!options.lastRenewal||n+after>ctx.remaining||after>x.bar?.capacity)continue;
        candidates.push({id:s,kind:'supply',then:q.id,steps:n,delay:n+after,rank:q.rank});
      }
    }
  }
  if(!g.spend('comparisons',candidates.length*(2+Math.ceil(Math.log2(1+candidates.length)))))return;
  const best=candidates.sort((a,b)=>a.rank-b.rank||a.delay-b.delay||a.steps-b.steps)[0];
  why.direction={need:intent.need,resources:supplies,active,candidates,
    reached:d.stats,previous:m.ready};
  if(!best){
    const step=!intent.need.length&&closeIn(x,ctx,g,why,options);
    if(step)return step;
    why.stop='no-reachable-purpose';return;
  }
  const path=route(d,x,best.id,ctx.remaining,g);
  if(path?.length)return {...best,path};
}

export function plan(x,r,ctx,g,options,why){
  const m=x.interventions;
  if(m.rejected){why.stop=m.rejected;return}
  let target=m.pending;
  if(target){
    const edge=target.path[0];
    const u=key(x.pose);
    if(!edge||!ctx.menu.includes(edge.d)||target.path.length>ctx.remaining||
      x.blocked.has(u+'/'+edge.d)||!x.sites.get(u)?.neighbors.some(t=>t.d===edge.d&&t.to===edge.site))
      delete m.pending;
  }
  if(m.pending)why.rechecked=true;
  else target=aim(x,ctx,g,options,why);
  if(!target)return;
  const {kind,id,path}=target,final=path.length===1;
  const effect=final?proposal(x,id,g,options,ctx.cost,why):undefined;
  const change=!!effect&&!effect.actual;
  const recharge=final&&kind==='supply';
  const test=!!(change||effect?.verify||recharge);
  const inquiry=!!(test&&options.freshInvestigation);
  if(test&&(!ctx.cost.budget.probes||inquiry&&!ctx.cost.budget.investigations)){
    why.stop='verification-reserve';return;
  }
  if(!g.spend('formed',path.length+2,1))return;
  const at=x.sites.get(path[0].site).p,energy=stockLeft(x,options);
  const next={...path[0],values:effect?.actual??x.report.readings,changed:change,refill:recharge,
    energy:recharge?x.bar?.capacity:energy==null?null:energy-1};
  const witness={id:r.id,remaining:r.law.missing,operation:'reachable-effect',
    at,target:id,kind,reference:x.report.requirements,expected:effect?.actual??null,
    want:change?'different':effect?.actual?'projected':recharge?'increase':'stable',effects:effect?.role.slice()??[],
    borrowed:effect?.borrowed??null,energy:next.energy,then:target.then??null};
  x.projection={path,next,test,inquiry,borrowed:effect?.borrowed,transition:target,change};
  why.planned=path.length;
  why.intent=witness;
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps:path.map(p=>({d:p.d})),basis:[witness],
    done:[r.law.missing],earliest:path.length,info:kind==='complete'?[]:[{in:path.length,test:r.law.test}],
    exposure:Number(kind!=='complete'),
    sideEffects:x.window&&!x.sites.get(path[0].site)?.visits&&!options.revisitAll?
      ['occluded','revocable-prior']:['revisit'],terminal:final&&kind==='complete',
    revalidated:!!why.rechecked};
}
export function continueAfter(x,t,arrived,matches,site,stock){
  const m=x.interventions;
  const target=t.owned&&x.projection?.transition;
  if(!m)return;
  delete m.pending;
  if(!arrived)delete m.paths;
  if(x.possible?.has(site.index)&&arrived){
    if(stock?.status!=='restored')(m.refused??=new Set()).add(site.index);
    delete m.paths;
  }
  if(target&&matches&&target.path.length>1)m.pending={...target,path:target.path.slice(1)};
  if(m.ready||target)x.report.maintain=key(x.pose)!==key(x.location);
}
