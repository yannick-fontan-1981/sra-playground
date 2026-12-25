// Aggregate the same pre-action cues at the level of a command.
// A body that is expected to stay can coexist with another response.
import {conditions,permission,proposed} from './permission.mjs';
import {encode,checkTree,predict} from './induction.mjs';
import {field} from './supports.mjs';
import {move} from './scene.mjs';
export const scope=['plural','permitted','unopposed','mixed','refusal','saturated',
  'barrier','absent','unfamiliar','irregular','texture','entire','ordinary','occupant',
  'other','plane','large','multiple','rare','peer','like','confirmed','certain',
  'known','reversed','agreement','several','again','distinct','revisited'];
const code=Object.fromEntries(conditions.map((k,j)=>[k,1<<j]));
export function exposure(items){
  if(!items.length||items.some(x=>typeof x.permit!=='boolean'||!Number.isInteger(x.pattern)||
    x.pattern<0||x.pattern>=2**conditions.length))throw Error('Invalid exposure');
  const masks=items.map(x=>x.pattern);
  const one=k=>masks.some(x=>x&code[k]),all=k=>masks.every(x=>x&code[k]);
  const permitted=items.some(x=>x.permit),unopposed=items.every(x=>x.permit);
  return encode({plural:items.length>1,permitted,unopposed,mixed:permitted&&!unopposed,
    refusal:one('refused'),saturated:all('refused'),barrier:one('barrier'),absent:one('missing'),
    unfamiliar:one('newSurface'),irregular:one('irregular'),texture:one('speckle'),entire:one('entire'),
    ordinary:one('ordinary'),occupant:one('matching'),other:one('other'),
    plane:one('unbounded'),large:one('large'),multiple:one('repeated'),rare:one('distinctive'),
    peer:one('peer'),like:one('similarSize'),confirmed:one('confirmed'),certain:all('confirmed'),
    known:one('familiar'),reversed:one('reverse'),agreement:one('agrees'),several:one('split'),
    again:all('familiar'),distinct:new Set(masks).size>1,revisited:one('visited')},scope);
}

// One marginal comparison can disappear if a single alternative changes.
// Remove that vote. Keep the result on the same scale for any menu size.
export function compareResponses(comparisons,options={}){
  const values=[...comparisons.values()],count=values.length;
  for(const [direction,r] of comparisons){
    r.direction=direction;
    r.balance=values.reduce((n,t)=>n+Math.sign(r.score-t.score),0);
    const votes=options.untrimmed?r.balance:Math.sign(r.balance)*Math.max(0,Math.abs(r.balance)-1);
    r.rank=votes/count;
  }
  return comparisons;
}

export class Response {
  constructor(prior,options={}){
    this.model=prior&&checkTree(prior,scope);
    this.options=options;
  }
  anticipate(e,s,bodies,menu){
    const comparisons=new Map();
    if(!bodies.length)return comparisons;
    const support=field(s,bodies,this.options);
    for(const d of menu.filter(move)){
      const items=bodies.map((r,i)=>{
        const p=r.t.p,point=proposed(r,p,d);
        const cue=permission(e,s,bodies,i,p,d,point,support(i,point));
        return {point,...cue,forecast:e.mobility.forecast(cue)};
      });
      const code=exposure(items);
      const score=this.model?predict(this.model,code,undefined,scope):Number(items.some(t=>t.permit));
      comparisons.set(d,{items,code,score});
    }
    return compareResponses(comparisons,this.options);
  }
  consider(comparisons,plan){
    const r=comparisons.get(plan.command.d);
    if(!r)return;
    const contribution=this.options.silentResponse?0:.16*r.rank;
    plan.utility+=contribution;
    plan.response={...r,contribution,rivals:[...comparisons.values()].filter(x=>x!==r)
      .map(({items,...x})=>x)};
  }
}
