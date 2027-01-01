import {policies as base} from './material-options.mjs';
const alter=(key,flags={})=>({...base[key],surface:{...base[key].surface,transport:true,arrays:true,covers:true,...flags}});
const change=flags=>alter('model',flags);
export const policies=Object.freeze({
  model:change(),prior:base.model,initial:alter('current',{transport:false}),compact:change({transport:false}),
  present:alter('current'),inherited:alter('history'),direct:alter('direct'),permuted:alter('permuted'),first:alter('first'),
  fixed:change({fixedOptics:true}),separated:change({separateControl:true}),
  together:change({atOnce:true}),local:change({ignoreCrossing:true}),paid:change({observeTransport:true}),
  exposed:change({covers:false}),refused:change({noCarry:true}),
  characters:change({arrays:false}),tariff:change({oldTariff:true}),
  forget:change({retain:false}),unread:alter('paid')
});