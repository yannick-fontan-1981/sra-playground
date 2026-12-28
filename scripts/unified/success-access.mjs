// Compare public decisions, execution and observations to a frozen
// independently profiled parent. Selecting clients from that parent
// prevents treating the addition of a call as a qualification.
import assert from 'node:assert/strict';
import {read,save,evidence,sum} from './harness.mjs';
import {gather,compareUse} from './success-resources.mjs';

export const uses={
  U225a:{clients:['signals/links','prefixes/assignments','glyph-addresses/solutions','permutation/consistentMaps',
    'bindings/consistent','rhythm/shapeCode','residuals/residuals','glyph-sight/stencil','glyph-sight/readingUnderCover'],
    operation:'collections/intern'},
  U219a:{clients:['contests/opportunities','line-contact/crossings','lattice-chart/ray','processes/ray'],operation:'directed-access/follow'},
  U219b:{clients:['allocation/transfer','setting-pairs/transition','line-contact/applyContact'],operation:'material-flow/batch'}
};
const path=tag=>evidence+tag+'-access.json.gz';
export function report(tag,block=read(path(tag))){
  const {clients,operation}=uses[tag];
  const stats=compareUse(block,clients,t=>{
    const calls=t[operation];
    assert(calls>0);
    return {calls};
  });
  const exercised=new Set(stats.uses.flatMap(t=>t.active));
  const profiles=stats.uses.map(t=>[t.code,t.calls]);
  const covered=clients.filter(x=>exercised.has(x));
  return {...stats,profiles,summary:{...stats.summary,calls:sum(stats.uses,u=>u.calls),covered,
    notObserved:clients.filter(t=>!exercised.has(t))}};
}
if(import.meta.main){
  const [tag,dir]=process.argv.slice(2);
  const input=dir?gather(dir,tag,uses[tag].clients):read(path(tag));
  const result=report(tag,input);
  if(dir)save(path(tag),input);
  console.log(result.source,result.summary);
}
