// An input is available in a component, not just somewhere on the board.
// Suppress the gates to give an optimistic reachability certificate. A
// new unit is counted only after its own separating boundary is removed.
import {topology} from '../../factors/travel-space.mjs';

export function accountFor(g,s){
  const water=g.water.slice();
  for(const i of s.bridges)water[i]=0;
  const regions=topology({...g,water},true);
  const origins=new Set(s.agents.map(p=>regions[p]).filter(i=>i>0));
  const here=p=>origins.has(regions[p]);
  const available=s.crates.filter(here),distant=s.crates.filter(p=>!here(p));
  const balance=[available.length,distant.length,s.bridges.length];
  function release(site){
    if(!water[site])return [];
    const meet=new Set(g.step.slice(1).map(a=>regions[a[site]]).filter(x=>x>0));
    if(![...meet].some(i=>origins.has(i)))return [];
    return distant.filter(p=>meet.has(regions[p]));
  }
  return {available,distant,balance,regions,here,release};
}

export function transact(stock,from,after){
  const added=after.bridges.filter(i=>!from.bridges.includes(i));
  if(added.length!==1||from.crates.length!==after.crates.length+1)return;
  const [site]=added;
  const released=stock.release(site);
  const [a,b,c]=stock.balance;
  return {site,before:stock.balance,available:stock.available,distant:stock.distant,
    released,accepted:a>0,expected:[a-1+released.length,b-released.length,c+1]};
}
