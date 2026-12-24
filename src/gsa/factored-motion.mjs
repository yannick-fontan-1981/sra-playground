// Test each aspect of a predicted effect in its own right. A zero
// vector does not argue against a direction. All conclusions are about
// a given prior movement, not the player, traversability or victory.
import { EffectInquiry } from './conditional-effect.mjs';
import { motionAspects } from './effect-components.mjs';

export const components=['motion','heading','extent'];
const newCounts=()=>({yes:1,no:0,last:true});
const majority=t=>t.yes>=t.no;
export function logicalEffects(predictions){
  const values=components.map(k=>predictions[k]?.expected);
  return values.includes(false)?false:values.every(v=>v===true)?true:undefined;
}

export class FactoredMotion {
  constructor(options={}){
    this.inquiries=new Map(components.map(k=>[k,new EffectInquiry(options)]));
    this.measures=new Map();
  }
  propose(p,nominal){
    if(this.open)throw Error('Another motion test remains open');
    motionAspects(nominal,null);
    const [claim]=p.law;
    if(!this.measures.has(claim))this.measures.set(claim,{
      nominal:nominal.slice(),parts:Object.fromEntries(components.map(k=>[k,newCounts()])),
    });
    const state=this.measures.get(claim);
    if(state.nominal.join()!==nominal.join())throw Error('Changed the meaning of an earlier law');
    const questions={};
    for(const [k,inquiry]of this.inquiries){
      const part=state.parts[k];
      questions[k]={...inquiry.propose(p),majority:majority(part),last:part.last};
    }
    // An affirmative prediction of only one component cannot license
    // the entire displacement. If a single property is impossible the
    // displacement is impossible even if the others are not predicted.
    const expected=logicalEffects(questions);
    this.open={state,questions};
    return {questions,...(expected===undefined?{}:{expected})};
  }
  record(actual,proof){
    if(!this.open)throw Error('Unannounced effect');
    const {state}=this.open;
    const a=motionAspects(state.nominal,actual);
    if(a.motion!=null&&!proof)throw Error('No source of movement');
    const outcome={
      motion:a.motion,heading:a.heading==null?null:a.heading==='same',
      extent:a.extent==null?null:a.extent==='equal',
    };
    const review={};
    for(const [k,q]of this.inquiries){
      const match=outcome[k];
      review[k]=q.record(match===null?null:{match,proof});
      if(match===null)continue;
      const part=state.parts[k];
      part[match?'yes':'no']++;
      part.last=match;
    }
    this.open=null;
    return {outcome,review};
  }
}
