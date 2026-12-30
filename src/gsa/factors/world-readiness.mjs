// Multiple views of the same public condition. Only the current game
// supplies values. A missing quantity is observed as zero if its
// vocabulary was already open in this episode.
import {descriptive} from './scene.mjs';
import {populations} from './evolving-measures.mjs';
import {premises,alignment} from './earlier-condition.mjs';

export const perspectives=['local','bare','inner','outer','shape','anonymous','relative'];
const inc=(m,k)=>m.set(k,(m.get(k)??0)+1);
const flat=groups=>{
  const r=new Map();
  for(const [name,m]of Object.entries(groups))for(const [k,v]of m)r.set(name+'/'+k,v);
  return r;
};
export function readings(s,band){
  const groups=populations(s);
  const edge=Math.ceil(Math.min(s.w,s.h)*band);
  const local=flat(groups),anonymous=new Map();
  for(const t of s.objects){
    for(const [k,v]of Object.entries(descriptive(t)))if(v)inc(anonymous,k);
  }
  return {local,bare:flat(populations(s,t=>t.margin>0)),inner:flat(populations(s,t=>t.margin>=edge)),
    outer:flat(populations(s,t=>t.margin<edge)),shape:flat({shape:groups.shape}),anonymous,relative:local};
}
const empty=new Set();
const facts=local=>({local,scene:empty,balance:empty,trend:empty});
export class ViewConditions{
  constructor({history=8,band=.125,delays=[1,2],localOnly=false}={}){
    if(!(band>0&&band<.5)||!Number.isInteger(history)||history<1||
       !delays.every(t=>Number.isInteger(t)&&t>0))throw Error('Invalid view');
    this.views=localOnly?['local']:perspectives;
    this.limit=history;this.band=band;this.delays=delays;
    this.lessons=new Map(delays.map(h=>[h,[]]));
    this.cut();
  }
  cut(){
    this.sequence=[];this.opening=undefined;
    this.keys=Object.fromEntries(this.views.map(k=>[k,new Map()]));
  }
  before(s){
    const all=this.views===perspectives?readings(s,this.band):{local:flat(populations(s))};
    this.opening??=all.local;
    const view={};
    for(const k of this.views){
      const keys=this.keys[k],q=all[k];
      for(const tag of q.keys()){
        const group=tag.split('/',1)[0];
        if(!keys.has(group))keys.set(group,new Set());
        keys.get(group).add(tag);
      }
      const set=new Set();
      for(const members of keys.values())for(const name of members){
        const origin=k==='relative'?this.opening.get(name)??0:0;
        set.add(name+'@'+((q.get(name)??0)-origin));
      }
      view[k]=facts(set);
    }
    this.sequence.push(view);
    const results={};
    for(const [h,episodes]of this.lessons){
      const votes={};
      for(const k of this.views){
        let total=0,n=0;
        for(const r of episodes){
          const p=alignment(r[k],view[k]).local;
          if(p!=null){total+=p;n++}
        }
        votes[k]=total/Math.max(1,n);
      }
      results[h]=votes;
    }
    return results;
  }
  after(ordinary,credit){
    if(!ordinary)return this.cut();
    if(!credit)return;
    for(const [h,list]of this.lessons)if(this.sequence.length>=h){
      const entry={};
      for(const k of this.views)
        entry[k]=premises(this.sequence.map(t=>t[k]),this.sequence.length-h);
      list.push(entry);
      if(list.length>this.limit)list.shift();
    }
    this.cut();
  }
}

// No expected duration is required. A retrospective maximum can never
// be used to decide if an alarm should have been issued earlier.
export const alarms=['fixed','record','jump','calibrated','spike','confirmed'];
const eps=1e-9;
export class CallWhenReady{
  constructor({spikes=2,history=8}={}){
    this.spikes=spikes;this.history=history;this.calibration=new Map();this.cut();
  }
  cut(){this.past=[]}
  before(values){
    const out={};
    for(const [key,value]of Object.entries(values)){
      const q=this.past.map(t=>t[key]??0),n=q.length;
      const peak=Math.max(0,...q),inc=value-(q.at(-1)??0);
      const mean=q.reduce((s,v)=>s+v,0)/Math.max(1,n);
      const variance=q.reduce((s,v)=>s+(v-mean)**2,0)/Math.max(1,n);
      const steps=q.slice(1).map((v,i)=>v-q[i]);
      const prior=this.calibration.get(key)??[];
      const record=!!n&&value>peak+eps;
      out[key]={fixed:value>=.5,record,
        jump:!!n&&inc>Math.max(0,...steps)+eps,
        calibrated:!!prior.length&&value>Math.max(...prior)+eps,
        spike:n>=2&&value>mean+this.spikes*Math.sqrt(variance)+eps};
    }
    for(const [k,r]of Object.entries(out))r.confirmed=r.record&&
      (k==='anonymous'?!!out.local?.record:!!out.anonymous?.record);
    this.past.push({...values});
    return out;
  }
  after(ordinary,credit,delay){
    if(!ordinary)return this.cut();
    if(!credit)return;
    const i=this.past.length-delay;
    if(i>=0)for(const k of Object.keys(this.past[i])){
      const values=this.past.map(t=>t[k]);
      if(!values.some(t=>t>0))continue;
      const scores=this.calibration.get(k)??[];
      scores.push(Math.max(0,...values.filter((_,j)=>j!==i)));
      if(scores.length>this.history)scores.shift();
      this.calibration.set(k,scores);
    }
    this.cut();
  }
}
