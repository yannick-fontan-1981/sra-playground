// Predict relations available at the next use of a command. Witnesses
// refer to the current public scene only. A sampled stride is a hypothesis,
// an aligned approach a weaker one, and neither implies a terminal state.
import {at,displacements,key,move,sameCommand,taxicab,unit} from './scene.mjs';
import {effects,situation} from './changed-use.mjs';
import {encode} from './induction.mjs';

export const projections=[
  'repeat','return','erased','arrive','another hue','same footprint','new contact',
  'unique receiver','one of many','whole receiver','vacant','approach','withdraw',
  'aligned subject','crowd','transfer','sibling','new input','revisit','indirect'
];
const context=['a click','b click','a movement','b movement','a unique','a repeated shape',
  'colour related','b enclosed','visible motion','multi colour'];
export const combined=projections.concat(context);
if(combined.length>30)throw Error('Mask size');
const literal=(s,x)=>x?.p&&s.label(x.p);
const aligned=(d,v)=>d[0]===v[0]&&d[1]===v[1];
const project=(t,d)=>t.mask.map(([x,y])=>[x+t.x+d[0],y+t.y+d[1]]);
export function prepare(before,b,after){
  const {pairs,lost,gain}=displacements(before,after);
  const prior=literal(before,b);
  const seen=situation(before,b,after);
  const subjects=[];
  for(const pair of pairs){
    const {old,now,d}=pair;
    const step=taxicab(old.p,now.p);
    if(!step||!move(b.d)||!aligned(d,at([0,0],unit[b.d],step)))continue;
    const released=project(old,[0,0]).map(p=>after.label(p)).filter(t=>t&&t!==now);
    if(!released.length)continue;
    const floor=new Set(released.map(t=>t.color));
    subjects.push({old,now,step,floor});
  }
  return a=>{
    const facts={repeat:sameCommand(a,b)};
    const witnesses=[];
    const contact=(v,t)=>{
      facts.arrive=true;
      if(v?.shape===t.shape)facts['same footprint']=true;
      if(v&&v.color!==t.color)facts['another hue']=true;
      if(t.count===1)facts['unique receiver']=true;
      if(t.copies>1)facts['one of many']=true;
    };
    if(move(a.d)){
      for(const {old,now,step,floor}of subjects){
        const d=unit[a.d],dest=at(now.p,d,step);
        const footprint=project(now,[d[0]*step,d[1]*step]);
        const touched=new Set(footprint.map(p=>after.label(p)));
        touched.delete(now);
        if(touched.has(undefined))facts.erased=true;
        const crossed=[...touched].filter(t=>t?.bounded&&!floor.has(t.color));
        if(key(dest)===key(old.p))facts.return=true;
        if(touched.size&&[...touched].every(t=>t&&floor.has(t.color)))facts.vacant=true;
        if(crossed.length>1)facts.crowd=true;
        for(const t of crossed){
          contact(now,t);
          if(!old.neighbors.has(before.label(t.point)?.i))facts['new contact']=true;
          if(t.area<=now.area&&footprint.every(q=>after.label(q)===t))facts['whole receiver']=true;
        }
        // Approach/withdraw refer to an aligned peer of a different
        // appearance. An approach without contact may still need work.
        for(const t of after.shapes.get(now.shape)??[]){
          if(t===now||t.color===now.color||t.copies!==1||floor.has(t.color))continue;
          const next=taxicab(dest,t.p),current=taxicab(now.p,t.p);
          if(next<current)facts.approach=true;
          if(next>current)facts.withdraw=true;
          if(next<current&&(dest[0]===t.p[0]||dest[1]===t.p[1]))facts['aligned subject']=true;
        }
        witnesses.push({subject:now.i,step,start:now.p,position:dest,contact:crossed.map(t=>t.i)});
      }
    }else if(a.p){
      const target=literal(after,a),past=literal(before,a);
      if(!target?.bounded)facts.erased=true;
      else{
        contact(prior,target);
        facts['whole receiver']=target.rectangular;
        facts['new input']=gain.includes(target);
        facts.sibling=prior&&target.shape===prior.shape&&!facts.repeat;
        facts.revisit=past?.signature===target.signature;
        facts.transfer=pairs.some(t=>t.now===target);
        facts.indirect=lost.some(t=>t.color===target.color&&past!==t&&!t.neighbors.has(past?.i));
        facts['new contact']=!facts.revisit&&!facts.repeat;
        witnesses.push({subject:target.i,position:a.p,contact:[...target.neighbors]});
      }
    }
    const mask=seen(a);
    for(const k of context)facts[k]=!!(mask&(1<<effects.indexOf(k)));
    return {effects:mask,combined:encode(facts,combined),projections:encode(facts,projections),witnesses};
  };
}
