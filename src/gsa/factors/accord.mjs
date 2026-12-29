// A variable is observed in one location and compared with a requirement
// in another. Learn which local operations affect the variable. A repeated
// change can refine the hypothesis or refute all its proposed symmetries.
import {borderDistance} from './geometry.mjs';
import {peerWindows} from './visible-windows.mjs';
import {Transformations,deriveNext,jointEffect,congruent,sameGeometry,inferRole} from './substitution.mjs';
export {Transformations};
import {compareSchedules,keepsOptions,relaxedOrders,supportedOrder,retainOrder,lastService} from './schedules.mjs';
import {References,Reentries,Resumption} from './references-history.mjs';
import {Drift} from './drift.mjs';
import {readings,extend,difference,projectChange,replace} from './variables.mjs';
import {key,move,taxicab,contains,at,unit} from './scene.mjs';
import {carriers,atSite,destination,motif,publicCarrier,relocate} from './carrier.mjs';
import {form,sameSlot} from './orbits.mjs';
import {Rhythm,visible,itineraries,itinerary,atTime,isAt} from './rhythm.mjs';
import {opKey} from './effects.mjs';
import {centerOf} from './figures.mjs';
import {candidates,inspect,cues,predicates} from './instruments.mjs';
import {checkTree,predict} from './induction.mjs';
import {Quantity} from './quantity.mjs';
import {potential} from './supplies.mjs';
import {alternatives,hasRange,onward,reconsider} from './search.mjs';
import {motionModels} from './supports.mjs';
import {ServiceEvidence,forecastServices,checkOrders,investigateView} from './service-study.mjs';

const address=v=>key(v.display.p)+'/'+key(v.target.p);
const site=(s,t)=>s.mapRole?s.mapRole(s.all[t.members[0]]):s.all[t.members[0]];
const same=(x,y)=>x.identity===y.identity&&sameSlot(x,y);
const identity=t=>form(t);
const pulse=(v,k)=>v+'|'+k;
function remember(v,data){
  const current=data.find(x=>same(x,v.target));
  const display=data.find(x=>same(x,v.display));
  if(current&&display)return {...v,target:current,display};
}
function relevant(s,pairs,held){
  const all=readings(s);
  const entries=new Map(pairs.map(v=>[address(v),v]));
  for(const [k,v] of held){
    const active=remember(v,all);
    if(active)entries.set(k,{...active,further:entries.get(k)?.further??v.further});
  }
  return [...entries.values()];
}

// A larger neighbouring component can absorb a coloured fragment of a
// site, even before the fragment itself changes. Recheck the previously
// seen local pattern in the same window.
function patch(s,g,p){
  const x=p[0]-Math.floor((g.w-1)/2),y=p[1]-Math.floor((g.h-1)/2);
  if(x<0||y<0||x+g.w>s.w||y+g.h>s.h)return;
  return s.rows.slice(y,y+g.h).map(t=>t.slice(x,x+g.w).join(',')).join('/');
}
function tokenAt(catalog,s,g,p){
  const name=key(p)+'/'+g.w+'x'+g.h;
  const past=catalog.get(name),visible=patch(s,g,p);
  if(past&&visible===past.visible)return past.token;
  const token=atSite(s,g,p);
  if(token&&visible)catalog.set(name,{visible,token});
  return token;
}
function surround(s,t){
  const [x,y,u,b]=t.bbox;
  const rim=[[x-1,t.p[1]],[u+1,t.p[1]],[t.p[0],y-1],[t.p[0],b+1]];
  const margin=rim.map(p=>s.label(p));
  const bounded=margin.filter(z=>z?.bounded);
  if(bounded.length<2)return;
  const common=bounded.filter(x=>bounded.filter(t=>t.color===x.color).length>2);
  return common[0]?.color;
}
// A former comparison suggests the geometry of the variable and the
// surrounding frame of its counterpart. Test these requirements when
// looking behind an obscuring region. Do not turn a refill into a goal
// just because no better example can be seen yet.
function neutralTarget(memory,s,groups,v){
  for(const g of groups){
    const d=v.target.p.map((x,j)=>Math.round((x-g.center[j])/g.rate));
    const p=at(g.center,d,g.rate);
    const token=atSite(s,g,p);
    if(!token)continue;
    const op=memory.memory.get(pulse('contact/remote',token.structure));
    if(op?.samples>op?.rejected&&inferRole(op))return false;
  }
  return true;
}
function plausible(v,s,memory){
  const prior=[...memory.values()].flat();
  if(prior.length<2)return true;
  const p=profile(v,s,true);
  if(p.scale&&prior.every(q=>q.scale===-p.scale))return false;
  const matched=prior.filter(q=>q.area===p.area&&q.hues===p.hues&&q.targetHues===p.targetHues);
  if(!matched.length)return false;
  if(matched.every(q=>q.shared)&&!p.shared){
    const rim=t=>{
      const [x,y,u,b]=t.bbox;
      const edges=[[x-1,t.p[1]],[u+1,t.p[1]],[t.p[0],y-1],[t.p[0],b+1]];
      const colors=edges.map(z=>s.label(z)?.color);
      return colors.find(c=>c!=null&&colors.filter(k=>k===c).length>=3);
    };
    const left=rim(v.display);
    if(left==null||left!==rim(v.target))return false;
  }
  if(matched.every(q=>q.side===-1)&&p.side===1)return false;
  return true;
}
function profile(v,s,retain){
  const scale=Math.sign(v.display.scale-v.target.scale);
  const edge=borderDistance(s);
  const side=Math.sign(edge(v.display)-edge(v.target));
  const scope=t=>s.objects.some(u=>u.bounded&&!t.members.includes(u.i)&&
    contains(u.bbox,[t.bbox[0],t.bbox[1]])&&contains(u.bbox,[t.bbox[2],t.bbox[3]]));
  const h=retain?surround(s,v.display):undefined,other=retain?surround(s,v.target):undefined;
  return {shared:h!=null&&other===h,surround:other,scale,side,area:v.display.a*v.display.b,hues:v.display.palette.split(',').length,
    framed:scope(v.target),supported:scope(v.display),targetHues:v.target.palette.split(',').length};
}
function evidence(history,current){
  if(!history)return 0;
  return history.reduce((v,h)=>v+compatibility(h,current),0)/history.length;
}
function compatibility(old,current){
  const continuity=old.surround==null?0:old.surround===current.surround?1:-1;
  return 2*continuity-2*Number(old.shared!==current.shared)-3*Number(old.framed!==current.framed)-Number(old.supported!==current.supported)-
    Number(old.targetHues!==current.targetHues)-2*Number(old.area!==current.area)-2*Number(old.hues!==current.hues)+
    Number(old.side===current.side)+.1*Math.sign(current.area-old.area)+Number(current.scale===old.scale)-
    Number(old.side!==current.side)-Number(old.scale!==current.scale);
}
function localStimulus(s,c,groups,event,catalog){
  const bindings=[];
  if(c.p){
    const t=s.label(c.p);
    if(t?.bounded){
      const form=motif([t,...t.encloses]);
      if(form)bindings.push({p:c.p,item:form,role:'point',scale:t.scale});
    }
  }else if(move(c.d)){
    for(const group of groups){
      const p=destination(group,event.delta);
      if(!p||taxicab(p,group.center)!==group.rate)continue;
      const prior=tokenAt(catalog,s,group,p);
      const routes=group.timed??[];
      const arrival=routes.filter(t=>isAt(t,p,1));
      const item=arrival.length===1?arrival[0].mark:prior&&!itinerary(routes,p,prior)?prior:undefined;
      if(item)bindings.push({p,item,role:'contact',group,scale:group.rate});
    }
  }
  return bindings;
}
const atSlot=(t,r)=>contains(t.bbox,r.p)||taxicab(t.p,r.p)<=r.scale;
const kind=(a,r)=>atSlot(a.display,r)?'direct':atSlot(a.target,r)?'opposite':'remote';

const routePrice=.12;
export function pureArrival(r){
  return r.kind==='arrival'&&r.aligned&&!r.contacts.length&&!r.provisions.length;
}
export class Accord{
  laws=new Transformations();
  certified=new Map();
  contributors=new Set();
  drift=new Drift();
  constructor(options={},ranker){
    this.options=options;
    this.retain=options.recruit&&!options.noRim;
    this.ranker=ranker&&checkTree(ranker,predicates);
    this.boundary();
  }
  boundary(){
    if(this.options.serviceTests){this.service=new ServiceEvidence();this.serviceTime=0}
    if(this.options.noCarryLaw){
      this.laws=new Transformations();
      this.certified.clear();
      this.contributors.clear();
      this.drift=new Drift();
    }
    if(this.options.uncoverTests)this.reentries=new Reentries();
    if(this.options.resumeTests)this.resumption=new Resumption();
    if(this.options.versions)this.references=new References(this.options.windows,this.options.safeViews,this.options.acquisitionTests);
    if(this.options.timed)this.clock=new Rhythm();
    if(!this.options.noAmount)this.quantity=new Quantity();
    this.positions=new Map();this.scheduleTests=new Set();this.order=this.queued=undefined;
    this.rejected=new Set();this.depots=new Map();
    this.catalog=new Map();this.held=new Map();this.shapes=new Map();this.anchors=new Map();this.reached=new Map();
    this.previous=undefined;this.denied=new Set();this.offers=undefined;
  }
  restore(){
    if(this.service){this.service=new ServiceEvidence();this.serviceTime=0}
    this.references?.interrupt();
    if(this.options.resumeTests)this.resumption=new Resumption();
    if(this.options.uncoverTests)this.reentries=new Reentries();
    if(this.options.timed)this.clock=new Rhythm();
    this.quantity?.clear();this.catalog.clear();this.held.clear();this.anchors.clear();this.reached.clear();this.previous=undefined;this.offers=undefined;this.order=this.queued=undefined;
  }
  prepare(raw,bodies,s=raw,atlas,live){
    if(!this.options.noAperture){
      atlas?.measure(raw);
      if(s!==raw)atlas?.measure(s);
    }
    const groups=live??carriers(bodies,this.shapes);
    if(this.clock){
      if(this.clock.tick<0)this.clock.observe(visible(raw),undefined,raw.observation);
      for(const g of groups)g.timed=itineraries(this.clock,g,this.options);
    }
    if(atlas?.active)this.references?.vistas?.snapshot(raw,groups);
    let pairs=candidates(s);
    if(this.certified.size){
      if(!this.options.noVariants)pairs=extend(s,pairs,this.held);
      if(atlas?.active&&!this.options.noSupportFilter)pairs=pairs.filter(v=>plausible(v,s,this.certified));
      if(atlas?.active&&!this.options.noFunctionalTarget){
        const entries=pairs.filter(v=>neutralTarget(this.laws,s,groups,v));
        if(entries.length)pairs=entries;
      }
      for(const v of pairs){
        if(!s.remembered?.(v.target)){
          const k=address(v);
          this.positions.set(k,1+(this.positions.get(k)??0));
        }
      }
      const support=v=>atlas?.active&&!this.options.noFunctionalTarget?Math.log2(1+Math.min(10,this.positions.get(address(v))??0)):0;
      const affinity=v=>support(v)+Math.max(...[...this.certified.values()].map(h=>evidence(h,profile(v,s,this.retain))))-
        (v.uncertain ? .25 : 0)+.5*Number(this.held.has(address(v)));
      const top=Math.max(...pairs.map(affinity));
      const related=this.options.timed&&!this.options.noReserve?
        pairs.filter(v=>affinity(v)>=top-.75):[];
      pairs=pairs.filter(v=>affinity(v)>=top||this.held.has(address(v)));
      for(const v of pairs){
        v.further=related.filter(x=>x!==v&&same(x.display,v.display)&&
          key(x.target.p)!==key(v.target.p)&&x.target.mass===v.target.mass&&
          surround(s,x.target)!=null&&surround(s,x.target)===surround(s,v.target))
          .map(x=>x.target.p);
      }
    }
    let list=relevant(s,pairs,this.held);
    if(atlas?.active&&!this.options.noSupportFilter)list=list.filter(v=>plausible(v,s,this.certified));
    if(atlas?.active&&!this.options.noFunctionalTarget){
      const max=Math.max(...list.map(v=>v.display.a*v.display.b));
      list=list.filter(v=>!list.some(z=>v!==z&&z.display.a*z.display.b===max&&
        z.display.a*z.display.b>v.display.a*v.display.b&&contains(z.display.bbox,v.display.p)&&contains(z.target.bbox,v.target.p)));
    }
    for(const t of list){
      t.recalled=s.remembered?.(t.target);
      if(this.references)t.reference=this.references.inspect(raw,t,groups);
      if(atlas&&this.certified.size&&!s.remembered?.(t.display))atlas.mark(t,raw);
    }
    return this.offers={list,groups};
  }

  // Evidence for a satisfied condition and evidence for the mechanism
  // that established it have independent lifetimes. Ask about the goal
  // only while the current observation still supports the comparison.
  satisfaction(v){
    if(!v.alike)return;
    if(v.reference?.compatible===false)return;
    const proof=this.reached.get(address(v));
    if(proof?.match&&(proof.match!==identity(v.display)||proof.match!==identity(v.target)))return;
    return proof;
  }
  offer(e,raw,menu,left,original,plans,field){
    const s=field?.scene??raw,bodies=field?.bodies??original;
    const {list,groups:direct}=this.prepare(raw,original,s,e.surface,field?.live);
    if(this.queued){
      const {prior,group,proposal,d,amount,seen,ref}=this.queued;
      this.queued=undefined;
      const found=relocate(group,direct);
      this.order=found?retainOrder(prior,proposal,d,t=>key(t.p)===key(found)&&
        seen.includes(t.property)&&amount===t.amount,ref):undefined;
      if(this.order)this.order.recovered=(prior?.recovered??0)+1;
    }
    const groups=field?.groups()??direct;
    if(!list.length||!this.laws.memory.size||!groups.length||!menu.some(move))return;
    const satisfied=list.filter(v=>this.satisfaction(v));
    const objectives=satisfied.length?satisfied:list;
    const proposals=[],projected=new Map();
    for(const [law,rule]of this.laws.memory){
      if(!law.startsWith('contact/')||rule.mode==='paint')continue;
      const prior=this.certified.has(law);
      for(const v of objectives){
        if(v.alike&&!this.satisfaction(v))continue;
        if(!prior&&!this.held.has(address(v)))continue;
        for(const group of groups){
          const cells=possibilities(s,group,law,v,this.anchors,this.catalog,this.laws,this.options);
          if(![...cells.values()].some(x=>x.item===law)&&!(prior&&this.options.recruit))continue;
          for(const [x,t] of cells)if(this.denied.has(t.item+'@'+x))cells.delete(x);
          if(!cells.size)continue;
          const reading=this.quantity?.current;
          const active=reading&&reading.tests>=2&&reading.variety>=2;
          if(v.alike&&!active&&!v.uncertain)continue;
          const refills=new Map();
          if(active){
            for(const [k,site] of potential(s,reading,group)){
              if(!site.same||cells.has(k)||this.rejected.has(k))continue;
              if(atSlot(v.display,{p:site.p,scale:group.rate})||atSlot(v.target,{p:site.p,scale:group.rate}))continue;
              refills.set(k,{...site,index:refills.size});
              if(refills.size>=8)break;
            }
          }
          // Rival explanations can ask the identical question. Simulate
          // it once, but keep the source and weight of each argument.
          const shared=this.options.recruit&&!this.options.isolateProperties;
          const claim=shared&&list.indexOf(v)+'/'+group.i;
          const simulate=()=>compose(this.laws,s,e,v,law,rule,cells,group,bodies,menu,left,this.options,
            refills.size?reading:undefined,refills);
          if(shared&&!projected.has(claim))projected.set(claim,simulate());
          const raw=shared?projected.get(claim):simulate();
          if(!raw)continue;
          const best={...raw,calculation:{...raw.calculation,law,ref:rule.last}};
          if(this.options.correspondenceTests&&s.original){
            const publicGroup=publicCarrier(group,direct);
            if(!publicGroup)continue;
            best.group=publicGroup;
            best.calculation.correspondence={members:group.parts.length,
              shifted:group.parts.filter((t,i)=>t.i!==publicGroup.parts[i].i).length};
          }
          if(prior)best.utility+=.45+evidence(this.certified.get(law),profile(v,s,this.retain))*.2;
          if(v.uncertain)best.utility-=.07;
          if(satisfied.length)best.utility+=.6;
          const condition=this.satisfaction(v);
          if(condition?.match)best.calculation.observed=condition;
          best.calculation.beneficiary=prior;
          best.calculation.support=rule.samples;
          best.calculation.rejections=rule.rejected;
          if(this.ranker){
            const {p}=best.calculation;
            const proof=[];
            const contact=[{group,p,site:cells.get(key(p)),scale:group.rate}];
            const indication=cues(s,v,best.command,contact);
            const score=predict(this.ranker,indication,proof,predicates);
            best.calculation.comparison={score,proof,indication};
          }
          if(e.surface?.active&&!this.options.noPreferAction){
            if(best.calculation.kind==='arrival')best.utility+=1.5;
            else if(best.calculation.kind==='agreement'||best.calculation.kind==='response')
              best.utility+=best.calculation.contacts[0]?.assumed ? .8 : 1.8;
            else if(best.calculation.kind==='quantity'&&reading?.remaining<reading?.capacity/2)
              best.utility+=1.3;
          }
          this.reentries?.add(best,s,routePrice);
          proposals.push(best);
        }
      }
    }
    if(this.options.detourTests)this.references?.weigh(proposals,routePrice);
    if(this.options.scheduleTests)priceDeliveries(proposals,this.scheduleTests,left,this.options.receiverTests,this.options.reserveTests,this.options.reverseTests,this.options.continuityTests);
    // A prediction about which reference will be affected can distinguish
    // competing references. It never selects a direction on its own.
    for(const plan of proposals){
      if(this.service){
        const r=plan.calculation;
        if(r.schedule)r.orderTest=checkOrders(r.schedule,r.schedule.shared,left);
        const inspection=investigateView(plan.slot,r.detour,left);
        if(inspection)r.missingView=inspection;
      }
      this.resumption?.weigh(plan,routePrice);
      if(this.options.acquisitionTests)this.references?.share(plan,raw,routePrice,e.surface?.active?e.surface.shade:undefined);
      if(this.ranker){
        const m=plan.calculation.comparison;
        const votes=proposals.reduce((n,t)=>n+Math.sign(m.score-t.calculation.comparison.score),0);
        m.contribution=.15*votes/proposals.length;
        plan.utility+=m.contribution;
      }
      const past=this.previous;
      if(past?.id===plan.calculation.id&&past.target===plan.calculation.want&&past.next===plan.command.d){
        plan.utility+=.2;
        plan.calculation.continuation=past.ref;
      }
      // Experimental withdrawal of the final trip only. Keep all
      // public readings, preparation and outstanding supply proposals.
      if(this.options.hideArrival&&pureArrival(plan.calculation))continue;
      plans.push(plan);
    }
  }
  observe(e,p,n,event,credit,ref){
    if(!this.offers)return;
    const {list,groups}=this.offers;
    const {s,c}=p;
    if(!credit)this.references?.move(p,event,ref,groups);
    const facets=this.references?.compare(p.plan,n,event,ref,credit,e.surface?.active?e.surface.shade:undefined);
    const consumption=this.quantity?.observe(event,ref);
    const uptake=p.plan.calculation?.uptake;
    if(uptake&&consumption){
      const id=key(uptake);
      const arrived=groups.some(g=>key(destination(g,event.delta)??[-1,-1])===id);
      consumption.proposed=uptake;
      consumption.arrived=arrived;
      if(arrived&&consumption.filled)this.depots.set(id,ref);
      else if(arrived&&consumption.hit)this.rejected.add(id);
    }
    if(credit){
      const granted=[];
      for(const v of list){
        if(!v.alike)continue;
        const evidence=this.satisfaction(v);
        // Entering successfully cannot certify an unobserved cause.
        if(!evidence?.law)continue;
        const q=centerOf(s,v.target);
        const near=c.p?contains(v.target.bbox,c.p):move(c.d)&&groups.some(g=>
          taxicab(at(g.center,unit[c.d],g.rate*g.sign[+!!unit[c.d][1]]),q)<=g.rate/2);
        if(near){
          const saved=this.certified.get(evidence.law)??[];
          saved.push(profile(v,s,this.retain));
          this.certified.set(evidence.law,saved);
          if(move(c.d)&&this.options.timed)for(const g of groups){
            if(taxicab(at(g.center,unit[c.d],g.rate*g.sign[+!!unit[c.d][1]]),q)<=g.rate/2)
              for(const part of g.parts)this.contributors.add(part.shape);
          }
          granted.push(evidence.ref);
        }
      }
      if(granted.length||facets)return {granted,...facets&&{facets}};
      return;
    }
    if(this.clock){
      const blocked=move(c.d)&&!event.delta.pairs.length;
      this.clock.resolve(visible(n),opKey(c),ref,blocked,this.options);
    }
    const masked=e.surface?.active&&!this.options.noInterval?e.surface.shade:undefined;
    const push=this.options.noDrift?[]:this.drift.observe(s,groups,c,event,ref,masked);
    const causes=localStimulus(s,c,groups,event,this.catalog);
    if(!this.options.noAperture)e.surface?.measure(n);
    const affected=inspect(n,readings(n),this.options.recruit&&!this.options.noConserve),learned=[];
    const carried=new Set();
    const serviceEvidence=[];
    if(this.service)this.serviceTime++;
    let attained;
    for(const v of list){
      // The display must actually change. Its agreement with an
      // occluded requirement remains conditional on that requirement.
      const observed=affected(v);
      const x=observed??(v.recalled?inspect(n,[...readings(n),v.target],true)(v):undefined);
      if(this.service&&groups.length&&causes.length<=1){
        const group=causes[0]?.group??(groups.length===1?groups[0]:undefined);
        const after=x?.after??readings(n).find(t=>same(t,v.display));
        if(group&&after){
          const origin=group.center;
          const end=destination(group,event.delta)??(group.parts.every(t=>event.delta.fixed.has(t.signature))?origin:undefined);
          const point=causes[0]?.p??(this.anchors.has(key(origin))?origin:undefined);
          if(end&&point){
            const identity=group.parts.map(t=>t.kind).sort().join('|');
            const proof=this.service.note(v,after,identity,key(origin),key(end),key(point),ref,this.serviceTime,
              !!observed||readings(n).some(t=>same(t,v.target)));
            if(proof)serviceEvidence.push(proof);
          }
        }
      }
      if(!x)continue;
      const k=address(v);
      const next={...v,display:x.after,alike:x.acquired};
      this.held.set(k,next);
      if(!x.acquired)this.reached.delete(k);
      if(causes.length!==1){
        if(this.options.attainment&&x.acquired&&!v.alike){
          const intention=p.plan.calculation;
          if(intention?.id===k&&intention.want===identity(x.after)){
            attained={ref,id:k,match:identity(x.after),conditional:!observed,
              ...!observed&&{references:v.recalled.refs}};
            this.reached.set(k,attained);
          }
        }
        continue;
      }
      const r=causes[0];
      const relation=kind(v,r),law=pulse(r.role+'/'+relation,r.item.structure);
      const mark=law+'@'+key(x.was.p)+'/'+x.was.identity;
      let rule=this.laws.memory.get(law);
      if(!carried.has(mark)){
        carried.add(mark);
        rule=this.laws.add(law,x.was,x.after,ref);
      }
      if(x.acquired){
        if(observed)rule.acquired++;
        this.reached.set(k,{law,ref,conditional:!observed});
        const {target}=v;
        const id=key(target.p)+'/'+target.identity;
        if(observed&&!e.agreements.has(id))e.agreements.set(id,{original:x.was,updated:x.after,target,ref,against:0});
      }
      if(r.role==='contact'){
        this.anchors.set(key(r.p),{p:r.p,law,item:r.item,ref});
      }
      learned.push({id:k,law,ref,...v.recalled&&{recalled:v.recalled,conditional:!observed},op:[...rule.possible.keys()],agrees:x.acquired,from:x.was.identity,to:x.after.identity});
    }
    const resumption=this.resumption?.observe(p,event,ref,facets);
    const activation=this.reentries?.observe(p,n,event,ref);
    const forecast=p.plan.calculation;
    if(this.options.continuityTests){
      const position=forecast&&destination(p.plan.group,event.delta);
      const seen=forecast&&figureAt(n,p.plan.slot).map(identity);
      const amount=this.quantity?.read(n);
      const prior=this.order;
      this.order=position?retainOrder(prior,forecast.schedule,c.d,t=>
        key(t.p)===key(position)&&seen.includes(t.property)&&amount===t.amount,ref):undefined;
      if(this.options.registrationTests&&forecast&&!position&&(prior||forecast.schedule))
        this.queued={prior,group:p.plan.group,proposal:forecast.schedule,d:c.d,amount,seen,ref};
      if((prior||forecast?.schedule)&&consumption){
        const trial=prior?.trial??forecast?.schedule?.results.find(t=>t.commands?.[0]===c.d);
        const j=prior?.at??0,expected=trial?.forecast?.[j];
        consumption.order={index:j,agreed:!!this.order,deferred:!!this.queued,observed:amount,
          recovered:prior?.recovered??0,
          ...expected&&{command:trial.commands[j]===c.d,
            pose:!!position&&key(expected.p)===key(position),setting:!!seen?.includes(expected.property),
            supply:amount===expected.amount}};
      }
    }
    this.previous=undefined;
    if(this.options.recruit&&!this.options.noCourse&&forecast&&p.plan.route?.length>1){
      const p1=destination(p.plan.group,event.delta);
      const ok=p1&&key(p1)===key(forecast.next);
      if(ok&&figureAt(n,p.plan.slot).some(t=>forecast.expected.includes(identity(t))))
        this.previous={ref,id:forecast.id,next:p.plan.route[1],target:forecast.want,
          ...this.options.resimulate&&{tail:p.plan.route.slice(1)}};
    }
    if(forecast?.contact){
      const result=learned.find(x=>x.law===forecast.contact&&x.id===forecast.id);
      if(!result&&causes.length===0){
        const blocked=groups.some(g=>g.parts.every(t=>event.delta.fixed.has(t.signature)));
        if(blocked)this.denied.add(forecast.contact+'@'+key(forecast.p));
      }
      if(!result&&causes.some(t=>key(t.p)===key(forecast.p))&&
         figureAt(n,p.plan.slot).some(t=>same(t,p.plan.slot.display))){
        const rule=this.laws.memory.get(forecast.contact);
        if(rule)rule.rejected++;
        this.denied.add(forecast.contact+'@'+key(forecast.p));
      }
    }
    return resumption||activation||attained||learned.length||consumption||push.length||facets||serviceEvidence.length?{...serviceEvidence.length&&{serviceEvidence},...resumption&&{resumption},...activation&&{activation},...facets&&{facets},...attained&&{attained},...push.length&&{push},...learned.length&&{learned},consumption}:undefined;
  }
}


function recruit(cells,v,choices){
  const occupied=new Set([...cells.values()].map(t=>t.role));
  const span=choices.filter(t=>t.itemToken&&Math.min(t.itemToken.a,t.itemToken.b)>1);
  for(const t of span){
    if(t.role)continue;
    const token=t.itemToken;
    if(!token.hollow)continue;
    const wantsRewrite=!congruent(v.display,v.target);
    if(wantsRewrite&&!occupied.has('rewrite'))t.role='rewrite';
    else if(!occupied.has('orient')&&!sameGeometry(v.display,v.target))t.role='orient';
    else continue;
    cells.set(key(t.p),t);
  }
  for(const t of cells.values())t.complement=[...cells.values()].some(m=>m.role==='orient');
}

function possibilities(s,group,law,v,anchors,catalog,memory,options){
  const shift=difference(v.display,v.target);
  const cells=new Map(),seen=new Set(),novel=[];
  const add=(p,local)=>{
    if(seen.has(key(p)))return;
    seen.add(key(p));
    const token=local?.item??tokenAt(catalog,s,group,p);
    if(!token)return;
    const item=pulse('contact/'+kind(v,{p,scale:group.rate}),token.structure);
    const operator=memory.memory.get(item);
    if(options.recruit){
      if(options.isolateProperties&&item!==law)return;
      if(kind(v,{p,scale:group.rate})!=='remote')return;
      const colors=token.objects?.map(x=>x.color)??[];
      const paint=shift&&shift.every(t=>colors.includes(t));
      const role=inferRole(operator)??(paint?'paint':undefined);
      const rhythm=itinerary(group.timed??[],p,token);
      const slot={item,p,local:!!local,operator,role,itemToken:token,rhythm};
      if(role)cells.set(key(p),slot);
      else novel.push(slot);
      return;
    }
    if(item!==law){
      if(options.isolateProperties)return;
      if(!shift||operator&&operator.mode!=='paint')return;
      if(!operator&&!shift.every(t=>token.objects?.some(x=>x.color===t)))return;
    }
    cells.set(key(p),{item,p,local:!!local,operator,shift});
  };
  const {center,rate}=group;
  const old=anchors.get(key(center));
  for(const track of group.timed??[])if(track.hidden)add(track.p,{item:track.mark});
  if(old&&!(group.timed??[]).some(t=>t.mark.structure===old.item.structure))add(center,old);
  for(const t of s.objects){
    if(t.scale>Math.max(group.w,group.h)||group.parts.includes(t))continue;
    const delta=t.p.map((x,j)=>Math.round((x-center[j])/rate));
    if(!delta.some(Boolean))continue;
    add(at(center,delta,rate));
  }
  if(options.recruit)recruit(cells,v,options.noNovel?[]:novel);
  if(s.original&&!options.noUnlocated&&[...memory.memory.values()].some(rule=>inferRole(rule)==='orient')){
    // A concrete witness for the complementary operation in another
    // configuration makes it worthwhile to protect the shape, even
    // when the intervention site is still outside the visible field.
    for(const x of cells.values())x.complement=true;
  }
  return cells;
}
// Solve a relaxed problem before spending the search budget on physical
// details. Include every symbolic prerequisite and ignore walls, stores
// and interruptions. Repetition of the same point may require a return.
function guide(start,tools,step,wanted,goal,pose,rate){
  const queue=[start],known=new Map([[identity(start),0]]),links=new Map(),limit=64;
  for(const x of queue){
    if(queue.length>=limit)break;
    const id=identity(x);
    if(id===wanted)continue;
    const list=[];
    for(const t of tools){
      const z=step(t,x);
      if(!z?.x)continue;
      const next=identity(z.x);
      if(!known.has(next)){known.set(next,queue.length);queue.push(z.x)}
      list.push({p:t.p,to:next,later:Infinity});
    }
    links.set(id,list);
  }
  const dist=(u,v)=>taxicab(u,v)/rate;
  function remaining(p,id){
    if(id===wanted)return dist(p,goal);
    const use=links.get(id);
    if(!use?.length)return Infinity;
    let n=Infinity;
    for(const t of use){
      if(t.later>=n)continue;
      const route=dist(p,t.p)||2;
      n=Math.min(n,t.later+route);
    }
    return n;
  }
  for(let iter=0;iter<queue.length;iter++){
    let change=false;
    for(const choices of links.values())for(const q of choices){
      const n=remaining(q.p,q.to);
      if(n<q.later){q.later=n;change=true}
    }
    if(!change)break;
  }
  return t=>{
    const value=t.x?remaining(pose(t.p),identity(t.x)):0;
    return Number.isFinite(value)?value:0;
  };
}
function compose(memory,s,e,v,law,rule,cells,group,bodies,menu,left,options,budget,refills){
  const goal=centerOf(s,v.target),want=identity(v.target);
  const {rate,center,pose}=group;
  const q=at(center,goal.map((x,j)=>Math.round((x-center[j])/rate)),rate);
  const {phase,find,changing}=atTime(cells);
  const start={time:0,p:bodies.map(r=>r.t.p),x:v.display,rushed:false,hits:0,used:0,amount:budget?.remaining};
  const keyOf=({p,x,used,rushed,time})=>phase(time)+'/'+Number(rushed)+'#'+key(pose(p))+'#'+(x?identity(x):'?')+'#'+used;
  const drift=e.accord.drift.projector(s,group);
  const model=motionModels(e,s,bodies,options)[0];
  const transitions=new Map(),moves=new Map();
  const step=(marker,x)=>{
    const id=marker.item+';'+identity(x);
    if(!transitions.has(id))transitions.set(id,deriveNext(memory,marker,x,v.target,options));
    return transitions.get(id);
  };
  const project=(places,d)=>{
    const id=places.map(key).join(";")+'/'+d;
    if(moves.has(id))return moves.get(id);
    const result=simulate(places,d);
    moves.set(id,result);
    return result;
  };
  const simulate=(places,d)=>{
    const edge=model.project(places,d);
    if(!edge||!group.consistent(edge.state))return;
    let p=pose(edge.state);
    if(key(p)===key(pose(places)))return;
    const push=drift(p);
    if(push){
      for(const i of group.members)edge.state[i]=at(edge.state[i],[push.to[0]-p[0],push.to[1]-p[1]]);
      p=push.to;
    }
    return {edge,p,push};
  };
  const advance=(state,d,apply=step)=>{
    if(!state.x&&!budget||state.amount===0)return;
    const motion=project(state.p,d);
    if(!motion)return;
    const {edge,p,push}=motion;
    const time=state.time+1;
    const marker=find(p,time);
    if(marker===null)return;
    let x=state.x,choices,unseen,method,related;
    if(marker){
      if(!x||v.alike)return;
      if(options.recruit){
        const r=apply(marker,x);
        if(!r?.x)return;
        ({x,choices,unseen,method,related}=r);
      }else{
        choices=marker.operator?projectChange(marker.operator,x,v.target,memory):[];
        unseen=!choices.length;
        if(unseen&&marker.item!==law){
          const paint=difference(x,v.target);
          if(!paint)return;
          x=replace(x,paint);
        }else if(unseen&&marker.operator?.mode==='rewrite'){
          const paint=difference(x,v.target);
          x=paint?replace(v.target,[paint[1],paint[0]]):v.target;
        }else x=choices.length===1?choices[0]:undefined;
      }
    }
    let used=state.used,amount,deposit;
    if(budget){
      amount=state.amount-1;
      const candidate=refills.get(key(p));
      if(options.strictBoundary&&candidate&&!(used&(1<<candidate.index))&&state.amount===1)return;
      if(candidate&&!(used&(1<<candidate.index))){
        used|=1<<candidate.index;
        amount=budget.capacity;
        deposit=p;
      }
    }
    const hits=state.hits+Number(!!marker);
    const urgent=!options.noMargin&&!!deposit&&state.amount===1;
    // A consumable spent before trying an unexplained interaction is
    // unavailable if that interaction has to be repeated. Price one
    // possible departure and return. Never prohibit the reverse order.
    const exposed=!!(options.flexible&&unseen&&state.used&&!state.hits);
    const risk=edge.risk+(urgent ? 4 : deposit ? .3 : 0)+(exposed?2:0);
    return {state:{p:edge.state,time,x,hits,used,amount,rushed:state.rushed||urgent},risk,exposed,
      p,marker,choices,unseen,method,related,deposit,push};
  };
  // An intermediate satisfaction may leave an impossible continuation.
  // Check the remaining range by projecting ordinary movement from there
  // to an unspent supply or another requirement. This is a lower bound:
  // changing a property again may require additional motion.
  const reserve=v.further?.length&&budget&&!options.noReserve;
  let exits;
  const sufficient=t=>{
    if(!reserve)return true;
    if(!exits){
      exits=onward(t.p,places=>menu.filter(move).flatMap(d=>{
        const y=project(places,d);
        return y?[y.edge.state]:[];
      }),places=>key(pose(places)),places=>{
        const p=pose(places),store=refills.get(key(p)),routes=[];
        if(store)routes.push({p,mask:1<<store.index});
        if(v.further.some(z=>taxicab(z,p)<rate/2))routes.push({p,mask:0});
        return routes;
      },budget.capacity);
    }
    return hasRange(exits,t.used,t.amount);
  };
  const arrival=t=>(t.x?identity(t.x)===want:!!t.hits)&&key(pose(t.p))===key(q);
  const goals=[
    {holds:t=>arrival(t)&&sufficient(t),worth:()=>3.8},
    {holds:t=>t.x&&identity(t.x)===want&&t.hits,worth:()=>2.8},
    {holds:t=>t.hits>0,worth:()=>2.2},
    {holds:t=>t.used,worth:()=>2.4}
  ].map((g,i)=>({...g,i,charge:(cost,risk)=>routePrice*Math.log2(1+cost)+routePrice*risk}));
  const operations=menu.filter(move).map(d=>({command:{d},project:state=>advance(state,d)}));
  const directed=options.recruit&&!options.noGuide;
  const estimate=()=>guide(v.display,[...cells.values()],step,want,q,pose,rate);
  const dominates=(a,b)=>a.cost<=b.cost&&a.risk<=b.risk&&
    keepsOptions(a.state,b.state);
  const identify=t=>phase(t.time)+'/'+t.p.map(key).join(';')+'#'+(t.x?identity(t.x):'?');
  const cost={remaining:left,avoid:op=>e.tried.get(String(op.command.d))>0};
  const fast=directed&&changing.length&&!options.noEstimate&&!options.noUrgency;
  const search=()=>alternatives(start,operations,goals,{identify:keyOf,limit:options.recruit&&!options.noWidth?6000:1800,...cost});
  let run=fast?{paths:[],expanded:0}:search();
  if(directed&&!run.paths.some(t=>t.goal.i===0)){
    const more=alternatives(start,operations,goals,{identify,limit:10000,...cost,
      estimate:options.noEstimate?undefined:estimate(),dominates,complete:goals[0].holds});
    more.guided=!options.noEstimate;
    more.expanded+=run.expanded;
    if(more.paths.some(t=>t.goal.i===0))run=more;
    else if(fast){run=search();run.expanded+=more.expanded}
    else run.expanded=more.expanded;
  }
  const past=e.accord.previous;
  let check;
  if(past?.tail&&past.id===address(v)&&past.target===want){
    const commands=past.tail.map(d=>({d}));
    const trial=reconsider(run,start,operations,goals[0],commands,{...cost,key:t=>t.d});
    check={...trial,ref:past.ref};
  }
  // Re-evaluate every step after the other demands have disappeared.
  // Reuse the whole order only if public motion, the setting and
  // available supply still agree, and the local solver scores it higher.
  let resumed;
  const tail=options.continuityTests&&budget&&lastService(e.accord.order,address(v));
  if(tail){
    const page=menu.filter(move).map(d=>({command:{d},project:state=>{
      const t=tail.forecast[state.time];
      if(!t)return;
      // A useful transformation may operate on the old shape before
      // changing its family. Check measured laws independently of
      // immediate compatibility with the last target.
      const next=advance(state,d,(marker,x)=>options.indirectOrderTests?
        deriveNext(memory,marker,x,v.target,options,true):jointEffect(memory,marker,x,[v.target],options));
      if(!next?.state.x||next.unseen||key(next.p)!==key(t.p)||identity(next.state.x)!==t.property||
          next.state.amount!==t.amount)return;
      return next;
    }}));
    const trial=reconsider(run,start,page,goals[0],tail.commands.map(d=>({d})),{...cost,key:t=>t.d});
    resumed={...trial,origin:tail.origin,offset:tail.offset};
  }
  const take=i=>run.paths.find(x=>x.goal.i===i);
  const stepwise=e.surface?.active&&!options.noPreferAction;
  const short=take(2);
  const supply=budget?take(3):undefined;
  const urgent=supply&&(!short||short.path.length+2>=budget.remaining||
    budget.remaining<budget.capacity/3||short.path.length>supply.path.length+budget.remaining*.6);
  const chosen=stepwise?take(0)??(urgent?supply:short)??take(1)??supply:
    take(0)??supply??take(1)??short;
  if(!chosen)return;
  const {path,goal:purpose}=chosen;
  const trace=path.map(t=>t.edge),first=trace[0];
  const act=trace.find(x=>x.marker);
  const stop=trace.find(x=>x.deposit);
  if(!act&&!stop&&!(v.alike&&purpose.i===0))return;
  if(v.alike&&act)return;
  const projection=first.state.p;
  const subject=site(s,v.display),required=site(s,v.target);
  const calculation={id:address(v),...check&&{check},...resumed&&{resumed},...chosen.verifiedPrefix&&{reused:true},
    ...trace.some(t=>t.exposed)&&{exposure:trace.findIndex(t=>t.exposed)+1},
    ...run.guided&&{guided:true},ref:rule.last,display:v.display.p,target:v.target.p,
    ...changing.length&&{orbits:changing.map(x=>({law:x.item,locations:x.rhythm.locations,
      ref:x.rhythm.ref,support:x.rhythm.support,hidden:x.rhythm.hidden}))},
    ...reserve&&{further:v.further,exits,remaining:trace.at(-1).state.amount,spent:trace.at(-1).state.used},
    ...v.recalled&&{recalled:v.recalled},
    before:identity(v.display),want,p:act?.p??stop?.deposit??q,law,length:path.length,
    next:first.p,station:act?.p,heading:pose(start.p),
    kind:['arrival','agreement','response','quantity'][purpose.i],
    unresolved:trace.some(x=>x.unseen||!x.state.x),
    speculative:trace.some(x=>x.unseen||!x.state.x||x.deposit||x.push),
    aligned:v.alike,arrival:q,
    shifts:trace.flatMap((t,j)=>t.push?[{after:j+1,...t.push}]:[]),
    rushed:trace.at(-1).state.rushed,budget,uptake:first.deposit,
    provisions:trace.flatMap((v,j)=>v.deposit?[{p:v.deposit,after:j+1}]:[]),
    contacts:trace.flatMap((t,j)=>t.marker?[{after:j+1,effect:t.choices.map(identity),law:t.marker.item,meeting:t.marker.rhythm&&t.p,method:t.method,role:t.marker.role,
      ...options.recruit&&{ref:t.marker.operator?.last,related:t.related,assumed:!t.marker.operator}}]:[]),
    ...first.marker?{contact:first.marker.item,expected:first.choices.map(identity)}:{expected:[identity(v.display)]}};
  if(options.serviceTests){
    const known=[...new Set([...cells.values()].map(t=>t.operator).filter(Boolean))];
    const routes=[chosen,...run.paths.filter(t=>t!==chosen)].slice(0,12).map(t=>t.path.map(h=>h.edge));
    calculation.services=forecastServices({v,paths:routes,origin:pose(start.p),amount:start.amount,
      capacity:budget?.capacity,refills,moving:changing,remaining:left,
      operations:known.map(op=>x=>projectChange(op,x,v.target,memory))});
  }
  const excursion=options.windows&&v.recalled?{
    first:first.state,command:path[0].command.d,step:advance,margin:options.safeViews,
    signature:t=>keyOf(t)+'/'+t.amount,position:t=>pose(t.p),menu:menu.filter(move),remaining:left,
    uncertain:!!(first.unseen||first.push||first.deposit)
  }:undefined;
  const scheduleModel=options.scheduleTests&&!v.alike?{
    start,advance,arrival,keyOf,phase,commands:menu.filter(move),
    supplies:[...refills.keys()],
    rules:[...cells.values()].map(t=>[t.item,t.role,!!t.rhythm]).sort()
  }:undefined;
  if(scheduleModel&&options.receiverTests)
    scheduleModel.services=serviceSet(s,v,group,scheduleModel,memory,options);
  return {command:path[0].command,utility:.86+chosen.value,projection,...excursion&&{excursion},
    ...scheduleModel&&{scheduleModel},
    relation:'transformation',terms:[s.mapRole?s.mapRole(bodies[group.i].t):bodies[group.i].t,subject,required],route:path.map(t=>t.command.d),
    calculation,slot:v,group,expanded:run.expanded,cut:run.cut,alternatives:run.paths.length};
}
function figureAt(n,v){
  return readings(n).filter(t=>sameSlot(t,v.display));
}
export function bindTransformation(plan,graph,ask,e){
  const {calculation:r,slot:v,group}=plan;
  if(!r)return;
  const display=graph.node('comparison','display',{bounds:v.display.bbox});
  const target=graph.node('reference','site',{bounds:v.target.bbox});
  if(r.observed){
    const status=graph.node('agreement','satisfaction',r.observed);
    graph.link(display,'correspondence',target,r.observed.conditional?'memory':'observation');
    graph.link(display,'dependence',status);
  }
  let appearance;
  if(r.station){
    const station=graph.node('stimulus','station',{p:r.station});
    const first=r.contacts[0];
    appearance=graph.echo(graph.link(station,'stationDisplay',display),[{ref:first.ref??r.ref,learned:!first.assumed}]);
    graph.echo(graph.link(station,'stationTarget',target),[{ref:r.ref}]);
  }
  const position=()=>{
    const {delta}=e.previous;
    if(group.parts.every(t=>delta.fixed.has(t.signature)))return group.center;
    return destination(group,delta);
  };
  if(r.contacts[0]?.meeting&&r.contacts[0].after===1)
    ask('interception',plan.terms[0],r.contacts[0].meeting,'the actor misses the predicted intersection',position);
  if(r.further&&r.kind==='arrival'&&r.length===1&&r.aligned){
    ask('intermediateArrival',plan.terms[0],true,'the actor fails to arrive or no other requirement is visible',n=>{
      const p=position();
      if(!p)return;
      return key(p)===key(r.next)&&readings(n).some(t=>r.further.some(q=>key(q)===key(t.p)));
    });
  }
  if(r.shifts[0]?.after===1){
    ask('projectedLanding',plan.terms[0],r.next,'ordinary motion or a different stop',position);
  }
  if(r.uptake){
    ask('acquiredSupply',plan.terms[0],true,'the resource stayed unchanged or the situation restarted',n=>{
      const p=position(),amount=e.accord.quantity.read(n);
      if(!p||amount==null)return;
      return key(p)===key(r.uptake)&&amount>r.budget.remaining;
    });
  }else if(r.budget){
    ask('regularExpenditure',plan.terms[0],r.budget.remaining-1,'expenditure differs from the apparent rate',
      n=>e.accord.quantity.read(n));
  }
  if(r.expected.length){
    const expectation=r.expected.length===1?r.expected[0]:true;
    ask('transformation',plan.terms[1],expectation,appearance?.alternative??'a different effect is observed',n=>{
      const values=figureAt(n,v).map(identity);
      if(!values.length)return;
      if(typeof expectation==='boolean')return values.some(x=>r.expected.includes(x));
      return values.includes(expectation)?expectation:values[0];
    });
  }else ask('transformation',plan.terms[1],true,'the state persists or another variable changes',n=>{
    const values=figureAt(n,v);
    if(values.length)return !values.some(x=>same(v.display,x));
  });
}

// Only compare demands served by the same observable variable, carrier
// and consumables. The two goal-specific predictions must agree on the
// effect of each operation. A dissenting transition is left open.
function priceDeliveries(proposals,checked,left,usePeers,conserve,reverse,continuity){
  const blocks=new Map();
  for(const p of proposals){
    const d=p.scheduleModel,r=p.calculation;
    if(!d||r.aligned||p.slot.recalled||!p.slot.reference?.visible)continue;
    if(usePeers&&!d.services)continue;
    const k=JSON.stringify([p.group.i,r.display,r.before,d.supplies,r.budget?.capacity,d.services?.ids]);
    if(!blocks.has(k))blocks.set(k,new Map());
    const set=blocks.get(k);
    if(!set.has(r.id))set.set(r.id,[]);
    set.get(r.id).push(p);
  }
  for(const set of blocks.values()){
    if(set.size<2&&!usePeers)continue;
    const representatives=[...set.values()].map(group=>group[0]);
    const models=representatives.map(t=>t.scheduleModel);
    const peers=models[0].services;
    const ids=peers?.ids??[...set.keys()];
    const goals=peers?.values??representatives.map(p=>p.calculation.want);
    if(new Set(goals).size<2)continue;
    const first=models[0],bound=representatives[0].calculation.budget;
    const signature=JSON.stringify([ids,goals,first.supplies,bound?.capacity,models.map(t=>t.rules)]);
    // An unmetered calculation is conditional. Keep work available
    // when observations later establish a binding supply constraint.
    const pool=!conserve?'expanded':bound?'metered':'tentative';
    const available=(conserve?(bound?150000:12000):70000)-(checked[pool]??0);
    if(checked.has(signature)||available<ids.length)continue;
    checked.add(signature);
    let conflicts=0;
    const identify=t=>t.p.map(key).join(';')+'|'+(conserve?
      models.map(m=>m.phase(t.time)).join('/')+'#'+identity(t.x):
      models.map(d=>d.keyOf(t)).join('/'));
    const step=(s,d)=>{
      const edge=(peers??first).advance(s,d);
      if(!edge?.state.x)return;
      const state=edge.state;
      for(const other of models.slice(1)){
        const v=(other.services??other).advance(s,d);
        if(!v?.state.x||v.state.amount!==state.amount||v.state.used!==state.used||
            identity(v.state.x)!==identity(state.x)||key(v.p)!==key(edge.p)){conflicts++;return}
      }
      const settled=peers?.settled(state)??models.flatMap((t,i)=>t.arrival(state)?[ids[i]]:[]);
      if(state.amount===0&&!settled.length)return;
      return {state,settle:settled,uncertain:!!(edge.push||edge.deposit||edge.unseen)};
    };
    // Infinite stock removes both expenditure and refill deadlines.
    // Motion and the entire transformation model remain intact.
    const relaxation=reverse&&bound&&relaxedOrders(first.start,ids,first.commands,
      (s,d)=>step({...s,amount:Infinity,used:0},d),identify);
    const result=compareSchedules(first.start,ids,first.commands,step,{
      identify,relaxation,remaining:left,limit:Math.floor(available/ids.length),
      dominates:(a,b)=>!bound||(conserve?keepsOptions(a,b):a.amount>=b.amount)
    });
    if(relaxation)result.relaxation={states:relaxation.states,cut:relaxation.cut};
    checked[pool]=(checked[pool]??0)+result.expanded;
    if(conserve){
      for(const t of result.results){
        if(!t.commands)continue;
        let state=first.start;
        t.forecast=t.commands.map(d=>{
          const next=(peers??first).advance(state,d);
          const old=state;state=next.state;
          return {p:next.p,amount:state.amount,charged:!!next.deposit,law:next.marker?.item,
            changed:identity(state.x)!==identity(old.x),property:identity(state.x),via:next.method};
        });
      }
      result.scope=bound?'measured reserve':'actions only';
      result.proved=result.proved&&!conflicts;
    }
    const feasible=result.results.filter(t=>t.cost!=null);
    for(const [id,plans] of set)for(const plan of plans){
      const trial=result.results.find(t=>t.first===id);
      if(!trial)continue;
      const matches=trial.commands?.[0]===plan.command.d;
      const gain=result.proved&&matches&&feasible.length>1&&(!conserve||bound)&&
        (!continuity||supportedOrder({...result,conflicts}))?
        routePrice*Math.log2((1+Math.max(...feasible.map(t=>t.cost)))/(1+trial.cost)):0;
      plan.calculation.schedule={...result,conflicts,shared:ids,conditional:true,first:id,matches,gain};
      plan.utility+=gain;
    }
  }
}

function serviceSet(s,v,group,model,memory,options){
  const targets=peerWindows(s,v.display,v.target,readings(s));
  if(targets.length<2||!targets.some(t=>same(v.target,t)))return;
  const {center,rate}=group;
  const atGoal=targets.map(t=>at(center,centerOf(s,t).map((x,j)=>Math.round((x-center[j])/rate)),rate));
  const ids=targets.map(target=>address({display:v.display,target}));
  if(new Set(atGoal.map(key)).size!==targets.length)return;
  const values=targets.map(identity);
  const settled=t=>{
    const p=key(group.pose(t.p)),token=identity(t.x);
    return ids.filter((id,i)=>key(atGoal[i])===p&&values[i]===token);
  };
  const cache=new Map();
  const transform=(marker,x)=>{
    const id=marker.item+'/'+identity(x);
    if(!cache.has(id))cache.set(id,jointEffect(memory,marker,x,targets,options));
    return cache.get(id);
  };
  return {ids,values,settled,advance:(state,d)=>model.advance(state,d,transform)};
}
