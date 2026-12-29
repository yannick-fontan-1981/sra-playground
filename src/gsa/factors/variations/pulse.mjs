// A proxy for a visible cycle. Two different inputs must have painted
// consecutive, equal, non-overlapping patches. Nothing defines a HUD,
// an orientation, a colour or a threshold in advance. A moving object
// that vacates its last patch is not a cumulative indication.
import {controllability} from './controllability.mjs';
import {opKey} from '../effects.mjs';

export const pulseCounts=()=>({
  pairs:0,eligible:0,issued:0,novel:0,contested:0,switched:0,
  pulse:0,still:0,unknown:0,distinct:0,isolated:0,separated:0,
  rejected:0,continued:0,interrupted:0,credit:0
});

function patches({old,next,edits}){
  const colors=new Map();
  for(const [x,y] of edits?.indices??[]){
    const source=old.rows[y][x],target=next.rows[y][x];
    const key=source+'>'+target;
    if(!colors.has(key))colors.set(key,{source,target,x,y,u:x,v:y,count:0});
    const p=colors.get(key);
    p.count++;
    p.x=Math.min(x,p.x);p.u=Math.max(x,p.u);
    p.y=Math.min(y,p.y);p.v=Math.max(y,p.v);
  }
  const result=[];
  for(const {x,y,u,v,count,source,target} of colors.values()){
    const w=u-x+1,h=v-y+1;
    if(w*h===count)result.push({x,y,w,h,source,target});
  }
  // The trailing edge of a translated marker also leaves a strip of
  // equal colour behind it. Exclude a simultaneous inverse exchange.
  return result.filter(a=>!result.some(b=>b.source===a.target&&a.source===b.target&&
    b.w===a.w&&b.h===a.h&&(a.x===b.x||a.y===b.y)));
}
function all(s,p,tone){
  for(let j=p.y;j<p.y+p.h;j++)for(let i=p.x;i<p.x+p.w;i++)
    if(s.rows[j]?.[i]!==tone)return false;
  return true;
}
function neighbor(from,to){
  const {x,y,w,h,source,target}=from;
  if(to.w!==w||to.h!==h||to.source!==source||to.target!==target)return;
  const dx=to.x-x,dy=to.y-y;
  if(dx===0&&Math.abs(dy)===h||dy===0&&Math.abs(dx)===w)return {dx,dy};
}
const nextPatch=({patch,step})=>({...patch,x:patch.x+step.dx,y:patch.y+step.dy});
const ready=(s,t)=>all(s,t.patch,t.patch.target)&&all(s,nextPatch(t),t.patch.source);
const exploratory=p=>!!p&&!p.route&&['response','responseTo','activation'].includes(p.relation);

// Predict BOTH alternatives before the gesture. Whether the acted-on
// field changes is a conditioning observation, not a future input.
export function clockForecast(n,known){
  const a=Number(known);
  const any=controllability[21](a,1,n);
  const specific=controllability[21](a,a,n);
  const conditional=[0,1].map(accepted=>controllability[25](accepted,0,n));
  const values=[any,specific,...conditional].map(t=>t.value);
  return {hypotheses:['Q11.021','Q11.025'],every:values[0],familiar:values[1],
    whenIndependentChange:values.slice(2)};
}
function check(event,track){
  const {old,next,edits}=event??{};
  if(!edits||!ready(old,track)||!all(next,track.patch,track.patch.target))return;
  const test=nextPatch(track);
  const tick=all(next,test,test.target);
  if(!tick&&!all(next,test,test.source))return;
  const other=edits.indices.length-(tick?test.w*test.h:0);
  // No change elsewhere gives a control for the response of the field.
  // It does not prove that the game refused the command.
  return {tick:Number(tick),elsewhere:other>0};
}
export class PulseStudy{
  constructor(counts=pulseCounts()){
    this.counts=counts;
    this.interrupt();
  }
  interrupt(){
    if(this.track||this.previous)this.counts.interrupted++;
    this.previous=this.track=undefined;
  }
  propose(s,initial,alternatives,left,estimate,tried,identity=opKey){
    const track=this.track;
    if(!track||!ready(s,track))return;
    this.counts.eligible++;
    const allow=left>=3&&exploratory(initial)&&alternatives?.length&&
      initial.relation===alternatives[0].relation&&opKey(initial.command)===opKey(alternatives[0].command);
    const assess=plan=>{
      const k=identity(plan.command,plan),known=track.actions.has(k);
      const prediction=clockForecast(track.steps,known);
      const novelty=prediction.every!==prediction.familiar&&!track.general;
      const conditional=!track.independent;
      const quiet=conditional?1-estimate(plan):0;
      // Two contrasts are useful, not the number of hypotheses making
      // the same prediction. Their information is bounded by one bit.
      const value=novelty?1:quiet;
      return {k,known,prediction,novelty,conditional,value};
    };
    let choice=initial,trial=assess(initial);
    const incumbent=trial;
    let gain=0;
    if(allow&&trial.value<1)for(const p of alternatives){
      if(p.relation!==initial.relation||!exploratory(p)||tried(p.command)||
          opKey(p.command)===opKey(initial.command))continue;
      const loss=initial.utility-p.utility;
      if(loss<0||loss>=.06)continue;
      const test=assess(p);
      const net=.06*(test.value-incumbent.value)-loss;
      if(net>gain){choice=p;trial=test;gain=net}
    }
    const switched=choice!==initial;
    const proof={...trial.prediction,source:track.origins,steps:track.steps,patch:nextPatch(track),
      known:trial.known,disputed:{novelty:trial.novelty,conditional:trial.conditional},
      initial:incumbent.k,selected:trial.k,prior:incumbent.value,expected:trial.value,switched,gain};
    this.counts.issued++;
    if(!trial.known)this.counts.novel++;
    if(trial.value>0)this.counts.contested++;
    if(switched)this.counts.switched++;
    return {choice,proof};
  }
  observe(event,input,proof,credit=false){
    const c=this.counts;
    let result;
    if(proof){
      const read=!credit&&this.track&&input===proof.selected&&check(event,this.track);
      if(credit)c.credit++;
      if(!read){
        c.unknown++;
        result={measured:false};
        this.track=undefined;
      }else{
        const {tick,elsewhere}=read;
        c[tick?'pulse':'still']++;
        c[elsewhere?'distinct':'isolated']++;
        const predictions=[proof.every,proof.familiar,proof.whenIndependentChange[Number(elsewhere)]];
        const matches=predictions.map(t=>t===tick);
        const split=proof.disputed.novelty&&predictions[0]!==predictions[1]||
          proof.disputed.conditional&&predictions[0]!==predictions[2];
        if(split)c.separated++;
        result={measured:true,tick,elsewhere,predictions,matches,split};
        if(tick){
          const t=this.track;
          if(!t.actions.has(input))t.general=true;
          if(!elsewhere)t.independent=true;
          t.actions.add(input);t.patch=nextPatch(t);t.steps++;
          c.continued++;
        }else{
          c.rejected++;
          this.track=undefined;
        }
      }
    }
    if(!event?.edits||credit){
      this.interrupt();return result;
    }
    const readings=patches(event);
    const old=this.previous;
    if(!this.track&&old&&old.action!==input){
      const pairs=[];
      for(const a of old.readings)for(const patch of readings){
        const step=neighbor(a,patch);
        if(!step||!all(event.old,a,a.target)||!all(event.next,a,a.target))continue;
        const link={patch,step,actions:new Set([old.action,input]),steps:2,
          origins:[old.ref,event.ref],general:false,
          independent:old.edits===a.w*a.h||event.edits.indices.length===patch.w*patch.h};
        if(ready(event.next,link))pairs.push(link);
      }
      if(pairs.length===1){this.track=pairs[0];c.pairs++}
    }
    this.previous={ref:event.ref,action:input,readings,edits:event.edits.indices.length};
    return result;
  }
}
