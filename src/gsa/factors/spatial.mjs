// Consequences in a common reference frame. The evidence for directing a
// question at a location is distinct from evidence of a useful answer.
import {pairedCounts} from './paired-routes.mjs';
import {creditCounts} from './credit-association.mjs';
import {Relations,TransferredCredit,retentionCounts} from './credit-transfer.mjs';
import {recheckCounts} from './revisit-relation.mjs';
import {Transit} from './transit.mjs';
import {extrapolationCounts} from './role-composition.mjs';
import {learnSpace,orient,pursuit,lit,expectedCount} from './passages.mjs';
import {groundAfter,counsel,weight} from './purposes.mjs';
import {indexPairs} from './pair-history.mjs';
import {Configurations} from './versions.mjs';
import {ledger,addressed,observeOwnership,qualification} from './passage-context.mjs';
import {absent,continuation} from './availability.mjs';
import {result} from './exchange.mjs';
import {sites,evaluate} from './site-roles.mjs';
import {travel,chart,mark,bears,possibilities,destinations,arrival,revise,completionReading} from './transport.mjs';
import {contains,key} from './scene.mjs';

export function still(x,scene,next){
  const t=x.t;
  for(let y=t.y;y<=t.s;y++)for(let u=t.x;u<=t.r;u++)
    if(scene.rows[y][u]!==next.rows[y][u])return false;
  return true;
}
function join(scene,prior){
  const grouped=sites(scene);
  const associations=new Map();
  for(const area of grouped){
    for(const cell of area.cells){
      cell.belief=evaluate(prior,cell);
      associations.set(cell.t.i,{area,cell});
      for(const inside of cell.t.encloses)if(!associations.has(inside.i))
        associations.set(inside.i,{area,cell});
    }
  }
  return {grouped,associations};
}
export class Spatial{
  constructor(prior,purposes,options={}){
    this.purposes=purposes;this.options=options;
    this.prior=prior;this.memory=travel();
    this.good=0;this.bad=0;
    if(options.roleTests)this.extrapolations=extrapolationCounts();
    if(options.roleTests&&options.distinctCopies)this.copies=creditCounts();
    if(this.copies&&options.retainedCredits&&!options.noCreditExport){
      this.retention=retentionCounts();
      if(!options.noPriorEvidence)this.priors=new Relations(this.retention);
    }
    if(options.licenseAccess)this.permission={ordinary:0,broader:0,early:0,partial:0,variable:0};
    if(options.scopedOffers)this.ownership={observed:0,moved:0,other:0};
    if(options.visitLaws)this.access={selected:0,tested:0,models:0,shared:0,scoped:0,returned:0,conditional:0,credit:0};
    if(this.retention&&options.revisitRules)this.rechecks=recheckCounts();
    if(this.rechecks&&options.compareRoutes&&!options.noRedirect)this.paired=pairedCounts();
    this.boundary();
  }
  boundary(){
    if(this.options.configurationTests)this.configurations=new Configurations();
    this.tests=new Map();this.page=chart();
    if(this.extrapolations)this.page.transit=new Transit(this.extrapolations,this.options,this.copies);
    if(this.retention)this.page.transit.inherited=new TransferredCredit(
      this.priors,this.retention,{oneSided:!this.options.noExitTest});
    if(this.rechecks)this.page.transit.rechecks=this.rechecks;
    if(this.paired)this.page.transit.paired=this.paired;
    if(this.rechecks&&this.options.operatorVisits)this.page.transit.operatorVisits=true;
    if(this.access)this.page.context={...ledger(),observedOnly:!!this.ownership,
      ...this.permission&&{qualification:qualification(this.permission)}};
    this.hint=undefined;this.triedSpaces=new Set();this.probe=undefined;this.surveys=new Set()}
  restore(){this.page.context?.links.interrupt();this.configurations?.interrupt();this.page.standing=undefined;this.hint=undefined;this.triedSpaces.clear();this.probe=undefined;this.surveys.clear()}
  offer(e,scene,menu,left,plans,options){
    if(this.hint&&!options.noWalk&&!options.noPlan&&!options.noAxes){
      const h=orient(this.hint,scene,menu,options);
      if(h&&options.versions&&!options.noRedirect){
        h.reading.covered=h.x.source;
        h.reading.versions=indexPairs(h.reading,scene.observation,this.hint.intervention,this.configurations);
      }
      if(h)for(const p of destinations(this.memory,this.page,h,left,options)){
        p.field.scene=scene;
        plans.push(p);
      }
    }
    if(!menu.includes(6))return;
    const {grouped,associations}=join(scene,this.prior);
    if(!grouped.length)return;
    if(!options.noWalk&&!options.noPlan){
      for(const area of grouped)for(const h of possibilities(this.memory,area,this.page.context)){
        for(const p of destinations(this.memory,this.page,h,left,options)){
          p.field.scene=scene;
          plans.push(p);
        }
      }
    }
    const opinions=new Map();
    const trust=(1+this.good)/(1+this.good+this.bad);
    for(const plan of plans){
      if(!plan.command.p||plan.field||!plan.terms.length)continue;
      const found=associations.get(plan.terms[0].i);
      if(!found||!contains(found.cell.t.bbox,plan.command.p))continue;
      const {area,cell}=found,b=cell.belief;
      if(this.purposes){
        if(!opinions.has(area))opinions.set(area,counsel(area,scene,this.purposes));
        const reading=opinions.get(area)(plan.command.p);
        if(reading){
          const gain=weight(reading,this.tests.get(cell.mask)?.miss,this.options.noConsensus);
          plan.purpose={...reading,gain};
          plan.utility+=gain;
        }
      }
      if(this.prior){
        const feedback=this.tests.get(cell.mask);
        // Use a prior on attention, discount it after seeing contrary
        // effects and let repeated local trials take precedence.
        const weight=trust/(1+(feedback?.miss??0));
        const interest=(b.point-.5)+.5*(b.shift-.5);
        // A possible change is not a reason to override a more plausible
        // recipient. Do not count weak spatial views as negative votes.
        const gain=options.noBlend?weight*interest:
          b.point>plan.terms[0].ranks.addressed?weight*Math.max(0,interest):0;
        plan.utility+=gain;
        plan.field={area,cell,scene,receipt:{site:cell.p,belief:b,weight,gain}};
      }
    }
  }
  bind(plan,graph,ask,intended=ask){
    const {cell,receipt}=plan.field;
    this.page.transit?.use(receipt.extrapolation);
    if(receipt.comparison?.switched){
      this.paired.selected++;this.paired.changed+=Number(receipt.comparison.changed);
    }
    if(this.access&&plan.field.offer){
      this.access.selected++;
      if(plan.field.offer.owners)this.access.shared++;
      if(plan.field.recalled)this.access.returned++;
      if(plan.field.review){
        const report=plan.field.review();
        receipt.access=report;
        this.access.tested++;
        this.access.models+=plan.tested?.models??1;
        if(report.checks.length||report.changes.some(t=>t.opened||t.closed))this.access.conditional++;
      }
    }
    if(plan.field.investigate){
      const tests=plan.field.investigate();
      if(tests.length)receipt.exclusions=tests;
    }
    const trial=graph.node('address','intervention',{site:cell.p});
    const image=graph.node('support','display',{bounds:cell.t.bbox});
    const link=graph.echo(graph.link(trial,'responseTo',image));
    if(plan.field.offer){
      const {x}=plan.field.offer;
      graph.echo(graph.link('o'+x.t.i,'translation','o'+cell.t.i),[{commonOffsets:receipt.shape??plan.field.offer.actions.map(t=>t.offset)}]);
      if(plan.field.limits.selected.includes(x))
        ask('exhausted',x.t,true,'a support is reusable after the carrier leaves',n=>absent(plan.field.offer,n));
      const target=plan.field.redirect;
      if(target)graph.echo(graph.link('o'+cell.t.i,'twin','o'+(cell.counterpart??target).t.i));
      intended(target?'link':'arrival',x.t,target?.source??cell.source,'another receiver or a different destination',
        n=>arrival(plan.field,n));
      const {reading}=plan.field.offer;
      if(reading?.versions?.length)receipt.pairs=reading.versions;
      if(reading?.configuration){
        receipt.configuration=reading.configuration;
        const operation={at:x.source,command:plan.command};
        const projected=this.configurations?.predict(operation);
        if(projected)receipt.nextConfiguration=projected;
      }
      if(reading&&!reading.trace.refuted&&reading.trace.obligations.has(key(cell.source))){
        ask('distinct-contacts',cell.t,expectedCount(plan.field.offer,cell,target),
          'the display measures a different property, or only one site responds',n=>lit(reading.trace,n));
      }
      for(const [i,r] of plan.field.exchangesHere.entries()){
        if(!r.control.includes(cell))continue;
        const group=graph.node('linked/'+i,'population',{size:r.on.length+r.off.length});
        for(const site of [...r.on,...r.off])graph.link('o'+site.t.i,'member',group);
        const relation=graph.echo(graph.link(trial,'jointProgress',group));
        ask('exchange',cell.t,true,relation.alternative,n=>result(r,n));
      }
      for(const [i,r] of plan.field.obligations.entries()){
        const needed=r.sources.includes(cell);
        if(r.matching){
          const {trace}=plan.field.offer.reading;
          const a=graph.node('related/'+i,'population',{count:trace.obligations.size});
          const b=graph.node('counterparts/'+i,'population',{count:trace.slices.length});
          graph.echo(graph.link(a,'equalCount',b),[{source:'layout'}]);
          continue;
        }
        const group=graph.node('related/'+i,'population',{count:r.sources.length});
        for(const source of r.sources)graph.link('o'+source.t.i,'member',group);
        const target=graph.node('dependent/'+i,'display',{bounds:r.landmark.t.bbox});
        graph.echo(graph.link(group,'marginalQuota',target),[{jointHue:r.hue,priorHue:r.was}]);
        if(needed)ask('completion',r.landmark.t,r.sources.length===1,
          'one contact suffices, or matching marks are unrelated',n=>completionReading(r,n));
      }
    }
    if(receipt.belief&&Math.abs(receipt.belief.shift-.5)>=.1){
      ask('site-change',cell.t,receipt.belief.shift>.5,link.alternative,
        n=>!still(cell,plan.field.scene,n));
    }
  }
  reconsider(field,n){
    const {offer,cell,redirect}=field;
    const {trace}=offer.reading;
    if(trace.refuted||!trace.obligations.has(key(cell.source)))return;
    const measured=arrival(field,n);
    if(!measured||key(measured)===key(offer.x.source))return;
    const count=expectedCount(offer,cell,redirect);
    const read=lit(trace,n);
    if(this.copies&&field.scene){
      const prediction=field.receipt?.extrapolation?.find(t=>t.index===0);
      const independent=this.paired&&redirect&&count===read&&!prediction&&expectedCount(offer,cell)!==read;
      if(this.paired&&redirect)this.paired.contacts++;
      if(independent)this.paired.shared++;
      // Condition the second test on the ordinary contact. A shared
      // prediction is not a rescue and must never add extra visits.
      const explanation=this.page.transit.countAfter(offer,cell,measured,count,lit(trace,field.scene),read,prediction,independent);
      if(independent&&explanation){
        this.paired.formed++;
        return {count,read,explanation:{...explanation,parallel:true}};
      }
      if(explanation)return {count,read,explanation};
    }
    if(count===read)return;
    return trace.refuted={count,read};
  }
  learn(p,n,credit,ref){
    const field=p.plan.field;
    if(this.hint&&!credit){
      const reading=field?.offer?.reading??orient(this.hint,p.s,[p.c.d])?.reading;
      const anchor=reading&&pursuit(reading,n);
      if(anchor){
        this.hint.anchor=anchor;
        if(this.options.versions)this.hint.intervention={action:p.c,source:p.ref,return:ref,
          ...this.configurations&&field?.offer?.x&&{operation:{at:field.offer.x.source,command:p.c}}};
      }else this.hint=undefined;
    }
    if(!this.hint&&!credit&&this.triedSpaces.size<4){
      const k=p.c.d;
      if(!this.triedSpaces.has(k)&&k>=1&&k<=4){
        this.triedSpaces.add(k);
        this.hint=learnSpace(p.s,n,p.c);
      }
    }
    if(this.options.purpose&&!credit&&!this.options.noSupport){
      if(!this.probe&&!this.surveys.has(p.c.d)&&p.c.d>=1&&p.c.d<=4){
        this.surveys.add(p.c.d);
        const seen=groundAfter(n,p.s,p.c.d);
        if(seen)this.probe={actor:seen.actor,step:seen.step,area:seen.area,
          role:this.purposes&&counsel(seen.area,n,this.purposes)};
      }
      if(this.probe&&!n.kinds.has(this.probe.actor.kind))this.probe=undefined;
    }
    const revision=field?.offer?.reading&&!credit&&this.options.purpose&&!this.options.noRevision?
      this.reconsider(field,n):undefined;
    if(this.ownership&&this.page.context&&!credit&&n&&p.c.d===6&&p.c.p){
      for(const area of sites(p.s)){
        const cell=area.hit(p.c.p);
        if(!cell?.contrast)continue;
        const offers=addressed(area,x=>mark(x)?.form);
        if(!offers.length)continue;
        const receipts=observeOwnership(this.page.context,offers,cell,continuation(area,n),bears);
        for(const r of receipts??[]){
          this.ownership.observed++;
          this.ownership[r.directed?'moved':'other']++;
        }
      }
    }
    if(!field)return;
    const spatial=field.offer&&revise(this.memory,this.page,field,n,credit);
    if(this.access&&spatial?.version)this.access.scoped++;
    if(this.access&&credit&&field.offer)this.access.credit++;
    if(credit)return spatial;
    const {cell,receipt}=field;
    if(field.offer?.reading)return revision?{...spatial,revision}:spatial;
    const changed=!still(cell,p.s,n);
    const trials=this.tests.get(cell.mask)??{hit:0,miss:0};
    trials[changed?'hit':'miss']++;this.tests.set(cell.mask,trials);
    if(receipt.belief&&Math.abs(receipt.belief.shift-.5)>=.1)
      this[changed===(receipt.belief.shift>.5)?'good':'bad']++;
    return {changed,...spatial};
  }
}
