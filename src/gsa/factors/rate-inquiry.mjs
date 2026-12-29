import {groupMeaning,exchangeGroups,signParts,transplant,carriedEffect,isolateCarry} from './sign-experiments.mjs';
import {firstRefutation,distinguishFuture,futureLayers,viableFirst,priceRemainder} from './time-experiments.mjs';
import {admissible} from './tides.mjs';

export class RateInquiry{
  history=[];
  decision(g,book,i,problem,plan,proof){
    const transfer=proof.used.flatMap(t=>{
      const parts=signParts(t);
      if(!parts)return [];
      return [{parts,tests:transplant(parts,parts.order)}];
    });
    const company=exchangeGroups(g.choices[0],i,t=>book.law(t),g.values.length);
    const audit={transfer,company};
    if(problem&&problem.sequence.length<=32){
      const {state,sequence}=problem;
      const complete=sequence.every((opts,j)=>opts.length===g.choices[j].length);
      if(complete){
        const graph=futureLayers(state,sequence);
        audit.backward={...viableFirst(graph),nodes:graph.nodes};
      }else audit.backward={status:'incomplete'};
      if(plan){
        const other={...state,rate:state.rate.map(()=>0)};
        audit.measuredDifference=distinguishFuture(state,other,plan.choice);
        audit.prospective=priceRemainder(state,false,plan.choice);
      }
    }
    return audit;
  }
  measure(g,book,i,readings,final,credit,next,complete){
    const turns={before:g.choices.length,after:credit?0:next?.choices.length};
    const company=exchangeGroups(g.choices[0],i,t=>book.law(t),g.values.length,turns);
    const events=readings.map(t=>({time:t.index,holds:admissible(t.value,g.limits)}));
    const end=!!credit||turns.before===1;
    if(final)events.push({time:(events.at(-1)?.time??0)+1,stable:true,terminal:end,holds:admissible(final,g.limits)});
    const verdict=credit||turns.after==null?credit?true:undefined:turns.after<turns.before;
    const when=firstRefutation(events,end,verdict,complete);
    const action=company?.original,installed=groupMeaning(g.stock,t=>book.law(t),g.values.length);
    const feedback={when,consumes:company?.consumes};
    if(final&&action){
      const total=action.impulse.map((v,j)=>v+action.rate[j]);
      const rest=carriedEffect(g.values,final,total,g.values.map(()=>0));
      const command=JSON.stringify(g.choices[0][i].map(t=>[t.form,t.roles]));
      const trial={rest,command,context:JSON.stringify([g.values,g.limits]),installed:g.stock.length>0,
        ref:++this.nextRef};
      feedback.comparisons=isolateCarry(this.history,trial);
      if(complete)this.history.push(trial);
      if(this.history.length>128)this.history.shift();
      if(installed){
        const rate=installed.rate.map((n,j)=>n+action.rate[j]);
        feedback.remainder=priceRemainder({values:final,rate,limits:g.limits},credit,[{}]);
      }
    }
    return feedback;
  }
  nextRef=0;
}
