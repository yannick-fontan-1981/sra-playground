// One semantic view and a reversible store for the entire episode.
// A new public scene resets track identities, never the learned meanings.
// No game catalogue, native dispatcher or external action script is visible.
import { AccessPlanner } from './access-planner.mjs';
import { ConnectedViews } from './connected-views.mjs';
import { Assignments } from './assignment-memory.mjs';
import { Conveyor } from './conveyor.mjs';
import { Workshop } from './workshop.mjs';
import { Translation } from './translation.mjs';
import { FieldLab } from './field-lab.mjs';
import { Meetings } from './meetings.mjs';
import { Conduits } from './conduits.mjs';
import { Instrument } from './instrument.mjs';
import { Diagnosis } from './diagnosis.mjs';
import { EpisodeMemory } from './episode-memory.mjs';
import { Recall } from './recall.mjs';
import { Research } from './research.mjs';
import { SiteInquiry } from './site-inquiry.mjs';
import { MovementInquiry } from './movement-inquiry.mjs';
import { CoherenceInvention } from './coherence-invention.mjs';
import { Knowledge } from './knowledge.mjs';
import { SemanticWorld } from './semantic-world.mjs';
import { ontology } from './ontology.mjs';
import { containsPixel, displacement, readObjects } from './object-field.mjs';
import { gridPermanence } from '../sic/algebra/grid-permanence.ts';
import { contrasts, recordTrial } from '../sic/algebra/contrasts.ts';
import { dirs } from './causal-relations.mjs';

const types = {
  receptacle: ['destination','indicator'],
  boundary: ['obstacle','display'],
  member: ['resource','decoration'],
  mobile: ['actor','instrument'],
};
const opposite = (a,b) => a[0]===-b[0] && a[1]===-b[1];
const equals = (a,b) => a && b && a[0]===b[0] && a[1]===b[1];
const nonzero = (v) => v && (v[0]!==0 || v[1]!==0);
const source = (event, kind) => ({
  ref:event.after.o.observation_ref, before:event.before.o.observation_ref, kind,
  author:event.trial.author, action:event.trial.command,
});
const numbered = (a) => Number(a.action_ref.slice(6));
const summary = (m) => ({
  views: m.stats.views, types: m.stats.types, questions:m.stats.questions,
  moves:m.stats.moves, links:m.stats.links, issued:m.stats.issued,
  confirmed:m.stats.confirmed, refuted:m.stats.refuted, unresolved:m.stats.unresolved,
  terminal:m.stats.terminal, reuse:m.stats.reuse, conflicts:m.stats.conflicts,
});

export class WorldModel {
  constructor(options = {}, knowledge = new Knowledge()) {
    this.knowledge = knowledge;
    this.tracker = gridPermanence();
    this.cache = new Map();
    this.serial = 0;
    for(const {scope} of knowledge.beliefs.claims.values()) {
      if (/^scene\/\d+$/.test(scope)) this.serial=Math.max(this.serial,Number(scope.slice(6)));
    }
    this.stats = {views:0,types:0,questions:0,moves:0,links:0,issued:0,confirmed:0,
      refuted:0,unresolved:0,terminal:0,reuse:0,conflicts:0};
    this.options = options;
    if(options.charts)this.navigation=new ConnectedViews(this);
    if(options.access)this.access=new AccessPlanner(this);
    if(options.matches)this.assignments=new Assignments(options.matches);
    if(options.episodes)this.episodes=new EpisodeMemory();
    if(options.instrument)this.instrument=new Instrument(this);
    if(options.transport)this.transport=new Conveyor(this);
    if(options.production)this.production=new Workshop(this);
    if(options.translation)this.translation=new Translation(this);
    if(options.coupledField)this.coupledField=new FieldLab(this);
    if(options.departure)this.meetings=new Meetings(this);
    if(options.distill)this.conduits=new Conduits(this);
    if(options.diagnose)this.diagnosis=new Diagnosis();
    if(options.recall)this.memory=new Recall(knowledge,options.recall,options.examples,options.fixedBeliefWeight);
    if(options.inquiry)this.research = new Research(this,options.inquiry);
    if(options.refine&&this.research)this.invention=new CoherenceInvention(knowledge);
    if(options.motionInquiry&&this.research)this.probes=new MovementInquiry(this,options.motionInquiry);
    if(options.siteInquiry)this.signals=new SiteInquiry(knowledge,{transfer:options.siteInquiry==='transfer'});
  }
  boundary() {
    this.scope = 'scene/'+(++this.serial);
    this.navigation?.boundary();
    this.access?.boundary();
    this.instrument?.boundary();
    this.transport?.boundary();
    this.production?.boundary();
    this.translation?.boundary();
    this.coupledField?.boundary();
    this.meetings?.boundary();
    this.conduits?.boundary();
    this.diagnosis?.boundary();
    this.tracker.reset();
    this.research?.boundary();
    this.probes?.boundary();
    this.signals?.boundary();
    this.memory?.boundary();
    this.left = new Map();
    this.active = undefined;
    this.local = new Map();
    this.attention = new Map();
    this.motions = new Map();
    this.prior = new Map();
    this.survey = new SemanticWorld(true,new Map(),ontology);
  }
  open(b, scene) {
    const {knowledge:k} = this;
    const g = this.graph = scene ?? this.survey.observe(b);
    if(g.frame!==b.o.frame_hash)throw Error('World on a stale observation');
    this.stats.views++;
    this.menu = b.o.available_action_refs.slice().sort().join('/');
    this.left = this.tracker.begin(b.rows);
    this.field = readObjects(b,g,this.cache,this.options.fragmentsOnly ? [] : this.left);
    this.observation = b.o.observation_ref;
    this.questions = [];
    for(const [key,items] of this.field.byRole) {
      const [role,alternative] = types[items[0].role.prior];
      let id = this.attention.get(key);
      if (!id) {
        id = k.expect({subject:key,relation:'may-play',object:role,scope:'universe',
          when:{menu:this.menu},alternative});
        this.attention.set(key,id);
        this.stats.types++;
      }
      const node = k.bind(g,items[0].id,id);
      for(const item of items.slice(1))g.link(item.id,'poses',node,'expectation');
      // A semantic group licenses an inquiry, not a permanent role.
      const first = items.find(x=>!x.knownRelation) ?? items[0];
      this.questions.push({id,role,alternative,subject:first.id,count:items.length,
        missing:role==='actor'?'action contrast':role==='destination'?'arrival':'intervention'});
    }
    this.stats.questions+=this.questions.length;
    for(const [id,box] of this.left){
      const item=this.field.boxes.get(box.join());
      if(!item)continue;
      item.track=id;
      const link=this.tracker.link(id);
      if(link)this.stats.links++;
      const track=g.node('occurrence/'+id,'component',{box,link});
      g.link(item.id,'observedAs',track,'tracking');
      const control=this.local.get(id);
      if(control?.claim)k.bind(g,track,control.claim);
    }
    return this;
  }
  // Launch predictions before the return. Unmatched alternatives are
  // never sent to a verifier. An abstention is observable too.
  predict(b, trial) {
    if (this.observation !== trial.source) throw Error('Unbound world trial');
    const input=numbered(trial.action);
    const todo = [];
    this.pending={input,todo};
    if (input===6) {
      const {x,y}=trial.action.data;
      const hit=this.field.objects.find(o=>containsPixel(o.entity,x,y));
      if(hit) {
        const type=hit.role.key;
        const context=this.research?.context(b.rows,hit,trial.action);
        const id=this.knowledge.expect({subject:type,relation:'responds-to',object:'contact',
          scope:'universe',when:{menu:this.menu,...(context?{context}:{})},alternative:'passive-or-conditional'});
        const s=this.knowledge.status(id);
        this.pending.hit={id,entity:hit.entity};
        if(s.state==='supported'||s.state==='refuted'){
          todo.push({id,kind:'contact',expected:s.state==='supported'});
          if(this.prior.get(id)!==this.scope)this.stats.reuse++;
        }
      }
    }
    for (const [track,r] of this.local) {
      if(!this.left.has(track))continue;
      const m=r.laws.get(input);
      const result=m && this.knowledge.status(m.claim);
      if (result?.state==='supported') {
        todo.push({id:m.claim,kind:'motion',track,expected:m.vector});
      }
    }
    this.stats.issued+=todo.length;
    const episode=this.episodes?.predict(b,trial);
    const view={ graph:this.graph.tick,...(episode?{episode}:{}), roles:this.questions.length, objects:this.field.objects.length,
      tracks:this.left.size, unassigned:this.field.objects.filter(o=>!o.knownRelation).length,
      ...(this.research?.trial ? {investigation:this.research.link(trial)} : {}),
      ...(this.memory?{analogy:this.memory.issue(b,trial)}:{}),
      tests:todo.slice(), ...(this.active?{actor:this.active}:{}) };
    if(this.invention)view.distinctions=this.invention.issue(view,this.observation,b.o.frame_hash,
      this.options.refine==='relations'?undefined:this.graph,
      this.options.refine==='intervention'?{frame:b.rows,left:this.left,command:trial.command,scope:this.scope}:undefined);
    const experiment=this.probes?.issue(view,b,trial);
    if(experiment)view.movementInquiry=experiment;
    const sites=this.signals?.issue(b,trial,this.scope,this.graph);
    if(sites)view.siteInquiry=sites;
    return view;
  }

  review(event, right) {
    const scores={confirmed:0,refuted:0,unresolved:0};
    for(const t of this.pending.todo) {
      let match;
      if (right && t.kind==='motion') {
        const delta=displacement(this.left,right,t.track);
        if(delta)match=equals(delta,t.expected);
      }
      if(right && t.kind==='contact')match=this.pending.contact===t.expected;
      const result=match===undefined?'unresolved':match?'confirmed':'refuted';
      scores[result]++;
      this.stats[result]++;
    }
    return scores;
  }
  learnMotion(event, right) {
    const {input}=this.pending;
    if(!dirs[input]||!input)return;
    const k=this.knowledge;
    const focus=this.tracker.focus(this.left,right,this.active);
    const seen=source(event,'displacement');
    const records=[];
    // Record a null displacement on a previously tracked actor as well.
    // It can contradict the unconditional law and expose a precondition.
    const candidates = new Set([...this.local.keys(),focus]);
    for(const id of candidates) {
      if(!id)continue;
      const d=displacement(this.left,right,id);
      if(!d)continue;
      const subject=this.field.boxes.get(this.left.get(id).join());
      let r=this.local.get(id);
      if(!r) {
        if(!nonzero(d)||!subject)continue;
        const claim=k.expect({scope:this.scope,subject:id,relation:'controlled-by',
          object:'directional intervention',when:{menu:this.menu},alternative:'spontaneous motion'});
        r={claim,laws:new Map(),samples:new Map()};
        this.local.set(id,r);
      }
      const value=JSON.stringify(d);
      const pose=this.left.get(id).slice(0,2).join();
      const t={scope:this.scope,revision:event.after.o.revision,source:seen.ref,
        command:event.trial.command,role:id,before:{input,pose},outcome:value,origin:pose,frame:event.before.o.frame_hash};
      recordTrial(r.samples,t);
      const law = r.laws.get(input);
      if(law) {
        const agrees=equals(law.vector,d);
        k.justify(law.claim,agrees,seen);
        if (!agrees) {
          const sample=[...r.samples.values()].filter(s=>s.command===t.command).slice(-8);
          const contrast=contrasts(sample,this.scope,t.revision,28);
          if(contrast.pairs?.length)this.stats.conflicts++;
        }
      }
      if (!nonzero(d)) continue;
      this.stats.moves++;
      if (!law) {
        const claim=k.expect({scope:this.scope,subject:id,relation:'moves-by',
          object:d,when:{input},alternative:'obstacle, indirect motion or hidden condition'});
        k.justify(claim,true,seen);
        r.laws.set(input,{claim,vector:d});
      }
      const current=r.laws.get(input);
      if(!equals(current.vector,d))continue;
      // Direction contrast alone is weak. Look for a return to an old
      // position or for different outcomes on the same starting picture.
      const alternative=[...r.samples.values()].reverse().find(a=>{
        if(a.command===t.command || a.outcome===value) return false;
        const v=JSON.parse(a.outcome);
        if(!nonzero(v))return false;
        const end=right.get(id).slice(0,2).join();
        return (opposite(v,d)&&a.origin===end) ||
          (a.origin===pose && a.frame===event.before.o.frame_hash);
      });
      if(!alternative)continue;
      const other=r.laws.get(alternative.before.input);
      if(!other||!equals(other.vector,JSON.parse(alternative.outcome)))continue;
      if([current,other].some(v=>k.status(v.claim).state!=='supported'))continue;
      k.justify(r.claim,true,{...seen,kind:'contrast',contrast:alternative.source},[current.claim,other.claim]);
      const sign=this.attention.get(subject?.role.key);
      if(sign && k.meaning(sign).object==='actor')k.justify(sign,true,seen,[r.claim]);
      if(id===focus)this.active=id;
      records.push(r.claim);
    }
    return records;
  }
  observe(event) {
    const {credit,before,after,trial}=event;
    if(!this.pending||trial.source!==this.observation)throw Error('Unmatched public return');
    const right=credit?undefined:this.tracker.locate(after.rows);
    const k=this.knowledge;
    let learned;
    if(credit) {
      this.stats.terminal++;
      const terminal=k.expect({subject:trial.strategy,relation:'preceded',
        object:'credited transition',scope:this.scope,when:{menu:this.menu},
        alternative:'progress already prepared or spontaneous'});
      k.justify(terminal,true,source(event,'credit'));
      // We observed an outcome, not a fictitious movement on the next board.
      learned=terminal;
    } else if(this.pending.hit) {
      const {id,entity:e}=this.pending.hit;
      const [x,y]=e.bbox;
      this.pending.contact=e.mask.some(([u,v])=>before.rows[y+v][x+u]!==after.rows[y+v][x+u]);
      k.justify(id,this.pending.contact,source(event,'local-response'));
      this.prior.set(id,this.scope);
    }
    const result=this.review(event,right);
    const controls=right?this.learnMotion(event,right):[];
    const inquiry=this.research?.settle(event);
    const distinctions=this.invention?.settle(inquiry,after.o.observation_ref);
    const movementInquiry=this.probes?.settle(event);
    const siteInquiry=this.signals?.settle(event);
    const analogy=this.memory?.receive(event);
    this.diagnosis?.observe({trial,credit,changed:event.changed,outcome:event.outcome,
      from:before.o.frame_hash,to:after.o.frame_hash,after:after.o.observation_ref,review:{...result,analogy}});
    const network=this.conduits?.observe(event);
    const encounter=this.meetings?.observe(event);
    const motion=this.coupledField?.observe(event);
    const language=this.translation?.observe(event);
    const balance=this.production?.observe(event);
    const transfer=this.transport?.observe(event);
    const calibration=this.instrument?.observe(event);
    const passage=this.navigation?.observe(event);
    const access=this.access?.observe(event);
    const diagnosis=this.diagnosis?.flush();
    const episode=this.episodes?.receive(event);
    this.pending=undefined;
    return {...result,controls,...(siteInquiry?{siteInquiry}:{}),...(movementInquiry?{movementInquiry}:{}),...(distinctions?{distinctions}:{}),...(access?{access}:{}),...(passage?{passage}:{}),...(episode?{episode}:{}),...(calibration?{calibration}:{}),...(transfer?{transfer}:{}),...(balance?{balance}:{}),...(language?{language}:{}),...(motion?{motion}:{}),...(encounter?{encounter}:{}),...(network?{network}:{}),...(diagnosis?{diagnosis}:{}),...(analogy?{analogy}:{}),...(inquiry?{investigation:inquiry}:{}),...(learned?{terminal:learned}:{})};
  }
  report() {
    return {stats:summary(this),claims:this.knowledge.keys.size,
      witnesses:this.knowledge.beliefs.proofs.size,journal:this.knowledge.checkpoint(),
      ...(this.episodes?{episodes:this.episodes.export()}:{}),
      ...(this.diagnosis?{diagnoses:{...this.diagnosis.counts}}:{})};
  }
}

export function withWorld(team,pilot,world) {
  pilot.share?.(world);
  return {
    boundary:()=>team.boundary(),
    async decide(b) {
      world.open(b,pilot.perceive?.(b));
      return team.decide(b);
    },
    feedback:(next)=>team.feedback(next),
    receipt:()=>team.receipt(),
    report:()=>world.report(),
  };
}
