// Attachment of partial public evidence to a live discrepancy. The
// observer does not receive a task, perspective, sequence or query.
import {at,key,unit,move,midpoint} from '../../factors/scene.mjs';
import {generation} from './generation.mjs';
import {frameOf,integrate} from './aperture.mjs';
import {mark,shade} from './temporal-means.mjs';
import {sample} from './scaled-observations.mjs';
import {symmetries} from './carried-discrepancy.mjs';
import {monitor} from './episodic-stock.mjs';
import {revisit} from './secondary-travel.mjs';
import {coincide} from './effect-observation.mjs';
import {navigate} from './situated-travel.mjs';

export function questions(x,observation,g){
  if(x.targets.size>1)return;
  const [t]=x.targets.values(),y=x.report;
  const required=[],witnesses=[midpoint(x.reading.box)];
  const visible=!!observation.shown.length;
  x.target=t;
  if(!t){
    y.requirements=y.readings.map(()=>null);
    required.push('reference');
  }else{
    y.requirements=t.example.values;
    witnesses.push(t.location);
    if(!g.spend('comparisons',x.symmetries.length*y.readings.length))return;
    const a=mark(y.readings),b=mark(y.requirements);
    if(a!==b)required.push(x.symmetries.some(p=>p.map(i=>a[i]).join('')===b)?'orientation':'class');
    if(shade(y.readings)!==shade(y.requirements))required.push('ink');
  }
  if(!g.spend('comparisons',x.labels.size*required.length+1))return;
  const absent=required.filter(k=>![...x.labels.values()].some(m=>m.role===k&&!m.revoked));
  y.witnesses=witnesses;
  const {reveal,lose,common}=x.support;
  y.visibility={reveal,lose,common,visible,required,absent};
  y.maintain=!!t;
  return y.visibility;
}
export function perceive(scene,initial,h,menu,prior,g,options){
  const x=frameOf(scene,initial,h,menu,options.noSchema?undefined:prior,g);
  if(x&&options.noSchema)x.prior=prior;
  if(!x)return;
  x.mode='aperture';
  x.features=['moving-entity','comparable-extents','changing-window','stable-anchor','unresolved-attribute'];
  x.symmetries=symmetries(x.reading,x.reading.values.map(()=>0),x.reading.values.map(()=>0),g);
  if(!x.symmetries)return;
  x.initial=integrate(x,scene,g,options);
  if(!x.initial||!questions(x,x.initial,g))return;
  monitor(x,initial,scene,null,g);
  return x;
}
export function construct(x,r,ctx,allows,g,options,why){
  if(!allows('visibility','accumulate')||!allows('equivalence','quotient')||
      !allows('recurrence','reenter')||!allows('action','replacement')){
    why.stop='unsupported-carry';return;
  }
  const {required,absent,visible}=x.report.visibility;
  if(!g.spend('inspected',x.labels.size))return;
  why.local={required,absent,visible,found:x.target?.location,stored:!!x.prior,
    labels:[...x.labels.values()].map(t=>({role:t.role,prior:t.prior,mobile:!!t.mobile,
      seen:t.seen.size,active:t.current,count:t.events.length}))};
  const answer=navigate(x,ctx,allows,g,options,why);
  if(!answer)return;
  const {path,reason,test,inquiry,expected}=answer;
  if(!path?.length||path.length>ctx.remaining||!g.spend('formed',path.length+1,1))return;
  if(test&&(!ctx.cost.budget.probes||inquiry&&!ctx.cost.budget.investigations)){
    why.stop='no-observation-left';return;
  }
  const next=path[0];
  x.projection={...answer,next};
  const remaining=r.law.missing;
  const basis={id:r.id,operation:'rebind-effect',remaining,reason,expected,
    at:x.sites.get(next.to).p,required,absent,grounding:x.support};
  why.reason=reason;why.span=path.length;
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps:path.map(t=>({d:t.d})),basis:[basis],
    done:[remaining],earliest:path.length,info:[{in:1,test:r.law.test}],
    exposure:1,sideEffects:['occluded','revocable-prior'],
    terminal:r.law.effect==='conform'&&path.length===1&&!!x.target&&key(x.target.location)===next.to,revalidated:!!answer.reuse};
}
export function anticipate(x,scene,command,cost){
  if(!move(command.d)||!cost.assess(0,3+x.report.readings.length))return;
  const u=x.projection?.next.d===command.d?x.projection:null;
  const p=at(x.pose,unit[command.d],x.pitch);
  return {command,owned:!!u,test:!!u?.test,inquiry:!!u?.inquiry,
    view:{change:'restore-context',from:x.pose,at:u?x.sites.get(u.next.to).p:p,
      original:x.report.readings,expected:u?.expected??{effect:'none'},unseen:x.report.visibility.absent,
      rival:'inapplicable-binding'}};
}
function response(e,reading,raw,resource){
  const {prior}=raw;
  const a=mark(prior),b=mark(reading),u=shade(prior),v=shade(reading);
  if(e.effect==='renewal')return resource?.status==='restored';
  if(e.effect==='ink')return a===b&&u!==v&&(e.hue==null||v===e.hue);
  if(e.effect==='class'||e.effect==='orientation')
    return a!==b&&u===v&&(!e.patterns||e.patterns.includes(b));
  return a===b&&u===v;
}
export function reflect(x,before,after,t,cost,options){
  const g=generation(cost,'reconsider-aperture'),out={work:g.stats};
  const reading=sample(after,x.reading,g),actors=after.kinds.get(x.actor);
  if(!reading||actors?.length!==1||new Set(reading.filter(v=>v>=0)).size!==1)
    return {...out,status:'unmeasured',stop:'carrier-ambiguous'};
  const prior=x.report.readings,p=at(actors[0].p,x.offset),id=key(p),site=x.sites.get(id);
  if(!site||!g.spend('comparisons',4*prior.length))return {...out,status:'unmeasured',stop:'lost-frame'};
  const moved=!coincide(x.pose,p),landed=coincide(t.view.at,p);
  const from=x.pose.slice(),predicted=t.owned&&x.projection.encounter;
  const displacement=revisit(x,x.pose,t.command.d,p,options,g);
  const uncovered=displacement?.revoked&&!site.seen&&moved;
  if(!moved)x.blocked.add(key(x.pose)+'/'+t.command.d);
  const observed=predicted&&landed?predicted:site.token&&x.labels.get(site.token);
  const entry=moved&&site.token?{index:site.index,token:site.token,distinct:true}:null;
  const stock=monitor(x,before,after,entry,g);
  const effect=response(t.view.expected,reading,{prior},stock);
  const mask=mark(reading),old=mark(prior),color=shade(reading),previous=shade(prior);
  const changed=old!==mask||previous!==color;
  x.pose=p;x.report.readings=reading;
  if(moved)x.clock++;
  if(observed&&moved){
    observed.events.push({old,mask,previous,color});
    if(stock?.status==='restored'){
      observed.role='renewal';observed.restores=stock.n;x.spent.add(id);
    }else if(changed){
      if(previous!==color&&mask===old)observed.role='ink';
      else if(previous===color){
        if(!g.spend('comparisons',old.length*x.symmetries.length))
          return {...out,status:'unmeasured',stop:'unfunded-revision'};
        const maps=x.symmetries.filter(p=>p.map(i=>old[i]).join('')===mask);
        observed.role=maps.length?'orientation':'class';
        observed.maps=maps;
      }
      if(color!==previous&&observed.order?.get(previous)!==color)delete observed.order;
    }
  }
  const observation=integrate(x,after,g,options);
  if(!observation||!questions(x,observation,g)||g.stats.cuts.length)
    return {...out,status:'unmeasured',stop:'incompatible-window'};
  const actual={p,changed,mask,color,stock,displacement,observation,needs:x.report.visibility};
  if(uncovered&&!options.noRangeRepair){
    // The expectation itself failed. A longer segment which only
    // became visible after the action may explain why it failed.
    const k=displacement.revoked;
    const line=x.motion.lines.get(k)?.line;
    if(line?.includes(id)){
      x.motion.revoked.delete(k);
      actual.reinterpretation=revisit(x,from,t.command.d,p,options,g);
    }
  }
  if(g.stats.cuts.length)return {...out,status:'unmeasured',stop:'unfunded-repair'};
  const seenMore=observation.discovered>0;
  if(t.view.expected.newArea)actual.more=seenMore;
  const ok=effect&&landed&&(!t.view.expected.newArea||seenMore);
  if(t.owned){
    if(x.projection.test&&ok)x.reliable=true;
    x.residual=ok?x.projection.path.slice(1):undefined;
    x.priorReason=x.projection.reason;
  }else delete x.residual;
  return {...out,actual,status:ok?'confirmed':'contradicted'};
}
