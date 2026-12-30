// A plan in progress is also an experiment. An alternative is imagined
// from a competing explanation and measured only if the same relation
// is observed later. No proposed action enters the learning ledger.
import {opKey} from './effects.mjs';
import {readings} from './meaning-branches.mjs';
import {askContext,questionCounts} from './context-question.mjs';
import {reviseAlternatives} from './context-revision.mjs';
import {ConditionedForecasts} from './conditioned-forecasts.mjs';
import {linkedObjects} from './context-registration.mjs';

export const trialFields='frames free protected available candidates choices excluded multiple matched informative expected issued interrupted counterfactual shaped saved retrievable unseen measured closer worse equal flip liveLoss conditionalLoss applied decisive ranked reranked displaced chosen supported contradicted';
export const trialCounts=()=>Object.fromEntries(trialFields.split(' ').map(k=>[k,0]));
const named=claim=>({effectors:linkedObjects(claim)});
const loss=(p,y)=>Math.round(1e6*(p-Number(y))**2);
export class ContextTrials{
  constructor(reader,counts,enable=false){
    this.reader=reader;
    this.counts=counts;
    this.enabled=enable;
    this.questions=questionCounts();
    this.store=new ConditionedForecasts({linked:['effectors']});
  }
  forecast(claim,k,consume=false){
    if(!this.store.waiting.size||!claim.other.length)return;
    return this.store.matches(claim.path,k,named(claim),consume).get('linked');
  }
  apply(claim,estimate){
    const t=this.forecast(claim,estimate.channel);
    if(!t)return estimate;
    this.counts.retrievable++;
    if(!this.enabled)return estimate;
    const p=estimate.probability;
    this.counts.applied++;
    if((p>.5)!==(t.after>.5))this.counts.decisive++;
    return {...estimate,probability:t.after,correction:{previous:p,from:t.from,branches:t.retained}};
  }
  rank(menu,interpret){
    if(!this.store.waiting.size)return;
    const improve=(claim,r)=>{
      const x=this.forecast(claim,r.channel);
      return x?{...r,probability:x.after}:r;
    };
    if(!menu.some(p=>p.claims.some(t=>['local','related','finish'].some(k=>this.forecast(t,k)))))return;
    const first=update=>{
      const estimates=menu.map(p=>interpret(this.reader,p.claims,update).value);
      return estimates.indexOf(Math.max(...estimates));
    };
    const a=first(),b=first(improve);
    this.counts.ranked++;
    if(a!==b){
      this.counts.reranked++;
      if(!a)this.counts.displaced++;
    }
  }
  prepare(view,chosen,sorted,left,actual,free,interpret){
    const c=this.counts;
    c.frames++;c[free?'free':'protected']++;
    if(!sorted?.length||left<1)return;
    c.available++;
    const first=opKey(chosen.c),seen=new Set([first]);
    const menu=[chosen];
    for(const p of sorted){
      if(menu.length>=4)break;
      c.candidates++;
      const action=actual(p.command,p),k=opKey(action);
      if(seen.has(k)){c.excluded++;continue}
      seen.add(k);
      const plan=p.bodies?p:{...p,bodies:chosen.p.bodies};
      const claims=readings(view,action,plan);
      if(!claims.length)continue;
      menu.push({claims,c:action});c.choices++;
    }
    if(menu.length<2)return;
    c.multiple++;
    this.rank(menu,interpret);
    const inquiry=askContext(this.reader.ledger,menu,this.questions,left,0,true);
    if(!inquiry)return;
    c.informative++;
    const original=inquiry.group.find(t=>t.at===0);
    if(!original)return;
    c.matched++;
    if(!inquiry.at)c.expected++;
    return {inquiry,index:original.index,from:c.frames};
  }
  observe(labels,session){
    const c=this.counts;
    // Register a forecast at most once, before the local model sees
    // this observation. An occluded result cannot consume the forecast.
    for(const {claim,path,values}of labels){
      for(const [k,y]of Object.entries(values)){
        if(typeof y!=='boolean')continue;
        const old=this.forecast(claim,k,true);
        if(!old)continue;
        const p=this.reader.expect(path,k)?.probability??.5;
        c.measured++;
        const a=loss(p,y),b=loss(old.after,y);
        c.liveLoss+=a;c.conditionalLoss+=b;
        c[b<a?'closer':b>a?'worse':'equal']++;
        if((p>.5)!==(old.after>.5))c.flip++;
        c[(old.after>.5)===y?'supported':'contradicted']++;
      }
    }
    if(!session)return;
    const {inquiry,index,from}=session;
    const outcome=labels[index]?.values[inquiry.channel];
    if(typeof outcome!=='boolean'){c.unseen++;return}
    c.issued++;
    const answer=reviseAlternatives(inquiry,0,outcome);
    if(!answer)return;
    c.counterfactual++;
    for(const t of answer.predictions){
      if(t.before===t.after)continue;
      c.shaped++;
      const claim=inquiry.group.find(g=>g.at===t.at).claim;
      if(!claim.other.length)continue;
      this.store.remember(t.path,t.channel,named(claim),{
        after:t.after,retained:answer.retained,from});
      c.saved++;
    }
  }
}
