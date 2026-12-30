// Determine which measurement partitions can actually be proposed by
// the displacement vocabulary seen so far, separating the full space,
// the reachable lattice and short routes through supported footprints.
import {at,key} from './scene.mjs';
import {movedFootprint} from './indirect-move.mjs';
import {extent} from './witness-scope.mjs';
import {predicts} from './contrast-catalogue.mjs';

const covers=t=>t.mask.map(([x,y])=>[x+t.x,y+t.y]);
const label=(t,mode)=>mode==='component'?t.i:t.color;
const alias=row=>row.map(t=>Number(t===row[0])).join('');
export function project(context,position,mode='component'){
  const {actor,source,material,pair,cuts}=context;
  const part=movedFootprint(actor,position);
  if(part.x<0||part.y<0||part.r>=source.w||part.s>=source.h)return;
  const cells=covers(part),writers=cells.map(p=>source.label(p));
  if(writers.some(t=>!t||t.color===actor.color))return;
  const labels=writers.map(t=>label(t,mode)),keys=pair.map(t=>label(t,mode));
  if(keys.length!==2||new Set(keys).size!==keys.length||labels.some(t=>!keys.includes(t)))return;
  const target=label(material,mode);
  const portion=labels.filter(id=>id===target).length;
  if(portion===cells.length)return;
  const by=Map.groupBy(writers,t=>t);
  if(pair.some(t=>(by.get(t)?.length??0)>=t.area))return;
  const positions=writers.map(t=>t.color);
  const features=portion?extent(portion,cells.length,[portion,cells.length-portion]):undefined;
  const votes=features?cuts.map(t=>predicts(t,features)):[];
  return {position,cells,positions,portion,features,votes,
    split:votes.length&&votes.some(t=>t!==votes[0])?alias(votes):null};
}
export function courses(context,motions,origin,{mode='component',depth=4}={}){
  const {source}=context;
  const all=new Map();
  for(let j=0;j<source.h;j++)for(let i=0;i<source.w;i++){
    const p=[i,j],row=project(context,p,mode);
    if(row)all.set(key(p),row);
  }
  const within=([x,y])=>x>=0&&x<source.w&&y>=0&&y<source.h;
  function paths(stay){
    const queue=[{p:origin,route:[]}],seen=new Set([key(origin)]),choices=[];
    for(const {p,route}of queue){
      if(stay&&route.length===depth)continue;
      for(const [action,delta]of motions){
        const next=at(p,delta),id=key(next);
        if(seen.has(id)||!within(next))continue;
        const pose=all.get(id);
        if(stay&&!pose)continue;
        const path=route.concat({action,position:next});
        seen.add(id);queue.push({p:next,route:path});
        if(pose)choices.push({...pose,route:path});
      }
    }
    return choices;
  }
  const lattice=paths(false),accessible=paths(true);
  if(all.has(key(origin)))lattice.push({...all.get(key(origin)),route:[]});
  const count=rows=>({n:rows.length,shares:Object.fromEntries([...Map.groupBy(rows,t=>t.portion)].map(([k,v])=>[k,v.length])),
    splits:new Set(rows.map(t=>t.split).filter(Boolean)).size,
    distinct:new Set(context.cuts.map((_,i)=>rows.filter(t=>t.votes.length).map(t=>Number(t.votes[i])).join(''))).size});
  const groups=Map.groupBy(accessible,t=>t.split??'share/'+t.portion);
  const experiments=[...groups.values()].map(g=>g[0].route.map(({action,position})=>({action,...all.get(key(position))})));
  return {space:count([...all.values()]),lattice:count(lattice),bounded:count(accessible),experiments};
}

// Confirm both witnesses as well as the absence of any second
// explanation by an unchanged position. Inspect all relevant background
// claims outside the pose, not just the disputed area.
export function certify(context,hypothesis,previous,frame){
  const {actor,source,pair,material}=context;
  const related=pair.flatMap(covers);
  const support=new Map();
  for(const p of related.concat(previous.cells,hypothesis.cells))support.set(key(p),p);
  function check(t){
    const area=new Set(t.cells.map(key));
    const votes=new Map();
    let total=0;
    for(const [k,p]of support){
      const [x,y]=p,expected=source.rows[y][x],observed=frame[y]?.[x];
      if(!area.has(k)){
        if(expected!==observed)return {ok:false,reason:'elsewhere'};
        continue;
      }
      if(observed!==expected&&observed!==actor.color)return {ok:false,reason:'unpredicted'};
      const wins=observed===actor.color;
      if(wins)total++;
      if(votes.has(expected)&&votes.get(expected)!==wins)return {ok:false,reason:'inconsistent'};
      votes.set(expected,wins);
    }
    if(!total)return {ok:false,reason:'no positive witness'};
    return {ok:true,visible:total,response:votes.get(material.color)};
  }
  const result=check(hypothesis),still=check(previous);
  const same=key(hypothesis.position)===key(previous.position);
  if(!result.ok)return {...result,still:still.ok};
  if(!same&&still.ok)return {ok:false,reason:'ambiguous',still:true};
  return {...result,still:still.ok};
}
