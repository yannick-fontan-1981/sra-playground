// A traversal is a program of relative factors. No gesture, pigment,
// location or image from the teaching episode is retained. Rebinding
// can permute axes. The accepting environment still tests every edge.
import {distinct} from './collections.mjs';
import {slices} from './continuations.mjs';
import {blocks,journey} from './journey.mjs';
export class Traversals{
  programs=new Map();
  constructor(conditional=false){this.conditional=conditional}
  accept(domains,word,ref){
    if(!domains?.length||!word?.length||ref==null||
      !domains.every(n=>Number.isSafeInteger(n)&&n>=2)||
      word.length+1!==domains.reduce((a,b)=>a*b,1))return;
    const values=domains.map(()=>0),seen=new Set([values.join()]);
    for(const j of word){
      if(!Number.isInteger(j)||!domains[j])return;
      values[j]=(values[j]+1)%domains[j];
      if(seen.has(values.join()))return;
      seen.add(values.join());
    }
    // Only complete subproducts count as independent demonstrations.
    const order=distinct(word),retained=[];
    let size=1;
    for(let k=1;k<=order.length;k++){
      const axes=order.slice(0,k);
      size*=domains[axes.at(-1)];
      const prefix=word.slice(0,size-1).map(j=>axes.indexOf(j));
      if(prefix.includes(-1))continue;
      const shape=axes.map(i=>domains[i]),name=shape.join('/');
      if(!this.programs.has(name)){
        this.programs.set(name,{shape,word:prefix,ref});retained.push(shape);
      }
    }
    return retained;
  }
  recall(model,left){
    if(!model.domains?.length)return;
    const options=[...this.programs.values()].sort((a,b)=>b.word.length-a.word.length);
    for(const p of options){
      const axes=[];
      for(const n of p.shape){
        const j=model.domains.findIndex((size,i)=>n===size&&!axes.includes(i));
        if(j<0)break;
        axes.push(j);
      }
      if(axes.length!==p.shape.length)continue;
      const block={axes,word:p.word.map(j=>axes[j]),ref:p.ref};
      const result=slices(model,left,block);
      if(result)return result;
      if(!this.conditional||model.edges.length>96||!block.word.length)continue;
      const controls=model.domains.flatMap((_,i)=>axes.includes(i)?[]:[[i]]);
      const chain=blocks(journey(model,{visits:'fresh'}),block.word,controls,{remaining:left});
      if(chain)return {path:chain.path,expanded:0,construction:{conditional:true,
        linked:chain.starts.length,starts:chain.starts,links:chain.links}};
    }
  }
}
