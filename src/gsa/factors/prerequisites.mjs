// An intervention can be an instrument for a later operation. The world
// model competes for the first gesture, then pays the same public cost as
// the other proposals. Every subsequent observation can revoke the plan.
import {PlacementControl} from './placement-control.mjs';
import {Alignment} from './relative-alignment.mjs';
import {InstrumentConditions} from './instrument-conditions.mjs';
import {Boundaries} from './domain-transfer.mjs';
import {MovingSupport} from './participant-support.mjs';
import {Participation} from './participation-experiment.mjs';
import {TemporalUses} from './temporal-uses.mjs';
import {PersistentTerms} from './persistent-terms.mjs';
import {Contexts} from './conditional-means.mjs';
import {newParticipants} from './acquisition-roles.mjs';
import {Acquisition} from './instrument-discovery.mjs';
import {opKey} from './effects.mjs';
import {at,key,move,unit} from './scene.mjs';
import {identifyReceiver,explainsDeparture,refresh,places,consequence,reach,priority} from './intervention-field.mjs';

export const prerequisiteCounts=()=>Object.fromEntries(
  'considered bindings probes local remote changedSites plans joint transitions predicted verified contradicted terminations credited missing expired invalidated cutoffs expansions transferred'.split(' ').map(k=>[k,0]));
const equal=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
const changes=steps=>steps.filter(k=>typeof k==='string');
const physical=(plan,actual)=>actual(plan.command,plan);
export class Prerequisites{
  constructor({counts=prerequisiteCounts(),probe=true,compose=true,visit=false,rebind=false,reuse=false,acquisition,substitution,imagine,avoidRepeat,checkCalibration=false,checkPersistence=false,checkHistory=false,temporal,timing,participation,support,sharing,resurvey,domains,adopt,simultaneous,appearance,renew,trackVisits,instruments,discriminate,align,paired,placement,positioning}={}){
    if(placement)this.placement=new PlacementControl(placement,positioning);
    if(align)this.align=new Alignment(align,paired);
    if(instruments)this.instruments=new InstrumentConditions(instruments,discriminate);
    this.trackVisits=trackVisits;
    this.renew=renew;
    if(domains)this.domains=new Boundaries(domains,{adopt});
    if(support){this.supply=new MovingSupport(support,sharing);this.resurvey=resurvey}
    if(participation)this.participation=new Participation(participation);
    if(temporal)this.temporal=new TemporalUses(temporal,timing);
    if(checkHistory)this.unique=new PersistentTerms();
    if(substitution)this.contexts=new Contexts(substitution,{imagine,avoidRepeat,simultaneous});
    if(visit||rebind){this.acquisition=new Acquisition(acquisition,appearance?newParticipants:undefined);this.visit=visit;this.rebind=rebind}
    Object.assign(this,{counts,probe,compose,reuse,checkCalibration,checkPersistence});this.boundary();
  }
  boundary(){
    this.instruments?.boundary();this.align?.boundary();this.placement?.boundary();
    this.binding=this.pending=this.current=this.earlier=undefined;
    this.links=new Map();this.spent=new Set();this.blocked=new Set();
    this.stopped=this.calibrated=false;this.acquisition?.boundary();this.contexts?.boundary();this.unique?.reset();this.temporal?.boundary();this.participation?.boundary();this.supply?.boundary();
  }
  decide(scene,menu,main,options,left,actual,graph){
    this.pending=this.current=undefined;
    if(this.stopped||!menu.includes(6)||!menu.some(move))return;
    const m=this.counts;m.considered++;
    if(!this.binding||!options?.length||!left)return;
    const binding=refresh(scene,this.binding)??this.placement?.refresh(scene,this.binding);
    if(!binding){this.stopped=true;m.invalidated++;return}
    const field=places(scene,binding);
    if(this.checkCalibration&&!this.calibrated){
      this.calibrated=explainsDeparture(binding,field);
      if(!this.calibrated){m.invalidated++;this.stopped=true;return}
    }
    if(this.reuse)field.reuse=true;
    this.current={binding,field};
    const candidates=new Map();
    for(const p of [main,...options]){
      const c=physical(p,actual);
      const name=c.p?key(c.p):c.d;
      if(!candidates.has(name))candidates.set(name,p);
    }
    const links=this.compose?this.links:new Map();
    const secondary=()=>this.participation?.offer(scene,binding,candidates,left,opKey(physical(main,actual)),actual);
    if(this.participation?.started){
      const t=secondary();
      if(t)return t;
      const supplied=this.supply?.choose({scene,binding,field,candidates,menu,left,initial:opKey(physical(main,actual)),
        actual,links,blocked:this.blocked,visited:this.acquisition.visited,lesson:this.participation.lesson,
        inactive:this.contexts?.inactive});
      if(supplied)return supplied;
    }
    if(this.temporal?.active){
      const t=this.temporal.decide(scene,binding,field,candidates,menu,links,this.blocked,left,opKey(physical(main,actual)),actual);
      if(t)return t;
    }
    const causal=this.instruments?.offer({scene,binding,field,candidates,menu,left,
      visited:this.acquisition?.visited,initial:opKey(physical(main,actual)),actual});
    if(causal)return causal;
    if(this.align&&this.instruments?.lesson){
      // Inactive for the first projection need not mean unemployed.
      const assigned=new Set([...links.keys(),...this.temporal?.channels.map(t=>t.input)??[]]);
      const inactive=new Set([...this.contexts?.inactive??[]].filter(k=>!assigned.has(k)));
      const aligned=this.align.offer({scene,binding,field,candidates,menu,left,inactive,
        lesson:this.instruments.lesson,initial:opKey(physical(main,actual)),actual});
      if(aligned)return aligned;
      const applied=this.placement?.offer({lesson:this.align.lesson,temporal:this.temporal,links,
        scene,binding,field,candidates,menu,blocked:this.blocked,left,initial:opKey(physical(main,actual)),actual});
      if(applied)return applied;
    }
    const plan=reach(field,menu,links,this.blocked,left);
    m.expansions+=plan.expanded;
    if(plan.status==='bounded')m.cutoffs++;
    let control,steps,question,visit,means;
    if(plan.status==='found'){
      // An already open route gives no warrant for a new intervention.
      // Follow it here only after this hypothesis produced evidence.
      if(!this.links.size||!this.compose||!plan.steps.length)return;
      steps=plan.steps;question='reach';m.plans++;
      if(changes(steps).length)m.joint++;
    }else if(this.probe){
      const tests=binding.signatures.filter(t=>!this.spent.has(t.role)&&candidates.has(t.role))
        .map(t=>({...t,weight:this.acquisition?.acquired.has(t.role)?1:priority(field,t)})).filter(t=>t.weight>0)
        .sort((a,b)=>b.weight-a.weight);
      control=tests[0];
      if(!control){
        if(!this.visit||!this.links.size)return;
        const reconsider=this.resurvey&&this.supply?.completedInquiry&&this.temporal?.reconsider(
            scene,binding,this.participation.lesson,this.supply,this.contexts?.inactive);
        if(reconsider||this.renew&&this.temporal?.extend(scene,binding,this.acquisition,this.contexts)){
          const offer=this.temporal.decide(scene,binding,field,candidates,menu,links,this.blocked,left,
            opKey(physical(main,actual)),actual);
          if(offer)return offer;
        }
        means=this.contexts?.choose(field,binding,menu,links,this.blocked,left,this.acquisition.visited,candidates);
        if(means){
          steps=means.steps;question='substitute';
        }else{
          visit=this.acquisition.choose(field,binding,menu,links,this.blocked,left);
          if(!visit){
            this.participation?.begin(scene,binding,candidates);
            return secondary();
          }
          steps=visit.steps;question='acquire';
        }
      }else{
        const a=field.items.get(field.start).p,b=field.items.get(field.target).p;
        const optimistic=(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]))/field.stride;
        if(optimistic>=left){m.expired++;return}
        steps=[control.role];question='probe';
      }
    }else return;
    const input=steps[0],choice=candidates.get(input);
    if(!choice){m.missing++;return}
    const moveNow=typeof input==='number';
    const destination=moveNow?key(at(binding.actor.p,unit[input],binding.stride)):field.start;
    const expected=moveNow?undefined:this.links.get(input);
    const substitution=means?.index===0;
    const terminal=(substitution?means.next.to:destination)===field.target;
    const proposal=opKey(physical(choice,actual));
    const proof={question,actor:binding.actor.p,target:binding.goal.p,stride:binding.stride,
      ...binding.revised&&{revision:binding.revised},channels:binding.channels,mapped:this.links.size,cost:steps.length,
      initial:opKey(physical(main,actual)),selected:proposal,
      ...visit&&{visit:visit.id,possible:'new affordance',equivalents:visit.peers},
      ...means&&{means:{at:means.goal.at,after:means.index,proposal:means.next,rivals:means.rivals,links:means.uses.length}},
      witness:steps,conditional:changes(steps).length,terminal,
      forecast:substitution?{position:means.next.to??'different'}:moveNow?{position:destination}:{permissionChanges:expected?.length??'nonempty'},
      alternative:substitution?'unchanged or another consequence':moveNow?'motion blocked or receiver different':'local signal only or different remote effect'};
    if(graph){
      const instrument=graph.node('cause/command','intervention',{input:proposal});
      const use=graph.node('cause/response','intervention',{from:field.start,towards:field.target});
      const effect=graph.link(instrument,'enablesResponse',use,'expectation');
      if(!moveNow||proof.conditional)graph.echo(effect);
      graph.link(use,'participant','o'+binding.actor.i,'expectation');
      graph.link(use,'destination','o'+binding.goal.i,'expectation');
    }
    this.pending={input,expected,destination,proposal,terminal,proof,means};
    return {choice,proof};
  }
  observe(s,c,n,credit,over,menu){
    const pending=this.pending,prior=this.current,m=this.counts;
    this.pending=this.current=undefined;
    if(this.stopped)return;
    if(credit&&this.domains&&prior?.binding){
      const inquiry=this.placement?.pending??this.supply?.pending??this.temporal?.pending??pending;
      const terminal=(inquiry?.proof?.terminal??inquiry?.terminal)&&
        (inquiry.proposal??inquiry.selected)===opKey(c);
      if(terminal)this.domains.learn(prior.binding,c);
      if(prior.binding.revised)this.domains.counts[terminal?'confirmed':'wrong']++;
    }
    if(this.placement?.pending){
      this.placement.observe({prior,n,c,credit,over,temporal:this.temporal,before:s});
      return;
    }
    if(this.align?.pending){
      this.align.observe({n,c,credit,over,after:!credit&&!over&&n?refresh(n,this.binding):undefined});
      return;
    }
    if(this.instruments?.pending){
      this.instruments.observe({s,n,c,credit,over,binding:prior.binding,before:prior.field,
        after:!credit&&!over&&n?refresh(n,this.binding):undefined});
      return;
    }
    if(this.supply?.pending){
      const proposal=this.supply.observe({prior,s,scene:n,after:!credit&&!over&&n?refresh(n,this.binding):undefined,
        command:c,credit,lesson:this.participation.lesson,acquisition:this.acquisition});
      if(this.rebind&&proposal)this.binding=proposal;
      return;
    }
    if(this.participation?.pending){
      this.participation.observe(s,c,n,prior.binding,!credit&&!over&&n?refresh(n,this.binding):undefined);
      return;
    }
    if(this.temporal?.active){
      const change=this.temporal.observe(prior,c,n,credit,over);
      if(change?.blocked)this.blocked.add(change.blocked);
      if(change?.opportunity&&this.acquisition){
        const after=refresh(n,this.binding);
        if(!after)return;
        this.acquisition.focus=change.opportunity;
        this.binding=this.acquisition.after(s,n,prior.binding,after,change.opportunity);
        this.contexts?.arrive(prior.field,change.opportunity,after.field.color);
      }
      return;
    }
    const asked=pending&&pending.proposal===opKey(c)?pending:undefined;
    if(asked){
      m.predicted++;if(asked.terminal)m.terminations++;
      if(asked.proof.question==='probe')m.probes++;
      else m.transitions++;
      if(asked.proof.initial!==asked.proposal)m.transferred++;
    }
    if(credit||over||!n){
      if(asked){
        if(credit&&asked.terminal){m.verified++;m.credited++}
        else m.contradicted++;
      }
      return;
    }
    if(!this.binding){
      if(menu.includes(6)&&move(c.d)){
        this.binding=identifyReceiver(s,n,c)??this.domains?.recover(s,n,c);
        if(this.binding){
          m.bindings++;
          // Use an observation withheld from fitting. The same test for
          // role persistence applies before and after the demonstration.
          // A failure withdraws this interpretation, not the trial data.
          if(this.unique?.allows(this.binding.actor.kind)===false||
             this.checkPersistence&&this.earlier&&!refresh(this.earlier,this.binding)){
            this.binding=undefined;m.invalidated++;
          }
        }
      }
      if(this.checkPersistence)this.earlier=this.binding?undefined:s;
      if(this.unique&&!this.binding)this.unique.include(s.objects?.filter(t=>t.copies===1).map(t=>t.kind));
      return;
    }
    const binding=refresh(n,this.binding);
    if(!binding){
      m.invalidated++;this.stopped=true;
      if(asked)m.contradicted++;
      return;
    }
    const current=prior?.binding??refresh(s,this.binding);
    if(!current)return;
    const start=key(current.actor.p),end=key(binding.actor.p);
    const before=prior?.field??places(s,current);
    if(this.contexts){
      this.contexts.arrive(before,end,binding.field.color);
      if(asked?.means?.index>0)this.contexts.counts.approaches++;
    }
    if(!c.p){
      if(this.acquisition){
        const proposal=this.acquisition.after(s,n,current,binding,end,asked);
        if(this.rebind)this.binding=proposal;
      }
      if(asked){
        if(end===asked.destination&&!asked.terminal)m.verified++;
        else{
          m.contradicted++;
          if(end===start)this.blocked.add(start+'/'+asked.destination);
          else this.stopped=true;
        }
      }
      return;
    }
    const role=key(c.p);
    if(!current.signatures.some(t=>t.role===role))return;
    if(this.contexts&&asked?.means?.index===0){
      const match=this.contexts.confirm(asked.means,role,start,end);
      if(match&&this.temporal?.relations)this.temporal.remember(role,before,places(n,binding));
      if(match&&this.trackVisits&&this.acquisition){
        // A jump and a direct approach can answer the same question.
        const updated=this.acquisition.after(s,n,current,binding,end,asked);
        if(this.rebind)this.binding=updated;
      }
      if(match)m.verified++;else m.contradicted++;
      return;
    }
    const after=places(n,binding),observed=consequence(before,after);
    if(!observed?.length&&asked?.proof.question==='probe')this.temporal?.begin(s,current,role,before,after);
    if(start===end)this.contexts?.observe(role,start,!observed?.length);
    this.spent.add(role);
    this.acquisition?.measured(role,!!observed?.length);
    if(!observed?.length){
      m.local++;
      this.links.delete(role);
      if(asked)m.contradicted++;
      return;
    }
    m.remote++;m.changedSites+=observed.length;
    const previous=this.links.get(role);
    if(previous&&!equal(previous,observed)){
      this.links.delete(role);m.invalidated++;
      if(asked)m.contradicted++;
      return;
    }
    if(asked)m.verified++;
    this.links.set(role,observed);
  }
}
