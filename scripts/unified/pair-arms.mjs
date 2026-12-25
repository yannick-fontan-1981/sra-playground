import {save} from './harness.mjs';
import {armsFromStart} from './isolated-arms.mjs';
import {ReciprocalSupport} from './teachers/reciprocal-support.mjs';
const [code,file]=process.argv.slice(2);
const arms=await armsFromStart(code,[{}, {fixed:true}, {noHelper:true}, {noPressure:true},
  {noHelper:true,noPressure:true}, {lockstep:true}],(k,c)=>new ReciprocalSupport(k,c));
save(file,{code,arms});
