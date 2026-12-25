import {save} from './harness.mjs';
import {armsFromStart} from './isolated-arms.mjs';
import {MutablePassages} from '../../src/gsa/mutable-passages.mjs';
const [code,file]=process.argv.slice(2);
const cases=[false,true].flatMap(revisit=>[false,true].map(rewrite=>({revisit,rewrite})));
const arms=await armsFromStart(code,[...cases,{side:false}],(k,c)=>new MutablePassages(k,c));
const interaction=f=>f(arms[3])-f(arms[2])-f(arms[1])+f(arms[0]);
save(file,{code,arms,levels:interaction(t=>t.won)});
