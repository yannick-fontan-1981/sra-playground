// A sign with several arguments can have a known joint effect even
// before the effect on each argument is identifiable. Keep a bounded
// sample of competing meanings. The sample is not a probability model.
import {sameSequence as equal} from './collections.mjs';
import {roleStock as stock} from './glyph-keys.mjs';
import {partitionBy,contingentPlan} from './opportunity.mjs';
import {expression,glyph} from './glyph-effects.mjs';
import {advance,horizon} from './horizon.mjs';
import {admissible} from './tides.mjs';

function* vectors(domains,prefix=[]){
  if(domains.length===prefix.length){yield prefix.slice();return}
  for(const x of domains[prefix.length]){
    prefix.push(x);yield* vectors(domains,prefix);prefix.pop();
  }
}

// A decomposition can have predicted a different sign correctly and
// still conflate opposed roles. A joint reading does not certify the
// extrapolated contribution of each part. Keep it as a testable rival.
export function extrapolation(book,t,law){
  if(!book.experiments?.separate||!book.study?.factor||
      !law?.causes?.some(v=>v.name!=='relation'))return;
  const {basis}=book.study.effects.views.find(v=>v.name==='relation');
  const {shape:form,slots}=glyph(t);
  const unresolved=slots.flatMap((s,i)=>{
    const [name]=expression([t],s.address).relation;
    return basis.query([name])?[]:[i];
  });
  if(!unresolved.length)return;
  return {form,unresolved,effect:law.effect,kept:law.kept,
    support:law.causes.map(({name,tested,errors})=>({name,tested,errors}))};
}

export function meanings(book,g,{limit=64,noEquations=false}={}){
  const study=book.study;
  if(!study?.factor)return;
  const terms=study.effects.views.find(v=>v.name==='relation')?.basis;
  if(!terms)return;
  const marks=g.stock.concat(g.choices[0].flat());
  const unknown=new Map();
  for(const t of marks){
    const law=book.law(t),rival=extrapolation(book,t,law);
    if(!law||rival)unknown.set(glyph(t).shape,{t,rival});
  }
  if(!unknown.size)return;
  const pool=new Set([0]),witnesses=[];
  for(const t of study.examples.values()){
    const fact=study.forecast(t);
    if(!fact||!fact.causes.every(q=>q.name==='relation'))continue;
    for(const n of fact.effect){pool.add(n);pool.add(-n)}
    witnesses.push({form:glyph(t).shape,effect:fact.effect,installed:fact.installed});
  }
  if(pool.size===1)return;
  const amounts=[...pool].sort((a,b)=>a-b);
  const symbols=[],domains=[];
  let bound=1;
  for(const [form,{t,rival}]of unknown){
    const observed=study.memory.get(form);
    if(observed?.readings.size>1)return;
    const kept=observed?[...observed.readings]:
      g.stock.some(p=>glyph(p).shape===form)?[true]:[false,true];
    const names=glyph(t).slots.map(s=>expression([t],s.address).relation[0]);
    const dimensions=names.map((k,i)=>{
      const known=!noEquations&&terms.query([k]);
      if(known)return [known.value];
      return rival?[...new Set([...amounts,rival.effect[i]])]:amounts;
    });
    bound*=dimensions.reduce((p,d)=>p*d.length,kept.length);
    if(bound>limit)return;
    const sum=noEquations?undefined:terms.query(names);
    symbols.push({form,names,kept,sum,...rival&&{rival}});
    domains.push(...dimensions,kept);
  }
  const alternatives=[];
  for(const trial of vectors(domains)){
    let k=0;
    const assignment=[],effects=[];
    for(const s of symbols){
      const effect=trial.slice(k,k+s.names.length);k+=s.names.length;
      effects.push({form:s.form,effect,kept:trial[k++]});
      for(const [i,name]of s.names.entries())assignment.push([name,effect[i]]);
    }
    if(noEquations||terms.compatible(assignment)===true)alternatives.push(effects);
  }
  if(!alternatives.length)return;
  return {amounts,witnesses,symbols,bound,alternatives};
}

// Rank the experiments using outcomes visible to the acting student.
// Stable screens do not reveal the endpoint of a rejected action.
// Two hidden failures therefore cannot count as a separated pair.
export function partition(outcomes){
  const {groups,pairs,separated,worst}=partitionBy(outcomes,t=>JSON.stringify(t.observation));
  return {groups,pairs,separated,worst};
}
function simulate(g,i,model,resolve,id,left){
  const first=model.sequence[0].find(t=>t.i===i);
  if(!first)return;
  const next=advance(model.state,first);
  const safe=admissible(next.values,g.limits);
  const last=g.choices.length===1;
  const retained=safe&&!last?stock(g.stock.concat(g.choices[0][i].filter(t=>resolve(t)?.kept))):undefined;
  // A later animation may reveal more than this guaranteed observation.
  const observation={safe,values:safe&&!last?next.values:undefined,retained};
  const path=safe&&g.choices.length<=left&&g.choices.length<=16?
    horizon(model.state,[[first],...model.sequence.slice(1)],{limit:1000}):undefined;
  return {id,values:next.values,rate:next.rate,safe,observation,
    plan:path?.choice.map(t=>t.i),cut:path?.cut};
}
// Only the amounts that can be read at the next decision may
// disambiguate two rates. Neither the rate nor the identity of a
// sampled explanation is observable. A final success is public.
export function viableBranches(models,order,sizes,left,{limit=8192}={}){
  if(!models.length||!sizes.length||sizes.length>16)return;
  const initial=models.map(({state,sequence})=>({state,sequence,turn:0}));
  const options=states=>{
    const t=states[0].turn;
    return t?Array.from({length:sizes[t]},(_,i)=>i):order;
  };
  const predict=({state,sequence,turn},i)=>{
    const action=sequence[turn]?.find(t=>t.i===i);
    if(!action)return;
    const {values,rate}=advance(state,action);
    if(!admissible(values,state.limits))return null;
    const credit=turn+1===sizes.length;
    return {credit,reading:credit?null:values,next:{
      state:{values,rate,limits:state.limits},sequence,turn:turn+1}};
  };
  return contingentPlan(initial,options,predict,{remaining:Math.min(sizes.length,left),limit});
}
export function investigate(book,g,ideas,left,compose,options={}){
  if(!ideas.length)return;
  const domain=meanings(book,g,options);
  if(!domain)return;
  const trials=ideas.map(t=>({i:t.i,outcomes:[]})),models=[];
  for(const [id,effects]of domain.alternatives.entries()){
    const assumed=new Map(effects.map(t=>[t.form,t]));
    const resolve=t=>assumed.get(glyph(t).shape)??book.law(t);
    const model=compose(resolve);
    if(!model)return;
    if(options.contingent)models.push(model);
    for(const t of trials){
      const outcome=simulate(g,t.i,model,resolve,id,left);
      if(!outcome)return;
      t.outcomes.push(outcome);
    }
  }
  const choices=trials.map(t=>({...t,...partition(t.outcomes),
    safe:t.outcomes.filter(x=>x.safe).length,possible:t.outcomes.filter(x=>x.plan).length}));
  choices.sort((a,b)=>b.safe-a.safe||a.worst-b.worst||b.separated-a.separated||b.possible-a.possible);
  if(models.length){
    const order=choices.map(t=>t.i),sizes=g.choices.map(row=>row.length);
    const all=viableBranches(models,order,sizes,left);
    if(all){
      // A restriction to individually viable explanations is a
      // diagnostic only. It cannot override the original proposal.
      const solvable=new Set(choices.flatMap(t=>t.outcomes.filter(r=>r.plan).map(r=>r.id)));
      const subset=!all.plan&&solvable.size&&solvable.size<models.length?
        viableBranches(models.filter((_,i)=>solvable.has(i)),order,sizes,left):undefined;
      const contingent={sample:models.length,prior:order[0],all,
        ...subset&&{solvable:solvable.size,subset}};
      return {...domain,choices,preferred:all.plan?.action??order[0],contingent};
    }
  }
  return {...domain,choices,preferred:choices[0].i};
}

// A failed observation can refute the entire sample. A singleton
// surviving a finite sample is not, by itself, an identified law.
export function judge(experiment,selection,advanced,measured,remaining){
  const option=experiment?.choices.find(c=>c.i===selection);
  if(!option)return;
  const installed=remaining&&stock(remaining);
  const matches=option.outcomes.filter(t=>t.safe===advanced&&
    (!measured||equal(t.values,measured))&&
    (!installed||t.observation.retained&&equal(t.observation.retained,installed)));
  return {considered:option.outcomes.length,consistent:matches.map(t=>t.id),
    uncovered:matches.length===0,measured,retained:installed,advanced};
}


// Record the exact information contributed by measured equations.
// No sampled amount participates in the reduction.
export function constraints(study,experiment){
  const basis=study.effects.views.find(t=>t.name==='relation')?.basis;
  if(!basis)return;
  return experiment.symbols.map(({form,names,rival})=>{
    const individual=names.map(name=>basis.describe([name]));
    const retained=[...study.memory.get(form)?.readings??[]];
    const result={form,individual,joint:basis.describe(names),retained};
    if(rival){
      const conflict=individual.some((law,i)=>law&&!law.free.length&&Math.abs(law.offset-rival.effect[i])>1e-8);
      const complete=individual.every(law=>law&&!law.free.length);
      result.extrapolation={proposed:rival.effect,verified:conflict?false:complete?true:undefined};
    }
    return result;
  });
}
