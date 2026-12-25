// All modalities propose valuations of the same facts. Updating a
// condition updates the forecasts of every consumer of those facts.
import {experience,clearHistory,binding,votes,remember,continuation,localRules,
  readings,estimate,checkRules,measurable} from './conditions.mjs';
import {move,displacements,key} from './scene.mjs';
import {Recurrence} from './recurrence.mjs';
import {measurements} from './changes.mjs';

export function models(lessons){
  if(lessons==null)return [localRules];
  if(!Array.isArray(lessons)||!lessons.length||lessons.length>2)throw Error('Invalid set of conditional rules');
  return lessons.map(checkRules);
}
const zero=()=>({n:0,loss:0,issued:0,correct:0,positive:0});
export class Forecaster{
  constructor(lessons,trees,options){
    if(trees||options?.registration)this.repetition=new Recurrence(trees,options);
    this.rules=models(lessons);
    this.memory=experience();
    this.weights=new Map();
    this.totals=zero();this.detail={};
  }
  boundary(restoring=false){
    clearHistory(this.memory);this.repetition?.boundary();
    if(restoring)this.analogy?.restore();
    else this.analogy?.boundary();
  }
  question(b,name,explain=false){
    const vector=votes(this.memory,b,name);
    const weight=this.weights.get(name)??this.rules.map(()=>1);
    const parts=[];
    let value=0,mass=0;
    for(const [i,rule] of this.rules.entries()){
      const terms=explain?[]:undefined,p=estimate(rule,vector,terms);
      value+=weight[i]*p;mass+=weight[i];
      parts.push({p,weight:weight[i],terms});
    }
    return {name,probability:value/mass,parts};
  }
  slate(b,c){
    return readings.filter(t=>measurable(t,c)).map(name=>this.question(b,name));
  }
  // Evaluate a particular, meaningful effect of the action. A remote
  // response can justify an intervention without a changed address.
  consider(s,c,plan){
    const b=binding(this.memory,s,c);
    let targets;
    if(c.p)targets=['pointEffect','remote','arrival','region'];
    else if(move(c.d)){
      const shifts=plan.projection?.filter((p,i)=>key(p)!==key(plan.bodies[i].t.p)).length;
      targets=shifts>1?['shifted','group']:['shifted','ahead'];
    }else targets=['region','replacement'];
    const proposals=targets.map(t=>this.question(b,t));
    const best=proposals.reduce((a,r)=>a.probability>=r.probability?a:r);
    const experience=Math.min(1,this.memory.count/3);
    const credibility=this.detail[best.name];
    const quality=credibility?.n?Math.max(0,1-credibility.loss/credibility.n*3):1;
    const repeat=this.repetition&&(plan.registration||!this.repetition.options.bound)?this.repetition.contribution(c):0;
    return {b,focus:best.name,score:.6*(best.probability-.5)*experience*quality+repeat,repeat};
  }
  observe(s,c,n,b,forecasts,menu,reading){
    const delta=reading?.delta??displacements(s,n);
    const facts=reading?.facts??measurements(s,n,c,delta);
    this.repetition?.observe(s,c,n,menu,delta,facts);
    for(const {name,probability,parts} of forecasts){
      const truth=facts[name];
      if(typeof truth!=='boolean')throw Error('Unlicensed response measurement');
      const loss=(probability-Number(truth))**2;
      const group=this.detail[name]??=zero();
      for(const t of [this.totals,group]){
        t.n++;t.loss+=loss;t.positive+=+truth;
        if(Math.abs(probability-.5)>=.20){t.issued++;t.correct+=+((probability>.5)===truth)}
      }
      // Update agreement only after the observation. Keep enough weight
      // on rivals to allow a later regime change.
      const w=parts.map(t=>t.weight*Math.exp(-2*(t.p-Number(truth))**2)),mass=w.reduce((a,b)=>a+b);
      this.weights.set(name,w.map(t=>.98*t/mass+.02/w.length));
    }
    remember(this.memory,b,facts,continuation(n,delta.pairs));
    return facts;
  }
}
