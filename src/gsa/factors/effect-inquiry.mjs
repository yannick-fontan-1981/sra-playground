// An uncertain object may be worth addressing, but a predicted reaction
// does not license interrupting a plan. Compare only free investigations.
// A useful test must separate rival choices, not merely rival descriptions.
import {ApproachChoice} from './approach-choice.mjs';
import {Encounters,response} from './encounters.mjs';
import {Channels,keepActor,channelCounters} from './operation-channels.mjs';
import {validate,projections} from './encounter-effects.mjs';
import {EffectMemory} from './effect-memory.mjs';
import {valueOfTests} from './decision-value.mjs';
import {opKey} from './effects.mjs';
import {interior,quality} from './response-learning.mjs';
const free=p=>p&&!p.route&&['response','responseTo','activation'].includes(p.relation);
const commands=['address','approach','activate'];
const counts=()=>Object.fromEntries(
  'observations bound partial direct projected activation unknown learners contradictions considered stalled options blocked tied tested programs distinct variants adapted opposed inquiries proposed selected altered interrupted progress nearby outside other unchanged repeated credit loss refuted verified unseen asked'.split(' ').map(k=>[k,0]));
export function contrast(rows,remaining,restore){
  if(!Number.isSafeInteger(restore))return;
  const targets=rows.map((_,i)=>i);
  const answer=(law,i)=>!!(law.prediction&(1<<i));
  const hypotheses=rows[0].alternatives;
  if(hypotheses.length<2)return;
  const probes=rows.map((r,i)=>({i,restore,risk:r.cost,available:!r.used}));
  const result=valueOfTests({hypotheses,targets:[targets],remaining,probes,reserve:1,
    observe:(h,p)=>answer(h,p.i),achieves:answer});
  const q=result.best;
  if(q)return {i:q.probe.i,classes:result.classes,benefit:q.value/result.classes,restore};
}
export class EffectInquiry{
  constructor(prior,settings={}){
    this.prior=validate(prior);
    this.sensor=new Encounters();
    this.memory=new EffectMemory(prior);
    this.counts=counts();
    if(settings.channels){
      for(const k of channelCounters.split(' '))this.counts[k]=0;
      this.channels=new Channels(this.counts);
    }
    if(settings.approaches)this.approach=new ApproachChoice(settings.approaches,settings);
    this.settings=settings;this.boundary();
  }
  boundary(restored=false){
    this.approach?.reset();
    this.sensor.reset();this.pending=undefined;this.stuck=false;
    if(!restored){this.seen=new Set();this.probed=new Map();this.channels?.clear()}
  }
  score(rows){
    const m=this.counts;
    const queries=rows.map(t=>t.reading);
    let rules;
    if(this.settings.local){
      const before={...this.memory.counts.remote};
      rules=this.memory.study(queries,'remote',!this.settings.atomic);
      for(const [name,source]of [['programs','programs'],['distinct','distinct'],['variants','current']])
        m[name]+=rules.counts[source]-before[source];
      m.adapted+=+rules.adapted;
      m.opposed+=+(rules.summaries.length>1);
    }
    for(const [i,r]of rows.entries()){
      const inherited=projections(this.prior,r.reading,'remote');
      r.effect=rules?.forecast[i].revised??inherited.mean;
      r.achieve=projections(this.prior,r.reading,'credit').mean;
      r.alternatives=rules?.summaries??[];
    }
    m.tested++;
  }
  decide(s,plan,options,left,actual,restoration){
    this.pending=undefined;
    const state=interior(s.rows);this.seen.add(state);
    if(!free(plan)||!options?.length||left<2)return;
    const m=this.counts;m.considered++;
    const switching=this.channels?.compare(s,plan,options,actual);
    if(switching){
      if(switching.abstain)return;
      this.pending=switching;m.proposed++;return switching;
    }
    const tested=this.probed.get(state);
    const rows=[],seen=new Set();
    for(const p of [plan,...options]){
      if(!free(p))continue;
      const cost=Math.max(0,plan.utility-p.utility);
      if(cost>.45)continue;
      const c=actual(p.command,p),key=opKey(c);
      if(seen.has(key))continue;
      seen.add(key);
      const reading=this.sensor.propose(s,c);
      if(!reading){
        if(p===plan){m.unknown++;return}
        continue;
      }
      const used=!!tested?.has(key);
      if(p!==plan&&used)continue;
      rows.push({p,reading,c,key,cost,used});
      if(rows.length>=10)break;
    }
    if(rows.length<2){m.blocked++;return}
    m.options+=rows.length;
    const start=rows[0],stall=this.stuck||start.used;
    m.stalled+=+stall;
    if(this.approach){
      this.pending=this.approach.propose(s,rows,this.sensor.window,this.prior,stall);
      if(this.pending)m.proposed++;
      return this.pending;
    }
    if(!stall&&this.settings.stalledOnly)return;
    this.score(rows);
    const inquiry=this.settings.test&&contrast(rows,left,restoration);
    if(inquiry)m.inquiries++;
    let pick=0,margin=0,distinct=true;
    for(const [i,r]of rows.entries()){
      if(!i||r.achieve<start.achieve-.1)continue;
      const extra=inquiry?.i===i?inquiry.benefit:0;
      const net=r.effect-start.effect-r.cost+extra;
      if(net<=(stall ? .12 : .30))continue;
      if(net>margin+1e-9){pick=i;margin=net;distinct=true}
      else if(Math.abs(net-margin)<1e-9)distinct=false;
    }
    if(!distinct){m.tied++;return}
    if(!pick)return;
    const best=rows[pick];
    const proof={changed:true,margin,stalled:stall,input:best.reading.input,
      parent:start.effect,forecast:best.effect,competitors:rows.length,
      modified:!!best.alternatives.some(t=>t.rule),choice:pick,
      ...inquiry?.i===pick&&{test:inquiry}};
    this.pending={key:best.key,proof};m.proposed++;
    return {choice:best.p,proof};
  }
  observe(s,c,n,credit,loss){
    const m=this.counts;
    const state=interior(s.rows);this.seen.add(state);
    const key=opKey(c),q=this.sensor.propose(s,c);
    const reply=credit||loss?{}:response(s,q,n?.rows);
    const value=quality(this.seen,n?.rows,credit,loss);
    if(!this.probed.has(state))this.probed.set(state,new Set());
    this.probed.get(state).add(key);
    this.stuck=value===0;
    m.observations++;
    if(q){
      m.bound++;m[['direct','projected','activation'][commands.indexOf(q.input)]]++;
      if(reply.remote==null)m.partial++;
      if(value!=null){
        this.memory.observe({...q,observed:reply,credit,defeat:loss,novel:value>0});
        m.learners++;m.contradictions=this.memory.contradictions;
      }
    }
    this.approach?.observe(s,c,q,this.sensor.window,credit||loss?undefined:n,value,this.pending,key);
    this.channels?.observe(s,c,n,credit||loss);
    const pending=this.pending;this.pending=undefined;
    if(pending){
      if(key!==pending.key)m.interrupted++;
      else{
        m.selected++;m.asked+=+!!pending.proof.test;m.altered+=+pending.proof.modified;
        if(pending.proof.switchInput){
          m.changes++;m[value>0?'useful':value===0?'fruitless':'uncertain']++;
        }
        if(credit)m.credit++;
        else if(loss)m.loss++;
        else if(reply.remote==null)m.unseen++;
        else{
          if(pending.proof.approach)m[(value>0)===(pending.proof.forecast>.5)?'verified':'refuted']++;
          else if(!pending.proof.switchInput)m[reply.remote===(pending.proof.forecast>.5)?'verified':'refuted']++;
          m[reply.remote?'outside':reply.inside?'nearby':'unchanged']++;
          m.other+=+!!(reply.remote&&reply.inside);
        }
        m.progress+=+(value>0);m.repeated+=+(value===0);
      }
    }
    const prior=this.sensor.window;
    this.sensor.learn(s,credit||loss?undefined:n,c,q,reply);
    if(this.channels&&!credit&&!loss)keepActor(this.sensor,prior,s,n,m);
  }
}
