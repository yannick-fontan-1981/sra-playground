// All modalities propose valuations of the same facts. Updating a
// condition updates the forecasts of every consumer of those facts.
import {experience,clearHistory,binding,votes,remember,continuation,localRules,
  readings,estimate,checkRules,measurable} from './conditions.mjs';
import {move,displacements,key} from './scene.mjs';
import {compress,checkComparisons,conditioned,revise} from './discrimination.mjs';
import {Recurrence} from './recurrence.mjs';
import {measurements} from './changes.mjs';
import {Experiments} from './case-evidence.mjs';
import {checkJudges,prefer} from './case-judgment.mjs';
import {opKey} from './effects.mjs';

export function models(lessons){
  if(lessons==null)return [localRules];
  if(!Array.isArray(lessons)||!lessons.length||lessons.length>2)throw Error('Invalid set of conditional rules');
  return lessons.map(checkRules);
}
const zero=()=>({n:0,loss:0,issued:0,correct:0,positive:0});
export class Forecaster{
  constructor(lessons,trees,options,judges,discrimination){
    if(options?.discrimination){
      this.comparisons=checkComparisons(discrimination);
      this.keepFrequency=!!options.keepFrequency;
      this.comparable=!!options.comparable;
    }
    this.normal=new Map();
    if(options?.cases){
      this.experiments=new Experiments({...options,noAmount:options.noCardinality});
      this.judges=options.localCases?undefined:checkJudges(judges);
      this.options=options;
    }
    if(trees||options?.registration)this.repetition=new Recurrence(trees,options);
    this.rules=models(lessons);
    this.memory=experience();
    this.weights=new Map();
    this.totals=zero();this.detail={};
  }
  boundary(restoring=false){
    this.experiments?.boundary();
    this.recent=undefined;
    clearHistory(this.memory);this.repetition?.boundary();
    if(restoring)this.analogy?.restore();
    else this.analogy?.boundary();
  }
  question(b,name,explain=false,adjust=true){
    const vector=votes(this.memory,b,name);
    const weight=this.weights.get(name)??this.rules.map(()=>1);
    const parts=[];
    let value=0,mass=0;
    for(const [i,rule] of this.rules.entries()){
      const terms=explain?[]:undefined,p=estimate(rule,vector,terms);
      value+=weight[i]*p;mass+=weight[i];
      parts.push({p,weight:weight[i],terms});
    }
    const affirmed=b.tests?.find(t=>t.name===name&&t.used);
    const result={name,probability:affirmed?.probability??value/mass,parts,
      ...affirmed&&{original:value/mass,decision:affirmed.decision}};
    if(!adjust||!this.comparisons)return result;
    const proof=explain?[]:undefined;
    const sample=compress(vector),relative=conditioned(this.comparisons,sample,proof);
    const baseline=result.probability,initial=result.decision??baseline;
    result.probability=revise(baseline,relative);
    result.projected=revise(initial,relative);
    result.decision=this.keepFrequency||this.comparable?initial:result.projected;
    if(explain)result.refinement={baseline,initial,relative,proof,advised:!this.keepFrequency};
    else result.comparison=[baseline,result.probability,sample];
    return result;
  }
  contrast(s,c,b){
    if(this.recent?.s!==s)this.recent={s,by:new Map()};
    const memo=this.recent.by,id=opKey(c);
    if(memo.has(id))return memo.get(id);
    const tests=this.experiments.ask(s.raw??s,c).flatMap(t=>{
      if(!t.answer)return [];
      const prior=this.question(b,t.name,false,false).probability;
      const choice={...t,prior};
      const challenged=(prior>.5)!==t.answer.label;
      const verdict=this.judges&&prefer(this.judges,choice);
      const support=verdict?.proof.filter((t,i)=>!(i?this.options.noCounterparts:this.options.noExemplars));
      const strength=this.judges?support?.length?Math.min(...support.map(t=>t.p)):0:.75;
      const used=challenged&&strength>.5;
      const probability=used?(t.answer.label?strength:1-strength):prior;
      // Estimating a physical effect and spending a move on it are
      // different tasks. Interpolate in proportion to the margin that
      // the weaker judge has over a tie.
      const weight=this.options.observeCases?0:this.options.undamped?1:Math.abs(2*probability-1);
      const decision=prior+weight*(probability-prior);
      return [{...choice,verdict,used,probability,decision}];
    });
    memo.set(id,tests);
    return tests;
  }
  slate(b,c){
    return readings.filter(t=>measurable(t,c)).map(name=>this.question(b,name));
  }
  // Evaluate a particular, meaningful effect of the action. A remote
  // response can justify an intervention without a changed address.
  consider(s,c,plan){
    const b=binding(this.memory,s,c);
    if(this.experiments)b.tests=this.contrast(s,c,b);
    let targets;
    if(c.p)targets=['pointEffect','remote','arrival','region'];
    else if(move(c.d)){
      const shifts=plan.projection?.filter((p,i)=>p&&key(p)!==key(plan.bodies[i].t.p)).length;
      targets=shifts>1?['shifted','group']:['shifted','ahead'];
    }else targets=['region','replacement'];
    const proposals=targets.map(t=>this.question(b,t));
    const value=p=>p.decision??p.probability;
    const best=proposals.reduce((a,r)=>value(a)>=value(r)?a:r);
    const experience=Math.min(1,this.memory.count/3);
    const credibility=this.normal.get(best.name)??this.detail[best.name];
    const quality=credibility?.n?Math.max(0,1-credibility.loss/credibility.n*3):1;
    const repeat=this.repetition&&(plan.registration||!this.repetition.options.bound)?this.repetition.contribution(c):0;
    const score=.6*(value(best)-.5)*experience*quality+repeat;
    if(!this.comparable||this.keepFrequency)return {b,focus:best.name,score,repeat};
    const projected=proposals.reduce((a,r)=>a.projected>=r.projected?a:r);
    const increase=.6*(projected.projected-value(best))*experience*quality;
    return {b,focus:best.name,score,repeat,adjustment:{increase,source:value(best),target:projected.projected,
      feature:projected.name,quality,experience}};
  }
  observe(s,c,n,b,forecasts,menu,reading,ref){
    const delta=reading?.delta??displacements(s,n);
    const facts=reading?.facts??measurements(s,n,c,delta);
    this.recent=undefined;
    this.experiments?.learn(s,c,n,delta,facts,ref);
    this.repetition?.observe(s,c,n,menu,delta,facts);
    for(const {name,probability,decision,parts} of forecasts){
      const truth=facts[name];
      if(typeof truth!=='boolean')throw Error('Unlicensed response measurement');
      const loss=(probability-Number(truth))**2;
      if(this.experiments){
        const record=this.normal.get(name)??{n:0,loss:0};
        record.n++;
        record.loss+=((decision??probability)-Number(truth))**2;
        this.normal.set(name,record);
      }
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
