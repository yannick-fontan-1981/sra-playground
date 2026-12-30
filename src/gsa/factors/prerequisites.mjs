// An intervention can be an instrument for a later operation. The world
// model competes for the first gesture, then pays the same public cost as
// the other proposals. Every subsequent observation can revoke the plan.
import {Acquisition} from './instrument-discovery.mjs';
import {opKey} from './effects.mjs';
import {at,key,move,unit} from './scene.mjs';
import {identifyReceiver,refresh,places,consequence,reach,priority} from './intervention-field.mjs';

export const prerequisiteCounts=()=>Object.fromEntries(
  'considered bindings probes local remote changedSites plans joint transitions predicted verified contradicted terminations credited missing expired invalidated cutoffs expansions transferred'.split(' ').map(k=>[k,0]));
const equal=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
const changes=steps=>steps.filter(k=>typeof k==='string');
const physical=(plan,actual)=>actual(plan.command,plan);
export class Prerequisites{
  constructor({counts=prerequisiteCounts(),probe=true,compose=true,visit=false,rebind=false,reuse=false,acquisition}={}){
    if(visit||rebind){this.acquisition=new Acquisition(acquisition);this.visit=visit;this.rebind=rebind}
    Object.assign(this,{counts,probe,compose,reuse});this.boundary();
  }
  boundary(){
    this.binding=this.pending=this.current=undefined;
    this.links=new Map();this.spent=new Set();this.blocked=new Set();
    this.stopped=false;this.acquisition?.boundary();
  }
  decide(scene,menu,main,options,left,actual,graph){
    this.pending=this.current=undefined;
    if(this.stopped||!menu.includes(6)||!menu.some(move))return;
    const m=this.counts;m.considered++;
    if(!this.binding||!options?.length||!left)return;
    const binding=refresh(scene,this.binding);
    if(!binding){this.stopped=true;m.invalidated++;return}
    const field=places(scene,binding);
    if(this.reuse)field.reuse=true;
    this.current={binding,field};
    const candidates=new Map();
    for(const p of [main,...options]){
      const c=physical(p,actual);
      const name=c.p?key(c.p):c.d;
      if(!candidates.has(name))candidates.set(name,p);
    }
    const links=this.compose?this.links:new Map();
    const plan=reach(field,menu,links,this.blocked,left);
    m.expansions+=plan.expanded;
    if(plan.status==='bounded')m.cutoffs++;
    let control,steps,question,visit;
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
        visit=this.acquisition.choose(field,binding,menu,links,this.blocked,left);
        if(!visit)return;
        steps=visit.steps;question='acquire';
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
    const terminal=destination===field.target;
    const proposal=opKey(physical(choice,actual));
    const proof={question,actor:binding.actor.p,target:binding.goal.p,stride:binding.stride,
      channels:binding.channels,mapped:this.links.size,cost:steps.length,
      initial:opKey(physical(main,actual)),selected:proposal,
      ...visit&&{visit:visit.id,possible:'new affordance',equivalents:visit.peers},
      witness:steps,conditional:changes(steps).length,terminal,
      forecast:moveNow?{position:destination}:{permissionChanges:expected?.length??'nonempty'},
      alternative:moveNow?'motion blocked or receiver different':'local signal only or different remote effect'};
    if(graph){
      const instrument=graph.node('cause/command','intervention',{input:proposal});
      const use=graph.node('cause/response','intervention',{from:field.start,towards:field.target});
      const effect=graph.link(instrument,'enablesResponse',use,'expectation');
      if(!moveNow||proof.conditional)graph.echo(effect);
      graph.link(use,'participant','o'+binding.actor.i,'expectation');
      graph.link(use,'destination','o'+binding.goal.i,'expectation');
    }
    this.pending={input,expected,destination,proposal,terminal,proof};
    return {choice,proof};
  }
  observe(s,c,n,credit,over,menu){
    const pending=this.pending,prior=this.current,m=this.counts;
    this.pending=this.current=undefined;
    if(this.stopped)return;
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
        this.binding=identifyReceiver(s,n,c);
        if(this.binding)m.bindings++;
      }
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
    const before=prior?.field??places(s,current);
    const observed=consequence(before,places(n,binding));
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
