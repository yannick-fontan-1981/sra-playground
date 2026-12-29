// Transfer the measured action, including its support. Moving a button
// and moving the resulting operation are different hypotheses. A point
// outside the transformed support need not have a corresponding image.
import {key,unit,move,vector,at} from './scene.mjs';
import {indices} from './collections.mjs';
import {displace,geometry,propose,shifts,same} from './permutation.mjs';
import {opKey} from './effects.mjs';

const aspect=([x,y],t)=>{
  const [u,v]=t&1?[y,x]:[x,y];
  return [(t&2?-1:1)*u,(t&4?-1:1)*v];
};
export function carry(points,p,from,to,view=0){
  if(!from||!to||points.length!==p.length)return;
  const lookup=new Map(points.map((q,i)=>[key(q),i]));
  const world=i=>lookup.get(key(at(to,aspect(vector(from,points[i]),view))));
  const image=indices(p.length),source=new Set(),dest=new Set();
  for(const [i,j]of p.entries()){
    if(i===j)continue;
    if(!Number.isInteger(j)||!points[j])return;
    const a=world(i),b=world(j);
    if(a===undefined||b===undefined||source.has(a)||dest.has(b))return;
    image[a]=b;source.add(a);dest.add(b);
  }
  if(!source.size||[...source].some(i=>!dest.has(i)))return;
  return image;
}

function framesFor(experiment,control){
  const a=experiment.command,b=control.command;
  if(a.p&&b.p){
    if(experiment.role!==control.role)return [];
    // The appearance may define an oriented instrument. If no
    // orientation can be measured, prefer preserving the local axes.
    return [0,1,2,3,4,5,6,7];
  }
  if(!move(a.d)||!move(b.d))return [];
  return indices(8).filter(k=>same(aspect(unit[a.d],k),unit[b.d]));
}
function witnesses(g,history){
  if(history.every(t=>same(t.before,t.after)))return [];
  const direct=shifts(g,history),seen=new Set(),items=[];
  for(const q of direct.concat(propose(g,history))){
    const id=q.p.join();
    if(seen.has(id))continue;
    seen.add(id);
    items.push({p:q.p,form:q.because[0],support:q.because.length});
  }
  return items;
}
function grades(records,i,models){
  // Disagreement is measured in observable effects. Equal outputs
  // alone never prove that two permutations are identical.
  let shown=0,refuted=0;
  for(const t of records){
    if(t.variable!==i)continue;
    if(!same(displace(t.before,models),t.after))refuted++;
    else shown++;
  }
  return {shown,refuted};
}
export function projectControls(points,controls,history,values,stats,transfer=true){
  const geometryOf=geometry(points),predictions=controls.map(()=>new Map());
  const grouped=controls.map((_,i)=>history.filter(t=>t.variable===i));
  const emit=(index,p,cost,origin,kind,measured)=>{
    const {shown,refuted}=grades(history,index,p);
    if(refuted){if(stats)stats.denied++;return}
    const k=p.join(),table=predictions[index];
    let witness=table.get(k);
    if(!witness){
      witness={p,kind,cost,shown,origins:new Set(),measured};
      table.set(k,witness);
    }
    if(cost<witness.cost)Object.assign(witness,{kind,cost});
    witness.measured||=measured;
    witness.origins.add(origin);
  };
  for(const [i,rows]of grouped.entries()){
    if(!rows.length)continue;
    const evidence=witnesses(geometryOf,rows);
    for(const t of evidence){
      const cost=(t.form==='order'?0:.1)+.2/(1+rows.length*t.support);
      emit(i,t.p,cost,i,t.form,true);
      if(!transfer)continue;
      for(const [j,b]of controls.entries()){
        if(i===j)continue;
        const a=controls[i];
        for(const turn of framesFor(a,b)){
          const p=carry(points,t.p,a.anchor,b.anchor,turn);
          if(!p)continue;
          // A reflected geometry is cheaper if the observed inputs
          // also mirror one another about the board centre.
          const symmetry=same(aspect(a.anchor,turn),b.anchor);
          const price=cost+.2+(turn===0?0:symmetry ? .08 : .26);
          emit(j,p,price,i,turn?'changeOfFrame':'translation',false);
        }
      }
    }
  }
  const actions=[],tests=[];
  for(const [i,table]of predictions.entries()){
    if(!table.size)continue;
    const rank=w=>w.cost-.1*Math.min(3,w.origins.size)-.15*Math.min(2,w.shown);
    const list=[...table.values()].sort((a,b)=>rank(a)-rank(b));
    const t=list[0],command=controls[i].command;
    const ties=list.filter(u=>Math.abs(rank(u)-rank(t))<1e-9);
    const outcomes=new Set(ties.map(u=>displace(values,u.p).join()));
    if(stats){
      stats.consistent+=list.length;stats.projected+=Number(!t.measured);
      stats.unresolved+=Number(ties.length>1);
    }
    if(ties.length>1){
      if(outcomes.size>1)tests.push({command,choices:ties,images:outcomes.size,index:i});
      // Agreement only at the current position permits an experiment,
      // but no commitment to an arbitrary mapping in a later state.
      else if(!t.measured&&!grouped[i].length&&!outcomes.has(values.join()))
        tests.push({command,choices:ties,images:1,index:i});
      continue;
    }
    actions.push({command,p:t.p,risk:t.cost,form:t.kind,measured:t.measured,
      id:opKey(command),alternatives:list.length,index:i});
  }
  return {actions,tests};
}
