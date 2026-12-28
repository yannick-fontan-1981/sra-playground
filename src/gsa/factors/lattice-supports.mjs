import {supportOrders} from './support-orders.mjs';
import {visibleFaces,extension,rebind,rootOrders} from './lattice-faces.mjs';
import {sameSequence,encoded} from './collections.mjs';
import {key} from './scene.mjs';

function ownerStep(input,path,placed,item,support,visible){
  const piece=path[item];
  if(!placed.length)return item===0&&support==null?piece:undefined;
  if(!placed.includes(support))return;
  const layers=placed.map(i=>path[i]);
  const parent=path[support];
  const axis=input.axes.findIndex((_,i)=>sameSequence(input.space.step(parent.cell,i),piece.cell));
  if(axis<0)return;
  const hits=visible??visibleFaces(input,layers);
  const candidates=[];
  for(const hit of hits.values())if(hit.axis===axis&&sameSequence(hit.owner,parent.cell)){
    const op=extension(input,layers,hit);
    if(!op?.fits||!sameSequence(op.cell,piece.cell))continue;
    const mean=input.model.sides[axis].mean;
    const distance=hit.point.reduce((n,x,i)=>n+(x-parent.origin[i]-mean[i])**2,0);
    candidates.push({p:hit.point,distance});
  }
  candidates.sort((a,b)=>a.distance-b.distance);
  if(candidates.length)return {...piece,p:candidates[0].p};
}
export function scaffold(input,path){
  const cache=new Map(),full=visibleFaces(input,path),demand=full.size;
  const seen=placed=>{
    const code=encoded(placed);
    if(!cache.has(code))cache.set(code,visibleFaces(input,placed.map(i=>path[i])));
    return cache.get(code);
  };
  const accept=placed=>{
    const v=seen(placed);
    return v.size===demand&&[...v].every(([k,t])=>full.get(k)?.c===t.c);
  };
  function options(placed,item){
    if(!placed.length)return item===0?[null]:[];
    const view=seen(placed);
    return placed.filter(p=>ownerStep(input,path,placed,item,p,view));
  }
  const sequence=path.map((t,item)=>({item,support:t.from??null}));
  const result=supportOrders(sequence,{accept,options});
  if(!result?.complete)return result;
  const temporary=path.flatMap(({cell},i)=>[...full.values()].some(t=>sameSequence(t.owner,cell))?[]:[i]);
  const examples=new Map();
  for(const t of result.contrasts)if(t.witness){
    const id=encoded(t.witness);
    if(!examples.has(id)){
      const placed=[],commands=[];
      for(const {item,support}of t.witness){
        const s=ownerStep(input,path,placed,item,support);
        if(!s)return;
        commands.push({item,support,p:s.p});
        placed.push(item);
      }
      examples.set(id,commands);
    }
  }
  const alternatives=[...examples.values()];
  const visibleWithout=temporary.map(item=>{
    const other=visibleFaces(input,path.filter((_,i)=>i!==item));
    const same=other.size===demand&&[...other.values()].every(t=>full.get(key(t.point))?.c===t.c);
    return {item,same};
  });
  const effects=result.omissions.map(({item,blocked})=>{
    const placements=[],steps=[];
    const possible=rootOrders(input).map(order=>({order,layers:[],deviations:[]}));
    for(const [j,t]of path.entries()){
      if(j===item)continue;
      const actual=rebind(input,placements,t.p,path[0].origin);
      if(actual)placements.push(actual);
      for(const h of possible){
        const x=h.order==='local'?actual:rebind(input,h.layers,t.p,path[0].origin,h.order);
        if(x)h.layers.push(x);
        if(encoded(x)!==encoded(actual))h.deviations.push({j,actual:x??null});
      }
      const sameProjection=!!actual&&sameSequence(t.origin,actual.origin);
      steps.push({j,actual:actual??null,sameProjection,substitute:sameProjection&&actual.depth!==t.depth});
    }
    const laws=possible.filter(t=>t.deviations.length).map(({order,deviations})=>({order,deviations}));
    return {item,blocked,steps,laws};
  });
  return {...result,temporary,visibleWithout,alternatives,effects};
}
