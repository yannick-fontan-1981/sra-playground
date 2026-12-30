// When one inherited scope cannot explain the evidence, ask which
// equality between publicly observed arguments might have been assumed.
// A split is admitted only if both children explain ALL their own
// witnesses. Aliases that give the same partition cast one vote.
import {EffectScope} from './effect-scope.mjs';
const specified=x=>x!==undefined&&x!==null;
export const branchMeasures='observations conflicts incompatible candidates children invoked decided disputed unknown unresolved offered selected reached confirmed refused';
export const branchCounts=()=>Object.fromEntries(branchMeasures.split(' ').map(k=>[k,0]));
export class ScopedEffects{
  constructor(fields,axes){
    if(!axes.length||new Set(axes).size!==axes.length)throw Error('Distinct context dimensions required');
    this.fields=fields.slice();
    this.axes=axes.slice();
    this.counts=branchCounts();
    this.reset();
  }
  reset(){
    this.base=new EffectScope(this.fields);
    this.records=[];
    this.forks=[];
  }
  witness(facts,outcome,ref,context){
    const state=this.base.witness(facts,outcome,ref);
    if(!state)return;
    this.counts.observations++;
    this.records.push({facts:{...facts},context:{...context},outcome,ref});
    if(!state.conflict)return state;
    this.counts.conflicts++;
    this.reconsider();
    return state;
  }
  reconsider(){
    const variants=new Map(),c=this.counts;
    for(const axis of this.axes){
      const row=this.records.map(t=>t.context[axis]);
      if(!row.every(specified))continue;
      for(const match of new Set(row)){
        const side=row.map(t=>t===match);
        if(!side.includes(false))continue;
        // The side containing the earliest proof is always numbered 1.
        const index=side.map(t=>+(t===side[0]));
        const signature=index.join('');
        let fork=variants.get(signature);
        if(!fork){
          c.candidates++;
          const branch=[new EffectScope(this.fields),new EffectScope(this.fields)];
          const fits=this.records.every((t,i)=>!branch[index[i]].witness(t.facts,t.outcome,t.ref).conflict);
          fork=fits?{branch,axes:[],signature}:false;
          variants.set(signature,fork);
          if(fits)c.children+=2;else c.incompatible++;
        }
        if(fork)fork.axes.push({axis,match,first:side[0]});
      }
    }
    this.forks=[...variants.values()].filter(Boolean);
  }
  forecast(facts,context={}){
    const initial=this.base.forecast(facts);
    if(!initial.conflict)return initial;
    const c=this.counts;
    c.invoked++;
    const ballots=[];
    for(const fork of this.forks){
      const sides=new Set();
      for(const {axis,match,first}of fork.axes){
        const field=context[axis];
        if(!specified(field)){sides.add(0);sides.add(1)}
        else sides.add(+((field===match)===first));
      }
      for(const i of sides){
        const child=fork.branch[i];
        const next=child.forecast(facts);
        ballots.push({value:next.value,proofs:child.proofs.length});
      }
    }
    if(!ballots.length){c.unresolved++;return initial}
    const yes=ballots.filter(t=>t.value===true).length,no=ballots.filter(t=>t.value===false).length;
    const unknown=ballots.length-yes-no;
    const value=yes===ballots.length?true:no===ballots.length?false:undefined;
    const disputed=yes>0&&no>0;
    c[value!=null?'decided':disputed?'disputed':'unknown']++;
    const revision={yes,no,unknown,disputed,branches:this.forks.length,
      minimum:Math.min(...ballots.map(t=>t.proofs))};
    return {...revision,value,revision,conflict:false};
  }
}

// Bindings are local tokens. A landmark can keep its visible pattern in
// a new setting, while the same position may have a different occupant.
export const visitAxes=['instance','form','setting','surface'];
export class VisitBindings{
  constructor(){
    this.setting=Symbol();
    this.positions=new Map();
  }
  read(q,place){
    if(!this.positions.has(q.site))this.positions.set(q.site,Symbol());
    return {instance:this.positions.get(q.site),form:q.reference,setting:this.setting,surface:place.code};
  }
}
