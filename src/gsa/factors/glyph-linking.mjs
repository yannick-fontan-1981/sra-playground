// Connect a sign alphabet and an independently colored scale through
// measured effects. Keep the directly visible roles separate until all
// competing correspondences have been tested on the same observations.
import {Associations} from './glyph-addresses.mjs';
import {ContextReadings} from './glyph-contexts.mjs';
import {continued as reconsider} from './glyph-revision.mjs';
import {compatible,retained} from './glyph-dynamics.mjs';
import {expression} from './glyph-effects.mjs';
import {GlyphFamilies} from './glyph-families.mjs';
import {pulses,admissible} from './tides.mjs';
import {decant} from './meters.mjs';
import {Reserves,Rates} from './rates.mjs';
import {separate,separation} from './emergent-units.mjs';

const id=JSON.stringify;
import {roleKey as stamp} from './glyph-keys.mjs';
const labels=g=>[...g.colors.keys()];
const targets=g=>g.meters.map(t=>t.ink);
function words(g,marks){
  const terms=new Map();
  for(const [ink,slot]of g.colors){
    const names=expression(marks,slot)?.relation;
    if(names?.length)terms.set(ink,names);
  }
  return terms;
}

export function bind(g,links){
  if(!g||!links)return;
  const map=new Map(links),codes=new Map(),slots=[];
  for(const [ink,k]of g.colors){
    const to=g.meters.findIndex(t=>t.ink===map.get(ink));
    if(to<0||slots.includes(to))return;
    slots[k]=to;
    codes.set(ink,to);
  }
  if(codes.size!==g.meters.length)return;
  if(slots.every((v,k)=>k===v))return g;
  function assign(t){
    return {...t,roles:t.roles.map(j=>slots[j]),
      points:t.points.map(([x,y,j])=>[x,y,slots[j]])};
  }
  return {...g,colors:codes,stock:g.stock.map(assign),
    choices:g.choices.map(pair=>pair.map(group=>group.map(assign)))};
}

export function evidenceFor(g,i,n,film,turn){
  const active=g.choices[0][i],all=g.stock.concat(active);
  const emit=(marks,delta,index)=>({
    terms:words(g,marks),delta:new Map(g.meters.map((m,j)=>[m.ink,delta[j]])),
    source:{turn,...index!=null&&{index}}
  });
  if(film?.length){
    const signals=[];
    const {other,final}=pulses(g,film,signals);
    const items=new Map(all.map(t=>[stamp(t),t]));
    if(final&&signals.length&&other.every(t=>signals.some(v=>v.index===t.index))&&
       id(signals.map(stamp).sort())===id(all.map(stamp).sort()))
      return signals.map(t=>emit([items.get(stamp(t))],t.delta,t.index));
  }
  if(compatible(g,n)&&retained(g.stock,active,n.stock))
    return [emit(all,n.values.map((v,j)=>v-g.values[j]))];
  return [];
}
function describe(rows){
  return rows.map(({terms,delta,source})=>({source,terms:[...terms],delta:[...delta]}));
}
function testOffer(g,group,answers,known){
  const all=g.stock.concat(group),terms=words(g,all);
  const patterns=new Set(),forecasts=[],channels=targets(g);
  for(const {links,basis} of answers){
    const slots=new Map(links.map(([k,v])=>[v,k]));
    const names=channels.map(q=>terms.get(slots.get(q))??[]);
    const partition=names.map(ns=>id(ns.slice().sort()));
    patterns.add(id(partition.map((s,j)=>names[j].length?partition.indexOf(s):-1)));
    const deltas=names.map(ns=>ns.length?basis.query(ns)?.value:0);
    if(deltas.every(Number.isSafeInteger))forecasts.push(g.values.map((v,j)=>v+deltas[j]));
  }
  const safe=forecasts.filter(v=>admissible(v,g.limits));
  const unanimous=safe.length>0&&safe.length===answers.length&&new Set(safe.map(id)).size===1;
  const fresh=new Set(group.filter(t=>!known.has(t.form)).map(t=>t.form)).size;
  return {partitions:patterns.size,fresh,possible:safe.length,computed:forecasts.length,
    projection:unanimous?safe[0]:undefined};
}
// A trial can be informative when several quantities will co-vary.
// Uncertain correspondence alone never supplies a numeric forecast.
export function diagnostic(g,atlas,known,avoid,left){
  const answers=atlas.candidates();
  const rejected=[];
  const experiments=g.choices[0].map((group,i)=>({i,...testOffer(g,group,answers,known)}));
  const viable=experiments.filter(t=>{
    if(avoid.has(t.i))return false;
    if(t.computed&&t.computed===answers.length&&!t.possible){rejected.push(t.i);return false}
    return true;
  });
  if(!viable.length||left<1)return;
  viable.sort((a,b)=>Number(!!b.projection)-Number(!!a.projection)||b.possible-a.possible||
    b.partitions-a.partitions||b.fresh-a.fresh);
  const {i,projection}=viable[0];
  const proof={law:'viability',phase:'correspondence',selection:i,used:[],values:g.values,limits:g.limits,
    remaining:g.choices.length,projection,winning:false,correspondence:{
      hypotheses:atlas.result.truncated?null:answers.length,experiments,rejected}};
  return {command:{d:g.directions[i]},projection,proof,terminal:!!projection&&g.choices.length===1,
    utility:2+Math.log2(1+viable[0].partitions)};
}

// A visible persistence property does not depend on which quantity a
// color names. Induce it even when an effect cannot be assigned yet.
export function persistence(g,selection,archive,unit,options){
  if(!options?.morphology&&!options?.covariation)return [];
  const family=new GlyphFamilies({noProfiles:!options.morphology,noAgreement:!!options.noAgreement,
    covariation:!!options.covariation});
  for(const [k,item]of archive.entries()){
    const scene=unit?separate(item.g,unit):item.g;
    const after=unit?separate(item.next,unit):item.next;
    if(!compatible(scene,after))continue;
    const stable=retained(scene.stock,scene.choices[0][item.i],after.stock);
    for(const [mark,kept]of stable??[])family.record(mark,{kept},{sample:k});
  }
  return g.choices[0][selection].flatMap((mark,i)=>{
    const proposal=family.propose(mark,['kept']);
    return proposal?[{i,form:mark.form,kept:proposal.outcome.kept,from:proposal.readings}]:[];
  });
}
// What does the current picture imply if a particular dictionary were
// correct? These exercises read only earlier transitions. A forecast
// under one dictionary never becomes another dictionary's evidence.
export function alternatives(g,selection,answers,archive,unit,options){
  if(!archive.length||!answers.length||answers.length>24||archive.length*answers.length>96)return;
  const scenarios=[];
  for(const {links}of answers){
    const read=frame=>{
      const positioned=bind(frame,links);
      return unit?separate(positioned,unit):positioned;
    };
    const book=new Rates(options);
    for(const row of archive)book.see(read(row.g),row.i,row.visible,read(row.next));
    const mapped=read(g),incoming=mapped.choices[0][selection],all=mapped.stock.concat(incoming);
    const laws=all.map(t=>book.law(t));
    const novel=incoming.flatMap((t,i)=>{
      const law=laws[mapped.stock.length+i];
      if(!law?.analogy)return [];
      return [{i,form:t.form,roles:t.roles,effect:law.effect,kept:law.kept,
        witnesses:law.analogy.readings.length}];
    });
    const projection=g.values.slice();
    if(laws.every(Boolean)){
      for(const [i,t]of all.entries())
        t.roles.forEach((j,k)=>projection[j]+=laws[i].effect[k]);
      scenarios.push({links,novel,projection,admissible:admissible(projection,g.limits)});
    }else scenarios.push({links,novel});
  }
  const quantified=scenarios.filter(t=>t.projection);
  const outcomes=new Set(quantified.map(x=>id(x.projection)));
  const identity=scenarios.findIndex(t=>t.links.every(([a,b])=>a===b));
  const common=scenarios[0].novel.flatMap(t=>{
    const rivals=scenarios.map(v=>v.novel.find(q=>q.i===t.i&&q.form===t.form));
    if(!rivals.every(Boolean))return [];
    const retention=rivals.every(q=>q.kept===t.kept);
    const effect=rivals.every(q=>id(q.effect)===id(t.effect));
    return retention||effect?[{i:t.i,form:t.form,...retention&&{kept:t.kept},...effect&&{effect:t.effect}}]:[];
  });
  for(const q of persistence(g,selection,archive,unit,options)){
    const item=common.find(t=>t.i===q.i);
    if(item)Object.assign(item,q);else common.push(q);
  }
  return {scenarios,common,quantified:quantified.length,outcomes:outcomes.size,
    ...identity>=0&&{identity}};
}

export function checkAlternatives(choices,next,measurement,selected,answers){
  if(!choices||!measurement||!next)return;
  const {scenarios,common,identity}=choices;
  const scored=scenarios.flatMap((r,i)=>r.projection?[{i,correct:id(r.projection)===id(next.values)}]:[]);
  const among=scored.filter(t=>t.correct).map(t=>t.i);
  const prior=scored.find(t=>t.i===identity);
  return {scored:scored.length,among,...prior&&{identity:prior.correct},
    common:common.flatMap(t=>{
      const mark=selected[t.i];
      if(mark?.form!==t.form)return [];
      const witness=measurement.find(([q])=>q===mark);
      const result={form:t.form};
      if(witness&&t.kept!=null)result.retained=witness[1]===t.kept;
      if(t.effect&&answers?.length){
        const readings=answers.map(({basis})=>mark.roles.map(k=>{
          const terms=expression([mark],k)?.relation;
          return terms&&basis.query(terms)?.value;
        }));
        if(readings.flat().every(Number.isFinite)&&new Set(readings.map(id)).size===1){
          result.measured=readings[0];
          result.effect=id(result.measured)===id(t.effect);
        }
      }
      return [result];
    })};
}

export class LinkedReserves extends Reserves{
  constructor(options){
    super(options);
    this.calibration=options;
    this.moment=0;
  }
  boundary(){
    super.boundary();
    this.raw=undefined;
    this.epochs?.boundary();
    this.tried=new Map();
  }
  setup(g){
    if(this.atlas){
      this.book=new Rates(this.calibration);
      this.derived=undefined;
      this.visited.clear();
      this.tried.clear();
      this.failedUnits?.clear();
    }
    this.atlas=new Associations(labels(g),targets(g));
    if(this.calibration.revise)this.epochs=new ContextReadings(labels(g),targets(g));
    this.archive=[];
    this.units=undefined;
    this.forms=new Set();
  }
  parse(s,menu){
    return decant(s,menu,true,this.atlas?.labels??true);
  }
  screen(s,menu){
    const g=this.parse(s,menu);
    if(g&&this.atlas?.accepts(labels(g),targets(g)))return bind(g,this.atlas.binding())??g;
    return g;
  }
  propose(s,menu,left){
    const g=this.parse(s,menu);
    this.active=this.raw=undefined;
    if(!g||left<1)return;
    this.raw=g;
    if(!this.atlas?.accepts(labels(g),targets(g)))this.setup(g);
    const links=this.atlas.binding();
    if(links&&!this.epochs?.active){
      const plan=super.propose(s,menu,left,bind(g,links));
      g.avoid=this.active.avoid;
      if(!plan?.projection&&this.epochs&&!this.calibration.noRevisionProbe){
        const rival=this.epochs.question();
        const alternative=rival&&reconsider(rival,this.calibration,this.units,bind,g,left,g.avoid);
        if(alternative?.proof.correspondence.proposals[0].plans){
          alternative.proof.correspondence.provisional=true;
          return alternative;
        }
      }
      if(plan)plan.proof.correspondence={links};
      return plan;
    }
    const key=id([g.values,g.stock.map(stamp),g.choices.map(pair=>pair.map(group=>group.map(stamp)))]);
    if(!this.tried.has(key))this.tried.set(key,new Set());
    g.avoid=this.tried.get(key);
    this.active=g;
    if(this.epochs?.active)return reconsider(this.epochs,this.calibration,this.units,bind,g,left,g.avoid);
    if(!this.moment&&!this.calibration.forceInquiry){
      // Before any measurement, reuse the morphological comparison
      // for a first experiment. A color match has no evidential weight.
      const plan=super.propose(s,menu,left,g);
      if(plan&&!plan.projection){
        const question=diagnostic(g,this.atlas,this.forms,g.avoid,left);
        plan.proof.correspondence={hypotheses:this.atlas.candidates().length,provisional:true,
          alternative:question?.proof.correspondence};
        return plan;
      }
    }
    const reading=this.units?separate(g,this.units):g;
    const plan=diagnostic(reading,this.atlas,this.forms,g.avoid,left);
    if(plan&&this.archive.length){
      const alternativesForTrial=alternatives(reading,plan.proof.selection,this.atlas.candidates(),
        this.archive,this.units,this.calibration);
      if(alternativesForTrial)plan.proof.correspondence.options=alternativesForTrial;
    }
    return plan;
  }
  effect(n,test){
    if(!this.active||!n)return;
    const next=this.screen(n,this.active.directions);
    return !!next&&next.choices.length===this.active.choices.length-1&&
      (!test.projection||id(test.projection)===id(next.values));
  }
  observe(s,n,c,credit,test,film){
    const g=this.raw;
    this.raw=undefined;
    if(!g)return;
    const i=g.directions.indexOf(c.d);
    if(i<0){this.active=undefined;return}
    const next=!credit&&n?this.parse(n,g.directions):undefined;
    const turn=++this.moment,visible=this.book.stableOnly?undefined:film;
    const current=this.atlas.binding();
    const cue=!current&&this.cueOptions&&!this.units&&next?.choices.length===g.choices.length-1&&
      separation(g.choices[0][i],g.stock,next.stock);
    let rows=evidenceFor(g,i,next,visible,turn);
    if(!rows.length&&(cue||this.units)){
      const rule=cue||this.units;
      rows=evidenceFor(separate(g,rule),i,separate(next,rule),visible,turn);
      if(rows.length)this.units=rule;
    }
    let binding;
    // Isolated pulses already provide a direct test. For accumulated
    // variations, compare assignments over stable contexts instead.
    if(this.epochs&&(this.epochs.active||!rows.some(t=>t.source.index!=null))){
      const result=this.epochs.consider(rows,{turn,g,i,next});
      if(this.epochs.active){
        g.avoid.add(i);
        this.active=undefined;
        const continued=next?.choices.length===g.choices.length-1;
        const matched=test?.projection&&continued?id(test.projection)===id(next.values):undefined;
        return {binding:result&&{...result,observations:describe(rows)},complete:!!rows.length,
          continues:continued,matched,learned:0,analysis:{paired:continued,equations:rows.length,
            isolated:[],contrasts:[]}};
      }
    }
    if(!current){
      g.avoid.add(i);
      const parsed=this.units?separate(g,this.units):g;
      for(const mark of parsed.stock.concat(parsed.choices[0][i]))this.forms.add(mark.form);
      const comparison=test?.proof?.correspondence?.options;
      const after=this.units?separate(next,this.units):next;
      const selected=parsed.choices[0][i];
      const installation=comparison&&compatible(parsed,after)&&retained(parsed.stock,selected,after.stock);
      binding=this.atlas.learn(rows);
      const checked=checkAlternatives(comparison,after,installation,selected,this.atlas.candidates());
      if(binding)Object.assign(binding,{observations:describe(rows),...checked&&{checked},...this.units&&{units:this.units}});
    }else if(rows.length&&rows.every(t=>t.source.index!=null)){
      // A changed pulse support refutes a fixed binding, independently
      // of the numerical law of the sign. Reopen the question.
      const m=new Map(current);
      if(rows.some(t=>[...t.delta].some(([k,v])=>v&&![...t.terms.keys()].some(q=>m.get(q)===k)))){
        this.setup(g);
        binding=this.atlas.learn(rows);
        if(binding)Object.assign(binding,{withdrawn:current,observations:describe(rows)});
      }
    }
    const links=this.atlas.binding();
    if(!links){
      if(rows.length){
        this.archive.push({g,i,next,visible});
        if(this.archive.length>32)this.archive.shift();
      }
      this.active=undefined;
      const continued=next?.choices.length===g.choices.length-1;
      const matched=test?.projection&&continued?id(test.projection)===id(next.values):undefined;
      return {binding,complete:rows.length>0,continues:continued,matched,
        learned:0,analysis:{paired:continued,equations:0,isolated:[],contrasts:[]}};
    }
    if(!current||binding?.withdrawn){
      if(this.units)this.derived={rule:this.units,book:new Rates(this.cueOptions)};
      for(const item of this.archive){
        const before=bind(item.g,links),after=bind(item.next,links);
        this.book.see(before,item.i,item.visible,after);
        if(this.derived){
          const {rule,book}=this.derived;
          book.see(separate(before,rule),item.i,item.visible,separate(after,rule));
        }
      }
      if(binding)binding.reanalyzed=this.archive.length;
      this.archive=[];
      this.active=bind(g,links);
    }
    const result=super.observe(s,n,c,credit,test,film);
    return binding?{...result,binding}:result;
  }
}
