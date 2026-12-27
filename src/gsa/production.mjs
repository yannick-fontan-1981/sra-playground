import { bestFirst } from './best-first.ts';

export {multiset,preimage,applyRule,covers} from './factors/material-flow.mjs';
import {schedule} from './factors/material-flow.mjs';

export function produce(stock,goal,rules,budget,options={}){
  return schedule(bestFirst,stock,goal,rules,budget,options);
}
