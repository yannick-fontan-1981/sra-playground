// Search on lattice addresses, with only exposed extensions available.
// Distinct vertices can have the same projection on the screen.
import {refusal,projected} from './admission.mjs';
import {masks} from './lattice-faces.mjs';
import {continuationKey} from './lattice-history.mjs';
import {radius} from './lattice-sampling.mjs';
const key3=t=>t.join(',');
const layered=projected(t=>t.address,t=>t.site,(a,b)=>a===b);

function reachable(chart,first,goal){
  const group=new Set([first]),observed=new Set();
  for(const id of group){
    const layer=chart.list[id];
    for(const [t,c]of layer.cells)if(c===goal[t])observed.add(t);
    for(const to of layer.links)if(to!=null)group.add(to);
  }
  return goal.every((c,i)=>c==null||observed.has(i));
}
function decoded(state,input,chart){
  const {target,axes}=input;
  const colors=Array(target.tokens.length);
  const lo=radius(axes),limits=[target.a,target.b];
  for(let k=0;k<2;k++){
    const positions=state.map(t=>chart.list[t.site].p[k]);
    if(Math.min(...positions)!==lo[k])return false;
    const scale=Array.isArray(chart.scale)?chart.scale[k]:chart.scale;
    if(Math.floor((Math.max(...positions)+lo[k])/scale)!==limits[k])return false;
  }
  for(const t of state.slice().sort((a,b)=>a.depth-b.depth))
    for(const [i,c]of chart.list[t.site].cells)colors[i]=c;
  return target.tokens.every((c,i)=>c===colors[i]);
}
function extend(state,chart,parent,axis,input,flags){
  const from=state[parent];
  const site=chart.list[from.site].links[axis];
  if(site==null)return;
  const depth=from.depth+1;
  const address=input.space.step(from.address,axis);
  if(refusal(state,{address,site,depth,exclusiveView:flags.unique},layered))return;
  const p=chart.list[from.site].p;
  const over=state.filter(t=>t.depth>from.depth);
  const cells=input.model.sides[axis].cells;
  const available=cells.filter(([x,y])=>!over.some(t=>{
    const q=chart.list[t.site].p;
    return masks(input,p[0]+x-q[0],p[1]+y-q[1]);
  }));
  if(!available.length)return;
  const [u,v]=input.model.sides[axis].mean;
  const dist=([x,y])=>(x-u)**2+(y-v)**2;
  available.sort((a,b)=>dist(a)-dist(b));
  return {site,depth,parent,axis,address,contact:available[0]};
}
export function compose(input,chart,{limit=25000,max=12,...flags}={}){
  let todo=[];
  for(const [site]of chart.list.entries())if(reachable(chart,site,input.target.tokens))
    todo.push([{site,depth:0,address:[0,0,0]}]);
  const seen=new Set(),solutions=[];
  for(let cost=1;cost<=max&&todo.length;cost++){
    const next=[];
    for(const state of todo){
      if(decoded(state,input,chart)){solutions.push(state);continue}
      if(solutions.length||cost===max)continue;
      for(let j=0;j<state.length;j++)for(let k=0;k<input.axes.length;k++){
        const projection=extend(state,chart,j,k,input,flags);
        if(!projection)continue;
        const sequence=[...state,projection];
        const id=flags.views?continuationKey(sequence,chart):
          state[0].site+':'+sequence.map(t=>key3(t.address)).sort().join('/');
        if(seen.has(id))continue;
        if(seen.size>=limit)return {incomplete:true,examined:seen.size};
        seen.add(id);
        next.push(sequence);
      }
    }
    if(solutions.length)return {solutions,cost,examined:seen.size};
    todo=next;
  }
  return {examined:seen.size};
}
