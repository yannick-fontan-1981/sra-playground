import { equal } from '../../logos-engine/kernel.ts';
import { induce, predict } from './conditions.ts';
import type { Trial } from './contrasts.ts';
import { episodes, type Recall } from './episodes.ts';
import type { Fields } from './terms.ts';

type Question = Parameters<typeof induce>[1] & Recall;
type Read = { op:'recall'; query:Recall };
type Forecast = {
  direct: { op:'exact'; from:Read };
  value: { op:'predict'; from:{ op:'induce'; from:Read } };
};

// Induction must see counterexamples even if the direct lookup was filtered.
export function forecastPlan(query:Question): Forecast {
  const {scope,asOf,role,command} = query;
  const direct:Read = {op:'recall',query};
  const all:Read = {op:'recall',query:{scope,asOf,role,command}};
  const filtered = query.before !== undefined || query.outcome !== undefined || query.unreadable !== undefined;
  return {
    direct:{op:'exact',from:direct},
    value:{op:'predict',from:{op:'induce',from:filtered ? all : direct}},
  };
}

export function runForecast(history:readonly Trial[], query:Question, before:Fields,
  budget:Parameters<typeof induce>[2]) {
  const plan = forecastPlan(query);
  const recall = episodes(history);
  const first = recall(plan.direct.from.query);
  const past = first.trials.filter(t => t.outcome !== undefined);
  let calls = 1, examined = first.examined;
  const branch = plan.value.from;
  const fit = induce(q => {
    // Share within this snapshot only. Preserve the actual query made by
    // induce if a later version adds a constraint or changes the cutoff.
    if (branch.from === plan.direct.from && q.scope===query.scope && q.asOf===query.asOf &&
        q.command===query.command && q.role===query.role && q.before===undefined &&
        q.outcome===undefined && q.unreadable===undefined) return first;
    const next = recall(q);
    calls++;
    examined += next.examined;
    return next;
  }, query, budget);
  const same = past.filter(t => equal(t.before,before));
  const direct = past.length>=2 && same.length && same.every(t=>t.outcome===same[0]!.outcome)
    ? same[0]!.outcome : undefined;
  const value = fit.status==='complete' ? predict(fit.models,before) : {status:'incomplete'} as const;
  return {result:{fit,value,direct,lookups:past.length},cost:{calls,examined}};
}
