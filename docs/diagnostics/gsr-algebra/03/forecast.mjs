import { readFileSync } from 'node:fs';
import { equal } from '../../../../src/logos-engine/kernel.ts';
import { episodes } from '../../../../src/sic/algebra/episodes.ts';
import { induce, predict } from '../../../../src/sic/algebra/conditions.ts';
const read = path => readFileSync(new URL(path,import.meta.url));
const {limits} = JSON.parse(read('../../../../tests/fixtures/gsr-algebra/protocol.json'));
export const budget = {...limits,nodes:limits.assignmentNodes,pairs:28};

export function forecast(history, query, before, observe) {
  const recall = episodes(history);
  const memory = q => {
    const result = recall(q);
    observe?.(q,result);
    return result;
  };
  const past = memory(query).trials.filter(t=>t.outcome !== undefined);
  const fit = induce(memory,query,budget);
  // Same warm-up and observations. The direct lookup memorizes the whole context.
  const same = past.filter(t=>equal(t.before,before));
  const direct = past.length>=2 && same.length && same.every(t=>t.outcome===same[0].outcome)
    ? same[0].outcome : undefined;
  const value = fit.status==='complete' ? predict(fit.models,before) : {status:'incomplete'};
  return {fit,value,direct,lookups:past.length};
}

export function stamp(ref) {
  const [,epoch,rev] = ref.match(/:epoch:(\d+):revision:(\d+):frame:/);
  return {observation_ref:ref,level_epoch:+epoch,revision:+rev,levels_completed:+epoch-1,state:'IN_PROGRESS'};
}
