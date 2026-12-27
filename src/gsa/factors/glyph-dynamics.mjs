// Bind public measurements to the marks that were actually chosen.
// Isolated events and endpoint differences are independent readings.
// A new scene, missing stock or failed turn cannot supply a zero.
import {OrderMemory,altered,agrees} from './glyph-order.mjs';
import {GlyphEffects,glyph} from './glyph-effects.mjs';
import {constituent} from './glyph-parts.mjs';
import {GlyphFamilies} from './glyph-families.mjs';
import {by} from './scene.mjs';

const stamp=t=>JSON.stringify([glyph(t).shape,glyph(t).slots.map(s=>s.address)]);
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
export function retained(before,added,after){
  const prior=by(before,stamp),next=by(after,stamp),groups=by(added,stamp),out=[];
  for(const k of new Set([...prior.keys(),...next.keys(),...groups.keys()])){
    const diff=(next.get(k)?.length??0)-(prior.get(k)?.length??0);
    const incoming=groups.get(k)??[];
    if(diff<0||diff>incoming.length)return;
    if(!diff||diff===incoming.length)for(const t of incoming)out.push([t,diff>0]);
  }
  return out;
}

export function compatible(g,next){
  return next&&next.choices.length===g.choices.length-1&&
    same(g.meters.map(t=>t.ink),next.meters.map(t=>t.ink))&&
    g.meters.every((t,i)=>['x','r','b','y','min','max'].every(k=>t[k]===next.meters[i][k]))&&
    g.choices.slice(1).every((s,i)=>s.every((group,j)=>
      same(group.map(stamp).sort(),next.choices[i][j].map(stamp).sort())));
}

export class GlyphDynamics{
  constructor(options={}){
    this.effects=new GlyphEffects(options);
    this.fixed=options.literal;
    this.factor=!this.fixed&&options.parts!==false;
    if(this.factor&&options.argumentOrder)this.orders=new OrderMemory();
    if(this.factor&&(options.morphology||options.covariation))this.analogy={
      noAgreement:!!options.noAgreement,noProfiles:!options.morphology,covariation:!!options.covariation
    };
    this.suspended=new Set();
    this.examples=new Map();
    this.shared=new Set();
    this.memory=new Map();
    this.at=0;
  }
  key(t){return this.fixed?stamp(t):glyph(t).shape}
  install(t,keep,ref,replay=false){
    const k=this.key(t);
    this.examples.set(k,t);
    if(!this.memory.has(k))this.memory.set(k,{readings:new Set(),references:new Set(),n:0,replays:0});
    const row=this.memory.get(k);
    row.readings.add(keep);
    row.references.add(ref);
    row.n++;
    if(replay)row.replays++;
  }
  exchange(t){return this.orders?.suggest(glyph(t).shape,t.roles)}
  forecast(t){
    const rec=this.memory.get(this.key(t));
    if(rec?.readings.size!==1)return;
    const order=this.exchange(t);
    let causes=t.roles.map(role=>this.effects.predict([t],role)?.result);
    if(causes.some(q=>!q)){
      const local=this.orders?.measured(glyph(t).shape,t.roles);
      const moved=local?.effect??order?.forecast;
      if(!moved?.acted||moved.changes.some(([k])=>!t.roles.includes(k)))return;
      const changes=new Map(moved.changes);
      if(causes.some((q,i)=>q&&q.value!==(changes.get(t.roles[i])??0)))return;
      const source=local?{name:'local',source:local.ref,tested:1}:
        {name:'exchange',tested:order.sources[0].support.length,sources:order.sources};
      causes=t.roles.map((role,i)=>causes[i]??{...source,value:changes.get(role)??0,errors:0});
    }
    const effect=causes.map(q=>Math.round(q.value));
    if(causes.some((q,i)=>Math.abs(q.value-effect[i])>1e-9))return;
    // A second, independently tested reading can withhold a projection.
    // It may not install a new quantitative law from its own forecast.
    if(order&&agrees(order,altered(t.roles,effect))===false)return;
    return {kept:rec.readings.has(true),effect,n:rec.n,replays:rec.replays,
      causes,installed:rec.references.values().next().value};
  }
  // The family is a disposable view of direct evidence. Rebuild it
  // when a new observation changes an equation, also dropping any
  // earlier reading that has become inconsistent or underdetermined.
  hypothesize(t){
    if(!this.analogy||this.examples.size<3||this.memory.has(this.key(t))||this.suspended.has(this.key(t)))return;
    if(this.turn!==this.at){
      this.turn=this.at;
      this.family=new GlyphFamilies(this.analogy);
      this.guesses=new Map();
      for(const known of this.examples.values()){
        const law=this.forecast(known);
        if(!law||!law.causes.every(q=>q.name==='relation'))continue;
        const {effect,kept,installed,causes}=law;
        this.family.record(known,{effect,kept},{installed,
          evidence:causes.map(q=>q.proof.map(p=>p.source.ref))});
      }
    }
    const k=this.key(t);
    if(!this.guesses.has(k)){
      const proposal=this.family.propose(t,['effect','kept']);
      const law=proposal&&{...proposal.outcome,n:0,replays:0,analogy:proposal};
      this.guesses.set(k,law);
    }
    return this.guesses.get(k);
  }
  // An unexpected aggregate need not identify an erroneous part.
  // Stop relying on the involved guesses without declaring them false
  // or retracting observations of the other, already measured marks.
  suspend(used){
    const held=[];
    for(const t of used??[])if(t.reading?.analogy){
      const form=t.reading.analogy.form;
      if(!this.suspended.has(form))held.push(form);
      this.suspended.add(form);
    }
    return held;
  }
  // A recurring inner sign and its residue are a testable comparison.
  // Their measured difference is descriptive until it predicts other pairs.
  contrasts(){
    if(!this.factor)return [];
    const known=[...this.examples.values()].flatMap(t=>{
      const law=this.forecast(t);
      return law?[{sign:glyph(t),law}]:[];
    });
    const comparisons=[];
    for(const {sign,law}of known){
      const parts=[];
      for(const {sign:core,law:prior}of known){
        const match=constituent(sign,core);
        if(!match)continue;
        const {order,offset,extra}=match;
        parts.push({whole:sign.shape,base:core.shape,offset,extra,
          delta:order.map((j,i)=>law.effect[j]-prior.effect[i]),retention:[prior.kept,law.kept]});
      }
      const shortest=Math.min(...parts.map(t=>t.extra.length));
      comparisons.push(...parts.filter(t=>t.extra.length===shortest));
    }
    return comparisons;
  }
  observe(g,i,next,events){
    const incoming=g.choices[0][i],all=g.stock.concat(incoming);
    const updates=[],isolated=[];
    const prior=new Map();
    if(this.analogy)for(const t of incoming){
      const law=this.hypothesize(t);
      if(law)prior.set(this.key(t),{t,law});
    }
    const id=++this.at;
    const installation=compatible(g,next)?retained(g.stock,incoming,next.stock):undefined;
    if(installation){
      const delta=next.values.map((v,j)=>v-g.values[j]);
      if(delta.every((v,j)=>!v||all.some(t=>t.roles.includes(j)))){
        const ref={turn:id,mode:'endpoints'};
        updates.push(...this.effects.teach(all,delta.entries(),ref));
        for(const [t,k]of installation)this.install(t,k,ref);
        for(const t of g.stock)this.install(t,true,ref,true);
      }
    }
    const paired=updates.length>0;
    if(events){
      for(const e of events){
        const mark=all.find(t=>t.form===e.form&&same(t.roles,e.roles));
        if(!mark)continue;
        const ref={turn:id,mode:'pulse',index:e.index};
        updates.push(...this.effects.teach([mark],e.roles.map((j,k)=>[j,e.effect[k]]),ref));
        this.install(mark,e.kept,ref,!incoming.includes(mark));
        isolated.push({at:e.index,shape:glyph(mark).shape,addresses:e.roles,effect:e.effect,kept:e.kept});
      }
    }
    const order=this.orders&&trackOrders(this.orders,isolated,id);
    const changes=updates.flatMap(q=>q.reports);
    const contrasts=this.contrasts().filter(t=>{
      const id=JSON.stringify(t);
      if(this.shared.has(id))return false;
      this.shared.add(id);return true;
    });
    // Score only if the new observation has independently determined
    // both attributes. A forecast cannot be its own supervision.
    const readings=[...prior].map(([form,{t,law}])=>{
      const actual=this.forecast(t);
      const verified=actual&&actual.causes.every(q=>q.name==='relation')?
        same(actual.effect,law.effect)&&actual.kept===law.kept:undefined;
      return {form,predicted:law.analogy.outcome,verified};
    });
    return {turn:id,paired,contrasts,...order&&{order},...readings.length&&{readings},
      equations:updates.length,independent:changes.filter(q=>q.update==='independent').length,
      conflicts:[...new Set(changes.filter(q=>q.update==='contradiction').map(t=>t.name))],isolated};
  }
}

function trackOrders(memory,isolated,turn){
  // Freeze each question before this observation can teach any law.
  const packets=isolated.flatMap(({at,shape,addresses,effect})=>{
    if(addresses.length<2)return [];
    const sample={symbol:shape,context:turn,args:addresses,effect:altered(addresses,effect)};
    return [{at,sample,proposal:memory.suggest(shape,addresses)}];
  });
  const confirmed=[],contrasts=[];
  for(const {at,sample,proposal}of packets){
    if(proposal)confirmed.push({at,proposal,agrees:agrees(proposal,sample.effect)});
    const row=memory.observe(sample,{turn,at},proposal??null);
    if(row)contrasts.push(...row.contrasts);
  }
  if(confirmed.length||contrasts.length)return {checked:confirmed,contrasts};
}

export function explanation(t,law){
  const {shape,slots,joins}=glyph(t);
  return {shape,slots:slots.map(({address,parts})=>({address,parts:parts.map(({at,size,strokes})=>({at,size,strokes}))})),joins,
    causes:law?.causes,installation:law?.installed,...law?.analogy&&{analogy:law.analogy}};
}
