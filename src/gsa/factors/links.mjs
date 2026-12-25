// A pointing gesture and its result need not be colocated. When a
// duplicate mark accounts for a remote arrival, retain a testable
// correspondence. Predict the inverse only as a hypothesis. No stable
// position is transmitted across episodes.
import {key} from './scene.mjs';
import {contract} from './completion.mjs';

export function learnLink(memory,page,field,actual){
  const {offer:h,cell,redirect}=field;
  if(!cell.pattern||!actual)return;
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
    if(record)record.no++;
    return {evidence:'refused counterpart',from:cell.source,to:actual};
  }
}
export function bindings(memory,page,h,laws){
  const links=new Map();
  for(const [form,counts] of memory){
    if(!counts.yes||counts.no>=counts.yes)continue;
    const candidates=h.area.cells.filter(x=>x.pattern===form||x===h.x&&page.get(key(x.source))===form);
    if(candidates.length!==2)continue;
    for(const x of candidates){
      const target=candidates.find(y=>y!==x);
      contract(laws,x.t.i).effects.push({redirect:target.t.i});
      links.set(x,target);
    }
  }
  return links;
}
