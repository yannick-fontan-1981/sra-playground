import { compareUnicode, equal } from '../../logos-engine/canonical.ts';
import { compareHistories } from '../inner-voice-histories.ts';
import { checkBudget } from './relations.ts';
import type { Fields, Scalar } from './terms.ts';

// Each option is one earlier witness with candidate bindings evaluated
// before the return. Bindings name procedures, not expected outcomes.
export type Option = { source:string; facts:Fields; values:Fields };
export type Lesson = { source:string; options:readonly Option[]; outcome:Scalar };
type Limit = { tests:number; candidates:number; penalty:number };
type Test = readonly [key:string,value:boolean];
type Rule = { binding:string; when:Test[]; support:string[]; exceptions:string[] };

function* guards(keys:string[],left:number,start=0):Generator<Test[]> {
  yield [];
  if (!left) return;
  for (let i=start;i<keys.length;i++) for (const tail of guards(keys,left-1,i+1)) {
    for (const v of [false,true]) yield [[keys[i]!,v],...tail];
  }
}

export function matches(option:Option,when:Test[]) {
  return when.every(([k,v])=>Object.hasOwn(option.facts,k) && option.facts[k]===v);
}

// A matching history cannot be cherry-picked. Ambiguous or incomplete
// predictions abstain. False, zero and the empty string are valid answers.
function unanimous(options:readonly Option[],binding:string) {
  let value:Scalar|undefined;
  for (const option of options) {
    if (!Object.hasOwn(option.values,binding)) return;
    const next=option.values[binding];
    if (next===undefined || (value!==undefined && value!==next)) return;
    value=next;
  }
  return value;
}

export function learnApplicability(lessons:readonly Lesson[],limit:Limit) {
  for (const n of [limit.tests,limit.candidates,limit.penalty]) checkBudget(n);
  const known=new Map<string,Lesson>(), facts=new Set<string>(), bindings=new Set<string>();
  for (const lesson of lessons) {
    if (!lesson.source) throw new TypeError('Missing evidence');
    const prior=known.get(lesson.source);
    if (prior && !equal(prior,lesson)) throw new TypeError('Conflicting source');
    known.set(lesson.source,lesson);
    for (const option of lesson.options) {
      if (!option.source) throw new TypeError('Missing witness');
      for (const [k,v] of Object.entries(option.facts)) if (typeof v==='boolean') facts.add(k);
      for (const k of Object.keys(option.values)) bindings.add(k);
    }
  }
  const cases=[...known.values()], keys=[...facts].sort(compareUnicode);
  const rules:Rule[]=[];
  let visited=0, score=0, errors=Infinity, complexity=Infinity;
  if (!bindings.size || cases.length<2) return {status:'incomplete',reason:'measurements',visited} as const;
  for (const when of guards(keys,limit.tests)) {
    const selected=cases.map(c=>c.options.filter(o=>matches(o,when)));
    for (const binding of bindings) {
      if (visited===limit.candidates) return {status:'incomplete',reason:'budget',visited} as const;
      visited++;
      const support:string[]=[], exceptions:string[]=[];
      for (const [i,options] of selected.entries()) {
        const v=unanimous(options,binding);
        if (v===undefined) continue;
        const c=cases[i]!;
        (v===c.outcome ? support : exceptions).push(c.source);
      }
      const loss=exceptions.length, gain=support.length-limit.penalty*loss;
      if (support.length<2 || gain<=0 || gain<score) continue;
      if (gain>score || loss<errors || (loss===errors && when.length<complexity)) {
        rules.length=0;
        score=gain; errors=loss; complexity=when.length;
      }
      if (loss===errors && when.length===complexity) rules.push({binding,when,support,exceptions});
    }
  }
  return {status:'complete',visited,score,rules} as const;
}

export function applyApplicability(model:ReturnType<typeof learnApplicability>,options:readonly Option[]) {
  if (model.status!=='complete' || !model.rules.length) return;
  const votes=model.rules.map(rule=>{
    const witnesses=options.filter(o=>matches(o,rule.when));
    return {value:unanimous(witnesses,rule.binding),sources:witnesses.map(w=>w.source)};
  });
  const consensus=compareHistories(votes,v=>v.value===undefined ? null : JSON.stringify(v.value));
  if (consensus.status!=='common') return;
  return {value:votes[0]!.value!,sources:[...new Set(votes.flatMap(v=>v.sources))]};
}
