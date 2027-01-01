// Distinguish transformations of a property from an arbitrary change
// to the whole image. Ground multiplicity, offered values and frames at
// the present time. No path or current assignment crosses episodes.
import {at,key,unit,move} from '../../factors/scene.mjs';
import {coincide} from './effect-observation.mjs';
import {sample} from './scaled-observations.mjs';
import {symmetries} from './carried-discrepancy.mjs';
import {monitor} from './episodic-stock.mjs';
import {identify,revisit,connect} from './secondary-travel.mjs';
import {traverse,stockLeft} from './conditional-traversal.mjs';
import {generation} from './generation.mjs';

import {inferOrder} from './symbol-neighbors.mjs';

const inks=v=>new Set(v.filter(n=>n>=0));
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const mask=v=>v.map(n=>n>=0?1:0);
const hue=v=>[...inks(v)][0];
const paint=(v,c)=>v.map(t=>t<0?t:c);
const changes=(a,b)=>({shape:!equal(mask(a),mask(b)),ink:hue(a)!==hue(b)});
export function factor(x,h,scene,g){
  if(!g.spend('comparisons',2*x.example.values.length))return;
  const v=x.report.readings,w=x.report.requirements;
  if(inks(v).size!==1||inks(w).size!==1||hue(v)===hue(w))return;
  const groups=new Map();
  for(const t of x.sites.values()){
    if(!g.spend('inspected',1))return;
    if(!t.inset)continue;
    if(!g.spend('links',t.token.length))return;
    if(!groups.has(t.token))groups.set(t.token,{sites:[],colors:new Set(t.token.split(',').map(Number).filter(i=>i!==h.floor)),samples:[]});
    groups.get(t.token).sites.push(t.index);
  }
  if(!groups.size)return;
  const motion=identify(x,scene,g);
  if(!motion||g.stats.cuts.length)return;
  x.mode='facets';x.groups=groups;x.motion=motion;x.background=h.floor;
  x.features.push('independent-quantities','unresolved-attribute','accessible-intervention');
  x.report.maintain=true;
  return {difference:changes(v,w),clusters:groups.size,possibleDisplacements:motion.lines.size};
}
const sameChanges=(a,b)=>a.ink===b.ink&&a.shape===b.shape;
function assignments(x,allows,g,options,why){
  const w=x.report.requirements,v=x.report.readings;
  const markers=new Map(),stock=new Map(x.stock),choices=[];
  for(const [token,group]of x.groups){
    const {sites,colors,samples}=group;
    if(!g.spend('comparisons',colors.size+sites.length+samples.length+1))return;
    const measured=samples.at(-1);
    const candidate=colors.has(hue(w))&&colors.has(hue(v))&&!options.noAffinity;
    // A repeated occurrence of the same sign may afford a renewal.
    // This assumption has to survive the first actual contact.
    const replenishes=stock.has(token)||!measured&&sites.length>1&&x.bar?.hits>=2&&!candidate;
    if(replenishes){
      if(!stock.has(token))stock.set(token,{capacity:x.bar.last+x.bar.hits,grace:false});
      choices.push({sites,role:'renewal',confirmed:x.stock.has(token)});
      continue;
    }
    let role;
    if(measured){
      const diff=changes(measured.prior,measured.seen);
      role=diff.ink&&diff.shape?'joint':diff.ink?'ink':diff.shape?'shape':'unknown';
      if(!group.maps&&diff.shape&&allows('action','symmetry')){
        const maps=symmetries(x.reading,mask(measured.prior),mask(measured.seen),g);
        if(!maps)return;
        group.maps=maps;
      }
    }else role=candidate?'ink':'shape';
    const cycle=role==='ink'&&measured&&!options.noOrder&&!options.noFacetOrder&&
      inferOrder(x.sites.get(sites[0]).box,token.split(',').map(Number),x.background,
        samples.map(t=>[hue(t.prior),hue(t.seen)]),g);
    choices.push({sites,role,confirmed:!!measured,maps:group.maps?.length,...cycle&&{order:[...cycle]}});
    markers.set(token,{role,samples,maps:group.maps,cycle});
  }
  // An edit which changed orbit before is a threat to an already
  // achieved orbit, even when the current orientation is wrong. Keep
  // the class while testing an independent material or orientation.
  const destructive=[...markers.values()].filter(t=>t.role==='shape'&&t.maps?.length===0);
  const alternate=[...markers.values()].some(t=>t.role==='shape'&&t.maps?.length!==0);
  if(destructive.length&&alternate&&allows('action','symmetry')&&!options.ignoreOrbit){
    const maps=symmetries(x.reading,mask(v),mask(w),g);
    if(!maps)return;
    why.preserveClass={possibilities:maps.length};
    if(maps.length)for(const t of destructive)t.protected=true;
  }
  why.assignments=choices;
  return {markers,stock};
}
// Predict an observable edit, preserving the properties outside its
// scope. A desired value is a conjecture until an intervention confirms
// it. Subsequently a supported geometric law overrides that conjecture.
function hypothesize(x,marker,v,g,options,assigned){
  const w=x.report.requirements;
  if(!marker)return [{values:v}];
  const {role,samples,maps}=marker;
  if(!g.spend('formed',v.length*(1+(maps?.length??0))))return;
  if(role==='unknown'||role==='joint'||options.unitary||marker.protected)return;
  if(role==='ink'){
    const chosen=samples.at(-1);
    const c=marker.cycle?marker.cycle.get(hue(v)):chosen?hue(chosen.seen):hue(w);
    if(c==null)return;
    if(hue(v)===c)return;
    return [{values:paint(v,c)}];
  }
  if(maps?.length)return maps.flatMap(m=>assigned&&m!==assigned?[]:[{law:m,values:m.map(i=>v[i])}]);
  if(equal(mask(v),mask(w)))return;
  return [{values:paint(w,hue(v))}];
}
function project(x,ctx,g,allows,options,why){
  const a=assignments(x,allows,g,options,why);
  if(!a)return;
  const sites=connect(x,allows,options,g);
  if(!sites)return;
  const z={...x,sites,stock:a.stock};
  const f=(site,v,g,m)=>hypothesize(x,a.markers.get(site.token),v,g,options,m);
  const end=(t,v)=>coincide(t.p,x.location)&&equal(v,x.report.requirements);
  const answer=traverse(z,ctx,options,f,end,g);
  why.search=answer.stats;why.stop=answer.stop;
  if(!answer.path||g.stats.cuts.length){
    x.failed=true;
    return;
  }
  return answer.path;
}
export function construct(x,r,ctx,allows,g,options,why){
  if(!allows('equivalence','quotient')||!allows('action','replacement')||!allows('recurrence','reenter')){
    why.stop='no-attribute-separation';return;
  }
  if(!x.bar||x.bar.hits<2){why.stop='unknown-temporal-cost';return}
  if(x.failed){why.stop='unchanged-impasse';return}
  const previous=x.residual?.[0];
  let path;
  if(previous&&ctx.menu.includes(previous.d)&&ctx.remaining>=x.residual.length&&
    !x.blocked.has(key(x.pose)+'/'+previous.d)){
    if(!g.spend('comparisons',1+previous.values.length))return;
    const left=stockLeft(x,options);
    if(left==null||previous.refill||left-1===previous.energy){
      path=x.residual;
      why.rechecked=true;
    }
  }
  if(!path)path=project(x,ctx,g,allows,options,why);
  if(!path?.length)return;
  if(!g.spend('formed',path.length,1))return;
  const steps=path.map(t=>({d:t.d})),next=path[0];
  const center=x.sites.get(next.site).p;
  const extra=!coincide(center,at(x.pose,unit[next.d],x.pitch));
  const local=x.sites.get(next.site),group=x.groups.get(local.token);
  const entry=x.motion.lines.get(key(at(x.pose,unit[next.d],x.pitch)));
  const fit=entry&&x.motion.observations.get(entry.tag);
  const test=next.changed&&(!group||group.samples.length<2)||extra&&(!fit||!!fit.fixed)||
    next.refill&&!x.stock.has(local.token);
  const inquiry=test&&!!options.freshInvestigation;
  if(test&&(!ctx.cost.budget.probes||inquiry&&!ctx.cost.budget.investigations)){
    why.stop='verification-reserve';return;
  }
  const marks=path.flatMap((t,i)=>t.changed||t.refill?[{at:i+1,site:t.site,
    resulting:t.values,stock:t.energy,restored:t.refill}]:[]);
  const remaining=r.law.missing;
  const basis={id:r.id,operation:'separable-effects',remaining,marks,
    expected:next.values,at:center,extra,energy:next.energy,target:x.location,
    provisional:true,reference:x.report.requirements};
  x.projection={path,next,center,test,inquiry};
  why.planned=steps.length;
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps,basis:[basis],
    done:[remaining],earliest:steps.length,info:marks.map(t=>({in:t.at,test:r.law.test})),
    exposure:marks.length,sideEffects:['hypothetical-substitution'],terminal:steps.length===1,
    revalidated:!!why.rechecked};
}
export function anticipate(x,scene,command,cost){
  if(!move(command.d)||!cost.assess(0,2+x.report.readings.length))return;
  const current=x.projection?.next.d===command.d?x.projection:null;
  const target=current?.center??at(x.pose,unit[command.d],x.pitch);
  return {command,owned:!!current,test:!!current?.test,inquiry:!!current?.inquiry,
    view:{change:'independent-attribute',from:x.pose,at:target,
      forecast:current?.next.values??x.report.readings,
      rival:'coupled-or-inert',stock:current?.next.energy??null,refill:!!current?.next.refill}};
}
export function reflect(x,before,after,t,cost,options){
  const g=generation(cost,'check-independent-effects');
  const out={work:g.stats};
  const seen=sample(after,x.reading,g),actor=after.kinds.get(x.actor);
  if(!seen||actor?.length!==1||inks(seen).size!==1||!g.spend('comparisons',2+seen.length*4))
    return {...out,status:'unmeasured',stop:'lost-comparison'};
  const p=at(actor[0].p,x.offset),moved=!coincide(p,x.pose);
  const site=x.sites.get(key(p));
  if(!site?.open)return {...out,status:'unmeasured',stop:'unmapped-displacement'};
  const displacement=revisit(x,x.pose,t.command.d,p,options,g);
  if(!moved)x.blocked.add(key(x.pose)+'/'+t.command.d);
  const prior=x.report.readings,changed=!equal(seen,prior);
  const stock=monitor(x,before,after,moved?site:null,g);
  const actual={p,seen,changed,stock,displacement};
  const matches=coincide(p,t.view.at)&&equal(seen,t.view.forecast)&&
    (t.view.stock==null||x.bar?.last===t.view.stock)&&(!t.view.refill||stock?.status==='restored');
  if(moved&&site.inset){
    const group=x.groups.get(site.token);
    if(stock?.status!=='restored'&&!x.spent.has(site.index)){
      const diff=changes(prior,seen);
      out.revision={diff,fit:sameChanges(diff,changes(prior,t.view.forecast))};
      if(!options.frozen||!group.samples.length){
        if(!out.revision.fit)delete group.maps;
        if(group.maps){
          if(!g.spend('comparisons',group.maps.length*seen.length))
            return {...out,status:'unmeasured',stop:'incomplete-assessment'};
          group.maps=group.maps.filter(m=>equal(mask(m.map(i=>prior[i])),mask(seen)));
        }
        group.samples.push({prior,seen});
      }
      if(t.view.refill)x.stock.delete(site.token);
    }
  }
  if(changed||displacement||stock?.status==='restored'||out.revision)delete x.failed;
  x.pose=p;x.report.readings=seen;
  if(t.owned&&matches)x.residual=x.projection.path.slice(1);
  else delete x.residual;
  return {...out,actual,status:matches?'confirmed':'contradicted'};
}
