// A third source may make a measurement possible. This extension only
// broadens the setting of the original contest. The two principals and
// all earlier witness obligations are conserved.
import {at,key} from './scene.mjs';
import {movedFootprint} from './indirect-move.mjs';
import {extent} from './witness-scope.mjs';
import {predicts} from './contrast-catalogue.mjs';
import {certify} from './contrast-routes.mjs';

export function widerContact(context,position,mode){
  if(!['component','material'].includes(mode))throw Error('Unknown binding');
  const {source,actor,material,pair,cuts}=context,part=movedFootprint(actor,position);
  const cells=part.mask.map(([x,y])=>[x+part.x,y+part.y]);
  const writers=cells.map(p=>source.label(p));
  if(writers.some(t=>!t||t.color===actor.color))return;
  const coverage=Map.groupBy(writers,t=>t);
  for(const [who,share]of coverage)if(who.area<=share.length)return;
  const portion=coverage.get(material)?.length;
  if(!portion||portion===cells.length)return;
  // Same material as our primary but with no physical link to it leaves
  // the attribution of its readings uncertain.
  if(writers.some(t=>t!==material&&t.color===material.color))return;
  const by=mode==='component'?coverage:Map.groupBy(writers,t=>t.color);
  const features=extent(portion,cells.length,[...by.values()].map(v=>v.length));
  const votes=cuts.map(c=>predicts(c,features));
  const split=votes.some(t=>t!==votes[0])?votes.map(v=>Number(v===votes[0])).join(''):null;
  const extra=[...coverage.keys()].filter(t=>!pair.includes(t));
  return {position,cells,portion,features,votes,split,others:extra.map(t=>t.i),
    newMaterial:extra.filter(t=>pair.every(p=>p.color!==t.color)).length};
}
export function broaden(context,origin,motions,mode,depth=4,includeControls=false){
  if(!Number.isInteger(depth)||depth<1||depth>8)throw Error('Invalid depth');
  const choices=new Map(),all=[];
  for(let y=0;y<context.source.h;y++)for(let x=0;x<context.source.w;x++){
    const f=widerContact(context,[x,y],mode);
    if(f)all.push(f);
  }
  const by=new Map(all.map(t=>[key(t.position),t]));
  const graph=(bounded,select=false)=>{
    const paths=new Set([key(origin)]),queue=[{p:origin,route:[]}];
    for(const {p,route}of queue){
      if(bounded&&route.length>=depth)continue;
      for(const [action,delta]of motions){
        const position=at(p,delta),name=key(position);
        if(position[0]<0||position[1]<0||position[0]>=context.source.w||position[1]>=context.source.h)continue;
        if(key(origin)===name||route.some(v=>key(v.position)===name))continue;
        const contact=by.get(name);
        if(bounded&&!contact)continue;
        const next=route.concat({position,action,...contact});
        if(select&&contact&&(includeControls||contact.split||!route.length&&contact.portion!==by.get(key(origin))?.portion)){
          const id=name+'/'+action;
          if(!choices.has(id))choices.set(id,next);
        }
        if(select||!paths.has(name)){
          if(queue.length>=65536)throw Error('Route budget exceeded');
          paths.add(name);queue.push({p:position,route:next});
        }
      }
    }
    return all.filter(t=>paths.has(key(t.position))&&key(t.position)!==key(origin));
  };
  const lattice=graph(false),accessible=graph(true,true);
  function metrics(rows){
    const splitting=rows.filter(t=>t.split);
    return {positions:rows.length,portions:Object.fromEntries([...Map.groupBy(rows,t=>t.portion)].map(([k,a])=>[k,a.length])),
      informative:splitting.length,otherMaterial:splitting.filter(t=>t.newMaterial>0).length,
      splits:new Set(splitting.map(t=>t.split)).size};
  }
  return {space:metrics(all),lattice:metrics(lattice),local:metrics(accessible),routes:[...choices.values()]};
}

export function auditWider(context,step,previous,frame){
  const required=new Set(context.pair);
  for(const i of step.others.concat(previous.others??[]))required.add(context.source.all[i]);
  return certify({...context,pair:[...required]},step,previous,frame);
}
