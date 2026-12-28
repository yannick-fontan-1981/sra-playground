// A foreground footprint can hide a previous sample even where it
// provides no reliable colour of its own (contours, gaps in sensing).
import {key} from './scene.mjs';
import {sameEncoding} from './collections.mjs';

export function paintLayers(items,{depth,paint,covers,within,compare}){
  const visible=new Map(),outside=[];
  for(const item of items.slice().sort(compare??((a,b)=>depth(a)-depth(b)))){
    if(covers)for(const [k,t]of visible)if(covers(item,t.point))visible.delete(k);
    for(const sample of paint(item)){
      if(within&&!within(sample.point))outside.push(sample);
      else visible.set(key(sample.point),sample);
    }
  }
  return {visible,outside};
}
// The two maps can be any two predicted observations. A revealed
// identity with identical appearance is not a visible change.
export function diffLayers(under,over){
  const changed=[],ambiguous=[],hidden=[],newly=[];
  for(const [k,t]of under){
    const u=over.get(k);
    if(!u)hidden.push(t);
    else if(!sameEncoding(t.owner,u.owner)){
      (sameEncoding(t.c,u.c)?ambiguous:changed).push({under:t,over:u});
    }
  }
  for(const [k,t]of over)if(!under.has(k))newly.push(t);
  return {changed,ambiguous,hidden,newly};
}
