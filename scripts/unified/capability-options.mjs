// One separate allocation of transient facts per public run.
import {policies as base} from './surface-oversight-options.mjs';
const alter=(key,flags={})=>({...base[key],surface:{...base[key].surface,retain:true,distinct:true,...flags}});
const change=flags=>alter('model',flags);
export const policies=Object.freeze({
  model:change(),prior:base.model,memory:change({distinct:false}),expense:change({retain:false}),
  direct:alter('direct'),permuted:alter('permuted'),first:alter('first'),
  withheld:change({withoutUse:true}),double:change({twice:true}),rotate:change({rotate:true}),
  forget:change({forget:true}),target:alter('target'),plain:alter('window')
});
