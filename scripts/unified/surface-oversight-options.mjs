// Experimental settings. No case-specific choices.
import {policies as base} from './surface-options.mjs';
const alter=(key,flags={})=>({...base[key],surface:{...base[key].surface,watch:true,parallel:true,...flags}});
const change=flags=>alter('model',flags);
export const policies=Object.freeze({
  model:change(),prior:base.model,paired:change({watch:false}),window:change({parallel:false}),
  direct:alter('direct'),permuted:alter('permuted'),first:alter('first'),
  denied:change({withhold:true}),separate:change({noJoint:true}),reread:change({continuous:true}),
  delayed:change({lateOnly:true}),forecast:change({noReturn:true}),target:alter('target')
});
