// A sign with several arguments can have a known joint effect even
// before the effect on each argument is identifiable. Keep a bounded
// sample of competing meanings. The sample is not a probability model.
import {expression,glyph} from './glyph-effects.mjs';
import {advance,horizon} from './horizon.mjs';
import {admissible} from './tides.mjs';

function* vectors(domains,prefix=[]){
  if(domains.length===prefix.length){yield prefix.slice();return}
  for(const x of domains[prefix.length]){
    prefix.push(x);yield* vectors(domains,prefix);prefix.pop();
  }
}

export function meanings(book,g,{limit=64,noEquations=false}={}){
  const study=book.study;
  if(!study?.factor)return;
  const terms=study.effects.views.find(v=>v.name==='relation')?.basis;
  if(!terms)return;
  const marks=g.stock.concat(g.choices[0].flat());
  const unknown=new Map();
  for(const t of marks)if(!book.law(t))unknown.set(glyph(t).shape,t);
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
  for(const [form,t]of unknown){
    const observed=study.memory.get(form);
    if(observed?.readings.size>1)return;
    const kept=observed?[...observed.readings]:
      g.stock.some(p=>glyph(p).shape===form)?[true]:[false,true];
    const names=glyph(t).slots.map(s=>expression([t],s.address).relation[0]);
    const dimensions=names.map(k=>{
      const known=!noEquations&&terms.query([k]);
      return known?[known.value]:amounts;
    });
    bound*=dimensions.reduce((p,d)=>p*d.length,kept.length);
    if(bound>limit)return;
    const sum=noEquations?undefined:terms.query(names);
    symbols.push({form,names,kept,sum});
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
const equal=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
const signature=t=>JSON.stringify([t.form,t.roles]);
const stock=terms=>terms.map(signature).sort();

// Rank the experiments using outcomes visible to the acting student.
// Stable screens do not reveal the endpoint of a rejected action.
// Two hidden failures therefore cannot count as a separated pair.
export function partition(outcomes){
  const groups=new Map();
  for(const t of outcomes){
    const k=JSON.stringify(t.observation);
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(t.id);
  }
  const sizes=[...groups.values()].map(t=>t.length);
  const pairs=outcomes.length*(outcomes.length-1)/2;
  const separated=pairs-sizes.reduce((n,k)=>n+k*(k-1)/2,0);
  return {groups:groups.size,pairs,separated,worst:Math.max(...sizes)};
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
export function investigate(book,g,ideas,left,compose,options={}){
  if(!ideas.length)return;
  const domain=meanings(book,g,options);
  if(!domain)return;
  const trials=ideas.map(t=>({i:t.i,outcomes:[]}));
  for(const [id,effects]of domain.alternatives.entries()){
    const assumed=new Map(effects.map(t=>[t.form,t]));
    const resolve=t=>assumed.get(glyph(t).shape)??book.law(t);
    const model=compose(resolve);
    if(!model)return;
    for(const t of trials){
      const outcome=simulate(g,t.i,model,resolve,id,left);
      if(!outcome)return;
      t.outcomes.push(outcome);
    }
  }
  const choices=trials.map(t=>({...t,...partition(t.outcomes),
    safe:t.outcomes.filter(x=>x.safe).length,possible:t.outcomes.filter(x=>x.plan).length}));
  choices.sort((a,b)=>b.safe-a.safe||a.worst-b.worst||b.separated-a.separated||b.possible-a.possible);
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
  return experiment.symbols.map(({form,names})=>({
    form,individual:names.map(name=>basis.describe([name])),joint:basis.describe(names),
    retained:[...study.memory.get(form)?.readings??[]]
  }));
}
