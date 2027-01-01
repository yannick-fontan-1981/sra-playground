import {at,key,unit,move,midpoint,taxicab} from '../../factors/scene.mjs';
import {generation} from './generation.mjs';
import {coincide} from './effect-observation.mjs';
import {landmark,readTrack,locate,future} from './recurring-site.mjs';
import {sample} from './scaled-observations.mjs';
import {symmetries} from './carried-discrepancy.mjs';
import {monitor} from './episodic-stock.mjs';
import {revisit} from './secondary-travel.mjs';
import {mark,shade,assign} from './temporal-means.mjs';
import {temporalPath} from './temporal-path.mjs';

export function select(x,g,options){
  const prior=mark(x.report.readings);
  const candidates=x.targets.filter(t=>!t.fulfilled&&t!==x.awaiting);
  if(!candidates.length||!g.spend('comparisons',candidates.length*(prior.length*x.symmetries.length+1)))return;
  const ranked=candidates.map(t=>{
    const m=mark(t.example.values);
    const outside=!x.symmetries.some(p=>p.map(i=>prior[i]).join('')===m);
    const distance=taxicab(x.pose,t.location)/x.pitch;
    const difference=Number(prior!==m)+Number(shade(t.example.values)!==shade(x.report.readings));
    return {t,position:t.location,rank:options.nearest?[distance]:[+outside,difference,distance]};
  });
  const compare=(a,b)=>a.rank.map((v,i)=>v-b.rank[i]).find(v=>v!==0)??0;
  ranked.sort(compare);
  if(ranked.length>1&&!compare(ranked[0],ranked[1]))return;
  const {t}=ranked[0];
  x.selected=t;x.location=t.location;x.example=t.example;
  x.report.requirements=t.example.values;x.report.witnesses=[midpoint(t.example.box),midpoint(x.reading.box)];
  return ranked.map(({position,rank})=>({position,rank}));
}
export function begin(x,scene,initial,g,options){
  if(!x.alternatives||x.mode!=='facets')return;
  const tracks=[],supplies=new Set();
  for(const [token,group]of x.groups){
    if(group.sites.length>1){
      for(const id of group.sites)supplies.add(id);
      continue;
    }
    const site=x.sites.get(group.sites[0]);
    const track=landmark(site,scene,x.background,g);
    if(!track)return;
    track.colors=group.colors;track.box=site.box;
    const first=initial&&locate(x,track,initial,null,g);
    track.visible.unshift(first??null);
    tracks.push(track);
  }
  if(!tracks.length)return;
  const v=x.report.readings.map(()=>0);
  x.symmetries=symmetries(x.reading,v,v,g);
  if(!x.symmetries||g.stats.cuts.length)return;
  x.tracks=tracks;x.supplies=supplies;x.records=[null,null];x.targets=x.alternatives;
  const order=select(x,g,options);
  if(!order)return;
  x.mode='meeting';x.features.push('possible-coincidence','distinct-references');
  return {order,tracks:tracks.length,supplies:supplies.size};
}
// A disproved exact image can still be evidence about what varies.
// Require a novel class, preserved attribute, and a new projected
// opportunity. No simulated achievement is attributed to this question.
export function variation(x,contact,observation,g,options){
  if(options.noVariation||!observation||contact<0||!x.bar)return;
  const {pre,post,a,b,pose}=observation,track=x.tracks[contact];
  if(a!==b||pre===post||future(track,0,x.policy)!==pose)return;
  const end=mark(x.report.requirements);
  if(!g.spend('comparisons',x.symmetries.length*post.length*2+pre.length))return;
  if(x.symmetries.some(p=>{
    const transformed=p.map(i=>post[i]).join('');
    return transformed===end||transformed===pre;
  }))return;
  const past=track.outcomes??=new Set([pre]);
  if(past.has(post))return;
  past.add(post);
  const from=x.sites.get(pose),arrival=future(track,1,x.policy);
  if(!g.spend('links',from.neighbors.length+x.supplies.size+1))return;
  const step=from.neighbors.find(e=>e.to===arrival);
  if(!step||x.blocked.has(pose+'/'+step.d)||x.motion.lines.has(arrival))return;
  const p=x.sites.get(arrival)?.p;
  if(!p||!x.sites.get(arrival).open)return;
  let distance=taxicab(p,x.location);
  for(const id of x.supplies)if(!x.spent.has(id))
    distance=Math.min(distance,taxicab(p,x.sites.get(id).p));
  if(x.bar.last<=distance/x.pitch)return;
  x.opportunity={contact,arrival,d:step.d};
  return {observed:past.size-1,preserved:a,
    changed:Array.from(pre).flatMap((v,i)=>v!==post[i]?[i]:[])};
}
function vary(x,r,ctx,g,why){
  const {contact,arrival,d}=x.opportunity,track=x.tracks[contact];
  const ask=!track.repeated;
  if(!ctx.menu.includes(d)||ctx.remaining<2||ask&&(!ctx.cost.budget.probes||!ctx.cost.budget.investigations)){
    why.stop='unavailable-observation';return;
  }
  if(!g.spend('formed',1+track.outcomes.size,1))return;
  const next={site:arrival,contact,d,changed:true,energy:x.bar.last-1};
  x.projection={path:[next],next,test:ask,inquiry:ask,variation:true};
  const remaining=r.law.missing;
  why.measuring={observed:x.report.variation,contact,ask};
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps:[{d}],
    basis:[{id:r.id,operation:'probe-variation',remaining,previous:[...track.outcomes],
      at:x.sites.get(arrival).p,preserved:x.report.variation.preserved}],
    done:[remaining],earliest:1,info:[{in:1,test:r.law.test}],exposure:1,
    sideEffects:['time-dependent','uncertain-image'],terminal:false};
}
export function construct(x,r,ctx,allows,g,options,why){
  const policy=['project','lag','stationary'].find(k=>allows('encounter',k));
  if(!policy||!allows('collection','separate')||!allows('action','replacement')||
    !allows('equivalence','quotient')||!allows('recurrence','reenter')){
    why.stop='no-bound-intersection';return;
  }
  if(!x.bar||x.bar.hits<2||x.tracks.some(t=>!t.rhythm)){
    why.stop='incomplete-forecast';return;
  }
  if(x.failed){why.stop='unchanged-impasse';return}
  x.policy=policy;
  if(r.law.effect==='distinguish')return vary(x,r,ctx,g,why);
  const {remaining,cost}=ctx;
  let path=x.residual;
  if(!path?.length||path.length>remaining||!ctx.menu.includes(path[0].d)){
    const model=assign(x,allows,policy,options,g,why);
    if(!model)return;
    path=temporalPath(x,model,ctx,allows,options,g,why);
    if(!path?.length){x.failed=true;return}
  }else why.rechecked=true;
  if(!g.spend('formed',path.length,1))return;
  const next=path[0],site=x.sites.get(next.site);
  const extra=!coincide(site.p,at(x.pose,unit[next.d],x.pitch));
  const test=next.changed&&!x.tracks[next.contact].confirmed||next.refill&&!x.stock.size||
    extra&&![...x.motion.observations.values()].some(e=>e.fixed==null);
  const inquiry=!!(test&&options.freshInvestigation);
  if(test&&(!cost.budget.probes||inquiry&&!cost.budget.investigations)){
    why.stop='verification-reserve';return;
  }
  const steps=path.map(t=>({d:t.d}));
  const marks=path.flatMap((e,i)=>e.changed||e.refill?[{at:i+1,site:e.site,
    resulting:e.values,intervening:e.contact,stock:e.energy,restored:e.refill}]:[]);
  const pending=x.targets.filter(t=>!t.fulfilled&&t!==x.selected&&t!==x.awaiting);
  const needed=r.law.missing;
  const basis={id:r.id,operation:'temporal-coincidence',remaining:needed,marks,
    expected:next.values,at:site.p,extra,energy:next.energy,target:x.location,
    reference:x.report.requirements,pending:pending.map(t=>t.location),provisional:true};
  why.planned=steps.length;
  x.projection={path,next,test,inquiry};
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps,basis:[basis],
    done:[needed],earliest:steps.length,info:marks.map(t=>({in:t.at,test:r.law.test})),
    exposure:marks.length,sideEffects:['time-dependent'],terminal:steps.length===1&&!pending.length,
    revalidated:!!why.rechecked};
}
export function anticipate(x,scene,command,cost){
  if(!move(command.d)||!cost.assess(0,x.report.readings.length+x.tracks.length))return;
  const u=x.projection?.next.d===command.d?x.projection:null;
  const position=u?x.sites.get(u.next.site).p:at(x.pose,unit[command.d],x.pitch);
  return {command,owned:!!u,test:!!u?.test,inquiry:!!u?.inquiry,
    view:{change:'timed-contact',from:x.pose,at:position,
      participants:x.tracks.map(t=>future(t,1,x.policy)??null),
      forecast:u?.variation?null:u?.next.values??x.report.readings,
      ...u?.variation&&{variation:{novel:true,preserved:x.report.variation.preserved,
        previous:[...x.tracks[u.next.contact].outcomes]}},
      stock:u?.next.energy??null,refill:!!u?.next.refill,rival:'independent-trajectory'}};
}
export function reflect(x,before,after,t,cost,options){
  const g=generation(cost,'temporal-return'),out={work:g.stats};
  const seen=sample(after,x.reading,g),actor=after.kinds.get(x.actor);
  if(!seen||actor?.length!==1||!g.spend('comparisons',x.tracks.length+seen.length*2))
    return {...out,status:'unmeasured',stop:'lost-carrier'};
  const p=at(actor[0].p,x.offset),id=key(p),site=x.sites.get(id);
  if(!site?.open)return {...out,status:'unmeasured',stop:'unmapped-displacement'};
  const moved=!coincide(p,x.pose),prior=x.report.readings;
  const displacement=revisit(x,x.pose,t.command.d,p,options,g);
  if(!moved)x.blocked.add(key(x.pose)+'/'+t.command.d);
  const observation={pose:id,pre:mark(prior),post:mark(seen),a:shade(prior),b:shade(seen)};
  const changed=observation.pre!==observation.post||observation.a!==observation.b;
  const measured=x.tracks.map(t=>locate(x,t,after,id,g));
  const paused=!options.tickOnRefusal&&!moved&&measured.some(Boolean)&&
    measured.every((v,i)=>v===x.tracks[i].visible.at(-1));
  if(!paused)x.records.push(observation);
  const current=x.tracks.map((t,i)=>paused?{current:measured[i],paused}:readTrack(x,t,measured[i],id,g,options));
  const conflict=!paused&&current.some((e,i)=>e.conflict||t.view.participants[i]!=null&&
    t.view.participants[i]!==e.current&&!(e.current==null&&t.view.participants[i]===id));
  const stock=monitor(x,before,after,moved?site:null,g);
  x.capacity=x.bar?(stock?.status==='restored'?stock.n:x.capacity??x.bar.last+x.bar.hits):null;
  const landed=coincide(p,t.view.at);
  const restored=stock?.status==='restored';
  const resource=t.view.stock==null||x.bar?.last===t.view.stock;
  const broad=t.view.variation;
  if(broad&&!g.spend('comparisons',broad.previous.length))
    return {...out,status:'unmeasured',stop:'unfunded-comparison'};
  const predicts=broad?observation.b===broad.preserved&&!broad.previous.includes(observation.post):
    seen.every((v,i)=>v===t.view.forecast[i]);
  const match=landed&&!conflict&&predicts&&
    (!t.view.refill||restored);
  const actual={p,seen,changed,stock,displacement,current,conflict};
  x.pose=p;x.report.readings=seen;
  if(changed||displacement||restored||conflict)delete x.failed;
  if(t.owned&&match&&(resource||restored&&stock.n>=t.view.stock)){
    const {next,path}=x.projection;
    if(broad)x.tracks[next.contact].repeated=true;
    else if(changed&&next.changed)x.tracks[next.contact].confirmed=true;
    x.residual=path.slice(1);
    if(!resource)for(const q of x.residual)q.energy+=stock.n-t.view.stock;
  }else delete x.residual;
  delete x.report.variation;
  delete x.opportunity;
  if(t.owned&&landed&&changed&&!conflict&&x.projection.next.changed&&(!match||broad)){
    const v=variation(x,x.projection.next.contact,observation,g,options);
    if(v){
      actual.variation=v;
      x.report.variation=v;
    }
  }
  if(x.awaiting&&!coincide(p,x.awaiting.location)){
    const candidate=x.awaiting,display=sample(after,candidate.example,g);
    const clear=display&&display.every(v=>v===x.background)&&!options.noSettlement;
    actual.release={position:candidate.location,vanished:!!clear};
    delete x.awaiting;
    if(!clear)return {...out,status:'contradicted',actual,stop:'unverified-completion'};
    candidate.fulfilled=true;
  }
  if(coincide(p,x.location)&&seen.every((v,i)=>v===x.report.requirements[i])){
    x.awaiting=x.selected;
    out.revision={tentative:id,remaining:select(x,g,options)};
    delete x.residual;
    if(!out.revision.remaining)return {...out,actual,status:'contradicted',stop:'no-new-obligation'};
  }
  if(g.stats.cuts.length)return {...out,actual,status:'unmeasured',stop:'incomplete-comparison'};
  return {...out,actual,status:match&&resource?'confirmed':'contradicted'};
}

// Share the observed instability with the ordinary spatial model. Stores
// neither a route nor a preferred command. The residual inquiry still
// has to pass that model's projection and arbitration.
export function occupancy(x,h,cost,options,allows){
  if(!h||options.keepTransient||!['project','stationary','lag'].some(k=>allows('encounter',k))||
    options.passive||options.unlinked||x.mode!=='meeting')return;
  const g=generation(cost,'check-stationarity');
  if(!g.spend('inspected',x.sites.size+x.tracks.length*2))return;
  const transient=new Set(),accessible=new Set();
  for(const s of x.sites.values())if(s.open)accessible.add(s.index);
  for(const t of x.tracks){
    const id=t.visible.at(-1);
    if(id&&t.visible.at(-2)&&t.visible.at(-2)!==id)transient.add(id);
  }
  h.occupancy={transient,accessible};
  return {stats:g.stats,transient:transient.size,accessible:accessible.size};
}
