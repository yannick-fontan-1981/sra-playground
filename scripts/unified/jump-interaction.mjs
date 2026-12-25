import {save} from './harness.mjs';
import {armsFromStart} from './isolated-arms.mjs';
import {DeliberateJumps} from '../../src/gsa/deliberate-jumps.mjs';
const [code,file]=process.argv.slice(2);
const cases=[false,true].flatMap(associations=>[false,true].map(motifs=>({associations,motifs})));
const arms=await armsFromStart(code,[...cases,{transfer:false}],(k,c)=>new DeliberateJumps(k,c));
const interaction=f=>f(arms[3])-f(arms[2])-f(arms[1])+f(arms[0]);
save(file,{code,arms,levels:interaction(t=>t.won),saved:new Set(arms.slice(0,4).map(a=>a.won)).size===1?
  interaction(t=>-t.cost):null});
