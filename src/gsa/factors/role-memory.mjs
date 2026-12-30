// Learn which role a decision relied on from the operation actually
// carried out. No access to the next decision or the success of a game.
import {dimensions,linear} from './recipient-model.mjs';

export function scoreGroups(options,weights){
  return options.map(([row])=>linear(weights,row));
}
export function rankGroups(options,scores,index){
  if(index<0)return null;
  let ahead=0,tied=0;
  const x=scores[index];
  for(const [j,[,n]]of options.entries()){
    if(scores[j]>x+1e-9)ahead+=n;
    else if(Math.abs(scores[j]-x)<=1e-9)tied+=n;
  }
  return {ahead,tied};
}
export function gradient(options,scores,target,step=1){
  if(options.length<2||target<0)return new Map();
  if(scores.length!==options.length||target>=options.length||!Number.isFinite(step)||step<=0)
    throw Error('Invalid review');
  const best=Math.max(...scores);
  const mass=options.map(([,n],i)=>n*Math.exp(scores[i]-best));
  const total=mass.reduce((a,b)=>a+b);
  const expectation=new Map();
  for(const [i,[row,n]]of options.entries()){
    if(!(n>=1&&Number.isSafeInteger(n))||!Number.isFinite(mass[i]))throw Error('Bad distribution');
    for(const k of row)expectation.set(k,(expectation.get(k)??0)+mass[i]/total);
  }
  const norm=[...expectation.values()].reduce((s,v)=>s+v*v,0);
  let radius=1;
  for(const [row]of options){
    let value=norm+row.length;
    for(const j of row)value-=2*expectation.get(j);
    radius=Math.max(radius,value);
  }
  const chosen=new Set(options[target][0]),result=new Map();
  for(const [k,p]of expectation){
    const u=Number(chosen.has(k))-p;
    if(Math.abs(u)>1e-12)result.set(k,step*u/radius);
  }
  return result;
}
export class RoleMemory{
  constructor(base=new Float64Array(dimensions),step=1){
    if(base.length!==dimensions||!Number.isFinite(step)||step<=0)throw Error('Invalid prior');
    this.base=Float64Array.from(base);
    this.step=step;
    this.acquired=this.base.slice();
    this.committed=this.base.slice();
    this.episodes=0;
    this.level=this.base.slice();
  }
  credit(){
    this.episodes++;
    this.committed.set(this.acquired);this.level.set(this.base);
  }
  observe(options,issued){
    if(issued<0||options.length<2)return;
    for(const table of [this.level,this.acquired]){
      const differences=gradient(options,scoreGroups(options,table),issued,this.step);
      for(const [i,d]of differences)table[i]+=d;
    }
  }
}
