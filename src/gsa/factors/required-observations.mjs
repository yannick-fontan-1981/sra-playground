// A rule that appears sufficient for a public outcome might merely
// describe the action itself. Keep the facts which distinguish its
// credited uses from its observed nonterminal uses, including ambiguities
// between correlated tests. An unplayed alternative is not an example.
import {requirements,testRequirements} from './requirements.mjs';

const axes=['role','delta','relation'];
const group=(terms,axesUsed)=>{
  const facts=new Set(),known=new Set();
  for(const k of axesUsed){
    if(!terms[k]?.length)continue;
    known.add(k);
    for(const x of terms[k])facts.add(k+'/'+x);
  }
  return {known,facts};
};
const axis=k=>k.slice(0,k.indexOf('/'));
function material(facts,terms){
  return terms.map(t=>facts.known.has(axis(t))?facts.facts.has(t):undefined);
}
const distinct=x=>[...new Set(x)];
const avg=a=>a.reduce((v,x)=>v+x,0)/Math.max(1,a.length);

// Positive witnesses nominate observations to be present. Negative
// witnesses can disprove that joint sufficiency. A missing axis cannot
// disprove a prediction. The hypothesis is local to the measured role
// vocabulary. A false feature says a cue was not produced by this view.
export function sufficient(episodes,{context=true,width=4,limit=800}={}){
  const used=context?axes:['role'];
  if(!episodes.length)return {status:'insufficient'};
  const examples=episodes.flatMap((t,i)=>[
    {ref:[i,1],evidence:group(t.positive,used),accepted:true},
    ...t.other.map((v,j)=>({ref:[i,0,j],evidence:group(v,used),accepted:false}))
  ]);
  const positives=examples.filter(t=>t.accepted);
  const terms=[...positives[0].evidence.facts]
    .filter(k=>positives.every(t=>t.evidence.facts.has(k))).sort();
  const rows=examples.map(t=>({ref:t.ref,accepted:t.accepted,facts:material(t.evidence,terms)}));
  const model=requirements(rows,{width,limit});
  const roles=model.alternatives?.flatMap(a=>a.flatMap(q=>q.terms.map(({j})=>axis(terms[j]))));
  return {model,terms,status:model.status,width:model.width,attempts:model.attempts,
    axes:distinct(roles??[]),joint:!!model.alternatives?.every(a=>a.some(q=>q.terms.every(({j})=>axis(terms[j])!=='role'))),
    controls:rows.length-episodes.length};
}
function compactChoices(model){
  // Selection among indistinguishable explanations must not depend on
  // syntax. Represent each group of aliases as one question.
  return model.alternatives.map(alt=>alt.map(g=>g.terms.map(t=>t.j)));
}
export function expectedTerms(h){
  if(h.status!=='proposed')return;
  return compactChoices(h.model).map(alt=>alt.map(a=>a.map(j=>h.terms[j])));
}
const proposed=m=>m.status==='proposed';
export function fitEnds(episodes,options={}){
  const {context=true,onlyConflict=false}=options;
  const trySet=list=>{
    if(!context)return sufficient(list,{...options,context:false});
    if(onlyConflict){
      const basic=sufficient(list,{...options,context:false});
      if(basic.status!=='unexplained'&&basic.status!=='beyond-width')return basic;
    }
    return sufficient(list,options);
  };
  const common=trySet(episodes);
  // If a single conjunction fails, consider distinct circumstances.
  // Never report failure to finish the search as evidence for a split.
  const hypotheses=proposed(common)?[common]:episodes.length>1&&
    ['unexplained','beyond-width'].includes(common.status)?episodes.map(e=>trySet([e])):[common];
  return {common,hypotheses,available:hypotheses.filter(proposed)};
}
export function evaluateEnd(h,q,control){
  if(!proposed(h))return;
  const facts=material(group(q,axes),h.terms);
  const prior=control&&material(group(control,axes),h.terms);
  const condition=testRequirements(h.model,facts);
  const before=prior&&testRequirements(h.model,prior);
  const estimates=[],changes=[];
  for(const choice of h.model.alternatives){
    let success=1;
    const gain=[];
    for(const alias of choice){
      const after=alias.terms.map(({j,expected})=>facts[j]==null?0:+(facts[j]===expected));
      success*=avg(after);
      if(prior&&after.some(Boolean)){
        const changed=alias.terms.filter(({j,expected})=>facts[j]===expected&&prior[j]===!expected);
        if(changed.length)gain.push(changed.map(({j})=>h.terms[j]));
      }
    }
    if(success&&gain.length)changes.push(gain);
    estimates.push(success);
  }
  return {condition,before,score:avg(estimates),changes,enabled:condition===true&&before===false};
}
export function contribution(fit,facts,other){
  const votes=fit.available.map(h=>evaluateEnd(h,facts,other));
  return {score:avg(votes.map(t=>t.score)),sure:votes.length>0&&votes.every(t=>t.condition===true),
    impossible:votes.length>0&&votes.every(t=>t.condition===false),
    enabled:votes.length>0&&votes.every(t=>t.enabled),witness:votes.flatMap(t=>t.changes)};
}
