// Predict the side effects of an intervention without a terminal
// predicate. Every input to the rule describes a relation to the
// proposed operation, never the identity of the place or participant.
import {key,unit,move,at,taxicab} from './scene.mjs';
import {displacementTrial,readDisplacement} from './role-bearer.mjs';
import {distinguish,answerCondition,conditionBudget} from './effect-refinement.mjs';

export const consequenceNames=['extra','remote','beyond'];
const references=['front','back','left','right','past'];
const flags=(m,t,known)=>{
  if(!t)return {exists:false};
  const {fragments}=t;
  const other=fragments.flatMap(f=>m.signs.get(f.tag));
  return {exists:true,vacant:known.has(t.code),uniform:fragments.length===1,
    rare:t.copies===1,few:t.copies*t.copies<=m.cells.length,
    shared:other.some(v=>v.code!==t.code),
    private:fragments.some(f=>m.signs.get(f.tag).length===1),
    infrequent:fragments.every(f=>m.signs.get(f.tag).length**2<=m.cells.length)};
};
export function roleFeatures(m,trial,known=new Set(),last){
  if(!trial||!move(trial.d))return;
  const {p,d}=trial;
  const [x,y]=unit[d],v=last?.d&&unit[last.d];
  const offsets=[[x,y],[-x,-y],[-y,x],[y,-x],[2*x,2*y]];
  const sites=offsets.map(o=>m.at(at(p,o)));
  const [front,back,left,right,past]=sites;
  const time={};
  if(v){
    time.turn=v[0]*x+v[1]*y===0;
    time.repeat=d===last.d;time.reverse=v[0]*x+v[1]*y<0;
    for(const k of consequenceNames)time['after.'+k]=last.facts[k];
    time['moved']=last.step;
  }
  const local=flags(m,front,known);
  const context={};
  for(const [i,name]of references.entries())if(i>0){
    for(const [k,f]of Object.entries(flags(m,sites[i],known)))context[name+'.'+k]=f;
  }
  if(left&&right)context.symmetry=left.code===right.code;
  if(front&&back)context.similar=front.code===back.code;
  if(front&&past)context.thick=front.code===past.code;
  return {local,context,time};
}
// A change outside the expected departure and arrival is an
// observation. A timer, drift or camera shift can also cause one.
export function sideEffects(m,q,trial){
  if(!m||!q||!trial||m.cells.length!==q.cells.length||m.stride!==q.stride||
     key(m.phase)!==key(q.phase))return;
  const origin=m.at(trial.p),target=m.at(trial.to),past=m.at(at(trial.to,unit[trial.d]));
  let count=0,remote=false,beyond=false;
  for(const [j,t]of m.cells.entries()){
    if(t===origin||t===target||t.code===q.cells[j].code)continue;
    count++;
    if(t===past)beyond=true;
    if(taxicab(t.p,trial.p)>1&&taxicab(t.p,trial.to)>1)remote=true;
  }
  const result=readDisplacement(trial,q);
  return {facts:{extra:count>0,remote,beyond},count,step:result?.step,p:result?.p};
}
export class ContactHistory{
  constructor(mode='continuous'){
    this.mode=mode;this.known=new Set();this.records=[];this.number=0;
  }
  interrupt(){
    this.previous=undefined;this.last=undefined;this.pending=undefined;
  }
  anticipate(m,marks,d){
    const trial=displacementTrial(m,marks,d,this.mode,this.previous);
    const view=roleFeatures(m,trial,this.known,this.last);
    return view&&{trial,view};
  }
  question(m,marks,d){
    const plan=this.anticipate(m,marks,d);
    if(!plan)this.interrupt();
    else this.pending={...plan,m};
    return plan;
  }
  receive(q){
    const input=this.pending;
    if(!input)return;
    this.interrupt();
    const {m,trial,view}=input;
    const reply=sideEffects(m,q,trial);
    if(!reply)return;
    const record={view,facts:reply.facts,ref:++this.number};
    this.records.push(record);
    if(this.records.length>conditionBudget.history)this.records.shift();
    this.last={d:trial.d,step:reply.step,facts:reply.facts};
    if(reply.step){
      this.previous=reply.p;
      const exposed=q.at(trial.p);
      if(exposed&&this.known.size<conditionBudget.history)this.known.add(exposed.code);
    }
    return record;
  }
}
export function inferSideEffect(records,name,fields,width=3){
  if(!consequenceNames.includes(name))throw Error('Unsupported consequence');
  const rule=distinguish(records,name,{fields,width});
  return {rule,answer:view=>answerCondition(rule,view)};
}
