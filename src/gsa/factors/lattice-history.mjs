// Geometric occlusion, physical dependencies and available continuations
// are separate relations. No implicit removal command is assumed.
import {key} from './scene.mjs';
import {visibleFaces,extension} from './lattice-faces.mjs';
import {addressOptions} from './lattice-views.mjs';
const name=c=>c.join(',');
const paintKey=map=>JSON.stringify([...map].map(([k,v])=>[k,v.c]).sort());
const ownerKey=map=>JSON.stringify([...map].map(([k,v])=>[k,name(v.owner),v.axis,v.c]).sort());

// W078. Track identity under a foreground even when its colour agrees.
export function occlusion(input,layers){
  const view=visibleFaces(input,layers),stack=new Map();
  for(const layer of layers)for(const [k,part]of visibleFaces(input,[layer])){
    if(!stack.has(k))stack.set(k,[]);
    stack.get(k).push(part);
  }
  const covered=[];
  for(const [id,owners]of stack){
    const top=view.get(id);
    for(const t of owners)if(!top||name(t.owner)!==name(top.owner))
      covered.push({point:t.point,owner:t.owner,foreground:top?.owner,equal:top?.c===t.c});
  }
  return {view,covered};
}
export function reveal(input,layers,index){
  const top=layers[index];
  if(!top)return;
  const full=occlusion(input,layers);
  const under=layers.filter((_,i)=>i!==index);
  const exposed=visibleFaces(input,under);
  const restored=under.slice();restored.splice(index,0,top);
  const back=visibleFaces(input,restored);
  const returns=full.covered.filter(t=>{
    const seen=exposed.get(key(t.point));
    return seen&&name(seen.owner)===name(t.owner);
  });
  return {different:paintKey(full.view)!==paintKey(exposed),returned:returns.length,
    sameAppearance:returns.filter(t=>t.equal).length,first:returns[0]??null,
    restored:ownerKey(back)===ownerKey(full.view)};
}

// W079. A support can become invisible while an attachment made through
// it remains essential. Distinguish deletion in simulation from a command.
export function supportLife(input,path){
  const visible=new Set([...visibleFaces(input,path).values()].map(h=>name(h.owner)));
  return path.map((layer,j)=>{
    const needed=path.flatMap((v,i)=>v.from===j?[i]:[]);
    return {item:j,needed,last:needed.at(-1)??j,visible:visible.has(name(layer.cell))};
  });
}
// W080. At equal depths paint order can resolve a contested point.
// A state retains the actual holder of the point, even for equal inks.
export function continuationKey(state,chart){
  const entries=state.map(t=>name(t.address)).sort();
  const held=new Map(),contested=new Map();
  for(const t of state)for(const [p]of chart.list[t.site].cells){
    const last=held.get(p);
    if(last&&t.depth<last.depth)continue;
    if(last?.depth===t.depth)contested.set(p,t);
    else if(last)contested.delete(p);
    held.set(p,t);
  }
  const owners=[...contested].sort(([i],[j])=>i-j).map(([p,t])=>[p,name(t.address)]);
  return JSON.stringify([state[0].site,entries,owners]);
}
export function nextAccess(input,path,{paid=path.length,permissions=[]}={}){
  const view=visibleFaces(input,path),moves=[];
  for(const [k,hit]of view){
    const v=extension(input,path,hit);
    if(v?.fits)moves.push([k,name(v.cell)]);
  }
  return {surface:paintKey(view),owners:ownerKey(view),moves:moves.sort(),
    inventory:path.map(t=>[name(t.cell),key(t.origin),t.depth]).sort(),paid,
    permissions:[...new Set(permissions)].sort()};
}
export function compareAccess(input,left,right,terms={}){
  const a=nextAccess(input,left,terms.left),b=nextAccess(input,right,terms.right);
  const changed=Object.keys(a).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]));
  return {equal:!changed.length,sameImage:a.surface===b.surface,changed};
}
export function rebuild(input,path,{omit=-1,limit=256,budget=path.length,
  remove,allowShorter=false}={}){
  if(!path.length||limit<=0)return {complete:false};
  if(omit===0)return {complete:true,fixedRoot:true};
  const goal=paintKey(visibleFaces(input,path));
  const queue=[[path[0]]],seen=new Set();
  let examined=0;
  for(let i=0;i<queue.length;i++){
    if(examined>=limit)return {complete:false,examined};
    const q=queue[i],r=nextAccess(input,q);
    const id=JSON.stringify(r);
    if(seen.has(id))continue;
    seen.add(id);examined++;
    if(q.length>budget)continue;
    const total=path.length-Number(omit>=0);
    if((allowShorter||q.length===total)&&r.surface===goal)
      return {complete:true,examined,path:q,cost:q.length,mode:'build'};
    if(q.length>=budget)continue;
    const held=new Set(q.map(t=>name(t.cell))),visible=visibleFaces(input,q);
    for(const [j,step]of path.entries()){
      if(j===omit||held.has(name(step.cell)))continue;
      const options=addressOptions(input,q,step.cell,visible);
      const match=options.find(t=>key(t.origin)===key(step.origin));
      if(match)queue.push(q.concat(match));
    }
  }
  // Ask separately if the original support may be removed after its
  // final use. The response must include a legal manipulation and cost.
  if(remove&&omit>0){
    const result=remove(path,omit);
    if(result?.command&&Number.isSafeInteger(result.cost)&&result.cost>0&&
      path.length+result.cost<=budget&&paintKey(visibleFaces(input,path.filter((_,i)=>i!==omit)))===goal)
      return {complete:true,examined,path,cost:path.length+result.cost,mode:'dismantle',command:result.command};
  }
  return {complete:true,examined};
}
export function hiddenTests(input,path){
  const hidden=supportLife(input,path).filter(r=>!r.visible&&r.needed.length);
  const orders=hidden.map(t=>{
    const test=rebuild(input,path,{omit:t.item,limit:80,allowShorter:true});
    return {...t,complete:test.complete,cost:test.cost,anchored:!!test.fixedRoot};
  });
  let exchange;
  for(let i=2;i<path.length&&!exchange;i++){
    if(path[i].from===i-1)continue;
    const old=path.slice(0,i+1),reordered=old.slice(0,i-1);
    for(const t of [path[i],path[i-1]]){
      const [next]=addressOptions(input,reordered,t.cell);
      if(next)reordered.push(next);
    }
    if(reordered.length===old.length)exchange=compareAccess(input,old,reordered);
  }
  return {orders,...exchange&&{exchange}};
}
