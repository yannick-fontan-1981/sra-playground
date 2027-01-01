// Positive control only. Supply the missing linkage using the earlier
// geometry and hand-constructed dependency. Reuse the same compiler and
// physical search as the induced version so that weights do not change.
import {landing} from './crossing-realization.mjs';
import {at} from './site-affordances.mjs';
import {canonical} from './knowledge.mjs';

export function prescribed(g,x,need,ctx,ledger,settings){
  if(!ctx.menu.includes(5)||!x.state.mirrors.length)return;
  const p=landing(g,x.state,need.sites,ledger,settings,
    {walk:need.walk,limit:need.stock.available.length});
  if(!p?.units.length||!ledger.pay(4+p.units.length)||!ctx.cost.assess(4))return;
  const input=at('participant',[p.from]),material=at('surface',p.units);
  const target=at('participant',need.sites);
  const angle=at('carrier',[p.at],p.mirror);
  const selected=[
    {effect:angle,requires:[],loss:[]},
    {effect:material,requires:[],loss:[]},
    {effect:input,requires:[material],loss:[]},
    {effect:target,requires:[angle,input],loss:[canonical(input)],
      observation:{from:p.from,to:p.to,via:p.at,index:p.mirror}}
  ];
  return {selected,proof:{goal:target,provided:true,selected}};
}
