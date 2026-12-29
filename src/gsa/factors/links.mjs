// A pointing gesture and its result need not be colocated. When a
// duplicate mark accounts for a remote arrival, retain a testable
// correspondence. Predict the inverse only as a hypothesis. No stable
// position is transmitted across episodes.
import {key,at} from './scene.mjs';
import {contract,siteId,projectedVisit} from './completion.mjs';

export function learnLink(memory,page,field,actual,scoped=false){
  const {offer:h,cell,redirect}=field;
  if(!cell.pattern||!actual||h.reading)return;
  const seen=key(actual),to=key(cell.source);
  const candidates=h.area.cells.filter(x=>x!==cell&&x.pattern===cell.pattern);
  if(candidates.length===1&&key(candidates[0].source)===seen&&seen!==key(h.x.source)){
    const record=memory.get(cell.pattern)??{yes:0,no:0};
    record.yes++;
    memory.set(cell.pattern,record);
    page.set(seen,cell.pattern);page.set(to,cell.pattern);
    return {evidence:'matched counterpart',from:cell.source,to:actual};
  }
  if(redirect&&seen!==key(redirect.source)){
    const record=memory.get(cell.pattern);
    if(record&&!scoped)record.no++;
    return {evidence:'refused counterpart',from:cell.source,to:actual};
  }
}
export function bindings(memory,page,h,laws,pool){
  const links=new Map();
  // When a pair has independent support in a display, both contacts
  // are candidates for credit. A directed outlet is a further prediction.
  if(h.reading){
    for(const x of h.reading.related){
      const peers=h.reading.related.filter(t=>t!==x&&t.label===x.label);
      const recalled=!peers.length&&x.possiblePeer;
      const peer=recalled?h.area.cells.find(t=>t.occupied&&key(t.source)===key(recalled.other.at)):
        peers.length===1?peers[0]:undefined;
      if(!peer)continue;
      const outlet=recalled?recalled.other.exit:peer.core.vector;
      const target=outlet?h.area.get(at(peer.p,outlet)):peer;
      // A pairing is symmetric, an arrival need not be. An outlet
      // projected beyond accessible support cannot be entered as floor.
      if(!target){contract(laws,siteId(x)).blocked=true;continue}
      const id=siteId(peer),destination=siteId(target);
      const rule=contract(laws,id);
      const visit=pool?projectedVisit(laws,id,destination,pool.bit('visited/'+id)):
        {set:rule.effects.reduce((sum,t)=>sum|(t.set??0n),0n)};
      contract(laws,siteId(x)).effects.push({redirect:destination,...visit});
      x.counterpart=peer;
      links.set(x,target);
    }
  }
  for(const [form,counts] of memory){
    if(!counts.yes||counts.no>=counts.yes)continue;
    const candidates=h.area.cells.filter(x=>x.pattern===form||x===h.x&&page.get(key(x.source))===form);
    if(candidates.length!==2)continue;
    for(const x of candidates){
      const target=candidates.find(y=>y!==x);
      contract(laws,siteId(x)).effects.push({redirect:siteId(target)});
      links.set(x,target);
    }
  }
  return links;
}
