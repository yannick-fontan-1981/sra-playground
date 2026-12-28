// A foreground footprint can hide a previous sample even where it
// provides no reliable colour of its own (contours, gaps in sensing).
import {key} from './scene.mjs';
import {sameEncoding} from './collections.mjs';

export function paintLayers(items,{depth,paint,covers,within,compare,retain}){
  const visible=new Map(),outside=[],obscured=[];
  function cover(k){
    if(retain&&visible.has(k))obscured.push(visible.get(k));
    visible.delete(k);
  }
  for(const item of items.slice().sort(compare??((a,b)=>depth(a)-depth(b)))){
    if(covers)for(const [k,t]of visible)if(covers(item,t.point))cover(k);
    for(const sample of paint(item)){
      if(within&&!within(sample.point))outside.push(sample);
      else{
        const k=key(sample.point);
        if(retain&&visible.has(k))obscured.push(visible.get(k));
        visible.set(k,sample);
      }
    }
  }
  return {visible,outside,...retain&&{obscured}};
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

// Match the same *part*, not the same screen coordinate. An occlusion
// by another object and a missing margin have different witnesses.
export function reappearing(before,after,identity){
  const known=new Set([...before.visible.values()].map(identity));
  const absent=new Map(before.outside.map(t=>[identity(t),t]));
  const obscured=new Map((before.obscured??[]).map(t=>[identity(t),t]));
  const returns=[];
  for(const t of after.visible.values()){
    const k=identity(t);
    if(known.has(k))continue;
    const old=absent.get(k)??obscured.get(k);
    if(!old)continue;
    returns.push({origin:absent.has(k)?'margin':'covered',owner:t.owner,from:old.point,
      point:t.point,c:t.c,prior:old.c});
  }
  return returns;
}
export function compareReturns(predictions,rows){
  const same=[],different=[],unknown=[];
  for(const [i,t]of predictions.entries()){
    const [x,y]=t.point,c=rows?.[y]?.[x];
    (c==null?unknown:sameEncoding(t.c,c)?same:different).push(i);
  }
  return {same,different,unknown};
}
