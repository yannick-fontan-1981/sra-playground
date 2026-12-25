import {save} from './harness.mjs';
import {armsFromStart} from './isolated-arms.mjs';
import {RankedExchange} from '../../src/gsa/ranked-exchange.mjs';
const [code,file]=process.argv.slice(2);
const cases=[false,true].flatMap(infer=>[false,true].map(compare=>({infer,compare})));
const arms=await armsFromStart(code,cases,(k,{infer,compare})=>
  new RankedExchange(k,{infer,weights:compare?undefined:[3]}));
const interaction=f=>f(arms[3])-f(arms[2])-f(arms[1])+f(arms[0]);
save(file,{code,arms,levels:interaction(a=>a.won),saved:new Set(arms.map(a=>a.won)).size===1?
  interaction(a=>-a.cost):null});
