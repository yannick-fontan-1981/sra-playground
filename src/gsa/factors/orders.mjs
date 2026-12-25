// Describe only the relative difference between two possible worlds.
// Within a family, pairs contribute once whatever the order of the pixels.
// No point, colour, direction, evaluation counter or level enters a rule.
import {by} from './scene.mjs';
import {measure,vocabulary} from './comparisons.mjs';
import {features,predict,checkTree} from './induction.mjs';

const dimensions=['sets','largest','pairs','aligned','spread','reflected','mixed'];
export const schemes={
  appearance:features,organization:vocabulary,
  relations:['objects','coverage',...['ink','shape','instance','box'].flatMap(k=>dimensions.map(dim=>k+'-'+dim))]
};
const pairs=n=>n*(n-1)/2;
function account(groups,s){
  let largest=0,count=0,aligned=0,distance=0,reflected=0,mixed=0;
  for(const members of groups.values()){
    const n=members.length;
    largest=Math.max(n,largest);
    if(n<2)continue;
    count+=pairs(n);
    if(members.some(t=>t.color!==members[0].color))mixed+=n;
    const points=members.map(t=>[t.x+t.r,t.y+t.s]);
    const locations=by(points,p=>p.join());
    for(const axis of [0,1]){
      const u=points.map(p=>p[axis]).sort((a,b)=>a-b);
      const center=u[0]+u.at(-1);
      let prev,copies=0;
      for(const [i,x]of u.entries()){
        if(prev!==x)copies=0;
        aligned+=copies++;prev=x;
        distance+=(2*i+1-n)*x;
      }
      for(const p of points){
        const q=p.slice();q[axis]=center-q[axis];
        if(q[axis]!==p[axis]&&locations.has(q.join()))reflected++;
      }
    }
  }
  return [groups.size,largest,count,aligned,count?distance/(count*(s.h+s.w)):0,reflected,mixed];
}
function counts(parts,axis,n){
  const result=Array(n).fill(0);
  for(const entry of parts){
    let x=entry[axis];
    while(x){const bit=x&-x;result[31-Math.clz32(bit)]++;x^=bit}
  }
  return result;
}
export function profile(s){
  const {parts}=measure(s);
  const families=[by(s.objects,t=>t.color),s.shapes,s.kinds,s.cells];
  const area=s.objects.reduce((n,t)=>n+t.area,0);
  return {appearance:counts(parts,0,features.length),
    organization:counts(parts,1,vocabulary.length),
    relations:[parts.length,area/(s.w*s.h),...families.flatMap(g=>account(g,s))]};
}
// Use both orders, including ties. Reversal must reverse the verdict.
// A larger component count has no fixed polarity.
export function difference(a,b){
  const result={};
  for(const [name,list] of Object.entries(schemes)){
    let more=0,less=0;
    for(let i=0;i<list.length;i++){
      if(a[name][i]>b[name][i])more|=1<<i;
      if(a[name][i]<b[name][i])less|=1<<i;
    }
    result[name]=[more,less];
  }
  return result;
}
export function checkOrder(models){
  if(Object.keys(models).length!==Object.keys(schemes).length)throw Error('Unknown criterion');
  for(const [k,list] of Object.entries(schemes))checkTree(models[k],list);
  return models;
}
export function preference(models,pair){
  const scores={};
  let gain=0,count=0;
  for(const [k,list]of Object.entries(schemes)){
    const [more,less]=pair[k];
    const v=predict(models[k],more,undefined,list)-predict(models[k],less,undefined,list);
    gain+=v;count++;
    scores[k]=v;
  }
  scores.combined=gain/count;
  return scores;
}
// Retain only the direction of change of a relation. The transition
// handing out credit is censored because the next screen has changed.
export const vectorOf=delta=>Object.entries(schemes).flatMap(([k,names])=>
  names.map((_,i)=>((delta[k][0]>>>i)&1)-((delta[k][1]>>>i)&1)));
const zero=()=>new Array(Object.values(schemes).reduce((n,x)=>n+x.length,0)).fill(0);
const add=(out,x)=>{for(let i=0;i<out.length;i++)out[i]+=x[i]};
const produce=()=>({sum:zero(),counts:zero(),cases:[]});
function feed(collect,v){
  add(collect.sum,v);
  for(let i=0;i<v.length;i++)if(v[i])collect.counts[i]++;
  collect.cases.push(v);
}
export class Experience {
  constructor(){this.success=produce();this.turns=[];this.failed=produce();this.rebuild()}
  rebuild(){
    this.recent=produce();
    for(const v of this.turns)feed(this.recent,v);
  }
  receive({op,delta,credit,exact}){
    if(credit){
      for(const v of this.turns)feed(this.success,v);
      this.turns=[];this.rebuild();
    }else if(op==='undo'||op==='reset'){
      const retired=op==='undo'&&exact?this.turns.splice(-1):this.turns.splice(0);
      if(exact&&retired.length)feed(this.failed,retired.at(-1));
      this.rebuild();
    }else{
      const v=vectorOf(delta);
      this.turns.push(v);
      feed(this.recent,v);
    }
  }
}

export const metrics=['agrees','supports','contrary','untested','settled','most','least','similar','equal','opposite'];
export const contextTerms=['success','recent','failed'].flatMap(k=>metrics.map(m=>k+'-'+m));
function describeChange(v,history){
  let agrees=0,supports=0,contrary=0,untested=0,settled=0;
  for(let i=0;i<v.length;i++){
    if(!v[i])continue;
    const x=history.sum[i]*v[i],n=history.counts[i];
    agrees+=x;
    if(x>0)supports++;else if(x<0)contrary++;
    if(!n)untested++;
    else settled+=x/n;
  }
  let most=0,least=0,similar=0,equal=0,opposite=0;
  const indexes=[];
  for(let i=0;i<v.length;i++)if(v[i])indexes.push(i);
  for(const p of history.cases){
    let hit=0,width=0;
    for(const i of indexes)hit+=p[i]*v[i];
    if(!hit)continue;
    most=Math.max(most,hit);least=Math.min(least,hit);
    for(const x of p)if(x)width++;
    similar=Math.max(similar,hit/Math.sqrt(indexes.length*width));
    if(width===indexes.length){
      if(width===hit)equal++;
      if(width===-hit)opposite++;
    }
  }
  return [agrees,supports,contrary,untested,settled,most,least,similar,equal,opposite];
}
export function compareFutures(e,a,b){
  const describe=d=>{
    const v=vectorOf(d);
    return [e.success,e.recent,e.failed].flatMap(t=>describeChange(v,t));
  };
  const x=describe(a),y=describe(b);
  let plus=0,minus=0;
  for(let i=0;i<x.length;i++){
    if(x[i]>y[i]+1e-10)plus|=1<<i;
    if(x[i]<y[i]-1e-10)minus|=1<<i;
  }
  return {order:[plus,minus],historical:x[0]-y[0],live:x[metrics.length]-y[metrics.length]};
}
