// Restrict each intervention to an operation of the model. No gate,
// destination, actor or action is designated by these policies.
import {policies as base} from './regional-options.mjs';
const alter=(key,flags={})=>({...base[key],surface:{...base[key].surface,risk:true,services:true,defer:true,...flags}});
const change=flags=>alter('model',flags);
export const policies=Object.freeze({
  model:change(),prior:base.model,hazard:change({services:false}),stages:change({risk:false}),
  direct:alter('direct'),permuted:alter('permuted'),first:alter('first'),
  instant:change({temporary:true}),joint:change({mixActors:true}),all:change({withoutCut:true}),
  paid:change({observeOnly:true}),contest:change({defer:false}),
  unbound:alter('expense'),entire:alter('paid')
});