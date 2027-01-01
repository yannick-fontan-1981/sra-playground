// Each factor is optional. The public input and the budgets are fixed.
import {policies as base} from './crossing-options.mjs';
const alter=(key,flags={})=>({...base[key],surface:{...base[key].surface,materials:true,substrates:true,interim:true,...flags}});
const change=flags=>alter('model',flags);
export const policies=Object.freeze({
  model:change(),prior:base.model,interim:change({materials:false,substrates:false}),
  current:change({substrates:false}),history:change({materials:false}),stable:change({interim:false}),
  direct:alter('direct'),permuted:alter('permuted'),first:alter('first'),
  instant:alter('instant',{interim:false}),refuse:change({refuseInterim:true}),
  paint:change({refuseReading:true,substrates:false}),paid:change({refuseMaterial:true,materials:false}),
  robust:change({corroborate:true}),local:change({localOnly:true,materials:false})
});