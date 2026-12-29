// The six variables are named by their binding, not by an absolute
// colour, a key sequence or a fixed location. All are available before
// choosing the command. The outcome is a visible central response.
import {ConditionalEvidence,encodeContext} from './conditional-worlds.mjs';
import {move,unit,taxicab} from './scene.mjs';
import {opKey} from './effects.mjs';

export const conditionCounts=()=>Object.fromEntries(
  'issued forecasts measured correct majority gained lost newSituations newCorrect compared commands profiles independent backed changed positive negative credited fewer interrupted noResult'.split(' ').map(k=>[k,0]));
const ordinary=p=>p&&!p.route&&['responseTo','response','activation'].includes(p.relation);
function identify(s,c){
  if(!c.p)return;
  const t=s.label(c.p);
  if(t)return {color:t.color,shape:t.shape,position:t.p,scale:t.scale};
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
export function features(s,c,previous){
  const before=previous?.target,former=previous?.command;
  const same=!!former&&opKey(former)===opKey(c),changed=previous?.positive===true;
  if(c.p){
    const t=s.label(c.p);
    if(!t)return [];
    const alike=!!before&&before.color===t.color,similar=!!before&&before.shape===t.shape;
    const near=!!before&&taxicab(before.position,c.p)<=t.scale+before.scale;
    const duplicate=s.inks.get(t.color)?.length>1;
    const distinct=t.neighbors.size>1;
    return [
      [!!t.bounded,!!t.margin,duplicate,t.copies>1,distinct,!!t.rectangular],
      [alike,similar,near,changed,duplicate,distinct],
      [same,alike,similar,changed,near,t.copies>1],
      [!!t.margin,!!t.outer,t.a===t.b,!!t.encloses?.length,!!t.container,changed]
    ].map(encodeContext);
  }
  if(!move(c.d))return [];
  const a=unit[c.d],b=former&&move(former.d)?unit[former.d]:undefined;
  const u=previous?.motion;
  return [
    [a[0]!==0,a[0]+a[1]<0,same,!!b&&dot(a,b)<0,changed,!!u],
    [same,!!b&&dot(a,b)===0,!!u&&dot(a,u)>0,!!u&&dot(a,u)<0,
      !!u&&dot(a,u)===0,changed]
  ].map(encodeContext);
}

export class ConditionalActions{
  constructor(counts=conditionCounts()){
    this.counts=counts;this.streams=new Map();
  }
  restore(){
    this.previous=undefined;this.pending=undefined;this.counts.interrupted++;
  }
  stream(c,keys){
    const family=c.p?'address':'move';
    if(!this.streams.has(family))this.streams.set(family,{
      projections:keys.map(()=>new ConditionalEvidence()),tested:0,yes:0
    });
    return this.streams.get(family);
  }
  anticipate(s,command){
    const keys=features(s,command,this.previous);
    if(!keys.length||keys.includes(undefined))return;
    const stream=this.stream(command,keys);
    const estimates=stream.projections.map((model,i)=>model.forecast(keys[i]));
    let sum=0,p=0,info=0;
    for(const r of estimates){
      const weight=.1+r.reliability;
      sum+=weight;p+=weight*r.probability;info+=weight*r.information;
    }
    const majority=stream.yes*2>=stream.tested;
    return {keys,stream,command,majority,probability:p/sum,information:info/sum,
      newSituation:estimates.every(t=>!t.samples),estimates};
  }
  decide(s,plan,options,left,tried,actual){
    const t=this.counts,start=this.anticipate(s,actual(plan.command,plan));
    if(!start)return;
    const {stream}=start;
    let best=start,choice=plan,gain=0;
    const seen=new Set([opKey(start.command)]),profiles=new Set([start.keys.join()]);
    if(left>=2&&options?.length&&ordinary(plan)&&stream.tested>=3){
      t.compared++;
      for(const q of options){
        if(!ordinary(q)||q.relation!==plan.relation||tried(q.command))continue;
        const cost=plan.utility-q.utility;
        if(cost<0||cost>.32)continue;
        const c=actual(q.command,q),k=opKey(c);
        if(seen.has(k))continue;
        seen.add(k);
        const f=this.anticipate(s,c);
        if(!f||f.stream!==stream)continue;
        t.commands++;
        if(profiles.has(f.keys.join()))continue;
        profiles.add(f.keys.join());t.profiles++;
        const support=f.estimates.filter((r,j)=>r.probability>start.estimates[j].probability+.06).length;
        if(support<2)continue;
        t.independent++;
        const pro=f.probability-start.probability;
        if(pro<.15||start.probability>.45||f.probability<.5)continue;
        t.backed++;
        const net=pro+.18*(f.information-start.information)-cost;
        if(net>Math.max(.12,gain)){
          best=f;choice=q;gain=net;
        }
      }
    }
    t.forecasts+=profiles.size;t.issued++;t.changed+=Number(gain>0);
    t.fewer+=Number(best.probability<start.probability);
    this.pending={...best,switched:gain>0};
    const proof={predicted:best.probability>=.5,support:stream.tested,
      probability:best.probability,information:best.information,
      alternatives:profiles.size-1,switched:gain>0,gain};
    return {choice,proof};
  }
  observe(s,command,event,credit){
    const p=this.pending,t=this.counts;
    this.pending=undefined;
    if(p?.switched&&credit)t.credited++;
    const positive=event?.public?.effect?.clear;
    if(typeof positive!=='boolean'||credit){
      if(p)t.noResult++;
      this.previous=undefined;
      return;
    }
    // At the command boundary the effective direction can differ from
    // the requested displacement. Never train on the latter by mistake.
    const exact=p&&opKey(command)===opKey(p.command);
    const result=exact?p:this.anticipate(s,command);
    if(exact){
      const right=(p.probability>=.5)===positive,base=p.majority===positive;
      t.measured++;t.correct+=Number(right);t.majority+=Number(base);
      t.newSituations+=Number(p.newSituation);t.newCorrect+=Number(right&&p.newSituation);
      t.gained+=Number(right&&!base);t.lost+=Number(!right&&base);
      if(p.switched)t[positive?'positive':'negative']++;
    }else if(p)t.noResult++;
    if(result){
      const {stream,keys}=result;
      stream.projections.forEach((law,i)=>law.observe(keys[i],Number(positive)));
      stream.tested++;stream.yes+=Number(positive);
    }
    const pairs=event.public.delta?.pairs;
    this.previous={command,positive,target:identify(s,command),
      motion:pairs?.length===1?pairs[0].d:undefined};
  }
}
