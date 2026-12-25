import {armsFromStart} from './isolated-arms.mjs';
import {save} from './harness.mjs';
import {JointOrbits} from '../../src/gsa/joint-orbits.mjs';
const [code,file]=process.argv.slice(2);
const arms=await armsFromStart(code,[{}, {reserveFraction:true}, {noInverse:true}, {noInverse:true,reserveFraction:true},
  {noRestore:true}, {noRestore:true,reserveFraction:true}],
  (k,c)=>new JointOrbits(k,c));
save(file,{code,arms});
