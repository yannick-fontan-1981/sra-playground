// A local conjecture on the direction of improvement. Record how the
// opening differed from the last picture BEFORE a confirmed goal. The
// next level's initial picture must never enter the earlier comparison.
// Ties give no directional vote. Different stages can contradict it.
import {contrast,names} from './scene-order.mjs';
const bits=()=>names.map(()=>0);
const counts=()=>names.map(t=>t.map(()=>0));
export const signNames=(label)=>names.map(group=>group.map(k=>label+'.'+k));
export const align=(masks,[up,down])=>{
  const [a,b]=masks;
  return [a.map((x,g)=>(x&up[g])|(b[g]&down[g])),
          b.map((x,g)=>(x&up[g])|(a[g]&down[g]))];
};
export class ProgressSigns{
  constructor(){
    this.wins=0;this.recent=[bits(),bits()];
    this.total=counts();this.changed=counts();
  }
  credit(first,last){
    this.wins++;
    const a=contrast(last,first),b=contrast(first,last);
    this.recent=[a,b];
    for(let g=0;g<names.length;g++)for(let j=0;j<names[g].length;j++){
      const bit=1<<j;
      if((a[g]|b[g])&bit){
        this.total[g][j]+=a[g]&bit?1:-1;
        this.changed[g][j]++;
      }
    }
  }
  agreement(min=1,unopposed=false){
    const positive=bits(),negative=bits();
    for(let g=0;g<names.length;g++)for(let j=0;j<names[g].length;j++){
      const n=this.total[g][j],active=this.changed[g][j];
      if(!n||active<min||unopposed&&active!==Math.abs(n))continue;
      (n>0?positive:negative)[g]|=1<<j;
    }
    return [positive,negative];
  }
}

export const progressFields=[...names,...signNames('recent'),...signNames('consistent'),...signNames('usual')];
export const evenVotes=key=>signNames(key).flat().map(t=>[t,1]);
export function orient(memory){
  const directions=[memory.recent,memory.agreement(2,true),memory.agreement()];
  return terms=>{
    const row=[terms,...directions.map(d=>align(terms,d))];
    return [0,1].map(k=>row.flatMap(t=>t[k]));
  };
}
