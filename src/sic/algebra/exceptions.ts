import { equal } from '../../logos-engine/canonical.ts';
import { compareHistories } from '../inner-voice-histories.ts';
import { learnApplicability, matches, type Option } from './applicability.ts';
import { checkBudget } from './relations.ts';
import type { Scalar } from './terms.ts';

// A missing primary answer is distinct from a false answer.
export type Contest = Option & { primary?:Scalar };
export type Feedback = Contest & { outcome:Scalar };
type Limit = { tests:number; candidates:number; rounds:number };
type Phase = 'repair'|'veto'|'fallback';
type Fit = Extract<ReturnType<typeof learnApplicability>,{status:'complete'}>;
type Layer = { phase:Phase; rules:Fit['rules'] };

function decide(layer:Layer,c:Contest) {
  const veto=layer.phase==='veto';
  if ((layer.phase==='fallback')!==(c.primary===undefined)) return;
  const active=layer.rules.filter(r=>matches(c,r.when) && (veto ||
    (Object.hasOwn(c.values,r.binding) && c.values[r.binding]!==c.primary)));
  if (!active.length) return;
  const support=[...new Set(active.flatMap(r=>r.support))];
  const procedures=active.map(r=>r.binding);
  if (veto) return {kind:'veto',procedures,support} as const;
  const vote=compareHistories(active,r=>JSON.stringify(c.values[r.binding]));
  if (vote.status!=='common') return {kind:'conflict',procedures,support} as const;
  return {kind:layer.phase,value:c.values[procedures[0]!]!,procedures,support} as const;
}

// Learn only the incremental effect of a switch. Equivalent predictions
// supply no evidence, and a single regression outweighs all possible gains.
export function learnExceptions(feedback:readonly Feedback[],limit:Limit) {
  for(const n of [limit.tests,limit.candidates,limit.rounds])checkBudget(n);
  const known=new Map<string,Feedback>();
  for(const c of feedback) {
    if (!c.source) throw new TypeError('Missing evidence');
    const prior=known.get(c.source);
    if (prior && !equal(prior,c)) throw new TypeError('Conflicting source');
    known.set(c.source,c);
  }
  let pending=[...known.values()],visited=0;
  const layers:Layer[]=[];
  for(const phase of ['repair','veto','fallback'] as const) {
    for(let i=0;i<limit.rounds;i++) {
      const cases=pending.filter(c=>(phase==='fallback')===(c.primary===undefined));
      const lessons=cases.map(({source,primary,facts,values,outcome})=>{
        const gains:Record<string,boolean>=Object.create(null);
        if (phase==='veto') gains.abstain=primary!==outcome;
        else for(const [key,v] of Object.entries(values)) {
          if(v===primary)continue;
          if(v===outcome)gains[key]=true;
          else if(primary===undefined || primary===outcome)gains[key]=false;
        }
        return {source,options:[{source,facts,values:gains}],outcome:true};
      });
      const fit=learnApplicability(lessons,{tests:limit.tests,penalty:cases.length+1,
        candidates:limit.candidates-visited});
      visited+=fit.visited;
      if(fit.status==='incomplete'){
        if(fit.reason==='budget')return {status:'incomplete',reason:'budget',visited} as const;
        break;
      }
      if(!fit.rules.length)break;
      const layer={phase,rules:fit.rules};
      const covered=new Set<string>();
      for(const c of cases) {
        const decision=decide(layer,c);
        if (!decision)continue;
        if (phase==='veto' || ('value' in decision && decision.value===c.outcome && c.primary!==c.outcome))
          covered.add(c.source);
      }
      if(covered.size<2)break;
      layers.push(layer);
      pending=pending.filter(c=>!decide(layer,c));
    }
  }
  return {status:'complete',visited,layers} as const;
}

export function selectProcedure(model:ReturnType<typeof learnExceptions>,c:Contest) {
  if(model.status==='complete')for(const layer of model.layers) {
    const decision=decide(layer,c);
    if(decision)return decision;
  }
  return {kind:'primary',...(c.primary===undefined?{}:{value:c.primary})} as const;
}
