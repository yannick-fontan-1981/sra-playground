// Transfer the measured action, including its support. Moving a button
// and moving the resulting operation are different hypotheses. A point
// outside the transformed support need not have a corresponding image.
import {key,unit,move,vector,at} from './scene.mjs';
import {indices,modulo} from './collections.mjs';
import {inverse,displace,geometry,propose,shifts,same} from './permutation.mjs';
import {opKey} from './effects.mjs';

const aspect=([x,y],t)=>{
  const [u,v]=t&1?[y,x]:[x,y];
  return [(t&2?-1:1)*u,(t&4?-1:1)*v];
};
export function carry(points,p,from,to,view=0,normalize=p=>p){
  if(!from||!to||points.length!==p.length)return;
  const lookup=new Map(points.map((q,i)=>[key(q),i]));
  const world=i=>lookup.get(key(normalize(at(to,aspect(vector(from,points[i]),view)))));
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

// A repeated finite layout suggests a second geometry. Keep the cut
// open unless the samples fill its rectangular product and there is a
// visible wrap from the far side. An incomplete support cannot invent
// the missing sites of that product.
export function periodicSupport(points){
  const axes=[0,1].map(j=>[...new Set(points.map(p=>p[j]))].sort((a,b)=>a-b));
  const sizes=axes.map(a=>a.length);
  if(sizes[0]*sizes[1]!==points.length||sizes.some(n=>n<2))return;
  const step=axes.map(a=>a[1]-a[0]);
  if(!axes.every((a,j)=>a.every((t,i)=>t===a[0]+i*step[j])))return;
  const reduce=p=>p.map((v,j)=>axes[j][0]+modulo(v-axes[j][0],sizes[j]*step[j]));
  const wraps=p=>p.some((j,i)=>[0,1].some(k=>sizes[k]>2&&
    Math.abs(points[i][k]-points[j][k])===(sizes[k]-1)*step[k]));
  return {step,reduce,wraps};
}
// A facing, orientation or phase can be relative to the address. Test
// the common sign first, then alternate signs on either or both axes.
// Which gestures are homologous comes from observations, not the goal.
function neighbours(points,controls,grouped,a,p,lattice,options){
  const joint=[];
  let counter=false;
  const close=options.periodic!==false&&lattice?.wraps(p)?lattice.reduce:undefined;
  for(const [j,b]of controls.entries()){
    if(a.role!==b.role||!a.command.p||!b.command.p)continue;
    const direct=carry(points,p,a.anchor,b.anchor);
    const next=direct??(close&&carry(points,p,a.anchor,b.anchor,0,close));
    if(!next)continue;
    const reverse=inverse(next);
    const d=vector(a.anchor,b.anchor);
    const grade=q=>grouped[j].every(r=>same(displace(r.before,q),r.after));
    const plus=grade(next),minus=grade(reverse);
    if(!plus&&minus)counter=true;
    joint.push({j,next,reverse,plus,minus,closed:!direct,d});
  }
  if(!joint.length)return [];
  // Never choose the inverse because it happens to lead to a desired
  // result. Require an observed counterexample to the common sign.
  const coefficients=options.phase!==false&&counter&&lattice?[0,1,2,3]:[0];
  const variants=[];
  for(const mask of coefficients){
    const nodes=[];
    let accepted=true;
    for(const {j,next,reverse,plus,minus,closed,d}of joint){
      const diff=lattice?d.map((n,i)=>n/lattice.step[i]):d;
      if(mask&&diff.some(x=>!Number.isInteger(x)))continue;
      const flip=Number(!!(mask&1))*diff[0]+Number(!!(mask&2))*diff[1];
      const invert=flip%2!==0;
      if(invert?!minus:!plus){accepted=false;break}
      nodes.push({j,p:invert?reverse:next,kind:mask?'conditionalSign':closed?'periodic':'translation',
        extra:(mask ? .13 : 0)+(closed ? .05 : 0)});
    }
    if(accepted)variants.push(...nodes);
  }
  return variants;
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
  const lattice=periodicSupport(points);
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
      const a=controls[i];
      const project=a.command.p&&transfer!=='independent';
      if(project){
        for(const z of neighbours(points,controls,grouped,a,t.p,lattice,transfer))
          if(i!==z.j)emit(z.j,z.p,cost+.2+z.extra,i,z.kind,false);
        // Relocating the very same role on the support is an
        // intervention. A change of its axes requires independent
        // evidence on an external control.
        if(a.role==='site')continue;
      }
      for(const [j,b]of controls.entries()){
        if(i===j)continue;
        for(const turn of framesFor(a,b)){
          if(project&&turn===0)continue;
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
