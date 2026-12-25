import {save} from './harness.mjs';
import {armsFromStart} from './isolated-arms.mjs';
import {TypedAllocation} from '../../src/gsa/typed-allocation.mjs';
const [code,file]=process.argv.slice(2);
const cases=[false,true].flatMap(memory=>[false,true].map(deposit=>({memory,deposit})));
const arms=await armsFromStart(code,[...cases,{colors:true},{reuse:false},{refill:false},
  {directions:[4,3,2,1,5]},{memory:false,inspect:false},{memory:true,inspect:false}],(k,c)=>new TypedAllocation(k,c));
const interaction=f=>f(arms[3])-f(arms[2])-f(arms[1])+f(arms[0]);
save(file,{code,arms,levels:interaction(t=>t.won)});
